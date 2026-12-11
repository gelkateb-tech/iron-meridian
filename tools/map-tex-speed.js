// Step 1b: the phone speed of the new ground (the full world texture, MAP-TEX). On an emulated phone (iPhone 14 Pro screen) with the
// processor slowed 4x (about a mid-range phone), over one place at the four test zooms: the time of a full map render with the new ground
// and without it (?tex=0's look), how long the pages in view take to arrive and decode after the view is set, how many pages are decoded
// and kept (1 MB each), and how many bytes were fetched (each page by its own byte range: Chrome honours ranges on file:// too).
//   node tools/map-tex-speed.js [--at lat,lon] [--slow 4] [--q soft=0]      (bash tools/mkpage.sh first)
'use strict';
const { chromium, devices } = require('playwright'), path = require('path');
const ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const [LAT, LON] = (arg('at') || '39.93,32.86').split(',').map(Number), SLOW = +(arg('slow') || 4);
const pickNation = require(path.join(ROOT, '.test/pick-nation.js'));
(async () => { const base = 'file://' + path.join(ROOT, '.test/page.html');
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), ctx = await b.newContext(devices['iPhone 14 Pro']), p = await ctx.newPage();
  await p.goto(base + (arg('q') ? '?' + arg('q') : '')); await p.waitForTimeout(800);
  await pickNation.toPicker(p); if (await p.locator('[data-act="pickscn"][data-k="world64"]').count()) await p.click('[data-act="pickscn"][data-k="world64"]'); await pickNation(p, 'Turkey');   // (over http the start screen is the players' one: the nations world) await p.click('[data-act="begin"]'); await p.waitForTimeout(800);
  if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im; im.S.speed = 0; im.SET.tipsOff = true; im.SET.saver = false; });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW });
  const rows = [];
  for (const hex of (arg('hex') ? arg('hex').split(',').map(Number) : [12, 31, 146.8, 240])){
    const r = await p.evaluate(async ([lat, lon, hex]) => { const im = window.__im, v = im.view, s = hex/12, x = OX + ((lon - WORLD.lon0)/360*W - 0.5)*HS*SQ3, y = OY + (YMAX - miller(lat))/(YMAX - YMIN)*(H - 1)*HS*1.5, m = document.getElementById('map').getBoundingClientRect();
      v.s = s; v.x = m.width/2 - x*s; v.y = m.height/2 - y*s; im.clampView(); const g0 = im.mtx.got, t0 = performance.now(); im.redraw(); im.renderLayer(); let tl = 0;
      for (let i = 0; i < 1200; i++){ await new Promise(r => setTimeout(r, 50)); if (!im.mtx.pend){ if (!tl) tl = performance.now() - t0; if (i > 20) break; } else tl = 0; }   // (the game's own redraws only)
      const time = on => { im.mtx.on = on; im.renderLayer(); const t = []; for (let i = 0; i < 5; i++){ const t0 = performance.now(); im.renderLayer(); t.push(performance.now() - t0); } t.sort((a, b) => a - b); return Math.round(t[2]); };
      const off = time(false), on = time(true); let buf = 0; for (const L of im.mtx.L) for (const P of L.packs) if (P.buf) buf += P.buf.byteLength;
      return {hex, newMs:on, todayMs:off, pagesInMs:Math.round(tl), fetchedKB:Math.round((im.mtx.got - g0)/1024), decoded:im.mtx.n, decodedMB:im.mtx.n, packBufMB:+(buf/1048576).toFixed(1)}; }, [LAT, LON, hex]);
    rows.push(r); console.log(JSON.stringify(r)); }
  console.log(JSON.stringify({slow:SLOW, at:[LAT, LON], rows}));
  await b.close(); })().catch(e => { console.error(e); process.exit(1); });
