'use strict';
// makes .test/fixtures/int-oldsave.json with MASTER's rules (before the Interceptor was removed, anti-air job 2): a nations-world game with two
// seats (seed 4242: France, the one with everything below, and the United Kingdom, which researches the ASF's unlock), 6 days played, then the Interceptor everywhere it can be: wings (with wounds) at an airbase, a wing on patrol, a
// wing waiting for Interceptors to join (pend), a queued and an in-training Interceptor, a repeat order, an old Mark (N.mk) and Mark upgrade
// (N.eng), its research line (levels held, a project running, a second slot running the ASF's unlock, the computer's pick), a computer nation
// saving for one, and a battle report and dispatch that name it.
//   node .test/int-oldsave-make.js <master checkout> <out.json>
const fs = require('fs'), path = require('path'), ROOT = process.argv[2] || '/home/user/iron-meridian', OUT = process.argv[3];
globalThis.window = globalThis; require(path.join(ROOT, 'world.js')); require(path.join(ROOT, 'nations.js')); require(path.join(ROOT, 'lines.js'));
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const FILES = [...html.matchAll(/<script\s[^>]*\bsrc\s*=\s*"(rules\/[^"]+\.js)"/g)].map(m => m[1]);
const SRC = "'use strict';\n" + FILES.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n') + '\nreturn {IM, UNITS, RN, rGrant, desk, startResearch, recruit, addArmy, orderAir, get S(){ return S; }, get G(){ return G; }};';
const R = new Function(SRC)(), api = R.IM.api;
if (!R.UNITS.int) throw new Error('these rules have no Interceptor: run against master before anti-air job 2');
api.useScenario('world64'); api.newGame(4242, 0, []);
let S = R.S; const ger = S.nations.findIndex(N => N.name === 'Germany'), fra = S.nations.findIndex(N => N.name === 'France');
api.newGame(4242, ger, [ger, fra]); S = R.S; const G = R.G; S.started = true;
for (let h = 0; h < 6*24; h++) api.tick();
for (const me of [ger, fra]){ const N = S.nations[me]; for (const k of ['cash', 'mp']) N[k] = Math.max(N[k], 4000); for (const k of ['oil', 'metal', 'iron', 'elec', 'rare']) N[k] = Math.max(N[k], 400000); }
const N = S.nations[ger], cap = N.capital, F = S.nations[fra];
S.bld[cap].air = Math.max(2, S.bld[cap].air); S.cons[cap] = null;
// research: the Interceptor unlocked, Firepower 2 (ASF 1), Protection 1, Radar-Guided Missiles 1, Drop Tanks 1, Fourth-Generation Interceptor;
// slot 1 runs Drop Tanks 2 (Interceptor research in progress), slot 2 the ASF's unlock (refunded: the Interceptor gives it); the computer's pick
R.rGrant(N, 'u_int', 1); R.rGrant(N, 'int_fp', 2); R.rGrant(N, 'int_pr', 1); R.rGrant(N, 'int_msl', 1); R.rGrant(N, 'int_rng', 1); R.rGrant(N, 'int_g2', 1); R.rGrant(N, 'asf_fp', 1);
N.research = null; N.research2 = null;
S.hour = Math.max(S.hour, 13*24);   // (day 14: every level here is open)
if (!R.startResearch(ger, 'int_rng')) throw new Error('could not start int_rng 2');
if (!R.startResearch(ger, 'u_asf')) throw new Error('could not start u_asf');
N.research.h = Math.max(1, Math.round(N.research.h/2));
// France: no Interceptor; researching the ASF's unlock (it carries on), its own Interceptor research queued as the computer's pick would be
F.research = null; F.research2 = null; if (!R.startResearch(fra, 'u_asf')) throw new Error('could not start u_asf (France)');
// forces: a wounded Interceptor wing at the capital, a patrol over the capital, a wing with Interceptors waiting to join (pend)
const W1 = R.addArmy(ger, cap, {}); W1.air = {base:cap, cd:0}; W1.u.int = 3; W1.w.int = 9;
const W2 = R.addArmy(ger, cap, {}); W2.air = {base:cap, cd:0}; W2.u.int = 2; W2.w.int = 0;
if (!R.orderAir(W2, cap)) throw new Error('could not send the patrol');
for (let h = 0; h < 2; h++) api.tick();
const W3 = R.addArmy(ger, cap, {}); W3.air = {base:cap, cd:0}; W3.u.int = 1; W3.w.int = 0; W3.air.pend = {int:2};
// production: an Interceptor in training and one queued behind it, and a repeat order
S.queue[cap].length = 0; if (!R.recruit(ger, cap, 'int')) throw new Error('could not recruit int'); S.queue[cap].push({...S.queue[cap][0]});   // (a second one queued behind it: the queue may be full for a new order)
S.queue[cap][0].h = 30;   // part trained (60 h in all)
(R.desk(ger).repeat || (R.desk(ger).repeat = {}))[cap] = 'int';
// an old Mark (very old saves) and a Mark upgrade running (N.eng) of the Interceptor: both read by the research migrations
N.mk = {int:3}; N.eng = {t:'int', m:3, h:20};
// a computer nation saving for one, and its research pick
const ai = S.nations.find(M => M.id !== ger && M.id !== fra && M.alive); ai.uSave = {t:'int', until:S.hour + 24}; ai.rPick = {id:'int_msl', until:S.hour + 24};
// a battle report and a dispatch that name the Interceptor (a battle an Interceptor wing took part in)
const D = R.desk(ger), p0 = cap, id = S.hour*10000 + p0;
(D.reports || (D.reports = [])).unshift({p:p0, h0:S.hour - 6, h1:S.hour, s:{[ger]:{peak:6, lost:{int:2, inf:1}, dirs:1, hp:[60, 50, 41]}, [fra]:{peak:5, lost:{tank:2}, dirs:1, hp:[70, 40, 22]}}, res:'win', terrain:'Plains', front:12, id});
D.log.unshift({h:S.hour, kind:'good', p:p0, text:'Your Interceptors shot down 2 French Strike Fighters over Berlin.', rep:id});
const js = api.saveJSON(); fs.writeFileSync(OUT, js);
const o = JSON.parse(js); let u = 0; for (const a of o.armies) u += (a.u && a.u.int) || 0;
console.log('wrote', OUT, js.length, 'bytes; seats', ger, fra, 'hour', S.hour, 'int in forces', u, 'tech', JSON.stringify(Object.fromEntries(Object.entries(N.tech).filter(([k]) => /int|asf/.test(k)))), 'slots', JSON.stringify([N.research, N.research2, F.research, F.research2]));
