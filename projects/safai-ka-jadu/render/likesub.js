// node likesub.js outdir   -> 150 transparent PNG frames (5 s @30fps) of the like/subscribe card
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 900, height: 300 } });
  const ROOT = path.resolve(__dirname, '..');
  await p.route('http://proj.local/**', r => { const f = path.join(ROOT, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ path: f }); });
  p.on('console', m => console.error('C', m.text())); p.on('pageerror', e => console.error('E', e.message)); console.error('goto'); await p.goto('http://proj.local/render/likesub.html'); console.error('loaded'); await p.waitForFunction('window.READY===true', null, {timeout: 20000}); console.error('ready');
  const s = await p.$('#s');
  for (let i = 0; i < 150; i++) { if (i < 2) console.error('eval', i); await p.evaluate(t => renderFrame(t), i / 30); if (i < 2) console.error('shot', i);
    await p.screenshot({ path: `${out}/f${String(i).padStart(4, '0')}.png`, omitBackground: true, clip: { x: 0, y: 0, width: 900, height: 300 }, timeout: 10000 }); if (i % 30 === 0) console.error(i); }
  await b.close();
})();
