// The road screenshots (ROADS job): the same 12 views before and after a change to the roads.
//   node tools/road-shots.js <tag> [view ...] [--night]     (bash tools/mkpage.sh first; tag: before, after, after1, ...; --night: at local midnight)
// Views: france (between Dijon and Lyon: Haute-Marne, Cote-d'Or, Drome and Savoie in view), germany, usa; each at "play" zoom (province names
// shown) and "close" (the closest zoom); each on desktop (1440 x 900) and phone (iPhone 14 Pro). The cameras are written once to
// .shots-roads/views.json and read back from there on every later run, so before and after are exactly the same view. PNGs:
// .shots-roads/<view>-<zoom>-<desk|phone>-<tag>.png (not kept in git). A nations-world game, the clock paused at noon, fog off, no forces.
'use strict';
const { chromium, devices } = require('playwright'), path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, '.shots-roads'), VJ = path.join(OUT, 'views.json');
const pickNation = require(path.join(ROOT, '.test/pick-nation.js'));
const NIGHT = process.argv.includes('--night'), AV = process.argv.filter(a => a !== '--night'), TAG = AV[2] || 'before', ONLY = AV.slice(3);   // (--night: local midnight instead of noon, '-night' added to the names)
fs.mkdirSync(OUT, {recursive:true});
// the cameras: a lat/lon centre and view.s (hexPx = 12*s; play zoom 60 px a hex, the closest ZMAX 20 = 240 px a hex)
const DEF = {
  views:{ france:{lat:46.62, lon:5.25}, germany:{lat:51.0, lon:10.0}, usa:{lat:38.8, lon:-89.5},
    // the close zoom over the owner's circled spots: Cote-d'Or (Dijon), Germany's Kassel, the USA's St. Louis
    'france-close':{lat:47.32, lon:5.04}, 'germany-close':{lat:51.31, lon:9.5}, 'usa-close':{lat:38.63, lon:-90.2} },
  zooms:{play:5, close:20},
  devices:{desk:{viewport:{width:1440, height:900}, deviceScaleFactor:2, isMobile:false, hasTouch:false}, phone:'iPhone 14 Pro'} };
const V = fs.existsSync(VJ) ? JSON.parse(fs.readFileSync(VJ, 'utf8')) : (fs.writeFileSync(VJ, JSON.stringify(DEF, null, 1)), DEF);
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), errors = [];
  for (const [dk, dv] of Object.entries(V.devices)){
    const opt = typeof dv === 'string' ? devices[dv] : dv, ctx = await b.newContext(opt), p = await ctx.newPage();
    p.on('pageerror', e => errors.push(dk + ': ' + e.message));
    await p.goto('file://' + path.join(ROOT, '.test/page.html')); await p.waitForTimeout(800);
    await pickNation.toPicker(p); await p.click('[data-act="pickscn"][data-k="world64"]'); await pickNation(p, 'France'); await p.click('[data-act="begin"]'); await p.waitForTimeout(800);
    if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
    await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 90000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im; im.S.speed = 0; im.SET.tipsOff = true; im.SET.saver = false; DEV.reveal = true; im.S.sunOff = 0; im.S.armies.length = 0; im.air.visibleSet(); im.redraw(); });
    // the part of the map not under the side panel (the views are centred there)
    const MAP = await p.evaluate(() => { const r = document.getElementById('map').getBoundingClientRect(), sd = document.getElementById('side'), q = sd && sd.offsetParent ? sd.getBoundingClientRect() : null;
      const w = q && q.width < r.width*0.6 && q.left > r.left + r.width*0.4 ? q.left - r.left : r.width; return { w, h: r.height }; });
    const settle = async () => { for (let i = 0, ok = 0; i < 200 && ok < 3; i++){ await p.waitForTimeout(150); ok = await p.evaluate(() => { window.__im.redraw(); return !window.__im.mapBusy(); }) ? ok + 1 : 0; } await p.waitForTimeout(400); };
    for (const vn of ['france', 'germany', 'usa']) for (const [zn, s] of Object.entries(V.zooms)){
      const name = `${vn}-${zn}-${dk}${NIGHT ? '-night' : ''}-${TAG}`; if (ONLY.length && !ONLY.some(o => name.startsWith(o))) continue;
      const c = V.views[zn === 'close' && V.views[vn + '-close'] ? vn + '-close' : vn];
      await p.evaluate(([lat, lon, s, mw, mh, lh]) => { const S = window.__im.S; S.hour = 227*24 + Math.round(((lh - lon/15) + 48) % 24);
        const x = OX + ((lon - WORLD.lon0)/360*W - 0.5)*HS*SQ3, y = OY + (YMAX - miller(lat))/(YMAX - YMIN)*(H - 1)*HS*1.5, v = window.__im.view; v.s = s; v.x = mw/2 - x*s; v.y = mh/2 - y*s; window.__im.redraw(); }, [c.lat, c.lon, s, MAP.w, MAP.h, NIGHT ? 0 : 12]);
      await settle(); await p.screenshot({ path: path.join(OUT, name + '.png') }); console.log(name); }
    await ctx.close(); }
  await b.close(); if (errors.length){ console.log('page errors:', errors.slice(0, 5)); process.exit(1); } })().catch(e => { console.error(e); process.exit(1); });
