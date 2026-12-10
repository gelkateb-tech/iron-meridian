// ROADS round two (2026-12-10): the phone time of the map's roads, before and after a change to them. On an emulated phone (iPhone 14 Pro) with
// the processor slowed 4x (about a mid-range phone), over one place at play zoom (hex 60) and the closest (240): the median of 5 full map
// renders (renderLayer: the render made when a pan or zoom settles, the roads stroked over the fog in it), and a pan: 30 frames, the view moved
// 24 css px each (draw, with the quick re-renders a moving map makes), their median, slowest tenth and sum (panDrawMs: the map's own drawing), and the whole pan's time (panMs, with the
// background work a moving map lets run between frames: more noisy).
//   node tools/road-speed.js [--root <checkout>] [--at lat,lon] [--slow 4]      (bash tools/mkpage.sh first, in --root too)
'use strict';
const { chromium, devices } = require('playwright'), path = require('path');
const A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const ROOT = path.resolve(arg('root') || path.join(__dirname, '..')), [LAT, LON] = (arg('at') || '41.05,-82.6').split(',').map(Number), SLOW = +(arg('slow') || 4);
const pickNation = require(path.join(ROOT, '.test/pick-nation.js'));
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), ctx = await b.newContext(devices['iPhone 14 Pro']), p = await ctx.newPage();
  await p.goto('file://' + path.join(ROOT, '.test/page.html')); await p.waitForTimeout(800);
  await pickNation.toPicker(p); await p.click('[data-act="pickscn"][data-k="world64"]'); await pickNation(p, 'France'); await p.click('[data-act="begin"]'); await p.waitForTimeout(800);
  if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im; im.S.speed = 0; im.SET.tipsOff = true; im.SET.saver = false; DEV.reveal = true; im.S.armies.length = 0; im.air.visibleSet(); });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW });
  const rows = [];
  for (const hex of [60, 240]){
    const r = await p.evaluate(async ([lat, lon, hex]) => { const im = window.__im, v = im.view, s = hex/12, x = OX + ((lon - WORLD.lon0)/360*W - 0.5)*HS*SQ3, y = OY + (YMAX - miller(lat))/(YMAX - YMIN)*(H - 1)*HS*1.5, m = document.getElementById('map').getBoundingClientRect();
      v.s = s; v.x = m.width/2 - x*s; v.y = m.height/2 - y*s; im.clampView(); im.redraw();
      const quiet = async () => { for (let i = 0; i < 200; i++){ await new Promise(r => setTimeout(r, 100)); const w = im.zoomState().why; if (i > 20 && !w.mtx && !w.dtBusy && !w.dtJob && !w.cityPend && !w.cwant && !w.sea) break; } };
      await quiet();
      const med = (f, n) => { const t = []; for (let i = 0; i < n; i++){ const t0 = performance.now(); f(); t.push(performance.now() - t0); } t.sort((a, b) => a - b); return Math.round(t[n >> 1]*10)/10; };
      const full = med(() => im.renderLayer(), 5);
      const fr = []; const t0 = performance.now(); for (let i = 0; i < 30; i++){ v.x -= 24; v.y -= 8; fr.push(im.drawMs()); await new Promise(r => setTimeout(r, 0)); } const pan = performance.now() - t0; fr.sort((a, b) => a - b);
      await quiet();
      return {hex, fullMs:full, panFrameMed:Math.round(fr[15]*10)/10, panFrameP90:Math.round(fr[27]*10)/10, panDrawMs:Math.round(fr.reduce((a, b) => a + b, 0)), panMs:Math.round(pan)}; }, [LAT, LON, hex]);
    rows.push(r); console.log(JSON.stringify(r)); }
  console.log(JSON.stringify({root:ROOT, at:[LAT, LON], slow:SLOW, rows}));
  await b.close(); })().catch(e => { console.error(e); process.exit(1); });
