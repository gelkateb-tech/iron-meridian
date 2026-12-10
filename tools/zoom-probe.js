// The zoom probe (Step 1b, map texture and zoom): a slow, settled zoom over one place, from the widest flat view to the closest zoom, on
// desktop and phone. At each step the map is left to finish (no tile, bake or sea job pending), then screenshotted, and the state of every
// zoom-dependent part of the ground is written down, so every point where the look switches can be found and explained.
//   node tools/zoom-probe.js <tag> [--at lat,lon] [--steps n] [--only desk|phone] [--noon] [--q query (e.g. tex=0)] [--hex h1,h2,...] [--war Name,Name] [--mtxgrey v] [--cwait ms] [--page file] [--cbk v]      (bash tools/mkpage.sh first)
// Out (not kept in git): .shots-zoom/<tag>/<dev>-<nn>.png and <tag>/<dev>.json (one row per step: view.s, hex px, the detail tiles' bucket and
// fade, the far texture in use, the border and coast bands). tools/zoom-switch.py reads them and finds the jumps.
'use strict';
const { chromium, devices } = require('playwright'), path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), TAG = A[0] || 'now', arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const [LAT, LON] = (arg('at') || '39.93,32.86').split(',').map(Number), STEPS = +(arg('steps') || 64), ONLY = arg('only'), NOON = A.includes('--noon');
const OUT = path.join(ROOT, '.shots-zoom', TAG); fs.mkdirSync(OUT, {recursive:true});
const pickNation = require(path.join(ROOT, '.test/pick-nation.js'));
const DEV = {desk:{viewport:{width:1440, height:900}, deviceScaleFactor:2, isMobile:false, hasTouch:false}, phone:devices['iPhone 14 Pro']};
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), errors = [];
  for (const [dk, opt] of Object.entries(DEV)){ if (ONLY && ONLY !== dk) continue;
    const ctx = await b.newContext(opt), p = await ctx.newPage(); p.on('pageerror', e => errors.push(dk + ': ' + e.message));
    await p.goto('file://' + path.join(ROOT, '.test/' + (arg('page') || 'page.html')) + (arg('q') ? '?' + arg('q') : '')); await p.waitForTimeout(800);
    await pickNation.toPicker(p); await p.click('[data-act="pickscn"][data-k="world64"]'); await pickNation(p, 'Turkey'); await p.click('[data-act="begin"]'); await p.waitForTimeout(800);
    if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
    await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 120000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im; im.S.speed = 0; im.SET.tipsOff = true; im.SET.saver = false; im.redraw(); });
    if (arg('cbk')) await p.evaluate(v => { const c = window.__im.cb; c.k = v; c.cap = Math.max(1.05, v*0.9); c.redo(); window.__im.redraw(); }, +arg('cbk'));   // (--cbk v: the city look's buildings, how full on their lots)
    if (arg('mtxgrey')) await p.evaluate(v => { window.__im.mtx.grey = v; }, +arg('mtxgrey'));   // (--mtxgrey v: how much grey tint is taken out over the new ground, for before/after)
    if (arg('war')) console.log('war:', await p.evaluate(names => { const im = window.__im, out = []; for (const n of names){ const N = im.S.nations.find(x => x.name === n); if (N){ im.fix.declareWar(im.S.nations.find(x => x.name === 'Turkey').id, N.id); out.push(n); } } im.redraw(); return out; }, arg('war').split(',')));   // (--war A,B: at war with these, so the enemy red shows)
    if (NOON) await p.evaluate(lon => { const S = window.__im.S; S.sunOff = 0; S.hour = Math.floor(S.hour/24)*24 + 24 + Math.round(((12 - lon/15) + 48) % 24); window.__im.redraw(); }, LON);   /* (--noon: local noon at the place, as tools/road-shots.js does) */
    const MAP = await p.evaluate(() => { const r = document.getElementById('map').getBoundingClientRect(), sd = document.getElementById('side'), q = sd && sd.offsetParent ? sd.getBoundingClientRect() : null;
      const w = q && q.width < r.width*0.6 && q.left > r.left + r.width*0.4 ? q.left - r.left : r.width; return { w, h: r.height, top: r.top, left: r.left }; });
    const settle = async () => { for (let i = 0, ok = 0; i < 300 && ok < 3; i++){ await p.waitForTimeout(150); ok = await p.evaluate(() => { const w = window.__im.zoomState().why; return !w.dtBusy && !w.dtJob && !w.dtReady && !w.dtHold && !w.sea && !w.mtx && !w.snow && !w.lite && !(w.q > 0) && !(w.sq > 0); }) ? ok + 1 : 0;   /* (the ground's own jobs only: mapBusy() also counts CITY_PEND, which never clears at some views, see the Step 1b report) */ } await p.waitForTimeout(300); };
    const s0 = await p.evaluate(() => window.__im.zoomState().minS), s1 = 20, rows = [];
    const HEX = arg('hex') ? arg('hex').split(',').map(Number) : null;   // (--hex: these hex sizes only, in css px: view.s = hex/12)
    for (let i = 0; i <= (HEX ? HEX.length - 1 : STEPS); i++){ const s = HEX ? HEX[i]/12 : s0*Math.pow(s1/s0, i/STEPS);
      const st = await p.evaluate(([lat, lon, s, mw, mh]) => { const x = OX + ((lon - WORLD.lon0)/360*W - 0.5)*HS*SQ3, y = OY + (YMAX - miller(lat))/(YMAX - YMIN)*(H - 1)*HS*1.5, v = window.__im.view;
        v.s = s; v.x = mw/2 - x*s; v.y = mh/2 - y*s; window.__im.clampView(); window.__im.redraw(); return {cx:x, cy:y}; }, [LAT, LON, s, MAP.w, MAP.h]);
      await settle(); if (arg('cwait') && s*12 >= 100) await p.waitForTimeout(+arg('cwait'));   // (--cwait ms: close in, time for the city bakes, which settle() does not wait for)
      const r = await p.evaluate(() => window.__im.zoomState());
      const f = path.join(OUT, `${dk}-${String(i).padStart(2, '0')}.png`); await p.screenshot({ path: f });
      rows.push(Object.assign({i, file:path.basename(f), mapW:MAP.w, mapH:MAP.h, mapTop:MAP.top, mapLeft:MAP.left}, st, r)); console.log(dk, i, r.s.toFixed(3), 'hex', r.hexPx.toFixed(1), 'dt', r.dtAlpha.toFixed(2), 'b' + r.dtBucket, r.far, 'lod' + r.lod, r.coast); }
    fs.writeFileSync(path.join(OUT, dk + '.json'), JSON.stringify(rows, null, 1)); await ctx.close(); }
  await b.close(); if (errors.length){ console.log('page errors:', errors.slice(0, 5)); process.exit(1); } })().catch(e => { console.error(e); process.exit(1); });
