// Boot: fonts → script + timing → 3D engine + sets → captions → shots. draw(t) renders film time t (pure function of t):
// the shot renders its 3D frame into the hidden WebGL canvas, which is copied onto the 2D canvas, then the 2D layer
// (labels, counters) and the captions go on top. window.OP is the API tools/capture.mjs drives.
import { W, H, setCtx, ctx, clamp } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { makeEngine, RES, AA } from './core/engine.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv'), GL = document.getElementById('gl');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });

function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  const S = OP._shots; let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = end - sh.at, lt = t - sh.at;
  const blit = () => ctx.drawImage(GL, 0, 0, W, H);
  ctx.save(); sh.draw(lt, d, t, blit); ctx.restore();
  ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  const fade = clamp((T.dur - t) / 0.4);
  if (fade < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  drawEnd(t);
  drawCaption(t);
}

function drawEnd(t) {
  const lastEnd = T.lines[T.lines.length - 1].end, ec = OP.script && OP.script.endcard;
  const eob = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  if (ec && t > lastEnd + 0.12) {
    const p = eob(clamp((t - lastEnd - 0.12) / 0.28));
    ctx.save(); ctx.translate(540, 380); ctx.scale(p, p); ctx.rotate(-0.02);
    const w = 920, h = 440;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -h / 2 + 14, w, h, 28); ctx.fill();
    ctx.fillStyle = '#F4EBD6'; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 28); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 62px Inter'; ctx.fillStyle = '#1F1C33'; ctx.fillText(ec[0], 0, -135);
    ctx.font = '900 58px Inter'; ctx.fillStyle = '#C8283A'; ctx.fillText(ec[1], 0, -40); ctx.fillText(ec[2], 0, 45);
    ctx.font = '800 46px Inter'; ctx.fillStyle = '#5A5470'; ctx.fillText(ec[3], 0, 140);
    ctx.restore();
  }
  if (t > T.dur - 2) {
    const a = clamp((t - (T.dur - 2)) / 0.25);
    ctx.save(); ctx.globalAlpha = a; ctx.font = '900 34px Inter'; ctx.letterSpacing = '3px';
    const tw = ctx.measureText('LOST FACTS OF INDIA').width + 44;
    ctx.fillStyle = '#FFD43B'; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(1040 - tw, 60, tw, 66, 33); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1F1C33'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('LOST FACTS OF INDIA', 1040 - tw / 2, 95);
    ctx.letterSpacing = '0px'; ctx.restore();
  }
}

(async () => {
  try {
    await document.fonts.load('900 100px Inter'); await document.fonts.load('800 100px Inter'); await document.fonts.load('700 100px NotoMalayalam', 'മാങ്ങ');
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    buildCaptions(script);
    GL.width = Math.round(1080 * RES); GL.height = Math.round(1920 * RES);
    const E = makeEngine(GL, { w: GL.width, h: GL.height, samples: AA });
    const { shots, cues } = buildShots(E);
    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots; OP.script = script;
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: s.note || '' }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' ') }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null; const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const t = t0 == null ? 0 : (now - t0) / 1000; draw(t); if (t0 != null && t > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
