// Map markers sheets (owner 2026-12-11): Afghanistan around Kabul, on desktop (1600x900, ratio 2) and an emulated iPhone 14 Pro, at the opening zoom, mid zoom and close
// zoom, with planes of the player, an ally and an enemy in the air, dug-in troops, cities and resources. The clock is stopped, storms off.
//   node tools/markers-shots.js <out-dir> <tag> [--q query] [--only desk|phone] [--hex open,60,100,146.8,240] [--page file]    (bash tools/mkpage.sh first)
//   Out: <out-dir>/<tag>-<dev>-<zoom>.png (turn to JPG <= 1600 px wide afterwards)   exit 1 on a page error
'use strict';
const { chromium, devices } = require('playwright'), path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const OUT = path.resolve(A[0] || '.shots-zoom/markers'), TAG = A[1] || 'm', PAGE = path.resolve(arg('page') || path.join(ROOT, '.test/page.html')), HEX = (arg('hex') || 'open,60,100,146.8,240').split(','), ONLY = arg('only');
fs.mkdirSync(OUT, { recursive: true });
const pickNation = require(path.join(ROOT, '.test/pick-nation.js')), ip = devices['iPhone 14 Pro'];
const DEV = {desk:{viewport:{width:1600, height:900}, deviceScaleFactor:2, isMobile:false, hasTouch:false},
  phone:{viewport:ip.viewport, screen:ip.screen, deviceScaleFactor:ip.deviceScaleFactor, isMobile:true, hasTouch:true, userAgent:ip.userAgent}};
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), errors = [];
  for (const [dk, opt] of Object.entries(DEV)){ if (ONLY && ONLY !== dk) continue;
    const ctx = await b.newContext(opt), p = await ctx.newPage(); p.on('pageerror', e => errors.push(dk + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(dk + ' console: ' + m.text().slice(0, 300)); });
    await p.goto('file://' + PAGE + (arg('q') ? '?' + arg('q') : '')); await p.waitForTimeout(800);
    const tap = s => opt.hasTouch ? p.tap(s) : p.click(s);
    await pickNation.toPicker(p); await tap('[data-act="pickscn"][data-k="world64"]'); await p.waitForTimeout(300); await pickNation(p, 'Afghanistan');
    await p.evaluate(() => document.querySelector('[data-act="begin"]').scrollIntoView()); await tap('[data-act="begin"]'); await p.waitForTimeout(800);
    if (await p.locator('[data-act="start"]').count()) await tap('[data-act="start"]');
    await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 120000 }); await p.waitForTimeout(1500);
    const hex0 = await p.evaluate(() => Math.round(window.__im.view.s*12*10)/10);
    // the scene: Kabul's neighbourhood; the other forces cleared; own dug-in infantry and tank at Kabul, an enemy and an allied stack nearby; planes of the player, an ally and an enemy over it
    const sc = await p.evaluate(() => { const im = window.__im, S = im.S, G = im.G; S.speed = 0; S.storms = []; im.SET.tipsOff = true; im.SET.saver = false;
      const cap = S.nations[0].capital, K = G.P[cap]; S.armies.length = 0;
      const near = G.P.filter(P => !P.sea && P.id !== cap && Math.hypot(P.x - K.x, P.y - K.y) < 70).sort((a, b) => Math.hypot(a.x - K.x, a.y - K.y) - Math.hypot(b.x - K.x, b.y - K.y));
      const nm = n => S.nations.findIndex(N => N.name === n), pk = nm('Pakistan'), ir = nm('Iran'), ally = pk >= 0 ? pk : 1, foe = ir >= 0 ? ir : 2;
      S.rel[rkeyC(0, ally)] = {st:'ally', since:0, until:null}; S.rel[rkeyC(0, foe)] = {st:'war', since:0, until:null};
      const mine = near.filter(P => S.owner[P.id] === 0), their = near.filter(P => S.owner[P.id] !== 0);
      const g = (o, p, u, dug) => { const a = addArmy(o, p, u); a.m = 90; a.still = S.hour - 40; if (dug) a.stance = 'defend'; return a; };
      g(0, cap, {inf:3, tank:2}, true); if (mine[0]) g(0, mine[0].id, {inf:2, art:1}, true); if (mine[1]) g(0, mine[1].id, {mlrs:1, sam:1}, true);
      const fly = (o, base, tgt, t) => { const a = addArmy(o, base, {[t]:1}); a.air = {base, cd:0}; a.fly = {tgt, kind:'patrol', ph:'patrol', t:0, hrs:40}; return a; };
      const pts = [cap, ...near.slice(0, 7).map(P => P.id)];
      fly(0, cap, pts[0], 'asf'); fly(0, cap, pts[1], 'jet'); fly(ally, cap, pts[2], 'asf'); fly(ally, cap, pts[0], 'bomb'); fly(foe, cap, pts[3], 'jet'); fly(foe, cap, pts[1], 'stealth'); fly(0, cap, pts[4], 'awacs'); fly(ally, cap, pts[5], 'heli');
      S.armies.forEach(a => { a.m = 90; }); im.SET.tipsOff = true; const x = document.querySelector('[data-act="side-x"]'); if (x && x.offsetParent) x.click(); im.redraw();
      return {cap, kx:K.x, ky:K.y, ally, foe, n:S.armies.length}; });
    console.log(dk, 'scene', JSON.stringify(sc), 'opens at hex', hex0);
    const MAP = await p.evaluate(() => { const r = document.getElementById('map').getBoundingClientRect(), sd = document.getElementById('side'), q = sd && sd.offsetParent ? sd.getBoundingClientRect() : null; const w = q && q.width < r.width*0.6 && q.left > r.left + r.width*0.4 ? q.left - r.left : r.width; return { w, h: r.height }; });
    for (const hx0 of HEX){ const hx = hx0 === 'open' ? hex0 : +hx0, hn = hx0 === 'open' ? 'open' : 'hex' + hx0;
      await p.evaluate(([x, y, s, mw, mh]) => { document.querySelectorAll('.toast,.modal').forEach(t => t.remove()); const v = window.__im.view; v.s = s; v.x = mw/2 - x*s; v.y = mh/2 - y*s; window.__im.clampView(); window.__im.redraw(); }, [sc.kx, sc.ky, hx/12, MAP.w, MAP.h]);
      let ok = 0; for (let i = 0; i < 300 && ok < 5; i++){ await p.waitForTimeout(150); ok = await p.evaluate(() => { window.__im.S.storms = []; const w = window.__im.zoomState().why; return !w.cityPend && !w.cwant && !w.dtBusy && !w.dtLeft ? 1 : 0; }).then(v => v ? ok + 1 : 0).catch(() => 0); }
      await p.waitForTimeout(1500); await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove()));
      await p.screenshot({ path: path.join(OUT, `${TAG}-${dk}-${hn}.png`) }); console.log(TAG, dk, hn, 'hex', hx); }
    await ctx.close(); }
  await b.close(); if (errors.length){ console.log('page errors:', errors.slice(0, 5)); process.exit(1); } console.log('page errors: none'); })().catch(e => { console.error(e); process.exit(1); });
