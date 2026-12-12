#!/usr/bin/env node
// The hospitals (owner 11 Dec 2026, docs/HOSPITALS-1211.md): headless games of the nations world, the computer on every nation. Plain Node, no browser.
//   node tools/hosp-check.js wars [days=60] [seeds=12345,7]   wars forced (3 pairs of neighbours every 10 days, the harness's own dice, as
//                                                             tools/headless.js --provoke 3): Hospitals and Field Hospitals the computer has on
//                                                             days 20 / 40 / 60 (by level), the nations holding them, what they paid for them
//   node tools/hosp-check.js vp [days=30] [seeds=1001,1002,1003]   the world's victory points (rules/state.js score summed over the living nations:
//                                                             a city its level, any other province 1) on days 25 and 30, with wars as the win-limit
//                                                             games make them (4 pairs every 5 days, tools/win-limits.js defaults), three ways:
//                                                             "built" the rules as they are; "nogrow" the Hospital's growth boost off (hospGrow 0);
//                                                             "allV" every city with a Hospital V from day 1 (the most the boost can do)
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.resolve(process.env.IM_ROOT || path.join(__dirname, '..'));
globalThis.window = globalThis; require(path.join(ROOT, 'world.js')); require(path.join(ROOT, 'nations.js')); require(path.join(ROOT, 'lines.js'));
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), F = [...html.matchAll(/<script\s[^>]*\bsrc\s*=\s*"(rules\/[^"]+\.js)"/g)].map(m => m[1]);
const RULES = F.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
const load = (src = RULES) => new Function("'use strict';\n" + src + '\nreturn {IM, ev:s => eval(s), get S(){ return S; }, get G(){ return G; }};')();
const lcg = s => () => ((s = (Math.imul(s, 1664525) + 1013904223) | 0) >>> 0)/4294967296;
function provoke(api, S, G, k, rnd){ const pairs = new Set();
  for (let p = 0; p < G.P.length; p++){ const o = S.owner[p]; if (o < 0 || G.P[p].sea) continue; for (const v of G.P[p].nbs){ const q = S.owner[v]; if (q >= 0 && q !== o && !G.P[v].sea) pairs.add(o < q ? o + ',' + q : q + ',' + o); } }
  const L = [...pairs].sort().map(s => s.split(',').map(Number)).filter(([a, b]) => S.nations[a].alive && S.nations[b].alive && (S.rel[a + ',' + b] ? S.rel[a + ',' + b].st : 'peace') === 'peace');
  for (let i = 0; i < k && L.length; i++){ const [a, b] = L.splice(Math.floor(rnd()*L.length), 1)[0], by = rnd() < 0.5 ? a : b; api.declareWar(by, by === a ? b : a); } }
const MODE = process.argv[2] || 'wars';
const seedsOf = d => String(process.argv[4] || d).split(',').map(Number);

if (MODE === 'wars'){ const days = +(process.argv[3] || 60), out = [];
  for (const seed of seedsOf('12345,7')){ const R = load(), api = R.IM.api, X = s => R.ev(s); api.useScenario('world64'); api.newGame(seed, 0, []); const S = R.S, G = R.G; S.started = true;
    const nN = S.nations.length, paid = {hosp:0, fhosp:0}, built = {hosp:0, fhosp:0}, t0 = Date.now(), snaps = {}, rnd = lcg(seed ^ 0x5bd1e995);
    R.ev(`(f => { const o = build; build = function(n, p, k){ const c = BUILD[k] ? buildCost(n, k, nextLvl(p, k), p) : null, r = o.apply(this, arguments); if (r && (k === 'hosp' || k === 'fhosp')) f(k, c); return r; }; })`)((k, c) => { built[k]++; paid[k] += c.cash; });
    for (let h = 0; h < days*24 && !S.over; h++){ if (S.hour % 240 === 0 && S.hour > 0) provoke(api, S, G, 3, rnd);
      for (let q = 0; q < api.BATTLE_Q; q++) api.tickQ(); if (S.hour % 24) continue; const day = S.hour/24; if (day % 20) continue;
      const lv = k => { const c = new Array(6).fill(0), by = new Set(); for (let p = 0; p < G.P.length; p++){ const l = S.bld[p][k] || 0, o = S.owner[p]; if (l > 0 && o >= 0){ c[l]++; by.add(o); } } return {n:c.reduce((x, y) => x + y, 0), byLv:c.slice(1, k === 'hosp' ? 6 : 4), nations:by.size}; };
      const wars = S.nations.filter(N => N.alive && X('warsOf')(N.id).length).length;
      snaps[day] = {hosp:lv('hosp'), fhosp:lv('fhosp'), atWar:wars, orders:{...built}, paidM:{...paid}}; }
    out.push({seed, days, snaps, sec:Math.round((Date.now() - t0)/1000)}); console.error(`seed ${seed} done in ${out[out.length - 1].sec} s`); }
  console.log(JSON.stringify(out, null, 1)); }

else if (MODE === 'vp'){ const days = +(process.argv[3] || 30), res = {};
  const NOEND = RULES.replace(/\nfunction checkEnd\(\)\{\n/, '\nfunction checkEnd(){ return;\n');   // (no win: every game runs its full length, as tools/win-limits.js)
  const SRC = {built:NOEND, nogrow:NOEND.replace(/\nconst hospGrow = p => \{[^\n]*\n/, '\nconst hospGrow = p => 0;\n'), allV:NOEND};
  if (NOEND === RULES) throw new Error('checkEnd not found');
  if (SRC.nogrow === RULES) throw new Error('hospGrow not found');
  for (const way of ['built', 'nogrow', 'allV']) for (const seed of seedsOf('1001,1002,1003')){ const R = load(SRC[way]), api = R.IM.api, X = s => R.ev(s); api.useScenario('world64'); api.newGame(seed, 0, []); const S = R.S, G = R.G; S.started = true;
    if (way === 'allV') for (let p = 0; p < G.P.length; p++) if (G.P[p].city && !G.P[p].sea) S.bld[p].hosp = 5;
    const rnd = lcg(seed ^ 0x2545f491), score = X('score'), cityLv = X('cityLv'), at = {};
    const world = () => { let v = 0, best = 0, lv = 0; for (const N of S.nations) if (N.alive){ const s0 = score(N.id); v += s0; best = Math.max(best, s0); } for (let p = 0; p < G.P.length; p++) if (G.P[p].city && S.owner[p] >= 0) lv += cityLv(p); return {vp:v, best, cityLv:lv}; };
    at[0] = world();
    for (let h = 0; h < days*24 && !S.over; h++){ if (S.hour % 120 === 0 && S.hour > 0) provoke(api, S, G, 4, rnd);
      for (let q = 0; q < api.BATTLE_Q; q++) api.tickQ(); if (S.hour % 24) continue; const day = S.hour/24; if (day === 25 || day === 30 || day === days) at[day] = world(); }
    at.hospCities = G.P.filter(P => P.city && S.owner[P.id] >= 0 && (S.bld[P.id].hosp || 0) > 0).length;
    (res[way] || (res[way] = {}))[seed] = at; console.error(`${way} seed ${seed}: ${JSON.stringify(at)}`); }
  console.log(JSON.stringify(res, null, 1)); }
