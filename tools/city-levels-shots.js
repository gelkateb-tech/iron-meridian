// The city levels side by side (owner 10 Dec 05:55: the city look by level 1-7): one town of each level, the nearest to a place (default
// Ankara), each centred at the same zooms on desktop and phone, with every town in the city look (?cb=all), at local noon.
//   node tools/city-levels-shots.js <tag> [--hex 60,146.8] [--near lat,lon] [--only desk|phone] [--q extra-query] [--lv 6,7] [--cwait ms]
// Out (not kept in git): .shots-zoom/<tag>/<dev>-hex<h>-L<level>.png and <tag>/towns.json (the towns, their levels and real populations)
'use strict';
const { chromium, devices } = require('playwright'), path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), TAG = A[0] || 'levels', arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const HEX = (arg('hex') || '60,146.8').split(',').map(Number), [NLAT, NLON] = (arg('near') || '39.93,32.86').split(',').map(Number), ONLY = arg('only');
const OUT = path.join(ROOT, '.shots-zoom', TAG); fs.mkdirSync(OUT, {recursive:true});
const pickNation = require(path.join(ROOT, '.test/pick-nation.js'));
const DEV = {desk:{viewport:{width:1440, height:900}, deviceScaleFactor:1, isMobile:false, hasTouch:false}, phone:devices['iPhone 14 Pro']};
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), errors = [];
  for (const [dk, opt] of Object.entries(DEV)){ if (ONLY && ONLY !== dk) continue;
    const ctx = await b.newContext(opt), p = await ctx.newPage(); p.on('pageerror', e => errors.push(dk + ': ' + e.message));
    await p.goto('file://' + path.join(ROOT, '.test/page.html') + '?cb=all' + (arg('q') ? '&' + arg('q') : '')); await p.waitForTimeout(800);
    await pickNation.toPicker(p); await p.click('[data-act="pickscn"][data-k="world64"]'); await pickNation(p, 'Turkey'); await p.click('[data-act="begin"]'); await p.waitForTimeout(800);
    if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
    await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 120000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im; im.S.speed = 0; im.SET.tipsOff = true; im.SET.saver = false; im.redraw(); });
    // one town of each level, the nearest to the place
    const towns = await p.evaluate(([la, lo]) => { const out = [];
      for (let L = 1; L <= 7; L++){ let best = null, bd = Infinity; for (const P of G.P){ if (!P.city || P.sea || cityLv(P.id) !== L) continue; const d = Math.hypot(P.lat - la, (P.lon != null ? P.lon : 0) - lo);
          const lon = ((((P.cc % W) + 0.5)/W*360 + WORLD.lon0) + 540) % 360 - 180, dd = Math.hypot(P.lat - la, (lon - lo)*Math.cos(la*Math.PI/180)); if (dd < bd){ bd = dd; best = {L, p:P.id, name:P.cityName, lat:P.lat, lon, real:cityReal0(P.id)}; } }
        if (best) out.push(best); }
      return out; }, [NLAT, NLON]);
    fs.writeFileSync(path.join(OUT, 'towns.json'), JSON.stringify(towns, null, 1)); console.log(towns.map(t => `L${t.L} ${t.name} (${t.real}k)`).join(', '));
    const MAP = await p.evaluate(() => { const r = document.getElementById('map').getBoundingClientRect(), sd = document.getElementById('side'), q = sd && sd.offsetParent ? sd.getBoundingClientRect() : null;
      const w = q && q.width < r.width*0.6 && q.left > r.left + r.width*0.4 ? q.left - r.left : r.width; return { w, h: r.height }; });
    for (const t of towns){ if (arg('lv') && !arg('lv').split(',').map(Number).includes(t.L)) continue;
      await p.evaluate(lon => { const S = window.__im.S; S.sunOff = 0; S.hour = Math.floor(S.hour/24)*24 + 24 + Math.round(((12 - lon/15) + 48) % 24); }, t.lon);
      for (const hx of HEX){
        await p.evaluate(([q, s, mw, mh]) => { const P = G.P[q], v = window.__im.view;   // (the town's own point)
          v.s = s; v.x = mw/2 - P.x*s; v.y = mh/2 - P.y*s; window.__im.clampView(); window.__im.redraw(); }, [t.p, hx/12, MAP.w, MAP.h]);
        for (let i = 0, ok = 0; i < 300 && ok < 3; i++){ await p.waitForTimeout(150); ok = await p.evaluate(() => { const w = window.__im.zoomState().why; return !w.dtBusy && !w.dtJob && !w.dtReady && !w.dtHold && !w.sea && !w.mtx; }) ? ok + 1 : 0; }
        await p.waitForTimeout(hx >= 100 ? +(arg("cwait") || 14000) : 2500);   // (the city bakes: a level 7 town takes a while)
        // where the town's point is on the screen (the map canvas may start under the top bar): written beside the shot for cropping
        const at = await p.evaluate(q => { const P = G.P[q], v = window.__im.view, c = document.querySelector('#map canvas') || document.getElementById('map'), r = c.getBoundingClientRect(); return {x:r.left + P.x*v.s + v.x, y:r.top + P.y*v.s + v.y}; }, t.p);
        const f = path.join(OUT, `${dk}-hex${hx}-L${t.L}`); await p.screenshot({ path: f + '.png' }); fs.writeFileSync(f + '.json', JSON.stringify(at)); } }
    await ctx.close(); }
  await b.close(); if (errors.length){ console.log('page errors:', errors.slice(0, 5)); process.exit(1); } })().catch(e => { console.error(e); process.exit(1); });
