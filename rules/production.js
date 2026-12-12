// Iron Meridian rules: production. No DOM, canvas, window, storage, audio or camera in this file (node tools/split-lint.js checks it).
'use strict';
function ucost(n, t){ const U = UNITS[t], d = docOf(n), f = d ? d.cost : 1, c = {cash:Math.round(U.cost*f), oil:U.oil, metal:kRound(U.metal*f), iron:kRound((U.iron || 0)*f), elec:kRound((U.elec || 0)*f), rare:U.rare || 0, mp:U.mp};   // (goods rounded to RES_K)
  if (t === 'drone' && n >= 0 && S && S.nations[n]){ const lv = uavLv(n); c.elec += (lv - 1)*RES_K; if (lv >= 4) c.rare += 2*(lv - 3)*RES_K; }   // better UAVs: more electronics, rare materials from the armed UAV IV
  return c; }
// ---------- mobilization rules (no drawing, no UI): what a city needs before it can train a unit.
// A unit must be researched (units with no tech are known from day one) AND its city must have the unit's building(s) at the needed level, working.
const reqsOf = t => { const U = UNITS[t]; return U && U.reqs ? U.reqs : U && U.req ? (U.req2 ? [U.req, U.req2] : [U.req]) : []; };   // (U.reqs: infantry, from INF_NEEDS)
const bldOk = (p, t) => (!UNITS[t].coastal || navalCity(p)) && reqsOf(t).every(r => S.bld[p][r.b] >= r.l && !bdis(p, r.b));   // (Marines: a coastal city)
// why nation n cannot mobilize unit t in province p: null when it can, else {kind, why, b}: kind 'own' (not its province), 'city' (not a city),
// 'occ' (an occupied city: annex it first), 'tech' (research missing), 'bld' (building missing or too low; b = the building), 'ko' (building knocked out for a while)
function mobBlock(n, p, t){ const U = UNITS[t]; if (!U) return {kind:'unit', why:'Unknown unit'};
  if (S.owner[p] !== n) return {kind:'own', why:'Not your city'};
  if (U.merc) return mercBlock(n, p, t);   // (mercenaries: hired at the Mercenary Outpost, in the countryside)
  if (!G.P[p].city) return {kind:'city', why:'Units are mobilized in cities'};
  if (occSt(p) === 'occ') return {kind:'occ', why:'Occupied: annex the city to mobilize here'};   // (an occupied city: rules/economy.js annexCity)
  if (!unlocked(n, t)) return {kind:'tech', why:`Research required: ${RN[U.tech].name}`};
  if (U.coastal && !navalCity(p)) return {kind:'coast', why:`${U.name} train only in a coastal city (a naval city)`};
  for (const r of reqsOf(t)){ const B = BUILD[r.b], lv = S.bld[p][r.b] || 0, c = S.cons[p];
    if (lv < r.l) return {kind:'bld', b:r.b, l:r.l, why:!canBuildHere(p, r.b) ? `Needs ${artA(B.name)}: none can be built here` : c && c.k === r.b && c.lvl >= r.l ? `${B.name}${r.l > 1 ? ' ' + ROMAN[r.l] : ''} ready in ${hoursTxt(c.h)}` : r.b === 'fac' || r.l > 1 ? `Needs ${B.name} ${ROMAN[r.l]}` : `Build ${artA(B.name)} first`};   // ('Needs Army Base I', 'Needs Army Base II', 'Needs Naval Yard III': Roman numerals on every base, owner 2026-11-27)
    if (bdis(p, r.b)) return {kind:'ko', b:r.b, why:`${B.name} knocked out · ${bdisH(p, r.b)} h`}; }
  return null; }
// the one rule everything asks (city sheet, production list, queueing, the AI): '' when nation n may mobilize unit t in city p, else the reason in words
function canMobilize(n, p, t){ const k = mobBlock(n, p, t); return k ? k.why : ''; }
const reqText = (p, t, n) => canMobilize(n, p, t);
// a time left in game hours, in words: minutes under an hour (a quick build: "30 min", "15 min"), else whole hours ("24 h")
const hoursTxt = h => h > 0 && h < 1 ? `${Math.max(1, Math.round(h*60))} min` : `${Math.ceil(h)} h`;
// ---------- training queue limit: how many units may wait or train in one city at once. The mobilization queue is a membership feature (owner,
// 2026-11-25): a seat (a nation a person plays) without a membership trains one unit at a time per city (QUEUE_FREE: the unit in training, nothing
// waiting); a member's city queues QUEUE_MAX. Computer nations keep QUEUE_MAX (their strength and every all-computer balance baseline as before).
// The flag is S.nations[n].member (true, or absent: no membership), saved with the nation; there is no payment here: a host (the page's developer
// tools today, a store later) sets it with setMember. Ask queueMax(n), not the constants. Old saves have no flag (no membership) and keep the
// queues they hold, but cannot add to a city until it is below the limit. Missiles (silo) are not unit training and do not count.
// THE WAR CABINET (owner, 2026-12-04: the subscription's name; its in-game perks for a seat with the flag): a queue of QUEUE_WC units and
// CONS_WC buildings in each city (at most TRAIN_WC units training at once in a city), the fire modes and fire control (rules/combat.js), and the
// rally point extras (spawn, below). The flag is still N.member: the page sets it for the player's seat from the account's War Cabinet end date.
// Computer nations keep QUEUE_MAX and one building at a time; nothing here changes for a nation without the flag (every old save, every AI).
const QUEUE_MAX = 2, QUEUE_FREE = 1, QUEUE_WC = 4, CONS_WC = 4, TRAIN_WC = 2;
const isMember = n => n >= 0 && !!(S.nations[n] && S.nations[n].member);
// the War Cabinet on or off for nation n. Turned off: forces in a paid fire mode go back to Default (one dispatch); fire control, rally extras
// and waiting items stay stored but rest until it is on again (nothing already paid is lost)
function setMember(n, on){ const N = S.nations[n]; if (!N) return false; const was = !!N.member; if (on) N.member = true; else delete N.member;
  if (was && !on){ let k = 0; for (const a of S.armies) if (a.owner === n && a.fm){ if (FM_PAID[a.fm]){ delete a.fm; delete a.rf; k++; } }
    if (k) tell(n, `Your War Cabinet has ended: ${k === 1 ? 'one force is' : k + ' forces are'} back in the Default fire mode.`, 'info', null); }
  return true; }
const queueMax = n => isSeat(n) && !isMember(n) ? QUEUE_FREE : isSeat(n) && isMember(n) ? QUEUE_WC : QUEUE_MAX;
const queueUsed = p => S.queue[p].reduce((c, it) => c + (it.msl ? 0 : 1), 0);
const queueFull = (n, p) => queueUsed(p) >= queueMax(n);
// '' when city p can take another unit, else the reason in words
const queueWhy = (n, p) => !queueFull(n, p) ? '' : queueMax(n) < QUEUE_MAX ? `One unit at a time (War Cabinet: a queue of ${QUEUE_WC})` : `Training queue full (${queueMax(n)}/${queueMax(n)})`;
const nextLvl = (p, k) => S.bld[p][k] + 1;
// ---------- Recruiting Office (levels I-V): every unit trained in its city trains 10% faster per level, and the city gives 3k manpower a day at level I
// and 1.5k more per level. recPct / recMp are per level (the page words its tooltips from them), recSpeed is the city's training-time factor
const REC_MAX = 5;
const recLv = p => Math.max(0, Math.min(REC_MAX, (S.bld[p] && S.bld[p].rec) || 0));
const recPct = l => 10*Math.max(0, Math.min(REC_MAX, l || 0));
const recMp = l => l > 0 ? 1.5*(Math.min(REC_MAX, l) + 1) : 0;
const recSpeed = p => 1 - recPct(recLv(p))/100;
// the cost of a building priced from a table of levels (BUILD[k].lv): the same fields as buildCost
function lvCost(k, lvl){ const L = BUILD[k].lv[Math.max(1, Math.min(BUILD[k].max, lvl))], c = {cash:L.cash, metal:L.metal || 0, iron:L.iron || 0, elec:L.elec || 0, h:L.days*24}; if (L.mp) c.mp = L.mp; return c; }   // (mp: manpower, the Mercenary Outpost's only)
// all the speed bonuses multiply, but no unit trains in less than 30% of its base time
const TRAIN_MIN = 0.3;
const trainEff = (p, t, n) => Math.max(TRAIN_MIN, trainF(p, t)*(docOf(n) ? docOf(n).build : 1));
// a Recruiting Office level is finished in p: every unit queued or in training there has its REMAINING time cut by the new ratio at once
// (f0: each queued item's training factor before the level, from recBefore)
const recBefore = p => S.queue[p].map(it => it.msl ? 1 : trainEff(p, it.t, S.owner[p]));
const retimeIt = (it, r) => { it.h = Math.max(1, Math.round(it.h*r)); it.h0 = Math.max(it.h, Math.round((it.h0 || it.h)*r)); };   // (the share already trained is kept)
function recRetime(p, f0){ S.queue[p].forEach((it, i) => { if (it.msl || !(f0[i] > 0)) return; const r = trainEff(p, it.t, S.owner[p])/f0[i]; if (!(r < 1)) return; retimeIt(it, r); }); }
// the same for research (rGrant, rules/research.js): a step that makes a unit type train faster (a line's final level, rTrainF) cuts the REMAINING
// time of that type in every queue of the nation at once (gap G3, owner 2026-11-18). trainResBefore: each queued item's research factor before the step
const trainResBefore = n => ownedBy(n).filter(p => S.queue[p] && S.queue[p].length).map(p => [p, S.queue[p].map(it => it.msl || !UNITS[it.t] ? 1 : rTrainF(n, it.t))]);
function trainResRetime(n, f0){ for (const [p, f] of f0) S.queue[p].forEach((it, i) => { if (it.msl || !UNITS[it.t] || !(f[i] > 0)) return; const r = rTrainF(n, it.t)/f[i]; if (r < 1) retimeIt(it, r); }); }
// Army Base and Arms Industry prices rise 40% for every OTHER province of the nation that already has one of the same kind (built, or under construction),
// cash, materials and iron alike; the two do not raise each other's price. RISE_FREE: that many other provinces raise nothing. RISE_FROM: the level
// from which the price rises, and the level another province needs to count (default 1). The Army Base: level I costs the same everywhere and counts
// for nothing, so a nation can open one in every city (owner, 2026-11-25); levels II-V: the first two cost the base price, the third 40% more, the
// fourth 96% more..., counting the other provinces with level II or higher (built, or going up to it)
const FAC_RISE = 1.4;
const RISE_K = {fac:1, arms:1};
const RISE_FREE = {fac:1};
const RISE_FROM = {fac:2};
function facOthers(n, p, k = 'fac', l = 1){ let c = 0; for (const q of ownedBy(n)) if (q !== p && ((S.bld[q][k] || 0) >= l || (S.cons[q] && S.cons[q].k === k && S.cons[q].lvl >= l))) c++; return c; }
const riseCnt = (n, k, p, lvl = 1) => !RISE_K[k] || Math.max(1, lvl) < (RISE_FROM[k] || 1) ? 0 : Math.max(0, facOthers(n, p == null ? -1 : p, k, RISE_FROM[k] || 1) - (RISE_FREE[k] || 0));   // how many of the others raise the price of level lvl (the page's words)
const riseOf = (n, k, p, lvl = 1) => Math.pow(FAC_RISE, riseCnt(n, k, p, lvl));
function buildCost(n, k, lvl, p){ if (BUILD[k].lv){ const c = lvCost(k, lvl); if (k === 'fort' && has(n, 'log2')){ c.cash = Math.round(c.cash/2); c.metal = kRound(c.metal/2); c.iron = kRound(c.iron/2); c.elec = kRound(c.elec/2); } return c; }   // (a table's price; Combat Engineers: a Bunker at half price)
  const B = bldLv(k, lvl), m = Math.pow(1.6, lvl - 1)*(lvl === 1 && B.first ? B.first : 1)*riseOf(n, k, p, lvl), half = k === 'fort' && has(n, 'log2') ? 0.5 : 1; return {cash:Math.round(B.cost*m*half), metal:kRound(B.metal*m*half), iron:kRound((B.iron || 0)*m*half), elec:kRound(((B.elec || 0) + (lvl >= 4 ? (B.ecost || B.cost)*0.1*RES_K : 0))*m*half), h:B.hours != null ? B.hours : Math.round(B.days*24*(1 + 0.25*Math.max(0, lvl - 3)))}; }   // (B.hours: a level's own time, a fraction allowed)
// training time factors from the buildings in province p (BUILD SPEED, owner 2026-11-27): the base that trains the unit (trainBase: its first
// building need; the Army Base for ground units, Swarm Drones and Paratroopers, the Airbase for aircraft, the Naval Yard for ships) by its level
// (BASE_SPD, rules/data.js: nothing at levels I-III, 10% faster at IV, 20% at V), times the Recruiting Office's (recSpeed). facF: the Army Base's
const trainBase = t => { const r = reqsOf(t)[0]; return r ? r.b : null; };
const baseSpd = (k, l) => { const T = BASE_SPD[k]; return T ? T[Math.max(0, Math.min(T.length - 1, l || 0))] : 1; };
const facF = l => baseSpd('fac', l);
function trainF(p, t){ const b = trainBase(t); return (b ? baseSpd(b, S.bld[p][b]) : 1)*recSpeed(p); }
const trainH = (p, t, n) => Math.max(1, Math.round(UNITS[t].build*trainEff(p, t, n)*(n >= 0 ? rTrainF(n, t) : 1)));
const mslH = (p, k) => Math.max(1, Math.round(MISSILES[k].build*(1 - 0.1*Math.max(0, (S.bld[p].silo || 0) - 1))));
// (the Missile Silo needs Conventional Warhead, msl2: owner point 12. A silo an old save built with Cruise Missiles only stays and works)
function canBuildHere(p, k){ const B = BUILD[k], P = G.P[p]; if (k === 'silo' && !has(S.owner[p], 'msl2')) return false; return !P.sea && (B.where === 'any' || (B.where === 'city' && P.city) || (B.where === 'port' && navalCity(p)) || (B.where === 'rural' && !P.city && mercOn()) || (B.where === 'front' && !P.city)); }   // (front: the Field Hospital, a countryside province; the rest of its rule: fhospSiteWhy)   // (rural: the Mercenary Outpost, a countryside province of a game with mercenaries; the rest of its rule: mercSiteWhy)
function canAfford(n, t){ return unlocked(n, t) && hasC(S.nations[n], ucost(n, t)); }
const canRecruit = (n, p, t) => !canMobilize(n, p, t) && !queueFull(n, p) && canAfford(n, t);
function recruit(n, p, t){
  if (!canRecruit(n, p, t)) return false;
  const N = S.nations[n], c = ucost(n, t); payC(N, c);
  if (isSeat(n)){ const D = desk(n); (D.tut || (D.tut = {})).recruit = true; }
  const h = trainH(p, t, n), it = {t, h, h0:h}; if (isSeat(n) && isMember(n)) it.c = c;   // (a War Cabinet queue keeps what was paid: a waiting unit cancels for a full refund)
  S.queue[p].push(it); return true;
}
// the units of city p's queue that are training now (the rest wait): the first, and those on the other training lines (TRAIN_WC at most in a
// War Cabinet city). Missiles have their own line
const trainingN = p => { const q = S.queue[p], o = S.owner[p]; if (!q.length) return 0; const lines = 1 + (S.bld[p].fac || 0); return Math.min(q.length, lines, isSeat(o) && isMember(o) ? TRAIN_WC : Infinity); };
// cancel a waiting (not yet training) unit i of city p: the full price back. False when it is training or not there
function cancelQueued(n, p, i){ const q = S.queue[p]; if (S.owner[p] !== n || !q || i < trainingN(p) || i >= q.length || q[i].msl) return false;
  const it = q.splice(i, 1)[0], c = it.c || ucost(n, it.t), N = S.nations[n]; for (const k in c) if (c[k]) N[k] = (N[k] || 0) + c[k]; return true; }

// THE CONSTRUCTION QUEUE (War Cabinet): while a building goes up, a seat with the War Cabinet may queue more in the same city, CONS_WC in all
// (the one being built and CONS_WC - 1 waiting). S.cq[p] = [{k, lvl, o, h, c}] (absent: none; every old save, every AI). Each is paid when
// queued; the next starts the hour the one before is finished (cqNext); one that can no longer be built then is skipped and refunded, with a
// dispatch. A waiting one cancels for its full price (cancelCons). A captured or lost city loses its queue, as it loses its construction.
const consQ = p => (S.cq && S.cq[p]) || NONE;
const consUsed = p => (S.cons[p] ? 1 : 0) + consQ(p).length;
const consMax = n => isSeat(n) && isMember(n) ? CONS_WC : 1;
// the level of building k the next order in city p would build (after the one going up and the ones waiting)
const nextLvlQ = (p, k) => { let l = S.bld[p][k] || 0; const c = S.cons[p]; if (c && c.k === k) l = Math.max(l, c.lvl); for (const it of consQ(p)) if (it.k === k) l = Math.max(l, it.lvl); return l + 1; };
const consWhy = (n, p) => !S.cons[p] ? '' : consUsed(p) >= consMax(n) ? (consMax(n) > 1 ? `Construction queue full (${consMax(n)}/${consMax(n)})` : `One building at a time (War Cabinet: a queue of ${CONS_WC})`) : '';
function cqNext(p){ const Q = S.cq && S.cq[p]; if (!Q) return; const o = S.owner[p];
  while (Q.length && !S.cons[p]){ const it = Q.shift(), B = BUILD[it.k], nm = G.P[p].cityName || G.P[p].name;
    if (it.o !== o) continue;   // (the city changed hands: lost with it)
    if ((S.bld[p][it.k] || 0) + 1 === it.lvl && canBuildHere(p, it.k)){ S.cons[p] = {k:it.k, lvl:it.lvl, h:it.h, h0:it.h}; if (isSeat(o)) tell(o, `${B.name}${B.max > 1 ? ' ' + ROMAN[it.lvl] : ''} started in ${nm} (from the construction queue).`, 'info', p); break; }
    const N = S.nations[o]; if (N) for (const r in it.c) if (it.c[r]) N[r] = (N[r] || 0) + it.c[r];
    if (isSeat(o)) tell(o, `${B.name}${B.max > 1 ? ' ' + ROMAN[it.lvl] : ''} in ${nm} can no longer be built: taken off the queue and refunded.`, 'info', p); }
  if (!Q.length) delete S.cq[p]; }
// cancel waiting building i of city p: its full price back (the one going up cannot be cancelled). False when there is none
function cancelCons(n, p, i){ const Q = S.cq && S.cq[p]; if (S.owner[p] !== n || !Q || !(i >= 0 && i < Q.length)) return false;
  const it = Q.splice(i, 1)[0], N = S.nations[n]; for (const r in it.c) if (it.c[r]) N[r] = (N[r] || 0) + it.c[r];
  for (let j = i; j < Q.length; j++) if (Q[j].k === it.k){ const x = Q.splice(j, 1)[0]; j--; for (const r in x.c) if (x.c[r]) N[r] = (N[r] || 0) + x.c[r]; }   // (a higher level of the same building waiting behind it goes too, refunded)
  if (!Q.length) delete S.cq[p]; return true; }
function build(n, p, k){
  if (!BUILD[k]) return false;   // (no such building)
  if (S.cons[p] && S.owner[p] === n && consMax(n) > 1 && k !== 'annex'){   // a War Cabinet city that is building: queue it
    const B = BUILD[k], lvl = nextLvlQ(p, k), N = S.nations[n]; if (consUsed(p) >= consMax(n) || lvl > B.max || !canBuildHere(p, k)) return false;
    const c = buildCost(n, k, lvl, p); if (!hasC(N, c)) return false; payC(N, c);
    const fh = k === 'fort' && docOf(n) && docOf(n).fort ? Math.max(1, Math.round(c.h*docOf(n).fort)) : c.h, paid = {}; for (const r of CK) if (c[r]) paid[r] = c[r];
    ((S.cq || (S.cq = {}))[p] || (S.cq[p] = [])).push({k, lvl, o:n, h:fh, c:paid}); return true; }
  const B = BUILD[k], N = S.nations[n], lvl = nextLvl(p, k), c = buildCost(n, k, lvl, p);
  if (S.owner[p] !== n || S.cons[p] || lvl > B.max || !canBuildHere(p, k)) return false;
  if (bldSiteWhy(n, p, k)) return false;   // (the Mercenary Outpost: homeland, one a nation, not next to another nation's land, MERCENARIES 2.1; the Field Hospital: near the front)
  if (!isSeat(n) && !hasC(N, c)) aiBuyFor(n, c, 1.3, 40);   // an AI short of materials, iron or electronics for it buys them (a materials-poor power can still fortify)
  if (!hasC(N, c)) return false;
  payC(N, c); const fh = k === 'fort' && docOf(n) && docOf(n).fort ? Math.max(1, Math.round(c.h*docOf(n).fort)) : c.h; S.cons[p] = {k, lvl, h:fh, h0:fh}; return true;
}
/* RALLY POINT EXTRAS (War Cabinet; docs/SHOP-SUBSCRIPTION-PROPOSAL.md 4c). Today's rally point (desk(n).rally: city -> province) stays free
   for everyone. A seat with the War Cabinet may also give a city (each absent unless set; all in the seat's desk, saved with the game):
     rallyK[city] = {inf, arm, sup}: a point per kind of unit (infantry; armour; artillery and support), used before the city's plain point
     rallyS[city] = a sea zone: new ships sail there as a fleet of their own (without it they stay in port, as today)
     rallyA[city] = an airbase city of its own: new aircraft re-base there (without it they stay at this airbase, as today)
     rallyF[city] = a force's id: new ground units march to that force and merge into it while it has room under its stack limit
   With no route, no base or no force any more, that extra is dropped and the seat is told; the unit then does what it would do without it.
   Without the War Cabinet the extras rest (kept, not used). */
const RALLY_KINDS = {inf:'Infantry', arm:'Armour', sup:'Artillery and support'};
const rallyKind = t => RANGED_T.includes(t) || t === 'sam' || t === 'jam' ? 'sup' : UNITS[t].cls === 'armored' ? 'arm' : 'inf';
const rallyNm = v => G.P[v].cityName || G.P[v].name;
// a new ground unit of type t from city p marches to r; false (the unit not made) when there is no route
function rallyGo(n, p, t, r){ const na = addArmy(n, p, {}); na.u[t] = 1; na.m = 80; orderMove(na, r); if (na.path.length || na.to !== null) return true; na.u[t] = 0; removeEmpty(); return false; }
// the War Cabinet's extras for one new unit: true when the unit was sent on (nothing more to do)
function rallyExtra(n, p, t, D){ const air = UNITS[t].cls === 'air', sea = DOM_T[t] === 'sea';
  if (air){ const A = D.rallyA, r = A ? A[p] : null; if (r == null) return false;
    if (r === p || S.owner[r] !== n || !S.bld[r].air){ delete A[p]; tell(n, `Air rally point from ${rallyNm(p)} removed: ${rallyNm(r)} is no longer an airbase of yours.`, 'info', p); return false; }
    const w = addArmy(n, p, {}); w.air = {base:p, cd:0}; w.u[t] = rPack(n, t); w.m = 80;
    if (airCheck(w, r, null, 'rebase').ok && orderAir(w, r, 'rebase')) return true;
    w.u[t] = 0; removeEmpty(); delete A[p]; tell(n, `Air rally point from ${rallyNm(p)} to ${rallyNm(r)} removed: new aircraft cannot re-base there.`, 'info', p); return false; }
  if (sea){ const Z = D.rallyS, r = Z ? Z[p] : null; if (r == null) return false;
    if (rallyGo(n, p, t, r)) return true; delete Z[p]; tell(n, `Sea rally point of ${rallyNm(p)} removed: new ships have no route there. They stay in port.`, 'info', p); return false; }
  { const F0 = D.rallyF, id = F0 ? F0[p] : null; if (id != null){ const F = armyById(id);
      if (!F || F.owner !== n || !count(F) || F.air || F.fly || shipsOnly(F)){ delete F0[p]; tell(n, `Rally to a force from ${rallyNm(p)} removed: that force is gone.`, 'info', p); }
      else if (stackSizes(F).land + 1 <= STACK_LIM.land){ const na = addArmy(n, p, {}); na.u[t] = 1; na.m = 80; na.join = F.id;
        if (F.at !== p){ orderMove(na, F.at); if (!na.path.length && na.to === null){ na.u[t] = 0; removeEmpty(); delete F0[p]; tell(n, `Rally to ${armyName(F)} from ${rallyNm(p)} removed: no route to it.`, 'info', p); return false; } }
        return true; } } }
  { const K = D.rallyK && D.rallyK[p], k = rallyKind(t), r = K ? K[k] : null; if (r == null || r === p) return false;
    if (rallyGo(n, p, t, r)) return true; delete K[k]; if (!Object.keys(K).length) delete D.rallyK[p];
    tell(n, `${RALLY_KINDS[k]} rally point from ${rallyNm(p)} to ${rallyNm(r)} removed: no route there.`, 'info', p); return false; } }
function spawn(n, p, t){
  const air = UNITS[t].cls === 'air';
  const D0 = isSeat(n) ? desk(n) : null, RL = D0 ? D0.rally : null;   // a seat's rally points: new ground units march there on their own
  if (D0 && isMember(n) && (D0.rallyK || D0.rallyS || D0.rallyA || D0.rallyF) && rallyExtra(n, p, t, D0)) return;   // (War Cabinet extras first)
  // (ground units only: a new ship stays in port and joins its fleet below. With no route there the rally point is dropped, the seat is told,
  // and the unit joins the forces here as if there were none)
  if (!air && DOM_T[t] !== 'sea' && RL && RL[p] != null && RL[p] !== p){ const r = RL[p], na = addArmy(n, p, {}); na.u[t] = 1; na.m = 80; orderMove(na, r); if (na.path.length) return;
    na.u[t] = 0; removeEmpty(); delete RL[p]; const nm = v => G.P[v].cityName || G.P[v].name;
    tell(n, `Rally point from ${nm(p)} to ${nm(r)} removed: new units have no route there. They stay in ${nm(p)}.`, 'info', p); }
  const k = rPack(n, t);   // (a card of swarm drones holds six)
  // new units join an idle force of the same kind here that has room under its stack limit (STACK_LIM), otherwise they form a new force
  // (of the same kind: a new ship joins a fleet, ships only, and a ground unit a force with no ships, not the port's garrison or its docked fleet)
  const dm = DOM_T[t], room = x => stackSizes(x)[dm] + (dm === 'air' ? 1 + Object.values((x.air && x.air.pend) || {}).reduce((s0, v) => s0 + Math.ceil(v/k), 0) : k) <= STACK_LIM[dm];
  if (air){ const w = armiesOf(n).find(x => x.air && x.air.base === p && x.fly && UT.every(u => u === t || !x.u[u]) && room(x)); if (w && !armiesOf(n).some(x => x.air && x.at === p && !x.fly && UT.every(u => u === t || !x.u[u]))){ (w.air.pend || (w.air.pend = {}))[t] = (w.air.pend[t] || 0) + k; return; } }
  // (a computer nation's Mobile Anti-Air gun joins only a force with no other gun and no tanks or IFVs, and its tanks and IFVs only one with no gun: aiMaaOk, rules/ai.js)
  const nu = {u:{[t]:k}}, ok = x => isSeat(n) || aiMaaOk(x, nu);
  let a = armiesOf(n).find(x => x.at === p && x.to === null && x.path.length === 0 && !x.fly && (!!x.air === air) && (air ? UT.every(u => u === t || !x.u[u]) : dm === 'sea' ? shipsOnly(x) : !shipsN(x)) && room(x) && ok(x));
  if (!a){ a = addArmy(n, p, {}); if (air) a.air = {base:p, cd:0}; }
  const h0 = armyHP(a), m0 = UNITS[t].mrl0 || 80; a.m = h0 ? ((a.m ?? 80)*h0 + m0*UNITS[t].hp*k)/(h0 + UNITS[t].hp*k) : m0;   // (m0: the morale a new unit joins at; mercenaries 90, UNITS.mrl0)
  a.u[t] += k;
}
/* ---------------- Hospitals (owner 11 Dec 2026; HOSP_LV, FHOSP_LV, HOSP in rules/data.js; docs/HOSPITALS-1211.md) ----------------
   The Hospital (cities) and the Field Hospital (countryside near the front) speed up the healing of their owner's ground forces there
   (hospitalF, rules/combat.js); the Hospital also makes its city grow faster (hospGrow, rules/tick.js). Working levels: a knocked-out one counts 0 */
const hospLv = p => !G.P[p].city || bdis(p, 'hosp') ? 0 : Math.max(0, Math.min(BUILD.hosp.max, (S.bld[p] && S.bld[p].hosp) || 0));
const fhospLv = p => G.P[p].city || bdis(p, 'fhosp') ? 0 : Math.max(0, Math.min(BUILD.fhosp.max, (S.bld[p] && S.bld[p].fhosp) || 0));
// what a Hospital adds to its city's growth a day (a share: 0.006 at level V), for the city's owner only while it works
const hospGrow = p => { const l = hospLv(p); return l ? HOSP_LV[l].grow : 0; };
// the province of nation n nearest land held by a nation it is at war with, in steps over land, up to `max` (Infinity: none that near)
function frontDist(n, p, max){ const W = warsOf(n); if (!W.length) return Infinity; const d = new Map([[p, 0]]), q = [p];
  for (let i = 0; i < q.length; i++){ const u = q[i], du = d.get(u), o = S.owner[u]; if (o >= 0 && W.includes(o)) return du; if (du >= max) continue;
    for (const v of G.P[u].nbs) if (!G.P[v].sea && !d.has(v)){ d.set(v, du + 1); q.push(v); } }
  return Infinity; }
// why nation n may not build (or raise) a Field Hospital in province p ('' when it may), money and goods aside: the page's card and the computer
function fhospSiteWhy(n, p){ const P = G.P[p];
  if (!P || P.sea || S.owner[p] !== n) return 'Not your province';
  if (P.city) return 'Countryside only: a city has the Hospital';
  const l = (S.bld[p] && S.bld[p].fhosp) || 0; if (l > 0) return l >= BUILD.fhosp.max ? 'Highest level' : '';   // (built: it stays, and can be raised, when the front moves away)
  if (!warsOf(n).length) return 'Near the front only: you are at war with nobody';
  if (frontDist(n, p, HOSP.front) > HOSP.front) return `Near the front only: within ${HOSP.front} provinces of land held by a nation you are at war with`;
  return ''; }
// the one site rule the page and the computer ask for a building with one (money and goods aside): '' when nation n may build k in p
const bldSiteWhy = (n, p, k) => k === 'merc' ? mercSiteWhy(n, p) : k === 'fhosp' ? fhospSiteWhy(n, p) : '';
/* ---------------- Mercenaries (owner D2, approved 2026-12-03; docs/MERCENARIES.md) ----------------
   The Mercenary Outpost (BUILD.merc, MERC_LV in rules/data.js) stands in a countryside province of its nation's own homeland, one a nation, and
   hires the four contract units (MERC_T) in its own queue (the province's S.queue, the same queue limit as a city: queueMax). Only in a game made
   under the mercenary rule (S.mc: a new nations-world game; question 10). Its health, repairs and wrecking: rules/combat.js (mercHit, mercWreck);
   the manpower upkeep and the mercenary who leaves when money or manpower runs short: rules/economy.js (income0, mercLeave); the computer: rules/ai.js aiMerc */
const mercOn = () => !!(S && S.mc);
const mercLv = p => (S.bld[p] && S.bld[p].merc) || 0;
// nation n's outpost: the province where it stands or is going up (-1: none)
function mercAt(n){ for (const p of ownedBy(n)){ if ((S.bld[p].merc || 0) > 0) return p; const c = S.cons[p]; if (c && c.k === 'merc') return p; } return -1; }
// the contract cap of outpost level l (MERC_LV): mercenaries alive at once
const mercCap = l => l > 0 ? MERC_LV[Math.min(MERC_LV.length - 1, l)].cap : 0;
// nation n's mercenaries: alive in its forces, wherever they are, and in training
function mercCount(n){ let k = 0; for (const a of armiesOf(n)){ const u = a.u; k += (u.mrif || 0) + (u.mgrd || 0) + (u.mmad || 0) + (u.mdrn || 0); }
  for (const p of ownedBy(n)) for (const it of S.queue[p]) if (!it.msl && isMerc(it.t)) k++; return k; }
// the outpost's manpower upkeep a day at level l (k; MERC_LV upkMp: owner 2026-12-03, question 12 (a))
const mercUpk = l => l > 0 ? MERC_LV[Math.min(MERC_LV.length - 1, l)].upkMp : 0;
// a land province of nation n that borders land not its own (another nation's or independent land)
const mercBorder = (n, p) => G.P[p].nbs.some(v => !G.P[v].sea && S.owner[v] !== n);
const mercForeignHere = (n, p) => (byAt(p) || S.armies).some(a => a.at === p && a.owner !== n && count(a) > 0);
// the homeland countryside provinces of nation n where an outpost may be started: away from every border; a nation with none (a very small
// nation) may use its countryside province farthest from a foreign border (in provinces over its own land; ties: the lower number)
function mercSites(n){ const home = ownedBy(n).filter(p => !G.P[p].sea && !G.P[p].city && S.home[p] === n), ok = home.filter(p => !mercBorder(n, p));
  if (ok.length || !home.length) return ok;
  const d = new Map(), q = []; for (const p of ownedBy(n)) if (!G.P[p].sea && mercBorder(n, p)){ d.set(p, 1); q.push(p); }
  for (let i = 0; i < q.length; i++){ const p = q[i]; for (const v of G.P[p].nbs) if (!G.P[v].sea && S.owner[v] === n && !d.has(v)){ d.set(v, d.get(p) + 1); q.push(v); } }
  let best = -1, bd = -1; for (const p of home){ const v = d.get(p) || 0; if (v > bd){ bd = v; best = p; } } return best >= 0 ? [best] : []; }
// why nation n may not build (or raise) its outpost in province p ('' when it may), money and goods aside: the page's card and the computer
function mercSiteWhy(n, p){ const P = G.P[p]; if (!mercOn()) return 'Mercenary Outposts are in new nations-world games only';
  if (!P || P.sea || S.owner[p] !== n) return 'Not your province';
  if (P.city) return 'Countryside only: it cannot stand in a city';
  const at = mercAt(n); if (at >= 0 && at !== p) return `One Mercenary Outpost a nation: yours is at ${G.P[at].cityName || G.P[at].name}`;
  if (mercLv(p) > 0) return mercLv(p) >= BUILD.merc.max ? 'Highest level' : '';   // (built: it stays and can be raised even if the front comes near)
  if (S.home[p] !== n) return 'Only on your own homeland (not occupied or annexed land)';
  if (mercForeignHere(n, p)) return 'Foreign forces stand here';
  if (mercBorder(n, p) && !mercSites(n).includes(p)) return 'Not next to another nation’s land (or independent land)';
  return ''; }
// why nation n cannot hire mercenary t at p (mobBlock's answer for a mercenary; null when it can)
function mercBlock(n, p, t){ const U = UNITS[t], l = mercLv(p), need = U.req.l, B = BUILD.merc, c = S.cons[p];
  if (!mercOn()) return {kind:'merc', why:'Mercenaries are hired in new nations-world games only'};
  if (!l) return {kind:'bld', b:'merc', l:need, why:c && c.k === 'merc' ? `${B.name} ready in ${hoursTxt(c.h)}` : `Hired only at your ${B.name}`};
  if (l < need) return {kind:'bld', b:'merc', l:need, why:c && c.k === 'merc' && c.lvl >= need ? `${B.name} ${ROMAN[need]} ready in ${hoursTxt(c.h)}` : `Needs ${B.name} ${ROMAN[need]}`};
  if (bdis(p, 'merc')) return {kind:'ko', b:'merc', why:`${B.name} knocked out · ${bdisH(p, 'merc')} h`};
  const k = mercCount(n), cap = mercCap(l); if (k >= cap) return {kind:'cap', why:`Contract cap: ${k} / ${cap} mercenaries${l < B.max ? ` (${mercCap(l + 1)} at ${B.name} ${ROMAN[l + 1]})` : ''}`};
  return null; }
/* ---------------- Strategic missiles ----------------
   Where missiles are built and stored (owner point 12, docs/MISSILES.md 5 and 8): a Missile Silo builds and stores every kind its level allows
   (MISSILES[k].silo: the ballistic, the chemical and the Nuclear Cruise Missile from level I, the Nuclear Ballistic Missile from level II); Cruise Missiles need no silo: any city of yours with an
   Army Base, Airbase or Naval Yard (any level) builds them too, at most MSL_CITY stored plus queued in a city without a silo. Chemical and nuclear
   missiles have stock limits per silo and per nation, stored plus queued (MISSILES perSilo / perNation / grp). A stock is kept per province
   (S.mstock[p] = {cm, bm, ccm, chem, ncm, nuc}; an old save's missing kinds read 0 when first read). A chemical or nuclear stock belongs to the nation that built it (wo): when
   the city changes hands it is destroyed (M8: the hourly wmdSweep, rules/air.js); cruise and ballistic stocks pass to the new holder (Q19) */
const MSL_HOSTS = ['fac', 'air', 'yard'], MSL_CITY = 2;
// (MISSILES PLAN 2: every missing kind is filled with 0 when a stock is first read, so a v74 save's {cm, bm, chem, nuc} gets ccm and ncm, and an
// older one's {cm, bm} all four; nothing is converted: chem and nuc are the Chemical and Nuclear Ballistic Missiles)
const mstock = p => { const M = S.mstock || (S.mstock = {}); let m = M[p]; if (!m) m = M[p] = {}; for (const k in MISSILES) if (m[k] == null) m[k] = 0; return m; };
// a missile kind's warhead rules (MSL_WMD, or null: a cruise or ballistic missile), its body (cm, bm), and whether it is a chemical or nuclear kind
const mslW = k => MISSILES[k] && MISSILES[k].wmd ? MSL_WMD[MISSILES[k].wmd] : null, mslCar = k => MISSILES[k] ? MISSILES[k].car : 'bm', mslWmd = k => !!(MISSILES[k] && MISSILES[k].wmd);
const MSL_WK = Object.keys(MISSILES).filter(k => MISSILES[k].wmd);   // the chemical and nuclear kinds (their stock is destroyed with a captured city)
// nation N's latest launch of a missile with warhead w (chem, nuc), from its per-kind clocks (N.wmdT; a v74 save's chem and nuc clocks are the
// Chemical and Nuclear Ballistic Missiles' own), or null
const wmdLast = (N, w) => { let h = null; if (N && N.wmdT) for (const k in N.wmdT){ const v = N.wmdT[k]; if (v != null && MISSILES[k] && MISSILES[k].wmd === w && (h == null || v > h)) h = v; } return h; };
const mslCost = M0 => ({cash:M0.cost, oil:M0.oil, metal:M0.metal, iron:M0.iron, elec:M0.elec, rare:M0.rare});
const mslHost = p => MSL_HOSTS.some(k => (S.bld[p][k] || 0) > 0);   // an Army Base, Airbase or Naval Yard: cruise missiles without a silo
// city p can build and hold missile k: a silo of the missile's level, or (cruise missiles) a host city
const mslSite = (p, k) => { const sl = S.bld[p].silo || 0, M0 = MISSILES[k]; return !!M0 && (sl > 0 ? sl >= Math.max(1, M0.silo) : !M0.silo && mslHost(p)); };
// the launchers and the missile line of city p are out: its silo knocked out (a silo city), or every one of its Army Base, Airbase and Naval Yard (a city without a silo)
const mslDown = p => (S.bld[p].silo || 0) > 0 ? bdis(p, 'silo') : MSL_HOSTS.every(k => !(S.bld[p][k] > 0) || bdis(p, k));
const mslQueued = (p, k) => S.queue[p].reduce((c, it) => c + (it.msl && it.t === k ? 1 : 0), 0);
// missiles of kind k held at p: stored plus queued (a chemical or nuclear stock only while it is its builder's, wo)
const mslStored = (p, k) => { const m = S.mstock && S.mstock[p], v = (m && m[k]) || 0; return v > 0 && mslWmd(k) && m.wo !== S.owner[p] ? 0 : v; };
const mslHeld = (p, k) => mslStored(p, k) + mslQueued(p, k);
const mslNation = (n, k) => ownedBy(n).reduce((c, p) => c + mslHeld(p, k), 0);
// the kinds that share a cap with kind k (MSL_GRP: the Nuclear Ballistic Missile's 3 a nation, later with the ICBM), and nation n's held count of them
const mslGrp = k => { const g = MISSILES[k] && MISSILES[k].grp; return g ? Object.keys(MISSILES).filter(j => MISSILES[j].grp === g) : null; };
const mslGrpN = (n, k) => (mslGrp(k) || []).reduce((c, j) => c + mslNation(n, j), 0);
// nation n's stored missiles of kind k (held), how many of them stand where they can launch now (up: a silo kind in a working silo, a cruise
// missile with a working launcher) and, when none can, the hours until the first knocked-out launcher that holds them works again (h; 0: none
// will, the silo is gone). The missile strip reads "Damaged" for a kind with held > 0 and up 0
const mslUp = (n, k) => { const M0 = MISSILES[k]; let held = 0, up = 0, h = 0;
  for (const p of ownedBy(n)){ const v = mslStored(p, k); if (!v) continue; held += v; const sl = S.bld[p].silo || 0;
    if (M0.silo && !sl) continue;
    if (!mslDown(p)){ up += v; continue; }
    const t = sl ? bdisH(p, 'silo') : bdisH(p); if (t > 0 && (!h || t < h)) h = t; }
  return {held, up, h:up ? 0 : h}; };
// why nation n cannot start missile k in city p, resources aside ('' when it can)
function mslWhy(n, p, k){ const M0 = MISSILES[k]; if (!M0) return 'Unknown missile';
  if (S.owner[p] !== n) return 'Not your city';
  if (!has(n, M0.tech)) return `Research required: ${RN[M0.tech].name}`;
  const sl = S.bld[p].silo || 0;
  if (M0.silo > 1 && sl < M0.silo) return `Needs a Missile Silo ${ROMAN[M0.silo]}`;
  if (M0.silo === 1 && !sl) return 'Needs a Missile Silo';
  if (!sl && !mslHost(p)) return 'Needs an Army Base, Airbase, Naval Yard or Missile Silo';
  if (!sl && mslHeld(p, k) >= MSL_CITY) return `At most ${MSL_CITY} ${M0.name}s in a city without a silo (stored and building)`;
  if (M0.perSilo && mslHeld(p, k) >= M0.perSilo) return `At most ${M0.perSilo} ${M0.name}${M0.perSilo > 1 ? 's' : ''} per silo (stored and building)`;
  if (M0.perNation && mslNation(n, k) >= M0.perNation) return `At most ${M0.perNation} ${M0.name}s in all (stored and building)`;
  if (M0.grp && mslGrpN(n, k) >= MSL_GRP[M0.grp]) return `At most ${MSL_GRP[M0.grp]} of ${mslGrp(k).map(j => MISSILES[j].name + 's').join(' and ')} in all (stored and building)`;
  return ''; }
function canBuildMissile(n, p, k){ const M0 = MISSILES[k]; return !!M0 && !mslWhy(n, p, k) && hasC(S.nations[n], mslCost(M0)); }
function buildMissile(n, p, k){ if (!canBuildMissile(n, p, k)) return false; const M0 = MISSILES[k], N = S.nations[n]; payC(N, mslCost(M0)); const h = mslH(p, k); S.queue[p].push({t:k, h, h0:h, msl:true}); return true; }
// a missile finished in city p: into its stock (a chemical or nuclear one marks the stock as its builder's)
function mslDone(p, k){ const m = mstock(p); if (mslWmd(k)){ if (m.wo !== S.owner[p]) for (const j of MSL_WK) m[j] = 0; m.wo = S.owner[p]; } m[k]++; }
// the hour steps of production, construction, unit upgrades and research (one province / nation each; tick() runs them every game hour)
function prodHour(p){ const q = S.queue[p];
    if (S.owner[p] < 0){ q.length = 0; return; }
    { const it0 = q[0]; if (it0.msl ? mslDown(p) || !mslSite(p, it0.t) : reqsOf(it0.t).some(r => bdis(p, r.b))) return; }   // knocked-out building: its line waits (missiles: the silo, or a city's every launcher; a missile whose silo level was wrecked below its own waits for it)
    const lines = 1 + S.bld[p].fac;            // each Army Base level adds a training line
    const o0 = S.owner[p], cap = isSeat(o0) && isMember(o0) ? TRAIN_WC : Infinity;   // (a War Cabinet queue of 4: at most 2 train at once; nothing changes for a queue of 2)
    for (let i = 1; i < Math.min(lines, q.length, cap); i++) if (q[i].h > 1) q[i].h--;
    if (q[0].msl){ if (--q[0].h <= 0){ const it = q.shift(); mslDone(p, it.t); if (isSeat(S.owner[p])){ tell(S.owner[p], `${MISSILES[it.t].name} ready in ${G.P[p].cityName}.`, 'good', p); fxAt('ready', p, {}, null, S.owner[p]); cue(S.owner[p], 'ready'); } } return; }
    if (--q[0].h <= 0){ const it = q.shift(); spawn(S.owner[p], p, it.t);
      const o = S.owner[p]; if (isSeat(o)){ fxAt('ready', p, {}, null, o); cue(o, 'ready'); tell(o, `${UNITS[it.t].name} ready in ${G.P[p].cityName || G.P[p].name}.`, '', p); } } }   // (Repeat production: repeatHour)
// Repeat production (a seat's per-city order, desk(n).repeat: city -> unit type): every hour, after the production step, a ticked city of n with an
// empty queue starts the next unit itself: right after one finishes, when it was ticked on an idle city, and again once a pause for resources is
// over. A pause is told once (desk(n).repP marks it) and the restart is told too
function repeatHour(n){ const D = desk(n), RP = D.repeat; if (!RP) return; const PS = D.repP || (D.repP = {});
  for (const k in RP){ const p = +k, t = RP[k]; if (S.owner[p] !== n || S.queue[p].length || !UNITS[t]) continue; const nm = G.P[p].cityName || G.P[p].name;
    if (recruit(n, p, t)){ if (PS[p]){ delete PS[p]; tell(n, `Repeat production resumed in ${nm}: ${UNITS[t].name}.`, 'info', p); } }
    else if (!PS[p]){ PS[p] = 1; const why = canMobilize(n, p, t); tell(n, `Repeat production paused in ${nm}: ${why ? why.charAt(0).toLowerCase() + why.slice(1) : 'not enough resources'} for ${UNITS[t].name}. It starts again by itself.`, 'info', p); } }
  for (const k in PS) if (!RP[k]) delete PS[k]; }
// a construction of under an hour (h0 < 1: Army Base I, 30 minutes) counts down a quarter hour at each 15-minute step (consQuarter at the three
// battle steps, consHour at the hour's own step), so it stands exactly on time; every other construction counts whole hours at the hour's step
const consStep = c => c.h0 < 1 ? 0.25 : 1;
function consQuarter(){ for (let p = 0; p < G.P.length; p++){ const c = S.cons[p]; if (c && c.h0 < 1) consHour(p); } }
function consHour(p){ const c = S.cons[p];
    if (S.owner[p] < 0){ S.cons[p] = null; return; }
    if (c.k === 'annex'){ if (S.owner[p] !== c.o){ S.cons[p] = null; return; } if ((c.h -= 1) <= 1e-9) annexDone(p); return; }   // Annex City (rules/economy.js): whole hours
    if ((c.h -= consStep(c)) <= 1e-9){ const f0 = c.k === 'rec' ? recBefore(p) : null; S.bld[p][c.k] = c.lvl; S.cons[p] = null; if (f0) recRetime(p, f0); if (c.k === 'fort') bunkerFull(p); if (c.k === 'merc') mercFull(p);
      IM.emit('built', S.owner[p], p, c.k, c.lvl);   // (the player's XP for a building level: xp.js)
      if (isSeat(S.owner[p])) tell(S.owner[p], `${BUILD[c.k].name}${BUILD[c.k].max > 1 ? ' ' + ROMAN[c.lvl] : ''} completed in ${G.P[p].cityName || G.P[p].name}.${f0 && f0.length ? ' Units in training there will be ready sooner.' : ''}`, 'good', p);
      if (S.cq && S.cq[p]) cqNext(p); } }   // (the construction queue: the next one starts now)
/*@DEV*/
// developer mode rules (test build only). They finish, pay and create through the game's own steps: startResearch, researchHour,
// consHour, prodHour, engHour, addArmy. devHour runs at the top of every game hour; devDone also runs right after a click (instant while paused).
function devFill(N){ for (const k of CK){ const v = DEV_FILL*(isGood(k) ? RES_K : 1); if (!((N[k] || 0) >= v)) N[k] = v; } }   // unlimited resources: all seven topped up
function devDone(n){ const N = S && S.nations[n]; if (!N || !N.alive) return 0; let k = 0;
  if (DEV.research) for (const s of R_SLOTS) if (N[s]){ N[s].h = 1; researchSlotHour(N, s); k++; }
  if (DEV.instant){
    if (N.eng){ N.eng.h = 1; engHour(N); k++; }
    for (let p = 0; p < G.P.length; p++){ if (S.owner[p] !== n) continue;
      if (S.cons[p]){ S.cons[p].h = consStep(S.cons[p]); consHour(p); k++; }
      const q = S.queue[p]; for (let i = q.length; i > 0 && q.length; i--){ const L = q.length, it = q[0]; it.h = 1; prodHour(p); if (q.length === L && q[0] === it) break; k++; } } }   // (a knocked-out line waits; repeat orders run once per pass)
  if (k) visCache = null; return k; }
function devHour(n){ const N = S.nations[n]; if (!N || !N.alive) return; if (DEV.res) devFill(N); devDone(n); }
// research every technology at once (free: the stocks are restored afterwards)
function devResearchAll(n){ const N = S.nations[n]; if (!N || !N.alive) return 0; const keep = Object.fromEntries(CK.map(k => [k, N[k]])); let k = 0;
  for (const s of R_SLOTS) if (N[s]){ N[s].h = 1; researchSlotHour(N, s); k++; }
  for (let go = true; go;){ go = false; for (const T of RNODES){ if (rNextLv(n, T.id)){ rGrant(N, T.id, T.lv.length); k++; } } }
  Object.assign(N, keep); visCache = null; return k; }
// spawn: a new force of k units of type t for nation n in province p (ground and air on land, ships at sea or in a port city), built by addArmy
function devSpawnOk(p, t){ const U = UNITS[t], P = G.P[p]; return !!U && !!P && (U.cls === 'naval' ? shipPlaceOk(p) : !P.sea); }
function devSpawn(n, p, t, k){ if (!S.nations[n] || !S.nations[n].alive || !devSpawnOk(p, t)) return null;
  const a = addArmy(n, p, {[t]:Math.max(1, Math.min(999, Math.round(k) || 1))}); if (UNITS[t].cls === 'air') a.air = {base:p, cd:0}; visCache = null; return a; }
/*@ENDDEV*/
