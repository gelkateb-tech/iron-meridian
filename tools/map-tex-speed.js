// Step 1b: the phone speed of the new ground (the full world texture, MAP-TEX). On an emulated phone (iPhone 14 Pro screen) with the
// processor slowed 4x (about a mid-range phone), over one place at the four test zooms: the time of a full map render with the new ground
// and without it (?tex=0's look), how long the pages in view take to arrive and decode after the view is set, how many pages are decoded
// and kept (1 MB each), and (over http) how many bytes the phone fetched.
//   node tools/map-tex-speed.js [--at lat,lon] [--slow 4] [--http]      (bash tools/mkpage.sh first; --http: through tools/serve-range.js,
//   which serves byte ranges as a real host does, so each page is fetched on its own; without it the page is opened from file://, where
//   a pack is read whole)
'use strict';
const { chromium, devices } = require('playwright'), path = require('path'), { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const [LAT, LON] = (arg('at') || '39.93,32.86').split(',').map(Number), SLOW = +(arg('slow') || 4), HTTP = A.includes('--http');
const pickNation = require(path.join(ROOT, '.test/pick-nation.js'));
(async () => { let srv = null, base = 'file://' + path.join(ROOT, '.test/page.html');
  if (HTTP){ srv = spawn('node', [path.join(__dirname, 'serve-range.js'), path.join(ROOT, '.test'), '8766']); await new Promise(r => srv.stdout.once('data', r)); base = 'http://localhost:8766/page.html'; }
  const stats = async () => HTTP ? (await (await fetch('http://localhost:8766/__stats')).json()) : null;
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), ctx = await b.newContext(devices['iPhone 14 Pro']), p = await ctx.newPage();
  await p.goto(base); await p.waitForTimeout(800);
  await pickNation.toPicker(p); await p.click('[data-act="pickscn"][data-k="world64"]'); await pickNation(p, 'Turkey'); await p.click('[data-act="begin"]'); await p.waitForTimeout(800);
  if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im; im.S.speed = 0; im.SET.tipsOff = true; im.SET.saver = false; });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW });
  const rows = [];
  for (const hex of [12, 31, 146.8, 240]){ const s0 = await stats();
    const r = await p.evaluate(async ([lat, lon, hex]) => { const im = window.__im, v = im.view, s = hex/12, x = OX + ((lon - WORLD.lon0)/360*W - 0.5)*HS*SQ3, y = OY + (YMAX - miller(lat))/(YMAX - YMIN)*(H - 1)*HS*1.5, m = document.getElementById('map').getBoundingClientRect();
      v.s = s; v.x = m.width/2 - x*s; v.y = m.height/2 - y*s; im.clampView(); const t0 = performance.now(); im.redraw(); im.renderLayer(); let tl = 0;
      for (let i = 0; i < 600; i++){ await new Promise(r => setTimeout(r, 50)); if (!im.mtx.pend){ if (!tl) tl = performance.now() - t0; if (i > 20) break; } else tl = 0; im.renderLayer(); }
      const time = on => { im.mtx.on = on; im.renderLayer(); const t = []; for (let i = 0; i < 5; i++){ const t0 = performance.now(); im.renderLayer(); t.push(performance.now() - t0); } t.sort((a, b) => a - b); return Math.round(t[2]); };
      const off = time(false), on = time(true); let buf = 0; for (const L of im.mtx.L) for (const P of L.packs) if (P.buf) buf += P.buf.byteLength;
      return {hex, newMs:on, todayMs:off, pagesInMs:Math.round(tl), decoded:im.mtx.n, packBufMB:+(buf/1048576).toFixed(1)}; }, [LAT, LON, hex]);
    const s1 = await stats(); if (s1) Object.assign(r, {fetchedKB:Math.round((s1.bytes - s0.bytes)/1024), rangeReq:s1.range - s0.range, fullReq:s1.full - s0.full});
    rows.push(r); console.log(JSON.stringify(r)); }
  console.log(JSON.stringify({slow:SLOW, at:[LAT, LON], http:HTTP, rows}));
  await b.close(); if (srv) srv.kill(); })().catch(e => { console.error(e); process.exit(1); });
