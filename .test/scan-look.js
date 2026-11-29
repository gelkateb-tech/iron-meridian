// SCAN LOOK checks (docs/SCAN-LOOK.md): radar sweeps and sonar pings on the units that scan, display only.
//   node .test/scan-look.js             the checks (bash tools/mkpage.sh first; exits 1 on a failed check or a page error)
//   node .test/scan-look.js --perf      pan and zoom frame rate with the look off (?scan=0) and on, desktop and phone emulation (393x852 at 3x,
//                                       touch, CPU x4), alternating runs (off, on, on, off, ...), the scene plus 14 more fighter patrols (more
//                                       sweeps than the caps), the clock at 1x; also the look's own cost a frame (drawScan, test build timer);
//                                       prints the numbers (not part of the standard checks); --phone or --desk: one device only
// The scene (.test/scan-scene.js): France at war with Germany, every scanning unit on its mission, enemy forces inside the ranges.
// Checks:
//  1. the scanners drawn are exactly the listed ones (AWACS orbit, Recon UAV watching, MPA hunt, ASF / Strike Fighter / Interceptor patrols,
//     Mobile SAM, the fleet, the lone submarine; the Recon Vehicle where the build has it), each with its look (radar 'r' or sonar 's'), its
//     rules range in km (the same functions visibleSet calls) and its radius at this zoom (km x KM_W x view scale), centred on the mission's
//     point (aircraft) or the force's position dot as drawn; nothing for a plain force, a fleet in port, enemy forces or an enemy AWACS
//  2. NO BLIPS: what the map shows is the same with the look on and off: visibleSet (provinces in sight, UAV, located, sonar, whole, recon
//     reveals), armyShown / armyKnown / armyLocated of every force, and the drawn counters, wings and '?' plates (ids and boxes), at 12 sweep
//     angles and 8 more ping phases; and the same between a page opened with ?scan=0 and one without (the same seeded game and scene)
//  3. selected: stronger (sel), the selected fleet's sonar sea zones are its zone and the next ones; the Phased-Array AWACS's inner ring only
//     when selected; ?scan=0 draws nothing; the Settings switch (Scan animation Off) and Effects Off leave the rings only (no animation)
//  4. the clock: the sweep turns while the game runs and stands still while paused
//  1c/2c. compact: at hexPx 34 (phone play zoom) the 50 km SAM / fleet / submarine rings are smaller than the counter: they get the compact
//     look (animated, at the rules radius, at least 13 px), and the map shows the same with it on and off
//  5. the budget: with 20 more fighter patrols in view at most 16 sweeps animate (the selected one among them), the rest keep the ring only
const { chromium } = require('playwright'); const path = require('path');
const scene = require('./scan-scene.js');
const PAGE = 'file://' + path.join(__dirname, 'page.html'), PERF = process.argv.includes('--perf');
const SEED = 12345, seedJs = sd => { let a = sd >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; };
const checks = [], ck = (name, ok, info) => { checks.push({ name, ok: !!ok }); console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok || info === undefined ? '' : ' ' + JSON.stringify(info).slice(0, 600))); };
async function newPage(b, phone, q){ const ctx = await b.newContext(phone ? { viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(seedJs, SEED); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  const sc = await scene.open(p, PAGE + '?start=nations' + (q || '')); return { ctx, p, errs, sc }; }
// a frame drawn now (the game is paused: the map draws only when asked)
const frame = p => p.evaluate(() => new Promise(r => { window.__im.redraw(0); requestAnimationFrame(() => requestAnimationFrame(r)); }));
// what the map shows: the fog sets and every force's status, and the drawn counters / wings / '?' plates
const shown = p => p.evaluate(() => { const S = window.__im.S, v = visibleSet(0), arr = s => [...(s || [])].sort((a, b) => a - b).join(',');
  const fog = [arr(v), arr(v.uav), arr(v.loc), arr(v.sonar), arr(v.whole), arr(v.idp)].join('|');
  const armies = S.armies.map(a => [a.id, armyShown(a, v) ? 1 : 0, armyKnown(a, v) ? 1 : 0, armyLocated(a, v) ? 1 : 0].join(':')).join(' ');
  const H = window.__im.hits.map(h => [h.ids.slice().sort((a, b) => a - b).join('+'), Math.round(h.x), Math.round(h.y), Math.round(h.w), Math.round(h.h), h.unk ? 'u' : '', h.wing ? 'w' : ''].join(':')).sort();
  return { fog, armies, hits: H }; });
const same = (a, b) => a.fog === b.fog && a.armies === b.armies && a.hits.join() === b.hits.join();
const diff = (a, b) => ({ fog: a.fog === b.fog, armies: a.armies === b.armies, onlyA: a.hits.filter(h => !b.hits.includes(h)).slice(0, 6), onlyB: b.hits.filter(h => !a.hits.includes(h)).slice(0, 6) });

async function checksRun(){
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const { ctx, p, errs, sc } = await newPage(b, false);
  await scene.cam(p, sc.centre[0], sc.centre[1], 44); await p.evaluate(() => { window.__im.scan.tq = 1200; }); await frame(p); await frame(p);
  // 1. who is drawn, with which look, range and radius
  const want = await p.evaluate(({ ids, rcn }) => { const S = window.__im.S, G = window.__im.G, by = id => S.armies.find(a => a.id === id), vs = window.__im.hexPx()/12, T = a => G.P[a.fly.tgt];
    const W = { awacs: ['r', visAewKm(0)], drone: ['r', uavOf(0).vis], mpa: ['s', visMpaKm(0)], asf: ['r', VIS_KM.patrol], jet: ['r', VIS_KM.patrol], int: ['r', VIS_KM.patrol], sam: ['r', armyVisKm(by(ids.sam))], fleet: ['s', armyVisKm(by(ids.fleet))], sub: ['s', armyVisKm(by(ids.sub))] };
    if (rcn) W.rcn = ['r', armyVisKm(by(ids.rcn))];
    const out = {}; for (const k in W){ const a = by(ids[k]), [x, y] = a.fly ? [T(a).x, T(a).y] : window.__im.uc.dot(a.id) || window.__im.dispPos(a), q = window.__im.toScreen(x, y); out[k] = { id: ids[k], look: W[k][0], km: W[k][1], r: W[k][1]*KM_W*vs, x: q[0], y: q[1] }; }
    return out; }, sc);
  const drawn = await p.evaluate(() => window.__im.scan.drawn);
  for (const [k, w] of Object.entries(want)){ const d = drawn.filter(q => q.id === w.id);
    ck(`1 ${k}: drawn once, ${w.look === 'r' ? 'radar sweep' : 'sonar ping'}, ${Math.round(w.km)} km (rules range), radius ${w.r.toFixed(1)} px at its point`, d.length === 1 && d[0].look === w.look && Math.abs(d[0].km - w.km) < 1e-6 && Math.abs(d[0].r - w.r) < 0.2 && Math.abs(d[0].x - w.x) < 0.6 && Math.abs(d[0].y - w.y) < 0.6 && d[0].own && !d[0].sel, { d, w }); }
  ck('1 nothing else is drawn (no plain force, fleet in port, enemy force or enemy AWACS)', drawn.length === Object.keys(want).length && drawn.every(q => Object.values(want).some(w => w.id === q.id)), drawn.map(q => [q.id, q.t]));
  ck('1 the Recon Vehicle: ' + (sc.rcn ? 'in this build, drawn as a radar sweep' : 'not in this build (branch recon-vehicle): keyed by type, nothing to draw'), sc.rcn ? drawn.some(q => q.t === 'rcn' && q.look === 'r') : !drawn.some(q => q.t === 'rcn'));
  // 2. no blips: the look on at 12 sweep angles and 8 more ping phases vs off
  await p.evaluate(() => { window.__im.scan.off = true; }); await frame(p); await frame(p); const base = await shown(p), base2 = (await frame(p), await shown(p));
  ck('2 (the map is still: two frames with the look off show the same)', same(base, base2), diff(base, base2));
  await p.evaluate(() => { window.__im.scan.off = false; });
  let bad = null, n = 0; const angs = new Set();
  for (const tq of [0, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 11000, 333, 777, 1250, 1900, 2450, 3125, 3650, 4999]){
    await p.evaluate(tq => { window.__im.scan.tq = tq; }, tq); await frame(p); const s = await shown(p); n++;
    for (const q of await p.evaluate(() => window.__im.scan.drawn)) if (q.ang != null) angs.add(q.id + ':' + q.ang);
    if (!same(base, s) && !bad) bad = { tq, ...diff(base, s) }; }
  ck(`2 NO BLIPS: fog sets, every force's status and the drawn counters are identical with the look off and on (${n} sweep angles / ping phases)`, !bad, bad);
  ck('2 (the sweeps did turn between those frames)', angs.size >= 12*7, angs.size);
  // 1c / 2c. compact: at hexPx 34 (a phone's play zoom) the 50 km rings of the SAM, the fleet and the lone submarine are smaller than the
  // counter's plate; each still gets its look, compact, at its rules radius (never under 13 px), animated; and no blips there either
  await scene.cam(p, sc.centre[0], sc.centre[1], 34); await p.evaluate(() => { window.__im.scan.tq = 1200; }); await frame(p);
  const cmp = await p.evaluate(ids => { const d = window.__im.scan.drawn, vs = window.__im.hexPx()/12, by = id => window.__im.S.armies.find(a => a.id === id);
    return ['sam', 'fleet', 'sub'].map(k => ({ k, q: d.find(x => x.id === ids[k]), r: armyVisKm(by(ids[k]))*KM_W*vs })); }, sc.ids);
  ck('1 compact at hexPx 34 (phone play zoom): the SAM (radar), the fleet and the lone submarine (sonar) still get their look, compact, animated, at the rules radius', cmp.every(c => c.q && c.q.cm && c.q.anim && c.q.own && Math.abs(c.q.r - c.r) < 0.2 && Math.abs(c.q.mr - Math.max(c.r, 13)) < 0.2 && c.q.look === (c.k === 'sam' ? 'r' : 's')), cmp);
  await p.evaluate(() => { window.__im.scan.off = true; }); await frame(p); await frame(p); const baseC = await shown(p); await p.evaluate(() => { window.__im.scan.off = false; });
  let badC = null; for (const tq of [0, 700, 1400, 2100, 2800, 3500, 4200, 5600]){ await p.evaluate(tq => { window.__im.scan.tq = tq; }, tq); await frame(p); const s = await shown(p); if (!same(baseC, s) && !badC) badC = { tq, ...diff(baseC, s) }; }
  ck('2 NO BLIPS with the compact look (hexPx 34, 8 phases): fog sets, force statuses and drawn counters identical with the look off and on', !badC, badC);
  await scene.cam(p, sc.centre[0], sc.centre[1], 44); await p.evaluate(() => { window.__im.scan.tq = 1200; }); await frame(p);
  // 3. selected
  await p.evaluate(id => window.__im.selectArmy(id), sc.ids.awacs); await p.evaluate(() => { window.__im.scan.tq = 1200; }); await frame(p);
  let d3 = await p.evaluate(id => window.__im.scan.drawn.find(q => q.id === id), sc.ids.awacs);
  ck('3 the selected AWACS is drawn stronger (sel)', d3 && d3.sel && d3.anim, d3);
  const g2 = await p.evaluate(({ id }) => { const N = window.__im.S.nations[0]; N.tech = N.tech || {}; N.tech.awacs_g2 = 1; N.tv = (N.tv || 0) + 1; return true; }, { id: sc.ids.awacs }); await frame(p);
  d3 = await p.evaluate(id => window.__im.scan.drawn.find(q => q.id === id), sc.ids.awacs);
  const inner = await p.evaluate(() => visAewKm(0)/2*KM_W*window.__im.hexPx()/12);
  ck('3 Phased-Array AWACS: its inner identify ring (half range) shows while selected', g2 && d3 && Math.abs((d3.inner || 0) - inner) < 0.2, { d3, inner });
  await p.evaluate(id => window.__im.selectArmy(id), sc.ids.fleet); await frame(p);
  const zones = await p.evaluate(id => { const a = window.__im.S.armies.find(q => q.id === id), G = window.__im.G, want = new Set([a.at, ...G.P[a.at].nbs.filter(q => G.P[q].sea)]); const z = window.__im.scan.zones(id); return { ok: z.length === want.size && z.every(q => want.has(q)), z, d: window.__im.scan.drawn.find(q => q.id === id) }; }, sc.ids.fleet);
  ck('3 the selected fleet: drawn stronger, and its sonar sea zones (outlined) are its zone and the next ones (rules/vision.js)', zones.ok && zones.d && zones.d.sel, zones);
  await p.evaluate(() => { window.__im.clearSel(); }); await frame(p);
  // Settings: Scan animation Off, then Effects Off: rings only
  await p.keyboard.press('o'); await p.waitForTimeout(400);
  const row = await p.locator('[data-act="set"][data-k="scanFx"][data-v="false"]').count();
  ck('3 Settings has the Scan animation switch', row === 1, row);
  if (row){ await p.click('[data-act="set"][data-k="scanFx"][data-v="false"]'); await p.waitForTimeout(200); await p.click('[data-act="resume"]').catch(() => p.keyboard.press('Escape')); await p.waitForTimeout(200); await frame(p);
    const d = await p.evaluate(() => window.__im.scan.drawn);
    ck('3 Scan animation Off: the faint rings stay, nothing animates', d.length === Object.keys(want).length && d.every(q => !q.anim), d.map(q => [q.t, q.anim]));
    await p.keyboard.press('o'); await p.waitForTimeout(400); await p.click('[data-act="set"][data-k="scanFx"][data-v="true"]'); await p.waitForTimeout(200); await p.click('[data-act="resume"]').catch(() => p.keyboard.press('Escape')); await p.waitForTimeout(200); await frame(p);
    ck('3 Scan animation On again: they animate', (await p.evaluate(() => window.__im.scan.drawn)).every(q => q.anim)); }
  // 4. the clock: turns while the game runs, still while paused
  const ang = () => p.evaluate(id => (window.__im.scan.drawn.find(q => q.id === id) || {}).ang, sc.ids.awacs);
  await p.evaluate(() => { window.__im.scan.tq = null; }); await frame(p); const a0 = await ang(); await p.waitForTimeout(700); await frame(p); const a1 = await ang();
  await p.evaluate(() => { window.__im.S.speed = 1; }); await p.waitForTimeout(900); const a2 = await ang(); await p.evaluate(() => { window.__im.S.speed = 0; }); await frame(p); const a3 = await ang(); await p.waitForTimeout(700); await frame(p); const a4 = await ang();
  ck('4 the sweep stands still while paused and turns while the game runs', a0 === a1 && a2 !== a1 && a3 === a4, [a0, a1, a2, a3, a4]);
  // 5. the budget: 20 more fighter patrols around the centre
  const extra = await p.evaluate(() => { const im = window.__im, S = im.S, G = im.G, cap = S.nations[0].capital, C = G.P[cap], ids = [];
    const near = G.P.filter(P => !P.sea && Math.hypot(P.x - C.x, P.y - C.y) < 60).slice(0, 20);
    for (const P of near){ const a = im.addArmy(0, cap, { asf: 1 }); a.tag = 'scan'; a.air = { base: cap, cd: 0 }; a.fly = { tgt: P.id, kind: 'patrol', ph: 'patrol', t: 0, hrs: 9999 }; ids.push(a.id); }
    visCache = null; im.selectArmy(ids[ids.length - 1]); window.__im.scan.tq = 1500; return ids; });
  await frame(p); await frame(p);
  const bud = await p.evaluate(sel => { const d = window.__im.scan.drawn, r = d.filter(q => q.look === 'r'); return { r: r.length, anim: r.filter(q => q.anim).length, sel: (d.find(q => q.id === sel) || {}).anim }; }, extra[extra.length - 1]);
  ck('5 budget: at most 16 sweeps animate on desktop, the selected among them; the rest keep their ring', bud.r > 16 && bud.anim === 16 && bud.sel === true, bud);
  ck('no page errors (scan on)', !errs.length, errs.slice(0, 4)); await ctx.close();
  // 2b and 3: a page opened with ?scan=0, the same seeded game and scene: nothing drawn, and the map shows the same as with the look on
  const A = await newPage(b, false, '&scan=0'), B = await newPage(b, false);
  const look = async X => { await scene.cam(X.p, X.sc.centre[0], X.sc.centre[1], 44); await X.p.evaluate(() => { if (!window.__im.scan.off) window.__im.scan.tq = 2600; }); await frame(X.p); await X.p.waitForTimeout(600); await frame(X.p); return shown(X.p); };
  const sA = await look(A), sB = await look(B);
  ck('3 ?scan=0: nothing is drawn', (await A.p.evaluate(() => window.__im.scan.off && window.__im.scan.drawn.length === 0)), await A.p.evaluate(() => window.__im.scan.drawn.length));
  ck('2 (the two pages hold the same scene)', JSON.stringify(A.sc.ids) === JSON.stringify(B.sc.ids), [A.sc.ids, B.sc.ids]);
  ck('2 NO BLIPS: a ?scan=0 page and a page with the look on show the same fog sets, force statuses and drawn counters (same seeded game)', same(sA, sB), diff(sA, sB));
  ck('no page errors (?scan=0 and on pages)', !A.errs.length && !B.errs.length, [...A.errs, ...B.errs].slice(0, 4));
  await b.close();
  const bad2 = checks.filter(c => !c.ok); console.log(bad2.length ? `FAILED ${bad2.length} of ${checks.length}` : `ALL ${checks.length} PASSED`); process.exit(bad2.length ? 1 : 0); }

// --perf: pan and zoom frame rate, look off vs on, alternating runs; phone emulation with CPU x4
async function perfRun(){
  const b = await chromium.launch(); const res = [];
  for (const phone of process.argv.includes('--phone') ? [true] : process.argv.includes('--desk') ? [false] : [false, true]){
    for (const q of ['&scan=0', '', '', '&scan=0', '&scan=0', '', '', '&scan=0']){
      const X = await newPage(b, phone, q), cdp = await X.ctx.newCDPSession(X.p), h = phone ? 34 : 44;
      await X.p.evaluate(() => { const im = window.__im, S = im.S, G = im.G, cap = S.nations[0].capital, C = G.P[cap];   // 14 more fighter patrols over France: more sweeps on screen than the caps (16 desktop, 8 phone)
        const near = G.P.filter(P => !P.sea && S.owner[P.id] === 0 && Math.hypot(P.x - C.x, P.y - C.y) < 70).slice(0, 14);
        for (const P of near){ const a = im.addArmy(0, cap, { asf: 1 }); a.air = { base: cap, cd: 0 }; a.fly = { tgt: P.id, kind: 'patrol', ph: 'patrol', t: 0, hrs: 9999 }; } visCache = null; });
      await scene.cam(X.p, X.sc.centre[0], X.sc.centre[1], h); await X.p.evaluate(() => { window.__im.S.speed = 1; });   // (the clock runs: patrols fly, the look turns)
      await X.p.waitForTimeout(1500); if (phone) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      const r = await X.p.evaluate(({ cx, cy, h }) => new Promise(res => { const im = window.__im, T = [], t0 = performance.now(), s0 = h/12; let ph = 'pan', tz = 0;
        const f = t => { T.push([t, ph, window.__im.scan.ms]); const u = (t - t0)/1000;
          if (u < 4){ im.v3c.centerOn(cx + Math.sin(u*1.6)*60, cy + Math.cos(u*1.1)*30, s0); }   // pan: 4 s of a steady drag-like move
          else if (u < 8){ ph = 'zoom'; const z = Math.pow(2, Math.sin((u - 4)*1.2)*1.2); im.v3c.centerOn(cx, cy, s0*z); }   // zoom: 4 s in and out (x0.43 to x2.3)
          else { im.v3c.centerOn(cx, cy, s0); const iv = k => { const a = T.filter(q => q[1] === k).map(q => q[0]), d = []; for (let i = 1; i < a.length; i++) d.push(a[i] - a[i - 1]); d.sort((x, y) => x - y); return { fps: +(1000*(a.length - 1)/(a[a.length - 1] - a[0])).toFixed(1), p95: +d[Math.floor(d.length*0.95)].toFixed(1) }; };
            const ms = T.map(q => q[2]).sort((x, y) => x - y); return res({ pan: iv('pan'), zoom: iv('zoom'), scanMs: { mean: +(ms.reduce((a, b) => a + b, 0)/ms.length).toFixed(3), p95: +ms[Math.floor(ms.length*0.95)].toFixed(3) }, drawn: window.__im.scan.drawn.length, anim: window.__im.scan.drawn.filter(q => q.anim).length }); }
          requestAnimationFrame(f); }; requestAnimationFrame(f); }), { cx: X.sc.centre[0], cy: X.sc.centre[1], h });
      res.push({ dev: phone ? 'phone x4' : 'desktop', look: q ? 'off' : 'on', ...r }); console.log(JSON.stringify(res[res.length - 1]));
      await X.ctx.close(); } }
  const sum = {}; for (const r of res){ const k = r.dev + ' ' + r.look; (sum[k] = sum[k] || { pan: [], zoom: [], p95pan: [], p95zoom: [], ms: [] }); sum[k].ms.push(r.scanMs.mean); sum[k].pan.push(r.pan.fps); sum[k].zoom.push(r.zoom.fps); sum[k].p95pan.push(r.pan.p95); sum[k].p95zoom.push(r.zoom.p95); }
  const avg = a => +(a.reduce((s, v) => s + v, 0)/a.length).toFixed(2);
  for (const [k, v] of Object.entries(sum)) console.log(k.padEnd(16), 'pan fps', v.pan.join(' / '), '(mean', avg(v.pan) + ')', ' zoom fps', v.zoom.join(' / '), '(mean', avg(v.zoom) + ')', ' p95 ms pan', avg(v.p95pan), 'zoom', avg(v.p95zoom), ' scan look ms/frame', v.ms.join(' / '));
  console.log('load average', require('os').loadavg().map(x => x.toFixed(2)).join(' '));
  await b.close(); }
(PERF ? perfRun() : checksRun()).catch(e => { console.error(e); process.exit(1); });
