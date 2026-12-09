// XP and ranks in Node, no page: node .test/xp-unit.js   (prints PASS/FAIL lines; exit 1 on a failure)
//   the XP table (xp.js) matches the approved formula worked out here from the rules' own prices, for every unit at every level and every
//   building level; the rank table (30 ranks, the last step 13,000 XP a level); a worked example: kills in a battle and outside it, a building
//   level (once only), the solo and coalition win bonus, the promotion lines; computer nations (not tracked) get nothing; rebels give half;
//   a save loaded again pays nothing twice; building XP has one switch; old lobby profiles and records with no XP fields give 0 XP, rank 1.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
globalThis.window = globalThis;
for (const f of ['world.js', 'nations.js', 'lines.js', 'rank-insignia.js']) require(path.join(ROOT, f));
const { makeXP, XP_BUILDINGS, WIN_COALITION, WIN_SOLO } = require(path.join(ROOT, 'xp.js'));
const LOBBY = require(path.join(ROOT, 'lobby-data.js')).LOBBY;
const log = []; let bad = 0; const ok = (k, v, info) => { if (!v) bad++; log.push(`${v ? 'PASS' : 'FAIL'}  ${k}${v ? '' : '  ' + JSON.stringify(info ?? null)}`); };

const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const FILES = [...html.matchAll(/<script\s[^>]*\bsrc\s*=\s*"(rules\/[^"]+\.js)"/g)].map(m => m[1]);
const R = new Function("'use strict';\n" + FILES.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n') + '\nreturn {IM, get:n => eval(n)};')();
const IM = R.IM, api = IM.api; api.useScenario && api.useScenario('world64'); api.newGame(12345, 0, []);
const S = () => R.get('S'), X = makeXP(n => R.get(n), IM);

// ---- 1. the table, against the formula worked out independently (docs/XP-RANKS-PROPOSAL.md b and c)
const UNITS = R.get('UNITS'), BUILD = R.get('BUILD'), RK = R.get('RES_K'), buildCost = R.get('buildCost'), RL = R.get('R_LINES');
const value = c => (c.cost ?? c.cash ?? 0) + 3*((c.oil || 0) + (c.metal || 0) + (c.iron || 0) + (c.elec || 0))/RK + 6*(c.rare || 0)/RK;
const ELITE = new Set(RL.filter(L => L.elite).map(L => L.u));
const need = t => { const U = UNITS[t]; return Math.max(1, ...(U.reqs || [U.req, U.req2]).filter(Boolean).map(r => r.l || 1)); };
let uBad = [], uN = 0;
for (const t in UNITS){ const U = UNITS[t]; if (U.cost == null) continue; const per = value(U)/(U.pack || 1), tier = 1 + 0.1*(need(t) - 1) + (ELITE.has(t) ? 0.2 : 0);
  for (let L = 1; L <= 8; L++){ const want = Math.max(1, Math.round(per/20*tier*(1 + 0.15*(L - 1)))), got = X.unitXP(t, L); uN++; if (got !== want) uBad.push([t, L, got, want]); } }
ok(`unit XP: all ${uN} unit-and-level pairs match the formula`, uN > 100 && !uBad.length, uBad.slice(0, 6));
ok('unit XP: the proposal\'s own examples (Infantry level 1 = 1, Stealth Bomber level 8 = 114)', X.unitXP('inf', 1) === 1 && X.unitXP('stealth', 8) === 114, [X.unitXP('inf', 1), X.unitXP('stealth', 8)]);
let bBad = [], bN = 0;
for (const b in BUILD) for (let l = 1; l <= (BUILD[b].max || 1); l++){ let c; try { c = buildCost(-1, b, l, -1); } catch (e) { c = null; } if (!c) continue; const want = Math.max(1, Math.round(value(c)/30)), got = X.bldXP(b, l); bN++; if (got !== want) bBad.push([b, l, got, want]); }
ok(`building XP: all ${bN} building levels match value / 30`, bN > 20 && !bBad.length, bBad.slice(0, 6));
ok('building XP: Army Base I = 1, Army Base II = 5', X.bldXP('fac', 1) === 1 && X.bldXP('fac', 2) === 5, [X.bldXP('fac', 1), X.bldXP('fac', 2)]);

// ---- 2. the rank table
const RI = globalThis.RankInsignia;
ok('30 ranks, Recruit first, the levels in order', RI.RANKS.length === 30 && RI.RANKS[0].name === 'Recruit' && RI.RANKS.every((r, i) => !i || r.lo === RI.RANKS[i - 1].hi + 1), RI.RANKS.length);
ok('level 2 at 50 XP, Private at level 2', RI.levelXP(2) === 50 && RI.rankOfLevel(2).name === 'Private' && RI.levelOf(49) === 1 && RI.levelOf(50) === 2);
ok('the last step is 13,000 XP a level', RI.LAST_STEP === 13000 && RI.levelXP(RI.MAX_LEVEL) - RI.levelXP(RI.MAX_LEVEL - 1) === 13000, [RI.LAST_STEP, RI.levelXP(RI.MAX_LEVEL) - RI.levelXP(RI.MAX_LEVEL - 1)]);
ok('every level needs more XP than the one before', RI.LV.slice(2).every((v, i, a) => !i || v > a[i - 1]) && RI.LV.length - 1 === RI.MAX_LEVEL, RI.LV.length);

// ---- 3. a worked example: nation 0 is the player (tracked), nation 1 a computer nation (never tracked), at war
const s = S(), me = 0, foe = s.nations.find(n => n.id !== me && n.alive).id, other = s.nations.find(n => n.id !== me && n.id !== foe && n.alive).id;
s.rel[Math.min(me, foe) + ',' + Math.max(me, foe)] = Object.assign(s.rel[Math.min(me, foe) + ',' + Math.max(me, foe)] || {}, {st:'war'});
const lines = [], P = X.newProfile(); X.track(me, null, P, {id:'G1', line:e => lines.push(e)}); const t = X.get(me);
const A = (owner, at) => ({owner, at, u:{}, id:'t' + owner + at});
const p0 = s.owner.indexOf(foe), pm = s.owner.indexOf(me);
const lv = X.unitLevel(foe, 'inf'), inf = X.unitXP('inf', lv), tank = X.unitXP('tank', X.unitLevel(foe, 'tank'));
IM.emit('kill', me, A(foe, p0), 'inf', 10, 'battle'); IM.emit('kill', me, A(foe, p0), 'tank', 2, 'battle');
ok('kills in a battle: XP at once, no line before the battle ends', t.rec.xp === 10*inf + 2*tank && !lines.length, [t.rec.xp, 10*inf + 2*tank, lines]);
IM.emit('battleEnd', me, p0, 'rp1', 'won');
ok('the battle ends: one grouped line under its report', lines.length >= 1 && lines[0].after === 'rp1' && /^\+\d+ XP for defeating enemy .*Infantry ×10.*in /.test(lines[0].text), lines.map(e => e.text));
const xpK = t.rec.xp; IM.emit('kill', me, A(foe, p0), 'inf', 3, 'ranged'); IM.emit('kill', me, A(foe, p0), 'inf', 2, 'ranged'); IM.emit('hour');
ok('kills outside a battle: one line a province, kind of fire and hour', t.rec.xp === xpK + 5*inf && lines.filter(e => /\(shelling\)$/.test(e.text)).length === 1, lines.map(e => e.text));
const xpB = t.rec.xp; IM.emit('built', me, pm, 'fac', 2); IM.emit('built', me, pm, 'fac', 2);
ok('a building level: its XP once, a second time nothing', t.rec.xp === xpB + X.bldXP('fac', 2) && t.rec.eco === X.bldXP('fac', 2) && lines.filter(e => /Army Base II/.test(e.text)).length === 1, [t.rec.xp, xpB, t.rec.eco]);
const xpN = t.rec.xp; IM.emit('kill', other, A(foe, p0), 'inf', 50, 'battle'); IM.emit('built', other, s.owner.indexOf(other), 'fac', 2); IM.emit('kill', foe, A(me, pm), 'inf', 5, 'battle');
ok('computer nations get no XP (not tracked); a kill of someone else changes nothing for the player', X.tracked().length === 1 && t.rec.xp === xpN, X.tracked());
const reb = A(-1, p0); reb.rebel = true; const xpR = t.rec.raw; IM.emit('kill', me, reb, 'inf', 10, 'ranged'); IM.emit('hour');
ok('rebels give half', Math.abs(t.rec.raw - xpR - 10*X.unitXP('inf', 1)*0.5) < 1e-9, [t.rec.raw - xpR]);
const share = new Map([[me, 0.25], [other, 0.75]]), xpS = t.rec.raw; IM.emit('kill', share, A(foe, p0), 'inf', 8, 'battle');
ok('a shared battle: the player\'s share of the fire', Math.abs(t.rec.raw - xpS - 8*inf*0.25) < 1e-9, t.rec.raw - xpS);
const before = t.rec.xp; X.win(me, 'solo'); X.win(me, 'solo');
ok(`a solo win: +${WIN_SOLO} once, counted in the profile`, t.rec.xp === before + WIN_SOLO && t.rec.win === WIN_SOLO && P.wins.solo === 1 && P.wins.coalition === 0, [t.rec.xp - before, P.wins]);
ok('the profile holds the game\'s XP (kills, buildings, win)', P.xp === t.rec.xp && P.win === WIN_SOLO && P.eco === X.bldXP('fac', 2) && P.mil === P.xp - P.eco - P.win, P);
ok('level and promotion lines come with it', lines.some(e => e.lv && /^Levels? \d/.test(e.text)) && lines.some(e => e.kind === 'promo' && /^Promoted to /.test(e.text)), lines.filter(e => e.lv || e.kind === 'promo').map(e => e.text));
// a coalition win, another game
const P2 = X.newProfile(); X.untrack(me); X.track(me, null, P2, {id:'G2'}); X.win(me, 'coalition');
ok(`a coalition win: +${WIN_COALITION}`, X.get(me).rec.xp === WIN_COALITION && P2.wins.coalition === 1 && P2.xp === WIN_COALITION, [X.get(me).rec.xp, P2]);
// a save loaded again: the same game from an earlier record pays only past the most it ever gave
const P3 = X.newProfile(); X.untrack(me); X.track(me, null, P3, {id:'G3'}); const early = JSON.parse(JSON.stringify(X.get(me).rec));
IM.emit('kill', me, A(foe, p0), 'tank', 5, 'battle'); const once = P3.xp;
X.untrack(me); X.track(me, early, P3, {id:'G3'}); IM.emit('kill', me, A(foe, p0), 'tank', 5, 'battle');
ok('a save loaded again pays nothing twice', once > 0 && P3.xp === once, [once, P3.xp]);
IM.emit('kill', me, A(foe, p0), 'tank', 1, 'battle'); ok('and pays what is new past it', P3.xp === once + tank, [P3.xp, once + tank]);
ok('building XP has its one switch, on as approved', XP_BUILDINGS === true && /const XP_BUILDINGS = true;/.test(fs.readFileSync(path.join(ROOT, 'xp.js'), 'utf8')));
// the switch off: a copy of xp.js with it false gives no building XP and the kills the same
{ const src = fs.readFileSync(path.join(ROOT, 'xp.js'), 'utf8').replace('const XP_BUILDINGS = true;', 'const XP_BUILDINGS = false;'), m = {exports:{}};
  new Function('module', 'globalThis', src)(m, globalThis); const X2 = m.exports.makeXP(n => R.get(n), IM), P4 = X2.newProfile(); X2.track(me, null, P4, {id:'G4'});
  IM.emit('built', me, pm, 'arms', 1); IM.emit('kill', me, A(foe, p0), 'inf', 4, 'battle');
  ok('with the switch off: no building XP, kills unchanged', X2.get(me).rec.eco === 0 && X2.get(me).rec.mil === 4*inf, X2.get(me).rec); X2.untrack(me); }
X.untrack(me);

// ---- 4. old profiles and records
ok('no profile: Recruit, level 1, 0 XP', (r => r.name === 'Recruit' && r.level === 1 && r.xp === 0)(LOBBY.rankOf(null)), LOBBY.rankOf(null));
ok('a lobby profile from before XP (no xp field): Recruit, level 1, 0 XP', (r => r.name === 'Recruit' && r.level === 1 && r.xp === 0)(LOBBY.rankOf({name:'Commander', since:1})), LOBBY.rankOf({name:'Commander'}));
ok('it is read as a profile with 0 XP and no wins, its own fields kept', (Q => Q.xp === 0 && Q.wins.solo === 0 && Q.wins.coalition === 0 && Q.name === 'Commander')(X.okProfile({name:'Commander'})));
ok('a save with no XP record: none is read (a new one starts at 0)', X.okRecord(undefined) === null && X.okRecord({}) === null);
ok('1,012 XP is Private 1st Class, level 8', (r => r.name === 'Private 1st Class' && r.level === 8)(LOBBY.rankOf({xp:1012})), LOBBY.rankOf({xp:1012}));
ok('the archive record says the kind of win', LOBBY.winKind({result:'won', win:'coalition'}) === 'coalition' && LOBBY.winKind({result:'won'}) === 'solo' && LOBBY.winKind({result:'lost'}) === 'defeat' && LOBBY.winKind({result:'left'}) === 'left',
  ['coalition', 'solo', 'defeat', 'left'].map((k, i) => LOBBY.winKind([{result:'won', win:'coalition'}, {result:'won'}, {result:'lost'}, {result:'left'}][i])));

console.log(log.join('\n')); console.log(bad ? 'FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
