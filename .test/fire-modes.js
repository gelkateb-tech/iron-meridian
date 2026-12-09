// Fire modes (War Cabinet; rules/combat.js, docs/SHOP-SUBSCRIPTION-PROPOSAL.md 4b), in plain Node:   node .test/fire-modes.js   (exit 1 on a failure)
// Default fires only at nations at war and only while standing; Aggressive also fires on the move but NEVER starts a war; Shoot on Sight fires at a
// nation at peace and so declares war (and tells the seat; the page's one-time warning is checked in .test/lobby-screens.js), never at a treaty
// partner; Hold Fire never fires and stays free while HOLD_FIRE_FREE; Return Fire fires only back; Offensive stops a march while a foe is in range;
// the paid modes need the War Cabinet, computer nations never use them, and turning the War Cabinet off puts forces back to Default; an old save
// (made by the rules of 229dc42 on dev-1209, before fire modes) loads and plays exactly as with those rules (plus anti-air job 2's rules change).
'use strict';
const fs = require('fs'), path = require('path'), { execSync } = require('child_process'), ROOT = path.resolve(process.env.IM_ROOT || path.join(__dirname, '..'));
globalThis.window = globalThis; require(path.join(ROOT, 'world.js')); require(path.join(ROOT, 'nations.js')); require(path.join(ROOT, 'lines.js'));
const files = html => [...html.matchAll(/<script\s[^>]*\bsrc\s*=\s*"(rules\/[^"]+\.js)"/g)].map(m => m[1]);
const TAIL = '\nreturn {IM, get S(){ return S; }, get G(){ return G; }, addArmy, armyXY, kmBetween, atWar, rel, setRel, declareWar, rangedStep, rangedTargets, rangeOf, effHP, count, desk, isMember, setMember, fmOf, fmWhy, setFireMode, sosFoe, offHalt, HOLD_FIRE_FREE, FIRE_MODES};';
const SRC = "'use strict';\n" + files(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')).map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n') + TAIL;
const load = () => new Function(SRC)();
let bad = 0, n = 0; const ok = (c, msg, info) => { n++; console.log((c ? 'PASS  ' : 'FAIL  ') + msg + (!c && info !== undefined ? '  ' + JSON.stringify(info).slice(0, 900) : '')); if (!c) bad++; };

// a fresh game (seat 0 a person) with one rocket artillery force (150 km) of the seat and a force of a neighbour at peace in its range
function fresh(member = false){ const R = load(), api = R.IM.api; api.useScenario('world64'); api.newGame(12345, 0, [0]); const S = R.S, G = R.G;
  let best = null;
  for (const P of G.P){ if (P.sea || S.owner[P.id] !== 0) continue;
    for (const q of P.nb.keys()){ const Q = G.P[q], o = S.owner[q]; if (!Q || Q.sea || o == null || o < 0 || o === 0 || !S.nations[o].alive) continue;
      const km = R.kmBetween(P.x, P.y, Q.x, Q.y); if (!best || km < best.km) best = {p:P.id, q, o, km}; } }
  S.battles.length = 0; (S.reveal || (S.reveal = {}))[best.q] = 1e9;   // (its province in sight)
  const A = R.addArmy(0, best.p, {mlrs:6}), B = R.addArmy(best.o, best.q, {inf:4});
  if (member) api.setMember(0, true);
  return {R, api, S, G, A, B, o:best.o, p:best.p, q:best.q}; }
const hp = (R, b) => R.effHP(b);
const fire = (R, k = 3) => { for (let i = 0; i < k; i++) R.rangedStep(true); };

// ---- setup sanity: B is in A's range and seen (with Shoot on Sight's target rule)
{ const T = fresh(true); ok(T.R.rangedTargets(T.A, undefined, undefined, undefined, T.R.sosFoe).some(e => e.b === T.B), 'setup: the neighbour\'s force is in the guns\' range and seen', {o:T.o}); ok(!T.R.atWar(0, T.o), 'setup: at peace with that neighbour'); }

// ---- 1. Default: never fires at a nation at peace; fires at war
{ const T = fresh(), h0 = hp(T.R, T.B); ok(T.R.fmOf(T.A) === 'def' && T.A.fm === undefined, 'a new force is Default (no a.fm field)');
  fire(T.R); ok(!T.R.atWar(0, T.o) && hp(T.R, T.B) === h0, 'Default at peace: no shot, no war');
  T.R.setRel(0, T.o, 'war'); fire(T.R); ok(hp(T.R, T.B) < h0, 'Default at war: it fires'); }

// ---- 2. the paid modes need the War Cabinet
{ const T = fresh(); for (const k of ['agg', 'off', 'ret', 'sos']) ok(T.R.setFireMode(T.A, k) === false && T.A.fm === undefined, `without the War Cabinet ${k} is refused and nothing changes`);
  ok(T.R.fmWhy(0, 'agg') === 'War Cabinet', 'the reason is "War Cabinet"');
  ok(T.R.HOLD_FIRE_FREE === true && T.R.setFireMode(T.A, 'hold') === true && T.A.fire === 'hold', 'Hold Fire is free (the owner decided; HOLD_FIRE_FREE true)');
  ok(T.R.setFireMode(T.A, 'def') === true && T.A.fire === 'free' && T.A.fm === undefined, 'back to Default'); }

// ---- 3. Aggressive never starts a war; fires at war, also on the move
{ const T = fresh(true), h0 = hp(T.R, T.B); ok(T.R.setFireMode(T.A, 'agg') && T.A.fm === 'agg' && T.R.fmOf(T.A) === 'agg', 'War Cabinet: Aggressive set');
  fire(T.R, 6); ok(!T.R.atWar(0, T.o) && hp(T.R, T.B) === h0, 'Aggressive at peace: no shot and NO war declared');
  ok(!T.S.decl.some(d => d.by === 0), 'and no declaration pending');
  T.A.to = T.p; T.A.t = 0.3; T.R.setRel(0, T.o, 'war'); fire(T.R); ok(hp(T.R, T.B) < h0, 'Aggressive at war fires while on the move'); }
{ const T = fresh(true), h0 = hp(T.R, T.B); T.R.setRel(0, T.o, 'war'); T.A.to = T.p; T.A.t = 0.3; fire(T.R); ok(hp(T.R, T.B) === h0, 'Default on the move does not fire (as today)'); }

// ---- 4. Shoot on Sight declares war on a nation at peace, and tells the seat
{ const T = fresh(true), h0 = hp(T.R, T.B), L0 = (T.R.desk(0).log || []).length; ok(T.R.setFireMode(T.A, 'sos') && T.R.fmOf(T.A) === 'sos', 'War Cabinet: Shoot on Sight set');
  fire(T.R, 1); ok(T.R.atWar(0, T.o), 'Shoot on Sight at peace: war is declared');
  ok(hp(T.R, T.B) < h0, 'and it fires');
  ok((T.R.desk(0).log || []).slice(L0).some(e => /Shoot on Sight/.test(e.text) && /at war/.test(e.text)), 'the seat is told why the war started', (T.R.desk(0).log || []).slice(L0).map(e => e.text)); }
for (const st of ['nap', 'ally', 'pass', 'truce']){ const T = fresh(true), h0 = hp(T.R, T.B); T.R.setRel(0, T.o, st, st === 'truce' ? 5 : null); T.R.setFireMode(T.A, 'sos'); fire(T.R);
  ok(!T.R.atWar(0, T.o) && hp(T.R, T.B) === h0, `Shoot on Sight never fires on a ${st} partner`); }

{ const T = fresh(true), h0 = hp(T.R, T.B), X = T.S.nations.find(N => N.alive && N.id !== 0 && N.id !== T.o).id;   // a coalition partner at peace (0 ally X, X ally o)
  T.R.setRel(0, X, 'ally'); T.R.setRel(X, T.o, 'ally'); T.R.setFireMode(T.A, 'sos'); fire(T.R);
  ok(T.R.rel(0, T.o).st === 'peace' && !T.R.atWar(0, T.o) && hp(T.R, T.B) === h0, 'Shoot on Sight never fires on a coalition partner (at peace, same coalition)'); }
// ---- 5. Hold Fire never fires (also at war)
{ const T = fresh(), h0 = hp(T.R, T.B); T.R.setRel(0, T.o, 'war'); T.R.setFireMode(T.A, 'hold'); fire(T.R); ok(hp(T.R, T.B) === h0 && T.R.fmOf(T.A) === 'hold', 'Hold Fire at war: no shot'); }

// ---- 6. Return Fire: only back at a force that fired on it
{ const T = fresh(true), h0 = hp(T.R, T.B); T.R.setRel(0, T.o, 'war'); T.R.setFireMode(T.A, 'ret'); fire(T.R); ok(hp(T.R, T.B) === h0, 'Return Fire: no shot while nobody fired on it');
  T.A.rf = {[T.B.id]:T.S.hour}; fire(T.R, 1); ok(hp(T.R, T.B) < h0, 'Return Fire fires back at the force that fired on it'); }

// ---- 7. Offensive: a march halts while a foe at war is in range
{ const T = fresh(true); T.R.setRel(0, T.o, 'war'); ok(!T.R.offHalt(T.A), 'Default: no halt'); T.R.setFireMode(T.A, 'off'); ok(T.R.offHalt(T.A), 'Offensive: halts while a foe at war is in range');
  T.R.setRel(0, T.o, 'peace'); ok(!T.R.offHalt(T.A), 'Offensive at peace: no halt'); }

// ---- 8. computer nations never use the paid modes
{ const T = fresh(true), C = T.R.addArmy(T.o, T.q, {mlrs:6}), h0 = hp(T.R, T.A);
  ok(T.R.setFireMode(C, 'sos') === false && T.R.setFireMode(C, 'agg') === false && C.fm === undefined, 'a computer force: every paid mode is refused');
  C.fm = 'sos'; ok(T.R.fmOf(C) === 'def', 'a paid mode written on a computer force acts as Default'); fire(T.R); ok(!T.R.atWar(T.o, 0) && hp(T.R, T.A) === h0, 'and it starts no war'); }

// ---- 9. the War Cabinet ends: paid modes go back to Default
{ const T = fresh(true); T.R.setFireMode(T.A, 'sos'); T.api.setMember(0, false); ok(T.A.fm === undefined && T.R.fmOf(T.A) === 'def', 'War Cabinet off: the force is Default again');
  const T2 = fresh(true); T2.R.setFireMode(T2.A, 'agg'); T2.R.S.nations[0].member = false; ok(T2.R.fmOf(T2.A) === 'def', 'a mode left on a force without the War Cabinet acts as Default'); }

// ---- 10. saved with the game
{ const T = fresh(true); T.R.setFireMode(T.A, 'agg'); const R2 = load(); R2.IM.api.restore(JSON.parse(T.api.saveJSON())); const A2 = R2.S.armies.find(a => a.id === T.A.id);
  ok(A2 && A2.fm === 'agg' && R2.fmOf(A2) === 'agg', 'the fire mode survives a save and load'); }

// ---- 11. an old save (the rules of 229dc42, before fire modes) plays exactly as with those rules
// (the reference was 2c0cb7a on the lobby branch; on dev-1209 it is the merge's first parent, 229dc42, which has master's later rules changes)
// Anti-air job 2 (merged after fire modes) changes how every game plays (the Interceptor gone, the Mobile Anti-Air Gun, old saves converted), so the
// save is made by 229dc42's rules and the fair comparison plays it with 229dc42's rules plus that change (aa-job2's rules diff against master,
// git diff b133cce b164e41 -- rules/), applied to a copy outside the checkout.
{ const OLD = execSync('git -C "' + ROOT + '" show 229dc42:index.html', {maxBuffer:1 << 28}).toString();
  const OSRC = "'use strict';\n" + files(OLD).map(f => execSync(`git -C "${ROOT}" show 229dc42:${f}`, {maxBuffer:1 << 26}).toString()).join('\n') + '\nreturn {IM, get S(){ return S; }};';
  const REF = fs.mkdtempSync(path.join(require('os').tmpdir(), 'fm-ref-'));
  execSync(`git -C "${ROOT}" archive 229dc42 rules | tar -x -C "${REF}" && git -C "${ROOT}" diff b133cce b164e41 -- rules/ > "${REF}/aa2.diff" && cd "${REF}" && git apply aa2.diff`);
  const ASRC = "'use strict';\n" + files(OLD).map(f => fs.readFileSync(path.join(REF, f), 'utf8')).join('\n') + '\nreturn {IM, get S(){ return S; }};';
  fs.rmSync(REF, {recursive:true, force:true});
  const O = new Function(OSRC)(), oa = O.IM.api; oa.useScenario('world64'); oa.newGame(777, 0, [0]);
  for (let i = 0; i < 36; i++) oa.tick();
  const gun = O.S.armies.find(a => a.owner === 0 && (a.u.art || a.u.mlrs)); if (gun) gun.fire = 'hold';   // (an old Hold fire order in the save)
  const save = oa.saveJSON(); const N = load(); N.IM.api.restore(JSON.parse(save));
  ok(N.S.armies.every(a => a.fm === undefined) && N.S.armies.every(a => ['def', 'hold'].includes(N.fmOf(a))), 'the old save loads: every force Default or Hold, no new field');
  const O2 = new Function(ASRC)(); O2.IM.api.restore(JSON.parse(save));   // (the same save loaded by the old rules with anti-air job 2: the fair comparison)
  for (let i = 0; i < 72; i++){ O2.IM.api.tick(); N.IM.api.tick(); }
  const so = O2.IM.api.saveJSON(), sn = N.IM.api.saveJSON(); ok(so === sn, 'three game days later the game is the same as with the old rules', so === sn ? null : {old:so.length, new:sn.length, at:[...so].findIndex((c, i) => c !== sn[i]), o:so.slice([...so].findIndex((c, i) => c !== sn[i]) - 150, [...so].findIndex((c, i) => c !== sn[i]) + 150), n:sn.slice([...so].findIndex((c, i) => c !== sn[i]) - 150, [...so].findIndex((c, i) => c !== sn[i]) + 150)}); }

console.log(`${n - bad} of ${n} checks passed`); process.exit(bad ? 1 : 0);
