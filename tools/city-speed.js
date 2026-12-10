// The city look's cost on a phone (owner 04:55 part 4: the 7 levels on every town). On an emulated iPhone 14 Pro with the processor slowed
// 4x (about a mid-range phone), over a place with many towns, at the play zooms: the time until every town in view is baked, then the frame
// times while the map pans, and the page's memory; for the city look on every town (default), Ankara only (?cb=ankara, the test before) and
// none (?cb=0, the drawn boxes).
//   node tools/city-speed.js [--at lat,lon] [--hex 146.8,240] [--slow 4] [--modes all,ankara,0]      (bash tools/mkpage.sh first)
'use strict';
const { chromium, devices } = require('playwright'), path = require('path');
const ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const [LAT, LON] = (arg('at') || '50.6,8.2').split(',').map(Number), HEX = (arg('hex') || '146.8,240').split(',').map(Number), SLOW = +(arg('slow') || 4);
const MODES = (arg('modes') || 'all,ankara,0').split(',');
const pickNation = require(path.join(ROOT, '.test/pick-nation.js'));
const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length/2)] : 0; }, pct = (a, q) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length*q))] : 0; };
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--enable-precise-memory-info'] });
  for (const mode of MODES){
    const ctx = await b.newContext(devices['iPhone 14 Pro']), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.join(ROOT, '.test/page.html') + (mode === 'all' ? '' : '?cb=' + mode)); await p.waitForTimeout(800);
    await pickNation.toPicker(p); await p.click('[data-act="pickscn"][data-k="world64"]'); await pickNation(p, 'Germany'); await p.click('[data-act="begin"]'); await p.waitForTimeout(800);
    if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
    await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 120000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im; im.S.speed = 0; im.SET.tipsOff = true; im.SET.saver = false; });
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW });
    for (const hex of HEX){
      const r = await p.evaluate(async ([lat, lon, hex]) => { const im = window.__im, v = im.view, s = hex/12, m = document.getElementById('map').getBoundingClientRect();
        const x = OX + ((lon - WORLD.lon0)/360*W - 0.5)*HS*SQ3, y = OY + (YMAX - miller(lat))/(YMAX - YMIN)*(H - 1)*HS*1.5;
        v.s = s; v.x = m.width/2 - x*s; v.y = m.height/2 - y*s; im.clampView(); im.redraw();
        // settle: every town in view baked and the ground's jobs done (at most 3 minutes)
        const t0 = performance.now(); let ok = 0;
        for (let i = 0; i < 1800 && ok < 5; i++){ await new Promise(r => setTimeout(r, 100)); const w = im.zoomState().why; ok = !w.cityPend && !w.cwant && !w.dtBusy && !w.dtJob && !w.dtReady ? ok + 1 : 0; }
        const settle = performance.now() - t0 - 500;
        // pan: 90 frames, 3 css px a frame to the right and back, as a finger drag does (the town canvases redrawn, nothing rebaked)
        const ft = []; let last = performance.now();
        for (let f = 0; f < 90; f++){ await new Promise(r => requestAnimationFrame(r)); const t = performance.now(); ft.push(t - last); last = t; v.x += f < 45 ? 3 : -3; im.redraw(); }
        const mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize/1048576) : null;
        return {settle:Math.round(settle), ft, mem}; }, [LAT, LON, hex]);
      console.log(`${mode === 'all' ? 'every town' : mode === 'ankara' ? 'Ankara only' : 'none (boxes)'} | hex ${hex} | settled in ${(r.settle/1000).toFixed(1)} s | pan frame median ${med(r.ft).toFixed(0)} ms, 95% ${pct(r.ft, 0.95).toFixed(0)} ms | JS memory ${r.mem} MB`); }
    if (errs.length) console.log('page errors:', errs.slice(0, 3));
    await ctx.close(); }
  await b.close(); })().catch(e => { console.error(e); process.exit(1); });
