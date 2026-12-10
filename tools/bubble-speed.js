// Step 1b, the map's bubbles (owner 2026-12-09 12:32): the phone time of the map with the bubbles, the names' declutter and the later anchors, before
// and after. On an emulated phone (iPhone 14 Pro screen) with the processor slowed 4x (about a mid-range phone), over one place at the four test
// zooms: the median of 5 full map renders (the render made when a zoom or pan settles: renderLayer) and the median of 15 frames drawn over it (the
// names, the bubbles, the counters: draw, what a pan or a running clock pays every frame).
//   node tools/bubble-speed.js [--page page.html] [--at lat,lon] [--slow 4]      (bash tools/mkpage.sh first; --page another build's page in .test/)
'use strict';
const { chromium, devices } = require('playwright'), path = require('path');
const ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const [LAT, LON] = (arg('at') || '39.93,32.86').split(',').map(Number), SLOW = +(arg('slow') || 4), PAGE = arg('page') || 'page.html';
const pickNation = require(path.join(ROOT, '.test/pick-nation.js'));
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), ctx = await b.newContext(devices['iPhone 14 Pro']), p = await ctx.newPage();
  await p.goto('file://' + path.join(ROOT, '.test', PAGE)); await p.waitForTimeout(800);
  await pickNation.toPicker(p); await p.click('[data-act="pickscn"][data-k="world64"]'); await pickNation(p, 'Turkey'); await p.click('[data-act="begin"]'); await p.waitForTimeout(800);
  if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im; im.S.speed = 0; im.SET.tipsOff = true; im.SET.saver = false; });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW });
  const rows = [];
  for (const hex of [12, 31, 146.8, 240]){
    const r = await p.evaluate(async ([lat, lon, hex]) => { const im = window.__im, v = im.view, s = hex/12, x = OX + ((lon - WORLD.lon0)/360*W - 0.5)*HS*SQ3, y = OY + (YMAX - miller(lat))/(YMAX - YMIN)*(H - 1)*HS*1.5, m = document.getElementById('map').getBoundingClientRect();
      v.s = s; v.x = m.width/2 - x*s; v.y = m.height/2 - y*s; im.clampView(); im.redraw();
      for (let i = 0; i < 200; i++){ await new Promise(r => setTimeout(r, 100)); const w = im.zoomState().why; if (i > 20 && !w.mtx && !w.dtBusy && !w.dtJob) break; }
      const med = (f, n) => { const t = []; for (let i = 0; i < n; i++){ const t0 = performance.now(), r = f(); t.push(typeof r === 'number' ? r : performance.now() - t0); } t.sort((a, b) => a - b); return Math.round(t[n >> 1]*10)/10; };
      const full = med(() => im.renderLayer(), 5), frame = med(() => im.drawMs(), 15);   // (the page's own frame, its test hook)
      return {hex, fullMs:full, frameMs:frame}; }, [LAT, LON, hex]);
    rows.push(r); console.log(JSON.stringify(r)); }
  console.log(JSON.stringify({page:PAGE, slow:SLOW, rows}));
  await b.close(); })().catch(e => { console.error(e); process.exit(1); });
