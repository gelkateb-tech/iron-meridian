// AIR LANDING (owner 2026-12-09, part 7; docs/AIR-LANDING-1210.md): aircraft land only at an Airbase (own or an ally's) or aboard a carrier, and
// fly back to their base after a patrol or a strike. Browser test, after bash tools/mkpage.sh:
//   node .test/air-landing.js [outdir]      (exit 1 on a failure or a page error; desktop 1440x900 and phone 440x956)
// Russia (the player) and its Air Superiority Fighter at Moscow (the one every capital starts with):
// 1. Rebase armed: the command bar's Rebase button lights, the hint says where it may land, green rings mark the places in range
// 2. a real tap with Rebase armed on open land, then on a city with no Airbase: refused at once with the reason (a toast and the panel), the wing
//    stays on the ground at Moscow
// 3. the same tap on a city given an Airbase: the wing rebases there and lands
// 4. a patrol over open land (the Patrol button and a tap): it flies out, patrols, flies back and lands at its base (the rules and the drawn plane)
// 5. a Strike Fighter's strike on enemy infantry on open land (the Strike button and a tap): it strikes, flies back and lands at its base
// Screenshots (JPG) in outdir: air-landing-<desk|phone>-rings.jpg, -refused.jpg, -nocity.jpg, -patrol-back.jpg, -strike-back.jpg
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), pickNation = require('./pick-nation.js');
const OUT = process.argv[2] || path.join(__dirname, 'air-landing-shots'); fs.mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, msg, info) => { console.log((c ? 'ok    ' : 'FAIL  ') + msg + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 400) : '')); if (!c) fails++; };
async function run(phone){
  const W = phone ? 440 : 1440, H = phone ? 956 : 900, tag = phone ? 'phone' : 'desk';
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: phone }), p = await ctx.newPage(), errors = [];
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const cdp = phone ? await ctx.newCDPSession(p) : null;
  await p.goto('file://' + path.join(__dirname, 'page.html') + '?start=nations'); await pickNation.toPicker(p); await p.waitForTimeout(800);
  await pickNation(p, 'Russia'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 60000 }); await p.waitForTimeout(1200);
  const shot = async name => { if (!phone && !/refused|nocity/.test(name)) await p.mouse.move(W - 200, H - 120); await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, `air-landing-${tag}-${name}.jpg`), type: 'jpeg', quality: 82 }); };
  const settle = () => p.waitForFunction(() => !window.__im.mapBusy(), null, { timeout: 20000 }).catch(() => {});
  const press = async q => { if (phone){ await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: q[0], y: q[1] }] }); await p.waitForTimeout(100); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else { await p.mouse.move(q[0], q[1]); await p.mouse.down(); await p.waitForTimeout(100); await p.mouse.up(); }
    await p.waitForTimeout(300); };
  // the view on world point (x, y) at hexPx hp, then the screen point of province q's own point (off any panel)
  const view = (x, y, hp) => p.evaluate(([x, y, hp]) => { const im = window.__im, v = im.view, s = hp/12, r = document.getElementById('map').getBoundingClientRect(); v.s = s; v.x = r.width/2 - x*s; v.y = r.height*0.35 - y*s; im.redraw(); }, [x, y, hp]);
  const scr = q => p.evaluate(q => { const im = window.__im, P = im.G.P[q], r = document.getElementById('map').getBoundingClientRect(), [x, y] = im.toScreen(P.x, P.y); return [x + r.left, y + r.top]; }, q);
  const clearToasts = () => p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove()));
  const toastsNow = () => p.evaluate(() => [...document.querySelectorAll('.toast')].map(t => t.textContent.trim()));
  const sideTxt = () => p.evaluate(() => (document.getElementById('side') || {}).textContent || '');
  const info = await p.evaluate(() => { const im = window.__im, S = im.S, G = im.G, a = S.armies.find(x => x.owner === 0 && x.air && x.u.asf), B = G.P[a.air.base], r = wingRange(a);
    S.speed = 0; for (const P of G.P) if (S.owner[P.id] === 0 && P.id !== B.id) S.bld[P.id].air = 0;   // (Moscow the one airbase)
    const own = G.P.filter(P => !P.sea && S.owner[P.id] === 0 && P.id !== B.id && hexDist(B.cc, P.cc) <= r && hexDist(B.cc, P.cc) >= 3).sort((x, y) => hexDist(B.cc, x.cc) - hexDist(B.cc, y.cc));
    const open = own.find(P => !P.city), city = own.find(P => P.city);
    return { id: a.id, base: B.id, bx: B.x, by: B.y, open: open.id, oname: open.name, ox: open.x, oy: open.y, city: city.id, cname: city.cityName, cx: city.x, cy: city.y }; });
  const sel = () => p.evaluate(id => { const im = window.__im; im.clearSel(); im.selectArmy(id); }, info.id);
  const mid = [(info.bx + info.ox)/2, (info.by + info.oy)/2];
  // 1. Rebase armed: the button lights, the hint names the places, green rings mark them
  await sel(); await p.click('#cmdbar [data-act="cm-rebase"]'); await view(mid[0], mid[1], 16); await p.waitForTimeout(800); await settle();
  const armed = await p.evaluate(() => ({ on: !!document.querySelector('#cmdbar [data-act="cm-rebase"].on'), hint: (document.getElementById('hint') || {}).textContent || '' }));
  ok(armed.on && /Rebase: tap an Airbase/.test(armed.hint), `${tag}: Rebase armed: its button lights and the hint says where aircraft land`, armed);
  // (a second airbase in range shows its green ring: the city given an Airbase for a moment)
  await p.evaluate(c => { window.__im.S.bld[c].air = 1; window.__im.redraw(); }, info.city); await p.waitForTimeout(500); await shot('rings'); await p.evaluate(c => { window.__im.S.bld[c].air = 0; window.__im.redraw(); }, info.city);
  // 2. a tap on open land, then on a city with no Airbase: refused with the reason
  await clearToasts(); await press(await scr(info.open));
  let st = await p.evaluate(id => { const a = window.__im.S.armies.find(x => x.id === id); return { fly: !!a.fly, at: a.at, base: a.air.base }; }, info.id), ts = await toastsNow(), sd = await sideTxt();
  ok(!st.fly && st.at === info.base && ts.some(t => /has no Airbase: aircraft land only at an Airbase/.test(t)) && /Cannot fly there/.test(sd) && /has no Airbase/.test(sd), `${tag}: Rebase on open land (${info.oname}) is refused with its reason, the wing stays at its base`, { st, ts, side: sd.match(/Planned mission.{0,200}/) && sd.match(/Planned mission.{0,200}/)[0] });
  await shot('refused');
  await p.evaluate(() => window.__im.clearSel()); await sel(); await p.click('#cmdbar [data-act="cm-rebase"]'); await view(info.cx, info.cy, 16); await p.waitForTimeout(600); await settle(); await clearToasts();
  await press(await scr(info.city)); ts = await toastsNow(); st = await p.evaluate(id => { const a = window.__im.S.armies.find(x => x.id === id); return { fly: !!a.fly, at: a.at }; }, info.id);
  ok(!st.fly && ts.some(t => new RegExp(info.cname + ' has no Airbase').test(t)), `${tag}: Rebase on ${info.cname} (a city with no Airbase) is refused with its reason`, { st, ts });
  await shot('nocity');
  // 3. the city given an Airbase: the same tap rebases the wing there
  await p.evaluate(c => { window.__im.S.bld[c].air = 1; window.__im.clearSel(); }, info.city); await sel(); await p.click('#cmdbar [data-act="cm-rebase"]'); await view(info.cx, info.cy, 16); await p.waitForTimeout(600); await settle(); await clearToasts();
  await press(await scr(info.city));
  st = await p.evaluate(id => { const im = window.__im, a = im.S.armies.find(x => x.id === id), k = a.fly && a.fly.kind; for (let i = 0; i < 48 && a.fly; i++) im.tick(); return { k, fly: !!a.fly, at: a.at, base: a.air.base }; }, info.id);
  ok(st.k === 'rebase' && !st.fly && st.at === info.city && st.base === info.city, `${tag}: Rebase on ${info.cname} with its Airbase flies there and lands`, st);
  // 4. a patrol over open land: out, 12 h on station, back to its base (the rules, then the drawn plane ends over the base)
  const home = info.city, homeXY = [info.cx, info.cy];
  const fly = async (id, btn, tgt) => { await p.evaluate(id => { const im = window.__im, a = im.S.armies.find(x => x.id === id); a.air.cd = 0; im.clearSel(); im.selectArmy(id); }, id); await p.click(`#cmdbar [data-act="${btn}"]`);
    const T = await p.evaluate(q => [window.__im.G.P[q].x, window.__im.G.P[q].y], tgt); await view(T[0], T[1], 16); await p.waitForTimeout(600); await settle(); await clearToasts(); await press(await scr(tgt));
    return p.evaluate(id => { const a = window.__im.S.armies.find(x => x.id === id); return a.fly ? a.fly.kind : null; }, id); };
  // (the game runs at 8x until the rules' wing is down and the drawn plane has landed; the phases and where the drawn plane ended)
  const watch = (id, base) => p.evaluate(([id, base]) => new Promise(res => { const im = window.__im, S = im.S, a = S.armies.find(x => x.id === id), seen = new Set(), t0 = performance.now(); S.speed = 4; let last = null;
    const f = () => { if (a.fly) seen.add(a.fly.ph); const v = im.VW.get(id); if (v && v.stage !== 'done') last = [v.x, v.y, v.stage];
      if ((!a.fly && (!v || v.stage === 'done')) || performance.now() - t0 > 90000){ S.speed = 0; const B = im.G.P[base]; res({ ph: [...seen], fly: !!a.fly, at: a.at, base: a.air.base, drawnLast: last && Math.round(Math.hypot(last[0] - B.x, last[1] - B.y)*10)/10, vis: v ? v.stage : 'none' }); }
      else requestAnimationFrame(f); }; f(); }), [id, base]);
  const pk = await fly(info.id, 'cm-move', info.open);
  const w1 = await watch(info.id, home); await view(homeXY[0], homeXY[1], 16); await p.waitForTimeout(500); await shot('patrol-back');
  ok(pk === 'patrol' && w1.ph.includes('patrol') && w1.ph.includes('back') && !w1.fly && w1.at === home && w1.base === home && w1.drawnLast != null && w1.drawnLast < 6, `${tag}: a patrol over ${info.oname} (open land) flies back and lands at its Airbase; the drawn plane ends over the base`, { pk, ...w1 });
  // 5. a Strike Fighter's strike on enemy infantry on open land: it strikes and flies back to its base
  const sk = await p.evaluate(([home, open]) => { const im = window.__im, S = im.S, G = im.G, foe = S.nations.find(N => N.alive && N.id !== 0 && G.P.some(P => S.owner[P.id] === N.id));
    declareWar(0, foe.id); const e = addArmy(foe.id, open, { inf: 2 }); const j = addArmy(0, home, { jet: 1 }); j.air = { base: home, cd: 0 }; visCache = null; return { j: j.id, foe: foe.id, e: e.id }; }, [home, info.open]);
  const kk = await fly(sk.j, 'cm-move', info.open);
  const w2 = await watch(sk.j, home); await view(homeXY[0], homeXY[1], 16); await p.waitForTimeout(500); await shot('strike-back');
  const rep = await p.evaluate(() => (window.__im.S.log || []).map(x => x.text).filter(t => /^Air strike on /.test(t)).slice(0, 2));
  ok(kk === 'strike' && w2.ph.includes('over') && w2.ph.includes('back') && !w2.fly && w2.at === home && w2.base === home && rep.length > 0 && w2.drawnLast != null && w2.drawnLast < 6, `${tag}: a strike on enemy infantry at ${info.oname} strikes, flies back and lands at its Airbase`, { kk, ...w2, rep });
  ok(!errors.length, `${tag}: no page errors`, errors.slice(0, 3));
  await ctx.close(); await b.close(); }
(async () => { await run(false); await run(true); console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0); })();
