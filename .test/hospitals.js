// The Hospital and the Field Hospital (owner 11 Dec 2026, docs/HOSPITALS-1211.md): plain Node, the rules files only, no browser.
//  - healing per level: ground forces in an own city heal 25% of their health a day, x1.28 ... x2.40 with Hospital I-V (60% at level V: 6 health a
//    day on 10-health Motorized Infantry); in the countryside 10%, x1.7 / x2.4 / x3.1 with Field Hospital I-III (31% at III, under Hospital I's 32%);
//    measured on a wounded force over one game hour; ships and a knocked-out hospital get nothing from it;
//  - the growth boost: a city with morale over 70 grows 1% a day, +0.12 points a Hospital level (1.6% at level V), up to the same cap;
//  - the Field Hospital's site: countryside only, at war, within 3 provinces of an enemy's land; a city refused;
//  - prices: a level's price from HOSP_LV / FHOSP_LV, rising each level.
//   node .test/hospitals.js        exit 1 on a failed check
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
globalThis.window = globalThis; require(path.join(ROOT, 'world.js')); require(path.join(ROOT, 'nations.js')); require(path.join(ROOT, 'lines.js'));
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), F = [...html.matchAll(/<script\s[^>]*\bsrc\s*=\s*"(rules\/[^"]+\.js)"/g)].map(m => m[1]);
const R = new Function("'use strict';\n" + F.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n') + '\nreturn {IM, ev:s => eval(s), get S(){ return S; }, get G(){ return G; }};')();
const api = R.IM.api, X = s => R.ev(s), fails = [], ok = (c, m) => { if (!c) fails.push(m); };
api.useScenario('world64'); api.newGame(2468, 0, []); const S = R.S, G = R.G; S.started = true;
const id = nm => S.nations.findIndex(N => N.name === nm), DE = id('Germany'), PL = id('Poland');
const city = G.P.find(P => P.cityName === 'Hamburg' && S.owner[P.id] === DE).id;
const rural = G.P.find(P => !P.city && !P.sea && S.owner[P.id] === DE && P.nbs.some(v => S.owner[v] === PL)).id;   // a German countryside province on the Polish border
let far = null;   // (a German countryside province more than 3 steps from Poland: found once at war)
// one game hour of healing of a fresh force of 4 infantry, each missing half its health: the share of full health a day it heals
const rate = (p, t = 'inf') => { const a = X('addArmy')(DE, p, {[t]:4}); a.m = 80; const hp = X('UNITS')[t].hp; a.w[t] = 4*hp*0.5;
  const w0 = a.w[t]; X('armyUpkeep')(new Set()); const d = (w0 - a.w[t])*24/(4*hp); a.u[t] = 0; X('removeEmpty')(); return +d.toFixed(4); };
// the Hospital, levels 0-5, in Hamburg
const hospWant = [0.25, 0.32, 0.39, 0.46, 0.53, 0.60];
for (let l = 0; l <= 5; l++){ S.bld[city].hosp = l; const r = rate(city); ok(Math.abs(r - hospWant[l]) < 0.002, `Hospital ${l}: ground units heal ${r} a day, want ${hospWant[l]}`); }
S.bld[city].hosp = 5; ok(Math.abs(rate(city)*X('UNITS').inf.hp - 6) < 0.02, 'Hospital V: Motorized Infantry does not heal 6 health a day');
// a knocked-out Hospital does nothing; ships are not helped
{ const y = S.bld[city].yard; S.bld[city].yard = 0; const r = rate(city, 'frig'); ok(Math.abs(r - 0.25) < 0.002, `ships in a Hospital V city heal ${r} a day, want 0.25 (not helped)`); S.bld[city].yard = y; }
S.bdis = S.bdis || {}; S.bdis[city] = {hosp:S.hour + 24}; ok(Math.abs(rate(city) - 0.25) < 0.002, 'a knocked-out Hospital still heals faster'); delete S.bdis[city];
// the Field Hospital, levels 0-3, in the border province (supplied: own land)
const fhWant = [0.10, 0.17, 0.24, 0.31];
for (let l = 0; l <= 3; l++){ S.bld[rural].fhosp = l; const r = rate(rural); ok(Math.abs(r - fhWant[l]) < 0.002, `Field Hospital ${l}: ground units heal ${r} a day, want ${fhWant[l]}`); }
ok(fhWant[3] < hospWant[1], 'Field Hospital III heals as fast as a Hospital I or faster');
S.bld[rural].fhosp = 0;
// the growth boost: a day change in Hamburg (morale over 70, under its cap) with Hospital 0 and V
const grow = l => { S.bld[city].hosp = l; S.mor = S.mor || G.P.map(() => null); S.mor[city] = 90; const P = G.P[city]; S.pop = S.pop || G.P.map(q => q.pop0); S.pop[city] = P.pop0*1.001;
  const before = S.pop[city]; X('daily')(); return S.pop[city]/before; };
const g0 = grow(0), g5 = grow(5), g3 = grow(3);
ok(Math.abs(g0 - 1.01) < 1e-6, `no Hospital: the city grows ${g0}, want 1.01`);
ok(Math.abs(g3 - 1.0136) < 1e-6, `Hospital III: the city grows ${g3}, want 1.0136`);
ok(Math.abs(g5 - 1.016) < 1e-6, `Hospital V: the city grows ${g5}, want 1.016`);
{ const cap = X('cityPopCap')(city); S.bld[city].hosp = 5; S.mor[city] = 90; S.pop[city] = cap*0.999; X('daily')(); ok(S.pop[city] <= cap + 1e-9, 'Hospital V: the city grew past its cap'); }
// the Field Hospital's site
const why = (p) => X('fhospSiteWhy')(DE, p);
ok(/war with nobody/.test(why(rural)), 'at peace a Field Hospital may be started: ' + why(rural));
ok(!X('canBuildHere')(city, 'fhosp') && /Countryside only/.test(why(city)), 'a Field Hospital may go up in a city');
ok(X('canBuildHere')(city, 'hosp') && !X('canBuildHere')(rural, 'hosp'), 'the Hospital: cities only');
api.declareWar(DE, PL); far = G.P.find(P => !P.city && !P.sea && S.owner[P.id] === DE && X('frontDist')(DE, P.id, 9) > 3);
ok(far, 'no German countryside province more than 3 steps from Poland');
ok(why(rural) === '', 'at war, the border province is refused: ' + why(rural));
if (far) ok(/Near the front only/.test(why(far.id)), 'at war, a province far from the front is allowed: ' + why(far.id));
// prices: each level costs more than the one before
const bc = X('buildCost');
for (const [k, M] of [['hosp', 5], ['fhosp', 3]]) for (let l = 2; l <= M; l++) ok(bc(DE, k, l, city).cash > bc(DE, k, l - 1, city).cash, `${k} level ${l} is not dearer than level ${l - 1}`);
// building one: the player's order goes through build(), the price is paid and the level comes
{ const N = S.nations[DE]; N.cash = 1e4; for (const k of ['metal', 'iron', 'elec']) N[k] = 1e6; S.bld[rural].fhosp = 0; S.cons[rural] = null;
  const c0 = N.cash; ok(api.build(DE, rural, 'fhosp') && S.cons[rural] && S.cons[rural].k === 'fhosp', 'the Field Hospital order was refused at the front');
  ok(c0 - N.cash === bc(DE, 'fhosp', 1, rural).cash, 'the Field Hospital was not paid its price');
  if (far){ S.cons[far.id] = null; ok(!api.build(DE, far.id, 'fhosp'), 'a Field Hospital far from the front was built'); } }
console.log(JSON.stringify({city:G.P[city].cityName, rural:G.P[rural].name, far:far ? far.name : null, hosp:hospWant, fh:fhWant, grow:[g0, g3, g5].map(v => +v.toFixed(5))}));
console.log(fails.length ? 'FAIL\n' + fails.join('\n') : 'OK'); process.exit(fails.length ? 1 : 0);
