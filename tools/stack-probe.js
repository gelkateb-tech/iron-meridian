#!/usr/bin/env node
// Iron Meridian: the army-size probe (anti-air plan job 1, docs/ANTIAIR-ADDENDUM.md "Tests and docs"; the proposal's probe2.js). All-computer games of
// the nations world without a browser (as tools/headless.js), with wars provoked as tools/headless.js --provoke does (the computer starts none), and
// these numbers per game:
//   captures          provinces that changed hands
//   battles           battles started (a province where a fight begins)
//   lost              units destroyed in combat (everything that goes through hurt(): battles, ranged fire, air strikes, missiles, raids)
//   biggest army      the most units ever seen in ONE computer force, per domain: land (ground units ashore), fleet (ships), wing (aircraft cards,
//                     a card of swarm drones counting once), convoy (ships and troops of a force on the water: troops at sea count as sea)
//   over              computer forces over a limit (land 10, fleet 5, wing 5, convoy 5), counted once per force; must be 0 (--check)
//   pile              the most own land units of one computer nation in one land province, and the hours a province held more than 60
//                     (more than 48 h in a row outside a battle there is reported)
//   armies/province   the most computer armies of one nation standing in or heading to one land province
// It counts with its own code (unit classes from rules/data.js), so the same tool measures a build from before the rule (IM_ROOT=<folder>).
//   node tools/stack-probe.js [--seeds 12345,7,2026] [--days 60] [--provoke 3] [--json] [--check]
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.resolve(process.env.IM_ROOT || path.join(__dirname, '..'));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : d; };
const SEEDS = String(arg('seeds', '12345,7,2026')).split(',').map(Number), DAYS = +arg('days', 60), PROVOKE = +arg('provoke', 3);
const JSON_OUT = process.argv.includes('--json'), CHECK = process.argv.includes('--check');
globalThis.window = globalThis; require(path.join(ROOT, 'world.js')); require(path.join(ROOT, 'nations.js')); require(path.join(ROOT, 'lines.js'));
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const FILES = [...html.matchAll(/<script\s[^>]*\bsrc\s*=\s*"(rules\/[^"]+\.js)"/g)].map(m => m[1]);
// (hurt is wrapped to count the units it destroys: a function declaration's binding, so every caller reaches the wrapper)
const SRC = "'use strict';\n" + FILES.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n') +
  '\nconst HURT0 = hurt; let LOST = 0; hurt = function(a, d, f){ let n0 = 0; for (const t of UT) n0 += a.u[t] || 0; HURT0(a, d, f); let n1 = 0; for (const t of UT) n1 += a.u[t] || 0; LOST += n0 - n1; };' +
  '\nreturn {IM, UNITS, UT, rPack, get LOST(){ return LOST; }};';
const lcg = s => () => ((s = (Math.imul(s, 1664525) + 1013904223) | 0) >>> 0)/4294967296;
const rk = (a, b) => a < b ? a + ',' + b : b + ',' + a;
const relSt = (S, a, b) => { const r = S.rel[rk(a, b)]; return r ? r.st : 'peace'; };
function provoke(api, k, rnd){ const S = api.S, G = api.G, pairs = new Set();
  for (let p = 0; p < G.P.length; p++){ const o = S.owner[p]; if (o < 0 || G.P[p].sea) continue; for (const v of G.P[p].nbs){ const q = S.owner[v]; if (q >= 0 && q !== o && !G.P[v].sea) pairs.add(o < q ? o + ',' + q : q + ',' + o); } }
  const L = [...pairs].sort().map(s => s.split(',').map(Number)).filter(([a, b]) => S.nations[a].alive && S.nations[b].alive && relSt(S, a, b) === 'peace');
  for (let i = 0; i < k && L.length; i++){ const [a, b] = L.splice(Math.floor(rnd()*L.length), 1)[0], by = rnd() < 0.5 ? a : b; api.declareWar(by, by === a ? b : a); } }

function play(seed){
  const R = new Function(SRC)(), api = R.IM.api, UNITS = R.UNITS, UT = R.UT; let caps = 0; R.IM.on('fxCapture', () => caps++);
  api.useScenario('world64'); api.newGame(seed, 0, []); const S = api.S, G = api.G; S.started = true;
  const rnd = lcg(seed ^ 0x5bd1e995), out = {seed, captures:0, battles:0, lost:0, big:{land:0, fleet:0, wing:0, convoy:0}, bigAt:{}, over:[], pile:0, pileAt:'', crowdH:0, crowd48:[], armiesMax:0, armiesAt:''};
  const seenOver = new Set(), crowd = new Map(); let prevB = new Set();
  // a force's sizes: land (ground units ashore), fleet (ships, when not carrying troops on the water), wing (aircraft cards), convoy (on the water: ships + troops)
  const sizes = a => { let g = 0, s = 0, air = 0; for (const t of UT){ const v = a.u[t]; if (!v) continue; const c = UNITS[t].cls; if (c === 'air') air += Math.ceil(v/R.rPack(a.owner, t) - 1e-9); else if (c === 'naval') s += v; else g += v; }
    const wet = G.P[a.at].sea || (a.to != null && G.P[a.to].sea); return wet ? {land:0, fleet:g ? 0 : s, convoy:g ? g + s : 0, wing:air} : {land:g, fleet:s, convoy:0, wing:air}; };
  const LIM = {land:10, fleet:5, wing:5, convoy:5};
  for (let h = 0; h < DAYS*24 && !S.over; h++){
    if (PROVOKE && S.hour % 240 === 0 && S.hour > 0) provoke(api, PROVOKE, rnd);
    api.tick();
    for (const p of S.battles) if (!prevB.has(p)) out.battles++; prevB = new Set(S.battles);
    const pile = new Map(), armies = new Map();
    for (const a of S.armies){ if (a.owner < 0 || !S.nations[a.owner] || !S.nations[a.owner].ai) continue; let n = 0; for (const t of UT) n += a.u[t] || 0; if (!n) continue;
      const z = sizes(a); for (const k in LIM){ if (z[k] > out.big[k]){ out.big[k] = z[k]; out.bigAt[k] = `${S.nations[a.owner].name}, ${G.P[a.at].cityName || G.P[a.at].name}, day ${(S.hour/24).toFixed(1)}`; }
        if (z[k] > LIM[k] && !seenOver.has(a.id + k)){ seenOver.add(a.id + k); out.over.push(`${S.nations[a.owner].name} force ${a.id}: ${k} ${z[k]} at ${G.P[a.at].cityName || G.P[a.at].name}${a.to != null ? ' (leg to ' + (G.P[a.to].cityName || G.P[a.to].name) + ')' : ''}, day ${(S.hour/24).toFixed(1)}`); } }
      if (a.air || a.fly) continue;
      if (a.to === null && !G.P[a.at].sea && z.land){ const k = a.owner*1e5 + a.at; pile.set(k, (pile.get(k) || 0) + z.land); }
      if (z.land || z.convoy){ const d = a.path.length ? a.path[a.path.length - 1] : a.to ?? a.at; if (!G.P[d].sea){ const k = a.owner*1e5 + d; armies.set(k, (armies.get(k) || 0) + 1); } } }
    for (const [k, v] of pile){ const o = Math.floor(k/1e5), p = k % 1e5; if (v > out.pile){ out.pile = v; out.pileAt = `${S.nations[o].name}, ${G.P[p].cityName || G.P[p].name}, day ${(S.hour/24).toFixed(1)}`; }
      if (v > 60){ out.crowdH++; const c = (crowd.get(k) || 0) + (S.battles.includes(p) ? 0 : 1); crowd.set(k, c); if (c === 49) out.crowd48.push(`${S.nations[o].name}, ${G.P[p].cityName || G.P[p].name}: over 60 units for 48 h (day ${(S.hour/24).toFixed(1)}, ${v} units)`); } }
    for (const k of [...crowd.keys()]) if (!(pile.get(k) > 60)) crowd.delete(k);
    for (const [k, v] of armies) if (v > out.armiesMax){ out.armiesMax = v; const o = Math.floor(k/1e5), p = k % 1e5; out.armiesAt = `${S.nations[o].name}, ${G.P[p].cityName || G.P[p].name}, day ${(S.hour/24).toFixed(1)}`; } }
  out.captures = caps; out.lost = R.LOST; out.days = +(S.hour/24).toFixed(1); return out; }

const res = SEEDS.map(play);
if (JSON_OUT){ console.log(JSON.stringify(res)); }
else { console.log(`Army-size probe: nations world, all computer, ${DAYS} days, ${PROVOKE} wars provoked every 10 days (${ROOT})`);
  for (const r of res){ console.log(`seed ${r.seed} (day ${r.days}): captures ${r.captures}, battles ${r.battles}, units lost in combat ${r.lost}`);
    console.log(`  biggest computer force: land ${r.big.land}, fleet ${r.big.fleet}, wing ${r.big.wing}, convoy ${r.big.convoy}   (${Object.entries(r.bigAt).map(([k, v]) => `${k}: ${v}`).join('; ')})`);
    console.log(`  biggest pile ${r.pile} land units (${r.pileAt}); hours with a province over 60: ${r.crowdH}; most armies in or heading to one province ${r.armiesMax} (${r.armiesAt})`);
    for (const c of r.crowd48) console.log('  CROWD ' + c);
    console.log(`  forces over a limit: ${r.over.length}`); for (const o of r.over.slice(0, 12)) console.log('    ' + o); } }
const bad = res.reduce((s, r) => s + r.over.length, 0);
if (CHECK){ console.log(bad ? `FAIL: ${bad} computer force(s) over a limit` : 'OK: no computer force over a limit in any domain'); process.exit(bad ? 1 : 0); }
