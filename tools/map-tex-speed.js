// Step 1b: the phone speed of the new ground (the test areas' texture pages, MAP-TEX). On an emulated phone (iPhone 14 Pro screen) with the
// processor slowed 4x (about a mid-range phone), over one place at the four test zooms: the time of a full map render with the new ground
// and without it (?tex=0's look), and the time to load and decode each page of the area.
//   node tools/map-tex-speed.js [--at lat,lon] [--area ankara] [--slow 4]      (bash tools/mkpage.sh first)
'use strict';
const { chromium, devices } = require('playwright'), path = require('path');
const ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const [LAT, LON] = (arg('at') || '39.93,32.86').split(',').map(Number), AREA = arg('area') || 'ankara', SLOW = +(arg('slow') || 4);
const pickNation = require(path.join(ROOT, '.test/pick-nation.js'));
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), ctx = await b.newContext(devices['iPhone 14 Pro']), p = await ctx.newPage();
  await p.goto('file://' + path.join(ROOT, '.test/page.html')); await p.waitForTimeout(800);
  await pickNation.toPicker(p); await p.click('[data-act="pickscn"][data-k="world64"]'); await pickNation(p, 'Turkey'); await p.click('[data-act="begin"]'); await p.waitForTimeout(800);
  if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im; im.S.speed = 0; im.SET.tipsOff = true; im.SET.saver = false; });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW });
  // load and decode each page of the area, one after another, timed in the page
  const load = await p.evaluate(async area => { const out = [];
    for (const r of ['1_25', '2_5', '5', '10', '20']){ const t0 = performance.now(), im = new Image(); im.src = 'assets/maptex/' + area + '-' + r + '.webp'; await im.decode(); out.push({page:area + '-' + r, px:im.width + 'x' + im.height, decodeMs:Math.round(performance.now() - t0), mb:+(im.width*im.height*4/1048576).toFixed(1)}); }
    return out; }, AREA);
  const rows = [];
  for (const hex of [12, 31, 146.8, 240]){
    const r = await p.evaluate(async ([lat, lon, hex]) => { const im = window.__im, v = im.view, s = hex/12, x = OX + ((lon - WORLD.lon0)/360*W - 0.5)*HS*SQ3, y = OY + (YMAX - miller(lat))/(YMAX - YMIN)*(H - 1)*HS*1.5, m = document.getElementById('map').getBoundingClientRect();
      v.s = s; v.x = m.width/2 - x*s; v.y = m.height/2 - y*s; im.clampView(); im.redraw();
      for (let i = 0; i < 200; i++){ await new Promise(r => setTimeout(r, 100)); if (!im.zoomState().why.mtx && i > 20) break; }
      const time = on => { im.mtx.on = on; im.renderLayer(); const t = []; for (let i = 0; i < 5; i++){ const t0 = performance.now(); im.renderLayer(); t.push(performance.now() - t0); } t.sort((a, b) => a - b); return Math.round(t[2]); };
      const off = time(false), on = time(true); return {hex, newMs:on, todayMs:off}; }, [LAT, LON, hex]);
    rows.push(r); console.log(JSON.stringify(r)); }
  console.log(JSON.stringify({slow:SLOW, load, rows}));
  await b.close(); })().catch(e => { console.error(e); process.exit(1); });
