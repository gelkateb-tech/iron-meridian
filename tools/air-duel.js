// THE AIR DUEL (anti-air job 2, docs/ANTIAIR-SPEEDS-STACKS-PROPOSAL.md section 2): what a defending fighter patrol does to raids, with the real
// rules (resolveStrike: the dogfight over the target), on day 1 (no research) and day 10 (every step of the lines involved that opens by day 10).
//   node tools/air-duel.js [checkout=this one] [defender=asf] [trials=400]
// Cases: 2 Strike Fighters strike a province 1 fighter patrols; 2 Attack Helicopters do the same. Printed: the attackers' aircraft and health lost
// per raid, and the defender's. Run it on a checkout from before the change with defender 'int' (the Interceptor) to compare: the job's rule is
// that Strike Fighter raids must not lose more than twice as many planes as against today's Interceptor.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..')), DEF = process.argv[3] || 'asf', TRIALS = +(process.argv[4] || 400);
globalThis.window = globalThis; require(path.join(ROOT, 'world.js')); require(path.join(ROOT, 'nations.js')); require(path.join(ROOT, 'lines.js'));
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const FILES = [...html.matchAll(/<script\s[^>]*\bsrc\s*=\s*"(rules\/[^"]+\.js)"/g)].map(m => m[1]);
const SRC = "'use strict';\n" + FILES.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n')
  + '\nreturn {IM, UNITS, RNODES_U, rGrant, addArmy, resolveStrike, removeEmpty, count, effHP, armyHP, setWar: typeof setWar === "function" ? setWar : null, declareWar: typeof declareWar === "function" ? declareWar : null, rel, atWar, get S(){ return S; }, get G(){ return G; }};';
const R = new Function(SRC)(), api = R.IM.api;
if (!R.UNITS[DEF]) { console.log(`no unit '${DEF}' in ${ROOT}`); process.exit(2); }
api.useScenario('world'); api.newGame(777, 0, []); const S = R.S, G = R.G; S.started = true;
// two neighbouring nations, at war: the attacker's capital (its airbase) and a province of the defender's within reach
const A = 0, B = (() => { for (const N of S.nations) if (N.id !== A && G.P[S.nations[A].capital] && Math.hypot(G.P[N.capital].x - G.P[S.nations[A].capital].x, G.P[N.capital].y - G.P[S.nations[A].capital].y) < 400) return N.id; return 1; })();
{ const k = Math.min(A, B) + ',' + Math.max(A, B); S.rel[k] = {...(S.rel[k] || {}), st:'war', since:S.hour, until:null}; }
const base = S.nations[A].capital, tgt = S.nations[B].capital; S.bld[base].air = 3;
const research = day => { for (const n of [A, B]){ const N = S.nations[n]; N.tech = {}; N.tv = (N.tv || 0) + 1; if (day <= 1) continue;
  for (const t of ['jet', 'heli', DEF]) for (const nd of R.RNODES_U[t] || []){ let l = 0; nd.lv.forEach((L, i) => { if (L.day <= day) l = i + 1; }); if (l) R.rGrant(N, nd.id, l); } } };
function trial(T, day, K = 1){ research(day);
  for (const a of S.armies.slice()) if (a.at === tgt || a.at === base || a.fly) { for (const t in a.u) a.u[t] = 0; } R.removeEmpty();
  const d = R.addArmy(B, tgt, {}); d.air = {base:tgt, cd:0}; d.u[DEF] = 1; d.fly = {kind:'patrol', ph:'patrol', tgt, t:1, dt:0.5, h:12};
  const a = R.addArmy(A, base, {}); a.air = {base, cd:0}; a.u[T] = 2; a.fly = {kind:'strike', ph:'over', tgt, t:1, dt:0.5};
  const a0 = R.count(a), ah0 = R.effHP(a), d0 = R.count(d), dh0 = R.effHP(d);
  for (let k = 0; k < K && R.count(a) && R.count(d); k++) R.resolveStrike(a, tgt);
  return {al:a0 - R.count(a), ah:ah0 - R.effHP(a), dl:d0 - R.count(d), dh:dh0 - R.effHP(d)}; }
// K: raids in a row by the same wing on the same patrol, nobody repaired in between (1: one raid; 6: a day of raids)
const out = [];
for (const K of [1, 6]) for (const T of ['jet', 'heli']) for (const day of [1, 10]){ const s = {al:0, ah:0, dl:0, dh:0};
  for (let i = 0; i < TRIALS; i++){ const r = trial(T, day, K); for (const k in s) s[k] += r[k]; }
  for (const k in s) s[k] /= TRIALS;
  out.push({K, T, day, ...s});
  console.log(`${K === 1 ? 'one raid ' : K + ' raids  '} ${T === 'jet' ? '2 Strike Fighters  ' : '2 Attack Helicopters'} vs 1 patrolling ${R.UNITS[DEF].name.padEnd(24)} day ${String(day).padStart(2)}: attackers lose ${s.al.toFixed(2)} aircraft (${s.ah.toFixed(1)} HP), the defender ${s.dl.toFixed(2)} (${s.dh.toFixed(1)} HP)`); }
if (process.argv[5]) fs.writeFileSync(process.argv[5], JSON.stringify(out));
