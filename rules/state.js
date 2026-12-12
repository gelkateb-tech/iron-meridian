// Iron Meridian rules: state. No DOM, canvas, window, storage, audio or camera in this file (node tools/split-lint.js checks it).
'use strict';
const WORLD_POWERS = [
  {name:'United States',  country:'United States of America', color:'#3f7fe0'},
  {name:'Canada',         country:'Canada',        color:'#c8323c'},
  {name:'Brazil',         country:'Brazil',        color:'#3fae5a'},
  {name:'United Kingdom', country:'United Kingdom',color:'#9370e6'},
  {name:'France',         country:'France',        color:'#36bcc4'},
  {name:'Germany',        country:'Germany',       color:'#5672a6'},
  {name:'Russia',         country:'Russia',        color:'#a3283f'},
  {name:'Turkey',         country:'Turkey',        color:'#b45aa8'},
  {name:'Iran',           country:'Iran',          color:'#7cc04a'},
  {name:'Egypt',          country:'Egypt',         color:'#c2a070'},
  {name:'South Africa',   country:'South Africa',  color:'#2ea48d'},
  {name:'India',          country:'India',         color:'#ff8a3d'},
  {name:'China',          country:'China',         color:'#e8cf47'},
  {name:'Japan',          country:'Japan',         color:'#b65acc'},
  {name:'Australia',      country:'Australia',     color:'#1fa3a3'},
];
// display colours replaced since older saves (olive Germany read as farmland, brown Russia as steppe, white Japan as snow; rose Poland matched the new
// crimson Russia): old -> new, applied on load. Colour is display only.
const OLD_COLORS = {'#8a9a3e':'#5672a6', '#7a5536':'#a3283f', '#eeeeea':'#b65acc', '#d8566e':'#d6c83c'};
// scenarios: which powers play and which part of the world counts for victory
const PW = n => WORLD_POWERS.find(p => p.name === n);
const SCENARIOS = {
  world:{name:'World War', desc:'Fifteen powers across the whole globe.', powers:WORLD_POWERS, caps:5, box:null, extra:90},
  europe:{name:'European Theatre', desc:'Eight powers fight for Europe and its rim.', caps:4, extra:45, box:L => (L.lon >= -25 && L.lon <= 60 && L.lat >= 33 && L.lat <= 72),
    powers:[PW('United Kingdom'), PW('France'), PW('Germany'), {name:'Italy', country:'Italy', color:'#3fae5a'}, {name:'Spain', country:'Spain', color:'#d9a03a'}, {name:'Poland', country:'Poland', color:'#d6c83c'}, PW('Turkey'), PW('Russia')]},
  pacific:{name:'Pacific Rim', desc:'Eight powers contest the Pacific and East Asia.', caps:4, extra:45, box:L => ((L.lon >= 70 || L.lon <= -95) && L.lat >= -48 && L.lat <= 66),
    powers:[PW('United States'), PW('China'), PW('Japan'), PW('Australia'), PW('India'), PW('Russia'), {name:'Indonesia', country:'Indonesia', color:'#c8323c'}, {name:'Mexico', country:'Mexico', color:'#3fae5a'}]},
};
// The nations world (key world64, docs/NATIONS-PLAN.md): its playable nations come from nations.js (NATIONS: the regions rolled out so far), each
// with a tier, a region, a capital and its list of cities; everything else on the map is independent land. It runs on the tier rules (start kit,
// catch-up, border guards, grace by tier gap, victory numbers by the number of nations). The classic 15-power world above stays as it was.
const HAS_NATIONS = !!NATIONS && Array.isArray(NATIONS.nations) && NATIONS.nations.length > 1;
if (HAS_NATIONS) SCENARIOS.world64 = {name:'World War III', desc:'The nations of the world, close to equal at the start.', powers:NATIONS.nations, caps:winCapsFor(NATIONS.nations.length), box:null, extra:90, tiers:true};
let POWERS = WORLD_POWERS, SCN = 'world';
function useScenario(k){ SCN = SCENARIOS[k] ? k : 'world'; POWERS = SCENARIOS[SCN].powers; WIN_CAPS = SCENARIOS[SCN].caps; scnLandCache = null; scnInCache = null; }
const tiered = () => !!SCENARIOS[SCN].tiers;
// the cities of the nations world: the lists of nations.js, plus the cities world.js gives every country that is not (yet) a playable nation
// mains: each city's main resource as nations.js sets it for the playable nations (one letter per city of cities, '.' for a city left to the map
// method of cityMains, rules/map.js: independent land), so a save keeps the resources it was made with; a save made before has none (the map method)
function nationsWorld(){ const play = new Set(NATIONS.nations.map(n => n.country)), cities = [], names = {}, mk = new Map();   // (on the map in use: G.D, its province rows)
  for (let id = 0; id < G.D.length; id++){ const d = G.D[id]; if (d[1] >= 0 && (d[2] & 1) && !play.has(WORLD.countries[d[1]])) cities.push(id); }
  for (const n of NATIONS.nations){ n.cities.forEach((c, i) => { cities.push(c); if (n.mains) mk.set(c, n.mains[i]); }); if (n.names) for (const id in n.names) names[id] = n.names[id]; }
  cities.sort((a, b) => a - b); const w = {v:NATIONS.v, cities, names}; if (mk.size) w.mains = cities.map(c => mk.get(c) || '.').join(''); return w; }
// a power's strength index, from the map alone (the money its land earns at the opening, before any catch-up): used to face border guards
// toward the strongest neighbour, to make friends of the neighbours of a giant and for the difficulty shown on the start screen
function powerStrength(P0){ const ci = powerCountry(P0), cs = new Set(P0.cities || []); let v = 0; if (ci < 0) return 0;
  for (const id of G.countries[ci].provs){ const P = G.P[id], city = P0.cities ? cs.has(id) : G.base.city[id]; v += (city ? 8.5 : 1.8*G.PF) + 0.68*Math.pow(Math.max(0, P.pop0), 0.75); } return v; }
// the powers of list L that touch power i by land on its home landmass (the one of its capital; overseas parts are left out)
function powerNeighbours(L, i){ const ci = powerCountry(L[i]); if (ci < 0) return []; const ids = new Set(G.countries[ci].provs), byC = new Map(L.map((p, k) => [powerCountry(p), k]));
  const c0 = L[i].capital ?? G.countries[ci].provs.find(id => G.base.cap[id]) ?? G.countries[ci].provs.find(id => G.base.city[id]) ?? G.countries[ci].provs[0], seen = new Set([c0]), q = [c0], out = new Set();
  for (let h = 0; h < q.length; h++) for (const v of G.P[q[h]].nbs){ const Q = G.P[v]; if (Q.sea) continue; if (ids.has(v)){ if (!seen.has(v)){ seen.add(v); q.push(v); } } else if (byC.has(Q.country) && byC.get(Q.country) !== i) out.add(byC.get(Q.country)); }
  return [...out]; }
// how hard a nation of the nations world is to play: its tier and its strongest land neighbour against its own strength
function powerDifficulty(L, i){ const s0 = powerStrength(L[i]), r = Math.max(0, ...powerNeighbours(L, i).map(k => powerStrength(L[k])/Math.max(1, s0))), t = L[i].tier;
  return r > 3 ? 'Very hard' : r > 2 ? 'Hard' : (t === 'S' || t === 'A') && r <= 1.5 ? 'Easy' : 'Normal'; }
let scnLandCache = null, scnInCache = null;
function inScn(p){ if (!scnInCache || scnInCache.S !== SCN){ const box = SCENARIOS[SCN].box; scnInCache = {S:SCN, a:G.P.map(P => !P.sea && (!box || box({lat:P.lat, lon:((((P.cc % W) + 0.5)/W*360 + WORLD.lon0) + 540) % 360 - 180})))}; } return scnInCache.a[p]; }
// QM: a pass that changes no owner and no relation, and asks for many nations' land, score or wars (checkEnd every hour; the market's n x n opinions
// once a day), counts each of them once for every nation instead of once per question (quietly: the same numbers, the same game)
let QM = null;
function quietly(fn){ const prev = QM; QM = {land:null, score:null, foes:[]}; try { return fn(); } finally { QM = prev; } }
const landHeld = n => { if (QM){ if (!QM.land){ const c = new Array(S.nations.length).fill(0); for (let p = 0; p < S.owner.length; p++){ const o = S.owner[p]; if (o >= 0 && inScn(p)) c[o]++; } QM.land = c; } return QM.land[n] || 0; }
  let c = 0; for (let p = 0; p < S.owner.length; p++) if (S.owner[p] === n && inScn(p)) c++; return c; };
function scnLand(){ if (scnLandCache) return scnLandCache; const box = SCENARIOS[SCN].box; if (!box) return (scnLandCache = G.landCount);
  return (scnLandCache = G.P.filter(P => !P.sea && box({lat:P.lat, lon:((((P.cc % W) + 0.5)/W*360 + WORLD.lon0) + 540) % 360 - 180})).length); }
/* ---------------- State ---------------- */
let G = null, S = null;
const powerCountry = p => WORLD.countries.indexOf(p.country);
function resetCaches(){ if (S){ S.bt = {}; } SUP = null; supHour = -1; BLOCK = new Set(); visCache = null; borderCache = null; trLastH = -1; NEUP = null; SEAA = new Map(); IM.emit('reset'); }
// seed: the dice; pick: the power that takes nation 0; humans: the nations people play (the seats, none unless given); the AI plays the rest
function newGame(seed, pick, humans = []){ tickFinish();   // (an hour the page was running over frames is finished in the old game first)
  const T = tiered(); useMap(T ? MAP_NEW : 0);   // the nations world: the map with the province split (when nations.js has one); any other world: world.js
  const W64 = T ? nationsWorld() : null, mode = T && TIER_MODES[newGame.mode] ? newGame.mode : 'normal';
  useWorld(T ? {cities:W64.cities, caps:POWERS.map(p => p.capital), names:W64.names, mains:W64.mains} : null);
  resetCaches();
  const order = [pick, ...POWERS.map((_, i) => i).filter(i => i !== pick)];
  const owner = G.P.map(p => p.sea ? SEA : NEUTRAL);
  const nations = order.map((pi, k) => {
    const P0 = POWERS[pi], ci = powerCountry(P0), provs = ci >= 0 ? G.countries[ci].provs : [];
    for (const id of provs) owner[id] = k;
    const capital = (T ? P0.capital : null) ?? provs.find(id => G.P[id].capFlag) ?? provs.find(id => G.P[id].city) ?? provs[0];
    G.P[capital].city = true;
    const N = {id:k, power:pi, name:P0.name, color:P0.color, ai:!humans.includes(k), cash:220, oil:40*RES_K, metal:60*RES_K, iron:70*RES_K, elec:30*RES_K, rare:40*RES_K, mp:80, short:{}, alive:true, capital, tech:{}, research:null, research2:null, mk:{}, eng:null, doc:null};   // no national doctrines
    if (T){ N.tier = P0.tier || 'B'; N.region = P0.region || ''; }
    return N;
  });
  S = {v:4, scn:SCN, len:DAY_LIMIT, seed, hour:0, speed:0, owner, bld:G.P.map(() => newBld()), cons:G.P.map(() => null), queue:G.P.map(() => []),
       armies:[], cap:G.P.map(() => null), occ:G.P.map(() => null), home:owner.slice(), rel:{}, mem:{}, decl:[], offers:[], mor:G.P.map(P => P.sea ? 0 : MOR.start), cas:{}, anx:{}, spies:[], log:[], nid:1, rs:(seed ^ 0x9e3779b9) | 0, over:null, battles:[], q:0, nations, links:{}};
  S.mob = 1;   // made under the mobilization rule (see mobMigrate)
  S.ab = 1;   // made under the Army Base rule for infantry (see abMigrate)
  S.eco = 1;   // made under the city-resource economy (see ecoMigrate)
  S.rsv = 2;   // made under the research tree by unit (see researchMigrate)
  S.rk = RES_K;   // goods counted at the resource scale RES_K (see resKMigrate)
  S.bk = 1;   // made under the Bunker rule (levels 1-5; see bunkerMigrate)
  S.mv = 1;   // made under the morale rule (owner points 8-11; see moraleMigrate)
  S.noAt = 1;   // made after Anti-Tank Infantry was removed (BUILD-REQS; see atMigrate)
  S.noBig = 1;   // made under army efficiency (owner 2026-12-03): no force is split on load (see noBigMigrate)
  S.noInt = 1;   // made after the Interceptor was removed (anti-air job 2; see intMigrate)
  S.yl = 1;   // made under the Naval Yard levels of BUILD-REQS round 2 (see yardMigrate)
  if (NAVAL_CITIES) S.nc = 1;   // made under the naval-cities rule (see restore: a save without it keeps routes given before the rule)
  if (T){ S.w64 = W64; S.mode = mode; if (G.map) S.map = G.map; }   // (S.map: the map the save needs; absent for world.js)   // the nations world: its cities travel with the save, so a save keeps its own world when nations.js grows
  if (T) S.mc = 1;   // made under the mercenary rule (MERCENARIES question 10: new nations-world games only; the classic world and every older save have no Mercenary Outpost)
  linksSync();
  if (T) tierStart(mode);
  else for (const n of S.nations){
    const np = S.owner.filter(o => o === n.id).length;
    n.cap0 = n.capital; n.small = np <= (GS > 1 ? 40 : 10);
    n.boost = 1; n.boost = Math.max(1, Math.min(2.5, 220/Math.max(1, atPeaceMor(() => income(n.id).gross.cash))));   // (read at the peacetime morale: rules/economy.js morPeace)
    for (const p of startRecs(n.id)) S.bld[p].rec = 1;   // (no Army Base anywhere at the start: every nation builds its own, level I in 30 minutes; owner, START-RULES and 2026-11-25); the capital and the two biggest other cities start with a Recruiting Office (manpower and training speed)
    addArmy(n.id, n.capital, {inf:4, tank:1});
    for (const P of G.P) if (S.owner[P.id] === n.id && P.city && P.id !== n.capital) addArmy(n.id, P.id, {inf:2});
    // compact powers (Germany, Japan, Britain...) start with a denser home army (their border guards had level I forts until the start-forts rule)
    // medium powers (41 to 55 provinces: France, Turkey, Iran) sit between the two: a stronger capital garrison and two weeks before an AI
    // power may attack them (graceFor), so the compact, dug-in powers next door do not pick them off in the second week
    n.mid = !n.small && GS > 1 && np <= 55; if (n.mid) addArmy(n.id, n.capital, {inf:3, art:1});
    S.bld[n.capital].fort = START_FORT;   // only the capital starts with Fortifications (every power)
    startAir(n.id);   // and an Airbase with one fighter wing
    if (n.small){ addArmy(n.id, n.capital, {inf:3, tank:1, art:1});
      for (const P of G.P) if (S.owner[P.id] === n.id && P.id !== n.capital && !P.city && P.nbs.some(m => S.owner[m] !== n.id && !G.P[m].sea)) addArmy(n.id, P.id, {inf:2}); }
  }
  for (const n of S.nations){ n.score0 = score(n.id); n.prov0 = S.owner.filter(o => o === n.id).length; n.prov0In = landHeld(n.id); }
  S.own0 = S.owner.slice();
  for (const me of seats()) desk(me).sunOff = sunOffFor(me);   // display only: the seat's opening view over its capital is in daylight
  for (const P of G.P) if (S.owner[P.id] === NEUTRAL){ if (P.city) addArmy(NEUTRAL, P.id, {inf:5 + Math.floor(rng()*4)}); else if (GS === 1 || rng() < 0.4) addArmy(NEUTRAL, P.id, {inf:2 + Math.floor(rng()*2)}); }
  INCC.v = -1; trS(); atPeaceMor(tradeGen); INCC.v = -1;   // (the opening trade routes are laid out by the economies at their settled morale, as the catch-up below)
  if (T){ atPeaceMor(() => tierCatchUp(mode)); INCC.v = -1; }   // (the catch-up is set at the morale every province settles at in peace, not at the starting 70: rules/economy.js morPeace)
  bookOpen();   // the Market's first offers, on both sides where stocks allow (rules/economy.js)
  tellAll(me => `${S.nations[me].name} mobilizes. ${cap1(NUMW[S.nations.length - 1] || String(S.nations.length - 1))} rival powers are moving too.`, '');
  IM.emit('newGame');
}
// ---- the nations world: the start by tier (docs/NATIONS-PLAN.md 3.2 to 3.5; the numbers are tierKit's, rules/data.js)
// Every nation: its tier's stocks, Fortifications I, an Airbase I with one fighter (startAir) and a Recruiting Office in the capital (no Army Base: level I is cheap and takes 30 minutes, and the
// computer builds one in its capital on its first turn; infantry trains only where one stands), more
// offices in its biggest cities, a Naval Yard in the biggest port for coastal nations of tiers S and A, and the starting army of START_ARMY
// (rules/data.js; owner playtest 2026-11-27): the same for every nation, whatever its tier and the mode: the capital's force, the outer stacks in the
// cities startOuter picks (each with the recon slot once the recon vehicle exists), and the city garrisons and border guards the table asks for (none
// today; no forts: only the capital starts with them). Neighbours of the same giant (a land neighbour more than 3 times their strength) start as friends. No dice are used.
function tierStart(mode){ const L = S.nations.map(N => POWERS[N.power]), str = L.map(powerStrength), nbs = L.map((_, i) => powerNeighbours(L, i));   // by nation id
  for (const N of S.nations){ const n = N.id, kit = tierKit(N.tier, mode);
    N.cap0 = N.capital;
    const cities = G.P.filter(P => S.owner[P.id] === n && P.city && P.id !== N.capital).sort((a, b) => popOf(b.id) - popOf(a.id) || a.id - b.id);
    for (const k of ['cash', 'mp', 'oil', 'metal', 'iron', 'elec']) N[k] = kit[k];
    N.rare = [N.capital, ...cities.map(P => P.id)].some(p => G.P[p].main === 'rare') ? 40*RES_K : 60*RES_K;   // no rare-earth city: a little more in stock for the first weeks
    { const mains = new Set([N.capital, ...cities.map(P => P.id)].map(cityMain)), lack = ['oil', 'metal', 'iron', 'elec'].filter(k => !mains.has(k)); if (lack.length) N.reserve = lack; }   // the good(s) its cities lack: the capital makes ECO_RESERVE times its share (income0); after the big-country oil city of cityMains (rules/map.js), so oil is reserved only for a nation of under 8 cities without one
    for (const p of startRecs(n, kit.recs)) S.bld[p].rec = 1;   // (no Army Base anywhere at the start: every nation builds its own, level I in 30 minutes; owner, START-RULES and 2026-11-25)
    S.bld[N.capital].fort = START_FORT;   // only the capital starts with Fortifications, in every tier
    const SA = START_ARMY;
    addArmy(n, N.capital, startForce(SA.capital));
    startAir(n);   // the capital's Airbase and its fighter wing
    const outer = startOuter(n);   // the outer stacks, each with the recon slot (START_ARMY.recon: skipped until the recon vehicle exists)
    for (const p of outer) addArmy(n, p, startForce(SA.outer, SA.recon));
    if (SA.cities) for (const P of cities) if (!outer.includes(P.id)) addArmy(n, P.id, startForce(SA.cities));
    const guards = SA.guards || 0;
    if (kit.yard){ const port = [G.P[N.capital], ...cities].filter(P => P.coast).sort((a, b) => popOf(b.id) - popOf(a.id) || a.id - b.id)[0]; if (port) S.bld[port.id].yard = 1; }
    // border provinces that are not cities, by the neighbour they face: playable neighbours strongest first, then independent land; one guard per neighbour in turn
    const face = new Map();
    for (const P of G.P){ if (S.owner[P.id] !== n || P.city) continue; for (const v of P.nbs){ const o = S.owner[v]; if (G.P[v].sea || o === n || o === SEA) continue; const f = face.get(o) || face.set(o, []).get(o); if (!f.includes(P.id)) f.push(P.id); } }
    const order = [...face.keys()].sort((a, b) => (b < 0 ? -1 : str[b]) - (a < 0 ? -1 : str[a]) || a - b), used = new Set();
    for (const f of face.values()) f.sort((a, b) => popOf(b) - popOf(a) || a - b);
    for (let g = 0, turn = 0, idle = 0; g < guards && order.length && idle < order.length; turn++){ const p = face.get(order[turn % order.length]).find(q => !used.has(q));
      if (p == null){ idle++; continue; } idle = 0; used.add(p); addArmy(n, p, startForce(SA.guard)); g++; }
  }
  // friends of a shared giant
  const giants = S.nations.map(N => nbs[N.id].filter(k => str[k] > 3*str[N.id]));
  for (const A of S.nations) for (const B of S.nations) if (A.id < B.id && giants[A.id].some(k => giants[B.id].includes(k))){ addMem(A.id, B.id, 25); addMem(B.id, A.id, 25); }
}
// a starting force from START_ARMY's entries (rules/data.js), added together; a key that is not a unit (the recon slot's before the unit exists) is left out
function startForce(...parts){ const u = {}; for (const f of parts) if (f) for (const t in f) if (UNITS[t] && f[t] > 0) u[t] = (u[t] || 0) + f[t]; return u; }
// the cities of nation n that hold its outer starting stacks (START_ARMY.outerN of them; owner playtest 2026-11-27, the rule's numbers: START_OUTER):
// the first in its biggest city outside the capital, the second in its biggest city away from the first: on another side of the capital (at least
// `apart` degrees from the first as seen from it) or far from it (at least `far` times the capital's distance to the first, from the first and from
// the capital alike); a city on another nation's border (independent land does not count) or on a highway counts as bigger (x border, x highway),
// and equal weights go to the more populous city. Only cities the capital reaches over the nation's own land count (no exclave, no other island),
// and none next to the capital or next to an earlier stack.
// Fallbacks, in turn: cities next to the capital (when fewer than outerN remain), the next-heaviest city not next to an earlier stack, any other
// eligible city, the nation's most populous border provinces (independent land counts here), the capital itself. The same in every game (no dice, not the seat)
function startOuter(n){ const N = S.nations[n], c = N.capital, k = START_ARMY.outerN || 0, O = START_OUTER, P = G.P; if (k <= 0) return [];
  const home = new Set([c]), q = [c];
  for (let h = 0; h < q.length; h++) for (const v of P[q[h]].nbs) if (!home.has(v) && !P[v].sea && S.owner[v] === n){ home.add(v); q.push(v); }
  const nb = v => !P[v].sea && S.owner[v] >= 0 && S.owner[v] !== n, border = p => P[p].nbs.some(nb), hwy = p => [...P[p].lk.values()].some(r => r.r0 >= 3);
  const brg = p => Math.atan2(P[p].y - P[c].y, P[p].x - P[c].x)*180/Math.PI, gap = (x, y) => { const d = Math.abs(x - y) % 360; return d > 180 ? 360 - d : d; };
  const km = (a, b) => kmBetween(P[a].x, P[a].y, P[b].x, P[b].y), away = (x, a) => gap(brg(x), brg(a)) >= O.apart || (km(x, a) >= O.far*km(c, a) && km(x, c) >= O.far*km(c, a));
  const all = [...home].filter(p => p !== c && P[p].city);
  let el = all.filter(p => !P[c].nbs.includes(p)); if (el.length < k) el = all;
  const w = p => popOf(p)*(border(p) ? O.border : 1)*(hwy(p) ? O.highway : 1), by = (x, y) => w(y) - w(x) || popOf(y) - popOf(x) || x - y;
  const picks = [], near = p => picks.some(a => a === p || P[a].nbs.includes(p));
  while (picks.length < k){ let p = null;
    if (!picks.length) p = el.slice().sort(by)[0] ?? null;
    else { p = el.filter(x => !near(x) && picks.every(a => away(x, a))).sort(by)[0] ?? el.filter(x => !near(x)).sort(by)[0] ?? el.filter(x => !picks.includes(x)).sort(by)[0] ?? null; }
    if (p == null) p = [...home].filter(x => x !== c && !picks.includes(x) && P[x].nbs.some(v => !P[v].sea && S.owner[v] !== n)).sort((x, y) => popOf(y) - popOf(x) || x - y)[0] ?? c;
    picks.push(p); }
  return picks; }
// the opening catch-up by tier: money and manpower a day are brought to the tier's targets by a multiplier on the nation's home provinces (boost
// for money and goods, boostM for manpower), between the mode's floor and 2.5; a nation already between its target and 10% above is left alone,
// a richer one is held to 10% above (as far as the floor allows). Conquests are worth the same to everyone.
function tierCatchUp(mode){ const mult = (raw, trade, T, floor) => { const home = Math.max(1, raw - trade), lo = T - trade, hi = 1.1*T - trade; return Math.max(floor, Math.min(2.5, home < lo ? lo/home : home > hi ? hi/home : 1)); };
  for (const N of S.nations){ N.boost = 1; N.boostM = 1; } INCC.v = -1;
  const raw = S.nations.map(N => income(N.id).gross), tr = S.nations.map(N => tradeIncome(N.id).cash);
  for (const N of S.nations){ const kit = tierKit(N.tier, mode); N.boost = mult(raw[N.id].cash, tr[N.id], kit.day, kit.floor); N.boostM = mult(raw[N.id].mp, 0, kit.mpDay, kit.floor); } }
// the capital's Airbase at the start (START_AIR, rules/data.js; owner 2026-11-25): Airbase I and one Air Superiority Fighter based there, beside its
// Fortifications, for every nation (seats and computer nations alike), so each can patrol and scout from day one. New games only (old saves keep their start)
function startAir(n){ const cap = S.nations[n].capital; S.bld[cap].air = Math.max(S.bld[cap].air || 0, START_AIR); const a = addArmy(n, cap, {[START_AIR_UNIT]:1}); a.air = {base:cap, cd:0}; return a; }
// where a nation's first Recruiting Offices stand: its capital, then its biggest other cities (k of them)
function startRecs(n, k = 2){ const N = S.nations[n], cs = G.P.filter(P => S.owner[P.id] === n && P.city && P.id !== N.capital).sort((a, b) => popOf(b.id) - popOf(a.id) || a.id - b.id).slice(0, k).map(P => P.id); return [N.capital, ...cs]; }
// saves from before infantry needed a Recruiting Office: every living nation gets one at its capital if it has none (units already in training carry on)
function mobMigrate(){ if (S.mob) return; S.mob = 1; const got = new Set();
  for (const N of S.nations){ const c = N.capital; if (!N.alive || S.owner[c] !== N.id || !S.bld[c] || S.bld[c].rec) continue; S.bld[c].rec = 1; got.add(N.id); }
  if (INF_NEEDS.includes('rec')) for (const me of seats()){ const D = desk(me); if (Array.isArray(D.log)) D.log.unshift({h:S.hour, text:`New rule: infantry is mobilized only in cities with a Recruiting Office.${got.has(me) ? ' Your capital has been given one' : ' Your capital has one'}; build more in your other cities. Units already in training carry on.`, kind:'info', p:S.nations[me].capital}); } }
// saves from before the Army Base rule (no S.ab): infantry now needs an Army Base of level I in its city (INF_NEEDS). Every living nation's standing
// capital without one gets level I, so every nation can still train infantry at home; units already queued or in training anywhere carry on (the
// queue is never checked against the rule, only new orders are). After mobMigrate
function abMigrate(){ if (S.ab) return; S.ab = 1; const got = new Set();
  for (const N of S.nations){ const c = N.capital; if (!N.alive || S.owner[c] !== N.id || !S.bld[c] || S.bld[c].fac) continue; S.bld[c].fac = 1; got.add(N.id); }
  for (const me of seats()){ const D = desk(me); if (Array.isArray(D.log)) D.log.unshift({h:S.hour, kind:'info', p:S.nations[me].capital, text:`New rule: infantry (Motorized, Special Forces, Paratroopers) is mobilized only in cities with an Army Base of level I or more${INF_NEEDS.includes('rec') ? ' and a Recruiting Office' : '; the Recruiting Office no longer unlocks infantry and keeps its training-speed and manpower bonuses'}.${got.has(me) ? ' Your capital has been given an Army Base.' : ''} Units already in training carry on.`}); } }
// saves from before the city-resource economy (each city one main resource; Arms Factory -> Army Base under the same key; Arms Industry new):
// Refineries, Foundries and Rare Earth Mines are gone. Every level built is refunded to the province's owner at the un-raised price (money, materials
// and iron), one under construction is cancelled and refunded, a knocked-out one forgotten. Materials and iron that would not fit in the stores are
// paid in money at the base price. The Economy research branch is gone too: what was researched keeps its effect (income0), a project still running
// is completed at once (it was paid for). City main resources come from the map, so there is nothing to migrate for them.
function ecoMigrate(){ if (S.eco) return; S.eco = 1; const got = {};
  const refund = (o, k, lvl) => { if (o == null || o < 0 || !S.nations[o]) return; const B = ECO_OLD[k], m = Math.pow(1.6, lvl - 1), r = got[o] || (got[o] = {lv:0, cash:0, metal:0, iron:0}); r.lv++; r.cash += Math.round(B.cost*m); r.metal += kRound(B.metal*m); r.iron += kRound(B.iron*m); };
  for (let p = 0; p < S.bld.length; p++){ const b = S.bld[p], o = S.owner[p], d = bdisOf(p);
    for (const k in ECO_OLD){ if (b && b[k] > 0) for (let l = 1; l <= b[k]; l++) refund(o, k, l); if (b) delete b[k]; if (d && typeof d === 'object') delete d[k]; }
    const c = S.cons[p]; if (c && ECO_OLD[c.k]){ refund(o, c.k, c.lvl || 1); S.cons[p] = null; } }
  for (const o in got){ const N = S.nations[o], r = got[o], cap = stockCap(+o); N.cash += r.cash; r.paid = r.cash;
    for (const k of ['metal', 'iron']){ const fit = Math.max(0, Math.min(r[k], kFloor(cap - N[k]))); N[k] += fit; if (r[k] > fit){ const x = (r[k] - fit)/MKT_LOT*MKT_BASE[k]; N.cash += x; r.paid += x; r[k] = fit; } } }
  for (const N of S.nations){ if (!N.tech) N.tech = {}; for (const s of R_SLOTS){ const R = N[s]; if (R && ECO_OLD_TECH[R.id]){ N.tech[R.id] = 1; N.tv = (N.tv || 0) + 1; N[s] = null; } } if (N.rPick && ECO_OLD_TECH[N.rPick.id]) N.rPick = null; }
  if (S.trade && Array.isArray(S.trade.routes)) for (const r of S.trade.routes) trValue(r);
  INCC.v = -1;
  for (const me of seats()){ const D = desk(me), r = got[me], N = S.nations[me], kept = Object.keys(ECO_OLD_TECH).filter(id => N.tech && N.tech[id]).map(id => ECO_OLD_TECH[id]);
    if (Array.isArray(D.log)) D.log.unshift({h:S.hour, kind:'info', p:N.capital, text:'New economy: every city now produces one main resource (money, oil, materials, iron, electronics or rare materials); build an Arms Industry in a city to raise what it produces by 25% per level. Arms Factories are now Army Bases: they mobilize ground units and give no income.'
      + (r ? ` Refineries, Foundries and Rare Earth Mines are gone: ${r.lv} level${r.lv > 1 ? 's' : ''} refunded ($${fmt(r.paid)}M${r.metal ? ', ' + fmt(r.metal) + ' materials' : ''}${r.iron ? ', ' + fmt(r.iron) + ' iron' : ''}).` : '')
      + (kept.length ? ` The Economy research branch moved into buildings; you keep the bonus of ${kept.join(', ')}.` : '')}); } }
// saves from before the Bunker (no S.bk): Fortifications I, II and III (save key fort, three levels) become a Bunker of level 1, 3 and 5 (BUNKER_OLD):
// the old top level is the new top level and the old middle the new middle, so no province is weaker than it was (old III took 49% less damage,
// level 5 82%; old II 36%, level 3 56%; old I 20%, level 1 33%). A Fortifications level under construction carries on as the matching level, with
// its hours left (its price was paid); a knocked-out one stays knocked out. Each seat is told once
const BUNKER_OLD = [0, 1, 3, 5];
function bunkerMigrate(){ if (S.bk) return; S.bk = 1; let mine = new Map();
  for (let p = 0; p < S.bld.length; p++){ const b = S.bld[p]; if (!b) continue; const l = b.fort || 0; if (l > 0) b.fort = BUNKER_OLD[Math.min(3, l)];
    const c = S.cons[p]; if (c && c.k === 'fort') c.lvl = BUNKER_OLD[Math.max(1, Math.min(3, c.lvl || 1))];
    const o = S.owner[p]; if (l > 0 && isSeat(o)) mine.set(o, (mine.get(o) || 0) + 1); }
  delete S.bhp;
  for (const me of seats()){ const D = desk(me), k = mine.get(me) || 0; if (Array.isArray(D.log)) D.log.unshift({h:S.hour, kind:'info', p:S.nations[me].capital, text:`New rule: Fortifications are now the Bunker, with five levels, hidden from other nations. Fortifications I, II and III became Bunker levels 1, 3 and 5${k ? ` (${k} of yours)` : ''}. A bunker protects its garrison (33% to 82% less damage), its morale, the people and the other buildings of its province, and costs $1.0M to $1.4M a day.`}); } }
// saves from before the morale rule (no S.mv; owner points 8-11, docs/REBELS-PLAN.md 8): each land province's morale is what it was (100 - unrest -
// war damage), so nothing the player sees jumps on load; civilian casualties start at 0 (the war damage is in that morale already). Land occupied
// for 10 days or more (it gave full output already), integrated, or held with no date of occupation is annexed at no cost; land occupied for less
// stays occupied. Partisans become rebels: in the countryside, which no longer rebels, and in land held by its home nation (question Q27, option A)
// they stand down; in a city without the holder's troops they wait 24 hours once (a.rbH) before the city goes over, with a dispatch, so a load
// never loses a city on the spot; with troops there they fight on.
// Unrest, integration and the old cooldowns are dropped (S.occ stays: it dates the occupation). The opening calibration is not redone. Each seat is told once
function moraleMigrate(){ if (S.mv) return; S.mv = 1; const U = Array.isArray(S.unrest) ? S.unrest : [], D0 = Array.isArray(S.dmg) ? S.dmg : [], I = S.integ || {};
  S.mor = G.P.map((P, p) => P.sea ? 0 : Math.round(Math.max(0, Math.min(100, 100 - (+U[p] || 0) - (+D0[p] || 0)))*100)/100);
  S.cas = {}; S.anx = {};
  for (let p = 0; p < G.P.length; p++){ const o = S.owner[p]; if (G.P[p].sea || !(o >= 0) || S.home[p] === o) continue; const t = S.occ ? S.occ[p] : null;
    if (t == null || S.hour - t >= 240 || (I[p + ':' + o] || 0) >= 10) S.anx[p] = o; }
  const wait = new Map();
  for (const a of S.armies){ if (!a.rebel || !count(a)) continue; const p = a.at, o = S.owner[p]; delete a.hold;
    if (!(o >= 0)){ delete a.rebel; continue; }   // (independent land: they are its garrison)
    if (!G.P[p].city || S.home[p] === o){ for (const t of UT){ a.u[t] = 0; a.w[t] = 0; } continue; }   // (the countryside no longer rebels, and land back with its home nation has none (Q27 A): they stand down)
    (S.rbl || (S.rbl = [])).push({id:a.id, p, o});
    if (garrisonOf(p, o) === 0){ a.rbH = S.hour + 24; if (isSeat(o)) (wait.get(o) || wait.set(o, []).get(o)).push(p); } }
  S.rbG = S.hour + 24;   // (no city rises in the first 24 hours: a converted city may sit at 33% or less, rules/economy.js rebelRolls)
  removeEmpty();
  delete S.unrest; delete S.integ; delete S.rcool; delete S.pcool;
  for (const me of seats()){ const D = desk(me), w = wait.get(me) || []; if (!Array.isArray(D.log)) continue;
    for (const p of w) D.log.unshift({h:S.hour, kind:'bad', p, text:`Rebels hold ${G.P[p].cityName || G.P[p].name} and you have no troops there: it goes over to them in 24 h unless troops arrive.`});
    D.log.unshift({h:S.hour, kind:'info', p:S.nations[me].capital, text:'New rule: morale. Every province moves an eighth of the way to its morale target each day (homeland city 90, annexed city 75, occupied city 60, countryside 100, plus or minus distance, wars, enemy neighbours, shortages, casualties and more: see the city panel). Occupied land gives 25% of its output and cannot mobilize; build Annex City there for 50% and mobilization. A city at 33% morale or less can rise in revolt at the day change; each of your units there halves the chance. Land you held for 10 days or more has been annexed.'}); } }
// saves from before Anti-Tank Infantry was removed (owner 2026-11-27, BUILD-REQS; no S.noAt). Two steps, both in restore: atMigrate (forces,
// queues, orders) right after the forces' unit lists are filled in, atResMigrate (research) after the research migrations. Anti-Tank Infantry
// becomes Motorized Infantry: a unit keeps its share of health (its wounds x 10/9: 9 HP then, 10 now; the force's morale and commander are per force
// and stay), one queued or in training keeps its share trained (hours x 24/30) and the price difference is refunded (AT_OLD.extra), a repeat order
// repeats infantry, a computer's saving for one is dropped, a force named for it is named again; an old Mark of it (very old saves) becomes the
// infantry's. Research: Ceramic Body Armour, Firepower and Protection carry over to Motorized Infantry's (the higher level of the two is kept; levels
// that add nothing there are refunded), Tandem Warheads, Thermal Sights and Guided Missile Teams are refunded at what they cost (AT_OLD.lv), a project
// of the line still running is refunded and its slot freed. Goods that do not fit in the stores are paid in money at the base price. Each person's
// nation is told once. Base levels need nothing: every base already went to level V, and a level stays valid whatever it unlocks now
const AT_GONE = /^(\d+\w*) Anti-Tank Brigade$/;
let AT_GOT = null;   // (what each nation got back, from atMigrate to atResMigrate in one restore)
function atGot(n){ const G0 = AT_GOT || (AT_GOT = {}); return G0[n] || (G0[n] = {u:0, q:0, rep:0, cash:0, metal:0, iron:0, rare:0, res:[], kept:[]}); }
function atMigrate(){ if (S.noAt) return; AT_GOT = {}; const hp = UNITS.inf.hp/AT_OLD.hp, hr = UNITS.inf.build/AT_OLD.build;
  for (const a of S.armies){ const k = +a.u.at || 0, w = +a.w.at || 0; delete a.u.at; delete a.w.at; if (!(k > 0)) continue;
    a.u.inf = (a.u.inf || 0) + k; a.w.inf = Math.min(a.u.inf*UNITS.inf.hp, (a.w.inf || 0) + w*hp); if (a.nm && AT_GONE.test(a.nm)) delete a.nm;
    if (a.owner >= 0) atGot(a.owner).u += k; }
  for (let p = 0; p < (S.queue || []).length; p++){ const q = S.queue[p]; if (!Array.isArray(q)) continue; const o = S.owner[p];
    for (const it of q){ if (it.msl || it.t !== 'at') continue; it.t = 'inf'; it.h = Math.max(1, Math.round(it.h*hr)); it.h0 = Math.max(it.h, Math.round((it.h0 || it.h)*hr));
      if (o >= 0 && S.nations[o]){ const d = docOf(o), f = d ? d.cost : 1, r = atGot(o); r.q++; r.cash += Math.round(AT_OLD.extra.cash*f); r.metal += kRound(AT_OLD.extra.metal*RES_K*f); r.iron += kRound(AT_OLD.extra.iron*RES_K*f); } } }
  for (const N of S.nations){ if (N.uSave && N.uSave.t === 'at') N.uSave = null;
    if (N.mk && N.mk.at != null){ N.mk.inf = Math.max(+N.mk.inf || 0, +N.mk.at || 0); delete N.mk.at; }   // (very old saves: a Mark of it; researchMigrate then reads the infantry's)
    if (N.eng && N.eng.t === 'at') N.eng.t = 'inf'; }
  for (const me of seats()){ const RP = desk(me).repeat; if (RP) for (const k in RP) if (RP[k] === 'at'){ RP[k] = 'inf'; atGot(me).rep++; } } }
function atResMigrate(){ if (S.noAt) return; S.noAt = 1; const got = AT_GOT || {}; AT_GOT = null;
  const price = (id, l) => { const v = AT_OLD.lv[id] && AT_OLD.lv[id][l - 1]; return v ? {cash:v[0], metal:v[1]*RES_K, iron:v[2]*RES_K, rare:v[3]*RES_K} : null; };
  const add = (r, c) => { if (c) for (const k of ['cash', 'metal', 'iron', 'rare']) r[k] += c[k] || 0; };
  for (const N of S.nations){ const T = N.tech || (N.tech = {}), r = got[N.id] || (got[N.id] = {u:0, q:0, rep:0, cash:0, metal:0, iron:0, rare:0, res:[], kept:[]});
    for (const id of Object.keys(T)){ if (!AT_OLD.lv[id]) continue; const l = Math.max(0, Math.min(AT_OLD.lv[id].length, +T[id] || 0)), to = AT_OLD.carry[id]; delete T[id]; N.tv = (N.tv || 0) + 1; if (!l) continue;
      if (to && RN[to] && l > (+T[to] || 0)){ T[to] = Math.min(RN[to].lv.length, l); r.kept.push(`${AT_OLD.name[id]}${AT_OLD.lv[id].length > 1 ? ' ' + l : ''} carries over to Motorized Infantry`); }
      else { for (let i = 1; i <= l; i++) add(r, price(id, i)); r.res.push(AT_OLD.name[id] + (AT_OLD.lv[id].length > 1 ? ' ' + l : '')); } }
    if (T.u_at != null){ delete T.u_at; N.tv = (N.tv || 0) + 1; }
    for (const k of R_SLOTS){ const R = N[k]; if (R && AT_OLD.lv[R.id]){ add(r, price(R.id, Math.max(1, R.lv || 1))); r.res.push(`${AT_OLD.name[R.id]} (in progress)`); N[k] = null; } }
    if (N.rPick && (N.rPick.id === 'u_at' || AT_OLD.lv[N.rPick.id])) N.rPick = null; }
  for (const o in got){ const N = S.nations[o], r = got[o]; if (!N) continue; N.cash += r.cash; r.paid = r.cash; const cap = stockCap(+o);
    for (const k of ['metal', 'iron', 'rare']){ const fit = Math.max(0, Math.min(r[k], kFloor(cap - N[k]))); N[k] += fit; if (r[k] > fit){ const x = (r[k] - fit)/MKT_LOT*MKT_BASE[k]; N.cash += x; r.paid += x; r[k] = fit; } } }
  INCC.v = -1;
  for (const me of seats()){ const D = desk(me), r = got[me], N = S.nations[me]; if (!r || !Array.isArray(D.log) || !(r.u || r.q || r.rep || r.kept.length || r.res.length)) continue; const parts = [];
    if (r.u) parts.push(`your ${pluN(r.u, 'Anti-Tank Infantry unit')} ${r.u === 1 ? 'is' : 'are'} now Motorized Infantry, with the same share of health`);
    if (r.q) parts.push(`${pluN(r.q, 'unit')} in training became Motorized Infantry (the time left cut to match)`);
    if (r.rep) parts.push(`${r.rep === 1 ? 'a repeat order now repeats' : r.rep + ' repeat orders now repeat'} Motorized Infantry`);
    if (r.kept.length) parts.push(r.kept.join(', '));
    if (r.res.length) parts.push(`refunded: ${r.res.join(', ')}`);
    const pay = r.paid >= 0.5 || r.metal || r.iron || r.rare ? ` You got back $${fmt(r.paid)}M${r.metal ? ', ' + fmt(r.metal) + ' materials' : ''}${r.iron ? ', ' + fmt(r.iron) + ' iron' : ''}${r.rare ? ', ' + fmt(r.rare) + ' rare materials' : ''}.` : '';
    D.log.unshift({h:S.hour, kind:'info', p:N.capital, text:`Anti-Tank Infantry is no longer in the game: ${parts.join('; ')}.${pay} Infantry Kit (level 2) gives Motorized Infantry light anti-tank weapons; tanks, attack helicopters and strike aircraft are the main answer to armour.`}); } }
// saves from before the Interceptor was removed (owner 2026-12-03, anti-air job 2, docs/ANTIAIR-SPEEDS-STACKS-PROPOSAL.md section 2; no S.noInt).
// Two steps, both in restore, built like atMigrate: intMigrate (forces, queues, orders) right after the forces' unit lists are filled in,
// intResMigrate (research) after the research migrations. Every Interceptor becomes an Air Superiority Fighter with the same share of health
// (wounds x 10/9: 9 HP then, 10 now), in the same wing and on the same mission; Interceptors waiting to join a wing (air.pend) join as ASFs; one
// queued or in training becomes an ASF order with the time left x 72/60 (60 h then, 72 now), at no extra charge; a repeat order, a computer's
// saving for one, an old Mark (very old saves) and a Mark upgrade running (N.eng) become the ASF's. Research: the Interceptor's unlock, Firepower,
// Protection, Radar-Guided Missiles and Drop Tanks carry over to the ASF's (the higher level of the two is kept; levels that add nothing there are
// refunded), Fourth-Generation Interceptor is refunded at what it cost (INT_OLD.lv), a project of the line still running is refunded and its slot
// freed; a project still running for a level the nation now holds (the ASF's unlock, which an Interceptor gives) is refunded too, while the ASF's
// unlock running in a nation without the Interceptor carries on. Goods that do not fit in the stores are paid in money at the base price. Each
// person's nation is told once: "Interceptors are now Air Superiority Fighters." with what changed for it
let INT_GOT = null;   // (what each nation got, from intMigrate to intResMigrate in one restore)
function intGot(n){ const G0 = INT_GOT || (INT_GOT = {}); return G0[n] || (G0[n] = {u:0, q:0, rep:0, cash:0, metal:0, iron:0, elec:0, rare:0, res:[], kept:[], run:[]}); }
function intMigrate(){ if (S.noInt) return; INT_GOT = {}; const hp = UNITS.asf.hp/INT_OLD.hp, hr = UNITS.asf.build/INT_OLD.build;
  for (const a of S.armies){ const k = +a.u.int || 0, w = +a.w.int || 0; delete a.u.int; delete a.w.int;
    const P = a.air && a.air.pend; if (P && P.int != null){ const j = +P.int || 0; delete P.int; if (j > 0){ P.asf = (P.asf || 0) + j; if (a.owner >= 0) intGot(a.owner).u += j; } }
    if (!(k > 0)) continue;
    a.u.asf = (a.u.asf || 0) + k; a.w.asf = Math.min(a.u.asf*UNITS.asf.hp, (a.w.asf || 0) + w*hp);
    if (a.owner >= 0) intGot(a.owner).u += k; }
  for (let p = 0; p < (S.queue || []).length; p++){ const q = S.queue[p]; if (!Array.isArray(q)) continue; const o = S.owner[p];
    for (const it of q){ if (it.msl || it.t !== 'int') continue; const h = +it.h, h0 = +it.h0; it.t = 'asf';   // (a broken number of hours: a full ASF build)
      it.h = Number.isFinite(h) ? Math.max(1, Math.round(h*hr)) : UNITS.asf.build; it.h0 = Math.max(it.h, Number.isFinite(h0) && h0 > 0 ? Math.round(h0*hr) : it.h); if (o >= 0) intGot(o).q++; } }
  for (const N of S.nations){ if (N.uSave && N.uSave.t === 'int') N.uSave.t = 'asf';
    if (N.mk && N.mk.int != null){ N.mk.asf = Math.max(+N.mk.asf || 0, +N.mk.int || 0); delete N.mk.int; }   // (very old saves: a Mark of it; researchMigrate then reads the ASF's)
    if (N.eng && N.eng.t === 'int') N.eng.t = 'asf'; }
  for (const me of seats()){ const RP = desk(me).repeat; if (RP) for (const k in RP) if (RP[k] === 'int'){ RP[k] = 'asf'; intGot(me).rep++; } } }
function intResMigrate(){ if (S.noInt) return; S.noInt = 1; const got = INT_GOT || {}; INT_GOT = null;
  const price = (id, l) => { const v = INT_OLD.lv[id] && INT_OLD.lv[id][l - 1]; return v ? {cash:v[0], metal:v[1]*RES_K, iron:v[2]*RES_K, elec:v[3]*RES_K, rare:v[4]*RES_K} : null; };
  const add = (r, c) => { if (c) for (const k of ['cash', 'metal', 'iron', 'elec', 'rare']) r[k] += c[k] || 0; };
  const nm = (id, l) => `${INT_OLD.name[id]}${INT_OLD.lv[id].length > 1 ? ' ' + l : ''}`;
  for (const N of S.nations){ const T = N.tech || (N.tech = {}), r = got[N.id] || (got[N.id] = intGot(N.id));
    for (const id of Object.keys(T)){ if (!INT_OLD.lv[id]) continue; const l = Math.max(0, Math.min(INT_OLD.lv[id].length, +T[id] || 0)), to = INT_OLD.carry[id]; delete T[id]; N.tv = (N.tv || 0) + 1; if (!l) continue;
      if (to && RN[to] && l > (+T[to] || 0)){ T[to] = Math.min(RN[to].lv.length, l); if (id !== 'u_int') r.kept.push(`${nm(id, l)} carries over to the Air Superiority Fighter`); }
      else { for (let i = 1; i <= l; i++) add(r, price(id, i)); r.res.push(id === 'u_int' ? 'the Interceptor’s unlock' : nm(id, l)); } }
    for (const k of R_SLOTS){ const R = N[k]; if (!R) continue;
      if (INT_OLD.lv[R.id]){ add(r, price(R.id, Math.max(1, R.lv || 1))); r.res.push(`${nm(R.id, Math.max(1, R.lv || 1))} (in progress)`); N[k] = null; }
      else if (RN[R.id] && R.lv && RN[R.id].u === 'asf' && rLevel(N.id, R.id) >= R.lv){ add(r, rCost(RN[R.id], R.lv)); r.res.push(`${rName(RN[R.id], R.lv)} (in progress: you have it now)`); N[k] = null; }
      else if (R.id === 'u_asf') r.run.push(R.id); }
    if (N.rPick && INT_OLD.lv[N.rPick.id]) N.rPick = null;
    if (N.rqueue && INT_OLD.lv[N.rqueue]) N.rqueue = INT_OLD.carry[N.rqueue] || null; }
  for (const o in got){ const N = S.nations[o], r = got[o]; if (!N) continue; N.cash += r.cash; r.paid = r.cash; const cap = stockCap(+o);
    for (const k of ['metal', 'iron', 'elec', 'rare']){ const fit = Math.max(0, Math.min(r[k], kFloor(cap - N[k]))); N[k] += fit; if (r[k] > fit){ const x = (r[k] - fit)/MKT_LOT*MKT_BASE[k]; N.cash += x; r.paid += x; r[k] = fit; } } }
  INCC.v = -1;
  for (const me of seats()){ const D = desk(me), r = got[me] || intGot(me), N = S.nations[me]; if (!Array.isArray(D.log)) continue; const parts = [];
    if (r.u) parts.push(`your ${pluN(r.u, 'Interceptor')} ${r.u === 1 ? 'is' : 'are'} now ${r.u === 1 ? 'an Air Superiority Fighter' : 'Air Superiority Fighters'}, with the same share of health`);
    if (r.q) parts.push(`${pluN(r.q, 'Interceptor')} in training became ${r.q === 1 ? 'an Air Superiority Fighter order' : 'Air Superiority Fighter orders'} (the time left x1.2, at no extra charge)`);
    if (r.rep) parts.push(`${r.rep === 1 ? 'a repeat order now repeats' : r.rep + ' repeat orders now repeat'} Air Superiority Fighters`);
    if (r.kept.length) parts.push(r.kept.join(', '));
    if (r.res.length) parts.push(`refunded: ${r.res.join(', ')}`);
    if (r.run.length) parts.push('your Air Superiority Fighter research carries on');
    const pay = r.paid >= 0.5 || r.metal || r.iron || r.elec || r.rare ? ` You got back $${fmt(r.paid)}M${['metal', 'iron', 'elec', 'rare'].filter(k => r[k]).map(k => `, ${fmt(r[k])} ${rlbl(k)}`).join('')}.` : '';
    D.log.unshift({h:S.hour, kind:'info', p:N.capital, text:`Interceptors are now Air Superiority Fighters.${parts.length ? ' ' + cap1(parts.join('; ')) + '.' : ''}${pay} The Air Superiority Fighter's research opens on day 1; it is built at an Airbase I and on patrol covers its province and the neighbours.`}); } }
// saves from before the Naval Yard's new levels (BUILD-REQS round 2, owner 2026-11-27: Frigates at I, Cruisers and Attack Submarines at III,
// Aircraft Carriers at V; no S.yl). Nothing in the save changes: ships at sea stay, a yard keeps its level, and a ship queued or in training in a
// yard that is now too low for it FINISHES AS QUEUED (the queue never checks the level again: prodHour); only new orders need the new level, and a
// repeat order of such a ship pauses and says why (repeatHour) until the yard is upgraded. Each person's nation with such a ship or order is told once
const yardLow = (p, t) => !!UNITS[t] && trainBase(t) === 'yard' && reqsOf(t).some(r => (S.bld[p][r.b] || 0) < r.l);
function yardMigrate(){ if (S.yl) return; S.yl = 1;
  for (const me of seats()){ const D = desk(me), RP = D.repeat || {}; if (!Array.isArray(D.log)) continue; let q = 0, rep = 0;
    for (let p = 0; p < S.queue.length; p++){ if (S.owner[p] !== me || !Array.isArray(S.queue[p])) continue;
      for (const it of S.queue[p]) if (!it.msl && yardLow(p, it.t)) q++;
      if (RP[p] && yardLow(p, RP[p])) rep++; }
    if (!q && !rep) continue;
    D.log.unshift({h:S.hour, kind:'info', p:S.nations[me].capital, text:`New Naval Yard levels: ${baseUnits('yard', 1).join(' and ')} at level I, ${baseUnits('yard', BASE_LV.yard.crui).join(' and ')} at level ${ROMAN[BASE_LV.yard.crui]}, ${baseUnits('yard', BASE_LV.yard.carr).join(' and ')} at level ${ROMAN[BASE_LV.yard.carr]}; levels IV and V also build ships faster. Your ships at sea stay.${q ? ` ${q === 1 ? 'The ship' : 'The ' + q + ' ships'} already in training in a yard now too low for ${q === 1 ? 'it finishes' : 'them finish'} as queued; new ones need the new level.` : ''}${rep ? ` ${rep === 1 ? 'A repeat order' : rep + ' repeat orders'} of such ships ${rep === 1 ? 'pauses' : 'pause'} until the yard is upgraded.` : ''}`}); } }
function newBld(){ const b = {}; for (const k of BK) b[k] = 0; return b; }
function serialize(){ return JSON.parse(saveJSON()); }
// the save as text in one pass: zero unit counts and wounds, and zero building levels, are left out (restore fills them back in), wounds rounded.
// A nations-world save is also packed (S.pk 1; plan 4.5 and test T11: under 300 KB at the start with 68 nations): a relation is stored only
// once it differs from the default peace (2,278 records between 68 nations, nearly all at peace), and the per-province lists of building
// work, capture and occupation, mostly empty, only where they hold something. restore unpacks it exactly as it was (packIn). The classic
// world and the theatres save as before, byte for byte
const REL0 = r => r && r.st === 'peace' && r.since === 0 && r.until == null && Object.keys(r).length === 3;
const PK_SPARSE = ['cons', 'cap', 'occ'];
function packOut(o){ const rel = {}; for (const k in S.rel) if (!REL0(S.rel[k])) rel[k] = S.rel[k]; o.rel = rel;
  for (const f of PK_SPARSE){ const a = S[f], at = {}; for (let i = 0; i < a.length; i++) if (a[i] != null) at[i] = a[i]; o[f] = {n:a.length, at}; }
  o.pk = 1; return o; }
// a packed save back to the state the game had: every pair of nations' relation in the order a new game makes them (a < b), the default where
// none is stored, so the same game plays on to the same state; the sparse lists back to full lists
function packIn(d){ if (!d || d.pk !== 1) return d; const n = Array.isArray(d.nations) ? d.nations.length : 0, old = d.rel || {}, rel = {};
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++){ const k = a + ',' + b; rel[k] = old[k] || {st:'peace', since:0, until:null}; }
  for (const k in old) if (!(k in rel)) rel[k] = old[k];
  d.rel = rel;
  for (const f of PK_SPARSE){ const v = d[f]; if (!v || Array.isArray(v)) continue; const a = new Array(v.n).fill(null); for (const i in v.at) a[+i] = v.at[i]; d[f] = a; }
  delete d.pk; return d; }
function saveJSON(){ tickFinish();   // (an hour the page is running over frames is finished first: rules/tick.js)
  const BLD = S.bld, o = {...S, battles:[]}; if (S.scn === 'world64') packOut(o); return JSON.stringify(o, function(k, v){
  if (v && typeof v === 'object' && !Array.isArray(v)){
    if ((k === 'u' || k === 'w') && this && this.id != null && this.at != null){ const o = {}; for (const t in v){ const x = v[t]; if (x) o[t] = k === 'w' ? Math.round(x*1000)/1000 : x; } return o; }
    if (this === BLD){ const o = {}; for (const t in v) if (v[t]) o[t] = v[t]; return o; } }
  return v; }); }
function restore(data){
  tickFinish();   // (an hour the page was running over frames is finished first: the load may fail and the game go on)
  if (!data || data.v !== 4 || typeof data.seed !== 'number') return false;
  if (data.pk != null && data.pk !== 1){ restore.why = 'This save is from a newer version of the nations world than this build has. Update the game to load it.'; return false; }
  data = packIn(data);
  // the map the save was made on (data.map; none: world.js), checked before anything changes: a refused save leaves the game in play as it was
  restore.why = ''; const mv = data.map || 0, g = mapOf(mv);
  if (!g){ restore.why = 'This save is from a newer version of the nations world than this build has. Update the game to load it.'; return false; }
  if (!Array.isArray(data.owner) || data.owner.length !== g.P.length) return false;
  // a save of the nations world carries its own cities (data.w64); it needs a build that has that world and knows its format
  const n64 = data.scn === 'world64';
  if (n64 && (!SCENARIOS.world64 || !data.w64 || !Array.isArray(data.w64.cities) || data.w64.v > NATIONS.v)){ restore.why = 'This save is from a newer version of the nations world than this build has. Update the game to load it.'; return false; }
  useMap(mv);
  S = data; S.battles = []; S.bt = {}; S.q = S.q || 0; S.speed = 0; S.started = true;
  useWorld(n64 ? {cities:S.w64.cities, caps:S.nations.map(N => N.cap0 ?? N.capital), names:S.w64.names, mains:S.w64.mains} : null);
  linksSync();
  { const nc = c => c && OLD_COLORS[String(c).toLowerCase()]; for (const N of S.nations){ if (nc(N.color)) N.color = nc(N.color); if (nc(N.color0)) N.color0 = nc(N.color0); } }   // old palette entries -> current ones
  useScenario(n64 ? 'world64' : 'world'); DAY_LIMIT = Infinity;   // older saves with a scenario or a day limit continue as an open-ended world war
  if (n64) WIN_CAPS = winCapsFor(S.nations.length);   // (the save's own number of nations, not this build's)
  resetCaches();
  resKMigrate();   // first: everything below (trade routes laid out now, the migrations) counts goods at RES_K
  for (const a of S.armies){ if (a.m == null) a.m = 80; for (const t of UT){ if (a.u[t] == null) a.u[t] = 0; if (a.w[t] == null) a.w[t] = 0; } }
  atMigrate();   // (Anti-Tank Infantry is gone: forces, queues and orders now; its research after the research migrations, atResMigrate)
  intMigrate();   // (the Interceptor is gone: forces, queues and orders now, before researchMigrate reads an old Mark of it; its research in intResMigrate)
  for (const b of S.bld) for (const k of BK) if (b[k] == null) b[k] = 0;
  if (!Array.isArray(S.own0) || S.own0.length !== S.owner.length) S.own0 = (Array.isArray(S.home) && S.home.length === S.owner.length ? S.home : S.owner).slice();   // very old saves: who held each province at the start, from its home owner (territory sales)
  S.rel = S.rel || {}; S.mem = S.mem || {}; S.decl = S.decl || []; S.offers = S.offers || []; S.mstock = S.mstock || {}; S.inflight = S.inflight || []; S.spies = S.spies || [];
  fixWings();
  landMigrate();   // (AIR LANDING: a wing on the ground away from an airfield moves to an airbase or carrier, rules/air.js)
  if (!S.trade){ trS(); tradeGen(); } else trS();   // saves from before trade routes: lay them out now
  for (const a of S.armies){ if (a.raid && a.raid.r != null && !routeById(a.raid.r)) delete a.raid; if (a.blk && !shipsOnly(a)) delete a.blk; }   // (saves from before these orders were dropped with their route or fleet: rules/trade.js trEnded, movement.js merge)
  for (const N of S.nations) if (N.ai === undefined) N.ai = N.id !== 0;   // (every save so far carries the flag: nation 0 is the seat of a one-player game)
  for (const N of S.nations){ if (!N.tech) N.tech = {}; if (N.research === undefined) N.research = null; if (N.research2 === undefined) N.research2 = null; G.P[N.capital].city = true; }
  for (const me of seats()){ const D = desk(me); if (D.sunOff == null) D.sunOff = sunOffFor(me); }   // older saves: the same display-only daylight offset
  bunkerMigrate();   // (first of the rule migrations: the older ones' dispatches stay on top of the seat's log)
  resMigrate();
  mobMigrate();
  abMigrate();   // after mobMigrate
  ecoMigrate();
  researchMigrate();
  rRenameMigrate();   // the upgrades review's replacements (any save that holds one of the old nodes)
  atResMigrate();   // Anti-Tank Infantry's research line (after the conversions above, which could still name its nodes)
  intResMigrate();   // the Interceptor's research line (after the conversions above: an old tree's Jet Engines is now the Air Superiority Fighter)
  yardMigrate();   // the Naval Yard's new levels: ships queued in a yard now too low finish as queued (the seat is told)
  rqueueMigrate();   // after researchMigrate: a queued project of the old tree is read in the new one
  moraleMigrate();   // (after the other migrations)
  delete S.storms;   // saves from when storm systems drifted over the map (rain storms and blizzards): gone, the weather has no rules effect now (the snow clouds in the far north are drawn from the map only)
  // saves from when boarding and landing took whole hours (6 h, 12 h): the time left is cut to the force's new full time (rules/movement.js)
  for (const a of S.armies){ if (a.emb != null) a.emb = Math.min(+a.emb || 0, embarkH(a)); if (a.land > 0) a.land = Math.min(a.land, landH(a, a.at)); }
  // saves from before NAVAL CITIES (S.nc unset): ships standing on land that is no naval city (they docked on any coast then) put out to sea: to the first sea zone next to
  // them (else the nearest naval city of their own); ships sailing into such land stay on the water they sail from. A fleet plans its old
  // destination again over the water; ships in a force with troops leave it as a fleet of their own (the troops stay, or land where they were going)
  if (NAVAL_CITIES && !S.nc) for (const a of S.armies.slice()){ if (a.air || a.fly || !shipsN(a)) continue;
    const ashore = !G.P[a.at].sea && !navalCity(a.at) && !(a.to !== null && G.P[a.to].sea), docking = G.P[a.at].sea && a.to !== null && !G.P[a.to].sea && !navalCity(a.to); if (!ashore && !docking) continue;
    let z = docking ? a.at : G.P[a.at].nbs.find(v => G.P[v].sea); if (z === undefined){ z = -1; const seen = new Set([a.at]), Q = [a.at]; for (let i = 0; i < Q.length && z < 0; i++) for (const v of G.P[Q[i]].nbs){ if (seen.has(v)) continue; seen.add(v); if (!G.P[v].sea && navalCity(v) && S.owner[v] === a.owner){ z = v; break; } Q.push(v); } }
    if (z < 0) continue;
    let f = a, dest = null; if (shipsOnly(a)){ dest = a.path.length ? a.path[a.path.length - 1] : a.to; a.to = null; a.t = 0; a.legFrom = null; a.pos = null; delete a.sail; a.dest = null; if (a.wp) delete a.wp; }
    else { f = addArmy(a.owner, a.at, {}); for (const t of UT) if (UNITS[t].cls === 'naval'){ f.u[t] = a.u[t]; f.w[t] = a.w[t]; a.u[t] = 0; a.w[t] = 0; } f.m = a.m; }
    atMove(f, z); f.path = dest != null && dest !== z ? pathFor(f, z, dest) : []; }
  // saves from before NAVAL CITIES (S.nc unset): troops already at sea (or sailing out) whose route comes ashore away from a naval city still land
  // there (a.oldLand: rules/tick.js; it goes with the landing, or with a new order). A force still on land with such a route is planned again now
  // through a naval city (keeping its old route only when there is none: the hourly check then stops it at sea, with a message). A save of this
  // build (S.nc) is left as it was: a load changes nothing that playing on would not
  if (NAVAL_CITIES && !S.nc) for (const a of S.armies){ if (a.air || !ground(a) || amphib(a)) continue; const r = [a.at, ...(a.to !== null ? [a.to] : []), ...a.path];
    let off = false; for (let i = 1; i < r.length; i++) if (G.P[r[i - 1]] && G.P[r[i]] && G.P[r[i - 1]].sea && !G.P[r[i]].sea && !navalCity(r[i])){ off = true; break; }
    if (!off) continue; if (G.P[a.at].sea || (a.to !== null && G.P[a.to].sea)){ a.oldLand = 1; continue; }
    const q = pathFor(a, a.to ?? a.at, a.path[a.path.length - 1]); if (q.length) a.path = q; }
  if (NAVAL_CITIES) S.nc = 1;
  noBigMigrate();   // forces over their limit split once (after the NAVAL CITIES moves above, so a fleet put out to sea is split where it now is)
  pxMigrate();     // a save from before the price step (0.1): its offers move onto the step (sell up, buy down; rules/economy.js)
  bookMigrate();   // last: a save from before the Market's depth floor gets its first computer offers now (rules/economy.js)
  IM.emit('restored');
  return true;
}
// saves from before army efficiency (owner 2026-12-03, docs/ANTIAIR-ADDENDUM.md section 5; no S.noBig): every force over its limit (10 ground units,
// 5 ships, 5 aircraft, 5 at sea: troops on the water count with the ships) is split ONCE into equal forces within it, in the same place, with the
// same orders (rules/movement.js limitSplit: splitPlan and the fields it does not copy; air wings: rules/air.js wingSplit, a wing in the air when it
// lands; paratroopers in the air when they land, a.spl). A save of this build is never split: a person may keep an army over the limit at the cost of its efficiency. Each person's nation is told
// once, in its log only (no pop-up). Rebels are never over the limit (at most 6) and are left alone
function noBigMigrate(){ if (S.noBig) return; S.noBig = 1; const told = new Set();
  for (const a of S.armies.slice()){ if (!count(a) || a.rebel) continue; let n = 0;
    if (a.air){ const z = stackSizes(a).air; if (z <= STACK_LIM.air) continue; n = wingSplit(a).length || (a.fly ? 1 : 0); }   // (a wing in the air is marked and split when it lands)
    else if (!a.fly) n = limitSplit(a, onWater(a), true).length;
    else if (a.fly.kind === 'drop' && stackSizes(a, false).land > STACK_LIM.land){ a.spl = 1; n = 1; }   // (paratroopers in the air are marked and split when they land: rules/air.js dropTick)
    if (n && isSeat(a.owner)) told.add(a.owner); }
  for (const me of told) tell(me, 'Armies over their limit (10 ground units, 5 ships, 5 aircraft, 5 at sea) were split into smaller armies with the same orders. Each now fights at full efficiency.', '', null); }
// saves from before the resource scale (S.rk unset: goods counted in the old units, RES_K times smaller): every stored quantity of oil, materials,
// iron, electronics and rare materials is multiplied, once (S.rk records the scale, so a save is never scaled twice): the nations' stocks and the
// computer's daily trade counters, Market listings (their lots; prices stay, they are per MKT_LOT units as they were per unit), the Market's
// record of what was spent, trade routes' cargo, pending deals' goods and a seat's statistics. Money, manpower and the territory offers (money
// only) are as they were
function resKMigrate(){ const f = RES_K/(S.rk > 0 ? S.rk : 1); S.rk = RES_K; if (f === 1) return;
  const xs = o => { if (o && typeof o === 'object') for (const k of GOODS) if (typeof o[k] === 'number') o[k] *= f; };
  for (const N of S.nations){ xs(N); xs(N.xB); xs(N.surS); if (typeof N.sold === 'number') N.sold *= f; }
  for (const o of Array.isArray(S.book) ? S.book : []){ if (typeof o.qty === 'number') o.qty *= f; if (typeof o.q0 === 'number') o.q0 *= f; }
  if (S.mkt){ xs(S.mkt.use); xs(S.mkt.dem); }
  if (S.trade && Array.isArray(S.trade.routes)) for (const r of S.trade.routes) for (const v of [r.va, r.vb]) if (v && typeof v.q === 'number') v.q *= f;
  for (const D of [S, ...Object.values(S.desks || {})]){ for (const o of Array.isArray(D.offers) ? D.offers : []) if (o && o.deal){ xs(o.deal.give); xs(o.deal.get); }
    const st0 = D.stats; if (st0){ xs(st0.made); if (typeof st0.rareRes === 'number') st0.rareRes *= f; } } }
// saves from before iron, electronics and rare materials (and with food): food is dropped everywhere, the new goods start at the new-game stocks
function resMigrate(){
  for (const N of S.nations){ delete N.food; if (N.short) delete N.short.food; for (const [k, v] of [['iron', 50], ['elec', 30], ['rare', 40]]) if (typeof N[k] !== 'number' || !isFinite(N[k])) N[k] = v*RES_K; }
  // Farms are gone: each level is refunded ($20M), a farm under construction is cancelled (refunded), a knocked-out one forgotten
  for (let p = 0; p < S.bld.length; p++){ const b = S.bld[p], o = S.owner[p], N = o >= 0 ? S.nations[o] : null;
    if (b && b.farm){ if (N) N.cash += 20*b.farm; } if (b) delete b.farm;
    const c = S.cons[p]; if (c && !consB(c.k) && !ECO_OLD[c.k]){ if (N) N.cash += 20; S.cons[p] = null; }
    if (S.bdis && S.bdis[p] && typeof S.bdis[p] === 'object') delete S.bdis[p].farm; }
  // food listings: a sell offer's food is gone, a buy offer's money goes back to its owner
  if (Array.isArray(S.book)) S.book = S.book.filter(o => { if (MKT_K.includes(o.res)) return true; if (isBid(o) && S.nations[o.seller]) S.nations[o.seller].cash += o.qty/MKT_LOT*o.price; return false; });
  mktFix();
  // a pending trade offer that moved food no longer balances once the food is gone (and one that only sold food would ask money for nothing): drop it; the rest just lose the food key
  const hadFood = sd => !!(sd && sd.food > 0);
  if (Array.isArray(S.offers)) S.offers = S.offers.filter(o => !(o.deal && (hadFood(o.deal.give) || hadFood(o.deal.get))));
  for (const o of S.offers || []) if (o.deal){ o.deal.give = sideFix(o.deal.give); o.deal.get = sideFix(o.deal.get); }
  // old messages, dispatches and front pages that talk about food or farms are forgotten
  const oldTxt = t => typeof t === 'string' && /\b(food|farms?)\b/i.test(t);
  if (Array.isArray(S.log)) S.log = S.log.filter(e => !(e && oldTxt(e.text)));
  if (S.chat && typeof S.chat === 'object') for (const n in S.chat) if (Array.isArray(S.chat[n])) S.chat[n] = S.chat[n].filter(m => !(m && oldTxt(m.text)));
  for (const P of Array.isArray(S.papers) ? S.papers : []){ if (Array.isArray(P.items)) P.items = P.items.filter(t => !oldTxt(t)); if (oldTxt(P.head)) P.head = P.items && P.items.length ? P.items.shift() : 'Quiet day on the fronts.'; }
  if (S.trade && Array.isArray(S.trade.routes)) for (const r of S.trade.routes) if ((r.va && !MKT_K.includes(r.va.k)) || (r.vb && !MKT_K.includes(r.vb.k))) trValue(r);
  INCC.v = -1; }
function addArmy(owner, at, units){
  const a = {id:S.nid++, owner, at, to:null, t:0, path:[], forced:false, m:80, u:{}, w:{}}; for (const t of UT){ a.u[t] = 0; a.w[t] = 0; }
  for (const t of UT) if (units[t]) a.u[t] = units[t];
  S.armies.push(a); armyAdded(a); return a;
}
// the forces of each nation, in S.armies order: S.armies.filter(a => a.owner === n) (a force's owner never changes). A tick's lookup (rules/core.js),
// made again when S.armies is a new list; a force added (addArmy) is appended to it, as to the forces by province (rules/combat.js armiesAt)
let AOC = null;
function armiesOf(n){ if (tickDepth === 0) return S.armies.filter(a => a.owner === n);
  const A = S.armies; if (AOC === null || AOC.A !== A || AOC.n !== A.length || AOC.t !== tickSess){ const by = new Map(); for (const a of A){ let l = by.get(a.owner); if (l === undefined) by.set(a.owner, l = []); l.push(a); } AOC = {A, n:A.length, t:tickSess, by}; }
  let l = AOC.by.get(n); if (l === undefined) AOC.by.set(n, l = []); return l; }
function armyAdded(a){ const A = S.armies;
  if (AOC !== null && AOC.A === A && AOC.n === A.length - 1){ AOC.n++; const l = AOC.by.get(a.owner); if (l !== undefined) l.push(a); else AOC.by.set(a.owner, [a]); }
  if (AX !== null && AX.A === A && AX.n === A.length - 1){ AX.n++; if (!(a.id > AX.last)) AX.up = false; AX.last = a.id; const p = a.at; if ((p | 0) === p){ const l = AX.by[p]; if (l !== undefined){ if (l === NONE) AX.by[p] = [a]; else l.push(a); } } } }
// nation n holds research node id (at any level); also true for the kept bonuses of the removed Economy branch (eco1-3)
const has = (n, id) => rLevel(n, id) > 0;
const KIND_NAME = {mlrs:'Rocket Artillery Brigade', spec:'Special Operations Group', inf:'Infantry Division', art:'Artillery Brigade', sam:'Air Defence Brigade', maa:'Anti-Air Battalion', ifv:'Mechanized Division', tank:'Armored Division', para:'Airborne Brigade', heli:'Gunship Squadron', drone:'UAV Squadron', swarm:'Drone Swarm Group', sdrone:'Strike Drone Squadron', bomb:'Bomber Wing', stealth:'Stealth Bomber Wing', mpa:'Maritime Patrol Squadron', awacs:'Early Warning Squadron', asf:'Fighter Wing', jam:'Electronic Warfare Battalion', mar:'Marine Brigade', mrif:'Contract Company', mgrd:'Contract Guard Detail', mmad:'Contract Air Defence Team', mdrn:'Contract Drone Team', air:'Air Wing', sea:'Fleet', sub:'Submarine Flotilla', carr:'Carrier Group'};
const NAME_T = ['inf', 'art', 'sam', 'maa', 'ifv', 'tank', 'para', 'mlrs', 'spec', 'jam', ...(NAVAL_CITIES ? ['mar'] : []), ...MERC_T];   // (a force's name: its dearest ground type)
function armyName(a){ if (!a) return ''; if (a.nm) return a.nm; if (a.owner === NEUTRAL) return a.rebel ? 'Rebels' : 'Garrison';
  let k = a.air ? (['heli', 'drone', 'swarm', 'sdrone', 'bomb', 'stealth', 'mpa', 'awacs', 'asf'].find(t => a.u[t]) || 'air') : shipsOnly(a) ? (a.u.carr ? 'carr' : a.u.sub === count(a) ? 'sub' : 'sea') : null;
  if (!k){ let best = 'inf', bv = -1; for (const t of NAME_T){ const v = a.u[t]*UNITS[t].cost; if (v > bv){ bv = v; best = t; } } k = best; }
  const c = (S.ncnt || (S.ncnt = {})), key = a.owner + ':' + k; c[key] = (c[key] || 0) + 1;
  a.nm = `${ord(c[key])} ${KIND_NAME[k]}`; return a.nm; }
// a force as nation `me` names it: its own by name alone, another's with the nation in front
const armyLabel = (a, me) => a.owner === me ? armyName(a) : a.rebel ? 'Rebels' : `${nationName(a.owner)} ${armyName(a)}`;   // (rebels are just "Rebels", not "Independent Rebels")
const STC = [];
function st(o, t, k){
  if (o < 0) return UNITS[t][k] || 0;
  return stRows(o)[t][k]; }
// every unit type's stats for nation o >= 0 ({type: {atk, def, spd, hp, rng}}): what st(o, t, k) reads, worked out again when its research or shortages change
function stRows(o){
  const N = S.nations[o], T = N.tech || {}, sh = N.short || {}, key = (N.tv || 0)*8 + (sh.oil ? 1 : 0) + (sh.iron ? 2 : 0) + (sh.elec ? 4 : 0);
  let c = STC[o];
  if (!c || c.key !== key || c.S !== S){ c = STC[o] = {key, S, v:{}};
    for (const u of UT){ const r = {}, NU = RNODES_U[u] || []; for (const kk of ['atk', 'def', 'spd', 'hp', 'rng']){ let v = UNITS[u][kk] || 0;   // (rng: extra mission radius in hexes, from research only)
        for (const nd of NU){ const l = +T[nd.id] || 0; for (let i = 0; i < l && i < nd.lv.length; i++){ const x = nd.lv[i].fx[kk]; if (x) v += x; } }   // flat bonuses: every researched level of the unit's upgrades and generations
        if (sh.oil && UNITS[u].fuel){ if (kk === 'atk') v *= 0.7; if (kk === 'spd') v *= 0.6; }
        if (sh.iron && MAINT[u].iron >= 0.05*RES_K){ if (kk === 'atk') v *= 0.8; if (kk === 'def') v *= 0.85; }   // no spare parts: armor, guns and warships fight worse
        if (sh.elec && MAINT[u].elec >= 0.05*RES_K){ if (kk === 'atk') v *= 0.8; if (kk === 'def') v *= 0.9; }   // no avionics or radar spares: aircraft, drones, air defence and warships
        if (kk === 'atk' || kk === 'def'){ v *= MARK_F[rMarkT(T, u, kk === 'atk' ? 'fp' : 'pr') + 1]; const d = DOCTRINES[N.doc]; if (d) v *= d[kk] || 1; }   // Firepower / Protection, then the doctrine
        r[kk] = v; } c.v[u] = r; } }
  return c.v;
}
// the stats of the independents (st with o < 0)
const ST_NEU = (() => { const v = {}; for (const u of UT){ const r = {}; for (const kk of ['atk', 'def', 'spd', 'hp', 'rng']) r[kk] = UNITS[u][kk] || 0; v[u] = r; } return v; })();
// the stat nation o would have with research node id at level lv (the research screen's before and after); nothing is changed
function stIf(o, t, k, id, lv){ const N = S.nations[o], T = N.tech || (N.tech = {}), keep = T[id]; T[id] = lv; N.tv = (N.tv || 0) + 1; const v = st(o, t, k); if (keep === undefined) delete T[id]; else T[id] = keep; N.tv++; return v; }
const unlocked = (n, t) => !UNITS[t].tech || has(n, UNITS[t].tech);
// buildings knocked out by a precision strike (strike drone, armed UAV) work again after a while: S.bdis[p] = {<building>: hour it is back, ...},
// one entry per building type, so knocking out a second building keeps the first one down (old saves held a single {k, h}: converted on read)
const bdisOf = p => { const d = S.bdis && S.bdis[p]; if (d && typeof d.k === 'string'){ const o = {}; if (d.h > 0) o[d.k] = d.h; return S.bdis[p] = o; } return d; };
const bdis = (p, k) => { const d = bdisOf(p); return !!d && (d[k] || 0) > S.hour; };
const bdisH = (p, k) => { const d = bdisOf(p); if (!d) return 0; let h = 0; for (const b in d) if ((k == null || b === k) && d[b] - S.hour > h) h = d[b] - S.hour; return h; };
function knockOut(p, k, h){ const d = bdisOf(p) || ((S.bdis || (S.bdis = {}))[p] = {}); for (const b in d) if (d[b] <= S.hour) delete d[b]; d[k] = Math.max(S.hour + h, d[k] || 0); }
const GROUND_T = Object.keys(UNITS).filter(t => UNITS[t].cls === 'soft' || UNITS[t].cls === 'armored'), NAVAL_T = Object.keys(UNITS).filter(t => UNITS[t].cls === 'naval');
// the unit counts and health of a force, the hottest helpers of the rules: written out type by type (a named property is read many times faster than
// u[UT[i]]), in UT order, so every sum is the same as the loop's. Used only while the unit types are exactly these (UT_ROLL), else the loops
const UT_ROLL = UT.join(',') === 'inf,art,sam,maa,ifv,tank,jet,frig,sub,crui,mlrs,spec,carr,heli,drone,para,swarm,sdrone,jam,bomb,mpa,awacs,asf,stealth' + (NAVAL_CITIES ? ',mar' : '') + ',mrif,mgrd,mmad,mdrn' && GROUND_T.join(',') === 'inf,art,sam,maa,ifv,tank,mlrs,spec,para,jam' + (NAVAL_CITIES ? ',mar' : '') + ',mrif,mgrd,mmad,mdrn' && NAVAL_T.join(',') === 'frig,sub,crui,carr';
const count = UT_ROLL ? a => { const u = a.u; let s = 0, v; v = u.inf; if (v) s += v; v = u.art; if (v) s += v; v = u.sam; if (v) s += v; v = u.maa; if (v) s += v; v = u.ifv; if (v) s += v; v = u.tank; if (v) s += v; v = u.jet; if (v) s += v; v = u.frig; if (v) s += v; v = u.sub; if (v) s += v; v = u.crui; if (v) s += v; v = u.mlrs; if (v) s += v; v = u.spec; if (v) s += v; v = u.carr; if (v) s += v; v = u.heli; if (v) s += v; v = u.drone; if (v) s += v; v = u.para; if (v) s += v; v = u.swarm; if (v) s += v; v = u.sdrone; if (v) s += v; v = u.jam; if (v) s += v; v = u.bomb; if (v) s += v; v = u.mpa; if (v) s += v; v = u.awacs; if (v) s += v; v = u.asf; if (v) s += v; v = u.stealth; if (v) s += v; v = u.mar; if (v) s += v; v = u.mrif; if (v) s += v; v = u.mgrd; if (v) s += v; v = u.mmad; if (v) s += v; v = u.mdrn; if (v) s += v; return s; } : a => { const u = a.u; let s = 0; for (let i = 0; i < UT.length; i++){ const v = u[UT[i]]; if (v) s += v; } return s; };
const groundN = UT_ROLL ? a => { const u = a.u; let s = 0, v; v = u.inf; if (v) s += v; v = u.art; if (v) s += v; v = u.sam; if (v) s += v; v = u.maa; if (v) s += v; v = u.ifv; if (v) s += v; v = u.tank; if (v) s += v; v = u.mlrs; if (v) s += v; v = u.spec; if (v) s += v; v = u.para; if (v) s += v; v = u.jam; if (v) s += v; v = u.mar; if (v) s += v; v = u.mrif; if (v) s += v; v = u.mgrd; if (v) s += v; v = u.mmad; if (v) s += v; v = u.mdrn; if (v) s += v; return s; } : a => { const u = a.u; let s = 0; for (let i = 0; i < GROUND_T.length; i++){ const v = u[GROUND_T[i]]; if (v) s += v; } return s; };
const shipsN = UT_ROLL ? a => { const u = a.u; let s = 0, v; v = u.frig; if (v) s += v; v = u.sub; if (v) s += v; v = u.crui; if (v) s += v; v = u.carr; if (v) s += v; return s; } : a => { const u = a.u; let s = 0; for (let i = 0; i < NAVAL_T.length; i++){ const v = u[NAVAL_T[i]]; if (v) s += v; } return s; };
const shipsOnly = a => shipsN(a) > 0 && shipsN(a) === count(a);
// SHIPS NEVER ON LAND: a fleet may only be in a sea zone or docked in a PORT (a coastal city of its own or a friendly power); never in other land
// NAVAL CITY (rules/data.js NAVAL_CITIES): a coastal city, whoever holds it (the anchor on the map). Naval Yards are built only there (canBuildHere),
// ground forces board ships only in one of their own or a friend's (portOk) and land only at one (landOk, rules/movement.js), Marines excepted
const navalCity = v => { const P = G.P[v]; return !!P && !P.sea && !!P.coast && !!P.city; };
const portOk = (n, v) => G.P[v].sea || (navalCity(v) && (S.owner[v] === n || friendly(n, S.owner[v])));
// a ships-only force's place is lawful: water, or a port city on the coast (any owner: a captured port keeps its fleet until the next move). Used by dev spawn and the tests
const shipPlaceOk = p => { const P = G.P[p]; return !!P && (P.sea || (!!P.coast && !!P.city)); };
const ground = a => groundN(a) > 0;
const armyHP = UT_ROLL ? a => { const u = a.u; let s = 0, v; v = u.inf; if (v) s += v*UNITS.inf.hp; v = u.art; if (v) s += v*UNITS.art.hp; v = u.sam; if (v) s += v*UNITS.sam.hp; v = u.maa; if (v) s += v*UNITS.maa.hp; v = u.ifv; if (v) s += v*UNITS.ifv.hp; v = u.tank; if (v) s += v*UNITS.tank.hp; v = u.jet; if (v) s += v*UNITS.jet.hp; v = u.frig; if (v) s += v*UNITS.frig.hp; v = u.sub; if (v) s += v*UNITS.sub.hp; v = u.crui; if (v) s += v*UNITS.crui.hp; v = u.mlrs; if (v) s += v*UNITS.mlrs.hp; v = u.spec; if (v) s += v*UNITS.spec.hp; v = u.carr; if (v) s += v*UNITS.carr.hp; v = u.heli; if (v) s += v*UNITS.heli.hp; v = u.drone; if (v) s += v*UNITS.drone.hp; v = u.para; if (v) s += v*UNITS.para.hp; v = u.swarm; if (v) s += v*UNITS.swarm.hp; v = u.sdrone; if (v) s += v*UNITS.sdrone.hp; v = u.jam; if (v) s += v*UNITS.jam.hp; v = u.bomb; if (v) s += v*UNITS.bomb.hp; v = u.mpa; if (v) s += v*UNITS.mpa.hp; v = u.awacs; if (v) s += v*UNITS.awacs.hp; v = u.asf; if (v) s += v*UNITS.asf.hp; v = u.stealth; if (v) s += v*UNITS.stealth.hp; v = u.mar; if (v) s += v*UNITS.mar.hp; v = u.mrif; if (v) s += v*UNITS.mrif.hp; v = u.mgrd; if (v) s += v*UNITS.mgrd.hp; v = u.mmad; if (v) s += v*UNITS.mmad.hp; v = u.mdrn; if (v) s += v*UNITS.mdrn.hp; return s; } : a => { const u = a.u; let s = 0; for (let i = 0; i < UT.length; i++){ const t = UT[i], v = u[t]; if (v) s += v*UNITS[t].hp; } return s; };
const healthFrac = a => { const hp = armyHP(a); return hp ? 1 - UT.reduce((s, t) => s + a.w[t], 0)/hp : 0; };
// remaining strength against the force's recent peak (units lost count, not just wounds)
const strengthFrac = a => { const cur = effHP(a), pk = Math.max(a.peak || 0, cur); return pk ? cur/pk : 0; };
const power = a => { const u = a.u, V = a.owner < 0 ? ST_NEU : stRows(a.owner); let s = 0; if (UT_ROLL){ let v, r; v = u.inf; if (v){ r = V.inf; s += v*(r.atk + r.def)*r.hp/10; } v = u.art; if (v){ r = V.art; s += v*(r.atk + r.def)*r.hp/10; } v = u.sam; if (v){ r = V.sam; s += v*(r.atk + r.def)*r.hp/10; } v = u.maa; if (v){ r = V.maa; s += v*(r.atk + r.def)*r.hp/10; } v = u.ifv; if (v){ r = V.ifv; s += v*(r.atk + r.def)*r.hp/10; } v = u.tank; if (v){ r = V.tank; s += v*(r.atk + r.def)*r.hp/10; } v = u.jet; if (v){ r = V.jet; s += v*(r.atk + r.def)*r.hp/10; } v = u.frig; if (v){ r = V.frig; s += v*(r.atk + r.def)*r.hp/10; } v = u.sub; if (v){ r = V.sub; s += v*(r.atk + r.def)*r.hp/10; } v = u.crui; if (v){ r = V.crui; s += v*(r.atk + r.def)*r.hp/10; } v = u.mlrs; if (v){ r = V.mlrs; s += v*(r.atk + r.def)*r.hp/10; } v = u.spec; if (v){ r = V.spec; s += v*(r.atk + r.def)*r.hp/10; } v = u.carr; if (v){ r = V.carr; s += v*(r.atk + r.def)*r.hp/10; } v = u.heli; if (v){ r = V.heli; s += v*(r.atk + r.def)*r.hp/10; } v = u.drone; if (v){ r = V.drone; s += v*(r.atk + r.def)*r.hp/10; } v = u.para; if (v){ r = V.para; s += v*(r.atk + r.def)*r.hp/10; } v = u.swarm; if (v){ r = V.swarm; s += v*(r.atk + r.def)*r.hp/10; } v = u.sdrone; if (v){ r = V.sdrone; s += v*(r.atk + r.def)*r.hp/10; } v = u.jam; if (v){ r = V.jam; s += v*(r.atk + r.def)*r.hp/10; } v = u.bomb; if (v){ r = V.bomb; s += v*(r.atk + r.def)*r.hp/10; } v = u.mpa; if (v){ r = V.mpa; s += v*(r.atk + r.def)*r.hp/10; } v = u.awacs; if (v){ r = V.awacs; s += v*(r.atk + r.def)*r.hp/10; } v = u.asf; if (v){ r = V.asf; s += v*(r.atk + r.def)*r.hp/10; } v = u.stealth; if (v){ r = V.stealth; s += v*(r.atk + r.def)*r.hp/10; } v = u.mar; if (v){ r = V.mar; s += v*(r.atk + r.def)*r.hp/10; } v = u.mrif; if (v){ r = V.mrif; s += v*(r.atk + r.def)*r.hp/10; } v = u.mgrd; if (v){ r = V.mgrd; s += v*(r.atk + r.def)*r.hp/10; } v = u.mmad; if (v){ r = V.mmad; s += v*(r.atk + r.def)*r.hp/10; } v = u.mdrn; if (v){ r = V.mdrn; s += v*(r.atk + r.def)*r.hp/10; } } else for (let i = 0; i < UT.length; i++){ const t = UT[i], v = u[t]; if (v){ const r = V[t]; s += v*(r.atk + r.def)*r.hp/10; } } return s*(typeof moraleF === 'function' && S && S.armies ? moraleF(a) : 1); };
const landSpeed = a => Math.min(...UT.filter(t => a.u[t] > 0).map(t => st(a.owner, t, 'spd')), 99)*rMoveF(a.owner)*(1 + 0.15*cmdF(a, 'blitz'))*stackSpd(a, 'land');   // (stackSpd: over its limit (land count), slower)
const armyById = id => S.armies.find(a => a.id === id);
const nationName = o => o === NEUTRAL ? 'Independent' : o === SEA ? 'Open sea' : S.nations[o].name;
const placeOwner = p => G.P[p].sea ? 'Open sea' : S.owner[p] === NEUTRAL ? `${G.countries[G.P[p].country].name} · Independent` : S.nations[S.owner[p]].name;
// (in a tick: the set of standing capitals, kept until an owner, a capital or a nation's fall changes it: ownChanged, relChanged)
let CAPC = null;
const isCapital = p => { if (tickDepth === 0) return S.nations.some(n => n.alive && n.capital === p && S.owner[p] === n.id);
  if (CAPC === null || CAPC.S !== S || CAPC.o !== OWNV || CAPC.r !== RELV || CAPC.t !== tickSess){ const s = new Set(); for (const n of S.nations) if (n.alive && S.owner[n.capital] === n.id) s.add(n.capital); CAPC = {S, o:OWNV, r:RELV, t:tickSess, s}; }
  return CAPC.s.has(p); };
const dayOf = h => Math.floor(h/24) + 1;
function checkNation(n, by = NEUTRAL){
  const N = S.nations[n]; if (!N.alive) return;
  const cities = G.P.filter(p => S.owner[p.id] === n && p.city);
  if (!cities.length){
    N.alive = false; relChanged();
    const annex = by >= 0 && S.nations[by].alive && !isSated(by);   // (the nations world: a computer nation that has grown enough for now leaves the rest independent)
    // (the annexer's own home land among it comes back unoccupied, as on a capture)
    for (let p = 0; p < G.P.length; p++) if (S.owner[p] === n){ mercWreck(p, n); S.queue[p] = []; S.cons[p] = null;
      if (annex){ S.owner[p] = by; ownChanged(); S.occ[p] = S.home[p] === by ? null : S.hour; morCaptured(p, by); } else { S.owner[p] = NEUTRAL; ownChanged(); if (S.anx) delete S.anx[p]; addArmy(NEUTRAL, p, {inf:2}); } }
    for (const a of S.armies) if (a.owner === n){ mcasGone(a, by >= 0 && mcasFoe(n, by) ? by : null, 'collapse'); for (const t of UT) a.u[t] = 0; }   // (mcasGone: the casualties, rules/casualties.js)
    removeEmpty(); geoChanged();
    tellAll(me => n === me ? `${N.name} has fallen.` : annex ? `${N.name} has collapsed. ${S.nations[by].name} annexes its remaining land.` : `${N.name} has collapsed. Its land is now independent.`, me => n === me ? 'bad' : by === me ? 'good' : 'info');
  } else if (S.owner[N.capital] !== n){
    const home = cities.filter(c => S.home[c.id] === n);
    const nc = (home.length ? home : cities)[0];
    N.capital = nc.id; N.capHit = S.hour; nc.city = true; ownChanged();   // (a new city: the lookups by owner count it)
    for (const a of S.armies) if (a.owner === n) a.m = Math.max(0, (a.m ?? 80) - 15);
    tellAll(`${N.name} lost its capital and moved it to ${nc.cityName || nc.name}. Its income drops 40% for 14 days.`, me => n === me ? 'bad' : 'info', nc.id);
  }
}
// the provinces nation n holds, in province order: what for (let p = 0; p < G.P.length; p++) if (S.owner[p] === n) ... visits (a tick's lookup,
// rules/core.js: kept until an owner changes, ownChanged; the list is only read). Outside a tick it is made from S.owner every time
let OWNC = null;
function ownIndex(){ if (OWNC !== null && OWNC.S === S && OWNC.o === S.owner && OWNC.G === G && OWNC.v === OWNV && OWNC.t === tickSess) return OWNC;
  const by = new Map(); for (let p = 0; p < G.P.length; p++){ const o = S.owner[p]; let l = by.get(o); if (l === undefined) by.set(o, l = []); l.push(p); }
  return OWNC = {S, o:S.owner, G, v:OWNV, t:tickSess, by, sc:null}; }
function ownedBy(n){ if (tickDepth > 0){ const l = ownIndex().by.get(n); return l === undefined ? NONE : l; }
  const l = []; for (let p = 0; p < G.P.length; p++) if (S.owner[p] === n) l.push(p); return l; }
// a nation's victory points (VP): a city its level (1-7, rules/economy.js cityLv), any other land province 1 (owner 10 Dec 05:55; the +10 for each
// starting capital held is gone: the capital's extra level stands in for it)
function score(n){ if (tickDepth > 0 && !QM && n >= 0){ const O = ownIndex(); if (!O.sc){ const c = new Array(S.nations.length).fill(0); for (let p = 0; p < G.P.length; p++){ const o = S.owner[p]; if (o >= 0) c[o] += vpOf(p); }
    O.sc = c; } return O.sc[n] || 0; }   // (the same sums as below, for every nation at once)
  if (QM && n >= 0){ if (!QM.score){ const c = new Array(S.nations.length).fill(0); for (let p = 0; p < G.P.length; p++){ const o = S.owner[p]; if (o >= 0) c[o] += vpOf(p); }
    QM.score = c; } return QM.score[n] || 0; }
  let s0 = 0; for (let p = 0; p < G.P.length; p++) if (S.owner[p] === n) s0 += vpOf(p); return s0; }
const winShare = () => tiered() ? winShareFor(S.nations.length) : WIN_SHARE;
const coalCaps = () => tiered() ? Math.round(WIN_CAPS*1.5) : WIN_CAPS + 3;   // capitals a coalition needs together
const landNeed = n => tiered() ? Math.max(Math.ceil(scnLand()*winShare()), (N0 => N0 + Math.max(SCENARIOS[SCN].extra, Math.ceil(N0*TIER_WIN_UP)))(S.nations[n].prov0 || 0))
  : SCN === 'world' ? Math.max(Math.ceil(scnLand()*winShare()), (S.nations[n].prov0 || 0) + SCENARIOS[SCN].extra)
  : Math.max(Math.ceil(scnLand()*0.4), (S.nations[n].prov0In ?? S.nations[n].prov0 ?? 0) + SCENARIOS[SCN].extra);
const growth = n => score(n) - (S.nations[n].score0 || 0);
// THE WIN IN VICTORY POINTS (owner 10 Dec 05:55, CoN's way): one fixed VP limit for every nation alone (WIN_VP), a coalition's that limit times
// COAL_VP_F[its members] (2: 1.6 ... 5: 3.2; more count as 5). The nations world only (tiered); the classic world keeps the land rule.
// WIN_VP (owner 11 Dec 01:25, by proportion): 25% of the most the world's VP can grow to by day 25-30, every city growing at full morale (1% a
// day to its next level's floor; no Hospitals): 4,880 on day 25 and 4,917 on day 30, about 4,900, so 1,225 (docs/WIN-LIMITS-1211.md).
// A coalition: 1,960 with 2 members, 2,610 with 3, 3,271 with 4, 3,920 with 5 or more. Winning by holding starting capitals stays
let WIN_VP = 1225; const COAL_VP_F = [1, 1, 1.6, 2.13, 2.67, 3.2];
const vpWin = () => WIN_VP != null && tiered();
const winHeld = n => vpWin() ? score(n) : landHeld(n), winNeed = n => vpWin() ? WIN_VP : landNeed(n);
const coalNeed = (me, k) => vpWin() ? Math.ceil(WIN_VP*COAL_VP_F[Math.min(5, Math.max(2, k))]) : Math.ceil(landNeed(me)*1.8);
const coalHeld = B => B.members.reduce((s0, m) => s0 + winHeld(m), 0);
const capsHeld = n => S.nations.filter(N => S.owner[N.cap0] === n).length;
// the verdict for seat `me`, if the game is decided for it: S.over ('win' or 'lose') and S.overReason
function verdict(me){
  const mine = winHeld(me);
  if (!S.nations[me].alive) S.over = 'lose';
  else if (S.nations.every(n => n.id === me || !n.alive) || mine >= winNeed(me) || capsHeld(me) >= WIN_CAPS) S.over = 'win';
  else if ((B => B && (coalHeld(B) >= coalNeed(me, B.members.length) || B.members.reduce((s0, m) => s0 + capsHeld(m), 0) >= coalCaps()))(blocOf(me))){ S.over = 'win'; S.overReason = 'coalition'; }
  else if (Number.isFinite(DAY_LIMIT) && S.hour >= DAY_LIMIT*24){ const top = S.nations.filter(n => n.alive).sort((a, b) => growth(b.id) - growth(a.id))[0]; S.over = top.id === me ? 'win' : 'lose'; S.overReason = 'time'; }
  else { const rival = S.nations.find(n => n.id !== me && n.alive && (winHeld(n.id) >= winNeed(n.id) || capsHeld(n.id) >= WIN_CAPS)); if (rival){ S.over = 'lose'; S.overReason = rival.name; }
    else { const RB = blocs().find(B => !B.members.includes(me) && (B.members.reduce((s0, m) => s0 + capsHeld(m), 0) >= coalCaps() || (vpWin() && coalHeld(B) >= coalNeed(B.members[0], B.members.length)))); if (RB){ S.over = 'lose'; S.overReason = `the ${RB.name}`; } } }
}
// the game ends with the first seat's verdict (S.over is kept once per game: one seat today; a game with several seats needs one each).
// With no seat at all the game ends when a nation reaches the victory conditions: S.over 'end', S.overReason its name
function checkEnd(){
  if (S.over) return;
  quietly(() => { const L = seats(); for (const me of L){ verdict(me); if (S.over) break; }
    if (!L.length){ const top = S.nations.find(n => n.alive && (winHeld(n.id) >= winNeed(n.id) || capsHeld(n.id) >= WIN_CAPS)); if (top){ S.over = 'end'; S.overReason = top.name; }
      else if (vpWin()){ const TB = blocs().find(B => coalHeld(B) >= coalNeed(B.members[0], B.members.length)); if (TB){ S.over = 'end'; S.overReason = `the ${TB.name}`; } } } });
  if (S.over) IM.emit('over');
}
