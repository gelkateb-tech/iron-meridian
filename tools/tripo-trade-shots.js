// Trade convoys in the game, close in (part C, owner 2026-12-11 16:48: "build ALL FOUR from sheet 13 ... Mix them on the trade lanes so they look real"):
// shipping routes on, the busiest stretch of sea lane near Turkey found by counting the convoys drawn, then shots at the near and the closest zoom on
// desktop and phone. TRIPO=0 shows today's convoys (the before). Files: <SHOTS_DIR>/trade-<tag>-<device>-<zoom>.jpg
//   node tools/tripo-trade-shots.js <tag>        (needs .test/page.html: bash tools/mkpage.sh)
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..'), pickNation = require(path.join(__dirname, '..', '.test/pick-nation.js')), SH = path.join(ROOT, 'tripo-out/show', process.env.SHOTS_DIR || 'shots9'), TAG = process.argv[2] || 'after';
fs.mkdirSync(SH, { recursive: true });
const DEV = { desk: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }, phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } };
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), errs = [];
  for (const dk of (process.env.DEVICE ? [process.env.DEVICE] : ['desk', 'phone'])) {
    const ctx = await b.newContext(DEV[dk]), p = await ctx.newPage(); p.on('pageerror', e => errs.push(dk + ': ' + e.message));
    await p.goto('file://' + path.join(ROOT, '.test/page.html') + '?tripo=' + (process.env.TRIPO === '0' ? 0 : 1)); await p.waitForTimeout(800);
    await pickNation(p, 'Turkey'); await p.click('[data-act="begin"]'); await p.waitForTimeout(800);
    if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
    await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 90000 }); await p.waitForTimeout(1200);
    await p.click('[data-act="tip-skip"]', { timeout: 1500 }).catch(() => {});
    // shipping routes on, the clock stopped at local noon; then the sea zones from Gibraltar to the Gulf scanned at the near zoom for the most convoys drawn
    const cand = await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im, S = im.S, G = im.G; S.speed = 0; im.SET.tipsOff = true; im.SET.shipRoutes = true;
      S.hour = 227*24 + Math.round(((12 - 32.86/15) + 48) % 24); const P0 = G.P[1110];
      return G.P.filter(q => q && q.sea && Math.abs(q.x - P0.x) <= 420 && Math.abs(q.y - P0.y) <= 260).filter((q, i) => i % 3 === 0).map(q => [q.id, q.x, q.y]); });
    let best = null;   // (each spot drawn for a frame, then the convoys drawn counted)
    for (const [id, x, y] of cand) { const n = await p.evaluate(([x, y]) => new Promise(res => { const im = window.__im, v = im.view, r = document.getElementById('map').getBoundingClientRect(); v.s = 12; v.x = r.width/2 - x*12; v.y = r.height/2 - y*12; im.redraw();
        requestAnimationFrame(() => requestAnimationFrame(() => res(im.uicon.tradeDrawn))); }), [x, y]); if (!best || n > best.n) best = { n, x, y, id }; }
    console.log(dk, 'best sea zone', JSON.stringify(best));
    console.log(dk, 'sea routes', await p.evaluate(() => { const R = (window.__im.S.trade || { routes: [] }).routes.filter(r => r.kind === 'sea'), oil = d => R.filter(r => d(r) && d(r).k === 'oil').length;
      return JSON.stringify({ sea: R.length, oil_to_a: oil(r => r.va), oil_to_b: oil(r => r.vb), goods: R.map(r => (r.va || {}).k + '/' + (r.vb || {}).k) }); }));   // (how many lanes carry oil: their ships are tankers)
    // the convoys drawn there (tradeShip wrapped to note each one's spot), and the camera on one of them: a tanker if one is drawn, else the biggest
    const ship = await p.evaluate(([x, y]) => new Promise(res => { const im = window.__im, v = im.view, r = document.getElementById('map').getBoundingClientRect(), seen = [];
      window.__trPos = [];   // (the page's test hook: each convoy drawn, [screen x, y, kind])
      v.s = 12; v.x = r.width/2 - x*12; v.y = r.height/2 - y*12; im.redraw();
      requestAnimationFrame(() => requestAnimationFrame(() => { for (const [sx, sy, k] of window.__trPos) seen.push({ wx: (sx - v.x)/v.s, wy: (sy - v.y)/v.s, k }); window.__trPos = null; const pk = seen.find(q => q.k === 'tanker') || seen.find(q => q.k === 'big') || seen[0]; res({ pk, n: seen.length, kinds: seen.map(q => q.k) }); })); }), [best.x, best.y]);
    console.log(dk, 'convoys', JSON.stringify(ship));
    const tgt = ship.pk || { wx: best.x, wy: best.y }, cx = dk === 'phone' ? 0.5 : 0.4;
    for (const [zn, s] of [['near', 12], ['close', 20]]) {
      await p.evaluate(([x, y, s, cx]) => { const im = window.__im, v = im.view, r = document.getElementById('map').getBoundingClientRect(); v.s = s; v.x = r.width*cx - x*s; v.y = r.height*0.5 - y*s; im.redraw(); }, [tgt.wx, tgt.wy, s, cx]);
      for (let i = 0, ok = 0; i < 200 && ok < 3; i++) { await p.waitForTimeout(150); ok = await p.evaluate(() => { window.__im.redraw(); return !window.__im.mapBusy(); }) ? ok + 1 : 0; }
      await p.waitForTimeout(600); const n = `trade-${TAG}-${dk}-${zn}.jpg`; await p.screenshot({ path: path.join(SH, n), type: 'jpeg', quality: 88 }); console.log(n, await p.evaluate(() => JSON.stringify(window.__im.uicon.tradeKinds)));
    }
    await ctx.close();
  }
  console.log('page errors', errs.length); for (const e of errs.slice(0, 5)) console.log('page error', e);
  await b.close(); })();
