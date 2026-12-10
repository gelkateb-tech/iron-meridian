// Cargo ships on by default (owner 2026-12-10 point 6): Settings > Map > Shipping routes is On from the first frame of a new game; a stored Off
// saved before this change (the old default) turns On once; an On or Off tapped since is kept. Shots of busy seas (the English Channel and
// North Sea, the Strait of Malacca, the Red Sea) at play zoom and zoomed out, at game start and 3 days on, desktop 1600x900 and an iPhone;
// the ships asked for and drawn per frame (TRSHCAP); and the phone's frame times panning a busy sea at 4x CPU slowdown, routes on and off.
// node .test/cargo-1210.js <outDir> [shots|checks|perf|all]   (run bash tools/mkpage.sh first; JPG, at most 1600 px a side)
const pickNation = require('./pick-nation.js');
const { chromium, devices } = require('playwright'), fs = require('fs');
const OUT = process.argv[2] || __dirname + '/cargo-1210', WHAT = process.argv[3] || 'all'; fs.mkdirSync(OUT, { recursive: true });
const checks = {}, ok = (k, v, i) => { checks[k] = v ? 'PASS' : 'FAIL ' + JSON.stringify(i ?? null); }, errors = [];
const DESK = { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 }, PHONE = { ...devices['iPhone 13'], deviceScaleFactor: 2 };
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const open = async (dev, tag, store) => { const ctx = await b.newContext(dev); const p = await ctx.newPage();
    p.on('pageerror', e => errors.push(tag + ' pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::|tainted/.test(m.text())) errors.push(tag + ' console: ' + m.text()); });
    await p.goto('file://' + __dirname + '/page.html'); await p.evaluate(s => { localStorage.clear(); if (s) localStorage.setItem('iron-meridian-settings', s); }, store || null); await p.reload(); await p.waitForTimeout(500);
    return {p, ctx}; };
  const start = async p => { await pickNation(p, 'United States'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
    await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 30000 });
    await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const m = document.getElementById('modal'); if (m && !m.hidden){ const x = m.querySelector('[data-act="resume"]'); if (x) x.click(); } window.__im.S.speed = 0; }); };
  // the spots: world coordinates of each sea
  const spots = p => p.evaluate(() => { const im = window.__im, C = n => im.G.P.find(P => P.cityName === n), q = k => im.trade.chokes().find(c => c.k === k), L = C('London'), Pa = C('Paris'), su = q('suez'), md = q('mandeb'), ma = q('malacca'), gi = q('gibraltar');
    return {channel:[(L.x*0.55 + Pa.x*0.45), (L.y*0.4 + Pa.y*0.6) - 30], northsea:[q('danish').x - 120, q('danish').y], malacca:[ma.x, ma.y], redsea:[(su.x + md.x)/2, (su.y + md.y)/2], med:[(gi.x + su.x)/2, (gi.y + su.y)/2 - 60]}; });
  // the camera at world (x, y) with a hex of hexPx css px; one frame drawn; ships asked for (tradeShip calls) and drawn
  const look = (p, xy, hexPx) => p.evaluate(([xy, hexPx]) => { const im = window.__im, v = im.view, s = v.s*hexPx/im.hexPx(); v.s = s; v.x = innerWidth/2 - xy[0]*s; v.y = innerHeight/2 - xy[1]*s; im.clampView();
    document.querySelectorAll('.toast').forEach(t => t.remove()); im.redraw(); return true; }, [xy, hexPx]);
  const count = p => p.evaluate(() => { const im = window.__im, U = im.uicon; im.drawMs(); return {ask:U.tradeAsk, got:U.tradeDrawn, cap:U.tradeCap, hexPx:+im.hexPx().toFixed(1)}; });
  const settle = async p => { await p.waitForTimeout(700); try { await p.waitForFunction(() => !window.__im.mapBusy || !window.__im.mapBusy(), null, { timeout: 8000 }); } catch (e) {} await p.waitForTimeout(400); };
  const log = [];
  if (WHAT === 'all' || WHAT === 'checks'){
    // 1. a fresh device: On from the first frame
    { const {p, ctx} = await open(DESK, 'fresh'); ok('fresh device: Shipping routes On before the game starts', await p.evaluate(() => window.__im.SET.shipRoutes === true));
      await start(p); const sp = await spots(p); await look(p, sp.channel, 18); await settle(p); const c = await count(p); ok('fresh device, first game frame: cargo ships drawn in the Channel', c.got > 0, c); await ctx.close(); }
    // 2. settings stored before this change with the old default Off (any other setting changed stored it): On once
    { const {p, ctx} = await open(DESK, 'old', JSON.stringify({vol:0.2, shipRoutes:false, music:false})); const s = await p.evaluate(() => ({on:window.__im.SET.shipRoutes, vol:window.__im.SET.vol, music:window.__im.SET.music}));
      ok('old stored Off (no shipPick): turned On, other settings kept', s.on === true && s.vol === 0.2 && s.music === false, s);
      // 3. the player taps Off in Settings: kept over a reload; On again
      await start(p); await p.evaluate(() => { document.getElementById('setbtn').click(); }); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-act="set"][data-k="shipRoutes"][data-v="false"]').click());
      const off = await p.evaluate(() => ({on:window.__im.SET.shipRoutes, st:JSON.parse(localStorage.getItem('iron-meridian-settings'))})); ok('tap Off: routes off, stored with shipPick', off.on === false && off.st.shipRoutes === false && off.st.shipPick === true, off);
      await p.evaluate(() => { const m = document.querySelector('#modal [data-act="close"], #modal [data-act="resume"]'); if (m) m.click(); }); const sp = await spots(p); await look(p, sp.channel, 18); await settle(p); const c = await count(p); ok('Off: no cargo ships drawn', c.ask === 0, c);
      await p.reload(); await p.waitForTimeout(500); ok('Off tapped by hand survives a reload', await p.evaluate(() => window.__im.SET.shipRoutes === false));
      await ctx.close(); }
    { const {p, ctx} = await open(DESK, 'on', JSON.stringify({shipRoutes:true, shipPick:true})); ok('On tapped by hand stays On', await p.evaluate(() => window.__im.SET.shipRoutes === true)); await ctx.close(); }
  }
  if (WHAT === 'all' || WHAT === 'shots'){
    for (const [dn, dev] of [['desk', DESK], ['phone', PHONE]]){ const {p, ctx} = await open(dev, dn); await start(p); const sp = await spots(p);
      const views = [['channel', sp.channel, 18], ['northsea', sp.northsea, 12], ['malacca', sp.malacca, 18], ['channel-close', sp.channel, 40], ['malacca-close', sp.malacca, 40], ['redsea', sp.redsea, 14], ['out-med', sp.med, 7], ['out-world', sp.med, 3.5]];
      for (const when of ['day0', 'day3']){ if (when === 'day3') await p.evaluate(() => { for (let i = 0; i < 72; i++) window.__im.tick(); window.__im.S.speed = 0; });
        for (const [vn, xy, hx] of views){ await look(p, xy, dn === 'phone' && hx >= 12 ? hx*0.85 : hx); await settle(p); const c = await count(p); log.push({dev:dn, when, view:vn, ...c}); await p.screenshot({ path: `${OUT}/${dn}-${when}-${vn}.jpg`, type: 'jpeg', quality: 85 }); } }
      // the same busy view with routes off, for comparison
      await p.evaluate(() => { window.__im.SET.shipRoutes = false; }); await look(p, sp.channel, dn === 'phone' ? 15.3 : 18); await settle(p); await p.screenshot({ path: `${OUT}/${dn}-day3-channel-OFF.jpg`, type: 'jpeg', quality: 85 });
      await ctx.close(); }
    for (const l of log) console.log(JSON.stringify(l));
  }
  if (WHAT === 'all' || WHAT === 'perf'){
    // the phone at 4x CPU slowdown: a 5 s pan over the Channel and North Sea at play zoom, the game running at 1x; routes on, then off, then on again
    const {p, ctx} = await open(PHONE, 'perf'); await start(p); const sp = await spots(p); const cdp = await ctx.newCDPSession(p);
    const run = async on => { await p.evaluate(on => { window.__im.SET.shipRoutes = on; window.__im.S.speed = 1; }, on); await look(p, sp.channel, 15); await settle(p);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      const fr = await p.evaluate(() => new Promise(res => { const im = window.__im, t = [], t0 = performance.now(); const f = now => { t.push(now); im.view.x -= 1.6; im.redraw(); if (now - t0 < 5000) requestAnimationFrame(f); else res(t); }; requestAnimationFrame(f); }));
      const dm = await p.evaluate(() => { const a = []; for (let i = 0; i < 20; i++) a.push(window.__im.drawMs()); a.sort((x, y) => x - y); return +a[10].toFixed(1); });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      const iv = []; for (let i = 1; i < fr.length; i++) iv.push(fr[i] - fr[i - 1]); iv.sort((x, y) => x - y);
      return {on, fps:+(iv.length*1000/(fr[fr.length - 1] - fr[0])).toFixed(1), p50:+iv[iv.length >> 1].toFixed(1), p95:+iv[Math.floor(iv.length*0.95)].toFixed(1), worst:+iv[iv.length - 1].toFixed(1), drawMsMedian:dm}; };
    await run(true);   // (a warm-up run: the first pan bakes the view's tiles)
    const R = []; for (let i = 0; i < 8; i++) R.push(await run(i % 2 === 0)); for (const r of R) console.log('perf', JSON.stringify(r));
    const med = (on, k) => { const v = R.filter(r => r.on === on).map(r => r[k]).sort((x, y) => x - y); return +((v[(v.length - 1) >> 1] + v[v.length >> 1])/2).toFixed(1); };
    for (const k of ['fps', 'p50', 'p95', 'drawMsMedian']) console.log('perf median', k, 'on', med(true, k), 'off', med(false, k)); await ctx.close();
  }
  await b.close();
  const fails = Object.entries(checks).filter(([, v]) => v !== 'PASS'); for (const [k, v] of Object.entries(checks)) console.log((v === 'PASS' ? 'PASS ' : v + '  ') + k);
  console.log(JSON.stringify({checks:Object.keys(checks).length, fails:fails.length, errors})); process.exit(fails.length || errors.length ? 1 : 0);
})();
