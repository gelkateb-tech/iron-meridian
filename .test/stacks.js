// Army efficiency test (headless rules; anti-air plan job 1, owner 2026-12-03): the tables (land 10/11/12/15/20/128, sea and air 5/6/7/10: damage
// dealt × limit ÷ size, damage taken × size ÷ limit, speed −(size − limit) ÷ limit ÷ 2, at least half), damage taken through hurt(), troops count to
// sea on the water and to land in port and ashore, a boarding army fights at its land count, the escort rule (2 frigates + 5 infantry = 7 / 5; a
// convoy next to its own fleet sails 15% faster), the speed per leg (land and sea), the slower ground units, crowding, the Merge button's packing,
// frontage counting a force over its limit at its limit (battle and odds), the old-save split (land armies, fleets, convoys mid-leg, a sailing
// convoy, a blockading fleet, wings at base and in flight, paratroopers in the air: every field kept,
// pend not doubled), the computer's convoys on boarding, its packing and split, and the duel (tools/stack-duel.js) on 3 seeds: the split side
// wins every required case (one city case is informational, docs/COMBAT.md 4).
//   node .test/stacks.js [--no-duel]            (exit 1 on a failure)
const path = require('path'), fs = require('fs'), cp = require('child_process'); const ROOT = path.resolve(__dirname, '..');
globalThis.window = globalThis; require(ROOT + '/world.js'); require(ROOT + '/lines.js');
const html = fs.readFileSync(ROOT + '/index.html', 'utf8');
const FILES = [...html.matchAll(/<script\s[^>]*\bsrc\s*=\s*"(rules\/[^"]+\.js)"/g)].map(m => m[1]);
const R = new Function("'use strict';\n" + FILES.map(f => fs.readFileSync(ROOT + '/' + f, 'utf8')).join('\n') +
  '\nreturn {IM, get S(){ return S; }, get G(){ return G; }, stackEffN, stackTakeN, stackSpdN, stackPenalty, stackPenaltyIf, stackSizes, stackEffs, stackTakes, stackStr, onWater, STACK_LIM, CROWD_LIM, addArmy, spawn, aiTurn, setRel, count, landSpeed, seaSpeed, escorted, orderMove, tick, removeEmpty, hurt, armyHP, effHP, UNITS, st, mergePack, convoySplit, limitSplit, wingSplit, crowdOf, legH, embStep, convoyRejoin, isSeat, adAround, mslPools, mslStopBy, stationaryAt, battleStep, frontN, frontage, oddsParts};')();
const api = R.IM.api; api.newGame(12345, 0, [0]); let S = R.S; const G = R.G; S.started = true;
let bad = 0, n = 0; const ck = (c, m) => { n++; if (!c){ bad++; console.log('FAIL', m); } };
const near = (x, y, e = 0.001) => Math.abs(x - y) < e;
// 1. the tables
const LAND = {10:[1, 1, 1], 11:[10/11, 1.1, 0.95], 12:[10/12, 1.2, 0.9], 15:[10/15, 1.5, 0.75], 20:[0.5, 2, 0.5], 128:[10/128, 12.8, 0.5]};
for (const k in LAND){ const [d, t, v] = LAND[k]; ck(near(R.stackEffN(+k, 10), d) && near(R.stackTakeN(+k, 10), t) && near(R.stackSpdN(+k, 10), v), `land ${k}: dealt ${R.stackEffN(+k, 10)}, taken ${R.stackTakeN(+k, 10)}, speed ${R.stackSpdN(+k, 10)}`); }
const SEA = {5:[1, 1, 1], 6:[5/6, 1.2, 0.9], 7:[5/7, 1.4, 0.8], 10:[0.5, 2, 0.5]};
for (const k in SEA){ const [d, t, v] = SEA[k]; ck(near(R.stackEffN(+k, 5), d) && near(R.stackTakeN(+k, 5), t) && near(R.stackSpdN(+k, 5), v), `sea / air ${k}: dealt ${R.stackEffN(+k, 5)}, taken ${R.stackTakeN(+k, 5)}, speed ${R.stackSpdN(+k, 5)}`); }
ck(R.STACK_LIM.land === 10 && R.STACK_LIM.air === 5 && R.STACK_LIM.sea === 5, 'limits 10 / 5 / 5');
// the owner's table: 12, 15, 20 ground units lose 17%, 33%, 50% damage and take 20%, 50%, 100% more
for (const [k, d, t] of [[12, 17, 20], [15, 33, 50], [20, 50, 100]]){ const P = R.stackPenalty({owner:0, u:{inf:k}}, false); ck(Math.round((1 - P.dmg)*100) === d && Math.round((P.take - 1)*100) === t, `${k} ground units: −${d}% damage, +${t}% damage taken (${JSON.stringify(P)})`); }
// an army of 20 is worth 10 both ways: the odds' strength factor sqrt(dealt ÷ taken) = 10 ÷ 20
ck(near(R.stackStr({owner:0, u:{inf:20}}, false), 0.5), 'strength factor of 20 ground units: 0.5');
// 2. sizes: a mixed force counts land and ships apart; a card of swarm drones counts once; the worst domain sets the line
{ const z = R.stackSizes({owner:0, u:{inf:12, tank:3, frig:4, crui:2}}, false); ck(z.land === 15 && z.sea === 6 && z.air === 0, 'mixed sizes ' + JSON.stringify(z));
  const P = R.stackPenalty({owner:0, u:{inf:12, tank:3, frig:4, crui:2}}, false); ck(P.over && P.dom === 'land' && near(P.dmg, 10/15), 'mixed: the land count sets it ' + JSON.stringify(P));
  ck(!R.stackPenalty({owner:0, air:{}, u:{swarm:24}}, false).over && R.stackSizes({owner:0, u:{swarm:24}}, false).air === 4, 'four swarm cards are within the air limit');
  ck(R.stackPenalty({owner:0, air:{}, u:{jet:7}}, false).size === 7 && near(R.stackPenalty({owner:0, air:{}, u:{jet:7}}, false).dmg, 5/7), 'seven jets: 7 / 5 aircraft, 71%');
  ck(R.stackPenaltyIf({owner:0, u:{inf:6}}, {owner:0, u:{inf:5}}, false).over && !R.stackPenaltyIf({owner:0, u:{inf:6}}, {owner:0, u:{inf:4}}, false).over, 'merge preview'); }
// 3. troops at sea count to sea (on the water), to land in port and ashore; a boarding army fights at its land count
{ const port = G.P.find(P => S.owner[P.id] === 0 && P.city && P.coast && P.nbs.some(v => G.P[v].sea)), sea = port.nbs.find(v => G.P[v].sea);
  const W = R.addArmy(0, sea, {inf:8}); ck(R.onWater(W) && R.stackSizes(W).sea === 8 && R.stackSizes(W).land === 0 && near(R.stackPenalty(W).dmg, 5/8) && R.stackPenalty(W).troops === 8, 'troops on the water: 8 / 5 at sea, 63%');
  const B = R.addArmy(0, port.id, {inf:8}); B.path = [sea]; B.emb = 2; ck(!R.onWater(B) && !R.stackPenalty(B).over && R.stackSizes(B).land === 8, 'boarding in port: 8 / 10 ground units, 100% (it fights at its land count)');
  ck(R.stackTakes(B).land === 1 && R.stackEffs(B).land === 1, 'boarding in port: no loss dealt or taken');
  const L = R.addArmy(0, sea, {inf:8}); L.to = port.id; L.t = 0.5; ck(R.onWater(L), 'on a leg from the sea into a port: still on the water');
  const L2 = R.addArmy(0, port.id, {inf:8}); L2.to = sea; L2.t = 0.2; ck(R.onWater(L2) && R.stackSizes(L2).sea === 8, 'on a leg from a port into the sea: on the water');
  // the escort mix: 2 frigates + 5 infantry in one army = 7 / 5 at sea; 2 frigates + 3 infantry = 5 / 5
  const E = R.addArmy(0, sea, {frig:2, inf:5}), E2 = R.addArmy(0, sea, {frig:2, inf:3}); ck(R.stackPenalty(E).size === 7 && R.stackPenalty(E).over && !R.stackPenalty(E2).over, 'escort mix: 2 frigates + 5 infantry = 7 / 5, 2 + 3 = 5 / 5');
  // escort rule B: a convoy next to its own fleet (a separate army in the same sea) sails 15% faster
  S.armies = S.armies.filter(a => a.at !== sea); const C = R.addArmy(0, sea, {inf:5}), v0 = R.seaSpeed(C); const F = R.addArmy(0, sea, {frig:2}); const v1 = R.seaSpeed(C);
  ck(R.escorted(C) && near(v1/v0, 1.15), `convoy next to its own fleet: +15% (${v0.toFixed(2)} → ${v1.toFixed(2)})`);
  // speed per leg: 8 troops at sea are slowed (−30%), the same 8 on land are not; 13 on land −15%
  const T8 = R.addArmy(0, sea, {inf:8}); ck(near(R.seaSpeed(T8)/v1, 0.7, 0.002), `8 troops at sea: −30% sea speed (${R.seaSpeed(T8).toFixed(2)} vs ${v1.toFixed(2)})`);
  const G2 = R.addArmy(0, port.id, {inf:2}), G8 = R.addArmy(0, port.id, {inf:8}), G13 = R.addArmy(0, port.id, {inf:13}); ck(near(R.landSpeed(G8), R.landSpeed(G2)) && near(R.landSpeed(G13)/R.landSpeed(G8), 0.85), 'land speed: 8 no loss, 13 −15%');
  S.armies = S.armies.filter(a => ![W, B, L, L2, E, E2, C, F, T8, G2, G8, G13].includes(a)); R.removeEmpty(); }
// 4. damage taken: hurt() gives an army of 20 twice the damage per unit of an army of 10 from the same blow; 7 ships 1.4 × that of 5
{ const p = S.nations[0].capital, a10 = R.addArmy(0, p, {inf:10}), a20 = R.addArmy(0, p, {inf:20}), d = {soft:0.02, armored:0.02, air:0.02, naval:0.02};
  R.hurt(a10, d, 1); R.hurt(a20, d, 1); const w10 = (a10.w.inf + (10 - a10.u.inf)*R.UNITS.inf.hp)/10, w20 = (a20.w.inf + (20 - a20.u.inf)*R.UNITS.inf.hp)/20;
  ck(near(w20/w10, 2, 0.01), `hurt: 20 ground units take 2 × the damage per unit of 10 (${w10.toFixed(4)} vs ${w20.toFixed(4)})`);
  const sea = G.P.find(P => P.sea).id, f5 = R.addArmy(0, sea, {frig:5}), f7 = R.addArmy(0, sea, {frig:7}); R.hurt(f5, d, 1); R.hurt(f7, d, 1);
  ck(near((f7.w.frig/7)/(f5.w.frig/5), 1.4, 0.01), `hurt: 7 ships take 1.4 × the damage per ship of 5 (${(f7.w.frig/7).toFixed(4)} vs ${(f5.w.frig/5).toFixed(4)})`);
  const w5 = R.addArmy(0, p, {jet:5}), w7 = R.addArmy(0, p, {jet:7}); w5.air = {base:p, cd:0}; w7.air = {base:p, cd:0}; R.hurt(w5, d, 1); R.hurt(w7, d, 1);
  ck(near((w7.w.jet/7)/(w5.w.jet/5), 1.4, 0.01), 'hurt: a wing of 7 takes 1.4 × the damage per aircraft of a wing of 5');
  S.armies = S.armies.filter(a => ![a10, a20, f5, f7, w5, w7].includes(a)); }
// 4b. damage dealt by air defence: SAMs in an army over its limit shoot down drones, kill paratroopers and spend shots on missiles like the limit
// (an army of 20 SAMs = 10; two armies of 10 = 20)
{ const p = G.P.find(P => !P.sea && S.owner[P.id] > 0 && !R.stationaryAt(P.id).length && P.nbs.every(v => !R.stationaryAt(v).length)).id, o = S.owner[p]; R.setRel(0, o, 'war');
  const a20 = R.addArmy(o, p, {sam:20}), adOne = R.adAround(p, 0).sam, b0 = new Map(); R.mslPools({owner:0, k:'cm', to:p, from:p}, b0, null); const shOne = [...b0.values()].reduce((x, y) => x + y, 0);
  S.armies = S.armies.filter(a => a !== a20); const c1 = R.addArmy(o, p, {sam:10}), c2 = R.addArmy(o, p, {sam:10}), adTwo = R.adAround(p, 0).sam, b1 = new Map(); R.mslPools({owner:0, k:'cm', to:p, from:p}, b1, null); const shTwo = [...b1.values()].reduce((x, y) => x + y, 0);
  ck(adOne > 0 && shOne > 0 && near(adOne*2, adTwo) && near(shOne*2, shTwo), `air defence dealt: 20 SAMs in one army fire like 10 (drones ${adOne} vs ${adTwo} for 2 × 10; missile shots ${shOne} vs ${shTwo})`);
  S.armies = S.armies.filter(a => a !== c1 && a !== c2); }
// 4c. frontage counts a force over its limit at its limit (frontN): one army of 20 or 40 deals in a battle step what one army of 10 deals and
// takes size ÷ 10 of it; two armies of 10 deal more than one (they fill the front); the odds count it the same way
{ const p = G.P.find(P => !P.sea && !P.city && P.terrain === 'plains' && S.owner[P.id] > 0 && !R.stationaryAt(P.id).length).id, o = S.owner[p]; R.setRel(0, o, 'war');
  const step = (u, k = 1) => { S.armies = S.armies.filter(a => a.at !== p); const D = [0, 1, 2, 3].map(() => R.addArmy(o, p, {inf:10})), A = []; for (let i = 0; i < k; i++) A.push(R.addArmy(0, p, {inf:u}));
    const hD = D.reduce((x, a) => x + R.effHP(a), 0), hA = A.reduce((x, a) => x + R.effHP(a), 0); R.battleStep(false);
    const r = {dealt:hD - D.reduce((x, a) => x + R.effHP(a), 0), taken:hA - A.reduce((x, a) => x + R.effHP(a), 0)}; S.armies = S.armies.filter(a => a.at !== p); return r; };
  const mine = u => { const a = R.addArmy(0, G.P[p].nbs.find(v => !G.P[v].sea), {inf:u}), D = [R.addArmy(o, p, {inf:10})], m = R.oddsParts(a, p, D).mine; S.armies = S.armies.filter(x => x !== a && !D.includes(x)); return m; };
  ck(R.frontN({owner:0, u:{inf:20}}, false) === 10 && R.frontN({owner:0, u:{inf:8}}, false) === 8 && near(R.frontN({owner:0, u:{inf:12, frig:6}}, true), 5), 'frontN: 20 ground units → 10, 8 → 8, 12 troops + 6 ships at sea → 5');
  const s10 = step(10), s20 = step(20), s40 = step(40), s2 = step(10, 2);
  ck(s10.dealt > 0 && near(s20.dealt/s10.dealt, 1, 0.12) && near(s40.dealt/s10.dealt, 1, 0.12), `battle: one army of 20 / 40 deals what one of 10 deals (${s10.dealt.toFixed(3)}, ${s20.dealt.toFixed(3)}, ${s40.dealt.toFixed(3)})`);
  ck(s2.dealt > s20.dealt*1.3, `battle: two armies of 10 deal more than one of 20 (${s2.dealt.toFixed(3)} vs ${s20.dealt.toFixed(3)})`);
  ck(near(mine(20)/mine(10), 1, 0.01) && near(mine(40)/mine(10), 1, 0.01), `odds: an army of 20 / 40 counts like 10 (${mine(10).toFixed(2)}, ${mine(20).toFixed(2)}, ${mine(40).toFixed(2)})`); }
// 5. ground speeds: tank 5, artillery 2.5, rocket artillery 5, Mobile SAM 2.5 (IFV, infantry, special forces unchanged)
{ const sp = t => R.UNITS[t].spd; ck(sp('tank') === 5 && sp('art') === 2.5 && sp('mlrs') === 5 && sp('sam') === 2.5 && sp('ifv') === 7 && sp('inf') === 4, `speeds tank ${sp('tank')}, artillery ${sp('art')}, rocket artillery ${sp('mlrs')}, SAM ${sp('sam')}, IFV ${sp('ifv')}, infantry ${sp('inf')}`); }
// 6. new units join a force here only while it has room
{ const p = S.nations[0].capital; S.armies = S.armies.filter(a => a.at !== p); for (let i = 0; i < 23; i++) R.spawn(0, p, 'inf');
  const here = S.armies.filter(a => a.at === p && a.owner === 0 && !a.air); ck(here.length === 3 && here.every(a => R.count(a) <= 10), 'new units fill armies of 10: ' + here.map(R.count)); }
// 7. the Merge button packs: 27 ground units into 10, 10, 7
{ const p = S.nations[0].capital; S.armies = S.armies.filter(a => a.at !== p); const A = R.addArmy(0, p, {inf:9}); R.addArmy(0, p, {inf:6, tank:3}); R.addArmy(0, p, {art:2, ifv:2, inf:5});
  const L = R.mergePack(A); ck(L.length === 3 && L.map(R.count).join() === '10,10,7' && L.every(x => x.at === p), 'Merge button: 27 → ' + L.map(R.count));
  ck(L.every(x => x.u.inf > 0), 'Merge button: every army gets a mix');
  // at sea troops count with the ships (limit 5), and troops and ships pack apart: 10 troops and 3 frigates as convoys of 5, 5 and a fleet of 3
  const port = G.P.find(P => S.owner[P.id] === 0 && P.city && P.nbs.some(v => G.P[v].sea)), sea = port.nbs.find(v => G.P[v].sea); S.armies = S.armies.filter(a => a.at !== sea);
  const B = R.addArmy(0, sea, {inf:5}); R.addArmy(0, sea, {inf:3, tank:2}); R.addArmy(0, sea, {frig:3});
  const M = R.mergePack(B); ck(M.length === 3 && M.map(R.count).join() === '5,5,3' && M.every(x => !R.stackPenalty(x).over), 'Merge button at sea: 13 → ' + M.map(R.count));
  ck(M.filter(x => x.u.frig).length === 1 && M.find(x => x.u.frig).u.frig === 3 && R.count(M.find(x => x.u.frig)) === 3, 'Merge button at sea: no frigate in a troop convoy → ' + M.map(x => JSON.stringify(Object.fromEntries(Object.entries(x.u).filter(e => e[1])))));
  // under the limit too: 3 troops and 2 frigates stay apart
  S.armies = S.armies.filter(a => a.at !== sea); const C = R.addArmy(0, sea, {inf:3}); R.addArmy(0, sea, {frig:2});
  const N = R.mergePack(C); ck(N.length === 2 && N.filter(x => x.u.frig).length === 1 && !N.find(x => x.u.frig).u.inf, 'Merge button at sea, 5 units: troops and ships apart → ' + N.map(R.count)); }
// 8. crowding: 70 own ground units in a province: −30% on a leg into it (by road); leaving and retreats are not slowed
{ const p = S.nations[0].capital, nb = G.P[p].nbs.find(v => !G.P[v].sea && S.owner[v] === 0); S.armies = S.armies.filter(a => a.at !== p && a.at !== nb);
  const lk = G.P[p].lk.get(nb); if (lk && lk.rail) lk.dmg = 1;   // (a rail leg is never slowed: the line is damaged for this check)
  for (let i = 0; i < 7; i++) R.addArmy(0, nb, {inf:10}); const a = R.addArmy(0, p, {inf:5}), c = R.crowdOf(a, nb, p), back = R.crowdOf(R.addArmy(0, nb, {inf:2}), p, nb);
  ck(c.n === 70 && near(c.f, 0.7) && back.f === 1, `crowding into 70: ${JSON.stringify(c)}, leaving ${JSON.stringify(back)}`);
  a.retreating = true; ck(R.crowdOf(a, nb, p).f === 1, 'crowding: a retreat is never slowed'); if (lk) lk.dmg = 0; S.armies = S.armies.filter(x => x.at !== p && x.at !== nb); }
// 9. the old-save split (S.noBig): every force over its limit split once into equal forces within it, same place, same orders
{ api.newGame(4242, 0, [0]); S = R.S; S.started = true; const cap = S.nations[0].capital, nb = G.P[cap].nbs.find(v => !G.P[v].sea && S.owner[v] === 0);
  const port = G.P.find(P => S.owner[P.id] === 0 && P.city && P.coast && P.nbs.some(v => G.P[v].sea && G.P[v].nbs.some(w => G.P[w].sea))), sea = port.nbs.find(v => G.P[v].sea && G.P[v].nbs.some(w => G.P[w].sea)), sea2 = G.P[sea].nbs.find(v => G.P[v].sea);
  for (const p of [cap, sea, sea2]) S.armies = S.armies.filter(a => a.at !== p);
  const L = R.addArmy(0, cap, {inf:15, tank:5, art:2, ifv:1}); Object.assign(L, {path:[nb], dest:{p:nb, x:G.P[nb].x, y:G.P[nb].y}, wp:[{p:nb, x:G.P[nb].x, y:G.P[nb].y}], forced:true, delay:3, stance:'defend', still:S.hour - 5, hold:1, lastAt:cap, nm:'Big Army', fire:1, pos:[G.P[cap].x + 0.3, G.P[cap].y]});
  const CV = R.addArmy(0, sea, {inf:8, tank:3}); Object.assign(CV, {to:sea2, t:0.4, legFrom:[G.P[sea].x, G.P[sea].y]});
  const SL = R.addArmy(0, sea, {inf:7}); SL.sail = {f:[G.P[sea].x, G.P[sea].y], to:[G.P[sea].x + 0.5, G.P[sea].y + 0.2], t:0.3, h:4};
  const FB = R.addArmy(0, sea, {frig:6, crui:2}); FB.blk = {t:S.hour}; const FR = R.addArmy(0, sea2, {frig:7}); FR.raid = {r:1, z:sea2, t:S.hour};
  const WB = R.addArmy(0, cap, {jet:7}); WB.air = {base:cap, cd:3, wear:0.2, pend:{jet:2}};
  const WF = R.addArmy(0, cap, {jet:8}); WF.air = {base:cap, cd:0}; WF.fly = {tgt:nb, kind:'patrol', ph:'out', t:0, hrs:0};
  const PD = R.addArmy(0, cap, {para:15}); PD.nm = 'Para Drop'; PD.fly = {kind:'drop', from:cap, tgt:nb, t:0, dt:0.25};
  const js = JSON.parse(api.saveJSON()); delete js.noBig; const msgs = []; R.IM.on('log', (o, t, k) => msgs.push([t, k])); R.IM.on('toast', (o, t) => msgs.push(['TOAST ' + t]));
  api.restore(js); S = R.S; const A = S.armies.filter(a => a.owner === 0 && R.count(a));
  const Ls = A.filter(a => !a.air && a.at === cap && a.path.length && a.path[0] === nb);
  ck(Ls.length === 3 && Ls.every(a => R.count(a) <= 10) && Ls.reduce((s0, a) => s0 + R.count(a), 0) === 23, 'old save: 23 ground units → 3 armies ' + Ls.map(R.count));
  ck(Ls.every(a => a.forced && a.delay === 3 && a.stance === 'defend' && a.dest && a.dest.p === nb && a.wp && a.wp.length === 1 && a.hold === 1 && a.lastAt === cap && a.fire === 1 && a.still === Ls[0].still), 'old save: every land share keeps its orders and states ' + JSON.stringify(Ls.map(a => [a.forced, a.delay, a.stance, a.dest, a.wp, a.hold, a.lastAt, a.fire])));
  ck(Ls[0].nm === 'Big Army' && Ls.slice(1).map(a => a.nm).join() === 'Big Army (2),Big Army (3)', 'old save: names ' + Ls.map(a => a.nm));
  const CVs = A.filter(a => !a.air && a.to === sea2 && a.at === sea); ck(CVs.length === 3 && CVs.every(a => R.stackSizes(a).sea <= 5 && near(a.t, 0.4) && a.legFrom), 'old save: a convoy of 11 mid-leg → 3 convoys within 5, on the same leg ' + CVs.map(R.count));
  const SLs = A.filter(a => !a.air && a.at === sea && a.sail); ck(SLs.length === 2 && SLs.every(a => a.sail.t === 0.3 && a.sail.h === 4) && SLs[0].sail !== SLs[1].sail, 'old save: a sailing convoy of 7 → 2, each with its own copy of the walk ' + SLs.map(R.count));
  const FBs = A.filter(a => a.blk); ck(FBs.length === 2 && FBs.every(a => R.count(a) <= 5) && FBs[0].blk !== FBs[1].blk, 'old save: a blockading fleet of 8 → 2 fleets, both blockading ' + FBs.map(R.count));
  const FRs = A.filter(a => a.raid); ck(FRs.length === 2 && FRs.every(a => a.raid.z === sea2), 'old save: a raiding fleet of 7 → 2 fleets, both raiding');
  const WBs = A.filter(a => a.air && !a.fly && a.at === cap); const pend = WBs.reduce((s0, a) => s0 + ((a.air.pend || {}).jet || 0), 0);
  ck(WBs.length === 2 && WBs.every(a => R.stackSizes(a).air <= 5) && WBs.reduce((s0, a) => s0 + R.count(a), 0) === 7 && pend === 2 && WBs.filter(a => a.air.pend).length === 1 && WBs.every(a => a.air.cd === 3 && near(a.air.wear, 0.2)), 'old save: a wing of 7 at base → 2 wings, pend on one only ' + JSON.stringify(WBs.map(a => [R.count(a), a.air])));
  { const P0 = S.armies.find(a => a.nm === 'Para Drop'); ck(P0 && P0.fly && P0.spl && R.count(P0) === 15, 'old save: 15 paratroopers in the air are marked, not split in the air ' + JSON.stringify(P0 && [P0.fly, P0.spl, R.count(P0)])); }
  const WFs = A.filter(a => a.air && a.fly); ck(WFs.length === 1 && R.count(WFs[0]) === 8 && WFs[0].air.spl, 'old save: a wing of 8 in flight is marked, not split in the air');
  ck(msgs.filter(m => /were split into smaller armies/.test(m[0])).length === 1 && msgs.every(m => !/^TOAST/.test(m[0])) && msgs.filter(m => /were split/.test(m[0])).every(m => !m[1]), 'old save: one log message, no toast ' + JSON.stringify(msgs.slice(0, 4)));
  // the wing in flight splits when it lands
  const W0 = WFs[0]; for (let h = 0; h < 120 && W0.fly; h++) R.tick();
  ck(!W0.fly && R.stackSizes(W0).air <= 5 && !W0.air.spl && S.armies.some(a => a !== W0 && a.air && a.nm && /\(2\)$/.test(a.nm) && R.count(a) && a.air.base === W0.air.base), `old save: the wing of 8 split on landing (${R.count(W0)} left in it)`);
  // paratroopers in the air: marked, split when they land
  { const P0 = S.armies.find(a => a.nm === 'Para Drop'); for (let h = 0; h < 12 && P0.fly; h++) R.tick(); const Ps = S.armies.filter(a => a.nm && /^Para Drop/.test(a.nm) && R.count(a));
    ck(!P0.fly && !P0.spl && Ps.length === 2 && Ps.every(a => R.count(a) <= 10 && a.at === nb) && Ps.reduce((x, a) => x + R.count(a), 0) === 15, 'old save: the 15 paratroopers split when they land ' + Ps.map(a => [a.nm, R.count(a), a.at])); }
  // a second load splits nothing more
  const n1 = S.armies.length; api.restore(JSON.parse(api.saveJSON())); S = R.S; ck(S.armies.length === n1, 'old save: the split happens once (S.noBig)'); }
// 10. the computer: convoys of 5 on boarding, never over a limit after its turn; ground units never join a force with ships
{ api.newGame(777, 0, []); S = R.S; S.started = true; const n0 = G.P.map(P => S.owner[P.id]).find(o => o >= 0 && G.P.some(P => S.owner[P.id] === o && P.city && P.coast && P.nbs.some(v => G.P[v].sea)));
  const port = G.P.find(P => S.owner[P.id] === n0 && P.city && P.coast && P.nbs.some(v => G.P[v].sea)), sea = port.nbs.find(v => G.P[v].sea);
  S.armies = S.armies.filter(a => a.at !== port.id && a.at !== sea);
  const a = R.addArmy(n0, port.id, {inf:9, tank:4}); a.path = [sea]; const e = R.embStep(a, 1); const L = S.armies.filter(x => x.owner === n0 && x.cvy === a.id);
  ck(!R.isSeat(n0) && L.length === 3 && L.every(x => R.stackSizes(x, true).sea <= 5 && x.path[0] === sea) && L.filter(x => x !== a).every(x => x.emb != null), 'computer boarding: 13 → 3 convoys within 5, all boarding ' + L.map(R.count));
  // the convoys sail, land and join again (a.cvy)
  S.armies = S.armies.filter(x => !L.includes(x)); R.removeEmpty();
  const p = S.nations[n0].capital, B = R.addArmy(n0, p, {inf:84, tank:30, art:14}); S.hour = 4*24 - n0; R.aiTurn(n0); R.removeEmpty();
  const mine = S.armies.filter(x => x.owner === n0 && R.count(x)), big = Math.max(...mine.map(x => Math.max(R.stackSizes(x).land, R.stackSizes(x).sea)));
  ck(big <= 10 && mine.filter(x => !x.air && x.at === p).length + mine.filter(x => !x.air && x.path.length && x.at === p).length >= 13, `computer: its biggest force after its turn ${big}`);
  S.armies = S.armies.filter(x => x.at !== port.id); R.addArmy(n0, port.id, {frig:3}); R.addArmy(n0, port.id, {inf:3}); S.hour += 24; R.aiTurn(n0); R.removeEmpty();
  ck(!S.armies.some(x => x.owner === n0 && x.at === port.id && R.count(x) && x.u.frig > 0 && x.u.inf > 0), 'computer packing: ground units never join a force holding ships'); }
// 11. convoys join again after landing (the player's "Sail as convoys of 5")
{ api.newGame(4242, 0, [0]); S = R.S; S.started = true; const port = G.P.find(P => S.owner[P.id] === 0 && P.city && P.coast && P.nbs.some(v => G.P[v].sea)), sea = port.nbs.find(v => G.P[v].sea);
  const other = G.P.find(P => P.id !== port.id && S.owner[P.id] === 0 && P.city && P.coast && P.nbs.includes(sea));
  if (other){ S.armies = S.armies.filter(a => ![port.id, sea, other.id].includes(a.at)); const a = R.addArmy(0, port.id, {inf:9}); api.orderMove(a, other.id); const L = R.convoySplit(a);
    ck(L.length === 1 && R.count(a) + R.count(L[0]) === 9 && a.path.join() === L[0].path.join(), 'Sail as convoys of 5: 9 → 5 + 4 on one route');
    for (let h = 0; h < 200 && S.armies.some(x => x.cvy != null && x.owner === 0); h++) R.tick();
    const here = S.armies.filter(x => x.owner === 0 && x.at === other.id && R.count(x) && !x.air); ck(here.length === 1 && R.count(here[0]) === 9 && here[0].cvy == null, 'convoys of 5 + 4 joined again after landing: ' + here.map(R.count)); }
  else ck(true, 'no second port on the same sea (skipped)'); }
// 11b. a computer convoy of 3 shares sails together from its port (no wait there, tags kept) and lands together on an enemy coast, where its
// shares join again into armies of up to 10 (the old wait in the port of departure held all but the first share 6 hours and dropped the tags)
{ api.newGame(777, 0, []); S = R.S; S.started = true; let pick = null;
  for (const P of G.P){ const n0 = S.owner[P.id]; if (pick || n0 < 0 || !P.city || !P.coast) continue; for (const z of P.nbs){ if (pick || !G.P[z].sea) continue;
    const T = G.P.find(Q => Q.id !== P.id && Q.city && Q.coast && S.owner[Q.id] >= 0 && S.owner[Q.id] !== n0 && Q.nbs.includes(z)); if (T) pick = [n0, P.id, z, T.id]; } }
  const [n0, port, z, tgt] = pick; R.setRel(n0, S.owner[tgt], 'war'); S.armies = S.armies.filter(a => ![port, z, tgt].includes(a.at));
  const a = R.addArmy(n0, port, {inf:9, tank:4}); a.path = [z, tgt]; a.forced = true; R.embStep(a, 1); const L = S.armies.filter(x => x.owner === n0 && x.cvy === a.id);
  const dep = new Map(), land = new Map(), tagAt = new Map(); let joined = null;
  for (let h = 0; h < 400 && !joined; h++){ R.tick(); for (const x of L){ if (!dep.has(x) && x.to === z) dep.set(x, S.hour); if (!land.has(x) && x.at === tgt && x.to === null) land.set(x, S.hour); if (!tagAt.has(x) && x.cvy == null) tagAt.set(x, S.hour); }
    if (L.every(x => land.has(x) || !R.count(x)) && !S.armies.some(x => x.cvy === a.id && R.count(x))) joined = S.armies.filter(x => x.owner === n0 && x.at === tgt && R.count(x) && L.includes(x)); }
  const D = [...dep.values()], A = [...land.values()];
  ck(!R.isSeat(n0) && L.length === 3 && D.length === 3 && Math.max(...D) - Math.min(...D) <= 1, 'computer convoy of 3: all sail from the port within an hour ' + D);
  ck([...tagAt.entries()].every(([x, h]) => land.has(x) && h >= land.get(x)), 'computer convoy of 3: every share keeps its convoy tag until it has landed');
  ck(A.length === 3 && Math.max(...A) - Math.min(...A) <= 1 && joined && joined.length <= 2 && joined.every(x => R.stackSizes(x).land <= 10), 'computer convoy of 3 on an enemy coast: lands together and joins again into ' + (joined || []).map(R.count)); }
// 12. the duel on 3 seeds: the split side wins every required case (12 land, one of them informational; 2 fleet, convoy, air)
if (!process.argv.includes('--no-duel')) for (const seed of [4242, 1, 7]){ const out = cp.execFileSync(process.execPath, [path.join(ROOT, 'tools/stack-duel.js'), '--json', '--seed', String(seed)], {encoding:'utf8', maxBuffer:1 << 24}), cases = JSON.parse(out);
  ck(cases.length === 16, `duel seed ${seed}: 16 cases`); for (const c of cases) ck(c.ok, `duel seed ${seed}: ${c.label} (${c.place}): ${c.winner}${c.note ? ' — ' + c.note : ''}`); }
console.log(bad ? `FAILED ${bad} of ${n}` : `OK ${n} checks`); process.exit(bad ? 1 : 0);
