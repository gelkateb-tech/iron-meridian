// PATROL LOOP (owner 2026-11-28): a patrolling jet, a Strike Fighter on patrol and an AWACS on its orbit fly a small, slow orbit close to the
// centre of the patrol area, easy to tap; what they see stays the same. Browser test, after bash tools/mkpage.sh:
//   node .test/patrol-loop.js [phone|desk|both]      (default both; exit 1 on a failure or a page error; ONLY=loop|tap|city|pair|seam|join|pause: one part)
// Russia plays (nations world). Moscow's Air Superiority Fighter patrols a province about 3 hexes out, a second ASF wing the same province,
// a Strike Fighter patrols another (its Patrol order), an AWACS orbits a third, an ASF patrols the Baltic (over the sea) and one patrols the sea
// zone nearest the map's east-west seam. Checks, at the play zoom (hexPx 34 on an iPhone 14 Pro, 44 on a 1440 x 900 desktop):
// 1. the drawn plane's farthest distance from its patrol point (screen px; at most 16: within a finger's reach) and its speed (at most 6 css
//    px a second at 1x, 10 at 8x); at the closest zoom (hexPx 240) at most 80 px out and 45 px a second; still while paused
// 2. a tap at a random moment: on the patrol point itself (play zoom: the plane is always under the finger) and, at both zooms, where the
//    plane was drawn, pressed 300 ms later: every tap selects the wing (5 of 5)
// 3. the two wings over one province fly their own orbits side by side, never stacked (their mean spots at least 4 world px apart, never
//    closer than 1)
// 4. the sight ranges are the rules' (the same size, round the province's point, wherever the plane is drawn; the widest there): the patrols' 200 km
//    (VIS_KM.patrol) and the AWACS's radar (VIS_KM.aew), on the patrol point, before and after the planes fly round
// 5. over the sea and by the east-west seam (the camera on the world's copy west of it): the loop is the same (within 3.3 world px of its point,
//    the copy nearest, and 16 px on the screen), no jump (as in 6)
// 6. a wing sent from its base joins its orbit (at 8x) and, on Return, leaves it for home (at 1x) smoothly: no jump (no step over 1.2 world px), no turn tighter than
//    1.7 world px, its nose on its path, and it lands
// 7. Return pressed while the game is paused: each of four wings on station waits, then leaves its orbit for home as smoothly as in 6, and lands
const { chromium, devices } = require('playwright'); const path = require('path'), pickNation = require('./pick-nation.js');
const MODE = process.argv[2] || 'both';
let fails = 0; const ok = (c, msg, info) => { console.log((c ? 'ok    ' : 'FAIL  ') + msg + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 400) : '')); if (!c) fails++; };
async function run(phone){
  const tag = phone ? 'phone' : 'desk', b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const dev = phone ? { ...devices['iPhone 14 Pro'] } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }; delete dev.defaultBrowserType;
  const ctx = await b.newContext(dev), p = await ctx.newPage(), errors = []; p.setDefaultTimeout(20000);
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const cdp = phone ? await ctx.newCDPSession(p) : null;
  await p.goto('file://' + path.join(__dirname, 'page.html') + '?start=nations'); await p.waitForSelector('[data-act="pick"]', { timeout: 60000 }); await p.waitForTimeout(800);
  await pickNation(p, 'Russia'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 60000 }); await p.waitForTimeout(1200);
  await p.click('[data-act="tip-skip"]', { timeout: 1500 }).catch(() => {});
  const sc = await p.evaluate(() => { const im = window.__im, S = im.S, G = im.G; S.speed = 0; document.querySelectorAll('.toast').forEach(t => t.remove());
    const asf = S.armies.find(x => x.owner === 0 && x.air && x.u.asf), cap = asf.air.base, C = G.P[cap], mk = u => { const a = im.addArmy(0, cap, u); a.air = { base: cap, cd: 0 }; a.m = 80; return a; };
    const asf2 = mk({ asf: 1 }), jet = mk({ jet: 2 }), awacs = mk({ awacs: 1 }), sea = mk({ asf: 1 }), seam = mk({ asf: 1 }), home = mk({ asf: 1 }); asf.air.cd = 0;
    const L = G.P.filter(P => !P.sea && S.owner[P.id] === 0 && P.id !== cap && !S.bld[P.id].air).map(P => [P, Math.hypot(P.x - C.x, P.y - C.y)]).filter(q => q[1] > 30 && q[1] < 70).sort((x, y) => x[1] - y[1]).map(q => q[0]);
    const pick = []; for (const P of L){ if (pick.every(Q => Math.hypot(P.x - Q.x, P.y - Q.y) > 45)) pick.push(P); if (pick.length === 3) break; }
    const spb = G.P.find(P => (P.cityName || P.name) === 'Saint Petersburg'), baltic = G.P.filter(P => P.sea && P.nbs.includes(spb.id)).sort((a, b) => a.id - b.id)[0];
    const WW = WORLD_W, seamZ = G.P.filter(P => P.sea).sort((a, b) => Math.min(a.x, WW - a.x) - Math.min(b.x, WW - b.x) || Math.abs(a.y - 160) - Math.abs(b.y - 160))[0];
    // the patrols as the rules' orders make them (rules/air.js orderAir; the Strike Fighter's Patrol: want 'patrol'), set straight on station for the drawn loop
    const fly = (a, T, kind, ph) => { a.fly = { tgt: T.id, kind, ph, t: 0, hrs: 12 }; };
    fly(asf, pick[0], 'patrol', 'patrol'); fly(asf2, pick[0], 'patrol', 'patrol'); fly(jet, pick[1], 'patrol', 'patrol'); fly(awacs, pick[2], 'orbit', 'over'); fly(sea, baltic, 'patrol', 'patrol'); fly(seam, seamZ, 'patrol', 'patrol'); fly(home, C, 'patrol', 'patrol');
    const W = { asf, asf2, jet, awacs, sea, seam, home }, out = { WW, cap, bx: C.x, by: C.y };
    for (const k in W){ const a = W[k], T = G.P[a.fly.tgt]; out[k] = { id: a.id, T: T.id, name: T.cityName || T.name, tx: T.x, ty: T.y, sea: !!T.sea }; }
    return out; });
  console.log(tag, 'scene', JSON.stringify(sc));
  const ids = ['asf', 'asf2', 'jet', 'awacs', 'sea', 'seam', 'home'].map(k => sc[k].id), ONLY = process.env.ONLY || '';
  const keep = () => p.evaluate(ids => { for (const id of ids){ const a = window.__im.S.armies.find(q => q.id === id); if (a && a.fly && a.fly.ph !== 'out' && a.fly.ph !== 'back') a.fly.hrs = 12; } }, ids);
  const center = (x, y, hp) => p.evaluate(([x, y, hp]) => { const im = window.__im, v = im.view, s = hp/12, r = document.getElementById('map').getBoundingClientRect(); v.s = s; v.x = r.width/2 - x*s; v.y = r.height*0.45 - y*s; im.redraw(); }, [x, y, hp]);
  const speed = s => p.evaluate(s => { window.__im.S.speed = s; }, s);
  const clear = () => p.evaluate(() => { const im = window.__im; im.clearSel(); document.querySelectorAll('.toast').forEach(t => t.remove()); });
  // the drawn spots of the wings for ms: [t, wx, wy, stage, heading, sx, sy] per wing, one sample a frame
  const sample = (list, ms) => p.evaluate(([list, ms]) => new Promise(res => { const out = {}, t0 = performance.now(); for (const id of list) out[id] = [];
    const f = () => { const im = window.__im; for (const id of list){ const v = im.VW.get(id); if (!v) continue; const [sx, sy] = im.toScreen(v.x, v.y); out[id].push([performance.now(), v.x, v.y, v.stage, v.hd, sx, sy]); } if (performance.now() - t0 < ms) requestAnimationFrame(f); else res(out); }; f(); }), [list, ms]);
  const wd = (x, x0) => { let d = x - x0; if (sc.WW){ d -= Math.round(d/sc.WW)*sc.WW; } return d; };
  // (a sample only where the drawn spot moved; maxStep: the longest step between two samples, world px: the page's frame step is at most 0.1 s,
  // so under 1.2 at the speeds measured here, a snap is many times more (the old flight home snapped 10 to 21); the turns and the nose over
  // steps of at least 0.05 world px)
  const stats = (pts0, w) => { const pts = pts0.filter((q, i) => !i || q[1] !== pts0[i - 1][1] || q[2] !== pts0[i - 1][2]); let rW = 0, len = 0, secs = 0, curv = 0, nose = 0, maxStep = 0;
    for (let i = 0; i < pts.length; i++){ const q = pts[i]; rW = Math.max(rW, Math.hypot(wd(q[1], w.tx), q[2] - w.ty)); if (!i) continue; const o = pts[i - 1], dx = wd(q[1], o[1]), dy = q[2] - o[2], st = Math.hypot(dx, dy), dt = (q[0] - o[0])/1000;
      len += st; secs += dt; maxStep = Math.max(maxStep, st); let da = Math.abs(Math.atan2(Math.sin(q[4] - o[4]), Math.cos(q[4] - o[4]))); if (st > 0.05) curv = Math.max(curv, da/st);
      if (st > 0.05){ const e = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - q[4]), Math.cos(Math.atan2(dy, dx) - q[4]))); nose = Math.max(nose, e); } }
    return { n: pts.length, rW: +rW.toFixed(2), wps: +(len/Math.max(1e-3, secs)).toFixed(2), curv: +curv.toFixed(3), nose: +nose.toFixed(3), maxStep: +maxStep.toFixed(2) }; };
  const PLAY = phone ? 34 : 44, CLOSE = 240;
  const settle = () => p.waitForFunction(() => !window.__im.mapBusy || !window.__im.mapBusy(), null, { timeout: 20000 }).catch(() => {});
  await speed(1); await p.waitForTimeout(1500);
  // 4 (before): the sight ranges
  const ranges = () => p.evaluate(ids => { const im = window.__im, v = im.air.visibleSet(), KMW = 12*Math.sqrt(3)/180, near = (s, x, y) => Math.hypot(s[0] - x, s[1] - y) < 0.01;
    return ids.map(id => { const a = im.S.armies.find(q => q.id === id), T = im.G.P[a.fly.tgt], c = v.ids.filter(s => near(s, T.x, T.y)).sort((x, y) => y[4] - x[4])[0], l = (v.locs || []).find(s => near(s, T.x, T.y));
      return { id, id_km: c ? Math.round(c[4]/KMW) : null, loc_km: l ? Math.round(l[4]/KMW) : null }; }); }, ids);
  const r0 = await ranges(), want = await p.evaluate(() => ({ patrol: VIS_KM.patrol, aew: VIS_KM.aew }));
  // 1. the loop at the play zoom and the closest
  const res = {};
  for (const k of ONLY && ONLY !== 'loop' ? [] : ['asf', 'jet', 'awacs']){ const w = sc[k];
    for (const [zn, hp] of [['play', PLAY], ['close', CLOSE]]){ await keep(); await clear(); await speed(1); await center(w.tx, w.ty, hp); await p.waitForTimeout(700); await settle();
      const s1 = (await sample([w.id], 6000))[w.id].filter(q => q[3] === 'over'), st1 = stats(s1, w), sPx = hp/12;
      await speed(4); await p.waitForTimeout(300); const s4 = (await sample([w.id], 3000))[w.id].filter(q => q[3] === 'over'), st4 = stats(s4, w);
      await speed(0); await p.waitForTimeout(200); const s0 = stats((await sample([w.id], 1000))[w.id], w); await speed(1);
      res[`${k}-${zn}`] = { maxPx: +(st1.rW*sPx).toFixed(1), maxPx8: +(st4.rW*sPx).toFixed(1), n: [st1.n, st4.n], px1x: +(st1.wps*sPx).toFixed(1), px8x: +(st4.wps*sPx).toFixed(1), still: s0.wps, curv: Math.max(st1.curv, st4.curv), nose: Math.max(st1.nose, st4.nose) };
      const R = res[`${k}-${zn}`];
      if (zn === 'play') ok(st1.n > 15 && R.maxPx <= 16 && Math.max(st1.rW, st4.rW)*sPx <= 16, `${tag} ${k}: at the play zoom (hexPx ${hp}) the plane stays within 16 px of its patrol point`, R);
      else ok(st1.n > 15 && R.maxPx <= 80, `${tag} ${k}: at the closest zoom it stays within 80 px of its patrol point (was about 260)`, R);
      ok(zn === 'play' ? R.px1x <= 6 && R.px8x <= 10 : R.px1x <= 45 && R.px8x <= 45, `${tag} ${k} ${zn}: a slow orbit (${zn === 'play' ? 'at most 6 px a second at 1x, 10 at 8x' : 'at most 45 px a second'})`, R);
      ok(R.still < 0.05, `${tag} ${k} ${zn}: paused, it stands still`, R.still);
      ok(R.curv < 0.6 && R.nose < 0.2, `${tag} ${k} ${zn}: smooth turns (none tighter than 1.7 world px) with its nose on its path`, R); } }
  console.log(tag, 'loop', JSON.stringify(res));
  // 2. taps at a random moment
  const still = () => p.evaluate(() => new Promise(res => { let last = '', n = 0, t0 = performance.now(); const f = () => { const v = window.__im.view, c = [v.x, v.y, v.s].map(z => Math.round(z*10)).join(); n = c === last ? n + 1 : 0; last = c; if (n >= 6 || performance.now() - t0 > 3000) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
  const press = async q => { if (phone){ await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: q[0], y: q[1] }] }); await p.waitForTimeout(90); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else { await p.mouse.move(q[0], q[1]); await p.mouse.down(); await p.waitForTimeout(90); await p.mouse.up(); } await p.waitForTimeout(200); };
  const spotOf = (w, centre) => p.evaluate(([id, tx, ty, centre]) => { const im = window.__im, v = im.VW.get(id), r = document.getElementById('map').getBoundingClientRect(), [x, y] = centre ? im.toScreen(tx, ty) : im.toScreen(v.x, v.y); return [x + r.left, y + r.top]; }, [w.id, w.tx, w.ty, centre]);
  const selected = id => p.evaluate(id => window.__im.sel.army === id, id);
  for (const k of ONLY && ONLY !== 'tap' ? [] : ['asf', 'jet', 'awacs']){ const w = sc[k];
    for (const [zn, hp, centre] of [['play', PLAY, true], ['play', PLAY, false], ['close', CLOSE, false]]){ await keep(); await speed(1); await clear(); await center(w.tx, w.ty, hp); await still(); await p.waitForTimeout(500);
      let hit = 0; const miss = [];
      for (let i = 0; i < 5; i++){ await p.waitForTimeout(200 + Math.floor(Math.random()*1800)); const q = await spotOf(w, centre); await p.waitForTimeout(centre ? 0 : 300); await press(q);
        if (await selected(w.id)) hit++; else miss.push([Math.round(q[0]), Math.round(q[1]), (await spotOf(w, false)).map(Math.round)]); await clear(); await still(); }
      ok(hit === 5, `${tag} ${k} ${zn}: a tap ${centre ? 'on the patrol point' : 'where the plane was drawn, 300 ms later'} at a random moment selects the wing (${hit}/5)`, miss.length ? miss : undefined); } }
  // 2b. over a city: the ASF wing patrolling Moscow, its own base (its garrison on its point, dug in once the game has run 12 hours): a tap on
  //     the plane selects it, even over the garrison's dug-in shield, and a tap on the city's point opens the city (index.html planeWins, tap), at
  //     the play zoom
  if (!ONLY || ONLY === 'city'){ const w = sc.home; let plane = 0, city = 0; const miss = [];
    for (let i = 0; i < 10; i++){ await keep(); await speed(1); await clear(); await center(w.tx, w.ty, PLAY); await still(); await p.waitForTimeout(200 + Math.floor(Math.random()*1800));
      const onCity = i >= 5; await p.evaluate(([cap, dug]) => { const S = window.__im.S; for (const a of S.armies) if (a.at === cap && !a.air){ a.still = dug ? S.hour - 48 : S.hour; } }, [sc.cap, !onCity]);   // (the plane's taps over its garrison dug in, its dug-in shield on the city's point; the city's own taps with it not dug in, as in air-tap.js: a tap on the shield explains the shield)
      const q = onCity ? await p.evaluate(cap => { const im = window.__im, r = document.getElementById('map').getBoundingClientRect(), c = im.cityPt(cap); return c && [c[0] + r.left, c[1] + r.top]; }, sc.cap) : await spotOf(w, false);
      if (!q){ miss.push('no city point'); continue; } await p.waitForTimeout(onCity ? 0 : 300); await press(q);
      const r = await p.evaluate(([id, cap, q]) => { const im = window.__im, m = document.getElementById('modal'); return { wing: im.sel.army === id, army: im.sel.army, prov: im.sel.prov, el: (document.elementFromPoint(q[0], q[1]) || {}).id, modal: m && !m.hidden, cmd: im.cmdMode, wp: im.wpMode, toast: [...document.querySelectorAll('.toast')].map(t => t.textContent.slice(0, 50)).join(' | ') }; }, [w.id, sc.cap, q]);
      if (onCity ? r.prov === sc.cap && !r.wing : r.wing) onCity ? city++ : plane++; else { miss.push({ onCity, q: q.map(Math.round), ...r, plane: (await spotOf(w, false)).map(Math.round) }); if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, `pl-miss-${tag}-${i}.png`) }); } }
    ok(plane === 5 && city === 5, `${tag}: patrolling over Moscow (a city, its own base): a tap on the plane selects it, its garrison dug in under it (${plane}/5), a tap on the city's point opens Moscow (${city}/5)`, miss.length ? miss : undefined); }
  // 3. two wings over one province
  if (!ONLY || ONLY === 'pair'){ await clear(); await speed(1); await center(sc.asf.tx, sc.asf.ty, PLAY); await keep(); await p.waitForTimeout(400);
  { const S2 = await sample([sc.asf.id, sc.asf2.id], 8000), A = S2[sc.asf.id], B = S2[sc.asf2.id], n = Math.min(A.length, B.length); let dmin = Infinity;
    for (let i = 0; i < n; i++) dmin = Math.min(dmin, Math.hypot(wd(A[i][1], B[i][1]), A[i][2] - B[i][2]));
    const mean = q => [q.reduce((s, z) => s + wd(z[1], sc.asf.tx), 0)/q.length, q.reduce((s, z) => s + z[2] - sc.asf.ty, 0)/q.length], ma = mean(A), mb = mean(B), dm = Math.hypot(ma[0] - mb[0], ma[1] - mb[1]);
    const rb = Math.max(...B.map(q => Math.hypot(wd(q[1], sc.asf.tx), q[2] - sc.asf.ty)));
    ok(n > 30 && dm >= 4 && dmin >= 1 && rb*PLAY/12 <= 40, `${tag}: two wings over ${sc.asf.name} fly their own orbits side by side (not stacked), both close to its point`, { dmean: +dm.toFixed(2), dmin: +dmin.toFixed(2), secondMaxPx: +(rb*PLAY/12).toFixed(1) }); } }
  // 4 (after): the sight ranges, the same, on the patrol point
  const r1 = await ranges();
  const rOk = r => r.every((q, i) => ids[i] === sc.awacs.id ? q.loc_km === want.aew : q.id_km === want.patrol);
  ok(rOk(r0) && rOk(r1) && JSON.stringify(r0) === JSON.stringify(r1), `${tag}: the sight ranges are the rules' own and the same size before and after (patrols ${want.patrol} km, AWACS radar ${want.aew} km, on the patrol point)`, { before: r0, after: r1 });
  // 5. over the sea, and by the seam with the camera on the world's other copy (west of the seam): the plane is drawn on that copy, round the point
  for (const k of ONLY && ONLY !== 'seam' ? [] : ['sea', 'seam']){ const w = sc[k], cx = k === 'seam' ? w.tx - sc.WW + 20 : w.tx; await keep(); await clear(); await center(cx, w.ty, PLAY); await p.waitForTimeout(500);
    const pts = (await sample([w.id], 5000))[w.id].filter(q => q[3] === 'over'), st = stats(pts, w), c = await p.evaluate(([x, y]) => window.__im.toScreen(x, y), [w.tx, w.ty]);
    const sPx = pts.length ? Math.max(...pts.map(q => Math.hypot(q[5] - c[0], q[6] - c[1]))) : null;
    ok(st.n > 30 && st.rW <= 3.3 && st.maxStep < 1.2 && st.wps > 0.3 && sPx <= 16, `${tag}: patrolling ${k === 'sea' ? 'over the sea (' + w.name + ')' : 'by the seam (' + w.name + ', x ' + w.tx.toFixed(0) + ' of ' + sc.WW.toFixed(0) + '), seen on the copy west of the seam,'} it flies the same small loop round its point on the screen`, { ...st, screenPx: sPx && +sPx.toFixed(1) }); }
  // 6. joining from its base and leaving for home
  if (!ONLY || ONLY === 'join'){ const w = sc.jet; await speed(0); await p.evaluate(id => { const im = window.__im, a = im.S.armies.find(q => q.id === id); a.fly = null; a.air.cd = 0; im.VW.delete(id); }, w.id);
    const sent = await p.evaluate(([id, T]) => { const im = window.__im, a = im.S.armies.find(q => q.id === id); a.fly = { tgt: T, kind: 'patrol', ph: 'out', t: 0, hrs: 0 }; return true; }, [w.id, w.T]);
    await center((sc.bx + w.tx)/2, (sc.by + w.ty)/2, PLAY); await speed(4);
    const all = []; let st = null; const t0 = Date.now();
    while (Date.now() - t0 < 60000){ const s = (await sample([w.id], 2000))[w.id]; all.push(...s); await keep(); const v = s[s.length - 1]; if (v && v[3] === 'over' && all.filter(q => q[3] === 'over').length > 400) break; }
    await speed(1); await p.evaluate(id => { const im = window.__im, a = im.S.armies.find(q => q.id === id); a.fly.ph = 'back'; a.fly.t = 0; }, w.id);   // (Return: rules/air.js recallAir; at 1x, as the rules fly it)
    const t1 = Date.now(); while (Date.now() - t1 < 60000){ const s = (await sample([w.id], 2000))[w.id]; all.push(...s); if (!s.length || s[s.length - 1][3] === 'done' || !(await p.evaluate(id => !!window.__im.VW.get(id) && window.__im.VW.get(id).stage !== 'done', w.id))) break; }
    const ov = all.filter(q => q[3] === 'over'), bk = all.filter(q => q[3] === 'back' && Math.hypot(wd(q[1], sc.bx), q[2] - sc.by) > 4), so = stats(ov, w), sb = stats(bk, w), landed = await p.evaluate(id => { const v = window.__im.VW.get(id); return !v || v.stage === 'done'; }, w.id);
    ok(sent && ov.length > 100 && so.curv < 0.6 && so.nose < 0.2 && so.maxStep < 1.2, `${tag}: a Strike Fighter sent from Moscow joins its orbit smoothly (no turn tighter than 1.7 world px, nose on its path, no jump)`, so);
    ok(bk.length > 30 && sb.curv < 0.6 && sb.nose < 0.2 && sb.maxStep < 1.2 && landed, `${tag}: on Return it leaves its orbit for home smoothly (up to its landing, 4 world px out) and lands`, { ...sb, landed });
    const tail = ov.slice(-120); ok(tail.length > 60 && stats(tail, w).rW <= 3.3, `${tag}: once joined it flies the small orbit`, stats(tail, w)); }
  // 7. Return pressed while the game is paused (owner 2026-11-30: the patrol loop's open question 2): four wings on station, each at its own
  //    point of its orbit (the game paused when the second wing's nose points more than 2.4 radians away from home), are sent home with the game paused; it stands still while paused, and once the game runs at 1x it leaves its orbit
  //    for home as smoothly as in 6 (it used to set off along a cubic from where its nose pointed, a sharp turn when that was away from home:
  //    turns of 0.7 to 10 per world px measured). No snap: no step over 4 world px (the wing from the Baltic flies home far behind the rules'
  //    wing and hurries, and with four wings on a busy machine a late frame carries it 1.5 to 3.5 world px; the old snaps were 10 to 21)
  if (!ONLY || ONLY === 'pause'){ const ws = ['asf', 'asf2', 'awacs', 'sea'].map(k => sc[k]), wid = ws.map(w => w.id); await keep(); await clear(); await speed(1);
    await center(sc.bx, sc.by, 10); await p.waitForTimeout(1000);
    const turned = await p.evaluate(([id, bx, by]) => new Promise(res => { const im = window.__im, t0 = performance.now(), f = () => { const a = im.S.armies.find(q => q.id === id), v = im.VW.get(id), T = im.G.P[a.fly.tgt], h = Math.atan2(by - T.y, bx - T.x);
      if (v && v.stage === 'over' && v.hd != null && Math.abs(Math.atan2(Math.sin(h - v.hd), Math.cos(h - v.hd))) > 2.4){ im.S.speed = 0; res(true); } else if (performance.now() - t0 > 30000){ im.S.speed = 0; res(false); } else requestAnimationFrame(f); }; f(); }), [sc.asf2.id, sc.bx, sc.by]);   // (the second wing's nose turned away from home, the hard case: pause there)
    await p.waitForTimeout(300);
    const rel = await p.evaluate(([list, bx, by]) => list.map(id => { const im = window.__im, a = im.S.armies.find(q => q.id === id), v = im.VW.get(id); a.fly.ph = 'back'; a.fly.t = 0;
      const T = im.G.P[a.fly.tgt], h = Math.atan2(by - T.y, bx - T.x); return v && v.hd != null ? +Math.abs(Math.atan2(Math.sin(h - v.hd), Math.cos(h - v.hd))).toFixed(2) : null; }), [wid, sc.bx, sc.by]);   // (Return: rules/air.js recallAir; its nose against the line home, radians)
    const held = await sample(wid, 1500); await speed(1); const all = {}; for (const id of wid) all[id] = [...held[id]]; const t1 = Date.now();
    while (Date.now() - t1 < 90000){ const s = await sample(wid, 2000); for (const id of wid) all[id].push(...s[id]);
      if (!(await p.evaluate(list => list.some(id => { const v = window.__im.VW.get(id); return v && v.stage !== 'done'; }), wid))) break; }
    const res7 = ws.map((w, i) => { const pts = all[w.id], hs = stats(held[w.id], w), bk = pts.filter(q => q[3] === 'back' && Math.hypot(wd(q[1], sc.bx), q[2] - sc.by) > 4), sb = stats(bk, w);
      return { k: ['asf', 'asf2', 'awacs', 'sea'][i], nose0: rel[i], held: hs.wps, n: bk.length, curv: sb.curv, nose: sb.nose, maxStep: sb.maxStep }; });
    const landed = await p.evaluate(list => list.every(id => { const v = window.__im.VW.get(id); return !v || v.stage === 'done'; }), wid);
    ok(res7.every(r => r.held < 0.05 && r.n > 30 && r.curv < 0.6 && r.nose < 0.2 && r.maxStep < 4) && landed && turned, `${tag}: Return pressed while paused: each plane waits on its orbit, then leaves it for home smoothly once the game runs (no turn tighter than 1.7 world px, nose on its path, no snap) and lands`, { res7, landed, turned }); }
  await speed(0);
  ok(!errors.length, `${tag}: no page errors`, errors.slice(0, 3));
  await ctx.close(); await b.close(); }
(async () => { if (MODE !== 'desk') await run(true); if (MODE !== 'phone') await run(false);
  console.log(fails ? `FAILED: ${fails}` : 'ALL OK'); process.exit(fails ? 1 : 0); })().catch(e => { console.error(e); process.exit(1); });
