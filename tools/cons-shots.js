// Point 10 construction options (owner 10 Dec 17:10, 11 Dec 01:06): a new Airbase going up in a town, and a Factory going up a level, at
// three stages of progress, for today's look (the three pictures and the ring) and the options ?cons=1, 2, 3, g; a crop round the site each.
// A game as Turkey, the clock stopped, no forces, local noon; the site's town is NEAR (default Bursa), at hex HEX (default 240, the closest).
//   node tools/cons-shots.js <out-dir> [--only desk|phone] [--modes none,1,2,3,g] [--pf 0.2,0.55,0.85] [--near Bursa] [--hex 240]
//   (bash tools/mkpage.sh first)   Out: <out-dir>/cons-<mode>-<dev>-<site|level>-<pf>.png
'use strict';
const { chromium, devices } = require('playwright'), path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const OUT = path.resolve(A[0] || '.shots-zoom/cons'), MODES = (arg('modes') || 'none,1,2,3,g').split(','), PF = (arg('pf') || '0.2,0.55,0.85').split(',').map(Number);
const NEAR = arg('near') || 'Bursa', HEX = +(arg('hex') || 240), ONLY = arg('only');
fs.mkdirSync(OUT, {recursive:true});
const pickNation = require(path.join(ROOT, '.test/pick-nation.js')), ip13 = devices['iPhone 13'];
const DEV = {desk:{viewport:{width:1600, height:900}, deviceScaleFactor:1}, phone:{viewport:ip13.viewport, screen:ip13.screen, deviceScaleFactor:3, isMobile:true, hasTouch:true, userAgent:ip13.userAgent}};
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), errors = [];
  for (const [dk, opt] of Object.entries(DEV)){ if (ONLY && ONLY !== dk) continue;
    for (const mode of MODES){
      const ctx = await b.newContext(opt), p = await ctx.newPage(); p.on('pageerror', e => errors.push(dk + ' ' + mode + ': ' + e.message));
      await p.goto('file://' + path.resolve(arg('page') || path.join(ROOT, '.test/page.html')) + (mode === 'none' ? '' : '?cons=' + mode)); await p.waitForTimeout(800);
      const tap = s => opt.hasTouch ? p.tap(s) : p.click(s);
      await pickNation.toPicker(p); await tap('[data-act="pickscn"][data-k="world64"]'); await p.waitForTimeout(300); await pickNation(p, 'Turkey');
      await p.evaluate(() => document.querySelector('[data-act="begin"]').scrollIntoView()); await tap('[data-act="begin"]'); await p.waitForTimeout(800);
      if (await p.locator('[data-act="start"]').count()) await tap('[data-act="start"]');
      await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 120000 }); await p.waitForTimeout(1500);
      await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im; im.S.speed = 0; im.S.storms = []; im.S.armies.length = 0; im.SET.tipsOff = true; im.SET.saver = false;
        const x = document.querySelector('[data-act="side-x"]'); if (x && x.offsetParent) x.click(); });
      const MAP = await p.evaluate(() => { const r = document.getElementById('map').getBoundingClientRect(), sd = document.getElementById('side'), q = sd && sd.offsetParent ? sd.getBoundingClientRect() : null;
        const w = q && q.width < r.width*0.6 && q.left > r.left + r.width*0.4 ? q.left - r.left : r.width; return { w, h: r.height, x:r.left, y:r.top }; });
      for (const kind of ['site', 'level']) for (const pf of PF){
        const at = await p.evaluate(([nm, kind, pf]) => { const S = window.__im.S, P = G.P.find(Q => Q.city && Q.cityName === nm), id = P.id, lon = ((((P.cc % W) + 0.5)/W*360 + WORLD.lon0) + 540) % 360 - 180;
          S.sunOff = 0; S.hour = Math.floor(S.hour/24)*24 + 24 + Math.round(((12 - lon/15) + 48) % 24);
          for (const k of ['air', 'fac', 'rec', 'arms', 'silo', 'fort', 'yard']) S.bld[id][k] = 0;
          if (kind === 'site') S.cons[id] = {k:'air', lvl:1, h:Math.max(0.1, 48*(1 - pf)), h0:48};
          else { S.bld[id].fac = 2; S.cons[id] = {k:'fac', lvl:3, h:Math.max(0.1, 48*(1 - pf)), h0:48}; }
          return id; }, [NEAR, kind, pf]);
        await p.evaluate(([q, s, mw, mh]) => { const P = G.P[q], v = window.__im.view; v.s = s; v.x = mw/2 - P.x*s; v.y = mh/2 - P.y*s; window.__im.clampView(); window.__im.redraw(); }, [at, HEX/12, MAP.w, MAP.h]);
        for (let i = 0, ok = 0; i < 400 && ok < 4; i++){ await p.waitForTimeout(150); ok = await p.evaluate(() => { window.__im.redraw(); const w = window.__im.zoomState().why; return !w.cityPend && !w.cwant && !w.dtBusy && !w.dtJob; }) ? ok + 1 : 0; }
        await p.waitForTimeout(1500); await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); window.__im.redraw(); }); await p.waitForTimeout(300);
        const box = await p.evaluate(([q, k]) => { const d = window.__im.bn.dbg.find(e => e.p === q && e.k === k); return d ? d.box : null; }, [at, kind === 'site' ? 'air' : 'fac']);
        const cx = box ? (box[0] + box[2])/2 : MAP.w/2, cy = box ? (box[1] + box[3])/2 : MAP.h/2, W = dk === 'desk' ? 440 : 300, H = dk === 'desk' ? 340 : 300;
        const clip = {x:Math.max(0, MAP.x + cx - W/2), y:Math.max(0, MAP.y + cy - H*0.55), width:W, height:H};
        await p.screenshot({ path: path.join(OUT, `cons-${mode}-${dk}-${kind}-${pf}.png`), clip }); console.log(mode, dk, kind, pf, box ? 'box ok' : 'NO BOX'); }
      await ctx.close(); } }
  await b.close(); if (errors.length){ console.log('page errors:', errors.slice(0, 5)); process.exit(1); } console.log('page errors: none'); })().catch(e => { console.error(e); process.exit(1); });
