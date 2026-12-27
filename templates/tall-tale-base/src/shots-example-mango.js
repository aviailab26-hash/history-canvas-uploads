// MANGO IS A SOUTH INDIAN WORD: the shot list (Tall Tale 3D test, voice am_fenrir).
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon, PROPS } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const INK = '#1F1C33';

const LOOK = {
  fan: { body: '#3C6FB6', hat: 'cap', hatCol: '#D8343F', neck: 'none', extra: ['glasses'] },
  seller: { body: '#2F8F5B', hat: 'bun', hatCol: '#2A1E18', pattern: 'apron', patCol: '#F2E6CF', extra: ['blush'] },
  trader: { body: '#4A4560', hat: 'plume', hatCol: '#2A2638', hatCol2: '#D8343F', band: '#C9A13B', neck: 'collar', pattern: 'vest', patCol: '#8A2E2E', extra: ['mustache'] },
  scholar: { body: '#6B4A3A', hat: 'none', neck: 'bowtie', neckCol: '#2E4E8A', pattern: 'vest', patCol: '#3A2A22', extra: ['glasses', 'mustache'] },
  akbar: { body: '#E2B33C', hat: 'turban', hatCol: '#F4EFE4', band: '#D8343F', neck: 'collar', neckCol: '#2F8F5B', pattern: 'vest', patCol: '#7A2E5A', extra: ['mustache'] },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);

// ── 2D overlays ──
function title(text, y, sc = 1, a = 1, size = 170, col = '#FFD43B') {
  if (sc <= 0 || a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(540, y); ctx.scale(sc, sc); ctx.rotate(-0.03);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 10;
  ctx.lineWidth = size * 0.22; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 0); ctx.shadowColor = 'transparent'; ctx.fillStyle = col; ctx.fillText(text, 0, 0); ctx.restore();
}
function pill(text, y, sc = 1, bg = '#F4EBD6', fg = INK, size = 58) {
  if (sc <= 0) return; ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc); ctx.rotate(0.02); ctx.font = `900 ${size}px Inter`;
  const w = ctx.measureText(text).width + 80, h = size * 1.7;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, h / 2); ctx.fill();
  ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}
function card(ml, roman, sc, y = 560, rot = -0.04) {
  if (sc <= 0) return; ctx.save(); ctx.translate(540, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-330, -190, 680, 400); ctx.fillStyle = '#F4EBD6'; ctx.fillRect(-350, -210, 680, 400);
  ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.strokeRect(-330, -190, 640, 360);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#C8283A'; ctx.font = '700 170px NotoMalayalam'; ctx.fillText(ml, -10, -50);
  if (roman) { ctx.fillStyle = INK; ctx.font = '900 84px Inter'; ctx.fillText(roman, -10, 110); }
  ctx.restore();
}
function stamp(text, y, p, x = 540, rot = -0.14, size = 96) {
  if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const s = lerp(2.4, 1, eo(p)); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, p * 1.6);
  ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 90, h = size * 1.7;
  ctx.fillStyle = 'rgba(244,235,214,0.85)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 22); ctx.fill();
  ctx.strokeStyle = '#C8283A'; ctx.lineWidth = 14; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 22); ctx.stroke();
  ctx.fillStyle = '#C8283A'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6); ctx.restore();
}
function ribbon(text, y, p) {
  if (p <= 0) return; ctx.save(); ctx.translate(540, y); const s = eob(p); ctx.scale(s, s); ctx.rotate(-0.03); ctx.font = '900 120px Inter';
  const w = ctx.measureText(text).width + 120;
  ctx.fillStyle = '#B8862F'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
  [-1, 1].forEach((k) => { ctx.beginPath(); ctx.moveTo(k * w / 2, -60); ctx.lineTo(k * (w / 2 + 110), -60); ctx.lineTo(k * (w / 2 + 70), 20); ctx.lineTo(k * (w / 2 + 110), 100); ctx.lineTo(k * w / 2, 100); ctx.closePath(); ctx.fill(); ctx.stroke(); });
  ctx.fillStyle = '#F2C230'; ctx.beginPath(); ctx.rect(-w / 2, -90, w, 180); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6); ctx.restore();
}

// ── 3D pieces ──
const mangoMat = [new THREE.MeshStandardMaterial({ color: '#F2A23A', roughness: 0.55 }), new THREE.MeshStandardMaterial({ color: '#E8702E', roughness: 0.55 }), new THREE.MeshStandardMaterial({ color: '#E9C23E', roughness: 0.55 })];
const mangoGeo = new THREE.SphereGeometry(1, 16, 12);
function mango3(s = 0.1, i = 0) { const m = new THREE.Mesh(mangoGeo, mangoMat[i % 3]); m.scale.set(s * 0.8, s, s * 0.7); m.castShadow = true; return m; }
function mangoCrate(n = 9) {
  const g = new THREE.Group(); const c = WD.crate(0.55); c.scale.set(1, 0.45, 1); g.add(c);
  for (let i = 0; i < n; i++) { const m = mango3(0.085, i); m.position.set(-0.17 + (i % 3) * 0.17, 0.3, -0.17 + Math.floor(i / 3) * 0.17); m.rotation.set(i, i * 2, 0); g.add(m); }
  return g;
}
function mangoTree(i) {
  const t = WD.tree(0.75, i % 2 ? '#3F8A34' : '#4E9A3C');
  for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + i, m = mango3(0.22, k + i); m.position.set(Math.cos(a) * 0.78, 1.35 + (k % 3) * 0.3, Math.sin(a) * 0.78); m.visible = false; m.name = 'fruit'; t.add(m); }
  return t;
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LOOKS = { room: { bloom: 0.3, aperture: 0.001, maxblur: 0.008 }, field: { bloom: 0.25, aperture: 0.001, maxblur: 0.007 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) });
  };

  // ── the orchard (meadow) ──
  const OR = WD.meadow(E, { fenceOn: false, treesOn: false }); OR.sun.key.position.set(8, 13, 9); OR.sun.key.target.position.set(0, 0, -6);
  Object.assign(OR.sun.key.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24 }); OR.sun.key.shadow.camera.updateProjectionMatrix();
  const trees = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) { const t = mangoTree(r * 8 + c); t.position.set(-14 + c * 4 + (r % 2) * 2, 0, -3 - r * 4.2); OR.scene.add(t); trees.push(t); }
  const orAkbar = person('akbar'); OR.scene.add(orAkbar.group);
  // window view for the market: the orchard in full fruit
  trees.forEach((t) => t.children.forEach((m) => { if (m.name === 'fruit') m.visible = true; }));
  const vcam = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 800); vcam.position.set(0, 2.2, 8); vcam.lookAt(0, 2.2, -10); orAkbar.group.visible = false;
  const winView = WD.snapshot(E, OR.scene, vcam); orAkbar.group.visible = true;

  // ── the Kerala market stall (interior) ──
  const MK = WD.interior(E, { wall: '#C9603F', motif: '#D9784F', ceiling: '#2F6B5A', floor: '#9A6337', signText: null, picture: false, litter: false, view: winView });
  const mlSign = WD.signBoard('മാങ്ങ', { w: 2.4, h: 0.7, bg: '#2F6B5A', fg: '#F2D37A', font: 'NotoMalayalam' }); mlSign.position.set(0, 3.5, -6.86); MK.scene.add(mlSign);
  [-5.1, -4.4, -3.7].forEach((z, i) => { const c = mangoCrate(); c.position.set(2.7, 1.18, z); c.rotation.y = i * 0.2; MK.scene.add(c); });
  [[-3.2, -5.2], [-3.3, -4.4], [-2.4, -5.6]].forEach(([x, z], i) => { const c = mangoCrate(); c.position.set(x, 0, z); c.rotation.y = i; MK.scene.add(c); });
  const mkFan = person('fan'), mkSeller = person('seller'), mkTrader = person('trader');
  mkSeller.at(3.55, 0, -2.6); [mkFan, mkSeller, mkTrader].forEach((p) => MK.scene.add(p.group));
  const mkPeople = [mkFan, mkSeller, mkTrader];

  // ── the English scholar's study ──
  const LB = WD.interior(E, { w: 7, depth: 6, wall: '#2E4E8A', motif: '#3A5E9C', ceiling: '#2A2638', floor: '#7A3E24', signText: null, counterOn: false, litter: false, picture: true });
  const dk = PR.desk(2.4); dk.position.set(0, 0, -2.6); LB.scene.add(dk);
  const shelf = PR.cubbies(3.0, 2.2); shelf.position.set(-1.6, 1.0, -5.8); LB.scene.add(shelf);
  const lbScholar = person('scholar'); lbScholar.at(0, 0, -3.3); LB.scene.add(lbScholar.group);

  // ── 1 · HOOK: the fan holds up a mango; MANGO title ──
  const sp0 = Wd('speaking', 0);
  add({ id: 'S01', at: 0, note: 'market: fan holds up a big mango, MANGO title (frame 0)', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); mkTrader.group.visible = false; mkFan.group.visible = true;
    mkFan.at(1.55, 0, -2.4); mkFan.set({ mood: 'happy', armR: [150, -20], holdR: PROPS.mango, v: 'm', look: [0.3, -0.5], blink: blink(t) });
    mkSeller.set({ mood: 'happy', armL: [30, -40], blink: blink(t, 1) });
    shoot(MK.scene, mkPeople, V3(0.2, 1.6, 1.2), V3(0.6, 1.6, 0.4), V3(1.8, 1.25, -2.4), null, k, { ...LOOKS.room, fov: 42 });
    blit(); title('MANGO', 300, 1 + 0.03 * Math.sin(lt * 5));
  } });
  cue(0.05, 'pop', { gain: 0.6 }); cue(0.4, 'ding', { gain: 0.5 });

  // ── 2 · "you're speaking Malayalam" — punch-in, shock ──
  add({ id: 'S02', at: sp0 - 0.12, note: 'punch-in on the fan: shock, = MALAYALAM?', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)); mkTrader.group.visible = false;
    mkFan.at(1.55, 0, -2.4); mkFan.set({ mood: 'shock', armR: [150, -20], holdR: PROPS.mango, v: 'm', sweat: 1, look: [0, -0.2] });
    shoot(MK.scene, mkPeople, V3(0.95, 1.75, -0.9), V3(1.1, 1.75, -1.3), V3(1.55, 1.4, -2.4), null, k, LOOKS.room, 1.2);
    blit(); title('MANGO', 300, 1); stamp('= MALAYALAM?', 520, seg(lt, 0.05, 0.3), 540, -0.08, 84);
  } });
  cue(sp0 - 0.1, 'whoosh'); cue(sp0 + 0.05, 'boing', { gain: 0.6 }); cue(Wd('malla', 0), 'stamp', { gain: 0.7 });

  // ── 3 · "In Kerala, in South India, the fruit is called" — the seller's stall ──
  { const st = cut(1), ke = Wd('kerala', 1), ma = Wd('maanga', 1);
    add({ id: 'S03', at: st, note: 'Kerala stall: seller waves behind crates of mangoes, Malayalam sign', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); mkFan.group.visible = false; mkTrader.group.visible = false;
      mkSeller.set({ mood: 'happy', armR: [140 + Math.sin(t * 9) * 15, 10], blink: blink(t) });
      shoot(MK.scene, mkPeople, V3(1.2, 1.75, 0.4), V3(1.8, 1.65, -0.4), V3(3.5, 1.4, -2.6), V3(3.55, 1.35, -2.6), k, { ...LOOKS.room, fov: 46 });
      blit(); pill('KERALA, SOUTH INDIA', 330, t > ke ? eob(seg(t, ke, ke + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(ke, 'pop'); cue(st + 0.3, 'chirp', { gain: 0.4 });
    // ── 4 · "maanga" — the seller holds one up proudly, word card ──
    add({ id: 'S04', at: ma - 0.12, note: 'seller close-up, proud, holds a mango: card മാങ്ങ / MAANGA', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); mkFan.group.visible = false; mkTrader.group.visible = false;
      mkSeller.set({ mood: 'proud', armL: [150, -20], holdL: PROPS.mango, v: 'm', blink: blink(t) });
      shoot(MK.scene, mkPeople, V3(2.0, 1.75, -0.6), V3(2.3, 1.7, -1.0), V3(3.55, 1.45, -2.6), null, k, LOOKS.room, 1.9);
      blit(); card('മാങ്ങ', 'MAANGA', eob(seg(lt, 0.05, 0.35)), 520);
    } });
    cue(ma - 0.1, 'whoosh', { gain: 0.5 }); cue(ma, 'stamp', { gain: 0.7 }); }

  // ── 5 · "Portuguese traders borrowed it" — the trader walks up ──
  { const st = cut(2), po = Wd('portuguese', 2), mg = Wd('manga', 2);
    add({ id: 'S05', at: st, note: 'Portuguese trader in a plumed hat walks up to the stall', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); mkFan.group.visible = false; mkTrader.group.visible = true;
      const wk = clamp(lt / (d * 0.8)); mkTrader.at(lerp(-1.6, 1.6, eo(wk)), 0, lerp(-0.6, -2.4, eo(wk)));
      mkTrader.set({ legs: wk < 1 ? 'walk' : 'stand', phase: t * 8, mood: 'sly', armR: [70, -60], blink: blink(t) });
      mkSeller.set({ mood: 'happy', armL: [150, -20], holdL: PROPS.mango, v: 'm' });
      shoot(MK.scene, mkPeople, V3(-0.4, 1.7, 2.6), V3(0.3, 1.6, 1.4), V3(0.6, 1.2, -1.6), V3(1.6, 1.25, -2.4), k, { ...LOOKS.room, fov: 44 });
      blit(); pill('PORTUGUESE TRADERS', 330, t > po - 0.05 ? eob(seg(t, po - 0.05, po + 0.25)) : 0, '#2E4E8A', '#F4EBD6');
    } });
    cue(st, 'whoosh'); cue(po, 'pop'); cue(st + 0.2, 'plop', { gain: 0.3 }); cue(st + 0.5, 'plop', { gain: 0.3 });
    // ── 6 · "as manga" — trader holds the mango, smug ──
    add({ id: 'S06', at: mg - 0.15, note: 'trader close-up, smug, holding a mango: MANGA stamp', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); mkFan.group.visible = false; mkTrader.group.visible = true; mkTrader.at(1.6, 0, -2.4);
      mkTrader.set({ mood: 'smug', armR: [150, -20], holdR: PROPS.mango, v: 'm', blink: blink(t) });
      mkSeller.set({ mood: 'happy', armL: [40, -60] });
      shoot(MK.scene, mkPeople, V3(0.95, 1.75, -0.9), V3(1.1, 1.75, -1.3), V3(1.6, 1.4, -2.4), null, k, LOOKS.room, 1.2);
      blit(); stamp('MANGA', 560, seg(lt, 0.1, 0.35), 540, -0.12, 120);
    } });
    cue(mg - 0.12, 'whoosh', { gain: 0.5 }); cue(mg + 0.1, 'stamp', { gain: 0.7 }); }

  // ── 7 · "and English had it by the 1580s" — the scholar's book ──
  { const st = cut(3), en = Wd('english', 3), ff = Wd('fifteen', 3);
    add({ id: 'S07', at: st, note: 'English scholar at his desk lifts a MANGO book: 1580s ribbon', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const up = t > en;
      lbScholar.set({ mood: t > ff ? 'proud' : 'happy', armR: up ? [150, -20] : [40, -80], holdR: PROPS.book('MANGO', 0), v: 'b', blink: blink(t) });
      shoot(LB.scene, [lbScholar], V3(0.3, 1.8, 0.4), V3(0.15, 1.75, -0.5), V3(0, 1.35, -3.3), null, k, { ...LOOKS.room, fov: 42 });
      blit(); pill('ENGLISH', 330, t > en ? eob(seg(t, en, en + 0.3)) : 0, '#8A2E2E', '#F4EBD6'); ribbon('1580s', 560, t > ff ? seg(t, ff, ff + 0.4) : 0);
    } });
    cue(st, 'whoosh'); cue(en, 'pop'); cue(ff, 'ding', { gain: 0.6 }); }

  // ── 8-10 · Akbar's orchard ──
  const setTrees = (grow, fruit) => trees.forEach((tr, i) => { const p = clamp(grow * 1.6 - (i / trees.length) * 0.6); tr.visible = p > 0; tr.scale.setScalar(p <= 0 ? 0.001 : Math.max(0.001, eob(p))); tr.children.forEach((m) => { if (m.name === 'fruit') m.visible = fruit > i / trees.length; }); });
  { const st = cut(4), ak = Wd('akbar', 4), sa = Wd('said', 4), pl = Wd('planted', 4), hu = Wd('hundred', 4), mg = Wd('mango', 4), tr = Wd('trees', 4);
    add({ id: 'S08', at: st, note: 'orchard edge: Akbar (turban, jewel, plume) walks in, INDIA then EMPEROR AKBAR', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setTrees(0.25, 0);
      orAkbar.at(lerp(-2.2, 0, eo(clamp(lt / d))), 0, 2); orAkbar.set({ legs: 'walk', phase: t * 6, mood: 'happy', armL: [20, 10], blink: blink(t) });
      shoot(OR.scene, [orAkbar], V3(-0.6, 1.5, 6.0), V3(0, 1.5, 5.0), V3(-0.6, 1.15, 2), V3(0, 1.1, 2), k, LOOKS.field);
      blit(); pill('INDIA', 330, eob(seg(lt, 0.05, 0.3)) * (1 - seg(t, ak - 0.1, ak + 0.05)), '#2F8F5B', '#F4EBD6');
      if (t > ak) pill('EMPEROR AKBAR', 330, eob(seg(t, ak, ak + 0.3)), '#7A2E5A', '#F4EBD6');
    } });
    cue(st, 'whoosh'); cue(ak, 'pop'); cue(st + 0.4, 'chirp', { gain: 0.4 });
    add({ id: 'S09', at: sa - 0.15, note: 'Akbar close-up, smug: SOME SAY... stamp', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); setTrees(0.25, 0); orAkbar.at(0, 0, 2);
      orAkbar.set({ mood: 'smug', armR: [80, -70], blink: blink(t), look: [0.4, 0] });
      shoot(OR.scene, [orAkbar], V3(0.4, 1.55, 4.7), V3(0.3, 1.55, 4.3), V3(0, 1.2, 2), null, k, LOOKS.field, 2.4);
      blit(); stamp('SOME SAY...', 190, seg(lt, 0.05, 0.3), 540, -0.06, 76);
    } });
    cue(sa - 0.12, 'whoosh', { gain: 0.5 }); cue(sa + 0.05, 'stamp', { gain: 0.5 });
    add({ id: 'S10', at: pl - 0.15, note: 'crane up: rows of mango trees pop up, fruit appears, 100,000 TREES ribbon', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const grow = 0.25 + 0.75 * seg(t, pl, hu + 0.4), fruit = seg(t, mg - 0.1, tr + 0.3); setTrees(grow, fruit);
      orAkbar.at(0, 0, 2); orAkbar.set({ mood: t > hu ? 'laugh' : 'proud', armL: [150, 20], armR: [150, 20], blink: blink(t) });
      shoot(OR.scene, [orAkbar], V3(0.5, 2.2, 7.0), V3(0.5, 8.5, 13.5), V3(0, 1.6, 1), V3(0, 1.0, -6), k, { ...LOOKS.field, fov: 46, aperture: 0.0004 });
      blit(); ribbon('100,000 TREES', 400, t > hu ? seg(t, hu, hu + 0.45) : 0);
    } });
    cue(pl - 0.12, 'whoosh'); for (let i = 0; i < 6; i++) cue(pl + i * 0.18, 'plop', { gain: 0.35 }); cue(hu, 'ding', { gain: 0.7 }); cue(mg, 'pop', { gain: 0.5 }); }

  // ── 11 · PAYOFF: the fan with a mango smoothie, laughing; MANGO + മാങ്ങ ──
  { const st = cut(5), sm = Wd('smoothie', 5), so = Wd('south', 5), end = Le(5);
    add({ id: 'S11', at: st, note: 'fan sips a mango smoothie, laughs; MANGO title + Malayalam card (loop); overlays clear for the end card', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / Math.max(0.1, end - st))); mkTrader.group.visible = false; mkFan.group.visible = true; mkFan.at(1.55, 0, -2.4);
      const sip = t > sm - 0.1;
      mkFan.set({ mood: t > so ? 'laugh' : 'happy', armR: [150, -20], holdR: sip ? PROPS.smoothie : PROPS.mango, v: sip ? 's' : 'm', blink: blink(t) });
      mkSeller.set({ mood: t > so ? 'laugh' : 'happy', armL: [140, 10] });
      shoot(MK.scene, mkPeople, V3(0.2, 1.6, 1.0), V3(0.6, 1.6, 0.2), V3(1.8, 1.68, -2.4), null, k, { ...LOOKS.room, fov: 42 });
      blit(); const out = 1 - seg(t, end + 0.05, end + 0.3);
      title('MANGO', 300, eob(seg(lt, 0, 0.3)), out);
      if (t > so && out > 0) { ctx.save(); ctx.globalAlpha = out; card('മാങ്ങ', 'SOUTH INDIAN', eob(seg(t, so, so + 0.3)), 600, 0.03); ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(sm, 'plop', { gain: 0.5 }); cue(so, 'stamp', { gain: 0.7 }); cue(end + 0.15, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
