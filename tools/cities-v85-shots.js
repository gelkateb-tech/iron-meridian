// The cities decision sheets (owner 11 Dec 01:06, point 6): one look of the towns at Ankara, Istanbul and Brussels, on desktop (1600x900) and
// an emulated iPhone 13, at the game's opening zoom (the home view when a game starts), mid (hex 146.8) and close (hex 240), at local noon,
// every town at its own level (a fresh game as Turkey, the clock stopped, no forces, no storms, no toasts). The look is picked by the page's
// query: '' (this branch: the v85 towns), 'city=v88' (today's picture cities), 'ctex=mock' (v85 with the code-only texture mock), ...
//   node tools/cities-v85-shots.js <out-dir> <tag> [--q query] [--only desk|phone] [--hex open,146.8,240] [--at ankara,istanbul,brussels] [--page file]
//   (bash tools/mkpage.sh first)   Out: <out-dir>/<tag>-<place>-<dev>-<zoom>.png
'use strict';
const { chromium, devices } = require('playwright'), path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const OUT = path.resolve(A[0] || '.shots-zoom/cities-v85'), TAG = A[1] || 'v85', PAGE = path.resolve(arg('page') || path.join(ROOT, '.test/page.html'));
const HEX = (arg('hex') || 'open,146.8,240').split(','), ONLY = arg('only'), AT = (arg('at') || 'ankara,istanbul,brussels').split(',');
const PLACE = {ankara:'Ankara', istanbul:'Istanbul', brussels:'Brussels', algiers:'Algiers'};
fs.mkdirSync(OUT, {recursive:true});
const pickNation = require(path.join(ROOT, '.test/pick-nation.js'));
const ip13 = devices['iPhone 13'];
const DEV = {desk:{viewport:{width:1600, height:900}, deviceScaleFactor:1, isMobile:false, hasTouch:false},
  phone:{viewport:ip13.viewport, screen:ip13.screen, deviceScaleFactor:ip13.deviceScaleFactor, isMobile:true, hasTouch:true, userAgent:ip13.userAgent}};
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), errors = [];
  for (const [dk, opt] of Object.entries(DEV)){ if (ONLY && ONLY !== dk) continue;
    const ctx = await b.newContext(opt), p = await ctx.newPage(); p.on('pageerror', e => errors.push(dk + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(dk + ' console: ' + m.text().slice(0, 300)); });
    await p.goto('file://' + PAGE + (arg('q') ? '?' + arg('q') : '')); await p.waitForTimeout(800);
    const tap = s => opt.hasTouch ? p.tap(s) : p.click(s);
    await pickNation.toPicker(p); await tap('[data-act="pickscn"][data-k="world64"]'); await p.waitForTimeout(300); await pickNation(p, 'Turkey');
    await p.evaluate(() => document.querySelector('[data-act="begin"]').scrollIntoView()); await tap('[data-act="begin"]'); await p.waitForTimeout(800);
    if (await p.locator('[data-act="start"]').count()) await tap('[data-act="start"]');
    await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 120000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im; im.S.speed = 0; im.S.storms = []; im.S.armies.length = 0; im.SET.tipsOff = true; im.SET.saver = false;
      const x = document.querySelector('[data-act="side-x"]'); if (x && x.offsetParent) x.click(); im.redraw(); });
    const MAP = await p.evaluate(() => { const r = document.getElementById('map').getBoundingClientRect(), sd = document.getElementById('side'), q = sd && sd.offsetParent ? sd.getBoundingClientRect() : null;
      const w = q && q.width < r.width*0.6 && q.left > r.left + r.width*0.4 ? q.left - r.left : r.width; return { w, h: r.height }; });
    const hex0 = await p.evaluate(() => Math.round(window.__im.view.s*12*10)/10); console.log(dk, 'opens at hex', hex0);
    for (const at of AT){ const nm = PLACE[at] || at;
      const t = await p.evaluate(nm => { const P = G.P.find(Q => Q.city && Q.cityName === nm); const lon = ((((P.cc % W) + 0.5)/W*360 + WORLD.lon0) + 540) % 360 - 180; return {p:P.id, lon, lv:cityLv(P.id)}; }, nm);
      await p.evaluate(lon => { const S = window.__im.S; S.sunOff = 0; S.hour = Math.floor(S.hour/24)*24 + 24 + Math.round(((12 - lon/15) + 48) % 24); }, t.lon);
      for (const hx0 of HEX){ const hx = hx0 === 'open' ? hex0 : +hx0, hn = hx0 === 'open' ? 'open' : 'hex' + hx0;
        await p.evaluate(([q, s, mw, mh]) => { document.querySelectorAll('.toast,.modal').forEach(t => t.remove()); const P = G.P[q], v = window.__im.view; v.s = s; v.x = mw/2 - P.x*s; v.y = mh/2 - P.y*s; window.__im.clampView(); window.__im.redraw(); }, [t.p, hx/12, MAP.w, MAP.h]);
        let ok = 0, i = 0; const t0 = Date.now(); for (; i < 1200 && ok < 5; i++){ await p.waitForTimeout(150); ok = await p.evaluate(() => { window.__im.S.storms = []; const w = window.__im.zoomState().why; return !w.cityPend && !w.cwant && !w.dtBusy && !w.dtJob && !w.dtReady && !w.dtHold && !w.mtx; }) ? ok + 1 : 0; }
        for (let j = 0; j < 200; j++){ const ids = await p.evaluate(() => { const im = window.__im, v = im.view, m = document.getElementById('map').getBoundingClientRect(), w = im.zoomState().why;
            const x0 = -v.x/v.s, y0 = -v.y/v.s, x1 = (m.width - v.x)/v.s, y1 = (m.height - v.y)/v.s, id = k => typeof k === 'number' ? k : +String(k).slice(1).split('|')[0];
            return [...(w.cmissk || []), ...(w.cjobk || [])].map(id).filter(i => G.P[i] && G.P[i].x > x0 - 30 && G.P[i].x < x1 + 30 && G.P[i].y > y0 - 30 && G.P[i].y < y1 + 30); });
          if (!ids.length) break; await p.waitForTimeout(300); }
        if (ok < 5) console.log('  (not settled after', Math.round((Date.now() - t0)/1000), 's)');
        await p.waitForTimeout(1200); await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove()));
        await p.screenshot({ path: path.join(OUT, `${TAG}-${at}-${dk}-${hn}.png`) }); console.log(TAG, at, 'L' + t.lv, dk, hn, 'hex', hx, Math.round((Date.now() - t0)/1000) + ' s'); } }
    await ctx.close(); }
  await b.close(); if (errors.length){ console.log('page errors:', errors.slice(0, 5)); process.exit(1); } console.log('page errors: none'); })().catch(e => { console.error(e); process.exit(1); });
