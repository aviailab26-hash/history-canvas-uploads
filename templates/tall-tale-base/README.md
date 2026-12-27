# Tall Tale 3D base for The History Canvas (since 27 Dec 2026)

Copy these over a fresh `new_video.sh tall-tale <name>` project:
- `src/main.js` - no fade-in at t = 0, end card (from script.json "endcard") after the last line, LOST FACTS OF INDIA badge in the last 2 s, Malayalam font load.
- `src/core/toon.js` - adds hats `turban` (Mughal turban with jewel + plume) and `plume` (wide-brim hat with feather), props `PROPS.mango`, `PROPS.smoothie`.
- `index.html` - adds the NotoMalayalam font face; `fonts/NotoMalayalam.woff2`.
- `src/shots-example-mango.js` + `script-example-mango.json` - the approved test Short (overlay helpers title/pill/card/stamp/ribbon, camera framing that keeps heads above the caption line).

Render in the cloud: `SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024' FPS=24 node tools/capture.mjs video renders/<name>.mp4` (~4 min for 21 s).
