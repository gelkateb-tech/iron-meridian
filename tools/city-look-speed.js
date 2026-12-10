// Step 2, the city look: the phone time of Ankara's city bakes with the Gemini buildings (CB) and with the drawn boxes, on an emulated
// phone (iPhone 14 Pro) with the processor slowed 4x, at three zooms: all of the town's bakes redone, then the time the bake jobs took (CBT).
//   node tools/city-look-speed.js [--at lat,lon] [--slow 4]      (bash tools/mkpage.sh first)
'use strict';
const { chromium, devices } = require('playwright'), path = require('path');
const ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const [LAT, LON] = (arg('at') || '39.93,32.86').split(',').map(Number), SLOW = +(arg('slow') || 4);
const pickNation = require(path.join(ROOT, '.test/pick-nation.js'));
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), ctx = await b.newContext(devices['iPhone 14 Pro']), p = await ctx.newPage();
  await p.goto('file://' + path.join(ROOT, '.test/page.html')); await p.waitForTimeout(800);
  await pickNation.toPicker(p); await p.click('[data-act="pickscn"][data-k="world64"]'); await pickNation(p, 'Turkey'); await p.click('[data-act="begin"]'); await p.waitForTimeout(800);
  if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im; im.S.speed = 0; im.SET.tipsOff = true; im.SET.saver = false; });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW });
  const rows = [];
  for (const hex of [60, 146.8, 240]) for (const on of [false, true]){
    const r = await p.evaluate(async ([lat, lon, hex, on]) => { const im = window.__im, v = im.view, s = hex/12, x = OX + ((lon - WORLD.lon0)/360*W - 0.5)*HS*SQ3, y = OY + (YMAX - miller(lat))/(YMAX - YMIN)*(H - 1)*HS*1.5, m = document.getElementById('map').getBoundingClientRect();
      v.s = s; v.x = m.width/2 - x*s; v.y = m.height/2 - y*s; im.clampView();
      im.cb.on = on; im.cb.redo(); for (const k of Object.keys(im.cb.cbt)) if (k !== 'slice') delete im.cb.cbt[k]; im.cb.cbt.slice = [0, 0, 0]; im.redraw();
      let quiet = 0; for (let i = 0; i < 400 && quiet < 15; i++){ await new Promise(r => setTimeout(r, 100)); const n = Object.entries(im.cb.cbt).filter(([k]) => k !== 'slice').reduce((a, [, r]) => a + r[0], 0); quiet = n === im._n ? quiet + 1 : 0; im._n = n; }
      let n = 0, ms = 0, worst = 0; for (const [k, r] of Object.entries(im.cb.cbt)) if (k !== 'slice'){ n += r[0]; ms += r[1]; worst = Math.max(worst, r[2]); }
      return {hex, pictures:on, bakes:n, ms:Math.round(ms), worstMs:Math.round(worst), sliceWorstMs:Math.round(im.cb.cbt.slice[2])}; }, [LAT, LON, hex, on]);
    rows.push(r); console.log(JSON.stringify(r)); }
  await b.close(); })().catch(e => { console.error(e); process.exit(1); });
