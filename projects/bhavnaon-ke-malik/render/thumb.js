const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const ROOT = path.resolve(__dirname, '..');
  await p.route('http://proj.local/**', r => { const f = path.join(ROOT, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ path: f }); });
  await p.goto('http://proj.local/render/thumb.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  await (await p.$('#t')).screenshot({ path: process.argv[2] }); await b.close();
})();
