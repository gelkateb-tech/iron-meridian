/* Iron Meridian: the player's XP (docs/XP-RANKS-PROPOSAL.md, approved by the owner "as it is", 2026-12-04).
   No DOM, no storage and no game state of its own in the save's sense: the rules tell what happened (IM.emit 'kill', 'battleEnd', 'built',
   'linkBuilt', 'annexed', 'fxMissile', 'hour'), this file turns it into XP for the nations it tracks, and the page keeps the result (its
   game record goes into the save file as "xpg", the profile into the lobby's data layer). The rules never read anything here, so the game,
   its dice and the golden fingerprint are the same with or without it. Computer nations get no XP (the page tracks only its seat;
   tools/headless.js --xp tracks every nation, for the measurement only).
   The formula (all numbers from the proposal, parts b to d):
     value = money ($M) + 3 x (oil + materials + iron + electronics, in thousands) + 6 x rare materials (thousands); manpower left out
     unit XP = value / 20 x tier x level factor, rounded, at least 1 (tier: +0.1 a base level above I, +0.2 elite; level factor +0.15 a level)
     building XP = value / 30 of the level built (base price), once per level per province per game; roads, railways, Annex City the same
     a missile shot down: half its value / 20; rebels half XP; shared battles split by each side's share of the fire (fractions kept)
   Use: const X = makeXP(name => <the rules' binding of that name>, IM); X.track(n, record, profile, hooks); X.untrack(n) ...
   Works in the page (rules as global scripts) and in Node (tools/headless.js --xp, .test/xp-unit.js). */
(function(root){
'use strict';
// ---- the owner's switches (one constant each)
const XP_BUILDINGS = true;   // building XP (levels, roads, railways, Annex City). The owner: "I may drop building XP": false turns all of it off
const WIN_COALITION = 100;   // the owner: "+100 XP for each member of a winning coalition"
const WIN_SOLO = 300;        // a solo win (proposed: CHANGES.md): three coalition shares, as a solo winner does the work of about three members
// ---- the proposal's numbers
const DIV_UNIT = 20, DIV_BLD = 30, LV_STEP = 0.15, TIER_STEP = 0.1, ELITE = 0.2, REBEL = 0.5, MSL_DOWN = 0.5, UL_MAX = 8, LINES_MAX = 80;
const HOW = {ranged:'shelling', strike:'air strikes', air:'dogfights', ad:'air defence', missile:'missiles', zone:'gas and radiation', convoy:'convoy escort'};
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];

function makeXP(R, IM){
  let C = null;
  const g = n => R(n);
  // the tables, worked out once from the rules' own prices
  function tables(){ if (C) return C;
    const UNITS = g('UNITS'), BUILD = g('BUILD'), RK = g('RES_K'), R_LINES = g('R_LINES'), RNODES = g('RNODES'), buildCost = g('buildCost');
    const k = v => (v || 0)/RK, value = c => (c.cost ?? c.cash ?? 0) + 3*(k(c.oil) + k(c.metal) + k(c.iron) + k(c.elec)) + 6*k(c.rare);
    const ELITES = new Set(R_LINES.filter(L => L.elite).map(L => L.u));
    const unitBL = t => { const U = UNITS[t]; return Math.max(1, ...(U.reqs || [U.req, U.req2]).filter(Boolean).map(r => r.l || 1)); };
    const base = {}; for (const t in UNITS){ const U = UNITS[t]; base[t] = value(U)/(U.pack || 1)/DIV_UNIT*(1 + TIER_STEP*(unitBL(t) - 1) + (ELITES.has(t) ? ELITE : 0)); }
    const bld = {}; for (const b in BUILD) bld[b] = [0, ...[...Array(BUILD[b].max)].map((_, i) => { const c = buildCost(-1, b, i + 1, null); return Math.max(1, Math.round((c.cash + 3*(k(c.metal) + k(c.iron) + k(c.elec)))/DIV_BLD)); })];
    const LC = g('LINK_COST'), link = {}; for (const key of ['road', 'rail']) link[key] = LC[key].map(c => c ? Math.max(1, Math.round(value(c)/DIV_BLD)) : 0);
    const MS = g('MISSILES'), msl = {}; for (const m in MS) msl[m] = Math.max(1, Math.round(value(MS[m])/DIV_UNIT*MSL_DOWN));
    const steps = {}; for (const m of RNODES) if (m.u && m.kind !== 'unlock') (steps[m.u] || (steps[m.u] = [])).push(m);
    C = {UNITS, BUILD, base, bld, link, msl, steps, value}; return C; }
  const unitXP = (t, L) => { const B = tables().base[t]; return B == null ? 0 : Math.max(1, Math.round(B*(1 + LV_STEP*(Math.min(UL_MAX, Math.max(1, L)) - 1)))); };
  // the enemy nation's level of a unit type when it falls (1 + research steps done, at most 8, as on the unit card); nobody's units: level 1
  const LVC = new Map(); let lvcH = -1, lvcS = null;
  function unitLevel(n, t){ if (n < 0) return 1; const S = g('S'); if (S.hour !== lvcH || S !== lvcS){ LVC.clear(); lvcH = S.hour; lvcS = S; }
    const key = n + ':' + t; tables(); let v = LVC.get(key); if (v != null) return v;
    const rLevel = g('rLevel'); v = Math.min(UL_MAX, 1 + (C.steps[t] || []).reduce((s, m) => s + Math.min(m.lv.length, rLevel(n, m.id)), 0)); LVC.set(key, v); return v; }
  const bldXP = (b, l) => (tables().bld[b] || [])[l] || 0;
  const linkXP = (key, lv) => (tables().link[key] || [])[lv] || 0;
  const annexXP = p => { const c = g('annexCost')(p); return Math.max(1, Math.round(c.cash/DIV_BLD)); };
  const mslXP = m => tables().msl[m] || 0;
  // read-only relations (the rules' atWar() and rel() create a missing record: never called from here)
  const atWarRO = (a, b) => { if (a === b) return false; if (a < 0 || b < 0) return true; const S = g('S'), r = S.rel[a < b ? a + ',' + b : b + ',' + a]; return !!r && r.st === 'war'; };
  const placeNm = p => { const P = g('G').P[p]; return P ? P.cityName || P.name : '?'; };
  const RI = () => root.RankInsignia;

  // ---- tracking: one record per tracked nation (the page: its seat; the measurement: every nation)
  const T = new Map();   // n -> {rec, prof, hooks}
  // a game's XP record (saved with the game as "xpg"): xp shown (whole), raw (with fractions), mil / eco / win parts, the XP lines, what was
  // already built (once per level per province), the profile's XP when the game began (p0, for the end screen's rank bar)
  const newRecord = (id, n, p0) => ({v:1, id, n, xp:0, raw:0, mil:0, eco:0, win:0, winKind:null, p0, lines:[], built:{}, bt:{}, out:{}, dev:false});
  function okRecord(r){ if (!r || typeof r !== 'object' || r.v !== 1) return null;
    for (const k of ['xp', 'raw', 'mil', 'eco', 'win', 'p0']) r[k] = +r[k] || 0; for (const k of ['lines']) if (!Array.isArray(r[k])) r[k] = []; for (const k of ['built', 'bt', 'out']) if (!r[k] || typeof r[k] !== 'object') r[k] = {}; return r; }
  // a profile kept across games (the lobby's data layer stores it): total XP, its military / economic / win parts, wins, and per game the most
  // XP that game ever gave (best), so a save loaded again pays nothing twice
  const newProfile = () => ({v:1, xp:0, mil:0, eco:0, win:0, wins:{solo:0, coalition:0}, games:{}});
  function okProfile(P){ if (!P || typeof P !== 'object') return newProfile(); const Q = Object.assign(newProfile(), P);
    for (const k of ['xp', 'mil', 'eco', 'win']) Q[k] = Math.max(0, Math.floor(+Q[k] || 0)); Q.wins = Object.assign({solo:0, coalition:0}, Q.wins || {}); if (!Q.games || typeof Q.games !== 'object') Q.games = {}; return Q; }
  function track(n, rec, prof, hooks = {}){ const P = prof && prof.v === 1 && prof.games && prof.wins ? prof : okProfile(prof); const r = okRecord(rec) || newRecord(hooks.id || null, n, P.xp); r.n = n;
    T.set(n, {rec:r, prof:P, hooks}); return T.get(n); }
  const untrack = n => T.delete(n);
  const levelOf = xp => RI() ? RI().levelOf(xp) : 1, rankOfLevel = L => RI() ? RI().rankOfLevel(L) : {i:0, name:'Recruit'};
  function line(t, o){ const S = g('S'), e = Object.assign({h:S.hour, kind:'xp'}, o); t.rec.lines.unshift(e); if (t.rec.lines.length > LINES_MAX) t.rec.lines.length = LINES_MAX; if (t.hooks.line) t.hooks.line(e); return e; }
  // XP gained (amount may hold fractions): the game's figures, then the profile (only past the most this game ever gave), then levels and rank
  function gain(n, amount, part){ const t = T.get(n); if (!t || !(amount > 0) || t.rec.dev) return 0; const r = t.rec, P = t.prof;
    r.raw += amount; r[part] = (r[part] || 0) + amount; const whole = Math.floor(r.raw + 1e-9); if (whole <= r.xp) return 0;
    const before = r.xp; r.xp = whole; const G0 = r.id ? (P.games[r.id] || (P.games[r.id] = {best:0})) : {best:0};
    const credit = Math.max(0, r.xp - Math.max(before, G0.best)); G0.best = Math.max(G0.best, r.xp);
    if (credit > 0){ const L0 = levelOf(P.xp); P.xp += credit; P[part] = (P[part] || 0) + credit; const L1 = levelOf(P.xp);
      if (L1 > L0){ const R0 = rankOfLevel(L0), R1 = rankOfLevel(L1);
        line(t, {text:L1 - L0 > 1 ? `Levels ${L0 + 1}-${L1} reached` : `Level ${L1} reached`, kind:'xp', lv:L1});
        if (R1.i > R0.i) line(t, {text:`Promoted to ${R1.name}`, kind:'promo', rank:R1.i}); }
      if (t.hooks.change) t.hooks.change(credit); }
    return whole - before; }
  const fmtList = (m, cnt) => { const ks = Object.keys(m).sort((a, b) => m[b] - m[a]), N = tables().UNITS, nm = k => N[k] ? N[k].name : k;
    const s = ks.slice(0, 4).map(k => nm(k) + (cnt[k] > 1.5 ? ' ×' + Math.round(cnt[k]) : '')).join(', '); return ks.length > 4 ? `${s} and ${ks.length - 4} more type${ks.length - 4 > 1 ? 's' : ''}` : s; };
  // a group of kills written as one line: one per battle (at its end), one per province, kind of fire and game hour outside battles
  function flushOut(t){ const O = t.rec.out; for (const k in O){ const o = O[k], x = Object.values(o.xp).reduce((a, b) => a + b, 0); delete O[k];
      if (x >= 0.5) line(t, {text:`+${Math.round(x)} XP for defeating enemy ${fmtList(o.xp, o.n)} ${o.sea ? 'in' : 'near'} ${o.nm} (${HOW[o.how] || o.how})`, p:o.p, xp:Math.round(x)}); } }
  function onKill(by, a, ty, n, how){ if (!T.size || !(n > 0)) return; const victim = a.owner;
    for (const [me, t] of T){ const sh = by === me ? 1 : by instanceof Map ? by.get(me) || 0 : 0; if (!(sh > 0) || victim === me || !atWarRO(me, victim)) continue;
      const x = unitXP(ty, a.rebel ? 1 : unitLevel(victim, ty))*n*sh*(a.rebel ? REBEL : 1); if (!(x > 0)) continue;
      gain(me, x, 'mil'); const p = a.at;
      if (how === 'battle'){ const B = t.rec.bt[p] || (t.rec.bt[p] = {xp:{}, n:{}}); B.xp[ty] = (B.xp[ty] || 0) + x; B.n[ty] = (B.n[ty] || 0) + n*sh; }
      else { const k = p + ':' + how, P0 = g('G').P[p], O = t.rec.out[k] || (t.rec.out[k] = {p, how, nm:placeNm(p), sea:!!(P0 && P0.sea), xp:{}, n:{}}); O.xp[ty] = (O.xp[ty] || 0) + x; O.n[ty] = (O.n[ty] || 0) + n*sh; } } }
  function onBattleEnd(me, p, rep){ const t = T.get(me); if (!t) return; const B = t.rec.bt[p]; if (!B) return; delete t.rec.bt[p];
    const x = Object.values(B.xp).reduce((a, b) => a + b, 0); if (x < 0.5) return;
    line(t, {text:`+${Math.round(x)} XP for defeating enemy ${fmtList(B.xp, B.n)} in ${placeNm(p)}`, p, after:rep, xp:Math.round(x)}); }
  function onBuilt(n, p, b, l){ const t = T.get(n); if (!t || !XP_BUILDINGS) return; const key = p + ':' + b + ':' + l; if (t.rec.built[key]) return; t.rec.built[key] = 1;
    const x = bldXP(b, l); if (!x) return; gain(n, x, 'eco'); const B = tables().BUILD[b];
    line(t, {text:`+${x} XP for building ${B.name}${B.max > 1 ? ' ' + ROMAN[l] : ''} in ${placeNm(p)}`, p, xp:x}); }
  function onLink(n, a, b, key, lv){ const t = T.get(n); if (!t || !XP_BUILDINGS) return; const id = 'L' + Math.min(a, b) + '-' + Math.max(a, b) + ':' + key + lv; if (t.rec.built[id]) return; t.rec.built[id] = 1;
    const x = linkXP(key, lv); if (!x) return; gain(n, x, 'eco'); const nm = (key === 'rail' ? g('RAIL_NAME') : g('LINK_NAME'))[lv];
    line(t, {text:`+${x} XP for building ${/^[AEIOU]/.test(nm) ? 'an' : 'a'} ${nm}: ${placeNm(a)} – ${placeNm(b)}`, p:a, xp:x}); }
  function onAnnex(p, n){ const t = T.get(n); if (!t || !XP_BUILDINGS) return; const id = 'A' + p; if (t.rec.built[id]) return; t.rec.built[id] = 1;
    const x = annexXP(p); gain(n, x, 'eco'); line(t, {text:`+${x} XP for annexing ${placeNm(p)}`, p, xp:x}); }
  function onMissile(E){ if (!E || E.hit !== false || E.by == null || !E.m) return; const b = g('armyById')(E.by); if (!b) return; const t = T.get(b.owner); if (!t || !atWarRO(b.owner, E.m.owner)) return;
    const x = mslXP(E.m.k); if (!x) return; gain(b.owner, x, 'mil'); const M = g('MISSILES')[E.m.k];
    line(t, {text:`+${x} XP for shooting down an enemy ${M ? M.name : 'missile'} over ${placeNm(E.m.to)}`, p:E.m.to, xp:x}); }
  function onHour(){ for (const t of T.values()) flushOut(t); }
  // the win bonus, once a game (the page calls it when the game is decided: solo or coalition)
  function win(n, kind){ const t = T.get(n); if (!t || t.rec.winKind) return 0; t.rec.winKind = kind; const x = kind === 'coalition' ? WIN_COALITION : WIN_SOLO;
    flushOut(t); for (const p in t.rec.bt) onBattleEnd(n, +p, null);
    gain(n, x, 'win'); const P = t.prof, G0 = t.rec.id ? P.games[t.rec.id] : null; if (!G0 || !G0.won){ P.wins[kind] = (P.wins[kind] || 0) + 1; if (G0) G0.won = kind; }
    line(t, {text:`+${x} XP for ${kind === 'coalition' ? 'your coalition\'s victory' : 'winning alone'}`, kind:'xp', xp:x}); return x; }
  function end(n){ const t = T.get(n); if (!t) return; flushOut(t); for (const p in t.rec.bt) onBattleEnd(n, +p, null); }
  if (IM){ IM.on('kill', onKill); IM.on('battleEnd', onBattleEnd); IM.on('built', onBuilt); IM.on('linkBuilt', onLink); IM.on('annexed', onAnnex); IM.on('fxMissile', onMissile); IM.on('hour', onHour); }
  return {XP_BUILDINGS, WIN_COALITION, WIN_SOLO, tables, unitXP, unitLevel, bldXP, linkXP, annexXP, mslXP, track, untrack, get:n => T.get(n), tracked:() => [...T.keys()],
    newRecord, okRecord, newProfile, okProfile, gain, win, end, flush:onHour, levelOf, rankOfLevel};
}
root.makeXP = makeXP; root.XP_CONST = {XP_BUILDINGS, WIN_COALITION, WIN_SOLO, DIV_UNIT, DIV_BLD};
if (typeof module !== 'undefined' && module.exports) module.exports = {makeXP, XP_BUILDINGS, WIN_COALITION, WIN_SOLO};
})(typeof window !== 'undefined' ? window : globalThis);
