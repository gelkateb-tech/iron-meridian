#!/usr/bin/env node
// Mercenaries (owner D2, approved 2026-12-03; docs/MERCENARIES.md): the scenario checks and the headless runs with wars forced.
// Plain Node, the rules files of ROOT (this checkout, or IM_ROOT=<folder> for another build), no browser.
//   node tools/merc-check.js --scenarios                   the outpost's rules with expected results: where it may stand, its price in money and
//                                                          manpower, its upkeep, the contract cap (the 5th hire at level I refused), capture
//                                                          wrecks it and keeps the units, money or manpower at zero sends one mercenary home a
//                                                          day (the most wounded), the Q13 switch (x4.0 against helicopters, x3.0 once
//                                                          UNITS.maa exists), the computer (no outpost in peace, no dice drawn), an old save
//                                                          (OLD=<folder>: a build without mercenaries, default .test/baseda6) and the classic
//                                                          world (no outpost). Exit 1 when one fails
//   node tools/merc-check.js wars [days] [seeds] [file]    one nations-world game per seed (default 90 days, seeds 12345,7,99), the computer on every
//                                                          nation, 3 pairs of neighbours made to declare war every 10 days (the harness's own dice,
//                                                          as tools/headless.js --provoke 3). Counts outposts and their levels on days 30 / 60 / 90,
//                                                          mercenaries alive and their share of each nation's units, captures, days a nation's
//                                                          money ran out in a row. [file]: the report as JSON. Works on an older build (IM_ROOT)
//   node tools/merc-check.js marks <after.json> <before.json>   the pass marks of MERCENARIES 5 on two reports of "wars"; exit 1 when one fails (the
//                                                          share is read at the time of hiring and the money mark counts spells while holding an
//                                                          outpost: question 16 (a), owner 4 December 2026; the money mark is accepted
//                                                          as it is, reported but not failed: owner 4 December 2026, question 1 (a))
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.resolve(process.env.IM_ROOT || path.join(__dirname, '..'));
const rulesOf = root => { const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), F = [...html.matchAll(/<script\s[^>]*\bsrc\s*=\s*"(rules\/[^"]+\.js)"/g)].map(m => m[1]);
  return F.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n'); };
globalThis.window = globalThis; require(path.join(ROOT, 'world.js')); require(path.join(ROOT, 'nations.js')); require(path.join(ROOT, 'lines.js'));
const RULES = rulesOf(ROOT);
const loadSrc = src => new Function("'use strict';\n" + src + '\nreturn {IM, ev:s => eval(s), get S(){ return S; }, get G(){ return G; }};')();
const load = () => loadSrc(RULES);
const MODE = process.argv[2] || '--scenarios';

/* ---------------------------------------------------------------- scenarios */
if (MODE === '--scenarios'){ const out = [], chk = (name, c, d) => out.push({name, ok:!!c, d});
  const R = load(), api = R.IM.api, X = s => R.ev(s); api.useScenario('world64'); const ALL = Array.from({length:68}, (_, i) => i);
  let S, G; const fresh = (seats = ALL) => { api.newGame(2468, 0, seats); S = R.S; G = R.G; S.started = true; };
  fresh(); const id = nm => S.nations.findIndex(N => N.name === nm), PL = id('Poland'), DE = id('Germany'), K = X('RES_K');
  const rich = n => { const N = S.nations[n]; N.cash = 1e5; N.mp = 2000; for (const k of ['oil', 'metal', 'iron', 'elec', 'rare']) N[k] = 1e5*K; };
  const mercs = n => S.armies.filter(a => a.owner === n).reduce((s0, a) => s0 + X('MERC_T').reduce((s1, t) => s1 + (a.u[t] || 0), 0), 0);
  const site = n => X('mercSites')(n).find(p => !X('mercSiteWhy')(n, p));
  const finish = p => { const c = S.cons[p]; if (c){ c.h = 1; api.tick(); } };
  const toDayEnd = () => { while ((S.hour + 1) % 24 !== 0) api.tick(); };   // (the next tick is the day change)
  // 1. where: a game with mercenaries; a city, another nation's border and occupied land refused; the price in money and manpower; level I upkeep
  { rich(PL); const p = site(PL), N = S.nations[PL], city = G.P.find(P => P.city && S.owner[P.id] === PL).id;
    const border = G.P.find(P => !P.sea && !P.city && S.owner[P.id] === PL && S.home[P.id] === PL && X('mercBorder')(PL, P.id) && !X('mercSites')(PL).includes(P.id));
    const wCity = X('mercSiteWhy')(PL, city), wBorder = border ? X('mercSiteWhy')(PL, border.id) : '';   // (the reasons before anything is built)
    const c0 = N.cash, m0 = N.mp, okCity = api.build(PL, city, 'merc'), okBorder = border ? api.build(PL, border.id, 'merc') : false, ok = api.build(PL, p, 'merc');
    chk('a game in the nations world has mercenaries (S.mc); the classic world and old saves do not', S.mc === 1, `S.mc ${S.mc}`);
    chk('the outpost: not in a city, not next to another nation\'s land, yes in a homeland countryside province', okCity === false && okBorder === false && /Not next to/.test(wBorder) && ok === true,
      `city ${okCity} (${wCity}), border ${border ? G.P[border.id].name + ' ' + okBorder + ' (' + wBorder + ')' : 'none'}, site ${G.P[p].name} ${ok}`);
    chk('level I costs $120M and 80k manpower (and goods)', c0 - N.cash === 120 && m0 - N.mp === 80, `cash -${c0 - N.cash}, manpower -${m0 - N.mp}`);
    const p2 = X('mercSites')(PL).find(q => q !== p); if (p2 != null){ S.cons[p2] = null; chk('one outpost a nation', api.build(PL, p2, 'merc') === false && /One Mercenary Outpost/.test(X('mercSiteWhy')(PL, p2)), X('mercSiteWhy')(PL, p2)); }
    const u0 = X('income')(PL).upkeep.mp; finish(p); X('INCC').v = -1; const u1 = X('income')(PL).upkeep.mp;
    chk('built in 2 days; level I adds 5k manpower a day of upkeep, with no mercenaries alive', S.bld[p].merc === 1 && Math.abs(u1 - u0 - 5) < 1e-9, `level ${S.bld[p].merc}, upkeep ${u0} -> ${u1}`);
    // 2. the cap: 4 at level I (alive plus training); Air Defence needs level II; morale 90; upkeep per unit
    X('setMember')(PL, true);   // (a member's queue: two at a time; the cap counts those alive and in training)
    const r = ['mrif', 'mrif', 'mgrd', 'mrif', 'mrif'].map(t => { for (let h = 0; h < 60 && X('queueFull')(PL, p); h++) api.tick(); return api.recruit(PL, p, t); }), why = X('canMobilize')(PL, p, 'mrif'), ad = api.recruit(PL, p, 'mmad');
    chk('the contract cap stops the 5th hire at level I; Contract Air Defence needs level II', r.join() === 'true,true,true,true,false' && ad === false && /Contract cap: 4 \/ 4/.test(why),
      `${r.join(', ')}; ${why}; Air Defence ${ad}: ${X('canMobilize')(PL, p, 'mmad')}`);
    for (let h = 0; h < 100 && S.queue[p].length; h++) api.tick();
    const here = S.armies.filter(a => a.owner === PL && a.at === p && a.u.mrif > 0), q1 = G.P.find(P => !P.sea && S.owner[P.id] === PL && !S.armies.some(a => a.at === P.id)).id;
    X('spawn')(PL, q1, 'mgrd'); const j = S.armies.find(a => a.at === q1 && a.owner === PL), m9 = j ? j.m : null; j.u.mgrd = 0; X('removeEmpty')();
    chk('hired mercenaries appear at the outpost; a new one joins at morale 90 (regular units 80)', mercs(PL) === 4 && here.length > 0 && m9 === 90, `${mercs(PL)} alive at the outpost, join morale ${m9}`);
    X('INCC').v = -1; const u2 = X('income')(PL).upkeep.mp;
    chk('their manpower upkeep is added to the outpost\'s (3 Riflemen x 1.5k + 1 Guards x 1k + 5k)', Math.abs(u2 - u1 - 5.5) < 1e-9, `${u1} -> ${u2}`);
    // 3. level II and III: price and cap; III trains 20% faster
    S.cons[p] = null; rich(PL); const m2 = S.nations[PL].mp, ok2 = api.build(PL, p, 'merc'); chk('level II costs 120k manpower', ok2 && m2 - S.nations[PL].mp === 120, `${ok2} -${m2 - S.nations[PL].mp}`); finish(p);
    chk('level II: cap 8, Air Defence hired', X('mercCap')(S.bld[p].merc) === 8 && api.recruit(PL, p, 'mmad') === true, `level ${S.bld[p].merc}`);
    rich(PL); api.build(PL, p, 'merc'); finish(p); const h3 = X('trainH')(p, 'mdrn', PL), h3r = X('trainH')(p, 'mrif', PL);
    chk('level III: cap 12, Drone Team, trains 20% faster', S.bld[p].merc === 3 && X('mercCap')(3) === 12 && h3r === Math.round(16*0.8) && h3 === Math.round(30*0.8), `level ${S.bld[p].merc}, Riflemen ${h3r} h, Drone Team ${h3} h`);
    // 4. capture wrecks the outpost and keeps the units
    S.queue[p] = []; api.recruit(PL, p, 'mrif'); const k0 = mercs(PL); api.declareWar(DE, PL);
    const q0 = G.P[p].nbs.find(v => S.owner[v] === PL && !G.P[v].sea); for (const a of S.armies) if (a.at === p && a.owner === PL) a.at = q0;   // (the forces step out: the province falls empty)
    X('capture')(p, DE);
    chk('a captured outpost is wrecked, its hires in training lost; mercenaries already hired stay', S.bld[p].merc === 0 && !S.queue[p].length && mercs(PL) === k0 && X('mercAt')(PL) === -1, `level ${S.bld[p].merc}, mercenaries ${k0} -> ${mercs(PL)}`);
    chk('the new holder cannot hire there (not its homeland)', X('mercSiteWhy')(DE, p) !== '', X('mercSiteWhy')(DE, p)); }
  // 5. money or manpower at zero: one mercenary leaves a day, the most wounded first; the outpost stays
  { fresh(); rich(PL); const p = site(PL); api.build(PL, p, 'merc'); finish(p); const q = G.P[p].nbs.find(v => S.owner[v] === PL && !G.P[v].sea);
    const a = X('addArmy')(PL, p, {mrif:3}), b = X('addArmy')(PL, q, {mgrd:2}); a.w.mrif = 1; b.w.mgrd = 12;   // (b: 60% wounded, a: 3%)
    const N = S.nations[PL], k0 = mercs(PL); toDayEnd(); N.cash = -1e6; api.tick(); const k1 = mercs(PL), lostG = 2 - b.u.mgrd;
    toDayEnd(); N.cash = -1e6; api.tick(); const k2 = mercs(PL);
    chk('money short at the day change: one mercenary leaves a day, the most wounded first', k1 === k0 - 1 && k2 === k0 - 2 && lostG >= 1, `${k0} -> ${k1} -> ${k2}; Guards (60% wounded) lost ${lostG} on day one`);
    toDayEnd(); N.cash = 1e5; N.mp = -1e6; api.tick(); const k3 = mercs(PL);
    chk('manpower short: the same; the outpost stays', k3 === k2 - 1 && S.bld[p].merc === 1, `${k2} -> ${k3}, outpost level ${S.bld[p].merc}`);
    toDayEnd(); N.cash = 1e5; N.mp = 2000; api.tick(); chk('nobody leaves when both are paid', mercs(PL) === k3, `${k3} -> ${mercs(PL)}`); }
  // 6. damage: a hit takes a level, the outpost mends
  { fresh(); rich(PL); const p = site(PL); api.build(PL, p, 'merc'); finish(p); api.build(PL, p, 'merc'); finish(p); const r = X('mercHit')(p, X('BUNKER_HIT'));
    chk('a hit on Outpost II (health 30) takes it to I (20); one more destroys it', r.lv === 1 && X('mercHit')(p, X('BUNKER_HIT')).lv === 0 && S.bld[p].merc === 0, JSON.stringify(r)); }
  // 7. the Q13 switch: Contract Air Defence x3.0 against helicopters now that the regular Mobile Anti-Air (UNITS.maa, anti-air job 2) exists, x4.0
  // without it (the real unit taken out for a moment and put back)
  { const U = X('UNITS'), real = U.maa, a = X('multU')('mmad', 'heli'); delete U.maa; const b = X('multU')('mmad', 'heli'); U.maa = real; const c = X('multU')('mmad', 'heli');
    chk('Q13: Contract Air Defence x3.0 against helicopters with UNITS.maa (it exists now), x4.0 without it (MERCENARIES 3.2)', !!real && a === 3 && b === 4 && c === 3, `${a} / ${b} / ${c}`); }
  // 8. the computer: no outpost in peace or before day 20, none without money; at war it builds one at least 3 provinces back and draws no dice
  { fresh([]); const N = S.nations[PL]; rich(PL); S.hour = 25*24; const rs0 = S.rs; X('aiMerc')(PL, N);
    chk('the computer builds no outpost at peace, and draws no dice', X('mercAt')(PL) === -1 && S.rs === rs0, `outpost ${X('mercAt')(PL)}`);
    api.declareWar(DE, PL); S.hour = 10*24; X('aiMerc')(PL, N); const early = X('mercAt')(PL); S.hour = 25*24; X('aiMerc')(PL, N); const at = X('mercAt')(PL), rs1 = S.rs;
    const foe = G.P.filter(P => !P.sea && S.owner[P.id] === DE).map(P => P.id), d = X('mercSteps')(foe, 60);
    chk('at war from day 20 it builds one, at least 3 provinces from the enemy (or the farthest it has), no dice drawn', early === -1 && at >= 0 && rs1 === rs0 && (d.get(at) ?? 99) >= Math.min(3, Math.max(...X('mercSites')(PL).map(p => d.get(p) ?? 99))),
      `${at >= 0 ? G.P[at].name : 'none'}, ${d.get(at) ?? 'no land path'} provinces from Germany`);
    finish(at); for (let i = 0; i < 3; i++) X('aiMerc')(PL, N); const kinds = S.queue[at].map(it => it.t);
    chk('it hires at war, the first a Contract Guards unit', kinds.length >= 1 && kinds[0] === 'mgrd', kinds.join(', '));
    fresh([]); const P0 = S.nations[PL]; P0.cash = 150; P0.mp = 2000; api.declareWar(DE, PL); S.hour = 25*24; X('aiMerc')(PL, P0); chk('no outpost without $200M to spare', X('mercAt')(PL) === -1, `cash ${P0.cash}`); }
  // 9. old saves and the classic world: no mercenaries
  { const OLD = path.resolve(process.env.OLD || path.join(ROOT, '.test/baseda6')); let txt = null;
    if (fs.existsSync(path.join(OLD, 'index.html'))){ const R0 = loadSrc(rulesOf(OLD)), a0 = R0.IM.api; a0.useScenario('world64'); a0.newGame(77, 0, []); R0.S.started = true; for (let h = 0; h < 30; h++) a0.tick(); txt = a0.saveJSON(); }
    if (txt){ const R1 = load(), a1 = R1.IM.api; let err = ''; try { a1.restore(JSON.parse(txt)); for (let h = 0; h < 48; h++) a1.tick(); } catch (e){ err = e.message; }
      const S1 = R1.S; chk('an old save (a build without mercenaries) loads and plays on, without mercenaries', !err && !S1.mc && S1.hour === 78 && !R1.ev('canBuildHere')(R1.G.P.find(P => !P.sea && !P.city).id, 'merc'), err || `hour ${S1.hour}, S.mc ${S1.mc}`); }
    else chk('an old save loads (needs OLD=<folder> or .test/baseda6: git archive da6def1)', false, `no build at ${OLD}`);
    const R2 = load(), a2 = R2.IM.api; a2.useScenario('world'); a2.newGame(12345, 0, []); const S2 = R2.S;
    chk('the classic world: no mercenaries, no outpost anywhere', !S2.mc && !R2.G.P.some(P => R2.ev('canBuildHere')(P.id, 'merc')), `S.mc ${S2.mc}`); }
  console.log('MERCENARY SCENARIOS (nations world)');
  for (const c of out) console.log(`  ${c.ok ? 'PASS' : 'FAIL'}  ${c.name}   [${c.d}]`);
  const nb = out.filter(c => !c.ok).length; console.log(nb ? `MERCENARY SCENARIOS FAILED: ${nb}` : `MERCENARY SCENARIOS OK: ${out.length}`); process.exit(nb ? 1 : 0); }

/* ---------------------------------------------------------------- wars: whole games with wars forced */
const lcg = s => () => ((s = (Math.imul(s, 1664525) + 1013904223) | 0) >>> 0)/4294967296;
function provoke(api, S, G, k, rnd, atWar){ const pairs = new Set();
  for (let p = 0; p < G.P.length; p++){ const o = S.owner[p]; if (o < 0 || G.P[p].sea) continue; for (const v of G.P[p].nbs){ const q = S.owner[v]; if (q >= 0 && q !== o && !G.P[v].sea) pairs.add(o < q ? o + ',' + q : q + ',' + o); } }
  const L = [...pairs].sort().map(s => s.split(',').map(Number)).filter(([a, b]) => S.nations[a].alive && S.nations[b].alive && (S.rel[a + ',' + b] ? S.rel[a + ',' + b].st : 'peace') === 'peace'), out = [];   // (at peace, as tools/headless.js provoke: pairs are written low,high)
  for (let i = 0; i < k && L.length; i++){ const [a, b] = L.splice(Math.floor(rnd()*L.length), 1)[0], by = rnd() < 0.5 ? a : b, to = by === a ? b : a; if (api.declareWar(by, to)) out.push([by, to]); }
  return out; }
function playWars(seed, days){ const R = load(), api = R.IM.api, X = s => R.ev(s); let caps = 0; R.IM.on('fxCapture', () => caps++);
  api.useScenario('world64'); api.newGame(seed, 0, []); const S = R.S, G = R.G; S.started = true;
  const has = s => { try { return R.ev(`typeof ${s} !== 'undefined'`); } catch (e){ return false; } }, MT = has('MERC_T') ? X('MERC_T') : [];
  const rnd = lcg(seed ^ 0x5bd1e995), nN = S.nations.length, everWar = new Array(nN).fill(false), short = new Array(nN).fill(0), shortMax = new Array(nN).fill(0);
  const shareAt = new Array(nN).fill(null), hasOp = new Array(nN).fill(false), shortOp = new Array(nN).fill(0), shortOpMax = new Array(nN).fill(0);
  const shareMax = new Array(nN).fill(0), outpostFirst = new Array(nN).fill(null), snaps = {}, t0 = Date.now(); let left = 0, err = null; const atW = X('atWar');
  if (has('IM')) R.IM.on('mercLeft', () => left++);
  // the share at the time of hiring (question 16 (a), owner 4 December 2026): each hire of a mercenary is caught as it is made (a wrapper round
  // recruit that only watches; the rules are unchanged), and the share counts the nation's mercenaries alive and in training, this one included,
  // against all its units alive and in training (nations with 10 units or more, as the all-time share below)
  const hireMax = new Array(nN).fill(0), hireAt = new Array(nN).fill(null); let hires = 0;
  if (MT.length) R.ev(`(f => { const o = recruit; recruit = function(n, p, t){ const r = o.apply(this, arguments); if (r && isMerc(t)) f(n); return r; }; })`)(n => { hires++;
    let m = 0, u = 0; for (const a of S.armies) if (a.owner === n) for (const t in a.u){ const k = a.u[t] || 0; u += k; if (MT.includes(t)) m += k; }
    for (let p = 0; p < G.P.length; p++) if (S.owner[p] === n) for (const it of S.queue[p]) if (!it.msl){ u++; if (MT.includes(it.t)) m++; }
    if (u >= 10 && m/u > hireMax[n]){ hireMax[n] = m/u; hireAt[n] = {m, u, day:+(S.hour/24).toFixed(1)}; } });
  const opSpells = new Array(nN).fill(0);   // (money-out spells of 2+ days in a row while the nation holds an outpost, counted when a spell reaches its 2nd day)
  for (let h = 0; h < days*24 && !S.over; h++){
    if (S.hour % 240 === 0 && S.hour > 0) provoke(api, S, G, 3, rnd, X('atWar'));
    try { for (let q = 0; q < api.BATTLE_Q; q++) api.tickQ(); } catch (e){ err = String(e && e.stack || e).slice(0, 300); break; }
    if (S.hour % 24) continue; const day = S.hour/24;
    for (let n = 0; n < nN; n++){ const N = S.nations[n]; if (!N.alive) continue; if (S.nations.some(M => M.alive && M.id !== n && atW(n, M.id))) everWar[n] = true;
      if (N.short && N.short.cash){ short[n]++; shareMax[n] = shareMax[n]; } else short[n] = 0; shortMax[n] = Math.max(shortMax[n], short[n]);
      hasOp[n] = MT.length > 0 && X('mercAt')(n) >= 0; shortOp[n] = hasOp[n] && N.short && N.short.cash ? shortOp[n] + 1 : 0; shortOpMax[n] = Math.max(shortOpMax[n], shortOp[n]); if (shortOp[n] === 2) opSpells[n]++; }   // (shortOp: while it holds an outpost)
    const units = new Array(nN).fill(0), merc = new Array(nN).fill(0); for (const a of S.armies) if (a.owner >= 0){ for (const t in a.u) units[a.owner] += a.u[t] || 0; for (const t of MT) merc[a.owner] += a.u[t] || 0; }
    for (let n = 0; n < nN; n++) if (units[n] >= 10 && merc[n]/units[n] > shareMax[n]){ shareMax[n] = merc[n]/units[n]; shareAt[n] = {m:merc[n], u:units[n], day}; }
    const lv = new Array(nN).fill(0); if (MT.length) for (let p = 0; p < G.P.length; p++){ const l = S.bld[p].merc || 0; if (l > 0 && S.owner[p] >= 0){ lv[S.owner[p]] = l; if (outpostFirst[S.owner[p]] == null) outpostFirst[S.owner[p]] = {day, wasAtWar:everWar[S.owner[p]]}; } }
    if (day % 30 === 0) snaps[day] = {outposts:lv.filter(x => x).length, levels:[1, 2, 3].map(l => lv.filter(x => x === l).length), mercs:merc.reduce((x, y) => x + y, 0), units:units.reduce((x, y) => x + y, 0),
      atWar:everWar.filter(x => x).length, medianMp:[...S.nations.filter(N => N.alive).map(N => N.mp)].sort((x, y) => x - y)[Math.floor(S.nations.filter(N => N.alive).length/2)]}; }
  const names = S.nations.map(N => N.name);
  const units = S.armies.reduce((s0, a) => s0 + Object.values(a.u).reduce((x, y) => x + (y || 0), 0), 0), cash = Math.round(S.nations.reduce((s0, N) => s0 + N.cash, 0));
  return {seed, days, hours:S.hour, err, captures:caps, left, snaps, end:{rs:S.rs, units, cash}, ms:Date.now() - t0, mercRules:MT.length > 0, hires,
    hireMax:hireMax.map((v, n) => ({n:names[n], v:+v.toFixed(3), ...hireAt[n]})).filter(x => x.v > 0).sort((a, b) => b.v - a.v),
    opSpells:opSpells.map((k, n) => ({n:names[n], k})).filter(x => x.k > 0),
    outposts:outpostFirst.map((o, n) => o && {n:names[n], tier:S.nations[n].tier, ...o, everWar:everWar[n]}).filter(Boolean),
    shareMax:shareMax.map((v, n) => ({n:names[n], v:+v.toFixed(3), ...shareAt[n]})).filter(x => x.v > 0).sort((a, b) => b.v - a.v),
    shortOp:shortOpMax.map((v, n) => ({n:names[n], v})).filter(x => x.v > 1),
    shortMax:shortMax.map((v, n) => ({n:names[n], v})).filter(x => x.v > 1)}; }
if (MODE === 'wars'){ const days = +(process.argv[3] || 90), seeds = (process.argv[4] || '12345,7,99').split(',').map(Number), file = process.argv[5];
  const reps = seeds.map(s => { const r = playWars(s, days); console.log(`seed ${s}: day ${(r.hours/24).toFixed(1)}${r.err ? ' EXCEPTION ' + r.err : ''}, ${r.captures} captures, ${(r.ms/1000/Math.max(1, r.hours/24)).toFixed(1)} s a day, rules ${r.mercRules ? 'with' : 'without'} mercenaries; at the end: dice ${r.end.rs}, units ${r.end.units}, money ${r.end.cash}`);
    for (const d of Object.keys(r.snaps)){ const x = r.snaps[d]; console.log(`  day ${d}: nations ever at war ${x.atWar}, outposts ${x.outposts} (I ${x.levels[0]}, II ${x.levels[1]}, III ${x.levels[2]}), mercenaries ${x.mercs} of ${x.units} units, median manpower ${Math.round(x.medianMp)}k`); }
    console.log(`  outposts: ${r.outposts.map(o => `${o.n} (${o.tier}) day ${o.day}${o.wasAtWar ? '' : ' NOT AT WAR'}`).join(', ') || 'none'}; mercenaries who left unpaid ${r.left}`);
    if (r.mercRules) console.log(`  hires ${r.hires}; largest share at the time of hiring: ${r.hireMax.slice(0, 5).map(x => `${x.n} ${(x.v*100).toFixed(1)}% (${x.m} of ${x.u}, day ${x.day})`).join(', ') || 'none'}; money-out spells (2+ days) while holding an outpost: ${r.opSpells.map(x => `${x.n} ${x.k}`).join(', ') || 'none'}`);
    console.log(`  largest mercenary share: ${r.shareMax.slice(0, 5).map(x => `${x.n} ${(x.v*100).toFixed(1)}% (${x.m} of ${x.u}, day ${x.day})`).join(', ') || 'none'}; money out 2+ days in a row: ${r.shortMax.map(x => `${x.n} ${x.v}`).join(', ') || 'none'}; of them while holding an outpost: ${(r.shortOp || []).map(x => `${x.n} ${x.v}`).join(', ') || 'none'}`);
    return r; });
  if (file) fs.writeFileSync(file, JSON.stringify(reps, null, 1)); process.exit(reps.some(r => r.err) ? 1 : 0); }
if (MODE === 'marks'){ const A = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')), B = JSON.parse(fs.readFileSync(process.argv[4], 'utf8')), out = [], chk = (name, c, d, acc) => out.push({name, ok:!!c, d, acc});
  const notWar = A.flatMap(r => r.outposts.filter(o => !o.wasAtWar)); chk('outposts only in nations that are or were at war', !notWar.length, `${A.reduce((s0, r) => s0 + r.outposts.length, 0)} outposts; not at war: ${notWar.map(o => o.n).join(', ') || 'none'}`);
  // (question 16 (a), owner 4 December 2026: the share is read at the time of hiring, and the money mark counts a nation's money-out spells while it holds an outpost)
  const top = A.flatMap(r => (r.hireMax || []).map(x => ({...x, seed:r.seed}))).sort((a, b) => b.v - a.v)[0];
  chk('mercenaries at most 15% of a nation\'s army at the time of hiring', A.every(r => r.hireMax) && (!top || top.v <= 0.15), top ? `${A.reduce((s0, r) => s0 + (r.hires || 0), 0)} hires; largest ${top.n} ${(top.v*100).toFixed(1)}% (${top.m} of ${top.u} units, day ${top.day}, seed ${top.seed})` : 'none');
  const ca = A.reduce((s0, r) => s0 + r.captures, 0), cb = B.reduce((s0, r) => s0 + r.captures, 0); chk('provinces changing hands within 15% of the build without mercenaries', Math.abs(ca - cb) <= 0.15*cb, `${ca} against ${cb} (${((ca/cb - 1)*100).toFixed(1)}%)`);
  const sp = A.flatMap(r => (r.opSpells || []).map(x => ({...x, seed:r.seed}))), spMax = sp.reduce((m, x) => Math.max(m, x.k), 0);
  // (accepted as it is by the owner on 2026-12-04, question 1 (a) after the $200M cushion test also failed: the number is still reported, as
  // ACCEPTED when over the mark, but no longer fails the run. MERCENARIES "Built" J, docs/DECISIONS.md ECO-16)
  chk('no more than one money-out spell (2+ days in a row) a game while holding an outpost (each nation)', A.every(r => r.opSpells) && spMax <= 1,
    `${sp.length} nations had one; most in one nation in one game: ${spMax}; per game (all nations together): ${A.map(r => `seed ${r.seed} ${(r.opSpells || []).reduce((s0, x) => s0 + x.k, 0)}`).join(', ')}`, 'owner 2026-12-04');
  const sa = A.flatMap(r => r.shortMax), sb = B.flatMap(r => r.shortMax);
  console.log(`  info: money out 2+ days in a row, any nation (the old mark): with mercenaries ${sa.length} runs, without ${sb.length}`);
  chk('no exception', !A.some(r => r.err), A.map(r => r.err).filter(Boolean).join('; ') || 'none');
  for (const c of out) console.log(`  ${c.ok ? 'PASS' : c.acc ? 'ACCEPTED' : 'FAIL'}  ${c.name}   [${c.d}]${!c.ok && c.acc ? ` (over the mark; accepted as it is by the ${c.acc}, not a failure)` : ''}`);
  // for the reader (not marks): where the largest shares come from, and which money-out runs fell while the nation held an outpost
  console.log(`  info: money-out spells while holding an outpost: ${sp.map(x => `${x.n} ${x.k} (seed ${x.seed})`).join(', ') || 'none'}`);
  const hi = A.flatMap(r => r.shareMax.filter(x => x.v > 0.15).map(x => `${x.n} ${(x.v*100).toFixed(1)}% (${x.m} of ${x.u} units, day ${x.day}, seed ${r.seed})`));
  console.log(`  info: all-time shares over 15% (the old mark, any day, after losses): ${hi.join(', ') || 'none'}`);
  console.log(`  info: money out 2+ days in a row while holding an outpost: ${A.flatMap(r => (r.shortOp || []).map(x => `${x.n} ${x.v} (seed ${r.seed})`)).join(', ') || 'none'}`);
  const nb = out.filter(c => !c.ok && !c.acc).length; console.log(nb ? `MERCENARY MARKS FAILED: ${nb}` : `MERCENARY MARKS OK: ${out.length}`); process.exit(nb ? 1 : 0); }
