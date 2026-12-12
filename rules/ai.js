// Iron Meridian rules: ai. No DOM, canvas, window, storage, audio or camera in this file (node tools/split-lint.js checks it).
'use strict';
// AI: escort its own threatened routes, raid its enemies' trade with submarines and warships, blockade their lanes at a chokepoint or off
// their ports, and pause its own routes whose convoys would be lost
function aiTrade(n){ const T = S.trade; if (!T || !S.nations[n].alive) return; const mine = T.routes.filter(r => trMine(r, n) && r.kind === 'sea');
  const fleets = armiesOf(n).filter(a => shipsOnly(a) && a.to === null && !a.path.length && !a.sail && count(a) && !S.battles.includes(a.at));
  for (const a of fleets){ if (healthFrac(a) < 0.5 && (a.escort != null || a.raid || a.blk)){ delete a.escort; delete a.raid; delete a.blk; const y = G.P.find(P => S.owner[P.id] === n && S.bld[P.id].yard); if (y) a.path = pathFor(a, a.at, y.id); } }
  // 1. escort the most valuable routes raided in the last three days or blockaded now
  const threat = mine.filter(r => S.hour - r.raid < 72 || r.f < 1).sort((x, y) => (trSide(y, n) || {cash:0}).cash - (trSide(x, n) || {cash:0}).cash);
  for (const r of threat.slice(0, 2)){ if (armiesOf(n).some(a => a.escort === r.id)) continue; let pick = null, bd = 1e9;
    for (const a of fleets){ if (a.escort != null || a.blk || a.path.length || healthFrac(a) < 0.5 || !(a.u.frig || a.u.crui)) continue; const d = hexDist(G.P[a.at].cc, G.P[r.path[Math.floor(r.path.length/2)]].cc); if (d < bd && d < 40){ bd = d; pick = a; } }
    if (pick){ pick.escort = r.id; delete pick.raid; } }
  // 2. pause an own route whose next convoy is likely lost (raid risk above 55%, no escort on it); resume it once the risk is below 30% or an
  // escort guards it (checked every AI trade turn, so a paused route does not stay paused when the raiders leave)
  for (const r of mine){ if (r.pause != null && r.pause !== n) continue; const risk = trRisk(r), esc = S.armies.some(a => a.escort === r.id && count(a));
    if (r.pause == null && risk > 0.55 && !esc && r.f0 > 0) tradePause(n, r.id, true);
    else if (r.pause === n && (risk < 0.3 || esc)) tradePause(n, r.id, false); }
  // 3. raid: at war, idle fleets with submarines or frigates hunt enemy convoys within reach (half of them at most while own trade is threatened)
  // a raid ends when the route is gone or at peace, or after six quiet days on station (then the fleet looks for a better hunting ground)
  for (const a of fleets) if (a.raid && (!routeById(a.raid.r) || !trHostile(routeById(a.raid.r), n) || (a.raid.t != null && S.hour - a.raid.t > 24*6 && S.hour - routeById(a.raid.r).raid > 24*3))) delete a.raid;
  if (!warsOf(n).length){ for (const a of fleets) if (a.blk && a.blk.ai) delete a.blk; return; }
  const foe = T.routes.filter(r => r.kind === 'sea' && !trMine(r, n) && trHostile(r, n)); if (!foe.length) return;
  const zv = new Map(); for (const r of foe){ const v = ((r.va ? r.va.cash : 0) + (r.vb ? r.vb.cash : 0)); for (const z of r.path) zv.set(z, (zv.get(z) || 0) + v); }
  const guardAt = (x, y, km) => { let g = 0; for (const l of SEAA.values()) for (const b of l) if (b.owner >= 0 && atWar(n, b.owner)){ const [bx, by] = armyXY(b); if (Math.hypot(bx - x, by - y)/KM_W <= km) g += navPw(b)*stackStr(b); } return g; };   // (army efficiency both ways, rules/combat.js stackStr)
  // 4. blockade: one fleet of frigates or cruisers (two for a navy of four fleets or more) closes the chokepoint, or the port approach, that
  // carries the most enemy trade within reach; it lifts the blockade when it has stopped nothing for four days or the war is over
  { for (const a of fleets) if (a.blk && a.blk.ai && S.hour - a.blk.t > 96 && !T.routes.some(r => r.bk === a.id)) delete a.blk;
    const want = fleets.length >= 4 ? 2 : fleets.length >= 2 ? 1 : 0; let have = armiesOf(n).filter(a => a.blk).length;
    if (have < want){ const sites = [];
      for (const q of chokes()){ let v = 0; for (const r of foe){ const D = trDetour(r); if (D && trNear(D.B, q.x, q.y).d <= 150) v += (r.va ? r.va.cash : 0) + (r.vb ? r.vb.cash : 0); } if (v > 0) sites.push({x:q.x, y:q.y, z:G.prov[q.c], v:v*1.5}); }
      for (const r of foe){ const D = trDetour(r); if (!D || D.cut) continue; const B = D.B, ends = [[r.a, B.cells[0]], [r.b, B.cells[B.cells.length - 1]]];
        for (const [o, c] of ends){ if (o < 0 || !atWar(n, o)) continue; const C = trCells(); sites.push({x:C.cx[c], y:C.cy[c], z:G.prov[c], v:(r.va ? r.va.cash : 0) + (r.vb ? r.vb.cash : 0)}); } }
      for (const s of sites.sort((p, q) => q.v - p.v)){ if (have >= want) break; if (armiesOf(n).some(b => b.blk && b.dest && Math.hypot(b.dest.x - s.x, b.dest.y - s.y) < 1)) continue;
        let pick = null, bd = 1e9; for (const a of fleets){ if (a.escort != null || a.raid || a.blk || a.path.length || healthFrac(a) < 0.6 || !(a.u.frig || a.u.crui)) continue; const d = hexDist(G.P[a.at].cc, G.P[s.z].cc); if (d < bd && d < 30){ bd = d; pick = a; } }
        if (!pick || guardAt(s.x, s.y, 300) > navPw(pick)*stackStr(pick)*1.2 || !fleetGo(pick, s.z, s.x, s.y)) continue; pick.blk = {t:S.hour, ai:1}; have++; } } }
  let raiding = fleets.filter(a => a.raid).length; const cap = Math.max(1, Math.ceil(fleets.length*(threat.length ? 0.5 : 0.7)));
  for (const a of fleets){ if (raiding >= cap) break; if (a.escort != null || a.raid || a.blk || a.path.length || healthFrac(a) < 0.6 || !(a.u.sub || a.u.frig || a.u.crui)) continue;
    if (!G.P[a.at].sea && rng() < 0.4) continue;   // some fleets keep the old coastal patrol duty
    const pw = navPw(a)*stackStr(a), seen = new Map([[a.at, 0]]), q = [a.at]; let best = -1, bs = 0;
    for (let h = 0; h < q.length; h++){ const u = q[h], du = seen.get(u); if (du >= 14) continue;
      for (const v of G.P[u].nbs){ if (seen.has(v) || !G.P[v].sea) continue; seen.set(v, du + 1); q.push(v); const val = zv.get(v); if (!val) continue;
        let guard = 0; for (const w of [v, ...G.P[v].nbs]) for (const x of SEAA.get(w) || []) if (x.owner >= 0 && atWar(n, x.owner)) guard += navPw(x)*stackStr(x);
        if (guard > pw*1.2) continue; const sc = val/(1 + du*0.25)*(a.u.sub ? 1.2 : 1); if (sc > bs){ bs = sc; best = v; } } }
    if (best < 0) continue; const fr = foe.find(r => r.path.includes(best)), sp = trSpot(fr, best) || {x:G.P[best].x, y:G.P[best].y};
    if (!fleetGo(a, best, sp.x, sp.y)) continue; a.raid = {r:fr.id, z:best, t:S.hour}; raiding++; } }
// AI patrol aircraft: an enemy route zone (convoys to hit) or an own raided route (subs to find) when no ships are in sight
function aiTradeHunt(n, B, r){ if (!S.trade) return -1; let best = -1, bs = 0;
  for (const R of S.trade.routes){ if (R.kind !== 'sea') continue; const own = trMine(R, n), foe = !own && trHostile(R, n); if (!foe && !(own && S.hour - R.raid < 72)) continue;
    const z = own && R.raidZ >= 0 ? R.raidZ : R.path[Math.floor(R.path.length/2)]; if (hexDist(B.cc, G.P[z].cc) > r) continue; const v = (R.va ? R.va.cash : 0) + (R.vb ? R.vb.cash : 0) + (own ? 8 : 0); if (v > bs){ bs = v; best = z; } }
  return best; }
// AI air targets: hostile forces per province within reach of an airbase (cached per call), scored per wing type
function aiFoesNear(n, B, r){ const out = []; for (const [pid, list] of provPowers()){ if (hexDist(B.cc, G.P[pid].cc) > r) continue; let pw = 0; for (const [o, p0] of list) if (o >= 0 && o !== n && atWar(n, o)) pw += p0; if (pw > 0) out.push([pid, pw]); } return out; }
function aiDroneTarget(n, B, r, T){ const plan = S.plans && S.plans[n]; let best = -1, bs = 0;
  for (const [pid, pw] of aiFoesNear(n, B, r)){ const foes = stationaryAt(pid).filter(b => b.owner >= 0 && atWar(n, b.owner)); if (!foes.length) continue; let sam = 0, jam = 0, soft = 0, guns = 0, armor = 0;
    for (const b of foes){ sam += b.u.sam || 0; jam += b.u.jam || 0; guns += (b.u.art || 0) + (b.u.mlrs || 0); armor += b.u.tank || 0; for (const t of UT) if (UNITS[t].cls === 'soft') soft += b.u[t]; }
    let sc = T === 'swarm' ? pw*0.4 + sam*9 + guns*5 + soft*1.2 - jam*4 - armor*1.5 : pw*0.5 + sam*6 + guns*6 + jam*5 + armor*1.5;
    if (plan && (pid === plan.tgt || G.P[plan.tgt].nbs.includes(pid))) sc *= 1.6; if (S.owner[pid] === n) sc *= 1.4;
    if (sc > bs){ bs = sc; best = pid; } }
  if (T === 'sdrone'){ for (const P of G.P){ const o = S.owner[P.id]; if (o < 0 || o === n || !atWar(n, o) || !P.city || hexDist(B.cc, P.cc) > r) continue; const k = bestBld(P.id); if (!k) continue; const sc = BLD_VAL[k]*4*(1 + 0.3*S.bld[P.id][k]); if (sc > bs){ bs = sc; best = P.id; } } }
  return bs >= (T === 'swarm' ? 5 : 8) ? best : -1; }
function aiBombTarget(n, B, r){ let best = -1, bs = 0;
  for (const P of G.P){ const o = S.owner[P.id]; if (o < 0 || o === n || !atWar(n, o) || !P.city || hexDist(B.cc, P.cc) > r || stormAt(P.id)) continue;   // a storm over the city would ground the raid: pick another
    let sc = BK.reduce((s0, k) => s0 + BLD_VAL[k]*S.bld[P.id][k], 0) + (isCapital(P.id) ? 6 : 0); const foes = stationaryAt(P.id).filter(b => atWar(n, b.owner)); sc += foes.reduce((s0, b) => s0 + power(b), 0)*0.15;
    const sam = foes.reduce((s0, b) => s0 + (b.u.sam || 0) + 0.5*(b.u.maa || 0), 0), cap = capOver(P.id, n).reduce((s0, b) => s0 + count(b), 0); sc /= 1 + 0.35*sam + 1.5*cap;   // (a Mobile Anti-Air gun counts half a SAM: x2.0 on bombers, a SAM x4.0)
    if (sc > bs){ bs = sc; best = P.id; } }
  return bs >= 6 ? best : -1; }
// UAV: watch the planned objective (or the busiest enemy front province) that nothing is revealing yet; armed UAVs prefer provinces with enemies
function aiReconTarget(n, B, r){ const plan = S.plans && S.plans[n], R0 = S.reveal || {}, armed = uavLv(n) >= 4;
  if (plan && hexDist(B.cc, G.P[plan.tgt].cc) <= r && !((R0[plan.tgt] || 0) > S.hour + 6) && !stationaryAt(plan.tgt).some(b => atWar(n, b.owner) && b.u.jam)) return plan.tgt;
  let best = -1, bs = 0; for (const P of G.P){ const o = S.owner[P.id]; if (P.sea || o < 0 || o === n || !atWar(n, o) || hexDist(B.cc, P.cc) > r) continue; if (!P.nbs.some(v => S.owner[v] === n)) continue;
    const foes = stationaryAt(P.id).filter(b => atWar(n, b.owner)), jam = foes.reduce((s0, b) => s0 + (b.u.jam || 0), 0); let sc = (P.city ? 2 : 1) + (armed ? foes.reduce((s0, b) => s0 + power(b), 0)*0.05 : 0); sc /= 1 + jam; if (sc > bs){ bs = sc; best = P.id; } }
  return best; }
// AWACS: orbit over an own province behind the front, closest to the planned objective (or the most contested border)
function aiOrbitTarget(n, B, r){ const plan = S.plans && S.plans[n]; let best = -1, bs = -1e9;
  for (const P of G.P){ if (P.sea || S.owner[P.id] !== n || hexDist(B.cc, P.cc) > r) continue; if (P.nbs.some(v => S.owner[v] >= 0 && atWar(n, S.owner[v]))) continue;   // one step behind the line
    const sc = plan ? -hexDist(P.cc, G.P[plan.tgt].cc) : P.nbs.reduce((s0, v) => s0 + G.P[v].nbs.filter(w => S.owner[w] >= 0 && atWar(n, S.owner[w])).length, 0); if (sc > bs){ bs = sc; best = P.id; } }
  return best; }
// maritime patrol: the sea zone in reach with the most hostile naval power (subs count double), else one off an own port when at war
function aiSeaHunt(n, B, r){ let best = -1, bs = 0;
  for (const P of G.P){ if (!P.sea || hexDist(B.cc, P.cc) > r) continue; const sc = stationaryAt(P.id).filter(b => b.owner >= 0 && atWar(n, b.owner) && shipsN(b)).reduce((s0, b) => s0 + power(b)*(b.u.sub ? 2 : 1), 0); if (sc > bs){ bs = sc; best = P.id; } }
  if (best < 0 && rng() < 0.6){ const tz = aiTradeHunt(n, B, r); if (tz >= 0) best = tz; }   // convoys on enemy trade routes, or the subs raiding ours
  if (best < 0 && warsOf(n).length && rng() < 0.3){ const ports = G.P.filter(P => S.owner[P.id] === n && P.city && P.coast && hexDist(B.cc, P.cc) <= r); if (ports.length){ const pt = ports[Math.floor(rng()*ports.length)], sz = pt.nbs.find(v => G.P[v].sea); if (sz != null) best = sz; } }
  return best; }
// short-range strike wings with nothing in reach move up to the own airbase closest to the main enemy (planned objective, else nearest enemy land)
function aiForward(n, a, B, r){ if (!warsOf(n).length || rng() > 0.5) return; const plan = S.plans && S.plans[n];
  let goal = plan ? G.P[plan.tgt] : null; if (!goal){ let bd = 1e9; for (const P of G.P){ const o = S.owner[P.id]; if (P.sea || o < 0 || o === n || !atWar(n, o)) continue; const d = hexDist(B.cc, P.cc); if (d < bd){ bd = d; goal = P; } } } if (!goal) return;
  const d0 = hexDist(B.cc, goal.cc); let best = -1, bd = d0 - 2;
  const pad = a.u.swarm > 0, keep = pad ? 3 : 0;   // swarms move up to any own city, staying a few hexes behind the front
  for (const P of G.P){ if (P.sea || S.owner[P.id] !== n || !(S.bld[P.id].air || (pad && swarmPad(a, P.id))) || P.id === a.air.base || hexDist(B.cc, P.cc) > r) continue; const d = hexDist(P.cc, goal.cc); if (d < keep) continue; if (d < bd){ bd = d; best = P.id; } }
  if (best >= 0) orderAir(a, best); }
function aiAir(n){
  for (const a of armiesOf(n)){ if (!a.air || a.fly || (a.air.cd || 0) > 0 || !count(a)) continue;
    // maintenance: worn or damaged wings stand down; where nothing repairs them they fly back to the best own airbase in reach
    if (wingCond(a) < WEAR_WARN + 0.05) a.air.mnt = 1; else if (a.air.mnt && (wingCond(a) >= 0.85 || maintRate(a) <= 0)) delete a.air.mnt;
    if (healthFrac(a) < 0.5 || a.air.mnt){ if (maintRate(a) < 0.12){ const mb = maintBase(a); if (mb >= 0) orderAir(a, mb); } continue; }
    const r = wingRange(a)*(wingCond(a) < 0.7 ? 0.6 : 1), B = G.P[a.air.base], T = wingT(a);
    if (T === 'drone'){ if (!warsOf(n).length) continue; const tg = aiReconTarget(n, B, r); if (tg >= 0) orderAir(a, tg); continue; }
    if (T === 'awacs'){ if (!warsOf(n).length) continue; const tg = aiOrbitTarget(n, B, r); if (tg >= 0) orderAir(a, tg); continue; }
    if (T === 'mpa'){ const tg = aiSeaHunt(n, B, r); if (tg >= 0) orderAir(a, tg); continue; }
    if (isBmb(T)){ const tg = aiBombTarget(n, B, r); if (tg >= 0) orderAir(a, tg); else aiForward(n, a, B, r); continue; }
    if (T === 'swarm' || T === 'sdrone'){ const tg = aiDroneTarget(n, B, r, T); if (tg >= 0) orderAir(a, tg); else aiForward(n, a, B, r); continue; }
    if (isStriker(a)){ let best = -1, bs = 0;
      for (const [pid, list] of provPowers()){ if (hexDist(B.cc, G.P[pid].cc) > r) continue; let sc = 0;
        for (const [o, pw] of list) if (o >= 0 && atWar(n, o)) sc += pw*(isSeat(o) ? 1.1 : 1);
        if (S.owner[pid] === n) sc *= 1.5;              // enemies on our soil first
        if (sc > bs){ bs = sc; best = pid; } }
      if (best >= 0 && bs > 8) orderAir(a, best);
      else if (warsOf(n).length && rng() < 0.6){ const tg = aiInterdict(n, B, r); if (tg >= 0) orderAir(a, tg); }
    } else { let best = -1, bs = 0;
      const H = (S.airHit && S.airHit[n]) || {drone:0, bomb:0, air:0}, airThreat = H.drone + H.bomb + H.air;
      for (const P of G.P){ if (S.owner[P.id] !== n || P.sea || hexDist(B.cc, P.cc) > r) continue;
        const sc = (S.battles.includes(P.id) ? 3 : 0) + (H.bp && S.hour - (H.bp[P.id] ?? -1e9) < 72 ? 6 + BK.reduce((s0, k) => s0 + S.bld[P.id][k], 0)*0.5 : 0) + P.nbs.filter(v => S.owner[v] >= 0 && atWar(n, S.owner[v])).length*(P.city ? 2 : 1) + (airThreat > 1 ? (P.city ? 1.5 : 0) + BK.reduce((s0, k) => s0 + S.bld[P.id][k], 0)*0.25*Math.min(3, airThreat) : 0);
        if (sc > bs){ bs = sc; best = P.id; } }
      if (best >= 0 && bs >= 2 && best !== a.air.base) orderAir(a, best); }
  }
}
// interdiction: an enemy rail hub or highway junction near the front, best where enemy columns are moving through it
function aiInterdict(n, B, r){ let best = -1, bs = 0;
  for (const P of G.P){ const o = S.owner[P.id]; if (P.sea || o < 0 || o === n || !atWar(n, o) || !P.lk.size || hexDist(B.cc, P.cc) > r) continue;
    let sc = 0; for (const lk of P.lk.values()){ if (lk.dmg > 0) continue; sc += railLv(lk)*2 + (roadLv(lk) >= 3 ? 1 : 0); } if (sc < 4) continue;
    const near = P.nbs.some(v => S.owner[v] === n) ? 2 : P.nbs.some(v => G.P[v].nbs.some(w => S.owner[w] === n)) ? 1.4 : 0.6;
    let moving = 0; for (const x of S.armies) if (x.owner === o && x.to !== null && (x.to === P.id || x.at === P.id)) moving++;
    sc *= near*(1 + moving); if (sc > bs){ bs = sc; best = P.id; } }
  return bs >= 6 ? best : -1; }
// enemy power of n in each province: forces standing there and forces arriving within `soon` hours (the cruise and ballistic missiles' targets: IMP-8,
// a force on the move counts where it will stand when the missile lands; a person's forces weigh a tenth more)
function aiFoePw(n, soon){ const M = new Map();
  for (const b of S.armies){ if (b.fly || b.owner < 0 || b.owner === n || !atWar(n, b.owner) || !count(b)) continue; const q = b.to === null ? b.at : (1 - b.t)*legH(b) <= soon ? b.to : -1;
    if (q >= 0) M.set(q, (M.get(q) || 0) + power(b)*(isSeat(b.owner) ? 1.1 : 1)); }
  return M; }
// MISSILES PLAN 2 (docs/MISSILES-PLAN2.md E): it fires only where a missile has at least AI_MSL_ODDS to get through (mslOdds, counting only the
// defences it can see, as a person would), or a salvo of 2 to 3 of one kind from one city at a defended target (landing in the same hour, they share
// the defenders' shots)
const AI_MSL_ODDS = 0.35;
function aiMissiles(n){ let FP = null;
  for (const [ps, st] of Object.entries(S.mstock || {})){ const p = +ps; if (S.owner[p] !== n) continue;
    for (const k of ['bm', 'cm']){ if (!st[k]) continue; let best = -1, bs = 0, salvo = 1; FP = FP || aiFoePw(n, 4);
      for (const [pid, sc] of FP){ if (sc < (k === 'bm' ? 60 : 30) || sc <= bs) continue; if (!missileCheck(n, p, pid, k).ok) continue;
        let v = 1; if (mslOdds(n, p, pid, k).p < AI_MSL_ODDS){ if (st[k] < 2) continue; v = Math.min(3, st[k]); }
        bs = sc; best = pid; salvo = v; }
      for (let i = 0; i < salvo && best >= 0; i++) if (!launchMissile(n, p, best, k)) break; }
    for (const k of MSL_WK){ if (!(st[k] > 0) || !mslStored(p, k)) continue; if (MISSILES[k].wmd === 'chem') aiChem(n, p, k); else aiNuc(n, p, k); } }
}
/* ---------------- AI: chemical and nuclear missiles (docs/MISSILES.md 10) ----------------
   The computer plays by the same rules (AI-1) with a strict doctrine, so that a computer game does not become a gas war: it builds them only at
   war (one chemical missile a silo, one nuclear missile in all, never with under $250M left), fires a chemical missile only at an enemy-held province
   where enemy forces of 8 units and power 80 stand or will stand within 6 hours (forces on the move counted: IMP-8), with none of its own there and
   not twice at one province within 2 days. A chemical strike on itself or an ally within 7 days is answered with a chemical one (MS1, owner
   2026-11-27): first at that attacker's forces, from 4 units and power 40. A nuclear one only in answer to a nuclear strike on itself or an ally
   within 7 days, or when desperate against that enemy: its first capital held by it, half or more of its home cities held by it, or its forces of
   1.5 times the garrison's power in or next to its capital (the capital about to fall) */
const AI_CHEM = {units:8, power:80, soon:6, again:48, ansUnits:4, ansPower:40}, AI_NUC = {answer:7*24, cities:0.5, cap:1.5, units:8, power:80}, AI_WMD_CASH = 250;
// enemy forces of n standing in q, or arriving within `soon` hours: [units, power] by province (enemy-held provinces only; only: those nations' forces)
function aiFoeMass(n, soon, only){ const M = new Map(), add = (q, b) => { if (!(S.owner[q] >= 0) || !atWar(n, S.owner[q]) || (only && !only.has(b.owner))) return; const e = M.get(q) || {u:0, pw:0, own:false}; e.u += count(b); e.pw += power(b); M.set(q, e); };
  for (const b of S.armies){ if (b.fly || b.air || !count(b)) continue;
    if (b.owner === n){ for (const q of [b.at, b.to]) if (q != null){ const e = M.get(q); if (e) e.own = true; else M.set(q, {u:0, pw:0, own:true}); } continue; }
    if (b.owner < 0 || !atWar(n, b.owner)) continue;
    if (b.to === null) add(b.at, b); else if ((1 - b.t)*legH(b) <= soon) add(b.to, b); }
  return M; }
// the nations that struck n or an ally of n with a missile of kind k within 7 days and are at war with n (the ones an answer is owed)
function aiStruckBy(n, w){ const s = new Set();   // (w: the warhead, chem or nuc: any missile that carries it)
  for (const e of S.wmd || []) if (MISSILES[e.k] && MISSILES[e.k].wmd === w && S.hour - e.h <= AI_NUC.answer && e.by !== n && (e.on === n || (e.on >= 0 && rel(n, e.on).st === 'ally')) && atWar(n, e.by)) s.add(e.by);
  return s; }
const aiOddsOk = (n, p, q, k) => mslOdds(n, p, q, k).p >= AI_MSL_ODDS;   // (a chemical or nuclear missile is never fired in a salvo: each kind has its wait)
function aiChem(n, p, k = 'chem'){ if (!warsOf(n).length) return; const N = S.nations[n], seen = N.aiChem || (N.aiChem = {}); let best = -1, bs = 0;
  const free = (q, e) => !e.own && S.owner[q] !== n && !(seen[q] != null && S.hour - seen[q] < AI_CHEM.again);
  // an answer to a chemical strike (MS1): the attacker's strongest stack in range, from 4 units and power 40
  const ans = aiStruckBy(n, 'chem');
  if (ans.size) for (const [q, e] of aiFoeMass(n, AI_CHEM.soon, ans)){ if (!free(q, e) || e.u < AI_CHEM.ansUnits || e.pw < AI_CHEM.ansPower) continue;
    if (e.pw > bs && missileCheck(n, p, q, k).ok && aiOddsOk(n, p, q, k)){ bs = e.pw; best = q; } }
  if (best < 0) for (const [q, e] of aiFoeMass(n, AI_CHEM.soon)){ if (!free(q, e) || e.u < AI_CHEM.units || e.pw < AI_CHEM.power) continue;
    if (e.pw > bs && missileCheck(n, p, q, k).ok && aiOddsOk(n, p, q, k)){ bs = e.pw; best = q; } }
  for (const q in seen) if (S.hour - seen[q] >= AI_CHEM.again) delete seen[q];
  if (best >= 0 && launchMissile(n, p, best, k)) seen[best] = S.hour; }
// the share of n's home cities that e holds
const homeCitiesLostTo = (n, e) => { let k = 0, h = 0; for (let p = 0; p < G.P.length; p++) if (S.home[p] === n && G.P[p].city){ h++; if (S.owner[p] === e) k++; } return h ? k/h : 0; };
// n is desperate against e (a nuclear missile without an answer to give): e holds n's first capital, or half or more of its home cities, or e's
// forces of 1.5 times the garrison's power stand in or next to its capital
function aiDesperate(n, e, pp = provPowers()){ const N = S.nations[n], cap = N.capital;
  if (N.cap0 != null && S.owner[N.cap0] === e) return true;
  if (homeCitiesLostTo(n, e) >= AI_NUC.cities) return true;
  if (S.owner[cap] !== n) return false;
  const gar = (pp.get(cap) || []).reduce((s0, [o, pw]) => s0 + (o === n ? pw : 0), 0); let th = 0;
  for (const q of [cap, ...G.P[cap].nbs]) for (const [o, pw] of pp.get(q) || []) if (o === e) th += pw;
  return th > 0 && th >= AI_NUC.cap*gar; }
function aiNuc(n, p, k = 'nuc'){ const wars = warsOf(n); if (!wars.length) return; const foes = new Set(), ans = aiStruckBy(n, 'nuc');   // (a chemical strike is answered with a chemical one: MS1)
  for (const e of ans) foes.add(e);
  const pp = provPowers(); for (const e of wars) if (!foes.has(e) && aiDesperate(n, e, pp)) foes.add(e);
  if (!foes.size) return;
  const clear = q => ![q, ...G.P[q].nbs].some(v => S.armies.some(a => a.owner === n && a.at === v && !a.fly && count(a)));   // none of its own forces there or next door
  let best = -1, bs = 0;
  // in an answer: the attacker's silo city when it is in range (the one the strike came from first, then any of the attacker's)
  const fromQ = (S.wmd || []).filter(e => MISSILES[e.k] && MISSILES[e.k].wmd === 'nuc' && ans.has(e.by) && e.f != null && S.hour - e.h <= AI_NUC.answer).map(e => e.f);
  const ok = q => missileCheck(n, p, q, k).ok && aiOddsOk(n, p, q, k);
  for (const q of fromQ) if (best < 0 && S.bld[q].silo > 0 && ans.has(S.owner[q]) && clear(q) && ok(q)) best = q;
  for (let q = 0; q < G.P.length && best < 0; q++) if (S.bld[q].silo > 0 && ans.has(S.owner[q]) && clear(q) && ok(q)) best = q;
  // otherwise the strongest stack of those enemies, 8 units and power 80 or more (forces arriving within 6 h counted), in an enemy-held province; when
  // desperate (no answer), only at the front: its own home land, or a province next to land it holds (not a stack far from the threat)
  const front = q => S.home[q] === n || G.P[q].nbs.some(v => S.owner[v] === n);
  if (best < 0) for (const [q, e] of aiFoeMass(n, AI_CHEM.soon, foes)){ if (e.own || e.u < AI_NUC.units || e.pw < AI_NUC.power || S.owner[q] === n || (!ans.size && !front(q))) continue;
    if (e.pw > bs && clear(q) && ok(q)){ bs = e.pw; best = q; } }
  if (best >= 0) launchMissile(n, p, best, k); }
// at war, in a silo city: one chemical missile a silo, one nuclear missile in all (of either kind; stored, building or in flight), never with under
// $250M left. MISSILES PLAN 2: a Nuclear Cruise Missile in a Silo I, a Nuclear Ballistic Missile in a Silo II or higher; the Chemical Ballistic
// Missile first, the Chemical Cruise Missile when that cannot be built
function aiWmdBuild(n, p, N){ if (!warsOf(n).length) return; const held = w => MSL_WK.filter(k => MISSILES[k].wmd === w);
  const nucN = held('nuc').reduce((c, k) => c + mslNation(n, k) + (S.inflight || []).filter(m => m.owner === n && m.k === k).length, 0), chemP = held('chem').reduce((c, k) => c + mslHeld(p, k), 0);
  for (const k of [(S.bld[p].silo || 0) >= MISSILES.nuc.silo ? 'nuc' : 'ncm', 'chem', 'ccm']){ const M0 = MISSILES[k]; if (!has(n, M0.tech) || N.cash - M0.cost < AI_WMD_CASH || !canBuildMissile(n, p, k)) continue;
    if (M0.wmd === 'chem' ? chemP >= 1 : nucN >= 1) continue;
    buildMissile(n, p, k); return; } }
// MISSILES PLAN 2 (docs/MISSILES-PLAN2.md E: the computer defends): the missile threat to nation n: 0 none; 1 an enemy at war with it holds
// missiles that can reach its capital or one of its silo cities; 2 missiles were fired at it within 7 days; +1 an enemy's nuclear missile can reach
// it. It then wants AI_SAM_WANT[threat] Mobile SAMs standing (or training) at its capital and at each silo city (2 to 4), and the Anti-Missile Shield
const AI_SAM_WANT = [0, 2, 3, 4];
function aiMslThreat(n){ const N = S.nations[n], ws = warsOf(n); if (!ws.length) return 0; const T = aiMslSites(n); if (!T.length) return 0;
  let lv = N.mslAt != null && S.hour - N.mslAt <= 7*24 ? 2 : 0, nuc = false; const foes = new Set(ws);
  for (const [ps, st] of Object.entries(S.mstock || {})){ const q = +ps, o = S.owner[q]; if (!foes.has(o)) continue;
    for (const k in MISSILES){ if (!mslStored(q, k)) continue; const r = mslOf(o, k).range; if (!T.some(c => hexDist(G.P[q].cc, G.P[c].cc) <= r)) continue; lv = Math.max(lv, 1); if (MISSILES[k].wmd === 'nuc') nuc = true; } }
  return lv ? Math.min(3, lv + (nuc ? 1 : 0)) : 0; }
const aiMslSites = n => { const c = S.nations[n].capital; return ownedBy(n).filter(p => p === c || S.bld[p].silo > 0); };
// the Mobile SAMs of n standing or training at p
const aiSamsAt = (n, p) => stationaryAt(p).filter(b => b.owner === n).reduce((c, b) => c + (b.u.sam || 0), 0) + S.queue[p].filter(it => it.t === 'sam').length;
// MISSILES PLAN 2 (E): a site (aiMslSites) still short of its `want` Mobile SAMs (set apart there, `kept`: p -> count, training there or on their way
// there) gets idle SAMs from n's other provinces, the nearest first: split off and sent, and set apart like the site's own (AIT.gar). A site that
// cannot train them itself (its Army Base below the SAM's level: a new silo city) and is still short has one trained at its nearest city that can,
// unless SAMs enough for it are training already away from what the sites need (they are sent on once they stand idle). idleBy: aiTurn0's idle stacks
const aiSamQ = p => S.queue[p].filter(it => it.t === 'sam').length;
function aiSamFeed(n, idleBy, want, kept){ const sites = aiMslSites(n), isSite = new Set(sites), land = a => !a.air && !a.fly && !shipsOnly(a) && count(a) > 0;
  const way = p => armiesOf(n).reduce((c, a) => c + (land(a) && a.at !== p && (a.path.length ? a.path[a.path.length - 1] === p : a.to === p) ? (a.u.sam || 0) : 0), 0);
  const have = new Map(sites.map(p => [p, (kept.get(p) || 0) + aiSamQ(p) + way(p)]));
  let spare = 0; for (const p of ownedBy(n)) spare += isSite.has(p) ? Math.max(0, Math.min(aiSamQ(p), have.get(p) - want)) : aiSamQ(p);   // (training beyond what the sites need)
  for (const p of sites){ let got = have.get(p); if (got >= want) continue;
    const src = [...idleBy.entries()].filter(([q, L]) => q !== p && L.length).sort((x, y) => hexDist(G.P[x[0]].cc, G.P[p].cc) - hexDist(G.P[y[0]].cc, G.P[p].cc) || x[0] - y[0]);
    for (const [q, list] of src){ if (got >= want) break;
      for (const ca of list.filter(x => land(x) && x.u.sam > 0).sort((x, y) => y.u.sam - x.u.sam || x.id - y.id)){ if (got >= want) break; if (!pathFor(ca, q, p).length) continue; const g = Math.min(ca.u.sam, want - got);
        let b = ca; if (count(ca) > g){ [b] = splitPlan(ca, [aiTakePlan(ca, 'sam', g)]); if (!b) continue; b.path = []; b.dest = null; } else list.splice(list.indexOf(ca), 1);
        orderMove(b, p); got += b.u.sam; if (AIT) AIT.gar.add(b); } }
    if (got >= want || bldOk(p, 'sam')) continue;   // (one that can train them does: aiTurn0's recruiting)
    if (spare >= want - got){ spare -= want - got; continue; }
    const fd = ownedBy(n).filter(q => q !== p && G.P[q].city && bldOk(q, 'sam') && S.queue[q].length < 4).sort((x, y) => hexDist(G.P[x].cc, G.P[p].cc) - hexDist(G.P[y].cc, G.P[p].cc) || x - y)[0];
    if (fd != null && canAfford(n, 'sam') && recruit(n, fd, 'sam') !== false) spare = 0; } }
// where n builds a Missile Silo (MISSILES PLAN 2 E): at war, its city nearest its main enemy (the strongest it is at war with) that can take one;
// at peace, its capital
function aiSiloSite(n){ const N = S.nations[n], ws = warsOf(n); if (!ws.length) return N.capital; const e = ws.slice().sort((a, b) => natPower(b) - natPower(a) || a - b)[0], ec = S.nations[e].capital;
  if (ec == null || !G.P[ec]) return N.capital; let best = N.capital, bd = Infinity;
  for (const p of ownedBy(n)){ if (!G.P[p].city || !canBuildHere(p, 'silo')) continue; const d = hexDist(G.P[p].cc, G.P[ec].cc); if (d < bd - 1e-9){ bd = d; best = p; } }
  return best; }
// n's silos cannot reach its main enemy's capital (a ballistic missile from any of them): it may build its next silo at aiSiloSite (at most AI_SILOS)
const AI_SILOS = 2;
function aiSiloFar(n){ const ws = warsOf(n); if (!ws.length) return false; const e = ws.slice().sort((a, b) => natPower(b) - natPower(a) || a - b)[0], ec = S.nations[e].capital; if (ec == null) return false;
  const sl = ownedBy(n).filter(p => S.bld[p].silo > 0); if (!sl.length || sl.length >= AI_SILOS) return false; const r = mslOf(n, 'bm').range; return !sl.some(p => hexDist(G.P[p].cc, G.P[ec].cc) <= r); }
// a city of n's that its forces hold through gas or radiation: its capital, or a city of its with enemy forces in or next to it (or on their way)
const hazHold = (n, p) => S.owner[p] === n && !!G.P[p].city && (p === S.nations[n].capital || S.battles.includes(p) || [p, ...G.P[p].nbs].some(v => S.armies.some(b => (b.at === v || b.to === v) && b.owner >= 0 && b.owner !== n && atWar(n, b.owner) && count(b) > 0)));
// computer forces standing in a gas or radiation zone walk out (to a neighbouring province without one, their own first), unless they hold a city
// of theirs (hazHold: the capital, or a city with enemies in or next to it; rules/air.js hazHour, every hour)
function aiHazOut(){ if (!S.haz) return;
  for (const k in S.haz){ const p = +k; if (!hazAt(p)) continue; const hold = new Map();
    for (const a of S.armies){ if (a.at !== p || a.owner < 0 || isSeat(a.owner) || a.air || a.fly || a.rebel || a.to !== null || a.path.length || !count(a) || shipsOnly(a)) continue;
      if (!hold.has(a.owner)) hold.set(a.owner, hazHold(a.owner, p)); if (hold.get(a.owner)) continue;
      let dest = -1, dv = -1; for (const v of G.P[p].nbs){ if (G.P[v].sea || hazAt(v) || !canEnter(a.owner, v)) continue; const sc = (S.owner[v] === a.owner ? 2 : friendly(a.owner, S.owner[v]) ? 1 : 0) - v*1e-6; if (sc > dv){ dv = sc; dest = v; } }
      if (dest >= 0){ const pth = pathFor(a, a.at, dest); if (pth.length){ a.path = pth; a.dest = null; a.forced = true; } } } } }
// a computer nation's march routes keep out of gas and radiation zones on the way when the detour costs under a day, and a march into a zone in its
// own or a friend's land stops short of it unless it holds a city there (hazHold); an attack on an enemy's province goes on (after its turn: rules/tick.js)
function aiHazRoutes(n){ if (!S.haz) return; const bad = new Set(); for (const k in S.haz) if (hazAt(+k)) bad.add(+k); if (!bad.size) return;
  for (const a of S.armies){ if (a.owner !== n || a.air || a.fly || !a.path.length || shipsOnly(a)) continue; let dest = a.path[a.path.length - 1];
    if (bad.has(dest) && !(S.owner[dest] >= 0 && S.owner[dest] !== n && atWar(n, S.owner[dest])) && !hazHold(n, dest)){ a.path.pop(); if (a.dest && a.dest.p === dest) a.dest = null; if (!a.path.length) continue; dest = a.path[a.path.length - 1]; }
    if (!a.path.slice(0, -1).some(v => bad.has(v))) continue; const from = a.to !== null ? a.to : a.at, alt = pathFor(a, from, dest, false, bad);
    if (alt.length && etaHours(a, alt) - etaHours(a, a.path) < 24) a.path = alt; } }
function aiSpies(n){
  const N = S.nations[n]; if (agentsOf(n).length < 2 && N.cash > 220 && rng() < 0.3) trainAgent(n);
  const wars = warsOf(n); if (!wars.length || !idleAgents(n).length || rng() > 0.4) return;
  const m = wars[Math.floor(rng()*wars.length)], provs = ownedBy(m).filter(p => !G.P[p].sea).map(p => G.P[p]); if (!provs.length) return;
  const P = provs[Math.floor(rng()*provs.length)], op = P.city && occSt(P.id) === 'occ' ? 'incite' : BK.some(k => S.bld[P.id][k]) ? 'sabotage' : 'steal';   // (Incite revolt: an occupied city only)
  startSpy(n, P.id, op);
}
/* ---------------- AI: occupation, morale and rebels (docs/REBELS-PLAN.md 7.1) ----------------
   The computer follows the rule as a person does, with four habits:
   1. garrisons: every city it holds showing MOR.aiGar (38%) or less keeps at least as many of its ground units as the city's rebel band (3 to 6),
      and a city where rebels are fighting one more than the rebels: idle stacks there are set apart from the idle lists, and the nearest idle
      stacks within two days' march are sent in when that is not enough (aiGarrison)
   2. annexing: Annex City in its occupied cities, the largest it can afford first, whenever its treasury holds the price plus MOR.aiCash and its manpower the
      price plus MOR.aiMp (aiAnnex)
   3. retaking: a city lost to rebels is an ordinary target (aiTarget: it is its own lost land, or an enemy's or independent city)
   4. self-brake: no new offensive while MOR.aiBrake (2) or more of its cities show 33% or less (aiBrake) */
function aiAnnex(n, N){ const cs = ownedBy(n).filter(p => G.P[p].city && occSt(p) === 'occ' && !S.cons[p]).sort((a, b) => popOf(b) - popOf(a) || a - b);
  for (const p of cs){ const c = annexCost(p); if (N.cash < c.cash + MOR.aiCash || N.mp < c.mp + MOR.aiMp) continue; annexCity(n, p); } }   // (one it cannot afford does not block a smaller, cheaper one)
function aiBrake(n){ let k = 0; for (const p of ownedBy(n)) if (G.P[p].city && morShown(p) <= MOR.rebelAt && ++k >= MOR.aiBrake) return true; return false; }
// habit 1: idleBy (province -> its idle stacks, aiTurn0) loses the stacks set apart or sent as garrisons; they are also kept in AIT.gar, so the
// offensive launched from a staging province (aiOperate) leaves them where they are
const aiTakeN = (a, k) => { const plan = {}; let got = 0; for (const t of [...INF_T, ...GROUND_T.filter(t => !INF_T.includes(t))]){ if (got >= k || !a.u[t]) continue; const v = Math.min(a.u[t], k - got); Object.assign(plan, aiTakePlan(a, t, v)); got += v; } return plan; };
function aiGarrison(n, idleBy){ const want = [], gar = AIT ? AIT.gar : new Set();
  for (const p of ownedBy(n)){ if (!G.P[p].city) continue; const r = rebelsAt(p), m = morShown(p); if (!r && m > MOR.aiGar) continue;
    const need = Math.max(m <= MOR.aiGar ? rebelSize(p) : 0, r ? count(r) + 1 : 0); want.push([p, need, m - (r ? 100 : 0)]); }
  if (!want.length) return;
  want.sort((x, y) => x[2] - y[2] || x[0] - y[0]);
  const ok = a => !a.air && !shipsOnly(a) && !gunsOnly(a) && groundN(a) > 0 && count(a) > 0;
  const keep = (a, L) => { gar.add(a); if (L){ const i = L.indexOf(a); if (i >= 0) L.splice(i, 1); } };
  for (const [p, need] of want){
    // (already on its way there)
    let got = 0; for (const a of armiesOf(n)) if (ok(a) && a.at !== p && (a.path.length ? a.path[a.path.length - 1] === p : a.to === p)) got += groundN(a);
    // the stacks standing there: the idle ones first, then those only passing through; whole stacks while they fit, else the part needed (infantry first)
    const here = idleBy.get(p) || [], pass = (byAt(p) || S.armies).filter(a => a.owner === n && a.at === p && a.to === null && a.path.length > 0 && ok(a) && !gar.has(a));
    for (const a of [...here.filter(ok).sort((x, y) => groundN(x) - groundN(y) || x.id - y.id), ...pass]){ if (got >= need) break; const g = groundN(a), w0 = need - got;
      if (g - w0 >= CAP_MIN + 1){ const [b] = splitPlan(a, [aiTakeN(a, w0)]); if (b){ b.path = []; b.dest = null; b.forced = false; got += groundN(b); keep(b, null); } }
      else { if (a.path.length){ a.path = []; a.dest = null; } got += g; keep(a, here); } }
    if (got >= need) continue;
    // the nearest idle stacks over its own land (within 6 provinces, two days' march), not the capital's garrison when it is threatened
    const seen = new Map([[p, 0]]), q = [p];
    for (let h = 0; h < q.length && got < need && aiStkRoom(p); h++){ const u = q[h], du = seen.get(u); if (du >= 6) continue;   // (at most 5 own armies in or heading to p: aiStkRoom)
      for (const v of G.P[u].nbs){ if (seen.has(v) || G.P[v].sea || S.owner[v] !== n) continue; seen.set(v, du + 1); q.push(v);
        if (S.battles.includes(v)) continue;
        const L = idleBy.get(v) || []; for (const a of L.filter(a0 => ok(a0) && !capKept(a0))){   // (not the armies a threatened capital keeps: aiCapKeep) if (got >= need) break; if (G.P[v].city && morShown(v) <= MOR.aiGar) continue;   // (not from another burning city)
          const pth = pathFor(a, a.at, p); if (!pth.length || pth.some(w => G.P[w].sea) || etaHours(a, pth) > 48) continue; const g = groundN(a), w0 = need - got;
          if (!aiStkRoom(p)) break;
          if (g - w0 >= CAP_MIN + 1){ const [b] = splitPlan(a, [aiTakeN(a, w0)]); if (b){ b.path = pth; b.forced = true; got += groundN(b); keep(b, null); aiStkGo(b, b.at, p); } }
          else { a.path = pth; a.forced = true; got += g; keep(a, L); aiStkGo(a, a.at, p); } } } } } }
/* ---------------- AI ---------------- */
let PPC = {v:-1, m:null};
function provPowers(){ if (PPC.v !== tickVer || PPC.S !== S || !keep()){ if (PPC.v === tickVer && PPC.S === S) return PPC.m; const m = new Map(); for (const a of S.armies){ if (a.to !== null || a.fly) continue; let e = m.get(a.at); if (!e) m.set(a.at, e = []); e.push([a.owner, power(a)*stackStr(a), 1/digF(a)]); } if (!keep()) return m; PPC = {v:tickVer, S, m}; } return PPC.m; }
function defPower(p, n){
  let d = 0; for (const [o, pw, dg] of (provPowers().get(p) || [])) if (o !== n) d += pw*(dg || 1);   // (dg: 1/DIG_DEF for a dug-in defender)
  if (S.owner[p] !== n){ d *= 1.25/(1 - bunkerRed(bunkerLv(p)))*(G.P[p].sea ? 1 : terr(p).def); }   // (the computer reads a foreign Bunker, as it reads every building)   // the AI reads terrain: dug in on a mountain counts for more
  return d;
}
// the Bunker level the computer wants in its city p (levels 1-5): its capital, once enemy forces stand next to it, level 3 (5 for an empire
// of over 150 provinces, 4 with money to spare; the old Fortifications II and III), and level 1 whenever it is at war (2 with money to spare); another city with
// buildings worth shielding (a Missile Silo, Airbase II, Naval Yard II, Army Base III) level 1 when enemies stand next to it and money allows
function aiBunkerWant(n, p, N, provs){ const thr = aiThreat(p, n) > 0;
  if (p === N.capital) return thr ? (provs > 150 ? 5 : N.cash > 500 ? 4 : 3) : warsOf(n).length ? (N.cash > 350 ? 2 : N.cash > 90 ? 1 : 0) : 0;
  const B = S.bld[p]; return thr && N.cash > 250 && (B.silo > 0 || B.air >= 2 || B.yard >= 2 || B.fac >= 3) ? 1 : 0; }
// THE "128" FIX (anti-air plan job 1, docs/ANTIAIR-SPEEDS-STACKS-PROPOSAL.md section 4 C): the threat to province p is a number, the enemy LAND
// power standing in and next to it (troops on ships count at 70%, ships and aircraft not at all), with the number of those enemy land forces.
// Before, a yes / no test (any enemy force next door, three frigates or a column of 4 passing by) froze every army in the capital while new ones
// kept arriving: 132 units in 14 armies at Oslo on day 100
const landPw = a => { const V = a.owner < 0 ? ST_NEU : stRows(a.owner); let s = 0; for (const t of GROUND_T){ const v = a.u[t]; if (v){ const r = V[t]; s += v*(r.atk + r.def)*r.hp/10; } } return s*moraleF(a); };
let THC = {v:-1, S:null, m:null};
function aiThreatOf(p, n){ if (THC.v !== tickVer || THC.S !== S || !keep()) THC = {v:tickVer, S, m:new Map()}; const key = n*1e6 + p; let r = THC.m.get(key); if (r) return r;
  r = {pw:0, k:0}; for (const v of [p, ...G.P[p].nbs]) for (const a of byAt(v) || S.armies){ if (a.at !== v || a.owner < 0 || a.air || a.fly || !atWar(n, a.owner) || !groundN(a)) continue;
    r.pw += landPw(a)*stackStr(a)*(onWater(a) ? 0.7 : 1); r.k++; }   // (army efficiency both ways: an army of 40 threatens like 10)
  if (keep()) THC.m.set(key, r); return r; }
const aiThreat = (p, n) => aiThreatOf(p, n).pw;
// a threatened province not yet held strongly enough: own land power standing there under 1.5 x the threat + 10 (the capital's call for infantry)
function aiCapShort(n, p){ const T = aiThreat(p, n); if (!(T > 0)) return false; let have = 0; for (const a of stationaryAt(p)) if (a.owner === n) have += landPw(a); return have < 1.5*T + 10; }
// the armies the capital keeps while threatened (proposal 4 C 2): its idle land armies, strongest first, until the power standing there reaches
// 1.5 x the threat + 10, and at most max(5, the enemy land armies in and next to it) of them. The rest are free for attacks, front defence and spreading out
function aiCapKeep(n, idleBy){ const cap = S.nations[n].capital, kept = new Set(); if (cap == null || S.owner[cap] !== n) return kept;
  const T = aiThreatOf(cap, n); if (!(T.pw > 0)) return kept;
  const list = (idleBy.get(cap) || []).filter(a => count(a) && !a.air && groundN(a) && !shipsN(a)).sort((x, y) => landPw(y) - landPw(x) || x.id - y.id);
  let have = 0; for (const a of stationaryAt(cap)) if (a.owner === n && !list.includes(a)) have += landPw(a);   // (the infantry garrison and forces passing through)
  const need = 1.5*T.pw + 10, most = Math.max(AI_ARMIES, T.k);
  for (const a of list){ if (have >= need || kept.size >= most) break; kept.add(a); have += landPw(a); }
  return kept; }
const capKept = a => !!(AIT && AIT.capKeep && AIT.capKeep.has(a));
// the computer's own land forces standing in or heading to each province (the 5-army rule, proposal 4 C 3; sea provinces with troops on board count
// too): kept up to date as orders are given (aiStkGo)
function aiStacksAt(n){ const m = new Map(); for (const a of armiesOf(n)) if (!a.air && !a.fly && groundN(a) && count(a)){ const p = a.path.length ? a.path[a.path.length - 1] : a.to ?? a.at; m.set(p, (m.get(p) || 0) + 1); } return m; }
const aiStkN = p => AIT && AIT.stk ? AIT.stk.get(p) || 0 : 0;
const aiStkRoom = p => aiStkN(p) < AI_ARMIES;
function aiStkGo(a, from, to){ if (!AIT || !AIT.stk || from === to) return; AIT.stk.set(from, Math.max(0, (AIT.stk.get(from) || 1) - 1)); AIT.stk.set(to, (AIT.stk.get(to) || 0) + 1); }
const EMC = {};
function enemyMix(n){
  const ck = EMC[n]; if (ck && ck.v === tickVer && ck.S === S) return ck.r;
  const r = enemyMix0(n); if (keep()) EMC[n] = {v:tickVer, S, r}; return r;
}
function enemyMix0(n){
  const m = {soft:0, armored:0, air:0, naval:0}, c = {drone:0, bomb:0, sub:0, ad:0, sup:0, heli:0, all:0}; let mm = 0;
  for (const a of S.armies){ if (a.owner < 0 || !atWar(n, a.owner)) continue; for (const t of UT){ const k = a.u[t]; if (!k) continue; m[UNITS[t].cls] += k*UNITS[t].hp; if (UNITS[t].cls === 'air' && !UNITS[t].dr) mm += k*UNITS[t].hp; const v = k*UNITS[t].cost/(UNITS[t].pack || 1); c.all += v;
      if (UNITS[t].dr) c.drone += v; else if (isBmb(t)) c.bomb += v; else if (t === 'sub') c.sub += v; else if (t === 'sam' || t === 'jam' || t === 'maa' || t === 'mmad') c.ad += v; else if (t === 'awacs' || t === 'mpa') c.sup += v; else if (t === 'heli') c.heli += v; } }
  const tot = m.soft + m.armored + m.air + m.naval || 1, ct = c.all || 1;
  // cost shares of the kinds the counter-picks care about: drones, bombers, subs, air defence (SAM, Mobile Anti-Air, jammers), support aircraft, helicopters
  // airm: manned aircraft only (drones have their own counters: jammers, SAMs; counted in 'drone')
  return {soft:m.soft/tot, armored:m.armored/tot, air:m.air/tot, airm:mm/tot, naval:m.naval/tot, drone:c.drone/ct, bomb:c.bomb/ct, sub:c.sub/ct, ad:c.ad/ct, sup:c.sup/ct, heli:c.heli/ct};
}
// how rough the ground is where this nation fights (enemy and foreign land next to its own): 0 open steppe .. 1 marsh and mountains
const FRC = {};
function frontRough(n){ const d = Math.floor(S.hour/24), ck = FRC[n]; if (ck && ck.d === d && ck.S === S) return ck.r;
  const wars = warsOf(n), seen = new Set(); let s = 0, c = 0;
  for (const p of ownedBy(n)){ if (G.P[p].sea) continue; for (const v of G.P[p].nbs){ if (seen.has(v) || G.P[v].sea || S.owner[v] === n) continue; if (wars.length && !wars.includes(S.owner[v])) continue; seen.add(v); s += rough(G.P[v].terrain); c++; } }
  const r = c ? s/c : 0; if (keep()) FRC[n] = {d, S, r}; return r; }
// aircraft counts per type a nation fields (cached per tick: aiPickUnit runs for every city)
let AIRM = {v:-1, S:null, m:new Map()};
function airMine(n){ const kp = keep(); if (kp && (AIRM.v !== tickVer || AIRM.S !== S)) AIRM = {v:tickVer, S, m:new Map()}; let m = AIRM.v === tickVer && AIRM.S === S ? AIRM.m.get(n) : undefined; if (m) return m; m = {};
  for (const a of armiesOf(n)) if (a.air) for (const t of AIR_T) if (a.u[t]) m[t] = (m[t] || 0) + a.u[t]; if (kp) AIRM.m.set(n, m); return m; }
const AI_SCARCE = ['iron', 'elec', 'rare'];
let AIPC = {v:-1, S:null, m:[]};
function aiCountsOf(n){ const kp = keep(); if (kp && (AIPC.v !== tickVer || AIPC.S !== S)) AIPC = {v:tickVer, S, m:[]}; let c = AIPC.v === tickVer && AIPC.S === S ? AIPC.m[n] : undefined; if (c) return c;
  let ships = 0, allU = 0, jamN = 0, landN = 0, maaN = 0; for (const a of S.armies) if (a.owner === n){ ships += shipsN(a); allU += count(a); jamN += a.u.jam || 0; if (!a.air && groundN(a) > 0){ landN++; maaN += a.u.maa || 0; } }
  c = {ships, allU, jamN, landN, maaN}; if (kp) AIPC.m[n] = c; return c; }
// the Mobile Anti-Air gun (anti-air job 2, proposal section 1 "how the computer uses them"): at most one in each of its land armies, so it builds
// one only while it has fewer (in service and queued) than land armies; and one never goes with tanks or IFVs (it would slow them to 3): aiMaaOk,
// whether forces a and b may be one force (the computer's packing, and where its new units join: spawn, rules/production.js)
function aiMaaRoom(n){ const c = aiCountsOf(n); let q = 0; for (const p of ownedBy(n)) for (const it of S.queue[p]) if (it.t === 'maa') q++; return c.maaN + q < c.landN; }
const aiMaaOk = (b, a) => { const m = (b.u.maa || 0) + (a.u.maa || 0); return m === 0 || (m === 1 && !((b.u.tank || 0) + (b.u.ifv || 0) + (a.u.tank || 0) + (a.u.ifv || 0))); };
function aiPickUnit(n, p){
  const mix = enemyMix(n), am = mix.airm ?? mix.air, w = {inf:4.5, art:1.5, sam:0.3 + 8*am + 3*mix.drone, ifv:1.2, tank:2.7 + 3*mix.armored, jet:2.6 + 3*mix.armored, frig:1.2, sub:1.6 + 4*mix.naval, crui:0.8};   // (sub 1.6, was 0.5: since BUILD-REQS round 2 only a Naval Yard III trains them, about half as many cities as had a yard I)
  // terrain counter-pick: rough fronts (forest, hills, mountains, marsh, ice) want infantry and special forces, open ones armor
  { const rg = frontRough(n); w.tank *= 1 - 0.5*rg; w.ifv *= 1 - 0.5*rg; w.inf *= 1 + 0.5*rg; w.art *= 1 - 0.2*rg; w.spec = 0.3 + 2.2*rg; }
  // trade war: convoys sunk lately want frigates (escorts); enemy trade routes in the world invite submarines (raiders)
  // (foeTr: the enemy sea routes, counted once a turn: no route or relation changes while a turn recruits city by city)
  const foeTr0 = () => S.trade.routes.filter(r => r.kind === 'sea' && !trMine(r, n) && trHostile(r, n)).length;
  const trHit = S.trade ? Math.min(4, S.trade.hit[n] || 0) : 0, foeTr = S.trade && warsOf(n).length ? (AIT !== null && AIT.n === n ? AIT.foeTr ?? (AIT.foeTr = foeTr0()) : foeTr0()) : 0;
  w.frig += 1.3*trHit; w.crui += 0.3*trHit; w.sub += 0.2*Math.min(8, foeTr);
  // (the nation's ships, units and jammers: counted once an hour per nation; its forces do not change between the cities of one turn, which only queue)
  // Aircraft Carriers (BUILD-REQS round 2): only where a Naval Yard V stands (bldOk), one a nation (two with AI_YARD.two naval cities), mostly at war;
  // on master the computer never built one
  if (bldOk(p, 'sub')) w.frig *= 0.6;   // (a yard III city: its submarines and cruisers first; frigates come from the yards I as well)
  w.carr = 0; if (bldOk(p, 'carr') && unlocked(n, 'carr')){ let k = 0; for (const a of armiesOf(n)) k += a.u.carr || 0; for (const q of ownedBy(n)) for (const it of S.queue[q]) if (it.t === 'carr') k++;
    if (k < (ownedBy(n).filter(q => G.P[q].city && navalCity(q)).length >= AI_YARD.two ? 2 : 1)) w.carr = warsOf(n).length ? 0.6 : 0.2; }
  const AC = aiCountsOf(n), allU = AC.allU, jamN = AC.jamN; if (AC.ships > allU*(trHit >= 1 ? 0.28 : 0.2)){ w.frig = w.sub = w.crui = w.carr = 0; }
  // V3 air: drones, the jammer, specialised aircraft, with counter-picks against what the enemy fields and what has been hitting us
  { const H = (S.airHit && S.airHit[n]) || {drone:0, bomb:0, air:0}, mine = airMine(n);
    const rich = S.nations[n].cash > 400, wars = warsOf(n).length > 0, coast = G.P[p].coast;
    w.jam = 0.15 + 12*mix.drone + 1.2*Math.min(4, H.drone); if (jamN > Math.max(8, allU*0.07)) w.jam *= 0.3;   // jammers cannot fight: a screen, not an army
    w.sam += 5*mix.bomb + 0.8*Math.min(4, H.bomb + H.air);
    // (the Interceptor is gone, anti-air job 2: its terms, 1.2 + 6am + 3 bomb + 2 drone + 2 sup and 2 a bombing below, are folded into the ASF's)
    w.asf = 3.2 + 12*am + 9*mix.bomb + 6*mix.drone + 5*mix.sup + 1.2*Math.min(4, H.bomb + H.air);
    // the Mobile Anti-Air gun (anti-air job 2): when the enemy fields helicopters, drones or swarms; at most one in each of its land armies
    // (aiMaaRoom), never with tanks or IFVs (aiMaaOk: packing and new units)
    w.maa = (wars || mix.heli + mix.drone > 0) && aiMaaRoom(n) ? 8*mix.heli + 5*mix.drone + 0.8*Math.min(4, H.drone) : 0;
    w.swarm = wars ? 1.2 + 9*mix.ad + 1.5*mix.soft : 0.2;
    w.sdrone = wars ? 0.7 + 3*mix.armored + 5*mix.ad : 0.2;   // (Anti-Tank Infantry is gone: its anti-armour weight went to the tank, the strike drone and, above, infantry's share; BUILD-REQS)
    w.drone = (mine.drone || 0) < 2 ? 1.4 : 0.1;
    w.bomb = wars && (mine.bomb || 0) < 4 ? (rich ? 2.5 : 2) : 0.05;
    if (H.bomb > 0){ const hb = Math.min(3, H.bomb); w.sam += 2.5*hb; w.asf += 8*hb; }   // being bombed: air-superiority fighters (the real counter), and SAMs where none can be built
    w.mpa = coast && (mine.mpa || 0) < 3 ? 0.25 + 8*mix.sub + 1.2*trHit : 0;
    w.awacs = wars && !(mine.awacs) ? 1.5 + 2*mix.airm : 0;
    if ((mine.swarm || 0) > 48) w.swarm *= 0.2; if ((mine.sdrone || 0) > 8) w.sdrone *= 0.3; if ((mine.asf || 0) > 12) w.asf *= 0.4;
    const manned = ['asf', 'jet', 'bomb', 'stealth', 'awacs', 'mpa', 'heli'].reduce((s0, t) => s0 + (mine[t] || 0), 0);
    if (manned > Math.max(4, allU*(H.bomb + H.air > 1 ? 0.16 : 0.1))){ const quota = {asf:H.bomb + H.air > 0 ? 6 : 4, awacs:1, mpa:2};
      for (const t of ['asf', 'jet', 'awacs', 'mpa', 'heli']) if (!((mine[t] || 0) < (quota[t] || 0))) w[t] = (w[t] || 0)*0.25; w.sam *= 0.7; } }
  { const N = S.nations[n], inc = income(n); if (inc.net.oil < 0 || (N.short && N.short.oil)){ w.tank *= 0.3; w.jet *= 0.3; w.crui *= 0.5; w.ifv *= 0.5; w.bomb *= 0.2; w.asf *= 0.5; w.mpa *= 0.5; w.awacs *= 0.5; }
    else if (N.oil > 450*RES_K && inc.net.oil > 4*RES_K){ w.tank *= 1.35; w.ifv *= 1.35; w.jet *= 1.3; w.frig *= 1.2; w.crui *= 1.2; } }   // fuel to spare: more of the units that burn it
  { const N = S.nations[n], inc = income(n);   // iron or electronics running out (a shortage, or maintenance eating the last two weeks of stock): fewer of the units that use most of it
    for (const k of ['iron', 'elec']){ const d = -inc.net[k]; if (!((N.short && N.short[k]) || (d > 0 && N[k] < 14*d))) continue; for (const t in w) if (MAINT[t]) w[t] *= MAINT[t][k] >= (k === 'iron' ? 0.24 : 0.12)*RES_K ? 0.3 : MAINT[t][k] > 0 ? 0.65 : 1.15; } }   // the heavy users: 6 or more of it in the price
  { const N = S.nations[n], av = {}; for (const k of AI_SCARCE) av[k] = N[k] - aiKeepRes(n, k);   // what is left above the maintenance reserve
    for (const t in w){ const U = UNITS[t]; if (!U) continue; for (const k of AI_SCARCE){ const q = U[k] || 0; if (q && av[k] < q*3) w[t] *= av[k] < q ? 0.15 : 0.5; } } }
  if (NAVAL_CITIES) w.mar = warsOf(n).length ? 0.6 : 0.15;   // Marines (coastal cities only: bldOk) for landings away from the naval cities
  const opts = UT.filter(t => bldOk(p, t) && unlocked(n, t));
  let tot = opts.reduce((s, t) => s + (w[t] || 0), 0), r = rng()*tot;
  for (const t of opts){ r -= w[t] || 0; if (r <= 0 && w[t]) return t; }
  return opts.includes('inf') ? 'inf' : null;   // nothing with weight: infantry, where this city can mobilize it
}
function aiFleet(a, n){
  // damaged fleets go home to a yard; healthy ones patrol a sea zone next to an enemy coast
  if (healthFrac(a) < 0.5){ const y = G.P.find(P => S.owner[P.id] === n && S.bld[P.id].yard); if (y && a.at !== y.id) a.path = pathFor(a, a.at, y.id); return; }
  const seen = new Map([[a.at, 0]]), q = [a.at]; let best = -1;
  for (let h = 0; h < q.length && best < 0; h++){ const u = q[h], du = seen.get(u); if (du >= 8) continue;
    for (const v of G.P[u].nbs){ if (seen.has(v) || !G.P[v].sea) continue; seen.set(v, du + 1); q.push(v);
      if (G.P[v].nbs.some(x => !G.P[x].sea && S.owner[x] >= 0 && atWar(n, S.owner[x]))){ best = v; break; } } }
  if (best >= 0 && best !== a.at) a.path = pathFor(a, a.at, best);
}
const focusOf = n => { const R = S.blocReg && Object.values(S.blocReg).find(R => R.members && R.members.includes(n)); return R ? R.focus : null; };
// pick one offensive objective against the main enemy and the own provinces next to it to gather in
function aiPlan(n){ const P0 = (S.plans || (S.plans = {}))[n];
  if (isSated(n)){ delete S.plans[n]; return null; }   // the nations world: grown enough for now, no offensive (rules/diplomacy.js isSated)
  if (!(P0 && S.owner[P0.tgt] !== n) && aiBrake(n)){ delete S.plans[n]; return null; }   // two or more of its cities burning: no new offensive (habit 4)
  if (P0 && S.owner[P0.tgt] !== n && atWar(n, S.owner[P0.tgt] ?? -1) && S.hour - P0.made < 24*8) return P0;
  const wars = warsOf(n); if (!wars.length){ delete S.plans[n]; return null; }
  const foe = focusOf(n) != null && wars.includes(focusOf(n)) ? focusOf(n) : wars.slice().sort((x, y) => natPower(x) - natPower(y))[0];
  let best = null, bv = 0;
  for (const p0 of ownedBy(foe)){ const P = G.P[p0]; if (P.sea) continue; const stage = P.nbs.filter(v => S.owner[v] === n && !G.P[v].sea); if (!stage.length) continue;
    const v = (P.city ? cityLv(P.id) : 1) + (isCapital(P.id) ? 4 : 0) + (P.oil ? 1 : 0) + stage.length*0.6, dp = defPower(P.id, n), rx = stage.filter(s0 => riverX(s0, P.id)).length/stage.length, sc = v/(8 + dp)*(1 - 0.2*rx); if (sc > bv){ bv = sc; best = {tgt:P.id, stage, foe, made:S.hour}; } }
  if (best) S.plans[n] = best; else delete S.plans[n]; return best; }
// (a force's strength as the computer reckons it: its power times its army efficiency, both ways, rules/combat.js stackStr)
const pwS = a => power(a)*stackStr(a);
function aiOperate(n, idle){ const plan = aiPlan(n), N = S.nations[n], used = new Set();
  // 1. front defence: send the nearest idle reserve to an own border province that faces a much stronger enemy stack
  for (const p0 of ownedBy(n)){ const P = G.P[p0]; if (P.sea) continue; let threat = 0; for (const v of P.nbs){ if (S.owner[v] >= 0 && atWar(n, S.owner[v])) threat += stationaryAt(v).filter(b => b.owner === S.owner[v]).reduce((s0, b) => s0 + pwS(b), 0); }
    if (P.id === N.capital){ const r2 = new Set(); for (const v of P.nbs) for (const w of G.P[v].nbs) if (w !== P.id && !P.nbs.includes(w)) r2.add(w);   // and the ring beyond, at 60%
      for (const b of S.armies) if (r2.has(b.at) && b.owner >= 0 && b.owner !== n && !b.air && atWar(n, b.owner) && count(b)) threat += 0.6*pwS(b); }
    if (P.city && S.battles.includes(P.id)) threat += stationaryAt(P.id).filter(b => b.owner >= 0 && atWar(n, b.owner)).reduce((s0, b) => s0 + pwS(b), 0)*1.5;   // a city already under attack
    // the capital is defended against any raid (small strike groups now race along captured rail lines), and from further away
    const capP = P.id === N.capital; if (threat < (capP ? 5 : 20)) continue; const here = stationaryAt(P.id).filter(b => b.owner === n).reduce((s0, b) => s0 + pwS(b), 0) + armiesOf(n).filter(b => b.path.length && b.path[b.path.length - 1] === P.id).reduce((s0, b) => s0 + pwS(b), 0);
    // (stacks stay within the stack limit, so up to four of the nearest are sent until the province is held strongly enough)
    // (and at most 5 own armies standing in or heading to the province: aiStkRoom)
    let have = here; const tried = new Set(); for (let k = 0; k < 4 && have < threat*(capP ? 1.4 : 0.8) && aiStkRoom(P.id); k++){
      let pick = null, bd = 1e9; for (const a of idle){ if (used.has(a) || tried.has(a) || a.at === P.id || capKept(a) || power(a) < (capP ? 6 : 10)) continue; const d = hexDist(G.P[a.at].cc, P.cc); if (d < bd && d <= (capP ? 16 : 8)){ bd = d; pick = a; } }
      if (!pick) break; tried.add(pick); const pth = pathFor(pick, pick.at, P.id); if (pth.length){ aiStkGo(pick, pick.at, P.id); pick.path = pth; used.add(pick); have += power(pick); } } }
  if (!plan) return used;
  // 2. gather at the staging provinces, then strike together from every side once strong enough
  const stage = plan.stage.filter(v => S.owner[v] === n); if (!stage.length){ delete S.plans[n]; return used; }
  const atStage = armiesOf(n).filter(a => !a.air && a.to === null && !a.path.length && stage.includes(a.at) && count(a) && (a.at !== N.capital || idle.includes(a)) && !(AIT && AIT.gar.has(a)));   // (not the capital's garrison, nor a burning city's: aiGarrison)
  const massed = atStage.reduce((s0, a) => s0 + pwS(a)*terrFit(a, plan.tgt, true)*(riverX(a.at, plan.tgt) ? RIVER_ATK : 1), 0), need = defPower(plan.tgt, n)*1.5 + 10;
  // (at most 5 own armies in or heading to the target, the strongest first: the others hold one step back, in the staging provinces, and follow as
  // room frees while the battle there goes on, proposal 4 C 7)
  const wave = plan.launched != null && S.hour - plan.launched < 72 && S.battles.includes(plan.tgt);
  if (massed >= need || wave){ const sent = [];
    for (const a of atStage.slice().sort((x, y) => power(y) - power(x) || x.id - y.id)){ used.add(a); if (!aiStkRoom(plan.tgt)) continue; const m = aiGunsStay(a, plan.tgt); if (m){ orderMove(m, plan.tgt); if (m.path.length){ aiStkGo(m, m.at, plan.tgt); sent.push(m); } } }   // (guns that can shell the target stay behind)
    if (!wave) plan.launched = S.hour;
    { const eta = sent.map(a => [a, etaHours(a)]), slow = Math.max(0, ...eta.map(e => e[1])); for (const [a, h] of eta) if (slow - h >= 3) a.delay = Math.min(36, Math.round(slow - h)); }   // all arrive together
    if (!wave && sent.length && isSeat(S.owner[plan.tgt])) tell(S.owner[plan.tgt], `${N.name} launches a coordinated assault on ${G.P[plan.tgt].cityName || G.P[plan.tgt].name} from ${(n0 => n0 + (n0 === 1 ? ' direction' : ' directions'))(new Set(sent.map(a => a.at)).size)}!`, 'bad', plan.tgt);
    return used; }
  // (round-robin over the staging provinces that still have room for another army: at most 5 in or heading to each, aiStkRoom; with all of them
  // full the rest wait where they are. plan.stage is every own province next to the target, so the extra armies gather on its other sides)
  let i = 0; for (const a of idle){ if (used.has(a) || stage.includes(a.at) || power(a) < 14 || capKept(a)) continue;
    let st = -1; for (let j = 0; j < stage.length; j++){ const v = stage[(i + j) % stage.length]; if (aiStkRoom(v)){ st = v; i += j + 1; break; } } if (st < 0) break;
    const d = hexDist(G.P[a.at].cc, G.P[st].cc); if (d > 14) continue;
    const pth = pathFor(a, a.at, st); if (pth.length){ aiStkGo(a, a.at, st); a.path = pth; used.add(a); } }
  for (const a of atStage) used.add(a);       // forces already in position wait for the rest
  return used; }
// AI transport works, rate-limited (one new project a day at most, 1-2 running, a cash reserve kept): rails from the capital toward its fronts,
// otherwise roads and rails to its own cities; high-speed lines only when rich. The route is planned rail-aware, so the first gap on it is a real gap.
function aiLinks(n){ const N = S.nations[n]; if (!N.alive) return 'dead'; if (N.lkSave && N.lkSave.until <= S.hour) N.lkSave = null; if (!N.lkSave && rng() > (N.cash > 800 ? 0.95 : 0.6)) return 'skip';
  const np = ownedBy(n).length; if (np < 3 || linkProjects(n) >= (np > 80 ? 2 : 1)) return 'busy';
  const inc = income(n); if (inc.net.cash < 2) return 'income';
  const mine = v => S.owner[v] === n, fronts = [], cities = [];
  for (const p0 of ownedBy(n)){ const P = G.P[p0]; if (P.sea || P.id === N.capital) continue;
    if (P.nbs.some(v => S.owner[v] >= 0 && S.owner[v] !== n && atWar(n, S.owner[v]))) fronts.push(P.id); else if (P.city) cities.push(P.id); }
  const pool = fronts.length && rng() < 0.75 ? fronts : cities.length ? cities : fronts; if (!pool.length) return 'nodest';
  const t = pool[Math.floor(rng()*pool.length)], path = N.lkSave ? [] : findPath(N.capital, t, mine, 'wheel', n); if (!path.length && !N.lkSave) return 'nopath';
  let u = N.capital, job = null, hsr = null;
  if (N.lkSave && N.lkSave.job && linkCheck(n, N.lkSave.job[0], N.lkSave.job[1], N.lkSave.job[2]).lv) job = N.lkSave.job;   // the project it is saving for
  else for (const v of path){ const r = linkOf(u, v), rd = r ? r.road : 0, rl = r ? r.rail : 0;
    if (!(r && (r.bld || r.dmg > 0))){ if (!rl){ job = [u, v, rd ? 'rail' : 'road']; break; } if (rd < 2 && !job) job = [u, v, 'road']; if (rl === 1 && !hsr) hsr = [u, v, 'rail']; }
    u = v; }
  if (!job && hsr && has(n, 'log1') && N.cash > 900 && rng() < 0.3) job = hsr;
  if (!job){ N.lkSave = null; return 'nojob'; } const ck = linkCheck(n, job[0], job[1], job[2]);
  // short of money: hold back that much from unit purchases for up to two days (metal is not held back)
  if (!ck.ok && ck.c && (N.cash < ck.c.cash + 20 || !hasC(N, {...ck.c, cash:0})) && !/yours|under way|Damaged|research|track first|projects/.test(ck.why)){ if (!N.lkSave) N.lkSave = {job, c:ck.c.cash + 20, until:S.hour + 48}; return 'save'; }
  if (!ck.ok){ N.lkSave = null; return 'check:' + ck.why; } if (N.cash < ck.c.cash + 20){ if (!N.lkSave) N.lkSave = {job, c:ck.c.cash + 20, until:S.hour + 48}; return 'save'; }
  N.lkSave = null; return buildLink(n, job[0], job[1], job[2]) ? 'built:' + job[2] : 'fail'; }
// how many heavy bombers the AI still wants: at war, Strategic Bombers researched, an Airbase that trains them standing (level III: bldOk), oil not running dry; 2 for a small power, up to 4 for a big one
function aiBomberWant(n, provs, inc){ if (!has(n, 'u_bomb') || !warsOf(n).length || inc.net.oil < -2*RES_K) return 0;
  if (!G.P.some(P => S.owner[P.id] === n && P.city && bldOk(P.id, 'bomb'))) return 0;
  const goal = provs > 160 ? 4 : provs > 70 ? 3 : 2, have = (airMine(n).bomb || 0) + S.queue.reduce((s0, q, pp) => s0 + (S.owner[pp] === n ? q.filter(j => j.t === 'bomb').length : 0), 0);
  return Math.max(0, goal - have); }
// Stealth Bombers: the AI buys them late and rarely. Only from day 60, only at war with a power that fields SAM stacks (a force with two or more
// Mobile SAMs), and never more than one wing per nation: AI_STEALTH_MAX aircraft, all at one airbase (aiStealthSite). They are never a random pick
// (aiPickUnit gives them no weight): the AI saves for one (N.uSave with the city in .p)
const AI_STEALTH_DAY = 60, AI_STEALTH_MAX = 2;
const aiFoeSams = n => S.armies.some(b => b.owner >= 0 && (b.u.sam || 0) >= 2 && atWar(n, b.owner));
const aiStealthOk = n => S.hour >= (AI_STEALTH_DAY - 1)*24 && warsOf(n).length > 0 && aiFoeSams(n);
// the one city the nation's stealth wing is (or will be) built in: where the wing is based or one is in training, else an Airbase III city; -1 if none can train it
function aiStealthSite(n){ const w = armiesOf(n).find(a => a.air && a.u.stealth > 0); let p = w ? w.air.base : -1;
  if (p < 0) p = S.queue.findIndex((q, pp) => S.owner[pp] === n && q.some(j => j.t === 'stealth'));
  if (p >= 0) return S.owner[p] === n && !G.P[p].sea && bldOk(p, 'stealth') ? p : -1;
  const P = G.P.find(q => S.owner[q.id] === n && q.city && bldOk(q.id, 'stealth')); return P ? P.id : -1; }
function aiStealthWant(n, inc){ if (!has(n, 'u_stealth') || !aiStealthOk(n) || inc.net.oil < -2*RES_K) return 0;
  const wings = armiesOf(n).filter(a => a.air && a.u.stealth > 0); if (wings.length > 1) return 0;
  const have = wings.reduce((s0, a) => s0 + a.u.stealth + ((a.air.pend && a.air.pend.stealth) || 0), 0) + S.queue.reduce((s0, q, pp) => s0 + (S.owner[pp] === n ? q.filter(j => j.t === 'stealth').length : 0), 0);
  return have < AI_STEALTH_MAX && aiStealthSite(n) >= 0 ? AI_STEALTH_MAX - have : 0; }
// Air Superiority Fighters wanted: with the research and an Airbase that trains them (level I: bldOk), at war with powers that fly bombers, AWACS, patrol planes or drones
// (or hit by air), a small fighter force: 2 + up to 4 more with the threat, bigger empires a little more
function aiAsfWant(n, provs, inc){ if (!has(n, 'u_asf') || !warsOf(n).length || inc.net.oil < -2*RES_K) return 0;
  if (!G.P.some(P => S.owner[P.id] === n && P.city && bldOk(P.id, 'asf'))) return 0;
  const mx = enemyMix(n), H = (S.airHit && S.airHit[n]) || {drone:0, bomb:0, air:0}, thr = 18*mx.bomb + 14*mx.sup + 6*mx.drone + 4*(mx.airm || 0) + (H.bomb + H.air > 0 ? 1.5 : 0);
  if (thr < 0.4) return 0;
  const goal = Math.min(provs > 160 ? 8 : 6, 2 + Math.round(Math.min(4, thr))), have = (airMine(n).asf || 0) + S.queue.reduce((s0, q, pp) => s0 + (S.owner[pp] === n ? q.filter(j => j.t === 'asf').length : 0), 0);
  return Math.max(0, goal - have); }
// what the AI holds back: the link project it saves for (cash), and the counter unit it saves for (all of its costs)
const AI_CTR = new Set(['jam', 'sam', 'asf', 'mpa', 'frig', 'bomb', 'awacs', 'stealth']);   // counters, and the heavy aircraft it rarely picks: saved for, not swapped
// an AI buys from sell listings on the order book, other AIs' and a person's alike (cheapest first, up to 1.15x the world price; never an enemy's or an
// embargoing power's; a person is told of each sale):
// goods change hands between nations without moving the world price. Returns what it got.
function aiBookBuy(n, k, q){ const N = S.nations[n], M = mkt(); let got = 0;
  const asks = (S.book || []).filter(o => !isBid(o) && o.res === k && o.qty > 0 && o.seller !== n && S.nations[o.seller].alive && !atWar(n, o.seller) && !embargoed(o.seller, n) && canSee(o, n) && o.price <= M.p[k]*1.15).sort((x, y) => x.price - y.price);
  for (const o of asks){ const r = Math.min(q - got, o.qty, lotsFor(N.cash, o.price), kFloor(stockCap(n) - N[k])); if (r <= 0) break;
    N.cash -= lotCash(r, o.price); N[k] += r; S.nations[o.seller].cash += lotCash(r, o.price); o.qty -= r; got += r; bookNote(o, n, r);   // (a seat is told; a computer seller's step-down resets)
    if (got >= q) break; }
  if (got) S.book = S.book.filter(o => o.qty > 0); return got; }
// AI market thresholds: buys when a stock is below AI_LOW (and tops up what is below AI_SHORT, AI_BUYQ at most); never a hoard
const AI_KEEP = resK({iron:180, elec:130, rare:170});   // AI stock kept back from a sale into a strong market (plus 25 days of maintenance and what it saves for)
// (every goods table here is written in the old units and scaled to RES_K by resK)
const AI_LOW = resK({oil:40, metal:60, iron:50, elec:35, rare:40}), AI_SHORT = resK({oil:90, metal:90, iron:80, elec:60, rare:70}), AI_BUYQ = resK({oil:120, metal:120, iron:100, elec:60, rare:50});
// AI economy constants (the city-resource economy): an Arms Industry level must pay for itself within AI_PAY_NEED days when the good is really short,
// AI_PAY_FREE days as a plain investment; its rare-earth city is taken to Arms Industry AI_RARE_LV first; AI_XKEEP: the stock an exporter keeps before it
// sells; AI_IMP: what an importer buys a day at most; exporters sell while the world price is at least AI_XPX of the base
const AI_PAY_NEED = 40, AI_PAY_FREE = 20, AI_RARE_LV = 3, AI_XPX = 0.75, AI_BASE_Q = 0.34;
const AI_XKEEP = resK({oil:200, metal:120, iron:140, elec:110, rare:40}), AI_IMP = resK({oil:40, metal:40, iron:35, elec:20, rare:30});
// iron reaches the powers without an iron city from the first week: a power with an iron city and iron to spare (a net income of AI_XEARLY.net a day or more)
// lists small lots (up to lot) as soon as its stock is above keep (plus what it saves for and 10 days of upkeep), long before the full export line (AI_XKEEP)
const AI_XEARLY = {iron:resK({keep:90, net:3, lot:40})};
// where the AI builds an Arms Industry for resource k: its own city whose main resource is k, the lowest level first, big cities and home cities first
function aiSite(n, k){ let best = -1, bv = 0;
  for (const p of ownedBy(n)){ if (S.cons[p] || cityMain(p) !== k) continue; const lv = S.bld[p].arms; if (lv >= BUILD.arms.max) continue;
    const v = (1 + 0.2*Math.min(4, Math.pow(popOf(p), 0.75)/4))/(1 + lv)*(S.home[p] === n ? 1 : 0.6)*(1 + 0.1*rng()); if (v > bv){ bv = v; best = p; } }
  return best; }
// days until the next Arms Industry level for resource k pays for itself: its price (money, plus materials and iron at base prices) against the daily
// value of the +25% (at base prices; money at par). 1e9 when the nation has no city for it
function aiArmsPay(n, k){ const p = aiSite(n, k); if (p < 0) return 1e9; const c = buildCost(n, 'arms', S.bld[p].arms + 1, p), y0 = provYield(p)[k]/(1 + ARMS_PCT*S.bld[p].arms);
  return (c.cash + c.metal/MKT_LOT*MKT_BASE.metal + c.iron/MKT_LOT*MKT_BASE.iron)/Math.max(0.01, ARMS_PCT*(k === 'cash' ? y0 : y0/MKT_LOT)*(k === 'cash' ? 1 : MKT_BASE[k])); }   // (MKT_BASE: per MKT_LOT units)
// the main resources of the nation's cities (what it can raise at home and export; the rest it must buy or conquer)
function aiMains(n){ const m = new Set(); for (const p of ownedBy(n)) if (G.P[p].city) m.add(cityMain(p)); return m; }
// Recruiting Office for an AI short of manpower: a new office first (the first province without one, +3k a day for $40M); only when every province
// has one, the next level of its lowest office (cities first). No upgrades otherwise, except where training speed is the limit (aiRecSlow)
function aiRecSite(n){ let best = -1, bl = 99;
  for (const p of ownedBy(n)){ if (S.cons[p] || !canBuildHere(p, 'rec')) continue; const l = S.bld[p].rec || 0;
    if (!l) return p; if (l >= BUILD.rec.max) continue; const v = l - (G.P[p].city ? 0.5 : 0); if (v < bl){ bl = v; best = p; } }
  return best; }
// training speed limits the AI in city p: it is at war, the city's queue is full (two or more waiting) and the money for the next level is spare
function aiRecSlow(n, p){ const l = S.bld[p].rec || 0; return l >= 1 && l < BUILD.rec.max && S.queue[p].length >= 2 && warsOf(n).length > 0 && S.nations[n].cash > buildCost(n, 'rec', l + 1, p).cash + 300; }
// what a nation at war with Conventional Warhead saves for (MS2, owner 2026-11-27): a Missile Silo while it has none built or building ('silo'),
// then a first ballistic missile while it holds none, stored or building ('bm'); null otherwise (aiReserve holds the price back from recruiting).
// The silo only while its daily income is positive (owner 2026-11-28): a broke nation at war kept the silo's price set aside for weeks and
// recruited nothing with it; now it sets nothing aside and keeps recruiting (it may still build a silo from spare money, aiTurn0)
const aiMslSave = n => { if (!warsOf(n).length || !has(n, 'msl2')) return null; const P = ownedBy(n);
  if (!P.some(p => S.bld[p].silo > 0 || (S.cons[p] && S.cons[p].k === 'silo'))) return income(n).net.cash > 0 ? 'silo' : null;
  return P.some(p => S.bld[p].silo > 0) && !P.some(p => mslHeld(p, 'bm') > 0) ? 'bm' : null; };
const aiSiloWant = n => aiMslSave(n) === 'silo';
// ---------- base levels (BUILD-REQS, owner 2026-11-27: units unlock by base level, rules/data.js BASE_LV; levels IV and V only train faster).
// The Army Base: the capital goes to level II as soon as the money is there (Main Battle Tanks, IFVs, Paratroopers, Swarm Drones), and to III once
// the nation has Rocket Artillery, Special Forces or Mobile Jammers researched or faces enemy aircraft (Mobile SAMs); of its other Army Base cities
// the biggest (the front first: next to an enemy at war, x AI_FAC.front) go to II (more2 of them by the number of its cities) and to III (more3).
// Levels IV and V only through the rich nation's general upgrade (aiTurn0). AT WAR level III is wanted outright (Mobile SAMs need no research and
// are what stops enemy aircraft and, with the missiles, what intercepts): any war, enemy aircraft or a level-III unit researched calls for it, the
// capital keeps only AI_FAC.war3 back (not cap3) and tries more often, and its other cities keep warO3 back (not oth3). In a 60-day test with wars
// the old peace-time reserve left every warring nation at Army Base II (5 of 88 capital-days with a reason had the money)
const AI_FAC = {cap2:60, cap3:140, oth2:100, oth3:200, war3:25, warO3:90, big:[8, 20], more2:[2, 3, 4], more3:[0, 1, 2], front:1.5};
const aiAirFoe = n => { const m = enemyMix(n), H = (S.airHit && S.airHit[n]) || {bomb:0, air:0}; return m.air > 0.1 || (H.bomb || 0) + (H.air || 0) > 0; };
// the nation's Army Base cities other than the capital, biggest first (front cities count AI_FAC.front times their people); once per turn (AIT)
function aiFacRank(n){ if (AIT && AIT.n === n && AIT.fac) return AIT.fac; const c = S.nations[n].capital;
  const front = p => G.P[p].nbs.some(v => S.owner[v] >= 0 && S.owner[v] !== n && atWar(n, S.owner[v])), w = p => popOf(p)*(front(p) ? AI_FAC.front : 1);
  const r = ownedBy(n).filter(p => p !== c && G.P[p].city && S.bld[p].fac > 0).sort((a, b) => w(b) - w(a) || a - b); if (AIT && AIT.n === n) AIT.fac = r; return r; }
function aiFacWant(n, p, N){ const l = S.bld[p].fac || 0; if (l < 1 || l >= 3) return false;
  const war = warsOf(n).length > 0;
  if (l === 2 && !(war || has(n, 'u_mlrs') || has(n, 'u_spec') || has(n, 'u_jam') || aiAirFoe(n))) return false;
  const c = buildCost(n, 'fac', l + 1, p).cash;
  if (p === N.capital) return N.cash > c + (l === 1 ? AI_FAC.cap2 : war ? AI_FAC.war3 : AI_FAC.cap3) && rng() < (l === 1 ? 0.7 : war ? 0.6 : 0.35);
  const C = ownedBy(n).filter(q => G.P[q].city).length, sz = C >= AI_FAC.big[1] ? 2 : C >= AI_FAC.big[0] ? 1 : 0, k = (l === 1 ? AI_FAC.more2 : AI_FAC.more3)[sz];
  if (!k || N.cash < c + (l === 1 ? AI_FAC.oth2 : war ? AI_FAC.warO3 : AI_FAC.oth3)) return false;
  const i = aiFacRank(n).indexOf(p); return i >= 0 && i < k && rng() < 0.25; }
// the Airbase level the nation's aircraft research calls for: II for Strike Fighters and Strike Drones, III for Heavy Bombers and AWACS (and for
// Maritime Patrol Aircraft in a nation with a coast); the Air Superiority Fighter, the Recon UAV and the Attack Helicopter need only I
const aiAirNeed = n => has(n, 'u_bomb') || has(n, 'u_awacs') || (has(n, 'u_mpa') && ownedBy(n).some(navalCity)) ? 3 : has(n, 'u_jet') || has(n, 'u_sdrone') ? 2 : 0;
// city p's Airbase to the next level, up to what the research calls for, at most two Airbases at each level
function aiAirUp(n, p, N){ const l = S.bld[p].air || 0, need = aiAirNeed(n); if (l < 1 || l >= 3 || l + 1 > need) return false;
  if (ownedBy(n).filter(q => (S.bld[q].air || 0) > l || (S.cons[q] && S.cons[q].k === 'air' && S.cons[q].lvl > l)).length >= 2) return false;
  return N.cash > buildCost(n, 'air', l + 1, p).cash + (l === 1 ? 60 : 120) && rng() < (need === 3 ? 0.6 : 0.4); }
// the Naval Yard (BUILD-REQS round 2, owner 2026-11-27: I Frigates, III Cruisers and Attack Submarines, V Aircraft Carriers; II and IV unlock nothing
// of their own yet). The nation's main yard (aiYardMain: its highest, then the one in its biggest city) climbs through II to III (aiYard3): AT WAR
// when it has two naval cities or more, or meets enemy ships (mix.naval) or raids on its convoys; AT PEACE a coastal power (AI_YARD.coast naval
// cities or more) with AI_YARD.save in the bank. Like the Airbase it saves for the next level (N.ySave, held back from new units by aiReserve) and
// builds it as soon as the money is there (aiTurn0); with money to spare it builds at once (aiYardUp: AI_YARD.war or AI_YARD.peace over the price).
// A nation at war with AI_YARD.two naval cities or more may take a second yard to III. Levels IV and V (carriers) only with Carrier Aviation
// researched, for the main yard, at war or rich (AI_YARD.v). On master a yard went to II whenever $220M were there, and that was all the computer
// needed (subs at I, cruisers and carriers at II); without the saving no yard reached III in 60 days (3 seeds) and no submarine was built
const AI_YARD = {coast:3, two:6, war:40, peace:160, pw:0.45, pp:0.2, save:150, v:{war:150, peace:450, rich:700, p:0.3}};
const aiYardSea = n => warsOf(n).length > 0 && (ownedBy(n).filter(q => G.P[q].city && navalCity(q)).length >= 2 || enemyMix(n).naval > 0.05 || !!(S.trade && S.trade.hit[n] > 0));
const aiYard3 = (n, N) => aiYardSea(n) || (ownedBy(n).filter(q => G.P[q].city && navalCity(q)).length >= AI_YARD.coast && N.cash > AI_YARD.save);
function aiYardMain(n){ if (AIT && AIT.n === n && AIT.yard !== undefined) return AIT.yard;
  const Y = ownedBy(n).filter(p => G.P[p].city && S.bld[p].yard > 0).sort((a, b) => S.bld[b].yard - S.bld[a].yard || popOf(b) - popOf(a) || a - b), r = Y.length ? Y[0] : -1;
  if (AIT && AIT.n === n) AIT.yard = r; return r; }
function aiYardUp(n, p, N){ const l = S.bld[p].yard || 0; if (l < 1 || l >= BUILD.yard.max) return false;
  const war = warsOf(n).length > 0, nav = ownedBy(n).filter(q => G.P[q].city && navalCity(q)).length, c = buildCost(n, 'yard', l + 1, p).cash, main = aiYardMain(n) === p;
  if (l < BASE_LV.yard.crui){
    const sea = aiYardSea(n);
    if (!sea && !(nav >= AI_YARD.coast && N.cash > c + AI_YARD.peace)) return false;
    if (!main){ const at3 = ownedBy(n).filter(q => q !== p && ((S.bld[q].yard || 0) > l || (S.cons[q] && S.cons[q].k === 'yard' && S.cons[q].lvl > l))).length;
      if (!(war && nav >= AI_YARD.two && at3 === 1)) return false; }
    return N.cash > c + (sea ? AI_YARD.war : AI_YARD.peace) && rng() < (sea ? AI_YARD.pw : AI_YARD.pp); }
  if (!main || !has(n, 'u_carr') || !(war || N.cash > AI_YARD.v.rich)) return false;
  return N.cash > c + (war ? AI_YARD.v.war : AI_YARD.v.peace) && rng() < AI_YARD.v.p; }
// the Recruiting Office is the main way to train faster now (BUILD-REQS): at war, or with money to spare, the capital and the Army Base cities
// take their office to level III (a city with an Army Base and no office gets one), not only when a full queue is the limit (aiRecSlow)
const AI_REC = {lv:3, peace:250, war:80, spare:180};
function aiRecWant(n, p, N){ const l = S.bld[p].rec || 0; if (l >= AI_REC.lv || !(S.bld[p].fac > 0) || !canBuildHere(p, 'rec')) return false;
  const wars = warsOf(n).length > 0; if (!wars && N.cash < AI_REC.peace) return false;
  return N.cash > buildCost(n, 'rec', l + 1, p).cash + (wars ? AI_REC.war : AI_REC.spare) && rng() < (p === N.capital ? 0.3 : 0.12); }
const aiReserve = (n, k = 'cash') => { const N = S.nations[n], L0 = N.lkSave, U = N.uSave;
  // at war, troops come first: the link project only holds its money back once there is twice that much in the bank
  let r = k === 'cash' && L0 && L0.until > S.hour && !(N.cash < L0.c*2 && warsOf(n).length) ? L0.c : 0;
  if (U && U.until > S.hour && UNITS[U.t]) r += (ucost(n, U.t)[k] || 0) + (k === 'cash' ? 15 : 0);
  if (N.bSave && N.bSave.until > S.hour) r += buildCost(n, 'air', N.bSave.lv || 2)[k] || 0;
  if (N.ySave && N.ySave.until > S.hour) r += buildCost(n, 'yard', N.ySave.lv, N.ySave.p)[k] || 0;   // (the main Naval Yard's next level, on the way to III: aiYard3)   // (lv: the Airbase level saved for; an old save's saving was for level II)
  { const ms = aiMslSave(n); if (ms === 'silo') r += buildCost(n, 'silo', 1)[k] || 0; else if (ms === 'bm' && k === 'cash') r += MISSILES.bm.cost; }   // (MS2: at war, a silo, then a first ballistic missile)
  if (rFree(N) && N.rPick && N.rPick.until > S.hour && RN[N.rPick.id] && rNextLv(n, N.rPick.id) && (N.rPick.save || k === 'rare')) r += rCost(RN[N.rPick.id], rNextLv(n, N.rPick.id))[k] || 0;   // saving for a counter tech (all of it); rare materials always wait for the next research
  return r; };
// buy what a cost lacks in traded goods (plus a few spare) on the world market, if every price is at most mx times the base and the money covers it all
function aiBuyFor(n, c, mx, spare = 20){ const N = S.nations[n], miss = MKT_K.map(k => [k, kCeil((c[k] || 0) - N[k])]).filter(([, q]) => q > 0); if (!miss.length) return true;
  let tot = c.cash || 0; for (const [k, q] of miss){ if (buyPrice(n, k) > MKT_BASE[k]*mx*(k === 'iron' || k === 'elec' ? 1.25 : 1)) return false; tot += lotCash(q + 5*RES_K, buyPrice(n, k)); }
  if (N.cash < tot + spare + aiReserve(n)) return false; for (const [k, q] of miss) trade(n, k, q + 5*RES_K); return true; }
// iron and electronics kept back from new units for maintenance: the shortage line plus three days of it (a new unit that would dig into it waits)
const aiKeepRes = (n, k) => k === 'iron' || k === 'elec' ? AI_LOW[k] + 3*Math.max(0, income(n).upkeep[k]) : 0;
const aiSpare = (n, t, keep) => { const N = S.nations[n], c = ucost(n, t); if (!canAfford(n, t) || N.cash < c.cash + 15 + aiReserve(n)) return false; for (const k of CK) if (k !== 'cash' && c[k] > 0 && N[k] - c[k] < aiReserve(n, k) + (keep ? aiKeepRes(n, k) : 0)) return false; return true; };   // only what this unit itself uses is checked against the savings
// AI army supply: how big an army the land can carry before growth waits for more territory (or money above $600M). It stands in for the old food
// limit (armies ate food; temperate countryside fed three units, a city or cold ground one): without it the populous powers grew until cash alone ran out
const ARMYC = {v:-1, m:[]};
function aiArmyCap(n){ const kp = keep(); if (kp && (ARMYC.v !== tickVer || ARMYC.S !== S)){ ARMYC.v = tickVer; ARMYC.S = S; ARMYC.m = []; }
  if (ARMYC.v === tickVer && ARMYC.S === S && ARMYC.m[n] != null) return ARMYC.m[n]; let c = 0, k = 0; for (const p of ownedBy(n)){ const P = G.P[p]; if (P.sea) continue; k++; c += P.city ? 1 : (Math.abs(P.lat) < 55 ? 3 : 1)*G.PF; }
  const r = 90 + c*Math.min(1, 0.55 + 40/(40 + k)); if (kp) ARMYC.m[n] = r; return r; }   // large empires feed and supply their armies less efficiently (as food was hit by administration)
const aiBases = n => ownedBy(n).filter(p => G.P[p].city && (S.bld[p].fac || (S.cons[p] && S.cons[p].k === 'fac'))).length;
// ---------- the computer's research (docs/RESEARCH.md section 8). When a slot is free it makes a weighted pick among the steps that are open
// (their day has come, their spine node is researched), sticks with it for a day (four for a badly needed counter), buys missing goods on the
// market and starts it. One slot thinks about new things ("science": unlocks, upgrades, generations), the other hones what the nation fields
// ("engineering": Firepower and Protection, which cost few rare materials), so a nation short of rare materials never sits with two idle slots.
const AI_RKIND = nd => nd.kind === 'eng' ? 'eng' : 'sci';
// the research weights of chemical and nuclear weapons and CBRN Defence (docs/MISSILES.md 10): Chemical Warhead 0.3, 1 at war with a nation whose
// army is 1.3 times its own; Nuclear Warhead 0.15, 1 at war with a nation that holds it or after losing a fifth of its home land; Persistent Agent
// 0.2; CBRN Defence 0.2, 2 at war with a nation that has used gas or holds Chemical Warhead
const AI_WMDW0 = {msl_chem:0.3, msl_nuc:0.15, chem_long:0.2, cbrn:0.2};
function aiWmdW(n){ const ws = warsOf(n), mine = natPower(n); let h = 0, lost = 0; for (let p = 0; p < G.P.length; p++) if (S.home[p] === n){ h++; if (S.owner[p] !== n) lost++; }
  return {msl_chem:ws.some(e => natPower(e) >= 1.3*mine) ? 1 : AI_WMDW0.msl_chem, msl_nuc:ws.some(e => has(e, 'msl_nuc')) || (h && lost >= 0.2*h) ? 1 : AI_WMDW0.msl_nuc,
    chem_long:AI_WMDW0.chem_long, cbrn:ws.some(e => wmdLast(S.nations[e], 'chem') != null || has(e, 'msl_chem')) ? 2 : AI_WMDW0.cbrn}; }
// Cruise Missiles and Conventional Warhead (the silo, the ballistic missile and the way to the chemical and nuclear ones): 1 each at peace, 20
// and 30 at war (a fifth to a quarter of a warring nation's science pool each), and at war a pick of them is saved for over three days (aiReserve holds
// its price back from recruiting), so that some nations at war take up missiles (MS2, owner 2026-11-27: at the old weight 1 no computer nation
// got a silo in 60 days)
const AI_MSLW = [{msl1:1, msl2:1}, {msl1:20, msl2:30}];
const AI_SHIELD_W = 12;   // the Anti-Missile Shield's research weight while enemy missiles threaten the nation (aiMslThreat)
// the money over which a city builds a cruise or ballistic missile: $320M at peace; at war the missile's price and $100M more (MS2: a nation at
// war seldom holds $320M, so before it built none)
const AI_MSL_CASH = {peace:320, war:100}, aiMslCash = (n, k) => warsOf(n).length ? MISSILES[k].cost + AI_MSL_CASH.war : AI_MSL_CASH.peace;
function aiResearch(n){ const N = S.nations[n]; if (!rFree(N)) return;
  const av = rOpenSteps(n); if (!av.length) return;
  const mx = enemyMix(n), H = (S.airHit && S.airHit[n]) || {drone:0, bomb:0, air:0};
  const hb = H.bomb > 0 ? 4 : 0, wr = warsOf(n).length > 0, ab2 = ownedBy(n).some(p => S.bld[p].air >= BASE_LV.air.bomb);   // (ab2: an Airbase that trains Heavy Bombers, level III since BUILD-REQS)
  // enemies fielding (or able to field) bombers, AWACS and patrol planes, or flying drones, call for Air Superiority Fighters
  const awv = (() => { const foes = warsOf(n), heavy = foes.filter(e => has(e, 'u_bomb') || has(e, 'u_awacs')).length; return (wr ? 2.5 : 0) + 14*mx.bomb + 12*mx.sup + 8*mx.drone + 3*Math.min(2, heavy) + (H.bomb + H.air > 0 ? 4 : 0); })();
  const pgm = (wr ? 4.2 : 2.6) + 4*(mx.bomb + mx.air) + 2*Math.min(3, H.bomb) + hb, jamW = 0.8 + 14*mx.drone + 2*Math.min(3, H.drone);
  // the weights the projects had before the redesign, carried over to the nodes they became
  const NW = {u_jet:3, jet_pgm:pgm, asf_msl:pgm, u_drone:2.5, drone_g2:2, drone_g3:1.5, drone_g4:2, drone_g5:1.5, u_swarm:3, u_sdrone:2.5, u_jam:jamW, jam_band:jamW,
    u_asf:6 + 5*(mx.air + mx.bomb) + Math.min(3, H.bomb) + hb + 8*mx.bomb + awv, u_mpa:0.5 + 8*mx.sub + 1.2*Math.min(3, (S.trade && S.trade.hit[n]) || 0), u_awacs:wr ? 2.2 : 1.5, u_bomb:wr ? (ab2 ? 11 : 8) : 3,
    bomb_up:0.8, u_stealth:aiStealthOk(n) ? 3 : 0.15, ...AI_MSLW[wr ? 1 : 0], ...(NAVAL_CITIES ? {u_mar:ownedBy(n).some(navalCity) ? (wr ? 1.2 : 0.6) : 0.05} : {})};   // (Marines: for a nation with a coast)   // stealth bombers: only late, at war with a power that fields SAM stacks
  // what the nation fields: units in service and in training, and their money value (the old Mark rule: count x unit price)
  const cnt = {}; let val = 0; for (const a of armiesOf(n)) for (const t of UT) if (a.u[t]) cnt[t] = (cnt[t] || 0) + a.u[t];
  for (const p of ownedBy(n)) for (const it of S.queue[p]) if (!it.msl && UNITS[it.t]) cnt[it.t] = (cnt[it.t] || 0) + rPack(n, it.t);   // (a card is as many units as spawn makes of it)
  for (const t in cnt) val += cnt[t]*UNITS[t].cost;
  const share = u => val > 0 ? (cnt[u] || 0)*UNITS[u].cost/val : 0;
  // a line whose unit needs a kind of building the nation has none of (no airbase at all, no naval yard): little point in its unlock, none in the rest
  const bOk = {}, canB = u => { if (bOk[u] !== undefined) return bOk[u]; return (bOk[u] = reqsOf(u).every(r => ownedBy(n).some(p => S.bld[p][r.b] > 0 || (S.cons[p] && S.cons[p].k === r.b)))); };
  const ups = {}; for (const id in N.tech){ const nd = RN[id]; if (nd && (nd.kind === 'kit' || nd.kind === 'gen')) ups[nd.cat + nd.line] = (ups[nd.cat + nd.line] || 0) + (+N.tech[id] || 1); }
  const silo = ownedBy(n).some(p => S.bld[p].silo > 0);
  const rInc = Math.max(0, income(n).net.rare), rOk = c => N.rare + 5*rInc >= c.rare;   // fundable in about five days of rare-material income
  // the Stealth Bomber's path: a nation that flies Heavy Bombers wants the Strategic Bomber Upgrade (range +720 km) as soon as it opens, and
  // once it has it, the Strike Fighter's Stealth Airframes that open the Stealth Bomber with it (weights that are not scaled by the fleet's share)
  const bombs = cnt.bomb || 0, NWD = {bomb_up:bombs ? 30 + 4*Math.min(4, bombs) : has(n, 'u_bomb') ? (ab2 ? 16 : 6) : 0, jet_lo:has(n, 'bomb_up') ? 8 : 0, msl3:aiMslThreat(n) ? AI_SHIELD_W : 0};   // (the Anti-Missile Shield against a missile threat: MISSILES PLAN 2)
  const WMDW = av.some(x => x.nd.id in AI_WMDW0) ? aiWmdW(n) : null;
  const weigh = ({nd, lv}) => { const u = nd.u, c = rCost(nd, lv); let w;
    if (WMDW && nd.id in WMDW) w = WMDW[nd.id];   // chemical and nuclear weapons, CBRN Defence: the doctrine's own weights (docs/MISSILES.md 10)
    else if (NWD[nd.id]) w = NWD[nd.id];
    else if (nd.kind === 'eng') w = cnt[u] ? 0.2 + 10*share(u) : 0;                                   // hone the big arm first; nothing for a unit it does not field
    else if (nd.kind === 'unlock') w = (NW[nd.id] || 1)*(u && !canB(u) ? 0.3 : 1);
    else if (u){ if (!cnt[u] && !canB(u)) w = 0;
      else if (nd.kind === 'gen') w = Math.max(NW[nd.id] || 0, cnt[u] ? 1 + 45*share(u) : 0.15);   // a generation of the main arm outweighs everything but a badly needed counter
      else w = (NW[nd.id] || 1)*(cnt[u] ? 0.6 + 3*share(u) : 0.25); }
    else w = nd.cat === 'msl' && nd.kind === 'kit' && nd.id !== 'msl3' && nd.id !== 'sat1' && !silo ? 0.2 : nd.lv.length > 1 && lv > 1 ? 0.6 : 1;   // missile upgrades want a silo; later levels of the shield and the satellites are luxuries
    if (nd.kind !== 'eng' && ups[nd.cat + nd.line] >= 2) w *= 1.5;                                // finish lines: a recognisable speciality
    return w*(rOk(c) ? 1 : 0.35); };
  const roll = L => { const w = L.map(weigh), tot = w.reduce((a, b) => a + b, 0); if (!(tot > 0)) return null; let r = rng()*tot; for (let i = 0; i < L.length; i++){ r -= w[i]; if (r <= 0) return L[i]; } return L[L.length - 1]; };
  const other = R_SLOTS.map(k => N[k]).find(Boolean), busyKind = other && RN[other.id] ? AI_RKIND(RN[other.id]) : null;
  const want = busyKind === 'sci' ? 'eng' : 'sci', pool = k => av.filter(x => AI_RKIND(x.nd) === k);
  // buy what the step lacks (never above 1.6x the base price) when the money is there, then start it
  // (for a step it has been saving for, the computer pays up to twice the base price: a generation's 50 materials are often dear)
  const go = x => { const tc = rCost(x.nd, x.lv), mx = N.rPick && N.rPick.save && N.rPick.id === x.nd.id ? 2 : 1.6, res = N.rPick && N.rPick.id === x.nd.id ? 0 : aiReserve(n);
    for (const k of ['rare', 'metal', 'iron', 'elec']){ const miss = kCeil((tc[k] || 0) - N[k]); if (miss > 0 && buyPrice(n, k) <= MKT_BASE[k]*mx && N.cash > tc.cash + 60 + lotCash(miss + 3*RES_K, buyPrice(n, k)) + res) trade(n, k, miss + 3*RES_K); }
    return N.cash > tc.cash + 30 && startResearch(n, x.nd.id); };
  // the pick sticks for a day: an expensive step (bombers, fighters) is saved for instead of losing every roll to the cheap ones
  let pick = N.rPick && N.rPick.until > S.hour ? av.find(x => x.nd.id === N.rPick.id) : null;
  if (!pick){ pick = roll(pool(want)) || roll(pool(want === 'sci' ? 'eng' : 'sci')); if (!pick){ N.rPick = null; return; }
    // a counter that is badly needed (Air Superiority Fighters) is saved for over four days, a generation of a unit type that makes up a fifth
    // or more of the forces for two: aiReserve holds its price back from recruiting
    // (and at war, Cruise Missiles and Conventional Warhead for three days: MS2, recruiting at war otherwise eats their price every day)
    const save = (pick.nd.id === 'u_asf' && awv >= 2.5) || (pick.nd.kind === 'gen' && share(pick.nd.u) >= 0.2) || (pick.nd.id === 'bomb_up' && bombs >= 2) || (wr && pick.nd.id in AI_MSLW[1]);
    N.rPick = {id:pick.nd.id, until:S.hour + (save ? (pick.nd.id === 'u_asf' ? 96 : 72) : 24), save}; }
  if (go(pick)){ N.rPick = null; return; }
  // the pick must wait for its price, but a free slot does not sit idle meanwhile: with both slots free one of them takes a cheaper step (a level
  // of Firepower or Protection first: they cost 3 to 8 rare materials) and the other stays for the pick; with one slot free, a pick that is not
  // being saved for lets a cheaper step have it. A step that would eat the rare materials a saved-for pick needs is not taken
  const saving = N.rPick && N.rPick.save, pc = rCost(pick.nd, pick.lv);
  const left = x => { const c = rCost(x.nd, x.lv); return x !== pick && hasC(N, c) && N.cash > c.cash + 30 + aiReserve(n) && (!saving || ['rare', 'metal', 'iron', 'elec'].every(k => N[k] - (c[k] || 0) >= (pc[k] || 0))) && c.cash <= Math.max(60, pc.cash*0.6); };
  const alt = !other ? roll(pool('eng').filter(left)) || roll(av.filter(left)) : !saving ? roll(av.filter(left)) : null;
  if (alt) startResearch(n, alt.nd.id); }
// the target of an offensive from province p0 (aiTurn): the best-scoring province within maxD steps (sea steps count 2) that the stacks there, of
// strength pw, can take; -1 when none (a function of its own, so the engine optimizes it apart from the long aiTurn)
// NAVAL CITIES: the search crosses the sea only as the forces can: on board at a naval city of the nation's own or a friend's (portOk), ashore only
// at a naval city (am: the group is Marines alone, which board and land on any coast), so the target picked is one pathFor can reach
function aiTarget(n, p0, maxD, pw, targeted, sated, freeLeft, fitAt, foc, am = false){
  const nc = NAVAL_CITIES && !am;
  const DG = aiBfs(), gen = DG.gen, dg = DG.g, dd = DG.d, C = mapNbs(), o0 = C.o, nb = C.v, sea = C.sea, q = DG.q; let qn = 0; q[qn++] = p0; dg[p0] = gen; dd[p0] = 0;   // (dg/dd: the search's distances, a typed array marked by search)
  let best = -1, bestScore = 0;
  for (let h = 0; h < qn; h++){ const u = q[h], du = dd[u]; if (du >= maxD) continue;
    for (let j = o0[u], j1 = o0[u + 1]; j < j1; j++){ const v = nb[j]; if (dg[v] === gen) continue; if (nc && sea[u] !== sea[v] && (sea[u] ? !navalCity(v) : !portOk(n, u))) continue;
      const step = sea[v] ? 2 : 1; dg[v] = gen; dd[v] = du + step; q[qn++] = v;
      if (sea[v] || S.owner[v] === n || targeted.has(v)) continue;
      if (S.owner[v] >= 0 && !atWar(n, S.owner[v])) continue;
      if (S.owner[v] >= 0 && pw < 30 && S.home[v] !== n) continue;
      if (S.home[v] !== n && (sated || (S.owner[v] < 0 && freeLeft <= 0))) continue;   // (the nations world: grown enough for now, or no more independent land to take)
      const fv = fitAt(v)*(riverX(u, v) ? RIVER_ATK : 1); if (pw*fv < defPower(v, n)*1.3 + 4) continue;
      let val = (G.P[v].city ? cityLv(v) : 1)*(S.owner[v] >= 0 && foc === S.owner[v] ? 1.8 : 1); if (G.P[v].oil) val += 1.5; if (isCapital(v)) val += 3; if (S.home[v] === n) val *= 3;
      if (S.owner[v] >= 0 && atWar(n, S.owner[v])){ val *= 1.6; let rj = 0; for (const lk of G.P[v].lk.values()) if (lk.rail) rj++; if (rj >= 3) val += 0.8; }
      const sc = val/(1 + (du + step)*0.7)*(0.5 + 0.5*Math.min(1.2, fv)); if (sc > bestScore){ bestScore = sc; best = v; } } }
  return best; }
// the offensive search's scratch (aiTurn): distances by province, marked with the number of the search (no Map per search)
let AIBF = null;
function aiBfs(){ if (!AIBF || AIBF.g.length !== G.P.length || AIBF.gen >= 0xfffffff0) AIBF = {g:new Uint32Array(G.P.length), d:new Float64Array(G.P.length), q:new Int32Array(G.P.length), gen:0}; AIBF.gen++; return AIBF; }
// the map's neighbour lists in one flat array (P.nbs of province p are v[o[p]] .. v[o[p + 1] - 1], in the same order) and its sea flags, made once per map
let MNB = null;
function mapNbs(){ if (MNB && MNB.G === G) return MNB; const n = G.P.length, o = new Int32Array(n + 1); let k = 0; for (let p = 0; p < n; p++){ o[p] = k; k += G.P[p].nbs.length; } o[n] = k;
  const v = new Int32Array(k), sea = new Uint8Array(n); for (let p = 0; p < n; p++){ v.set(G.P[p].nbs, o[p]); sea[p] = G.P[p].sea ? 1 : 0; } return MNB = {G, o, v, sea}; }
// the turn in progress (AIT: answers that hold for one nation's whole turn, nothing in a turn changes them; see aiPickUnit)
let AIT = null;
function aiTurn(n){ const N = S.nations[n]; if (!N.alive) return; const prev = AIT; AIT = {n, foeTr:undefined, gar:new Set()}; try { aiTurn0(n, N); } finally { AIT = prev; } }
// no Army Base in the capital (every nation at the start of a game, or a new capital after the old one fell): level I there before anything else
// (it costs little and takes a day), so no computer nation waits long to train infantry. A capital busy with another building waits for it
/* ---------------- Mercenaries (MERCENARIES 5; the numbers: MERC, rules/data.js) ----------------
   Only in a game with mercenaries (S.mc), only at war with a nation that holds land, from day MERC.aiDay. Builds the outpost (level I) with
   MERC.aiMp manpower and MERC.aiCash money above its reserve, short of no good; raises it to II with its cap full (alive), MERC.aiMp2 and aiCash2;
   to III only as a tier S or A nation, from day aiDay3, with aiMp3 and aiCash3 (Recruit difficulty: level I only). Hires up to the cap, keeping
   MERC.aiKeepMp manpower and its reserves. No dice: the classic world and peaceful games draw exactly what they drew before */
// land steps from the provinces in src over land (no sea legs), as far as lim (a Map: province -> steps)
function mercSteps(src, lim){ const d = new Map(), q = []; for (const p of src){ if (!d.has(p)){ d.set(p, 0); q.push(p); } }
  for (let i = 0; i < q.length; i++){ const p = q[i], k = d.get(p); if (k >= lim) continue; for (const v of G.P[p].nbs) if (!G.P[v].sea && !d.has(v)){ d.set(v, k + 1); q.push(v); } }
  return d; }
// where nation n builds its outpost (-1: nowhere): its allowed sites (mercSites) at least MERC.aiBack land steps from any land of a nation it is at
// war with and with no enemy force within MERC.aiFoeR; among them the one closest to its main front (the land of its strongest enemy). With none
// that far back: the allowed site farthest from the front. Ties: the lower province number
function aiMercSite(n){ const wars = warsOf(n), sites = mercSites(n).filter(p => !mercSiteWhy(n, p)); if (!sites.length || !wars.length) return -1;
  const foeLand = [], foeArmy = [], str = new Map(); for (const p of G.P) if (!p.sea && S.owner[p.id] >= 0 && wars.includes(S.owner[p.id])) foeLand.push(p.id);
  for (const a of S.armies) if (a.owner >= 0 && wars.includes(a.owner) && count(a)){ foeArmy.push(a.at); str.set(a.owner, (str.get(a.owner) || 0) + count(a)); }
  let main = wars[0]; for (const m of wars) if ((str.get(m) || 0) > (str.get(main) || 0)) main = m;
  const far = 999, dAll = mercSteps(foeLand, 60), dFoe = mercSteps(foeArmy, MERC.aiFoeR), dMain = mercSteps(foeLand.filter(p => S.owner[p] === main), 60);
  const ok = sites.filter(p => !dFoe.has(p)), back = ok.filter(p => (dAll.has(p) ? dAll.get(p) : far) >= MERC.aiBack);
  let best = -1, bv = Infinity;
  if (back.length){ for (const p of back){ const v = dMain.has(p) ? dMain.get(p) : far; if (v < bv || (v === bv && p < best)){ bv = v; best = p; } } return best; }
  bv = -1; for (const p of ok){ const v = dAll.has(p) ? dAll.get(p) : far; if (v > bv || (v === bv && p < best)){ bv = v; best = p; } } return best; }
function aiMerc(n, N){ if (!S.mc || S.hour < MERC.aiDay*24) return;
  const wars = warsOf(n); if (!wars.length || !wars.some(m => ownedBy(m).length)) return;   // (at war with a nation that holds land; in peace it keeps what it has)
  const op = mercAt(n), l = op >= 0 ? mercLv(op) : 0, cash = N.cash - aiReserve(n), mp = N.mp - aiReserve(n, 'mp'), day = S.hour/24;
  let net = income(n).net.cash;   // (money a day after upkeep: no outpost, level or hire unless it stays above MERC.aiNet; headless runs, MERCENARIES "Built" E)
  if (op < 0){ if (mp >= MERC.aiMp && cash >= MERC.aiCash && net > MERC.aiNet && !Object.keys(N.short || {}).length){ const p = aiMercSite(n); if (p >= 0) build(n, p, 'merc'); } return; }
  if (!S.cons[op] && l > 0 && l < BUILD.merc.max){ const alive = armiesOf(n).reduce((s0, a) => s0 + (a.u.mrif || 0) + (a.u.mgrd || 0) + (a.u.mmad || 0) + (a.u.mdrn || 0), 0);
    if (l === 1 && alive >= mercCap(1) && mp >= MERC.aiMp2 && cash >= MERC.aiCash2 && net > MERC.aiNet && S.diff !== 'recruit') build(n, op, 'merc');
    else if (l === 2 && (N.tier === 'S' || N.tier === 'A') && day >= MERC.aiDay3 && mp >= MERC.aiMp3 && cash >= MERC.aiCash3 && net > MERC.aiNet && S.diff !== 'recruit') build(n, op, 'merc'); }
  // hiring: also keeps MERC.aiCushion money above its reserve, its money a day above MERC.aiNet after the new upkeep, and mercenaries at most
  // MERC.aiShare of its units, at least one (a small nation's whole army is never mostly contractors)
  let k = mercCount(n), tot = aiCountsOf(n).allU + ownedBy(n).reduce((s0, p) => s0 + S.queue[p].length, 0);
  if (l > 0) for (let i = 0; i < 2; i++){ const t = aiMercPick(n, l); if (!t || !canRecruit(n, op, t)) break; const c = ucost(n, t);
    if (N.mp - c.mp < MERC.aiKeepMp + aiReserve(n, 'mp') || !aiSpare(n, t, false)) break;
    if (N.cash - c.cash < aiReserve(n) + MERC.aiCushion || net - UNITS[t].upk <= MERC.aiNet || k + 1 > Math.max(1, MERC.aiShare*(tot + 1))) break;
    if (recruit(n, op, t)){ net -= UNITS[t].upk; k++; tot++; } else break; } }
// which mercenary nation n hires next at an outpost of level l: Guards one in MERC.aiGrd (the first is the outpost's guard), Drone Teams (III)
// while more than MERC.aiArm of the enemy's strength is armour and Air Defence (II+) while more than MERC.aiAir is aircraft, each up to half of
// the rest; Riflemen otherwise
function aiMercPick(n, l){ const k = {mrif:0, mgrd:0, mmad:0, mdrn:0}; for (const a of armiesOf(n)) for (const t of MERC_T) k[t] += a.u[t] || 0;
  for (const p of ownedBy(n)) for (const it of S.queue[p]) if (!it.msl && isMerc(it.t)) k[it.t]++;
  const tot = k.mrif + k.mgrd + k.mmad + k.mdrn; if (k.mgrd*MERC.aiGrd <= tot) return 'mgrd';
  const mix = enemyMix(n), rest = tot - k.mgrd;
  if (l >= 3 && mix.armored > MERC.aiArm && k.mdrn*2 <= rest) return 'mdrn';
  if (l >= 2 && mix.air > MERC.aiAir && k.mmad*2 <= rest) return 'mmad';
  return 'mrif'; }
// the outpost's guard (MERCENARIES 5: the first Guards unit stays at the outpost): one Contract Guards unit of a force standing there, set apart
// as a force of its own (a.mg) that the planner leaves where it is
function aiMercGuard(n, idleBy){ if (!S.mc) return; const op = mercAt(n); if (op < 0 || !mercLv(op)) return;
  if (armiesOf(n).some(a => a.mg && a.at === op && count(a))) return;
  const L = idleBy.get(op) || [], a = L.find(b => b.u.mgrd > 0 && !b.air); if (!a) return;
  const q = a.u.mgrd, w = q > 1 ? (a.w.mgrd || 0)/q : a.w.mgrd || 0;
  if (count(a) === 1){ a.mg = 1; L.splice(L.indexOf(a), 1); if (AIT) AIT.gar.add(a); return; }
  const g = addArmy(n, op, {mgrd:1}); g.w.mgrd = w; g.m = a.m ?? 80; g.mg = 1; a.u.mgrd--; a.w.mgrd = a.u.mgrd ? Math.max(0, (a.w.mgrd || 0) - w) : 0; if (AIT) AIT.gar.add(g); }
/* THE HOSPITALS (HOSP in rules/data.js; docs/HOSPITALS-1211.md). aiHosp: at war, a Hospital in a city with an Army Base (or the capital) near the
   front or holding wounded forces, no enemy in it; levels II-III where wounded forces keep coming; rich at peace, the capital's and the biggest
   growing cities' for the growth. aiFhosp: at war, a Field Hospital where its wounded ground forces stand in the countryside near the front.
   Both a quarter of its turns at war (a tenth at peace), so a nation spends little on them and 68 nations cost little time */
// how many of nation n's ground forces stand wounded (under HOSP.aiFhHurt of their health) in province p, and their units
function aiHurtAt(n, p){ let k = 0, u = 0; for (const a of (byAt(p) || S.armies)){ if (a.at !== p || a.owner !== n || a.air || a.fly || a.to !== null || !count(a) || shipsOnly(a) || healthFrac(a) >= HOSP.aiFhHurt) continue; k++; u += count(a); } return {k, u}; }
const hospHas = (p, k) => (S.bld[p][k] || 0) > 0 || !!(S.cons[p] && S.cons[p].k === k);
function aiHosp(n, N){ const wars = warsOf(n), cash = N.cash - aiReserve(n), cities = ownedBy(n).filter(p => G.P[p].city), have = cities.filter(p => hospHas(p, 'hosp'));
  if (!wars.length){ if (N.cash < HOSP.aiRich || have.length >= HOSP.aiRichMax || rng() > 0.1) return;
    // rich at peace: the capital first, then its biggest city still growing (morale over 70, under its cap)
    const c = buildCost(n, 'hosp', 1, -1); if (cash < c.cash + HOSP.aiRich*0.5) return;
    const ok = p => !S.cons[p] && !S.bld[p].hosp && occSt(p) !== 'occ' && moraleOf(p) > 70 && popOf(p) < cityPopCap(p);
    const p = ok(N.capital) && S.owner[N.capital] === n ? N.capital : cities.filter(ok).sort((x, y) => popOf(y) - popOf(x) || x - y)[0];
    if (p != null) build(n, p, 'hosp'); return; }
  if (rng() > 0.25) return;
  for (const p of have){ const l = S.bld[p].hosp || 0; if (S.cons[p] || l < 1 || l >= HOSP.aiUpLv || !aiHurtAt(n, p).k) continue;
    if (cash > buildCost(n, 'hosp', l + 1, p).cash + HOSP.aiUpCash && build(n, p, 'hosp')) return; }
  if (have.length >= Math.min(HOSP.aiMaxCap, Math.max(1, Math.round(cities.length/HOSP.aiPer)))) return;
  if (cash < buildCost(n, 'hosp', 1, -1).cash + HOSP.aiCash) return;
  let best = -1, bv = -1;
  for (const p of cities){ if (S.cons[p] || S.bld[p].hosp || !(S.bld[p].fac > 0 || p === N.capital) || S.battles.includes(p) || enemiesAt(p, n)) continue;
    const w = aiHurtAt(n, p).k, d = frontDist(n, p, HOSP.aiFront); if (!w && d > HOSP.aiFront) continue;
    const v = 2*w + HOSP.aiFront + 1 - Math.min(d, HOSP.aiFront + 1) + (p === N.capital ? 0.5 : 0); if (v > bv){ bv = v; best = p; } }
  if (best >= 0) build(n, best, 'hosp'); }
function aiFhosp(n, N){ if (!warsOf(n).length || rng() > 0.25) return; const cash = N.cash - aiReserve(n), mine = ownedBy(n).filter(p => !G.P[p].city && !G.P[p].sea), have = mine.filter(p => hospHas(p, 'fhosp'));
  for (const p of have){ const l = S.bld[p].fhosp || 0; if (S.cons[p] || l < 1 || l >= BUILD.fhosp.max || aiHurtAt(n, p).u < HOSP.aiFhN) continue;
    if (cash > buildCost(n, 'fhosp', l + 1, p).cash + HOSP.aiFhCash && build(n, p, 'fhosp')) return; }
  if (have.length >= HOSP.aiFhMax || cash < buildCost(n, 'fhosp', 1, -1).cash + HOSP.aiFhCash) return;
  const seen = new Set(); let best = -1, bu = 0;
  for (const a of armiesOf(n)){ const p = a.at; if (seen.has(p) || a.air || a.fly || a.to !== null || G.P[p].city || G.P[p].sea || S.owner[p] !== n) continue; seen.add(p);
    if (S.cons[p] || S.battles.includes(p) || fhospSiteWhy(n, p) || enemiesAt(p, n) || have.some(q => frontSteps(p, q, 2))) continue;
    const u = aiHurtAt(n, p).u; if (u >= HOSP.aiFhN && u > bu){ bu = u; best = p; } }
  if (best >= 0) build(n, best, 'fhosp'); }
// p and q within k steps over land
function frontSteps(p, q, k){ if (p === q) return true; const d = new Map([[p, 0]]), Q = [p]; for (let i = 0; i < Q.length; i++){ const u = Q[i], du = d.get(u); if (du >= k) continue;
  for (const v of G.P[u].nbs){ if (G.P[v].sea || d.has(v)) continue; if (v === q) return true; d.set(v, du + 1); Q.push(v); } } return false; }
function aiCapBase(n, N){ const c = N.capital; if (S.owner[c] === n && G.P[c].city && !S.bld[c].fac && !S.cons[c] && canBuildHere(c, 'fac')) build(n, c, 'fac'); }
function aiTurn0(n, N){
  aiCapBase(n, N);
  aiMerc(n, N);   // (the Mercenary Outpost and its hires: only in a game with mercenaries, at war)
  aiHosp(n, N); aiFhosp(n, N);   // (the Hospital and the Field Hospital: aiHosp, aiFhosp above)
  aiAnnex(n, N);   // (Annex City in its occupied cities: habit 2)
  aiResearch(n);
  const inc = income(n), provs = ownedBy(n).length;
  const units = aiCountsOf(n).allU + ownedBy(n).reduce((s, p) => s + S.queue[p].length, 0);   // (its forces have not changed yet this turn)
  const canGrow = inc.net.cash > 4 && inc.upkeep.cash < inc.gross.cash*0.7 && units < aiArmyCap(n);
  // economy buildings: one new project per turn where it is needed most; a rich power stuck on a resource runs up to three at once.
  // The Arms Industry raises a city's main resource, so only goods one of its own cities produces can be raised at home: rare materials first (research),
  // then iron, materials, oil, electronics and money by need (iron and electronics are spent on new units as fast as they come in, so they are wanted
  // while the stock is little above the maintenance reserve); manpower: a Recruiting Office. A level must pay for itself (aiArmsPay): a real shortage
  // accepts AI_PAY_NEED days, and a power with money to spare also adds the single best investment under AI_PAY_FREE days (exporters grow what they are
  // good at). What does not pay is imported instead (the structural trade below). One Arms Industry at a time (two for a big power)
  { const u0 = inc.upkeep, rareLv = ownedBy(n).reduce((m, p) => G.P[p].city && G.P[p].main === 'rare' ? Math.min(m, S.bld[p].arms + (S.cons[p] && S.cons[p].k === 'arms' ? 1 : 0)) : m, 9),
      needs = [(inc.net.rare < 6*RES_K && N.rare < 140*RES_K) || rareLv < AI_RARE_LV ? 'rare' : null,
      inc.net.iron < -1*RES_K || (N.iron < aiKeepRes(n, 'iron') + 30*RES_K && inc.net.iron < Math.max(4*RES_K, 0.8*u0.iron + 2*RES_K)) ? 'iron' : null, inc.net.metal < 4*RES_K && N.metal < 80*RES_K ? 'metal' : null, inc.net.oil < 3*RES_K ? 'oil' : null, inc.net.mp < 5 && N.mp < 60 ? 'rec' : null,
      inc.net.elec < -1*RES_K || (N.elec < aiKeepRes(n, 'elec') + 50*RES_K && inc.net.elec < Math.max(3*RES_K, u0.elec + 2*RES_K)) ? 'elec' : null, inc.net.cash < 25 || N.cash > 500 ? 'cash' : null].filter(Boolean);
    for (let i = needs.length - 1; i >= 0; i--) if (needs[i] !== 'rec' && aiArmsPay(n, needs[i]) > AI_PAY_NEED) needs.splice(i, 1);
    if (N.cash > 200){ let bk = null, bv = AI_PAY_FREE; for (const k of ['cash', ...MKT_K]){ if (needs.includes(k)) continue; const v = aiArmsPay(n, k)*(1 + 0.1*rng()); if (v < bv){ bv = v; bk = k; } } if (bk) needs.push(bk); }
    const rich = N.cash > 600 && !canGrow, jobs = rich ? 3 : 1, busy = {}, j0 = Math.floor(S.hour/4) + n; let done = 0;
    if (needs.length) for (const p of ownedBy(n)) if (S.cons[p]) busy[S.cons[p].k] = (busy[S.cons[p].k] || 0) + 1;
    const ord = needs[0] === 'rare' ? ['rare', ...needs.slice(1).map((x, i, a) => a[(j0 + i) % a.length])] : needs.map((x, i, a) => a[(j0 + i) % a.length]);
    for (let j = 0; j < ord.length && done < jobs && N.cash > 90; j++){ const need = ord[j], bk = need === 'rec' ? 'rec' : 'arms'; if ((busy[bk] || 0) >= (provs > 150 ? 2 : 1)) continue;
      if (bk === 'arms'){ const p = aiSite(n, need); if (p >= 0 && build(n, p, 'arms')){ done++; busy.arms = (busy.arms || 0) + 1; } continue; }
      if (need === 'rec'){ const p = aiRecSite(n); if (p >= 0 && build(n, p, 'rec')){ done++; busy.rec = (busy.rec || 0) + 1; } continue; }
      for (const p of ownedBy(n)){ if (S.cons[p] || !canBuildHere(p, need) || S.bld[p][need] >= BUILD[need].max) continue;
        if (build(n, p, need)){ done++; busy[need] = (busy[need] || 0) + 1; break; } } }
    // the other way round: a cash-poor power sells a metal hoard on the world market, while metal still fetches 0.8x the base price and at most
    // AI_SELL_DAY units a day. Oil and the other goods are never dumped here (that flattened their prices for everyone): stock above 55% of the storage
    // cap goes to the order book instead (bookDay), sold nation to nation without moving the world price
    // A real hoard (over 1,000) held by a power short of cash is unloaded too, AI_HOARD_DAY a day and more for bigger hoards, while the price is
    // above 0.6x the base or 85% of the last two weeks' average, whichever is lower (never below 0.5x): hoards of 1,000-3,000 no longer sit idle all game while the price never reaches 0.8x
    if (N.metal > 1000*RES_K) N.mHoard = 1; else if (N.metal < 650*RES_K) N.mHoard = 0;   // once over 1,000 the hoard is sold down to about 650
    const hoard = !!N.mHoard && N.cash < 500;
    if (N.cash < 260 || hoard){ const day = Math.floor(S.hour/24); if (N.sellD !== day){ N.sellD = day; N.sold = 0; }
      const M = mkt(), sur = N.metal - (hoard ? 620 : 420)*RES_K - aiReserve(n, 'metal'), h14 = M.hist.metal.slice(-14), avg = h14.length ? h14.reduce((a, b) => a + b, 0)/h14.length : M.p.metal;
      const floor = hoard ? Math.max(MKT_BASE.metal*0.5, Math.min(MKT_BASE.metal*0.6, avg*0.85)) : MKT_BASE.metal*0.8, cap = hoard ? Math.min(90*RES_K, Math.max(AI_HOARD_DAY, 0.9*inc.gross.metal) + Math.max(0, N.metal - 1000*RES_K)/20) : AI_SELL_DAY;   // a big producer (~60 a day) sells about its output, bigger hoards a bit more
      if (sur >= 30*RES_K && (inc.net.metal >= 0 || hoard) && M.p.metal >= floor){ const q = kFloor(Math.min(sur, cap - (N.sold || 0), (hoard ? 40 : 30)*RES_K)); if (q >= 10*RES_K) N.sold = (N.sold || 0) - trade(n, 'metal', -q); } }
    // structural trade, good by good. What one of its own cities produces and it holds too much of (above AI_XKEEP, what it saves for and
    // 25 days of upkeep) is offered while the world price is at least AI_XPX of the base: one listing of up to 120 on the order book just under the
    // world price (0.98x, on the nearest price step: MKT_STEP) (nation to nation: exports are never dumped on the world market, which flattened prices for everyone). What none of its cities produce is bought up to the
    // shortage line (plus what it saves for and 10 days of upkeep) while the price is at most 1.5x the base: other powers' listings first, then the
    // world market, AI_IMP a day at most and never below $120M
    // (a good its cities do produce, but less than its forces use, is imported the same way: Australia's one oil city does not fuel a navy)
    { const mains = aiMains(n), M = mkt(), day = Math.floor(S.hour/24); if (N.xD !== day){ N.xD = day; N.xB = {}; }
      for (const k of MKT_K){ const px = M.p[k]/MKT_BASE[k];
        if (mains.has(k) && inc.net[k] >= 0){ const res = aiReserve(n, k), upk = Math.max(0, inc.upkeep[k]), over = N[k] - AI_XKEEP[k] - res - 25*upk, E = AI_XEARLY[k], early = E && inc.net[k] >= E.net ? N[k] - E.keep - res - 10*upk : 0;
          const q = over >= 15*RES_K ? kFloor(Math.min(over, 120*RES_K)) : early >= 10*RES_K ? kFloor(Math.min(early, E.lot)) : 0; if (!q || px < AI_XPX) continue;
          if (!(S.book || []).some(o => o.seller === n && o.res === k && !isBid(o)) && (S.book || []).filter(o => o.seller === n).length < 5){ N[k] -= q; const o = {id:S.nid++, type:'sell', seller:n, res:k, qty:q, price:ownPx(n, k, false, pxR(M.p[k]*0.98)), exp:S.hour + 72}; (S.book || (S.book = [])).push(o); bookCross(o); } }   // (a buy offer it crosses fills at once: bookCross, rules/economy.js)
        else { const want = AI_SHORT[k] + aiReserve(n, k) + 10*Math.max(0, inc.upkeep[k]); if (N[k] >= want || px > 1.5) continue;
          const q = kFloor(Math.min(want - N[k], AI_IMP[k] - (N.xB[k] || 0), (N.cash - 120)/buyPrice(n, k)*MKT_LOT)); if (q >= 5*RES_K){ const got = aiBookBuy(n, k, q); N.xB[k] = (N.xB[k] || 0) + got + (q - got >= 5*RES_K ? trade(n, k, q - got) : 0); } } } }
    // hoarded cash buys the scarce resources on the world market (up to 1.4× the going price)
    if (N.cash > 450 && (!canGrow || MKT_K.some(k => N[k] < AI_LOW[k]))){ const M = mkt(), cap = stockCap(n);
      for (const k of MKT_K){ const short = N[k] < AI_SHORT[k] || inc.net[k] < 0; if (!short || buyPrice(n, k) > M.p[k]*1.4) continue;
        const q = kFloor(Math.min(cap*0.6 - N[k], (N.cash - 320)/buyPrice(n, k)*MKT_LOT, AI_BUYQ[k])); if (q >= 10*RES_K) trade(n, k, q); } }
    // fuel or maintenance running the oil, iron or electronics stock down: buy about two and a half weeks of the deficit, first from other powers' listings
    // on the order book (an oil producer's surplus), the rest on the world market while the price is fair (up to 1.5x the base)
    for (const k of ['oil', 'iron', 'elec']){ const d = -inc.net[k]; if (d < 0.3*RES_K || N[k] > 12*d + 25*RES_K) continue;
        const dry = N[k] < 3*d, q = kFloor(Math.min(AI_BUYQ[k], 18*d + 30*RES_K - N[k], stockCap(n) - N[k], (N.cash - (dry ? 50 : 110) - aiReserve(n))/buyPrice(n, k)*MKT_LOT)); if (q < 8*RES_K) continue;   // all but run dry: before any new unit
        const got = aiBookBuy(n, k, q); if (q - got >= 8*RES_K && buyPrice(n, k) <= MKT_BASE[k]*1.5) trade(n, k, q - got); }
    // the other way round: a big stock of iron, electronics or rare materials (above AI_KEEP, plus what it saves for) is sold on the world market while the
    // price is high (1.1x the base or more), 60 a day at most. It only ever pulls a dear price back towards the base,
    // so it never floods the market, and it is what keeps these goods trading once the opening scramble is over
    { const M = mkt(), day = Math.floor(S.hour/24); if (N.surD !== day){ N.surD = day; N.surS = {}; }
      for (const k of ['iron', 'elec', 'rare']){ const keep = AI_KEEP[k] + aiReserve(n, k) + 25*Math.max(0, inc.upkeep[k]), over = N[k] - keep; if (over < 15*RES_K || M.p[k] < MKT_BASE[k]*1.1) continue;
        const q = kFloor(Math.min(over, 10*RES_K + over/10, 60*RES_K - (N.surS[k] || 0))); if (q >= 8*RES_K) N.surS[k] = (N.surS[k] || 0) - trade(n, k, -q); } }
    // cheap iron, electronics or rare materials (world price under 0.85x the base): a power with money stocks up to twice its shortage line,
    // which keeps these goods trading after the opening months and their price off the floor
    if (N.cash > 350){ const M = mkt(), cap = stockCap(n);
      for (const k of ['iron', 'elec', 'rare']){ if (M.p[k] >= MKT_BASE[k]*0.85 || N[k] >= 2*AI_SHORT[k]) continue;
        const q = kFloor(Math.min(cap*0.6 - N[k], 2*AI_SHORT[k] - N[k], (N.cash - 300)/buyPrice(n, k)*MKT_LOT, 40*RES_K)); if (q >= 10*RES_K) trade(n, k, q); } }
    void done; }
  // aircraft research its Airbases cannot train yet (aiAirNeed: level II for Strike Fighters and Strike Drones, III for the heavy aircraft): save up for
  // the next level of its best Airbase (like a link project; N.bSave.lv the level) and build it as soon as the money is there
  { const B2 = N.bSave, need = aiAirNeed(n); if (B2 && (B2.until <= S.hour || S.owner[B2.p] !== n || (S.bld[B2.p].air || 0) !== (B2.lv || 2) - 1)) N.bSave = null;
    if (!N.bSave && need >= 2 && (warsOf(n).length || N.cash > (need === 2 ? 120 : 300)) && !ownedBy(n).some(p => S.bld[p].air >= need)){ const p = ownedBy(n).filter(q => G.P[q].city && S.bld[q].air >= 1).sort((a, b) => S.bld[b].air - S.bld[a].air || a - b)[0]; if (p !== undefined) N.bSave = {p, lv:S.bld[p].air + 1, until:S.hour + 48}; }
    if (N.bSave && !S.cons[N.bSave.p] && build(n, N.bSave.p, 'air')) N.bSave = null; }
  // the main Naval Yard to III (aiYard3: at war at sea, or a coastal power with money): save up for its next level and build it once the money is there
  { const Y = N.ySave; if (Y && (Y.until <= S.hour || S.owner[Y.p] !== n || (S.bld[Y.p].yard || 0) !== Y.lv - 1)) N.ySave = null;
    const p = aiYardMain(n);
    if (!N.ySave && p >= 0 && S.bld[p].yard < BASE_LV.yard.crui && !(S.cons[p] && S.cons[p].k === 'yard') && aiYard3(n, N)) N.ySave = {p, lv:S.bld[p].yard + 1, until:S.hour + 48};
    if (N.ySave && !S.cons[N.ySave.p] && !aiMslSave(n) && build(n, N.ySave.p, 'yard')) N.ySave = null; }   // (at war the silo and the first ballistic missile come first, MS2: the yard waits while aiMslSave holds)
  // fighters before bombers: an ASF want replaces a bomber saving (and anything but another counter)
  { const A3 = aiAsfWant(n, provs, inc), U0 = N.uSave && N.uSave.until > S.hour ? N.uSave : null; if (A3 && (!U0 || U0.t === 'bomb' || !AI_CTR.has(U0.t)) && rng() < 0.5) N.uSave = {t:'asf', until:S.hour + 48}; }
  { const B3 = aiBomberWant(n, provs, inc); if (B3 && !(N.uSave && N.uSave.until > S.hour) && rng() < 0.4) N.uSave = {t:'bomb', until:S.hour + 48}; }
  // the stealth wing (see aiStealthWant): an Airbase V first (its highest Airbase, from III, one level at a time), then the aircraft, saved for like any counter; a saving whose reason is gone is dropped
  if (has(n, 'u_stealth')){ const ok = aiStealthOk(n);
    if (N.uSave && N.uSave.t === 'stealth' && !aiStealthWant(n, inc)) N.uSave = null;
    if (ok && aiStealthSite(n) < 0 && !armiesOf(n).some(a => a.air && a.u.stealth > 0)){ const q0 = ownedBy(n).filter(q => G.P[q].city && S.bld[q].air >= BASE_LV.air.bomb && S.bld[q].air < BASE_LV.air.stealth).sort((a, b) => S.bld[b].air - S.bld[a].air || a - b)[0], P = q0 === undefined ? null : G.P[q0];
      if (P && !S.cons[P.id] && N.cash > buildCost(n, 'air', S.bld[P.id].air + 1, P.id).cash + 150 && rng() < 0.3) build(n, P.id, 'air'); }
    else if (ok && aiStealthWant(n, inc) && !(N.uSave && N.uSave.until > S.hour) && rng() < 0.3) N.uSave = {t:'stealth', p:aiStealthSite(n), until:S.hour + 72}; }
  { const U = N.uSave; if (U && U.until > S.hour && UNITS[U.t]){ const c = ucost(n, U.t);
      for (const k of MKT_K){ const miss = kCeil(c[k] - N[k]); if (miss <= 0) continue; const q = miss + 5*RES_K; if (N.cash >= c.cash + lotCash(q, buyPrice(n, k)) + 20) trade(n, k, q); } } }
  // (MS2: while it saves for a silo, the capital, where it goes up, takes its turn first: another city's new building must not spend the money first)
  const site = aiSiloSite(n), anySilo = ownedBy(n).some(q => S.bld[q].silo > 0), mThr = aiMslThreat(n);   // (MISSILES PLAN 2: the silo nearest the main enemy; the missile threat it defends against)
  const own = aiSiloWant(n) && S.owner[site] === n ? [site, ...ownedBy(n).filter(q => q !== site)] : ownedBy(n);
  for (const p of own){
    if (!G.P[p].city) continue;
    if (!S.cons[p]){
      if (p === site && aiSiloWant(n) && N.cash > buildCost(n, 'silo', 1, p).cash + 20 && canBuildHere(p, 'silo')) build(n, p, 'silo');   // MS2: at war, the silo it saved for comes first
      else if (S.bld[p].fort < aiBunkerWant(n, p, N, provs) && (p === N.capital || rng() < 0.25)) build(n, p, 'fort');
      else if (INF_NEEDS.includes('rec') && !S.bld[p].rec && N.cash > (p === N.capital ? 40 : 80) && (p === N.capital || rng() < 0.3)) build(n, p, 'rec');   // (INF_NEEDS with 'rec': infantry also needs a Recruiting Office)
      else if (!S.bld[p].fac && (p === N.capital ? N.cash > 40 : N.cash > 110 && (S.bld[p].rec || rng() < 0.15) && aiBases(n) < Math.max(2, Math.ceil(ownedBy(n).filter(p => G.P[p].city).length*AI_BASE_Q)))) build(n, p, 'fac');   // infantry and every ground unit come from an Army Base: the capital first (a capital moved after a loss gets one at once), then about one city in three (they pay nothing), Recruiting Office cities first
      else if ((has(n, 'u_jet') || has(n, 'u_asf')) && !S.bld[p].air && N.cash > 140 && ownedBy(n).filter(p => S.bld[p].air).length < 2) build(n, p, 'air');
      else if (has(n, 'msl2') && p === site && !S.bld[p].silo && (!anySilo || aiSiloFar(n)) && (N.cash > 260 || (warsOf(n).length && N.cash > 160)) && rng() < 0.3) build(n, p, 'silo');   // (the silo needs Conventional Warhead: owner point 12)
      else if (has(n, 'msl_nuc') && S.bld[p].silo === 1 && N.cash > 500 && rng() < 0.3) build(n, p, 'silo');   // Silo II only for the nuclear missile
      else if (canBuildHere(p, 'yard') && !S.bld[p].yard && N.cash > 170 && ownedBy(n).filter(p => S.bld[p].yard).length < 2 && rng() < 0.3) build(n, p, 'yard');
      else if (aiYardUp(n, p, N)) build(n, p, 'yard');   // Naval Yard III for cruisers and submarines (at war, coastal powers), V for carriers (aiYardUp)
      else if (aiAirUp(n, p, N)) build(n, p, 'air');   // Airbase II for strike fighters and strike drones, III for the heavy aircraft (up to two at each level)
      else if (aiFacWant(n, p, N)) build(n, p, 'fac');   // Army Base II and III: the capital first, then the biggest Army Base cities (aiFacWant)
      else if (aiRecSlow(n, p) && rng() < 0.15) build(n, p, 'rec');   // training speed is the limit here: the next Recruiting Office level
      else if (aiRecWant(n, p, N)) build(n, p, 'rec');   // the main way to train faster: the training cities' offices to level III at war or when rich
      else if (S.bld[p].air >= 1 && S.bld[p].air < 3 && N.cash > 300 + 120*S.bld[p].air && rng() < 0.2 && armiesOf(n).filter(w => w.air && w.air.base === p && count(w)).length >= 2 && armiesOf(n).some(w => w.air && w.air.base === p && (w.air.wear || 0) > 0.2)) build(n, p, 'air');   // worn wings: faster repairs
      else if ((canGrow || N.cash > 900) && N.cash > 700 && rng() < (N.cash > 1000 ? 0.2 : 0.08)){ const up = ['fac', 'air', 'yard', 'silo'].find(k => S.bld[p][k] > 0 && S.bld[p][k] < BUILD[k].max && (k !== 'silo' || (has(n, 'msl_nuc') && S.bld[p][k] < 2)) && N.cash > buildCost(n, k, S.bld[p][k] + 1, p).cash + 450); if (up) build(n, p, up); }
    }
    if (S.bld[p].silo && S.queue[p].length < 2 && aiMslSave(n) === 'bm' && N.cash > MISSILES.bm.cost + 20 && canBuildMissile(n, p, 'bm')) buildMissile(n, p, 'bm');   // MS2: the first ballistic missile it saved for
    else if (S.bld[p].silo && S.queue[p].length < 2 && N.cash > aiMslCash(n, 'cm') && rng() < 0.25){ const k = has(n, 'msl2') && rng() < 0.4 ? 'bm' : 'cm'; if (mstock(p)[k] < 3 && N.cash > aiMslCash(n, k)) buildMissile(n, p, k); }
    if (S.bld[p].silo && S.queue[p].length < 2) aiWmdBuild(n, p, N);
    else if (!S.bld[p].silo && S.queue[p].length < 2 && warsOf(n).length && N.cash > aiMslCash(n, 'cm') && has(n, MISSILES.cm.tech) && mslHost(p) && rng() < 0.1 && mstock(p).cm < MSL_CITY) buildMissile(n, p, 'cm');   // cruise missiles without a silo too (AI-1: owner point 12), at war only
    if (p === N.capital && S.queue[p].length < 3 && (aiCapShort(n, p) || enemiesAt(p, n)) && canAfford(n, 'inf')) recruit(n, p, 'inf');   // capital under threat (and not yet held strongly enough: aiCapShort): infantry first, savings or not
    else if (p === N.capital && S.queue[p].length < 2 && warsOf(n).length && canAfford(n, 'inf') && N.cash > 60){ const keep = Math.max(4, Math.min(12, Math.round(units*0.07)));   // at war: keep the garrison topped up
      if (stationaryAt(p).filter(b => b.owner === n && !b.air).reduce((s0, b) => s0 + count(b), 0) + S.queue[p].length < keep) recruit(n, p, 'inf'); }
    // MISSILES PLAN 2 (E): enemy missiles can reach it, or were fired at it: Mobile SAMs at its capital and its silo cities, 2 to 4 each (a silo city
    // that cannot train them gets them from its other cities: aiSamFeed). After the capital's two infantry lines, which stay one if / else as before
    if (mThr && (p === N.capital || S.bld[p].silo > 0) && S.queue[p].length < 4 && aiSamsAt(n, p) < AI_SAM_WANT[mThr] && canAfford(n, 'sam')) recruit(n, p, 'sam');
    const U1 = N.uSave && N.uSave.until > S.hour && (N.uSave.p == null || N.uSave.p === p) ? N.uSave : null;   // (.p: the one city this saving is for)
    if (S.queue[p].length < 2 && (canGrow || N.cash > 600 || (U1 && bldOk(p, U1.t) && canAfford(n, U1.t)))){   // a counter saved for is bought even outside growth
      const U = U1;
      const hold = U && bldOk(p, U.t) && reqsOf(U.t).some(r => r.b === 'air' && r.l >= 2) && S.queue[p].length >= 1;
      if (U && bldOk(p, U.t) && canAfford(n, U.t)){ if (recruit(n, p, U.t) !== false) N.uSave = null; }
      else if (!hold){ let t = aiPickUnit(n, p);
        if (t && !canAfford(n, t) && unlocked(n, t) && bldOk(p, t)) aiBuyFor(n, ucost(n, t), 1.3, 60);   // goods short: buy them (up to 1.3x the base price) when $60M stay spare
        if (t && !canAfford(n, t)){ if (AI_CTR.has(t) && !(N.uSave && N.uSave.until > S.hour) && unlocked(n, t)){ N.uSave = {t, until:S.hour + 24}; t = null; } else t = canMobilize(n, p, 'inf') ? null : 'inf'; }
        if (t && aiSpare(n, t, true)) recruit(n, p, t); }
    }
  }
  // idle forces per own province, packed into stacks within their limits (STACK_LIM): forces merge only while the result stays within them, and an
  // idle stack over a limit (an old save) is split into limit-sized forces. idleBy: province -> its idle stacks
  // (best fit, the biggest first, each into the fullest stack it still fits in: 87 units make 9 armies, not 12 as first fit did, proposal 4 C 6.
  // Batteries stay batteries and fleets stay fleets; ground units never join a force holding ships, nor ships one holding ground units: such a
  // force would count its troops at sea once it sails, addendum section 5)
  // (the mercenary outpost's guard, a.mg, is never packed: it stays at the outpost and is set apart, aiMercGuard)
  const idleBy = new Map(), mg = S.mc ? mercAt(n) : -1;
  for (const a of armiesOf(n)){ if (a.to !== null || a.path.length || a.air || S.owner[a.at] !== n || !count(a)) continue;
    if (a.mg){ if (a.at === mg){ AIT.gar.add(a); continue; } delete a.mg; }   // (the outpost's guard stays: aiMercGuard)
    let list = idleBy.get(a.at); if (!list) idleBy.set(a.at, list = []); list.push(a); }
  const packOk = (b, a) => gunsOnly(b) === gunsOnly(a) && (shipsOnly(b) ? shipsOnly(a) : !shipsN(b) && !shipsN(a)) && aiMaaOk(b, a);
  for (const [p, list] of idleBy){ if (list.length < 2) continue; const out = [];
    for (const a of list.slice().sort((x, y) => count(y) - count(x) || x.id - y.id)){ let into = null;
      for (const b of out) if (packOk(b, a) && !stackPenaltyIf(b, a).over && (!into || count(b) > count(into))) into = b;
      if (into) merge(into, a); else out.push(a); }
    idleBy.set(p, out); }
  removeEmpty();
  for (const list of idleBy.values()){ for (const a of list.slice()) list.push(...aiSplitToLimit(a)); }
  if (AIT){ AIT.capKeep = aiCapKeep(n, idleBy); AIT.stk = aiStacksAt(n); }   // (the armies a threatened capital keeps: aiCapKeep; own land armies in or heading to each province: the 5-army rule)
  aiGarrison(n, idleBy);   // (burning cities and cities with rebels keep their garrison: habit 1)
  aiMercGuard(n, idleBy);
  // MISSILES PLAN 2 (E): the Mobile SAMs it keeps against enemy missiles stay at its capital and its silo cities, up to AI_SAM_WANT each (set apart
  // from the idle lists like the capital's garrison, so neither the offensive nor the idle moves take them)
  { const thr = aiMslThreat(n), kept = new Map(); if (thr) for (const p of aiMslSites(n)){ const list = idleBy.get(p); if (!list) continue; const want = AI_SAM_WANT[thr]; let got = 0;
      for (const ca of list.filter(x => !x.air && x.u.sam > 0).sort((x, y) => y.u.sam - x.u.sam || x.id - y.id)){ if (got >= want) break; const g = Math.min(ca.u.sam, want - got);
        if (count(ca) > g){ const [b] = splitPlan(ca, [aiTakePlan(ca, 'sam', g)]); if (b){ got += b.u.sam; if (AIT) AIT.gar.add(b); } }
        else { got += ca.u.sam; list.splice(list.indexOf(ca), 1); if (AIT) AIT.gar.add(ca); } } kept.set(p, got); }
    if (thr) aiSamFeed(n, idleBy, AI_SAM_WANT[thr], kept); }
  const idleAll = () => [...idleBy.values()].flat().filter(a => count(a) && !a.path.length && a.to === null);
  // at war the capital's infantry garrison (4-10 by army size) is set apart first: neither the offensive planner nor the idle moves below take it
  if (warsOf(n).length){ const list = idleBy.get(N.capital); if (list){ const keep = Math.min(STACK_LIM.land, Math.max(4, Math.min(12, Math.round(units*0.07)))); let got = 0;
      for (const ca of list.filter(x => !x.air && !shipsOnly(x) && x.u.inf > 0).sort((x, y) => y.u.inf - x.u.inf || x.id - y.id)){ if (got >= keep) break; const g = Math.min(ca.u.inf, keep - got);
        if (count(ca) - g >= 4){ const [b] = splitPlan(ca, [aiTakePlan(ca, 'inf', g)]); if (b) got += b.u.inf; }   // the garrison is the new force (not in the idle lists)
        else { got += ca.u.inf; list.splice(list.indexOf(ca), 1); } } } }
  // badly damaged units (the split panel's damaged rows, below 45%) leave idle field stacks for the own city within 4 provinces where they heal
  // fastest counting the trip (2.5x faster than the field; a Hospital more), or a Field Hospital's province (hospitalF): its rate over
  // 1 + 0.25 a step, the nearest on a tie; none where the stack stands heals as fast already (its own Field Hospital)
  if (rng() < 0.5) for (const a of idleAll()){ if (count(a) < 4 || G.P[a.at].city || G.P[a.at].sea || S.battles.includes(a.at) || enemiesAt(a.at, n)) continue;
    const dr = splitRows(a).filter(r => r.dmg && r.hf < 0.45); if (!dr.length || dr.reduce((s0, r) => s0 + r.n, 0) >= count(a)) continue;
    const rateAt = v => (G.P[v].city ? 0.25 : 0.10)*hospitalF(v), seen = new Map([[a.at, 0]]), q = [a.at]; let city = -1, bv = S.owner[a.at] === n ? rateAt(a.at) : 0.10;
    for (let h = 0; h < q.length; h++){ const u = q[h], du = seen.get(u); if (du >= 4) continue; for (const v of G.P[u].nbs){ if (seen.has(v) || G.P[v].sea || S.owner[v] !== n) continue; seen.set(v, du + 1);
        if ((G.P[v].city || fhospLv(v)) && !S.battles.includes(v)){ const sc = rateAt(v)/(1 + 0.25*(du + 1)); if (sc > bv){ bv = sc; city = v; } if (G.P[v].city) continue; } q.push(v); } }
    if (city < 0) continue; const pth = pathFor(a, a.at, city); if (!pth.length || pth.length > 5) continue;
    const [b] = splitPlan(a, [Object.fromEntries(dr.map(r => [r.k, r.n]))]); if (b){ b.path = pth; b.forced = true; } }
  const targeted = new Set(armiesOf(n).filter(a => a.path.length).map(a => a.path[a.path.length - 1]));
  // the nations world: independent provinces it may still go for (TIER_FREE times its start, less what it holds and the independent ones already marched on)
  let freeLeft = Infinity; if (tiered() && N.prov0){ freeLeft = Math.floor(TIER_FREE*tierGrow(S.hour)*N.prov0) - provs; for (const v of targeted) if (S.owner[v] < 0 && S.home[v] !== n) freeLeft--; }
  const sated = tiered() && N.prov0 && provs >= TIER_SATED*tierGrow(S.hour)*N.prov0;   // grown enough for now (isSated): only its own lost land is a target
  // (and the columns already marching on foreign land stop where they are: in step 4 a Kenya sated on day 17 marched on through DR Congo to
  // three times its start, along paths given before)
  if (sated) for (const a of armiesOf(n)) if (a.path.length && !a.air && !a.forced && !G.P[a.at].sea){ const last = a.path[a.path.length - 1];
    if (S.owner[last] !== n && S.home[last] !== n){ a.path = []; a.dest = null; targeted.delete(last); } }
  // (and its forces left standing in enemy land it may no longer take, rules/tick.js capture, and may not march on from, canProceed, head home
  // instead of standing there until the peace: forced, like sendHome, but only along a route, never a jump)
  // (a route it already has, to its own land after the clearing above, is made forced; an idle force gets one to its nearest own province)
  if (sated) for (const a of armiesOf(n)){ if (a.air || a.fly || a.to !== null || a.sail || a.forced || !count(a) || !ground(a) || shipsN(a) || G.P[a.at].sea) continue;
    const o = S.owner[a.at]; if (o === n || S.home[a.at] === n || !atWar(n, o) || S.battles.includes(a.at)) continue;   // (independent land too: atWar(n, -1))
    if (a.path.length){ a.forced = true; continue; }
    const seen = new Set([a.at]), q = [a.at]; let dest = -1;
    for (let h = 0; h < q.length && dest < 0; h++) for (const v of G.P[q[h]].nbs){ if (seen.has(v)) continue; seen.add(v); if (S.owner[v] === n){ dest = v; break; } q.push(v); }
    const pth = dest >= 0 ? pathFor(a, a.at, dest) : []; if (pth.length){ a.path = pth; a.dest = null; a.forced = true; } }
  if (AIT) AIT.stk = aiStacksAt(n);   // (counted again: the splits above made new armies)
  const planned = aiOperate(n, idleAll().filter(a => !a.air && !shipsOnly(a) && !gunsOnly(a) && !G.P[a.at].sea && S.owner[a.at] === n && (a.m ?? 80) >= 50));
  // NAVAL CITIES: ground forces left idle at sea (a landing refused on the way, a route planned again to none: rules/tick.js) are in no own province,
  // so the stacks above never hold them: they head for the nearest own province over the water, coming ashore at a naval city (landOk)
  // (a force with no way home at all, the nation holding no naval city it can reach, through friends' land included, waits 72 h at sea, a.seaIdle,
  // in case one opens, then disbands: it would otherwise sit at sea for good, paying upkeep)
  if (NAVAL_CITIES) for (const a of armiesOf(n)){ if (a.air || !ground(a) || !count(a)) continue;
    if (a.to !== null || a.path.length || a.sail || !G.P[a.at].sea){ if (a.seaIdle != null) delete a.seaIdle; continue; }
    aiSplitToLimit(a, true);   // (a force idle at sea over 5, troops and ships counted together, splits where it stands: each share heads home below)
    const seen = new Set([a.at]), q = [a.at]; let dest = -1;
    for (let h = 0; h < q.length && dest < 0 && h < 4000; h++) for (const v of G.P[q[h]].nbs){ if (seen.has(v) || !canEnter(n, v) || (G.P[q[h]].sea && !G.P[v].sea && !landOk(a, v))) continue; seen.add(v); if (S.owner[v] === n){ dest = v; break; } q.push(v); }
    if (dest >= 0) a.path = pathFor(a, a.at, dest);
    if (a.path.length){ if (a.seaIdle != null) delete a.seaIdle; }
    else if (a.seaIdle == null) a.seaIdle = S.hour;
    else if (S.hour - a.seaIdle >= 72){ for (const t of UT) if (UNITS[t].cls !== 'naval'){ a.u[t] = 0; a.w[t] = 0; } delete a.seaIdle; } }
  const ready = [], brake = aiBrake(n);   // stacks free for an offensive of their own; brake: only its own lost land is a target (habit 4)
  for (const a of idleAll()){
    if (planned.has(a) || enemiesAt(a.at, n) || a.air) continue;
    if (shipsOnly(a)){ if (a.escort == null && !a.raid && !a.blk && !a.sail) aiFleet(a, n); continue; }
    if (G.P[a.at].sea || (S.owner[a.at] !== n && !atWar(n, S.owner[a.at]))){
      // stranded at sea or in land it may not fight in: head to the nearest own province
      const seen = new Set([a.at]), q = [a.at]; let dest = -1;
      for (let h = 0; h < q.length && dest < 0; h++) for (const v of G.P[q[h]].nbs){ if (seen.has(v) || !canEnter(n, v) || (G.P[q[h]].sea && !G.P[v].sea && !landOk(a, v))) continue; seen.add(v); if (S.owner[v] === n){ dest = v; break; } q.push(v); }   // (ashore only at a naval city: landOk)
      if (dest >= 0) a.path = pathFor(a, a.at, dest);
      continue;
    }
    if (S.owner[a.at] !== n){   // land it is taking: a force standing off the province's heart (after a clash on the road) walks to the city, which takes it
      if (!a.sail && !S.battles.includes(a.at) && capturable(n, a.at) && !atHeart(a) && ground(a)) orderSpot(a, G.P[a.at].x, G.P[a.at].y); continue; }
    if (capKept(a)) continue;
    if ((a.m ?? 80) < 50 || (a.resting && a.m < 70)){ a.resting = true; continue; } a.resting = false;
    if (gunsOnly(a)) continue;   // batteries fire from range (aiGuns), they do not march into battles
    ready.push(a); }
  // offensives: the ready stacks of one province pick a target together (their summed strength), and stacks standing next to that target in other own
  // provinces join from their own side. Each stack stays within the stack limit; they go in from several directions (the target's own neighbours),
  // and the quicker ones wait (a.delay) so that all arrive within a few hours of each other. Stacks left over pick a further target.
  const used = new Set(), byAt = new Map(); for (const a of ready){ let l = byAt.get(a.at); if (!l) byAt.set(a.at, l = []); l.push(a); }
  for (const [p0, grp0] of byAt){ let left = grp0.filter(a => !used.has(a));
    for (let round = 0; round < 3 && left.length; round++){
      const pw = left.reduce((s0, a) => s0 + power(a)*stackStr(a), 0); if (pw < 14) break;
      const lead = left.reduce((x, y) => power(y) > power(x) ? y : x, left[0]);
      const maxD = warsOf(n).length ? 10 : 7, fw = fitW(lead), cold = !arctic(n), fc = {}, foc = focusOf(n);
      const fitAt = v => { const k = G.P[v].terrain || 'plains'; return fc[k] ?? (fc[k] = fitOf(fw, k, true, cold)); };
      const best = aiTarget(n, p0, maxD, pw, targeted, sated || brake, freeLeft, fitAt, foc, left.every(amphib));
      if (best < 0) break;
      // the capital keeps a garrison when the force there marches out: two infantry in peace (at war the garrison was set apart above). With fewer
      // than four infantry there (the start: 2 infantry and 1 artillery) the capital force stays home; with four or more in several stacks a stack
      // holding two or more stays behind whole, and the rest go only if they are still strong enough
      if (p0 === N.capital && !warsOf(n).length && round === 0){ if (left.reduce((s0, a) => s0 + (a.u.inf || 0), 0) < 4) break;
        const g0 = left.find(a => (a.u.inf || 0) >= 4);
        if (g0){ addArmy(n, p0, {inf:2}); g0.u.inf -= 2; }
        else { const keep = left.filter(a => (a.u.inf || 0) >= 2).sort((x, y) => count(x) - count(y) || x.id - y.id)[0]; if (!keep) break;   // (no stack holds 2: all stay home until they merge)
          used.add(keep); left = left.filter(a => a !== keep);
          if (!left.length || left.reduce((s0, a) => s0 + power(a)*stackStr(a), 0) < 14) break; } }
      // the force: strongest stacks first, until about twice what the target needs (the rest stay for another target), then helpers from other sides
      // (at most 5 own armies in or heading to the target, those already on their way counted: proposal 4 C 3)
      const need = defPower(best, n)*1.3 + 4, go = [], room = AI_ARMIES - aiStkN(best); let sent = 0; if (room <= 0){ targeted.add(best); continue; }
      for (const a of left.slice().sort((x, y) => power(y) - power(x) || x.id - y.id)){ if (sent >= need*2 || go.length >= room) break; go.push(a); sent += power(a)*stackStr(a); }
      if (sent < need*2.5) for (const v of G.P[best].nbs){ if (v === p0 || S.owner[v] !== n || G.P[v].sea) continue;
        for (const a of byAt.get(v) || []){ if (used.has(a) || sent >= need*2.5 || go.length >= room) continue; go.push(a); sent += power(a)*stackStr(a); } }
      // approaches: the natural last step first, then the target's other own (or weakly held hostile) neighbours
      const direct = new Map(go.map(a => [a, pathFor(a, a.at, best)])); if (!direct.get(go[0]).length){ targeted.add(best); continue; }   // (no route: try another target)
      const nat = (pth, a) => pth.length > 1 ? pth[pth.length - 2] : a.at;
      const sides = [nat(direct.get(go[0]), go[0])]; for (const w of G.P[best].nbs){ if (sides.includes(w) || G.P[w].sea) continue; if (S.owner[w] === n || (S.owner[w] >= 0 && atWar(n, S.owner[w]) && defPower(w, n) < sent*0.15)) sides.push(w); }
      const legs = []; let k = 0;
      for (const a of go){ used.add(a); let pth = direct.get(a); if (!pth.length || !aiGunsStay(a, best)) continue;   // (guns that can shell the target stay behind)
        const own = a.at !== p0 && G.P[best].nbs.includes(a.at);   // a helper next to the target attacks from where it stands
        if (!own && go.length > 1){ const w = sides[k++ % Math.min(3, sides.length)]; if (w !== nat(pth, a)){ const alt = w === a.at ? [] : pathFor(a, a.at, w); if ((alt.length || w === a.at) && alt.length + 1 <= pth.length + 3) pth = alt.concat([best]); } }
        aiStkGo(a, a.at, best); a.path = pth; legs.push([a, etaHours(a, pth)]); }
      if (legs.length){ targeted.add(best); if (S.owner[best] < 0 && S.home[best] !== n) freeLeft--; }
      const slow = Math.max(0, ...legs.map(e => e[1])); for (const [a, h] of legs) if (slow - h >= 3) a.delay = Math.min(36, Math.round(slow - h));
      left = left.filter(a => !used.has(a)); } }
  // the rest spread out: a province holding more than two idle stacks sends the extra ones to nearby own provinces (front line first) that hold fewer.
  // A province with more than 5 own armies in or heading to it (the 5-army rule, proposal 4 C 5) looks 4 steps out instead of 2 and takes provinces
  // holding fewer than 3. A threatened city keeps the stacks it needs (power up to 1.5 x the threat + 10, the strongest first), the others may go
  const stacksAt = AIT && AIT.stk ? AIT.stk : aiStacksAt(n);
  for (const [p0, list] of idleBy){ let rest = list.filter(a => count(a) && !used.has(a) && !planned.has(a) && !a.path.length && a.to === null && ground(a) && !shipsOnly(a) && !capKept(a)); if (rest.length <= 2 || S.battles.includes(p0) || enemiesAt(p0, n)) continue;
    let keepN = 2; if (G.P[p0].city){ const T = aiThreat(p0, n); if (T > 0){ rest.sort((x, y) => landPw(y) - landPw(x) || x.id - y.id); let have = 0; for (const a of stationaryAt(p0)) if (a.owner === n && !rest.includes(a)) have += landPw(a);
        let k = 0; while (k < rest.length && have < 1.5*T + 10){ have += landPw(rest[k]); k++; } keepN = Math.max(2, k); if (rest.length <= keepN) continue; } }
    const many = (stacksAt.get(p0) || 0) > AI_ARMIES, depth = many ? 4 : 2, accept = many ? 3 : 2;
    const front = v => G.P[v].nbs.some(w => !G.P[w].sea && S.owner[w] >= 0 && S.owner[w] !== n && (atWar(n, S.owner[w]) || (AI_STARTS_WARS && !warsOf(n).length))) || (!AI_STARTS_WARS && aiBorderThreat(n, v));
    const seen = new Map([[p0, 0]]), q = [p0], cand = [];
    for (let h = 0; h < q.length; h++){ const u = q[h], du = seen.get(u); if (du >= depth) continue; for (const v of G.P[u].nbs){ if (seen.has(v) || G.P[v].sea || S.owner[v] !== n) continue; seen.set(v, du + 1); q.push(v); if (!S.battles.includes(v)) cand.push(v); } }
    for (const a of rest.slice(keepN)){ let bv = -1e9, dst = -1; for (const v of cand){ const c = stacksAt.get(v) || 0; if (c >= accept) continue; const sc = (front(v) ? 2 : 0) + (G.P[v].city ? 0.5 : 0) - seen.get(v)*0.4 - c; if (sc > bv){ bv = sc; dst = v; } }
      if (dst < 0) break; const pth = pathFor(a, a.at, dst); if (!pth.length) continue; a.path = pth; stacksAt.set(dst, (stacksAt.get(dst) || 0) + 1); stacksAt.set(p0, Math.max(0, (stacksAt.get(p0) || 1) - 1)); } }
  aiGuns(n);   // batteries and fleets: firing spots
}
/* Ranged units (rules/combat.js rangedStep: guns and warships fire at what they can see within their range). The AI fires from range and keeps its guns
   out of the battles: a battery (a force of land guns only) or an idle fleet takes a firing spot in its own province (or sea zone) from which the
   strongest enemy force it can see is within 90% of its range, as far back from that force as the range allows; a stack sent to attack leaves its
   guns behind on such a spot when they can shell the target's defenders from there, and an idle stack on the front turns its guns into such a
   battery when an enemy force they can see is in reach; a battery with nothing in reach moves up to an own front province (one held by its own
   troops first). Batteries are not merged into other stacks, sent on offensives or used as front reinforcements. */
const gunsOnly = a => !a.air && !a.fly && count(a) > 0 && UT.every(t => !a.u[t] || RANGE_HIT[t] === 'land');
// the spot in province p (its point or a cell centre) from which force a can fire at the strongest of the enemy forces `foes` (default: those it can
// see) within 90% of its range, the farthest from that force: {x, y, b}; null when none is in reach from anywhere in p
function aiFireSpot(a, p, foes = null){ const R = rangedOf(a); if (!R.length) return null; const P = G.P[p], spots = [[P.x, P.y], ...P.cells.map(cellCenter)];
  let rad = 0; for (const q of spots) rad = Math.max(rad, kmBetween(q[0], q[1], P.x, P.y));
  const mx = R.reduce((m, e) => Math.max(m, e[2]), 0)*0.9, vis = foes ? null : visibleSet(a.owner), C = [];
  for (const b of foes || S.armies){ if (!rangedFoe(a.owner, b)) continue; const [bx, by] = armyXY(b); if (kmBetween(P.x, P.y, bx, by) > mx + rad) continue;
    const r = R.reduce((m, e) => rangedHits(e[0], b) ? Math.max(m, e[2]*0.9) : m, 0); if (!r || (vis && !armyVisible(b, vis))) continue; C.push([b, bx, by, r]); }
  C.sort((x, y) => power(y[0]) - power(x[0]) || x[0].id - y[0].id);
  for (const [b, bx, by, r] of C){ let best = null, bd = -1; for (const q of spots){ const d = kmBetween(q[0], q[1], bx, by); if (d <= r && d > bd){ bd = d; best = q; } } if (best) return {x:best[0], y:best[1], b}; }
  return null; }
// stand force a on spot sp (a firing spot in its own province or sea zone), fire at will (what its side sees changes with it)
function aiSetSpot(a, sp){ const at = a.sail ? a.sail.to : a.pos; if (!at || Math.abs(at[0] - sp.x) > 1e-6 || Math.abs(at[1] - sp.y) > 1e-6){ if (shipsOnly(a) && G.P[a.at].sea) orderSpot(a, sp.x, sp.y); else a.pos = [sp.x, sp.y]; visCache = null; } a.fire = 'free'; }   // (a fleet sails there: rules/movement.js orderSpot)
// a stack sent to attack province t leaves its land guns behind on a firing spot in its own province when they can shell the defenders of t from
// there: the stack that marches (null when it was all guns and stays, on the spot)
function aiGunsStay(a, t){ if (a.air || a.to !== null || G.P[a.at].sea || S.owner[a.at] !== a.owner || shipsN(a)) return a;
  const g = {}; let gn = 0; for (const k of UT) if (a.u[k] && RANGE_HIT[k] === 'land'){ g[k] = a.u[k]; gn += a.u[k]; } if (!gn) return a;
  const foes = S.armies.filter(b => b.at === t && b.to === null && rangedFoe(a.owner, b)); if (!foes.length) return a;   // nobody to shell: the guns go along
  const sp = aiFireSpot({owner:a.owner, at:a.at, u:g, air:null, fly:null}, a.at, foes); if (!sp) return a;
  if (gn >= count(a)){ aiSetSpot(a, sp); return null; }
  if (groundN(a) - gn < CAP_MIN) return a;   // (the rest must still be able to take the province)
  const plan = {}; for (const k in g) Object.assign(plan, aiTakePlan(a, k, g[k])); const [bat] = splitPlan(a, [plan]); if (bat) aiSetSpot(bat, sp);
  return a; }
// each AI turn: batteries and idle fleets take firing spots; batteries with nothing in reach move up to the front
function aiGuns(n){ if (!warsOf(n).length) return;
  for (const a of S.armies.slice()){ if (a.owner !== n || a.air || a.fly || a.to !== null || a.path.length || !count(a) || S.battles.includes(a.at)) continue;
    const fleet = shipsOnly(a); if (fleet ? a.escort != null || a.raid || a.blk || a.sail || !G.P[a.at].sea || healthFrac(a) < 0.5 : S.owner[a.at] !== n) continue;
    if (!fleet && !gunsOnly(a)){   // a mixed stack on the front: its guns become a battery on a firing spot when an enemy force they can see is in reach
      const g = {}; let gn = 0; for (const k of UT) if (a.u[k] && RANGE_HIT[k] === 'land'){ g[k] = a.u[k]; gn += a.u[k]; }
      if (!gn || groundN(a) - gn < CAP_MIN || !G.P[a.at].nbs.some(w => !G.P[w].sea && S.owner[w] >= 0 && atWar(n, S.owner[w]))) continue;
      const sp = aiFireSpot({owner:n, at:a.at, u:g, air:null, fly:null}, a.at); if (!sp) continue;
      const plan = {}; for (const k in g) Object.assign(plan, aiTakePlan(a, k, g[k])); const [bat] = splitPlan(a, [plan]); if (bat) aiSetSpot(bat, sp); continue; }
    if (!rangeOf(a)) continue;
    const sp = aiFireSpot(a, a.at); if (sp){ aiSetSpot(a, sp); continue; }
    if (fleet) continue;   // (aiFleet takes fleets to an enemy coast)
    const front = v => G.P[v].nbs.some(w => !G.P[w].sea && S.owner[w] >= 0 && atWar(n, S.owner[w]));
    if (front(a.at)) continue;   // already at the front: it waits there for a target
    const seen = new Map([[a.at, 0]]), q = [a.at]; let dst = -1, guarded = false;
    for (let h = 0; h < q.length && !guarded; h++){ const u = q[h], du = seen.get(u); if (du >= 4) continue;
      for (const v of G.P[u].nbs){ if (seen.has(v) || G.P[v].sea || S.owner[v] !== n) continue; seen.set(v, du + 1); q.push(v);
        if (!front(v) || S.battles.includes(v) || !aiStkRoom(v)) continue; const g0 = armiesOf(n).some(b => b.at === v && b.to === null && !b.air && !gunsOnly(b) && groundN(b) >= 3);
        if (dst < 0 || (g0 && !guarded)){ dst = v; guarded = g0; if (g0) break; } } }
    if (dst >= 0){ const pth = pathFor(a, a.at, dst); if (pth.length && pth.length <= 5){ aiStkGo(a, a.at, dst); a.path = pth; } } } }   // (front provinces with 5 own armies in or heading to them are skipped: aiStkRoom)
// (AI_STARTS_WARS false) a border with a nation at peace is no front: the computer stages nothing there and moves no reserves up to it (Canada
// massed on the United States border by day 5 with the old rule). It may defend its borders: an own province next to a foreign force (not an ally's)
// stronger than its own there, 1.2 times and over 20, counts as a front for its spare stacks
function aiBorderThreat(n, v){ const pp = provPowers(); let mine = 0, foe = 0; for (const [o, pw] of pp.get(v) || []) if (o === n) mine += pw;
  for (const w of G.P[v].nbs){ if (G.P[w].sea || S.owner[w] === n) continue; for (const [o, pw] of pp.get(w) || []) if (o >= 0 && o !== n && rel(n, o).st !== 'ally') foe += pw; }
  return foe > 20 && foe > mine*1.2; }
// the healthiest k units of type t of force a, as a split plan (row keys, see splitRows)
function aiTakePlan(a, t, k){ const g = {}; for (const r of splitRows(a).filter(r0 => r0.t === t).sort((x, y) => y.hf - x.hf)){ if (k <= 0) break; const v = Math.min(r.n, k); g[r.k] = v; k -= v; } return g; }
// a force over a limit split into equal forces within its limits (the new ones are returned; the force itself keeps one share), counted where it
// stands or for `wet` (troops on the water count to sea, addendum section 5): rules/movement.js limitSplit, which also copies the orders
function aiSplitToLimit(a, wet = onWater(a)){ if (a.air || a.fly) return []; return limitSplit(a, wet); }
