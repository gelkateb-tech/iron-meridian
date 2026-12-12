// Iron Meridian rules: air. No DOM, canvas, window, storage, audio or camera in this file (node tools/split-lint.js checks it).
'use strict';
const AIR_SPEED = 2.5;                // hexes per hour for aircraft on missions
const AIR_RANGE = {jet:16, heli:6, drone:18, swarm:6, sdrone:20, bomb:34, mpa:22, awacs:18, asf:14, stealth:34};   // mission radius in hexes from the home airbase
const AIR_SPF = {bomb:0.6, stealth:0.67, mpa:0.85, awacs:0.85, sdrone:0.75, swarm:0.8};   // slower aircraft: share of AIR_SPEED
// UAV levels (research UAV I..V): vision radius on station (km, around the target point), loiter hours, range (hexes), stealth (share of air-defence hits that land), missile salvos per sortie
const UAV_LV = [null, {vis:250, loiter:12, range:18, stealth:1.0, salvos:0}, {vis:300, loiter:16, range:20, stealth:0.8, salvos:0}, {vis:350, loiter:20, range:22, stealth:0.6, salvos:0},
  {vis:400, loiter:20, range:22, stealth:0.6, salvos:1}, {vis:500, loiter:24, range:27, stealth:0.45, salvos:2}];
const UAV_TECH = ['u_drone', 'drone_g2', 'drone_g3', 'drone_g4', 'drone_g5'];   // UAV I is the Recon UAV's unlock; II to V are its generations
function uavLv(n){ if (n < 0 || !S || !S.nations[n]) return 1; let l = 0; for (const id of UAV_TECH){ if (has(n, id)) l++; else break; } return Math.max(1, l); }
const uavOf = n => { const L = UAV_LV[uavLv(n)], k = rUavSightK(n); return k === 1 ? L : {...L, vis:Math.round(L.vis*k)}; };   // Wide-Area Sensors: the view on station
const BOMB2_RANGE = 4;   // Strategic Bomber Upgrade: the Heavy Bomber reaches this many hexes farther (the node's own rng bonus)
// mission radius in hexes: the type's own, plus what research adds (Drop Tanks, Long-Range Tanks, Satellite Link ...: the rng bonus of st())
const airRangeT = (n, t) => t === 'drone' ? uavOf(n).range : (AIR_RANGE[t] || 12) + (n >= 0 ? st(n, t, 'rng') : 0);
const STRIKE = 8;                     // a strike delivers this many combat-hours of firepower
/* ---------------- Air power ---------------- */
const wingRange = a => Math.min(...UT.filter(t => a.u[t] && UNITS[t].cls === 'air').map(t => airRangeT(a.owner, t)), 99) + (a.air && a.air.base != null && G.P[a.air.base] && !G.P[a.air.base].sea ? Math.max(0, (S.bld[a.air.base].air || 0) - 1) : 0);
const isStriker = a => a.u.jet > 0 || a.u.heli > 0 || a.u.bomb > 0 || a.u.stealth > 0 || a.u.sdrone > 0 || a.u.swarm > 0;
const isDrone = a => a.u.drone > 0 && UT.every(t => t === 'drone' || !a.u[t]);
// swarm drones fly from truck launchers: any own city can host a swarm wing (field repairs only, see maintRate)
const swarmPad = (a, p) => a.u.swarm > 0 && UT.every(t => t === 'swarm' || !a.u[t]) && S.owner[p] === a.owner && G.P[p].city && !G.P[p].sea;
const AIR_T = UT.filter(t => UNITS[t].cls === 'air');
// a wing's aircraft type (wings hold one type; mixed old wings report the most numerous)
const wingT = a => { let b = null; for (const t of AIR_T) if (a.u[t] && (!b || a.u[t] > a.u[b])) b = t; return b || 'jet'; };
// a wing of Air Superiority Fighters alone: besides its patrols it may be sent to attack (want 'strike': airCheck), with ASF_ATTACK's numbers (rules/data.js)
const asfStrike = a => a.u.asf > 0 && AIR_T.every(t => t === 'asf' || !a.u[t]);
/* HARASSMENT (owner 2026-11-28: "it must be able to hit troops at sea in transports and armies on the move, like infantry marching towards
   you"). An ASF Attack hits the hostile forces counted in its target province or sea zone, standing OR on the move (provNow: a force marching a
   leg, sailing between sea zones, aboard ships, walking to a spot), not only the ones standing there as other strikes do (stationaryAt). Sent at
   one force (the tap on its counter: fly.foe, its id) it hits that force alone and follows it while it flies out (asfHome): the force marching
   or sailing on into the next province or sea zone takes the wing's target with it, while that stays within the wing's range; out of range, or
   gone (destroyed, in flight, no longer at war), the wing flies on to where it was going and hits whatever hostile forces it finds there. */
// the province (or sea zone) a force counts as in now: where it stands, or on a leg u -> v the one its spot lies in (rules/tick.js meetProv: u
// until it crosses into v; on a leg between land and sea, the sea end: aboard)
const provNow = a => a.to != null ? meetProv(a.at, a.to, armyXY(a)) : a.at;
// the hostile forces (of nations at war with o, or about to be: surprise) counted in p now, standing or on the move: what an ASF Attack may hit
const foesIn = (p, o, surprise = null) => S.armies.filter(b => (b.at === p || b.to === p) && !b.air && !b.fly && b.owner !== o && count(b) > 0 && (atWar(o, b.owner) || (surprise && surprise.includes(b.owner))) && provNow(b) === p);
// the force an ASF Attack was sent at (fly.foe), while it can still be hit: there, hostile, not in the air
const foeOf = a => { const f = a.fly, b = f && f.foe != null ? armyById(f.foe) : null; return b && count(b) > 0 && !b.air && !b.fly && b.owner !== a.owner && atWar(a.owner, b.owner) ? b : null; };
// the force an ASF Attack was sent at that the wing follows: foeOf, or one it could not identify when sent (fog of war: a '?' contact, perhaps of a
// nation at peace, which no strike will hit: the wing goes after it all the same, as it would after a hostile one, so its flight tells nothing)
const trailOf = a => { const b = foeOf(a); if (b) return b; const f = a.fly, c = f && f.foe != null ? armyById(f.foe) : null;
  return c && count(c) > 0 && !c.air && !c.fly && c.owner !== a.owner && !atWar(a.owner, c.owner) && !armyKnown(c, visibleSet(a.owner)) ? c : null; };
// what an ASF Attack hit, for its report: troops at sea, a force on the move, or forces (with their nation). known false: forces its nation has
// not identified (a '?' contact): no nation and no type, as a Strike Fighter's report on them ('Air strike on X')
const asfWhat = (defs, p, known = true) => { const b = defs[0], mv = defs.some(x => x.to != null || x.sail), sea = G.P[p].sea && defs.some(ground);
  if (!known) return `unidentified ${G.P[p].sea ? 'forces at sea' : mv ? 'forces on the move' : 'forces'}`;
  return `${b.owner >= 0 ? nationName(b.owner) + ' ' : ''}${sea ? 'troops at sea' : mv ? 'forces on the move' : 'forces'}`; };
// whether nation n has warships in sea zone p (standing or on the move there): its troops at sea are escorted (AT_SEA, rules/data.js)
const escortAt = (p, n) => !!G.P[p].sea && S.armies.some(b => b.owner === n && (b.at === p || b.to === p) && !b.air && !b.fly && shipsN(b) > 0 && provNow(b) === p);
// the wing follows its target force (fly.foe) while it flies out: to the province it counts in now, if that is within range (the share of the
// flight already flown is kept as distance: fly.t rescaled to the new leg). near: only a province next to the target (the strike hour)
function asfHome(a, near = false){ const f = a.fly, b = trailOf(a); if (!b) return false; const q = provNow(b); if (q === f.tgt) return true;
  if (near && !G.P[f.tgt].nbs.includes(q)) return false;
  const B = G.P[a.air.base], d0 = Math.max(1, hexDist(B.cc, G.P[f.tgt].cc)), d1 = Math.max(q === a.air.base ? 0 : 1, hexDist(B.cc, G.P[q].cc));
  if (d1 > wingRange(a)) return false;
  f.t = Math.min(f.ph === 'out' ? 0.999 : 1, f.t*d0/Math.max(1, d1)); f.tgt = q; return true; }
// a wing of Strike Fighters alone: besides its strikes it may fly a patrol (want 'patrol': the Patrol button, as in Conflict of Nations), over a
// province of any owner like an Air Superiority Fighter's, and fights the enemy aircraft there (capOver) with its own air-to-air numbers
const jetPatrol = a => a.u.jet > 0 && AIR_T.every(t => t === 'jet' || !a.u[t]);
// a wing's flight speed (hexes an hour): the slowest of its types, each AIR_SPEED times its share (AIR_SPF) times its research speed bonus (rAirSpdF:
// Supersonic Bomber +33%), read every hour, so a wing in flight speeds up the hour the step is done
const airSpdT = (n, t) => AIR_SPEED*(AIR_SPF[t] || 1)*rAirSpdF(n, t);
const wingSpd = a => { let v = Infinity; for (const t of AIR_T) if (a.u[t]){ const x = airSpdT(a.owner, t); if (x < v) v = x; } return (v < Infinity ? v : AIR_SPEED)*stackSpd(a); };   // (a wing over its stack limit flies slower)
const isFighterWing = b => b.u.asf > 0;   // (the Air Superiority Fighter; the Interceptor is gone, anti-air job 2)
// a wing that fights enemy aircraft from a patrol: the fighters, and a Strike Fighter wing on its Patrol order (jetPatrol)
const patrolFighter = b => isFighterWing(b) || (jetPatrol(b) && b.fly && b.fly.kind === 'patrol');
/* Strike wear and maintenance: every mission wears a wing's airframes, even unopposed: 3–6% per strike (more the farther it flies), patrols,
   orbits and loitering add 0.15% per hour aloft, rebasing 1%. Wear (a.air.wear, 0..WEAR_MAX) is repaired only on the ground at your own airbase
   (10% + 6% per airbase level a day; half while the base is knocked out or at an ally's base) or aboard your carrier (20% a day), and not during the
   rearm hours after a sortie (a.air.cd), so back-to-back strikes wear a wing down until it is stood down for maintenance. Worn wings fire
   weaker (moraleF) and take more damage (hurt); below 50% condition they need maintenance, below 20% they are grounded except to rebase. */
const WEAR_MAX = 0.85, WEAR_WARN = 0.5, WEAR_GROUND = 0.2;
const wingCond = a => a && a.air ? 1 - (a.air.wear || 0) : 1;
const wornWing = a => !!(a && a.air && wingCond(a) < WEAR_WARN);
function wearWing(a, kind, d, hrs = 0){ if (!a || !a.air || !count(a)) return 0; const T = wingT(a), r = Math.max(1, wingRange(a));
  let k = kind === 'rebase' ? 0.01 : (0.03 + 0.03*Math.min(1, d/r) + 0.0015*hrs)*(UNITS[T].dr ? 0.9 : isBmb(T) ? 1.15 : 1);
  a.air.wear = Math.min(WEAR_MAX, (a.air.wear || 0) + k); return k; }
// maintenance per day for a wing parked where it is (0: no repairs here)
function maintRate(a){ if (!a || !a.air || a.fly) return 0; if (a.air.car != null){ const cv = armyById(a.air.car); return cv && cv.u.carr > 0 && cv.owner === a.owner ? rDeckRate(a.owner) : 0; }
  const b = a.air.base, P = G.P[b]; if (!P || P.sea) return 0; const o = S.owner[b], L = S.bld[b].air || 0; if (!L && swarmPad(a, b)) return 0.12; if (!L || (o !== a.owner && !(o >= 0 && friendly(a.owner, o)))) return 0;
  return (0.1 + 0.06*L)*(o !== a.owner ? 0.5 : 1)*(bdis(b, 'air') ? 0.5 : 1); }
// own airbase (or carrier) in reach with the fastest repairs, for worn wings that sit where nothing repairs them
function maintBase(a){ const B = G.P[a.air.base], r = wingRange(a); let best = -1, bv = maintRate(a) + 0.03;
  for (const P of G.P){ if (P.sea || S.owner[P.id] !== a.owner || !S.bld[P.id].air || P.id === a.air.base || hexDist(B.cc, P.cc) > r || bdis(P.id, 'air')) continue; const v = 0.1 + 0.06*S.bld[P.id].air - hexDist(B.cc, P.cc)*0.002; if (v > bv){ bv = v; best = P.id; } }
  return best; }
const AEW_R = VIS_KM.aew/KM_HEX, MPA_R = 11;   // AWACS fighter-control cover (hexes: the same 500 km as what it sees, VIS_KM.aew, with the same radar research multipliers: rAewK) and maritime patrol attack radius (about 2,000 km); what the patrol SEES is VIS_KM.mpa (rules/vision.js)
/* AIR LANDING (owner 2026-12-09, part 7; docs/AIR-LANDING-1210.md). Aircraft are based, and land, only at an airfield: an Airbase (level I or
   more; the game's airfield is the Airbase building, which stands in cities only) of their own nation or a friend's (ally, right of passage), or
   aboard a carrier of their own. A wing of swarm drones alone may also stand at any own city (truck launchers: swarmPad). Every mission flies out
   from that base and back to it (airTick 'back'); a rebase order goes only to such a place (landWhy). A wing whose base stops being one (its
   Airbase wrecked to nothing, its city lost, the friendship over, its carrier sunk) moves to its nation's nearest own airbase, else its nearest
   carrier (airHome, rehome). With neither: on land no longer its nation's, or over the sea, it is lost, as before; in a city still its own it
   stays on the ground there, able only to rebase (an own city, never open land), until an airbase or carrier of its nation exists again. */
const airfieldOk = (n, p) => { const P = G.P[p]; if (!P || P.sea || !(S.bld[p].air > 0)) return false; const o = S.owner[p]; return o === n || (o >= 0 && friendly(n, o)); };
// whether wing a stands where it may: aboard its own carrier, at an airfield of its own or a friend's, or (swarm drones alone) at an own city
function baseOk(a){ if (a.air.car != null){ const cv = armyById(a.air.car); return !!cv && cv.u.carr > 0 && cv.owner === a.owner && count(cv) > 0; }
  return airfieldOk(a.owner, a.air.base) || swarmPad(a, a.air.base); }
// the nearest own airbase to province `from` (-1: none). (Before AIR LANDING a nation with none got its nearest city: that fallback is gone)
function nearestAirbase(n, from){
  let best = -1, bd = 1e9; for (const P of G.P){ if (S.owner[P.id] !== n || !S.bld[P.id].air || P.sea) continue; const d = hexDist(G.P[from].cc, P.cc); if (d < bd){ bd = d; best = P.id; } }
  return best;
}
// the nearest own city to `from` (-1: none): where a wing with no airfield anywhere waits on the ground (an old save's loose aircraft)
function ownCityNear(n, from){ let best = -1, bd = 1e9; for (const P of G.P){ if (S.owner[P.id] !== n || !P.city || P.sea) continue; const d = hexDist(G.P[from].cc, P.cc); if (d < bd){ bd = d; best = P.id; } } return best; }
// where wing a may go from province `from`: its nation's nearest airbase; for a swarm-drone wing, else its nearest own city; else its nation's
// nearest carrier ({p, car}; null: nowhere)
function airHome(a, from){ const nb = nearestAirbase(a.owner, from); if (nb >= 0) return {p:nb, car:null};
  if (a.u.swarm > 0){ let best = -1, bd = 1e9; for (const P of G.P){ if (!swarmPad(a, P.id)) continue; const d = hexDist(G.P[from].cc, P.cc); if (d < bd){ bd = d; best = P.id; } } if (best >= 0) return {p:best, car:null}; }
  let cv = null, bd = 1e9; for (const b of armiesOf(a.owner)) if (b.u.carr > 0 && count(b) > 0 && !b.air){ const d = hexDist(G.P[from].cc, G.P[b.at].cc); if (d < bd){ bd = d; cv = b; } }
  return cv ? {p:cv.at, car:cv.id} : null; }
// wing a's base becomes airHome(a, from); on the ground it is there at once. false: nowhere to go (nothing changed)
function rehome(a, from){ const h = airHome(a, from); if (!h) return false; a.air.base = h.p; a.air.car = h.car; if (!a.fly) atMove(a, h.p); return true; }
// why wing a may not land at p (its Rebase order), '' when it may
function landWhy(a, p){ const P = G.P[p], nm = P.cityName || P.name, only = 'aircraft land only at an Airbase (yours or an ally\'s) or aboard your carrier';
  if (p === a.air.base) return 'It is already based there.';
  if (P.sea) return carrierAt(a.owner, p) ? '' : `No carrier of yours in ${nm}: ${only}.`;
  if (swarmPad(a, p)) return '';
  const o = S.owner[p];
  if (!(S.bld[p].air > 0)) return `${nm} has no Airbase: ${only}.`;
  if (o !== a.owner && !(o >= 0 && friendly(a.owner, o))) return `${nm} is not yours or an ally's: ${only}.`;
  if (stationaryAt(p).some(b => count(b) > 0 && atWar(a.owner, b.owner))) return `Enemy forces are at ${nm}: no landing there until they are gone.`;
  return ''; }
function fixWings(){
  for (const a of S.armies.slice()){ if (a.owner < 0) continue;
    const airN = UT.reduce((s0, t) => s0 + (UNITS[t].cls === 'air' ? a.u[t] : 0), 0);
    if (a.air || !airN) continue;
    const w = addArmy(a.owner, a.at, {}); w.air = {base:a.at, cd:0};
    for (const t of UT) if (UNITS[t].cls === 'air'){ w.u[t] = a.u[t]; w.w[t] = a.w[t]; a.u[t] = 0; a.w[t] = 0; } w.m = a.m;
    if (!baseOk(w) && !rehome(w, a.at)){ const c = ownCityNear(a.owner, a.at); if (c >= 0){ w.air.base = c; atMove(w, c); } } }
  removeEmpty();
}
// old saves (AIR LANDING): a wing on the ground away from an airfield (a city with no Airbase, open land, the sea with no carrier) moves to its
// nation's nearest airbase or carrier, else waits at its nearest own city; with no city left it is lost. Each seat is told once
function landMigrate(){ const moved = new Map();
  for (const a of S.armies){ if (!a.air || a.fly || a.owner < 0 || !count(a) || !G.P[a.air.base] || baseOk(a)) continue;
    a.air.car = null; const from = a.air.base;
    if (!rehome(a, from)){ const c = G.P[from].city && !G.P[from].sea && S.owner[from] === a.owner ? from : ownCityNear(a.owner, from);
      if (c < 0){ for (const t of UT){ a.u[t] = 0; a.w[t] = 0; } continue; }
      a.air.base = c; if (a.at !== c) atMove(a, c); if (c === from) continue; }
    moved.set(a.owner, (moved.get(a.owner) || 0) + 1); }
  for (const [n, k] of moved) if (isSeat(n)) tell(n, `${k} air wing${k > 1 ? 's' : ''} moved to an airbase: aircraft are now based only at an Airbase or aboard a carrier.`, 'info', null);
  removeEmpty(); }
const carrierAt = (n, p) => armiesOf(n).find(b => b.at === p && b.to === null && b.u.carr > 0) || null;
function airMissionKind(a, p, want = null){
  if (want === 'rebase') return 'rebase';   // (the Rebase button: airCheck lets it go only where it may land, landWhy)
  if (want === 'strike' && asfStrike(a)) return 'strike';   // (the Attack button: airCheck says where it may)
  if (want === 'patrol' && jetPatrol(a)) return 'patrol';    // (a Strike Fighter's Patrol button: a patrol wherever it is sent, its own home airbase too)
  if (G.P[p].sea && carrierAt(a.owner, p)) return 'rebase';
  if (isDrone(a)) return S.owner[p] === a.owner && S.bld[p].air && p !== a.air.base ? 'rebase' : 'recon';
  { const T = wingT(a); if (T === 'awacs' || T === 'mpa'){ const o0 = S.owner[p]; return (o0 === a.owner || (o0 >= 0 && friendly(a.owner, o0))) && S.bld[p].air && p !== a.air.base ? 'rebase' : T === 'awacs' ? 'orbit' : 'hunt'; } }
  const o = S.owner[p], hostile = stationaryAt(p).some(b => atWar(a.owner, b.owner) && count(b) > 0);
  if (hostile) return isStriker(a) ? 'strike' : 'patrol';
  if ((o === a.owner || (o >= 0 && friendly(a.owner, o))) && (S.bld[p].air || swarmPad(a, p)) && p !== a.air.base) return 'rebase';
  if (isStriker(a)) return 'strike';
  return 'patrol';
}
// may wing a fly to p, and on what mission. surprise: the nations this order is allowed to attack without a war (the client passes the ones
// its player is about to confirm a surprise attack on); a strike on any other nation's land needs a war. want 'strike': the Attack order of an
// Air Superiority Fighter wing (asfStrike), allowed on hostile land or where hostile forces stand. want 'patrol': the Patrol order of a Strike
// Fighter wing (jetPatrol), allowed wherever an Air Superiority Fighter may patrol (no war needed: it strikes nothing). want 'rebase': the Rebase
// order, allowed only to a place where the wing may land (AIR LANDING: landWhy). A wing on the ground with no airfield under it (its Airbase
// wrecked, no other airbase or carrier of its nation anywhere) may only rebase
function airCheck(a, p, surprise = null, want = null, foe = null){
  { const w = stormAt(p) || stormAt(a.air.base); if (w && !a.fly) return {ok:false, why:`Grounded: ${w.kind === 'blizzard' ? 'a blizzard' : 'a storm'} over ${stormAt(p) ? (G.P[p].cityName || G.P[p].name) : 'the airbase'}. Wait for it to pass.`}; }
  const d = Math.max(p === a.air.base ? 0 : 1, hexDist(G.P[a.air.base].cc, G.P[p].cc)), r = wingRange(a);
  if (a.fly) return {ok:false, why:'This wing is already on a mission.'};
  if ((a.air.cd || 0) > 0) return {ok:false, why:`Rearming: ready in ${a.air.cd} h.`};
  if (!G.P[a.air.base].sea && bdis(a.air.base, 'air') && a.air.car == null) return {ok:false, why:`Grounded: the airbase was knocked out by a strike (${bdisH(a.air.base, 'air')} h).`};
  if (want === 'rebase'){ const why = landWhy(a, p); if (why) return {ok:false, why}; }
  if (p === a.air.base && isStriker(a) && want !== 'patrol' && !stationaryAt(p).some(b => atWar(a.owner, b.owner))) return {ok:false, why:'That is its home airbase.'};
  if (d > r) return {ok:false, why:`Out of range: ${Math.round(d*KM_HEX/10)*10} km, this wing reaches ${r*KM_HEX} km.`};
  const k = airMissionKind(a, p, want), o = S.owner[p];
  if (want === 'strike' && !isStriker(a) && !asfStrike(a)) return {ok:false, why:'This wing does not attack ground targets.'};
  if (want === 'patrol' && k !== 'patrol') return {ok:false, why:'This wing does not fly patrols.'};
  if (k !== 'rebase' && a.air.car == null && !baseOk(a)){ const B = G.P[a.air.base]; return {ok:false, why:`No airfield at ${B.cityName || B.name}: this wing can only rebase, to an Airbase (yours or an ally's) or your carrier.`}; }
  if (k !== 'rebase' && wingCond(a) < WEAR_GROUND) return {ok:false, why:`Grounded for maintenance: airframes at ${Math.round(wingCond(a)*100)}% condition. Repairs run at an airbase of yours or a carrier; rebasing is still possible.`};
  if (k === 'strike' && o >= 0 && o !== a.owner && !atWar(a.owner, o) && !(surprise && surprise.includes(o))) return {ok:false, why:`You are not at war with ${nationName(o)}.`};
  // (an ASF Attack: enemy forces there standing or on the move, foesIn; sent at one force, foe, that force must be there)
  if (k === 'strike' && want === 'strike' && foe != null){ const b = armyById(foe); if (!b || !count(b) || b.air || b.fly || b.owner === a.owner || provNow(b) !== p) return {ok:false, why:'That force is no longer there.'};
    if (!atWar(a.owner, b.owner) && !(surprise && surprise.includes(b.owner))){ if (armyKnown(b, visibleSet(a.owner))) return {ok:false, why:`You are not at war with ${nationName(b.owner)}.`};
      return {ok:true, kind:k, d, hours:Math.max(1, Math.ceil(d/wingSpd(a)))}; } }   // (a '?' contact of a nation at peace: the order is taken as on any other, naming no nation; the wing follows it, trailOf, and strikes only hostile forces)
  if (k === 'strike' && want === 'strike' && !(!G.P[p].sea && o >= 0 && o !== a.owner) && !foesIn(p, a.owner, surprise).length) return {ok:false, why:'No enemy forces there to attack.'};
  return {ok:true, kind:k, d, hours:Math.max(1, Math.ceil(d/wingSpd(a)))};
}
function orderAir(a, p, want = null, foe = null){
  const c = airCheck(a, p, null, want, foe); if (!c.ok){ refuse(a.owner, c.why); return false; }
  a.fly = {tgt:p, kind:c.kind, ph:'out', t:0, hrs:0}; if (foe != null && c.kind === 'strike' && asfStrike(a)) a.fly.foe = foe; return true;   // (foe: the force an ASF Attack was sent at, HARASSMENT)
}
// Return to base: a wing flying out turns back from where it is (as a storm abort does), one on station (patrol, orbit, watch, hunt, its hour over
// a strike) heads home now; then it lands and rearms as after any mission (airTick 'back'). A wing already on its way back is left as it is
function recallAir(a){ const f = a && a.air ? a.fly : null; if (!f || f.kind === 'drop' || f.ph === 'back') return false;
  f.t = f.ph === 'out' ? Math.max(0, 1 - f.t) : 0; f.ph = 'back'; visCache = null; return true; }
// a wing on the ground splits in two (half its aircraft, rounded down, form a new wing at the same base, with the same rearm hours, wear and morale)
function splitWing(a){ if (!a || !a.air || a.fly || count(a) < 2) return null; const t = wingT(a), n = a.u[t], k = Math.floor(n/2); if (!k || k >= n) return null;
  const b = addArmy(a.owner, a.at, {}); b.air = {base:a.air.base, cd:a.air.cd || 0}; for (const f of ['wear', 'car', 'mnt']) if (a.air[f] != null) b.air[f] = a.air[f];
  b.u[t] = k; b.w[t] = (a.w[t] || 0)*k/n; a.u[t] -= k; a.w[t] = Math.max(0, (a.w[t] || 0) - b.w[t]); b.m = a.m; return b; }
// a wing over its limit of 5 (aircraft in cards, a card of swarm drones counting once) split once into equal wings within it, at the same base or
// carrier (an old save, S.noBig: rules/state.js). Each new wing copies the base, carrier, rearm time, wear and maintenance; the aircraft that join
// when it lands (pend) stay with the first wing only (copied they would be doubled); morale is shared; wounds go with the aircraft. A wing in the air
// is not split now: it is marked (air.spl) and split the hour it lands (rules/air.js airTick, the flight home). Returns the new wings
function wingSplit(a){ if (!a || !a.air || !count(a)) return []; if (a.fly){ a.air.spl = 1; return []; } delete a.air.spl;
  const cards = [], z = stackSizes(a).air, need = Math.ceil(z/STACK_LIM.air); if (need < 2) return [];
  for (const t of AIR_T){ const n = a.u[t]; if (!n) continue; const k = rPack(a.owner >= 0 ? a.owner : 0, t); for (let i = 0; i < n; i += k) cards.push([t, Math.min(k, n - i)]); }
  const share = cards.map((c, i) => i % need), nm = a.owner >= 0 ? armyName(a) : null, out = [];
  for (let g = 1; g < need; g++){ const b = addArmy(a.owner, a.at, {}); b.air = {}; for (const f in a.air) if (f !== 'pend' && a.air[f] != null) b.air[f] = JSON.parse(JSON.stringify(a.air[f]));
    b.m = a.m; if (a.pos) b.pos = a.pos.slice(); if (nm) b.nm = `${nm} (${g + 1})`;
    cards.forEach(([t, k], i) => { if (share[i] !== g) return; const w = a.u[t] > 0 ? (a.w[t] || 0)*k/a.u[t] : 0; b.u[t] += k; b.w[t] += w; a.u[t] -= k; a.w[t] = Math.max(0, (a.w[t] || 0) - w); if (!a.u[t]) a.w[t] = 0; });
    out.push(b); }
  return out; }
// the wings Merge would join to a: yours, of a's one type, parked where it is (same base or carrier, on the ground); the page's Merge button reads it too
const mergeMates = a => !a || !a.air || a.fly ? [] : S.armies.filter(b => b !== a && b.owner === a.owner && b.air && !b.fly && b.at === a.at && (b.air.car ?? null) === (a.air.car ?? null) && count(b) && wingT(b) === wingT(a) && AIR_T.every(u => u === wingT(a) || !b.u[u]));
// they join it: the longer rearm time, the wear averaged by aircraft
function mergeWings(a){ let n = 0;
  for (const b of mergeMates(a)){ const na = count(a), nb = count(b), wr = ((a.air.wear || 0)*na + (b.air.wear || 0)*nb)/(na + nb); a.air.cd = Math.max(a.air.cd || 0, b.air.cd || 0); if (wr > 1e-4) a.air.wear = wr; else delete a.air.wear; if (b.air.mnt) a.air.mnt = b.air.mnt;
    merge(a, b); n++; }
  if (n) removeEmpty(); return n; }
const PARA_RANGE = 9;
const paraOnly = a => dropOnly(a);   // (Paratroopers, and Special Forces once they are Air-Transportable: rules/research.js)
function canDrop(a, p){ if (!paraOnly(a) || a.to !== null || a.fly) return {ok:false, why:'Only an idle force of Paratroopers (or air-transportable Special Forces) can be air-dropped.'};
  if (!S.bld[a.at].air || S.owner[a.at] !== a.owner) return {ok:false, why:'Air drops take off from a province with your airbase.'};
  if (G.P[p].sea) return {ok:false, why:'Cannot drop into the sea.'};
  const d = hexDist(G.P[a.at].cc, G.P[p].cc); if (d > dropRange(a)) return {ok:false, why:`Out of range: ${Math.round(d*KM_HEX/10)*10} km, drops reach ${dropRange(a)*KM_HEX} km.`};
  if (S.owner[p] >= 0 && S.owner[p] !== a.owner && !atWar(a.owner, S.owner[p])) return {ok:false, why:`You are not at war with ${nationName(S.owner[p])}.`};
  if (stormAt(p) || stormAt(a.at)) return {ok:false, why:'Grounded by a storm.'};
  return {ok:true, d, hours:Math.max(1, Math.ceil(d/AIR_SPEED))}; }
function orderDrop(a, p){ const c = canDrop(a, p); if (!c.ok){ refuse(a.owner, c.why); return false; } a.fly = {kind:'drop', from:a.at, tgt:p, t:0, dt:AIR_SPEED/Math.max(1, c.d)}; a.path = []; cue(a.owner, 'order'); return true; }
function dropTick(){ for (const a of S.armies){ const f = a.fly; if (!f || f.kind !== 'drop') continue; f.t += f.dt; if (f.t < 1) continue;
    // peace made while they flew (the same test as canDrop): the drop is called off, the force never left its airbase (MOV-6; Q8 answer A)
    { const o = S.owner[f.tgt]; if (o >= 0 && o !== a.owner && !atWar(a.owner, o)){ a.fly = null; if (a.spl){ delete a.spl; limitSplit(a, onWater(a), true); } if (isSeat(a.owner)) tell(a.owner, `Drop on ${G.P[f.tgt].cityName || G.P[f.tgt].name} called off: no longer at war with ${nationName(o)}. The paratroopers stay at ${G.P[a.at].cityName || G.P[a.at].name}.`, 'info', a.at); continue; } }
    // (the air defence below: each Mobile SAM takes 15% of the drop, each Mobile Anti-Air gun 8%, together at most 60%)
    const p = f.tgt, lossF = Math.min(0.6, stationaryAt(p).filter(b => atWar(a.owner, b.owner)).reduce((s0, b) => s0 + ((b.u.sam || 0)*0.15 + (b.u.mmad || 0)*MERC_AD*0.15 + (b.u.maa || 0)*0.08)*(b.u.sam || b.u.maa || b.u.mmad ? stackEffs(b).land : 0), 0));   // (Contract Air Defence: MERC_AD of a Mobile SAM; army efficiency as every ground unit)
    const dby = CAS.on && lossF > 0 ? byShare(stationaryAt(p).filter(b => mcasFoe(a.owner, b.owner)), b => ((b.u.sam || 0)*0.15 + (b.u.mmad || 0)*MERC_AD*0.15 + (b.u.maa || 0)*0.08)*stackEffs(b).land) : null;   // (the casualties: who shot the drop down)
    if (lossF > 0) for (const t of UT) if (a.u[t]){ const n = a.u[t], w0 = a.w[t], k = Math.round(a.u[t]*lossF); a.u[t] -= k; if (!a.u[t]) a.w[t] = 0; else a.w[t] = Math.min(a.w[t], a.u[t]*UNITS[t].hp*0.9); if (CAS.on) mcasStep(a, t, n, w0, dby, 'drop'); }   // (the wounds go with the units lost, as on every other loss)
    a.fly = null; a.from = f.from; a.froms = [f.from]; atMove(a, p); a.to = null; a.t = 0; a.path = []; a.legFrom = null; a.dest = null; a.pos = null; if (a.wp) delete a.wp; delete a.sail; a.m = Math.max(0, (a.m ?? 80) - 10); a.lastAt = null;
    if (a.spl){ delete a.spl; limitSplit(a, false, true); }   // (an old save's drop over 10 paratroopers, marked by rules/state.js noBigMigrate: split now they are down)
    IM.emit('fxDrop', a, p);
    if (isSeat(a.owner)) tell(a.owner, `Paratroopers landed at ${G.P[p].cityName || G.P[p].name}${lossF > 0 ? `, losing ${Math.round(lossF*100)}% to air defences` : ''}.`, lossF > 0.3 ? 'bad' : 'good', p); }
  removeEmpty(); }
function sideAV(armies, owner, scale){   // (se: army efficiency per force, the damage dealt: air wings over 5 cards, fleets and troops at sea over 5, ground forces over 10 units)
  const av = {soft:0, armored:0, air:0, naval:0}; for (const u of VSU_T) av[UK[u]] = 0;
  for (const a of armies){ const mf = moraleF(a), se = stackEffs(a); for (const t of UT){ if (!a.u[t]) continue; const base = a.u[t]*st(owner, t, 'atk')*K*scale*mf*se[DOM_T[t]]; for (const k of CLASSES) av[k] += base*multO(owner, t, k); for (const u of VSU_T) av[UK[u]] += base*multUO(owner, t, u); } }
  return av;
}
const avScale = (av, f) => { const r = {}; for (const k in av) r[k] = av[k]*f; return r; };
/* ---------------- V3 air: drones, air defence, fighter cover, AWACS, precision and bomber effects ----------------
   Drones (swarm, UAV, strike drone) run a gauntlet before they reach a target: hostile jammers (own province full, neighbours 60%), SAMs
   (neighbours 35%), Mobile Anti-Air guns (own province only), warships and, against swarms, ordinary guns get shots; each kind has a kill chance per drone kind (AD_PK) and a number of
   engagements per unit (AD_CAP). Jammers also blunt the damage of the drones that get through. Swarm survivors saturate the air defence
   (army.sat, 0..0.75, decays 4%/h): saturated SAMs and jammers fire that much less at everything that follows, manned jets included. */
const AD_PK = {jam:{swarm:0.5, uav:0.35, sdrone:0.18}, sam:{swarm:0.6, uav:0.22, sdrone:0.32}, maa:{swarm:0.35, uav:0.12, sdrone:0.2}, ship:{swarm:0.12, uav:0.15, sdrone:0.2}, gun:{swarm:0.04, uav:0.02, sdrone:0}};
const AD_CAP = {jam:3, sam:2, maa:2, ship:1.5, gun:1};
const AD_K = ['jam', 'sam', 'maa', 'ship', 'gun'];   // (the kinds of air defence in the gauntlet)
// (army efficiency: each force's guns, jammers, SAMs and warships shoot at limit ÷ size of their count when it is over its limit, stackEffs: an army of
// 20 SAMs fires like 10, the same as everywhere else the force deals damage)
// (the Mobile Anti-Air gun covers its own province only, Gun-Missile System x1.25: rMaaF)
function adAround(p, o){ const r = {jam:0, sam:0, maa:0, ship:0, gun:0, armies:[]}, sea = G.P[p].sea;
  for (const b of stationaryAt(p)){ if (!atWar(o, b.owner) || !count(b)) continue; const se = stackEffs(b), f = 1 - (b.sat || 0), fl = f*se.land, fs = f*se.sea;
    const mad = b.u.mmad || 0;   // Contract Air Defence: MERC_AD of a Mobile SAM (no research upgrades; MERCENARIES 3.1); army efficiency (se.land) as every ground unit
    r.jam += (b.u.jam || 0)*fl*rJamF(b.owner); r.sam += ((b.u.sam || 0) + mad*MERC_AD)*fl; r.maa += (b.u.maa || 0)*fl*rMaaF(b.owner); r.ship += ((b.u.frig || 0) + 0.6*(b.u.crui || 0) + 0.6*(b.u.carr || 0))*fs; r.gun += Math.max(0, groundN(b) - (b.u.jam || 0) - (b.u.sam || 0) - (b.u.maa || 0) - mad)*0.15*se.land; r.armies.push(b); }
  for (const v of G.P[p].nbs) for (const b of stationaryAt(v)){ if (!atWar(o, b.owner) || !count(b)) continue; const f = 1 - (b.sat || 0), sh = G.P[v].sea && !sea ? 0.5 : sea && G.P[v].sea ? 0.35 : 0;
    if (!b.u.jam && !b.u.sam && !b.u.mmad && !(sh && shipsN(b))) continue; const se = stackEffs(b), fl = f*se.land, fs = f*se.sea;
    r.jam += (b.u.jam || 0)*0.6*fl*rJamF(b.owner); r.sam += ((b.u.sam || 0)*rSamNear(b.owner) + (b.u.mmad || 0)*MERC_AD*0.35)*fl; r.ship += ((b.u.frig || 0) + 0.6*(b.u.crui || 0))*sh*fs; r.armies.push(b); }
  return r; }
// drones of wing a over province p face the hostile air defence there; k = how much of a full pass (1 = strike run, ~0.08 = one hour loitering)
function droneAD(a, p, k = 1){ const o = a.owner, ad = adAround(p, o), N = count(a); let lost = 0; if (!N) return {lost, jam:ad.jam, ad}; const tk = stackTakes(a).air;   // (a wing over its limit of 5 cards is hit harder: army efficiency, the air defence's kills × size ÷ 5)
  for (const t of UT){ const n = a.u[t], c = UNITS[t].dr; if (!n || !c) continue; const stl = t === 'drone' ? uavOf(o).stealth : rAdF(o, t), sh = n/N;
    let E = 0; for (const s0 of AD_K) E += ad[s0]*AD_CAP[s0]*AD_PK[s0][c];
    // E: kills the air defence scores on a small raid. A swarm loses more drones the bigger it is, but a falling share (the defence saturates):
    // n·(1 − e^(−E/max(6, 2.5√n))), so a swarm three times the size loses about 1.7× as many, not the same number. UAVs and strike drones: E itself.
    E *= stl*sh*k*tk; const kills = Math.min(n*0.95, (c === 'swarm' ? n*(1 - Math.exp(-E/Math.max(6, 2.5*Math.sqrt(n)))) : E)*(0.8 + rng()*0.4)); let whole = Math.floor(kills); if (rng() < kills - whole) whole++; whole = Math.min(n, whole);
    const w0 = a.w[t]; a.u[t] -= whole; lost += whole; if (!a.u[t]) a.w[t] = 0; else a.w[t] = Math.min(a.w[t], a.u[t]*UNITS[t].hp*0.9);
    if (CAS.on && whole > 0) mcasStep(a, t, n, w0, byShare(ad.armies, count), 'ad');   // (the casualties, rules/casualties.js)
    if (whole > 0){ const by = byShare(ad.armies, count); if (by !== null) IM.emit('kill', by, a, t, whole, 'ad'); } }   // (the XP: rules/combat.js hitBy)
  return {lost, jam:ad.jam, ad}; }
function saturate(ad, n){ if (n <= 0) return; for (const b of ad.armies){ const u = (b.u.sam || 0) + (b.u.jam || 0) + (b.u.maa || 0) + (b.u.mmad || 0); if (!u) continue; b.sat = Math.min(0.75, (b.sat || 0) + 0.12*n/Math.max(1, u)); } }
// AWACS coverage of nation n and its allies (provinces under an orbiting early-warning aircraft), cached per hour
let AEWC = {h:-1, S:null, m:new Map()};
function aewCover(n){ const kp = keep(); if (kp && (AEWC.h !== S.hour || AEWC.S !== S)){ AEWC = {h:S.hour, S, m:new Map()}; } let c = AEWC.h === S.hour && AEWC.S === S ? AEWC.m.get(n) : undefined; if (c) return c; c = new Set();
  for (const b of S.armies) if (b.fly && b.fly.kind === 'orbit' && b.fly.ph === 'over' && b.u.awacs && (b.owner === n || (b.owner >= 0 && n >= 0 && rel(n, b.owner).st === 'ally'))) for (const q of nearList(b.fly.tgt, rAewR(b.owner))) c.add(q);
  if (kp) AEWC.m.set(n, c); return c; }
// hostile fighter patrols able to engage over p: Air Superiority Fighters and Strike Fighters on patrol (jetPatrol), over the province they patrol
// and its neighbours (the Interceptor's own-province-only patrol went with it, anti-air job 2)
function capOver(p, o){ return S.armies.filter(b => b.fly && b.fly.ph === 'patrol' && b.owner !== o && atWar(o, b.owner) && patrolFighter(b) && count(b) && (b.fly.tgt === p || G.P[b.fly.tgt].nbs.includes(p))); }
function dogfight(a, cap, p, scale){ const o = a.owner, mine = effHP(a), theirs = cap.reduce((s0, b) => s0 + effHP(b), 0), aw = n => aewCover(n).has(p) ? rAewF(n) : 1;
  const va = sideAV([a], o, scale*(0.8 + rng()*0.4)*aw(o)), vb = {};
  for (const b of cap){ const v = sideAV([b], b.owner, scale*(0.8 + rng()*0.4)*aw(b.owner)); for (const k in v) vb[k] = (vb[k] || 0) + v[k]; }
  hitBy(byShare(cap, effHP), 'air', () => hurt(a, vb, 1/Math.max(1, mine))); hitBy(o, 'air', () => { for (const b of cap) hurt(b, va, 1/Math.max(1, theirs)); }); }
// what air raids did to each nation lately (drives the AI's counter-buys): S.airHit[n] = {drone, bomb, air}, decays daily
function noteHit(n, t, p = -1){ if (n < 0) return; const H = (S.airHit || (S.airHit = {}))[n] || (S.airHit[n] = {drone:0, bomb:0, air:0}); H[UNITS[t] && UNITS[t].dr ? 'drone' : isBmb(t) ? 'bomb' : 'air'] += 1;
  if (isBmb(t) && p >= 0) (H.bp || (H.bp = {}))[p] = S.hour; }   // H.bp: where bombers struck lately (fighter patrols go there)
const BLD_VAL = {silo:5, air:4, fac:4, yard:3, arms:2.5, rec:1.2, fort:1.5, merc:2, hosp:1.5, fhosp:0.5};   // (fort: the Bunker; merc: the Mercenary Outpost; hosp, fhosp: the Hospital and the Field Hospital, low: not what a strike goes for first)
const bestBld = p => BK.filter(k => S.bld[p][k] > 0 && !bdis(p, k)).sort((x, y) => BLD_VAL[y]*(1 + 0.2*S.bld[p][y]) - BLD_VAL[x]*(1 + 0.2*S.bld[p][x]))[0] || null;
// precision hit: the most valuable building is knocked out for hrs (and with probability pLevel loses a level). A Bunker there shields the other
// buildings (bldHit; a knock-out is cut by its shield); a hit on the bunker itself is told to its owner only (the text returned is for everyone)
function preciseHit(p, pLevel, hrs){ const k = bestBld(p); if (!k) return '';
  if (rng() < pLevel){ const r = bldHit(p, k); bunkerNews(p, [r], 'Precision strike'); return r.bunker || r.shielded ? '' : `${BUILD[k].name} lost a level`; }
  if (k === 'fort'){ knockOut(p, k, hrs); if (isSeat(S.owner[p])) tell(S.owner[p], `Precision strike at ${G.P[p].cityName || G.P[p].name}: your Bunker is knocked out for ${hrs} h.`, 'bad', p); return ''; }
  const h = Math.max(1, Math.round(hrs*(1 - bunkerShield(p)))); knockOut(p, k, h); return `${BUILD[k].name} knocked out for ${h} h`; }
// bombers wreck building levels (and any construction) in proportion to the bombers over the target and their bomb load (f: 1 Heavy Bomber, 0.6 Stealth Bomber)
// (each hit goes through bldHit: a Bunker takes its own on its health and shields the others; the text returned, for the attacker and the defender,
// names only the levels wrecked, never the bunker: its owner hears of it on its own, bunkerNews)
function bombBuildings(p, n, f = 1){ let lv = Math.min(4, Math.floor(n*0.75*f + rng())); const hit = [], rs = [];
  if (S.cons[p] && rng() < 0.5){ if (S.cons[p].k === 'fort' && isSeat(S.owner[p])) tell(S.owner[p], `Bombers wrecked the Bunker going up at ${G.P[p].cityName || G.P[p].name}.`, 'bad', p); else hit.push('construction'); S.cons[p] = null; }
  while (lv-- > 0){ const ks = BK.filter(k => S.bld[p][k] > 0); if (!ks.length) break; const w = ks.map(k => BLD_VAL[k]*S.bld[p][k]), tot = w.reduce((x, y) => x + y, 0); let r = rng()*tot, k = ks[0]; for (let i = 0; i < ks.length; i++){ r -= w[i]; if (r <= 0){ k = ks[i]; break; } }
    const h = bldHit(p, k); rs.push(h); if (h.lost && !h.bunker) hit.push(BUILD[k].name); }
  bunkerNews(p, rs, 'Bombing raid');
  return hit.length ? `wrecked ${hit.join(', ')}` : ''; }
// how much harder a bomber hits the troops sheltering in a city: +50% for the Heavy Bomber, +25% for the Stealth Bomber
const bombCityF = t => t === 'stealth' ? 1.25 : 1.5;
// a force whose air defence fires at loitering wings and at bombers before they drop: Mobile SAMs, Mobile Anti-Air guns, frigates, cruisers
const aaFirer = b => (b.u.sam || 0) + (b.u.maa || 0) + (b.u.mmad || 0) + (b.u.frig || 0) + (b.u.crui || 0) > 0;   // (mmad: Contract Air Defence, MERCENARIES 3.1)
// return fire of the defenders' air defence at a manned wing (saturated SAMs fire less)
function aaFire(a, defs, scale){ const aa = {}; for (const b of defs){ const v = sideAV([b], b.owner, scale*(0.8 + rng()*0.4)*(1 - (b.sat || 0))); for (const k in v) aa[k] = (aa[k] || 0) + v[k]; }
  aa.soft = aa.armored = aa.naval = 0; hitBy(byShare(defs, count), 'ad', () => hurt(a, aa, 1/Math.max(1, effHP(a)))); }
// armed UAV (level IV+): one salvo of light missiles at hostile forces in p (and sometimes a building), after running the air defence
function uavSalvo(a, p){ const o = a.owner, n0 = count(a), r = droneAD(a, p, 0.5), where = G.P[p].cityName || G.P[p].name; if (!count(a)) return;
  const defs = stationaryAt(p).filter(b => atWar(o, b.owner) && count(b) > 0); let bn = '';
  if (S.owner[p] >= 0 && S.owner[p] !== o && atWar(o, S.owner[p]) && rng() < (uavLv(o) >= 5 ? 0.35 : 0.2)) bn = preciseHit(p, 0, 12);
  if (!defs.length && !bn) return; let dealt = 0, killed = 0;
  if (defs.length){ const h0 = defs.reduce((s0, b) => s0 + effHP(b), 0), u0 = defs.reduce((s0, b) => s0 + count(b), 0), av = avScale(sideAV([a], o, STRIKE*0.6*(0.8 + rng()*0.4)), 1/(1 + 0.3*r.jam)), tot = defs.reduce((s0, b) => s0 + armyHP(b), 0) || 1;
    hitBy(o, 'strike', () => { for (const b of defs) hurt(b, av, bunkerF(b, p)/tot*atSeaF(p, b, escortAt(p, b.owner))); }); dealt = Math.round(h0 - defs.reduce((s0, b) => s0 + effHP(b), 0)); killed = u0 - defs.reduce((s0, b) => s0 + count(b), 0); noteHit(defs[0].owner, 'drone'); }
  fxAt('strike', p, {}, o); if (dealt > 0) fxAt('dmg', p, {text:`−${dealt}`, color:'#ffb27a', dy:-40}, o);
  if (isSeat(o)){ tell(o, `UAV missiles over ${where}: ${dealt} damage${killed ? `, ${killed} unit${killed > 1 ? 's' : ''} destroyed` : ''}${bn ? ', ' + bn : ''}${r.lost ? `; ${r.lost} UAV lost to air defence` : ''}.`, dealt || bn ? 'good' : 'info', p); bump(o, 'unitsKilled', killed); }
  for (const me of seatsBut(o)) if (defs.some(b => b.owner === me) || (bn && S.owner[p] === me)) tell(me, `${nationName(o)} armed UAV fired on ${where}: ${dealt} damage${bn ? ', ' + bn : ''}.`, 'bad', p);
  removeEmpty(); }
// maritime patrol: attack the hostile ships (subs first) in the target sea zone or the zones next to it; their guns fire back
function mpaHunt(a, p){ const o = a.owner, zones = G.P[p].sea ? [p, ...G.P[p].nbs.filter(v => G.P[v].sea)] : G.P[p].nbs.filter(v => G.P[v].sea);
  let best = -1, bs = 0; for (const z of zones){ const sc = stationaryAt(z).filter(b => atWar(o, b.owner) && shipsN(b)).reduce((s0, b) => s0 + power(b)*(b.u.sub ? 2 : 1), 0); if (sc > bs){ bs = sc; best = z; } }
  if (G.P[p].sea || best >= 0) tradeAirRaid(o, best >= 0 ? best : p, power(a));   // the patrol also hunts convoys on trade routes here
  if (best < 0) return; const defs = stationaryAt(best).filter(b => atWar(o, b.owner) && shipsN(b) && count(b)), h0 = defs.reduce((s0, b) => s0 + effHP(b), 0), u0 = defs.reduce((s0, b) => s0 + count(b), 0), subs0 = defs.reduce((s0, b) => s0 + (b.u.sub || 0), 0);
  const av = sideAV([a], o, STRIKE*0.4*(0.8 + rng()*0.4)), tot = defs.reduce((s0, b) => s0 + armyHP(b), 0) || 1; hitBy(o, 'strike', () => { for (const b of defs) hurt(b, av, 1/tot); });
  aaFire(a, defs, 1);
  const dealt = Math.round(h0 - defs.reduce((s0, b) => s0 + effHP(b), 0)), killed = u0 - defs.reduce((s0, b) => s0 + count(b), 0), subsK = subs0 - defs.reduce((s0, b) => s0 + (b.u.sub || 0), 0);
  fxAt('strike', best, {}, o); if (dealt > 0) fxAt('dmg', best, {text:`−${dealt}`, color:'#ffb27a', dy:-40}, o);
  if (isSeat(o)){ tell(o, `Maritime patrol attacked ships in ${G.P[best].name}: ${dealt} damage${killed ? `, ${killed} sunk${subsK ? ` (${subsK} submarine${subsK > 1 ? 's' : ''})` : ''}` : ''}.`, killed ? 'good' : 'info', best); bump(o, 'unitsKilled', killed); }
  for (const me of seatsBut(o)) if (defs.some(b => b.owner === me)){ tell(me, `${nationName(o)} patrol aircraft attacked your ships in ${G.P[best].name}: ${dealt} damage${killed ? `, ${killed} lost` : ''}.`, 'bad', best); bump(me, 'unitsLost', killed); }
  removeEmpty(); }
// one hour of loitering (UAV over its target, AWACS orbit, maritime patrol): exposed to the air defence below and to hostile fighter patrols
function loiterHour(a){ const f = a.fly, p = f.tgt, o = a.owner, n0 = count(a);
  if (a.u.drone) droneAD(a, p, 0.08);
  else { const defs = stationaryAt(p).filter(b => atWar(o, b.owner) && count(b) && aaFirer(b)); if (defs.length) aaFire(a, defs, 0.3); }
  const cap = count(a) ? capOver(p, o) : []; if (cap.length) dogfight(a, cap, p, 1);
  const lost = n0 - count(a);
  if (lost > 0){ if (isSeat(o)) tell(o, `${armyName(a)} lost ${lost} aircraft over ${G.P[p].cityName || G.P[p].name}${cap.length ? ' to enemy fighters' : ' to air defence'}.`, 'bad', p);
    for (const me of seatsBut(o)) if (cap.some(b => b.owner === me) || stationaryAt(p).some(b => b.owner === me)) tell(me, `Your ${cap.some(b => b.owner === me) ? 'fighters' : 'air defence'} shot down ${lost} ${nationName(o)} ${UNITS[wingT(a)].name}${lost > 1 ? 's' : ''} near ${G.P[p].cityName || G.P[p].name}.`, 'good', p); } }
function resolveStrike(a, p){
  const o = a.owner, T = wingT(a), asfA = asfStrike(a) && !ASF_ATTACK.links;   // (an Air Superiority Fighter's Attack hits the forces only: ASF_ATTACK, rules/data.js)
  if (isDrone(a)) return;
  if (G.P[p].sea && !asfA) tradeAirRaid(o, p, power(a)*0.8);   // strikes on a sea zone also hit the convoys on its trade routes
  const where = G.P[p].cityName || G.P[p].name, n00 = count(a);
  // enemy fighters patrolling over the target (Air Superiority Fighters and fighters under AWACS also over its neighbours) intercept first
  const cap = capOver(p, o);
  if (cap.length){ dogfight(a, cap, p, 2);
    fxAt('dmg', p, {text:'dogfight', color:'#f3ead2', dy:-34}, o);
    for (const me of seats()) if (o === me || cap.some(b => b.owner === me)) tell(me, `Dogfight over ${where}: ${o === me ? `your ${UNITS[T].dr ? 'drones were' : 'strike was'} intercepted (${n00 - count(a)} lost)` : `your fighters intercepted an enemy ${(T === 'awacs' ? 'AWACS' : UNITS[T].name.toLowerCase())} raid (${n00 - count(a)} shot down)`}.`, 'info', p);
    if (isBmb(T) && count(a) && count(a) <= n00*0.5){ if (isSeat(o)) tell(o, `Your bombers jettisoned their loads over ${where} and turned back.`, 'bad', p); if (S.owner[p] !== o && isSeat(S.owner[p])) tell(S.owner[p], `Your fighters broke up a ${nationName(o)} bomber raid on ${where}.`, 'good', p); removeEmpty(); return; } }
  if (!count(a)) { removeEmpty(); return; }
  // drones run the gauntlet of jammers, SAMs and guns before they reach the target; jamming also blunts the survivors
  let jamF = 1, adLost = 0;
  if (UNITS[T].dr){ const r = droneAD(a, p, 1); adLost = r.lost; jamF = 1/(1 + (UNITS[T].dr === 'sdrone' ? 0.15 : 0.3)*r.jam);
    if (r.lost > 0) IM.emit('fxAD', {a, p, T, by:o, lost:r.lost, ids:r.ad.armies.map(b => b.id), owner:S.owner[p]});   // (for the client's effects: the drones air defence shot down, and by whom)
    if (T === 'swarm') saturate(r.ad, count(a));
    if (!count(a)){ if (isSeat(o)) tell(o, `Your ${UNITS[T].name}s were all shot down over ${where} by ${r.jam >= r.ad.sam ? 'jammers' : 'air defence'}.`, 'bad', p);
      for (const me of seatsBut(o)) if (S.owner[p] === me || r.ad.armies.some(b => b.owner === me)) tell(me, `Air defences destroyed ${artA(nationName(o))} ${UNITS[T].name.toLowerCase()} raid on ${where} (${adLost} downed).`, 'good', p);
      fxAt('dmg', p, {text:'shot down', color:'#9fd2ff', dy:-34}, o); removeEmpty(); return; } }
  // the forces struck: the hostile forces standing there; an ASF Attack (HARASSMENT) also hits those on the move there (foesIn), and one sent at a
  // force (fly.foe) hits that force alone while it is there. foes: every hostile force counted there (their air defence fires on the ASF)
  const city = G.P[p].city, asfK = asfStrike(a) && a.fly && a.fly.kind === 'strike', foes = asfK ? foesIn(p, o) : null, tgtF = asfK ? foeOf(a) : null, tgtHere = !!tgtF && foes.includes(tgtF);
  const defs = asfK ? (tgtHere ? [tgtF] : foes) : stationaryAt(p).filter(b => atWar(o, b.owner) && count(b) > 0);
  const fb0 = asfK && a.fly.foe != null ? armyById(a.fly.foe) : null, missed = asfK && a.fly.foe != null && !tgtHere ? (fb0 && count(fb0) ? (!fb0.air && !fb0.fly && provNow(fb0) === p && fb0.owner !== o && !atWar(o, fb0.owner) ? 'the contact it was sent at was not hostile' : 'the force it was sent at had moved out of reach') : 'the force it was sent at was gone') : '';
  // bombers run the target's air defence on the way in: only the survivors drop (the rest of the fire comes after the drop)
  const BF = rBombF(a.owner, T);   // bomb load: 1 Heavy Bomber, 0.6 Stealth Bomber, 0 anything else
  let preLost = 0; if (BF){ const aaD = defs.filter(aaFirer); if (aaD.length){ const b0 = count(a); aaFire(a, aaD, 1.2); preLost = b0 - count(a);
      if (!count(a)){ if (isSeat(o)) tell(o, `Your bombers were all shot down over ${where} before they could drop.`, 'bad', p); if (S.owner[p] !== o && isSeat(S.owner[p])) tell(S.owner[p], `Your air defence shot down ${artA(nationName(o))} bomber raid on ${where} before it could drop.`, 'good', p); removeEmpty(); return; } } }
  // (checked again over the target: the land is hurt only where it is hostile, an enemy's or nobody's, or where enemy forces stand)
  const landHit = S.owner[p] < 0 || (S.owner[p] !== o && atWar(o, S.owner[p])) || defs.length > 0;
  if (landHit && !asfA) warDamage(p, BF ? (city ? 6 : 3)*BF*a.u[T] : 5);
  const enemyLand = S.owner[p] >= 0 && S.owner[p] !== o && atWar(o, S.owner[p]);
  let bnote = '';
  if (enemyLand){ if (BF) bnote = bombBuildings(p, a.u[T], BF); else if (T === 'sdrone') bnote = preciseHit(p, a.u.sdrone >= 2 ? 0.35 : 0.15, rKoHours(a.owner)); if (bnote) noteHit(S.owner[p], T, p); }
  const cut = landHit && !asfA && S.owner[p] !== o && !(S.owner[p] >= 0 && rel(o, S.owner[p]).st === 'ally') ? damageLinks(p, LINK_DMG.strike) : 0;
  if (cut && !defs.length) for (const me of new Set([o, S.owner[p]])) if (isSeat(me)) tell(me, o === me ? `Strike on ${G.P[p].cityName || G.P[p].name} cut ${cut} road and rail link${cut > 1 ? 's' : ''} for ${LINK_DMG.strike} h.` : `${nationName(o)} bombed the roads and railways at ${G.P[p].cityName || G.P[p].name}: ${cut} link${cut > 1 ? 's' : ''} out for ${LINK_DMG.strike} h.`, o === me ? 'good' : 'bad', p);
  const label = T === 'stealth' ? 'Stealth raid' : BF ? 'Bombing raid' : T === 'swarm' ? 'Swarm attack' : T === 'sdrone' ? 'Drone strike' : 'Air strike';
  if (!defs.length){ if (isSeat(o) && (bnote || !cut)) tell(o, bnote ? `${label} on ${where}: ${bnote}${adLost ? `; ${adLost} drones lost to air defence` : ''}.` : `Strike on ${where} found no targets${missed ? `: ${missed}` : ''}.`, bnote ? 'good' : 'info', p);
    if (S.owner[p] !== o && bnote && isSeat(S.owner[p])) tell(S.owner[p], `${nationName(o)} ${label.toLowerCase()} on ${where}: ${bnote}.`, 'bad', p);
    if (bnote) IM.emit('fxStrike', {a, p, T, by:o, bnote:true, dealt:0, owner:S.owner[p]}); removeEmpty(); return; }
  const hpBefore = defs.map(effHP), unitsBefore = defs.reduce((s0, b) => s0 + count(b), 0), myBefore = count(a) + adLost + preLost;
  // bombers over a city hit the troops sheltering there 50% harder (a Stealth Bomber 25%: bombCityF)
  const av = avScale(sideAV([a], o, STRIKE*(0.8 + rng()*0.4)), jamF*(BF && city ? bombCityF(T) : 1)), tot = defs.reduce((s0, b) => s0 + armyHP(b), 0) || 1;
  // (troops at sea take AT_SEA's factor, as in a battle at sea: atSeaF, rules/combat.js; a force on the move is not in a bunker)
  hitBy(o, 'strike', () => { for (const b of defs){ const f = (b.to == null ? bunkerF(b, p) : 1)/tot; hurt(b, av, f*digF(b)*atSeaF(p, b, escortAt(p, b.owner))); } });
  noteHit(defs[0].owner, T, p);
  // air defence fires back at manned aircraft (drones already ran the gauntlet); at an ASF Attack every hostile force there fires, escorts too
  if (!UNITS[T].dr) aaFire(a, foes || defs, BF ? 1.2 : 2);
  const dealt = Math.round(hpBefore.reduce((s0, h, i) => s0 + h - effHP(defs[i]), 0)), killed = unitsBefore - defs.reduce((s0, b) => s0 + count(b), 0), lost = myBefore - count(a);
  IM.emit('fxStrike', {a, p, T, by:o, bnote:!!bnote, dealt, killed, owner:defs[0] ? defs[0].owner : null, ids:defs.map(b => b.id)});   // the client shows it where its seat struck or can see
  if (isSeat(o)){ const kn = !asfK || (v => defs.every(b => armyKnown(b, v)))(visibleSet(o)); tell(o, `${asfK ? `Attack on ${asfWhat(defs, p, kn)} ${G.P[p].sea ? 'in' : 'at'} ` : label + ' on '}${where}${missed ? ` (${missed})` : ''}: ${dealt} damage${killed ? `, ${killed} enemy unit${killed > 1 ? 's' : ''} destroyed` : ''}${bnote ? ', ' + bnote : ''}${lost ? `, ${lost} ${UNITS[T].dr ? 'drone' : 'aircraft'}${lost > 1 && UNITS[T].dr ? 's' : ''} lost` : ''}.`, killed || dealt > 20 || bnote ? 'good' : 'info', p); cue(o, 'battle'); bump(o, 'unitsKilled', killed); bump(o, 'unitsLost', lost); }
  for (const me of seatsBut(o)) if (defs.some(b => b.owner === me)){ tell(me, `${nationName(o)} ${label.toLowerCase()} hit your forces at ${where} (${dealt} damage${killed ? `, ${pluN(killed, 'unit')} lost` : ''}${bnote ? ', ' + bnote : ''}${adLost ? `; ${adLost} drone${adLost > 1 ? 's' : ''} downed` : ''}${lost && !UNITS[T].dr ? `; ${lost} aircraft shot down` : ''}).`, 'bad', p); bump(me, 'unitsLost', killed); }   // (the aircraft shot down: what the air defence there did, anti-air job 2)
  removeEmpty();
}
function airTick(){
  for (const a of S.armies) if (a.sat){ a.sat = Math.max(0, a.sat - 0.04); if (!a.sat) delete a.sat; }   // saturated air defence recovers
  for (const a of S.armies){ if (!a.air || !count(a)) continue;
    if (a.air.car != null){ const cv = armyById(a.air.car); if (cv && cv.u.carr > 0){ if (!a.fly){ a.air.base = cv.at; atMove(a, cv.at); } else a.air.base = cv.to ?? cv.at; }   // (then on: rearm and deck repairs, or the flight)
      else {
      a.air.car = null; if (rehome(a, a.at)){ const nb = a.air.base; if (isSeat(a.owner)) tell(a.owner, `${armyName(a)} lost its carrier and diverted to ${a.air.car != null ? armyName(armyById(a.air.car)) : placeNm(nb)}.`, 'bad', nb); } else { mcasGone(a, null, 'nobase'); for (const t of UT) a.u[t] = 0; } } }   // (AIR LANDING: to an airbase or another carrier, rehome; mcasGone: the casualties)
    if (!a.fly){ if (a.air.cd > 0) a.air.cd--; else if (a.air.wear){ a.air.wear = Math.max(0, a.air.wear - maintRate(a)/24); if (a.air.wear < 1e-4) delete a.air.wear; }
      // AIR LANDING: its base no longer an airfield it may use. Land not its nation's or a friend's (or the sea): to the nearest airbase or carrier, else
      // lost, as before. Its own city with the Airbase wrecked to nothing: the same move, told; with nowhere to go it waits there, able only to rebase
      if (a.air.car == null && !baseOk(a)){ const from = a.air.base, o0 = S.owner[from], lost = G.P[from].sea || (o0 !== a.owner && !(o0 >= 0 && friendly(a.owner, o0)));
        if (rehome(a, from)){ if (!lost && isSeat(a.owner)) tell(a.owner, `${armyName(a)} moved from ${placeNm(from)} to ${a.air.car != null ? armyName(armyById(a.air.car)) : placeNm(a.air.base)}: no Airbase is left at ${placeNm(from)}.`, 'bad', a.air.base); }
        else if (lost){ mcasGone(a, null, 'nobase'); for (const t of UT) a.u[t] = 0; continue; } }
      if (a.air.car == null && a.at !== a.air.base) atMove(a, a.air.base);
      continue; }
    if (a.fly.ph === 'out' && a.fly.foe != null) asfHome(a);   // (an ASF Attack on a force follows it while it flies out: HARASSMENT)
    const f = a.fly, B = G.P[a.air.base], T = G.P[f.tgt], dist = Math.max(1, hexDist(B.cc, T.cc)), dt = wingSpd(a)/dist;
    if (f.ph === 'out' && f.kind === 'strike' && stormAt(f.tgt)){ f.ph = 'back'; f.t = Math.max(0, 1 - f.t); if (isSeat(a.owner)) tell(a.owner, `Strike on ${G.P[f.tgt].cityName || G.P[f.tgt].name} aborted: a storm closed in over the target.`, 'info', f.tgt); continue; }
    if (f.ph === 'out'){ f.t += dt; if (f.t >= 1){
        wearWing(a, f.kind, dist, f.kind === 'patrol' || f.kind === 'hunt' ? 12 : f.kind === 'orbit' ? 16 : f.kind === 'recon' ? uavOf(a.owner).loiter : 0);
        if (f.kind === 'rebase'){ const cv = G.P[f.tgt].sea ? carrierAt(a.owner, f.tgt) : null; if (G.P[f.tgt].sea && !cv){ f.ph = 'back'; f.t = 0; continue; }
          // the airbase fell while the wing flew: it turns back to the base it left (the 'back' leg diverts if that one is lost too)
          if (!G.P[f.tgt].sea){ const o = S.owner[f.tgt]; if (o !== a.owner && !(o >= 0 && friendly(a.owner, o))){ f.ph = 'back'; f.t = 0; if (isSeat(a.owner)){ const nm = G.P[f.tgt].cityName || G.P[f.tgt].name; tell(a.owner, `Rebase to ${nm} called off: ${nm} fell to ${o >= 0 ? nationName(o) : 'independent forces'}. ${armyName(a)} turns back.`, 'bad', f.tgt); } continue; }
            // (AIR LANDING: its Airbase wrecked to nothing while the wing flew: no landing there either)
            if (!airfieldOk(a.owner, f.tgt) && !swarmPad(a, f.tgt)){ f.ph = 'back'; f.t = 0; if (isSeat(a.owner)) tell(a.owner, `Rebase to ${placeNm(f.tgt)} called off: no Airbase is left there. ${armyName(a)} turns back.`, 'bad', f.tgt); continue; } }
          a.air.base = f.tgt; atMove(a, f.tgt); a.air.car = cv ? cv.id : null; a.fly = null; a.air.cd = 2;
          if (isSeat(a.owner) && cv) tell(a.owner, `${armyName(a)} landed on ${armyName(cv)}: it now strikes from wherever the carrier sails.`, 'good', f.tgt); continue; }
        if (f.kind === 'strike'){ if (f.foe != null) asfHome(a, true); resolveStrike(a, f.tgt); f.ph = 'over'; f.hrs = 1; f.t = 0; }   // (its target force just crossed into a neighbour: struck there)
        else if (f.kind === 'recon'){ const L = uavOf(a.owner), seen = visProvsAt(G.P[f.tgt].x, G.P[f.tgt].y, L.vis); S.reveal = S.reveal || {};
          for (const q of seen) S.reveal[q] = Math.max(S.reveal[q] || 0, S.hour + L.loiter + 12); intelNote(a.owner, seen, S.hour + L.loiter + 12); visCache = null; f.ph = 'over'; f.hrs = f.h0 = L.loiter; f.t = 0; f.salvo = L.salvos;
          if (isSeat(a.owner)){ const foes = seen.reduce((s0, q) => s0 + stationaryAt(q).filter(b => b.owner >= 0 && b.owner !== a.owner).reduce((s1, b) => s1 + count(b), 0), 0); tell(a.owner, `UAV ${ROMAN[uavLv(a.owner)]} over ${G.P[f.tgt].cityName || G.P[f.tgt].name}: identifying everything in ${seen.length} provinces for ${L.loiter} h, ${foes} foreign units spotted.`, 'info', f.tgt); }
          if (f.salvo > 0){ f.salvo--; uavSalvo(a, f.tgt); } }
        else if (f.kind === 'orbit'){ f.ph = 'over'; f.hrs = 16; f.t = 0; visCache = null; if (isSeat(a.owner)) tell(a.owner, `Early warning orbit over ${G.P[f.tgt].cityName || G.P[f.tgt].name}: enemy forces within ${Math.round(visAewKm(a.owner)/10)*10} km show as unidentified contacts for 16 h.`, 'info', f.tgt); }
        else if (f.kind === 'hunt'){ f.ph = 'over'; f.hrs = rMpaH(a.owner); f.t = 0; f.nx = 0; visCache = null; mpaHunt(a, f.tgt); }
        else { f.ph = 'patrol'; f.hrs = 12; f.t = 0; } } }
    else if (f.ph === 'patrol' || f.ph === 'over'){
      if (f.ph === 'over' && (f.kind === 'recon' || f.kind === 'orbit' || f.kind === 'hunt')){ loiterHour(a); if (!count(a)) continue;
        if (f.kind === 'hunt' && ++f.nx >= 3){ f.nx = 0; mpaHunt(a, f.tgt); if (!count(a)) continue; }
        if (f.kind === 'recon' && f.salvo > 0 && f.hrs === Math.ceil((f.h0 || 12)/2)){ f.salvo--; uavSalvo(a, f.tgt); if (!count(a)) continue; } }
      if (--f.hrs <= 0){ f.ph = 'back'; f.t = 0; visCache = null; } }
    else if (f.ph === 'back'){ f.t += dt; if (f.t >= 1){ a.fly = null; a.air.cd = 6; if (a.air.pend){ for (const t in a.air.pend) a.u[t] += a.air.pend[t]; a.air.pend = null; }  if (a.air.car != null){ atMove(a, a.air.base); }
        else if (!baseOk(a)){ const from = a.air.base, own = !G.P[from].sea && G.P[from].city && S.owner[from] === a.owner;   // (AIR LANDING: no airfield to land at there: the nearest airbase or carrier; none: its own city, else lost)
          if (rehome(a, from)){ if (own && isSeat(a.owner)) tell(a.owner, `${armyName(a)} landed at ${a.air.car != null ? armyName(armyById(a.air.car)) : placeNm(a.air.base)}: no Airbase is left at ${placeNm(from)}.`, 'bad', a.air.base); }
          else if (own){ if (a.at !== from) atMove(a, from); } else { mcasGone(a, null, 'nobase'); for (const t of UT) a.u[t] = 0; } }
        else if (a.at !== a.air.base) atMove(a, a.air.base); if (a.air.spl && count(a)) wingSplit(a); } }   // (the last: a carrier wing whose carrier sank while it flew lands at the base it was given; air.spl: an old save's wing over its limit, split now it is down)
  }
  removeEmpty();
}
/* ---------------- Strategic missiles: launch, flight, HP in flight, impact ----------------
   Cruise and ballistic missiles as before (the arrival re-check stays: Q8). Chemical and nuclear missiles (owner point 12, docs/MISSILES.md;
   MISSILES PLAN 2, docs/MISSILES-PLAN2.md: the Chemical Cruise and Chemical Ballistic Missiles, the Nuclear Cruise and Nuclear Ballistic
   Missiles): never at a province you hold, chemical ones at land only; each kind has its own wait between launches (MISSILES cd) and its own
   shortest flight; at peace with the target (or the target now yours) when they arrive they self-destruct (M8). They hit every force there
   whoever's, leave a gas or radiation zone (S.haz, hazHour below) and cost the user opinion everywhere (wmdLaunch).
   HP in flight (MISSILES PLAN 2, C): every missile in flight has HP by its body (MSL_CAR: cruise 12, ballistic 16). The air defence fires once,
   in the last hour before it lands (mslDefend from missileTick), or at impact if it has not fired yet (a missile from an old save, or one fired
   at impact by a test); each hit takes off its defender's HP damage (MSL_DEF); at 0 HP the missile falls. A damaged missile that gets through
   does its full damage. m.hp: missing = full; m.def: set once the defence has fired at it */
const kmS = v => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');   // 2880 -> "2,880" (map km, as every range the game shows)
function missileCheck(n, from, to, k){
  if (!G.P[from] || S.owner[from] !== n) return {ok:false, why:'Not your silo: missiles fire only from your own provinces.'};
  const M0 = mslOf(S.owner[from], k), W = mslW(k), d = hexDist(G.P[from].cc, G.P[to].cc), o = S.owner[to];
  if (!M0) return {ok:false, why:'Unknown missile.'};
  if (!mslStored(from, k)) return {ok:false, why:`No ${M0.name}s stored here.`};
  if (M0.silo >= 1 && !(S.bld[from].silo > 0)) return {ok:false, why:`No Missile Silo here: a ${M0.name} launches only from a silo.`};   // (the silo lost to building hits: its stock waits for a new one)
  if (mslDown(from)) return {ok:false, why:S.bld[from].silo > 0 ? `The silo was knocked out by a strike: ${bdisH(from, 'silo')} h.` : mslHost(from) ? `Its Army Base, Airbase and Naval Yard are knocked out: ${bdisH(from)} h.` : 'Nothing here can launch it: it needs a Missile Silo, or an Army Base, Airbase or Naval Yard.'};
  if (d > M0.range) return {ok:false, why:`Out of range: ${kmS(Math.round(d*KM_HEX/10)*10)} km (max ${kmS(M0.range*KM_HEX)} km).`};
  if (M0.cd){ const L = S.nations[n].wmdT && S.nations[n].wmdT[k]; if (L != null && S.hour - L < M0.cd) return {ok:false, why:`One ${M0.name} launch every ${M0.cd} h: the next in ${M0.cd - (S.hour - L)} h.`}; }
  if (W){ if (o === n) return {ok:false, why:`Never at your own land: a ${M0.name} may not be fired at a province you hold.`};
    if (M0.land && G.P[to].sea) return {ok:false, why:`${M0.name}s are fired at land only.`}; }
  if (G.P[to].sea && !stationaryAt(to).some(b => atWar(n, b.owner))) return {ok:false, why:'No targets at sea there.'};
  if (o >= 0 && o !== n && !atWar(n, o)) return {ok:false, why:`You are not at war with ${nationName(o)}.`};
  if (o === n && !stationaryAt(to).some(b => atWar(n, b.owner))) return {ok:false, why:'No enemies there.'};
  if (W && o < 0 && !G.P[to].sea && !wmdFoesAt(n, to)) return {ok:false, why:`Independent land: a ${M0.name} only where your enemies stand.`};
  return {ok:true, d, hours:Math.max(M0.minH || 2, Math.ceil(d/M0.speed))};
}
function launchMissile(n, from, to, k){
  const c = missileCheck(n, from, to, k); if (!c.ok){ refuse(n, c.why); return false; }
  mstock(from)[k]--; const m = {id:S.nid++, owner:n, k, from, to, t:0, dt:1/c.hours}; (S.inflight || (S.inflight = [])).push(m);
  const o = S.owner[to], nm = G.P[to].cityName || G.P[to].name, nuc = MISSILES[k].wmd === 'nuc';
  if (o >= 0 && S.nations[o]) S.nations[o].mslAt = S.hour;   // (the computer defends a nation fired at: aiMslThreat, rules/ai.js)
  if (isSeat(n)) tell(n, `${MISSILES[k].name} launched from ${G.P[from].cityName} at ${nm}. Impact in ${c.hours} h.`, 'info', to);
  for (const me of seatsBut(n)) if (o === me || stationaryAt(to).some(b => b.owner === me)){ tell(me, `Missile warning: ${nationName(n)} launched a ${MISSILES[k].name} at ${nm}! Impact in ${c.hours} h.`, 'bad', to); alarm(me); }
    else if (nuc) tell(me, `Nuclear launch detected: ${nationName(n)} fired a nuclear missile at ${nm}. Impact in ${c.hours} h.`, 'bad', to);   // (every seat hears of a nuclear launch: M6)
  if (mslW(k)) wmdLaunch(n, m);
  cue(null, 'launch'); return true;   // (every client hears a launch)
}
// ---- HP in flight (docs/MISSILES-PLAN2.md C) ----
const mslHP0 = k => MSL_CAR[mslCar(k)].hp, mslHP = m => m.hp ?? mslHP0(m.k);
// the chance one shot hits missile kind k of nation n, before the defender's shield (the body's own; cruise: lower with Cruise Missile Speed)
const mslHitP = (k, n) => { const C = MSL_CAR[mslCar(k)], h = C.hit; return h[Math.min(h.length - 1, C.spd && n >= 0 ? rLevel(n, C.spd) : 0)]; };
// the order the defence shoots in a salvo: the most dangerous first (nuclear, chemical, plain; ICBM, ballistic, cruise)
const mslDanger = k => (MISSILES[k].wmd === 'nuc' ? 30 : MISSILES[k].wmd === 'chem' ? 20 : 10) + ({cm:1, bm:2, icbm:3}[mslCar(k)] || 0);
// the defenders' shots at missile m, as pools by nation and unit type ({owner, t, dmg, p, src: [{id, w, a}]}), best shots first (the most HP off,
// then the surest). Who counts (C.3): forces at war with the launcher standing in the target (w 1) or next door (w 0.5; a unit with its nbFull
// research, the Long-Range SAM, 1), not moving and not flying; fighters only while they patrol over the target. Swarm drones' saturation weakens
// them (a.sat). bud: each defender's shots left this hour by unit type ('id:t' -> shots, shared by every missile landing in the hour; filled here
// the first time a defender is met); see: only the defenders it passes (the launch card's and the computer's view), or every one
function mslPools(m, bud, see){ const car = mslCar(m.k), to = m.to, P = G.P[to], pools = new Map(), p0 = mslHitP(m.k, m.owner);
  for (const a of S.armies){ if (a.owner === m.owner || !count(a)) continue; const f = a.fly, patrol = !!f && f.kind === 'patrol' && f.ph === 'patrol' && f.tgt === to;
    let w; if (f){ if (!patrol) continue; w = 1; } else if (a.to !== null) continue; else if (a.at === to) w = 1; else if (P.nb.has(a.at)) w = 0.5; else continue;
    if (!atWar(a.owner, m.owner) || (see && !see(a))) continue; const sat = 1 - (a.sat || 0);
    for (const t in MSL_DEF){ const D = MSL_DEF[t], u = a.u[t] || 0; if (!u || !D.vs.includes(car) || !D.air !== !patrol) continue;
      const wt = w === 1 || (D.nbFull && a.owner >= 0 && has(a.owner, D.nbFull)) ? 1 : w, key = a.owner + ':' + t, id = a.id + ':' + t;
      let pl = pools.get(key); if (!pl){ pl = {owner:a.owner, t, dmg:D.dmg, p:Math.min(1, p0*(D.hit ?? 1)*rShield(a.owner)), src:[]}; pools.set(key, pl); }
      if (!bud.has(id)) bud.set(id, u*sat*D.shots*stackEffs(a)[DOM_T[t]]); pl.src.push({id, w:wt, a}); } }   // (army efficiency: a force over its limit fires limit ÷ size of its shots)
  for (const pl of pools.values()) pl.src.sort((x, y) => y.w - x.w);
  return [...pools.values()].sort((x, y) => y.dmg - x.dmg || y.p - x.p || x.owner - y.owner || (x.t < y.t ? -1 : x.t > y.t ? 1 : 0)); }
const mslAvail = (pl, bud) => pl.src.reduce((s0, x) => s0 + bud.get(x.id)*x.w, 0);
// the next shot from the pools (the best one with a whole shot left; next door a shot costs two of a unit's), taken from bud; null: none left
function mslShot(pools, bud){ const pl = pools.find(x => mslAvail(x, bud) >= 1 - 1e-9); if (!pl) return null; let need = 1, by = null;
  for (const x of pl.src){ const v = bud.get(x.id)*x.w; if (v <= 1e-12) continue; const k = Math.min(v, need); bud.set(x.id, bud.get(x.id) - k/x.w); need -= k; if (by == null) by = x.a.id; if (need <= 1e-9) break; }
  return {pl, by}; }
// the defence's shots at missile m in order (at most its body's max), with a fresh budget: [[dmg, p], ...] (no dice)
function mslShotList(m, see, bud = new Map()){ const pools = mslPools(m, bud, see), out = [], mx = MSL_CAR[mslCar(m.k)].max;
  while (out.length < mx){ const s = mslShot(pools, bud); if (!s) break; out.push([s.pl.dmg, s.pl.p]); } return out; }
// the HP a missile of hp0 has after the shots (exact: hp -> chance; 0 = shot down)
function mslDist(list, hp0){ let d = new Map([[hp0, 1]]);
  for (const [dmg, p] of list){ const e = new Map(), put = (h, q) => e.set(h, (e.get(h) || 0) + q);
    for (const [h, q] of d){ if (h <= 0){ put(h, q); continue; } put(h, q*(1 - p)); put(Math.max(0, h - dmg), q*p); } d = e; }
  return d; }
const mslPass = (list, hp0) => { let s0 = 0; for (const [h, q] of mslDist(list, hp0)) if (h > 0) s0 += q; return s0; };
// the chance a missile of kind k fired by n from `from` at `to` gets through, counting only the defenders viewer can see, never rolling a die
// ({p, hp, shots, seen: units by type}): a person's seat counts the forces its screen identifies (armyKnown: the launch card, the aim hint); a
// computer nation the forces it sees (armyVisible, the sight the AI plays on everywhere); neither knows of hidden SAMs. viewer -1: every defender
function mslOdds(viewer, from, to, k, n = viewer){ const vis = viewer >= 0 ? visibleSet(viewer) : null, see = vis ? (isSeat(viewer) ? a => a.owner === viewer || armyKnown(a, vis) : a => a.owner === viewer || armyVisible(a, vis)) : null;
  const m = {owner:n, k, to, from}, bud = new Map(), pools = mslPools(m, bud, see), seen = {};
  for (const pl of pools) for (const x of pl.src) if (x.a.at === to || x.a.fly) seen[pl.t] = (seen[pl.t] || 0) + (x.a.u[pl.t] || 0);
  const list = mslShotList(m, see, new Map()), hp = mslHP0(k); return {p:mslPass(list, hp), hp, shots:list.length, seen}; }
// a lone force's chance to stop a lone missile of body car at its own province (Army Info's missile row; sat: its saturation counted)
function mslStopBy(a, car = 'cm', sat = true){ const C = MSL_CAR[car], list = [], f = sat ? 1 - (a.sat || 0) : 1;
  for (const t in MSL_DEF){ const D = MSL_DEF[t], u = a.u[t] || 0; if (!u || D.air || !D.vs.includes(car)) continue; const n = Math.floor(u*f*D.shots*stackEffs(a)[DOM_T[t]] + 1e-9), p = Math.min(1, C.hit[0]*(D.hit ?? 1)*rShield(a.owner));
    for (let i = 0; i < n; i++) list.push([D.dmg, p]); }
  list.sort((x, y) => y[0] - x[0] || y[1] - x[1]); return 1 - mslPass(list.slice(0, C.max), C.hp); }
// a chemical or nuclear missile arriving where its user is now at peace, or over its own land, self-destructs (M8): why, or '' (land nobody holds,
// or the sea: only where a nation's forces at war with the user still stand; a victim now at peace counts for nothing there)
function wmdGone(m){ if (!mslW(m.k)) return ''; const o = S.owner[m.to]; if (!(o === m.owner || (o >= 0 && !atWar(m.owner, o)) || (o < 0 && !wmdFoesAt(m.owner, m.to)))) return '';
  return o === m.owner ? 'the province is yours now' : o >= 0 ? `you are no longer at war with ${nationName(o)}` : m.vic >= 0 && !atWar(m.owner, m.vic) ? `you are no longer at war with ${nationName(m.vic)}` : 'no enemy of yours stands there now'; }
// the defence fires at the missiles of list (those landing in the coming hour, or now): shots shared, the most dangerous missile first, then the
// most hurt, then the order of launch (C.1 7); best shots first, at most the body's max a missile. A missile at 0 HP falls (out of S.inflight)
function mslDefend(list){ const ix = new Map((S.inflight || []).map((m, i) => [m, i])), bud = new Map();
  const L = list.slice().sort((a, b) => mslDanger(b.k) - mslDanger(a.k) || mslHP(a) - mslHP(b) || (ix.get(a) ?? 1e9) - (ix.get(b) ?? 1e9));
  for (const m of L){ if (m.def) continue; m.def = 1; const C = MSL_CAR[mslCar(m.k)], pools = mslPools(m, bud, null), hp0 = mslHP(m); let hp = hp0, n = 0, by = null;
    while (n < C.max && hp > 0){ const s = mslShot(pools, bud); if (!s) break; n++; if (rng() < s.pl.p){ hp = Math.max(0, hp - s.pl.dmg); if (by == null || hp <= 0) by = s.by; } }
    if (hp === hp0) continue; m.hp = hp; const P = G.P[m.to], where = P.cityName || P.name, M = MISSILES[m.k], H = `HP ${hp}/${C.hp}`, ho = S.owner[m.to];
    IM.emit('mslHit', {m, dmg:hp0 - hp, by, hp});   // (for the client: the chip flashes, the number drops, a spark)
    const hear = new Set([ho, ...pools.flatMap(pl => pl.src.map(x => x.a.owner))].filter(o => o >= 0 && o !== m.owner));
    if (hp > 0){ if (isSeat(m.owner)) tell(m.owner, `Your ${M.name} was hit by air defences over ${where}: ${H}.`, 'info', m.to);
      for (const me of hear) if (isSeat(me)) tell(me, `Air defences hit an enemy ${M.name} over ${where}: ${H}.`, 'good', m.to); continue; }
    const i = S.inflight ? S.inflight.indexOf(m) : -1; if (i >= 0) S.inflight.splice(i, 1);
    IM.emit('fxMissile', {m, hit:false, owner:ho, by});
    if (isSeat(m.owner)) tell(m.owner, `Your ${M.name} was shot down over ${where}.`, 'info', m.to);
    for (const me of hear) if (isSeat(me)) tell(me, `Air defences shot down an enemy ${M.name} over ${where}.`, 'good', m.to); } }
// a Cruise Missile Speed step (rGrant, rules/research.js) reaches the missiles already in flight at once (owner 2026-11-18): m.t, the share of the way
// flown, is kept and the rest takes the time of the new speed (m.dt, the share flown an hour). missileBefore: nation n's missiles in flight and their speed
const missileBefore = n => (S.inflight || []).filter(m => m.owner === n).map(m => [m, mslOf(n, m.k).speed]);
function missileRetime(w0){ for (const [m, v] of w0){ const v1 = mslOf(m.owner, m.k).speed; if (v > 0 && v1 > 0 && v1 !== v) m.dt *= v1/v; } }
// the hour of the missiles: each flies on; the defence fires at those that land within the coming hour (and at any that lands now unfired at),
// then those that arrived land (a v74 save's missile, with no HP saved, starts with full HP and keeps its saved speed; range is checked at launch only)
// (MSL_EPS: m.t adds up 1/hours each hour, and in floating point 1/6 added six times is 0.9999999999999999: without it a 6 h flight landed on hour 7)
const MSL_EPS = 1e-9, mslArrived = t => t >= 1 - MSL_EPS;
function missileTick(){
  if (!S.inflight || !S.inflight.length) return;
  const fire = []; for (const m of S.inflight){ m.t += m.dt; if (!m.def && (mslArrived(m.t) || mslArrived(m.t + m.dt)) && !wmdGone(m)) fire.push(m); }
  if (fire.length) mslDefend(fire);
  for (let i = S.inflight.length - 1; i >= 0; i--){ const m = S.inflight[i]; if (!mslArrived(m.t)) continue; S.inflight.splice(i, 1); missileImpact(m); }
}
function missileImpact(m){
  const P = G.P[m.to], M = MISSILES[m.k];   // the blast events go to every client: each shows them for its own seat's missile, its own land, or what its seat can see
  const why = wmdGone(m); if (why){ IM.emit('mslGone', {m, owner:S.owner[m.to]}); if (isSeat(m.owner)) tell(m.owner, `Your ${M.name} self-destructed over ${P.cityName || P.name}: ${why}.`, 'info', m.to); return; }
  if (!m.def){ mslDefend([m]); if (mslHP(m) <= 0) return; }   // (it reached its target before the defence fired: the defence fires now)
  if (M.wmd === 'chem') return chemImpact(m);
  if (M.wmd === 'nuc') return nucImpact(m);
  // checked again at impact (a peace, or the province changing hands, while it flew): the land is hurt only where it is hostile, an enemy's or
  // nobody's, or where enemy forces stand (a target in one's own land held by enemies); otherwise only troops at war with the launcher are hit
  const o0 = S.owner[m.to], foesHere = stationaryAt(m.to).some(b => atWar(m.owner, b.owner) && count(b) > 0), landHit = o0 < 0 || (o0 !== m.owner && atWar(m.owner, o0)) || foesHere;
  if (landHit){ warDamage(m.to, m.k === 'bm' ? 22 : 12); if (o0 !== m.owner) damageLinks(m.to, LINK_DMG[m.k] || 48); }
  const M0 = mslOf(m.owner, m.k), defs = stationaryAt(m.to).filter(b => atWar(m.owner, b.owner) && count(b) > 0), unitsBefore = defs.reduce((s0, b) => s0 + count(b), 0), hpBefore = defs.reduce((s0, b) => s0 + effHP(b), 0);
  if (defs.length){ const tot = defs.reduce((s0, b) => s0 + armyHP(b), 0) || 1, f0 = K*M0.power*(0.85 + rng()*0.3)*12;
    const av = {soft:f0*MSL_VS.soft, armored:f0*MSL_VS.armored, air:f0*MSL_VS.air, naval:f0*MSL_VS.naval}; hitBy(m.owner, 'missile', () => { for (const b of defs) hurt(b, av, bunkerF(b, m.to)/tot); }); for (const b of defs){ if (m.k === 'bm') b.m = Math.max(0, (b.m ?? 80) - 25); } removeEmpty(); }   // (the garrison's Bunker)
  let wrecked = '';
  if (m.k === 'bm' && S.owner[m.to] >= 0 && landHit){ const ks = BK.filter(k => S.bld[m.to][k] > 0); if (ks.length){ const k = ks[Math.floor(rng()*ks.length)], h = bldHit(m.to, k); bunkerNews(m.to, [h], 'Ballistic missile'); if (h.lost && !h.bunker) wrecked = BUILD[k].name; } }
  const killed = unitsBefore - defs.reduce((s0, b) => s0 + count(b), 0), dealt = Math.round(hpBefore - defs.reduce((s0, b) => s0 + effHP(b), 0));
  IM.emit('fxMissile', {m, hit:true, dealt, owner:S.owner[m.to]});
  const where = P.cityName || P.name;
  if (isSeat(m.owner)){ tell(m.owner, `${M0.name} hit ${where}: ${dealt} damage${killed ? `, ${pluN(killed, 'unit')} destroyed` : ''}${wrecked ? `, ${wrecked} damaged` : ''}.`, 'good', m.to); bump(m.owner, 'unitsKilled', killed); }
  for (const me of seatsBut(m.owner)) if (S.owner[m.to] === me || defs.some(b => b.owner === me)){ tell(me, `Enemy ${M0.name} struck ${where}: ${dealt} damage${killed ? `, ${pluN(killed, 'unit')} lost` : ''}${wrecked ? `, ${wrecked} damaged` : ''}.`, 'bad', m.to); bump(me, 'unitsLost', killed); }
}
/* ---- chemical and nuclear strikes (docs/MISSILES.md 7) ---- */
const placeOf = p => G.P[p].cityName || G.P[p].name;
// the forces in province p a blast or a zone reaches: every force standing in it or setting out from it (a.at), whoever's; parked air wings with air
const forcesIn = (p, air) => S.armies.filter(a => a.at === p && !a.fly && (air || !a.air) && count(a) > 0);
// the victim of a strike at p by n: the province's holder, or (independent land) the nation with the most power standing there at war with n
function wmdVictim(n, p){ const o = S.owner[p]; if (o >= 0 && o !== n) return o; const pw = new Map(); let best = -1, bv = 0;
  for (const b of stationaryAt(p)) if (b.owner >= 0 && b.owner !== n && atWar(n, b.owner) && count(b)) pw.set(b.owner, (pw.get(b.owner) || 0) + power(b));
  for (const [o2, v] of pw) if (v > bv){ bv = v; best = o2; } return best; }
// war damage v at p (the one rule: civilian casualties half a point a point, S.cas, and the morale target: REBELS, M15) and the people's share lost
// (CBRN Defence of the holder; a Bunker spares its level's share, bk: how much of it counts)
function wmdCivil(p, v, share, bk = 1){ if (!G.P[p] || G.P[p].sea) return; const pop0 = popOf(p); warDamage(p, v);
  S.pop[p] = Math.max(0.02, pop0*(1 - share*rCbrnPop(S.owner[p])*(1 - bunkerRed(bunkerLv(p))*bk))); cityLvUpd(p); }
// the share frac of force a's present health (armour and ships hard), Bunker protection bk of its own province's Bunker; returns the damage and units lost
function wmdShare(a, soft, hard, bk = 1){ const f = a.owner >= 0 && a.owner === S.owner[a.at] ? 1 - bunkerRed(bunkerLv(a.at))*bk : 1; let dmg = 0, lost = 0;
  for (const t of UT){ const n = a.u[t]; if (!n) continue; const c = UNITS[t].cls, w0 = a.w[t], d = (n*UNITS[t].hp - a.w[t])*(c === 'armored' || c === 'naval' ? hard : soft)*f; a.w[t] += d; dmg += d;
    while (a.w[t] >= UNITS[t].hp - 1e-9 && a.u[t] > 0){ a.w[t] = Math.max(0, a.w[t] - UNITS[t].hp); a.u[t]--; lost++; } if (!a.u[t]) a.w[t] = 0;
    if (CAS.on) mcasStep(a, t, n, w0, KBY, KHOW);   // (the casualties, rules/casualties.js)
    if (KBY !== null && n > a.u[t]) IM.emit('kill', KBY, a, t, n - a.u[t], KHOW); }   // (the XP: rules/combat.js hitBy)
  return {dmg, lost}; }
// a gas or radiation zone at p for hrs hours (one a province: radiation outranks gas, the longer of two of one kind wins; it does not stack)
// units that fall in a gas or radiation zone in its first HAZ_XP_H hours count as kills of the side that fired the missile (the XP; question 6 of
// docs/XP-RANKS-PROPOSAL.md, its suggested answer); after that nobody's
const HAZ_XP_H = 6;
function setHaz(p, k, hrs, by){ const H = S.haz || (S.haz = {}), z = H[p];
  if (z && S.hour < z.until && ((z.k === 'rad' && k === 'gas') || (z.k === k && z.until >= S.hour + hrs))) return;
  H[p] = {k, h0:S.hour, until:S.hour + hrs, by}; }
const hazAt = p => { const z = S.haz && S.haz[p]; return z && S.hour < z.until ? z : null; };
const hazFight = p => { const z = S.haz && S.haz[p]; return z && S.hour < z.until ? MSL_WMD[z.k === 'gas' ? 'chem' : 'nuc'].fight : 1; };   // attack and defence in the zone (battle and ranged fire)
const hazOut = p => { const z = S.haz && S.haz[p]; return z && z.k === 'rad' && S.hour < z.until ? MSL_WMD.nuc.out : 1; };   // radiation: the province makes half
const hazHeal = a => !a.air && !!hazAt(a.at) && !shipsOnly(a);   // no healing in a zone (ships in its port are untouched by it, and heal)
// a nation's forces at war with n standing at p (independent land or the sea: a neutral garrison is no enemy for a chemical or nuclear missile)
const wmdFoesAt = (n, p) => stationaryAt(p).some(b => b.owner >= 0 && b.owner !== n && atWar(n, b.owner) && count(b) > 0);
// the hourly share a zone takes: gas 2.5% of the present health, radiation 2% falling to 0 over its 48 h
const hazRate = z => z.k === 'gas' ? MSL_WMD.chem.rate : MSL_WMD.nuc.rate*Math.max(0, z.until - S.hour)/Math.max(1, z.until - z.h0);
// one hour of a zone on force a (ground units only: aircraft and ships untouched; armour half; CBRN Defence; the Bunker as on any hit)
function hazHurt(a, z){ const W = MSL_WMD[z.k === 'gas' ? 'chem' : 'nuc'], f = hazRate(z)*rCbrn(a.owner)*bunkerF(a, a.at); let dmg = 0, lost = 0;
  for (const t of UT){ const n = a.u[t]; if (!n) continue; const c = UNITS[t].cls; if (c === 'air' || c === 'naval') continue;
    const w0 = a.w[t], d = (n*UNITS[t].hp - a.w[t])*f*(c === 'armored' ? W.armF : 1); a.w[t] += d; dmg += d;
    while (a.w[t] >= UNITS[t].hp - 1e-9 && a.u[t] > 0){ a.w[t] = Math.max(0, a.w[t] - UNITS[t].hp); a.u[t]--; lost++; } if (!a.u[t]) a.w[t] = 0;
    if (CAS.on) mcasStep(a, t, n, w0, z.by ?? null, 'zone');   // (the casualties, rules/casualties.js: the side that fired, for the zone's whole life)
    if (KBY !== null && n > a.u[t]) IM.emit('kill', KBY, a, t, n - a.u[t], KHOW); }
  return {dmg, lost}; }
// the hourly step of the zones (rules/tick.js, after the missiles): every ground force in a zone takes its share, a zone ends at its hour; a chemical
// or nuclear stock in a city its builder no longer holds is destroyed (M8: at once, from ownChanged, and again here for safety); computer forces walk
// out of a zone (aiHazOut, rules/ai.js)
function hazHour(){ wmdSweep(); const H = S.haz; if (!H) return; let any = false;
  for (const k in H){ const z = H[k], p = +k; if (S.hour >= z.until){ delete H[k]; continue; } any = true; let dmg = 0, lost = 0;
    for (const a of S.armies){ if (a.at !== p || a.air || a.fly || !count(a)) continue; const r = hitBy(S.hour - z.h0 < HAZ_XP_H && z.by != null ? z.by : null, 'zone', () => hazHurt(a, z)); dmg += r.dmg; lost += r.lost;
      if (r.lost && isSeat(a.owner)){ bump(a.owner, 'unitsLost', r.lost); tell(a.owner, `${armyName(a)} lost ${pluN(r.lost, 'unit')} to ${z.k === 'gas' ? 'the gas' : 'radiation'} at ${placeOf(p)}.`, 'bad', p); } }
    if (dmg >= 0.5) IM.emit('fxHaz', {p, k:z.k, dealt:Math.round(dmg), lost}); }
  if (!any) delete S.haz;
  removeEmpty(); aiHazOut(); }
function wmdSweep(){ const M = S.mstock; if (!M) return;
  for (const k in M){ const m = M[k], p = +k; if (!MSL_WK.some(j => m[j] > 0) || m.wo === S.owner[p]) continue; const was = m.wo, lost = MSL_WK.filter(j => m[j] > 0).map(j => pluN(m[j], MISSILES[j].name)); for (const j of MSL_WK) if (m[j] != null) m[j] = 0; m.wo = S.owner[p];
    const what = lost.length > 1 ? lost.slice(0, -1).join(', ') + ' and ' + lost[lost.length - 1] : lost[0];
    if (isSeat(was)) tell(was, `${placeOf(p)} is lost: its ${what} were destroyed before ${S.owner[p] >= 0 ? nationName(S.owner[p]) : 'the new holders'} could take them.`, 'bad', p);
    if (isSeat(S.owner[p])) tell(S.owner[p], `${placeOf(p)}: ${nationName(was)}'s ${what} were destroyed with the silo; none passes to you.`, 'info', p); } }
// at launch (intercepted or not): the cooldown, the record, opinion everywhere, and (nuclear) the victim's allies join the war, a computer ally of the
// user that now thinks ill of it leaves the alliance (docs/MISSILES.md 9)
function wmdLaunch(n, m){ const W = mslW(m.k), N = S.nations[n], v = m.vic = wmdVictim(n, m.to);
  (N.wmdT || (N.wmdT = {}))[m.k] = S.hour;
  (S.wmd || (S.wmd = [])).push({by:n, on:v, k:m.k, h:S.hour, p:m.to, f:m.from}); S.wmd = S.wmd.filter(e => S.hour - e.h <= 14*24);
  if (v >= 0) addMem(v, n, W.mem[0]);
  for (const c of S.nations) if (c.alive && c.id !== n && c.id !== v) addMem(c.id, n, v >= 0 && atWar(c.id, v) ? W.mem[2] : W.mem[1]);
  if (MISSILES[m.k].wmd !== 'nuc') return;
  m.all = 1;   // (every nation sees a nuclear missile fly: M6)
  for (const al of alliesOf(n)) if (!isSeat(al) && opinion(al, n) < 0){ setRel(al, n, 'peace'); tellAll(`${nationName(al)} ends its alliance with ${nationName(n)} over its nuclear strike.`, me => me === n ? 'bad' : '', null); }
  if (v < 0) return; const B = blocOfView(v), join = new Set(alliesOf(v)); if (B) for (const x of B.members) if (x !== v && S.nations[x].alive) join.add(x);
  for (const al of join){ if (al === n || atWar(al, n) || ['truce', 'nap', 'ally', 'pass'].includes(rel(al, n).st)) continue;
    if (isSeat(al)){ tell(al, `${nationName(n)} fired a nuclear missile at your ${rel(al, v).st === 'ally' ? 'ally' : 'coalition partner'} ${nationName(v)}. You may join the war from Diplomacy.`, 'info', null); continue; }
    joinDefence(al, n, rel(al, v).st === 'ally' ? null : B); } }
// the nuclear user's peace offers are refused for 3 days by everyone at war with it (acceptOffer, rules/diplomacy.js)
const nucShunned = n => { const L = n >= 0 && S.nations[n] ? wmdLast(S.nations[n], 'nuc') : null; return L != null && S.hour - L < MSL_WMD.nuc.noPeace; };   // (any nuclear missile)
// who hears of a strike at p by n (besides the user and those hit): its holder and the victim's allies always, a seat that can see it
const wmdHears = (me, p, v) => S.owner[p] === me || v === me || (v >= 0 && rel(me, v).st === 'ally') || visibleSet(me).has(p);
function chemImpact(m){ const p = m.to, n = m.owner, W = MSL_WMD.chem, M = MISSILES[m.k], where = placeOf(p), v = m.vic != null ? m.vic : wmdVictim(n, p);
  // the blast (the missile's own: power 9 on the Chemical Ballistic Missile, as a light ballistic missile; 5 on the Chemical Cruise Missile), on
  // every force standing there, whoever's (the Bunker as for any hit)
  const defs = stationaryAt(p).filter(b => count(b) > 0), u0 = new Map(defs.map(b => [b, count(b)])), h0 = new Map(defs.map(b => [b, effHP(b)]));
  if (defs.length){ const tot = defs.reduce((s0, b) => s0 + armyHP(b), 0) || 1, f0 = K*M.blast*(0.85 + rng()*0.3)*12;
    const av = {soft:f0*MSL_VS.soft, armored:f0*MSL_VS.armored, air:f0*MSL_VS.air, naval:f0*MSL_VS.naval}; hitBy(n, 'missile', () => { for (const b of defs) hurt(b, av, bunkerF(b, p)/tot); }); }
  const hrs = has(n, 'chem_long') ? M.zoneLong : M.zone; setHaz(p, 'gas', hrs, n);
  wmdCivil(p, G.P[p].city ? M.civ : M.civRural, G.P[p].city ? M.popCity : M.pop);   // (a city harder: owner 10 Dec 05:55)
  const by = new Map(); for (const b of defs){ const r = by.get(b.owner) || {d:0, k:0}; r.d += h0.get(b) - effHP(b); r.k += u0.get(b) - count(b); by.set(b.owner, r); }
  const dealt = Math.round([...by.values()].reduce((s0, r) => s0 + r.d, 0)), killed = [...by.values()].reduce((s0, r) => s0 + r.k, 0);
  removeEmpty();
  IM.emit('fxMissile', {m, hit:true, dealt, owner:S.owner[p]});
  const own = by.get(n);
  if (isSeat(n)){ tell(n, `${M.name} hit ${where}: ${dealt} damage${killed ? `, ${pluN(killed, 'unit')} destroyed` : ''}; gas for ${hrs} h.${own && own.d >= 0.5 ? ` Your own forces there were hit too (${Math.round(own.d)} damage).` : ''}`, 'good', p); bump(n, 'unitsKilled', killed - (own ? own.k : 0)); }
  for (const me of seatsBut(n)){ const r = by.get(me);
    if (r || S.owner[p] === me){ tell(me, `${nationName(n)} used chemical weapons over ${where}: ${r ? `${Math.round(r.d)} damage to your forces${r.k ? `, ${pluN(r.k, 'unit')} lost` : ''}; ` : ''}gas for ${hrs} h. Forces there lose ${W.rate*100}% of their health an hour and fight ${Math.round((1 - W.fight)*100)}% worse.`, 'bad', p); if (r) bump(me, 'unitsLost', r.k); }
    else if (wmdHears(me, p, v)) tell(me, `${nationName(n)} used chemical weapons over ${where}.`, 'bad', p); } }
function nucImpact(m){ const p = m.to, n = m.owner, W = MSL_WMD.nuc, M = MISSILES[m.k], P = G.P[p], where = placeOf(p), sea = !!P.sea, v = m.vic != null ? m.vic : wmdVictim(n, p);
  // the blast (the missile's own, MISSILES): the Nuclear Ballistic Missile half the health of every force there, whoever's (armour and ships 40%;
  // aircraft on the ground as soft units; a Bunker counts half), 12% next door (armour and ships 8%); the Nuclear Cruise Missile 30% (25%), nothing next door
  const by = new Map(), add = (o, r) => { const x = by.get(o) || {d:0, k:0}; x.d += r.dmg; x.k += r.lost; by.set(o, x); };
  hitBy(n, 'missile', () => { for (const a of forcesIn(p, true)) add(a.owner, wmdShare(a, M.soft, M.hard, W.bunker)); });
  const ring = M.nbSoft > 0 || M.nbCiv > 0, nbs = ring ? P.nbs.filter(q => G.P[q]) : [], nbD = new Map(); for (const q of nbs) for (const a of forcesIn(q, true)){ const r = hitBy(n, 'missile', () => wmdShare(a, M.nbSoft, M.nbHard, W.bunker)); add(a.owner, r); nbD.set(q, (nbD.get(q) || 0) + r.dmg); }   // (nbD: the damage next door, for the client's numbers)
  let wrecked = [];
  if (!sea){ // building hits (two; the Bunker shields as for any hit), then every building knocked out (48 h); roads and rails cut (96 h); radiation (48 h)
    const hits = []; for (let i = 0; i < M.hits; i++){ const ks = BK.filter(k => S.bld[p][k] > 0); if (!ks.length) break; const k = ks[Math.floor(rng()*ks.length)], h = bldHit(p, k); hits.push(h); if (h.lost && !h.bunker) wrecked.push(BUILD[k].name); }
    if (hits.length) bunkerNews(p, hits, 'Nuclear strike');
    wmdCivil(p, M.civ, P.city ? M.popCity : M.pop, W.bunker);
    for (const k of BK) if (S.bld[p][k] > 0) knockOut(p, k, M.ko);
    damageLinks(p, M.links); setHaz(p, 'rad', M.zone, n); }
  const third = new Set();
  for (const q of nbs){ if (G.P[q].sea) continue; wmdCivil(q, M.nbCiv, M.nbPop); const o2 = S.owner[q]; if (o2 >= 0 && o2 !== n && o2 !== v) third.add(o2); }
  for (const o2 of third) addMem(o2, n, W.fallout);   // (fallout on a third nation's land: no war, DIP-1)
  removeEmpty();
  const dealt = Math.round([...by.values()].reduce((s0, r) => s0 + r.d, 0)), killed = [...by.values()].reduce((s0, r) => s0 + r.k, 0), own = by.get(n);
  IM.emit('fxMissile', {m, hit:true, dealt, owner:S.owner[p], nb:[...nbD]});
  const bt = sea ? '' : `; every building there knocked out for ${M.ko} h${wrecked.length ? `, ${wrecked.join(' and ')} wrecked` : ''}; radiation for ${M.zone} h`;
  if (isSeat(n)){ tell(n, `${M.name} hit ${where}: ${dealt} damage${killed ? `, ${pluN(killed, 'unit')} destroyed` : ''}${bt}.${own && own.d >= 0.5 ? ` Your own forces there${ring ? ' and next door' : ''} were hit too (${Math.round(own.d)} damage).` : ''}`, 'good', p); bump(n, 'unitsKilled', killed - (own ? own.k : 0)); }
  for (const me of seatsBut(n)){ const r = by.get(me);
    tell(me, r || S.owner[p] === me ? `${nationName(n)} detonated a nuclear weapon over ${where}: ${r ? `${Math.round(r.d)} damage to your forces${r.k ? `, ${pluN(r.k, 'unit')} lost` : ''}` : 'your forces were spared'}${bt}.` : `${nationName(n)} detonated a nuclear weapon over ${where}.`, 'bad', p);
    if (r) bump(me, 'unitsLost', r.k); } }
// satellites: a sinusoidal ground track crossing the map once per game day; the footprint, a strip along this hour's stretch of the track
// (VIS_KM.sat to each side, SAT_R in world units), identifies everything under it
const SAT_MAX = 3, SAT_COST = 220, SAT_C = {cash:SAT_COST, elec:25*RES_K, rare:10*RES_K}, SAT_R = VIS_KM.sat*KM_W;   // a launch: money, electronics and rare materials
function satPos(st, hr = S.hour){ const u = ((st.ph + (hr - st.h0)/24) % 1 + 1) % 1, x = u*WORLD_W, y = WORLD_H*0.5 + Math.sin(u*Math.PI*2*st.k + st.ph*6)*WORLD_H*st.amp; return [x, Math.max(OY, Math.min(WORLD_H - OY, y))]; }
// the strip a satellite sees this hour: the stretch of track it covers from the hour mark to the next, rSatR to each side ([x1, y1, x2, y2, r], world units;
// x2 is unwrapped next to x1 where the track crosses the map's edge)
function satStrip(st){ const [x1, y1] = satPos(st, S.hour); let [x2, y2] = satPos(st, S.hour + 1); if (x2 - x1 > WORLD_W/2) x2 -= WORLD_W; else if (x1 - x2 > WORLD_W/2) x2 += WORLD_W;
  return [x1, y1, x2, y2, rSatR(st.owner)]; }
const satSwath = st => visProvsIn(satStrip(st));   // the provinces whose point lies in the strip
function launchSat(n, p){ const N = S.nations[n]; S.sats = S.sats || []; if (!has(n, 'sat1') || S.sats.filter(x => x.owner === n).length >= rSatMax(n) || !hasC(N, SAT_C) || S.owner[p] !== n || !(S.bld[p].silo || p === N.capital)) return false;
  payC(N, SAT_C); S.sats.push({id:S.nid++, owner:n, ph:rng(), amp:0.18 + rng()*0.2, k:1 + Math.floor(rng()*2), h0:S.hour}); visCache = null;
  if (isSeat(n)){ tell(n, 'Reconnaissance satellite launched: it sweeps the globe once a day, revealing everything beneath its track.', 'good', p); cue(n, 'launch'); IM.emit('fxSat', p, n); }
  return true; }
