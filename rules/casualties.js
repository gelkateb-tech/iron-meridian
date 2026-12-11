// Iron Meridian rules: casualties. No DOM, canvas, window, storage, audio or camera in this file (node tools/split-lint.js checks it).
/* CASUALTY COUNTING (owner 2026-12-09, newspaper item H1, Step 1f; docs/CASUALTIES-PROPOSAL-1211.md; the data: CAS_MEN and CAS in rules/data.js).
   Each side's military casualties, the wounded and the killed, for the newspaper: that day's and the running total since the war began.
   PURE BOOKKEEPING: nothing in the rules reads the record (only the readers at the end of this file, for the screens), it draws no dice and it
   makes no relation, coalition or lookup (the relations are read from S.rel as they are: rel() and atWar() would add a missing pair). The game
   plays exactly the same with it on or off; with CAS.on false nothing is counted or written, so the save and the golden stay as they were.
   How a loss is counted: unit type t stands for CAS_MEN[t] men at full strength. A hit counts its share of them at once, the health it took as a
   share of the unit's health, even if the unit lives (wounds are kept in the unit's base health, rules/combat.js hurt, so research that adds
   health changes nothing here: a full unit is always CAS_MEN[t] men). A unit destroyed adds what was left of it, so a unit lost counts all its
   men. Healing gives nothing back: every total only grows. Merges and splits move wounds between forces and count nothing.
   The record, S.mcas (made at the first loss; a save without one, every old save, starts at 0):
     nat[n]  nation n's losses, every cause: a day bucket (below) plus how[k], the running total by kind (battle, ranged, air, ad, strike, missile,
             zone, convoy, drop, attrition, surrender, collapse, ground, nobase). n -1: the independent garrisons and the rebels
     war[k]  one war between a and b (a < b; a -1: independents and rebels): h0, the hour it began (the war relation's since; the first loss for
             -1), and A and B, the day buckets of a's and b's losses to the other side in it. A war that ends and starts again is a new record.
             A coalition war is the sum of its members' wars against the other side's (mcasSides)
   A day bucket {d, t, y, all}: t the losses of game day d (the hour / 24), y those of the day before, all the running total. Kept as exact
   fractions of men (so a destroyed unit's hits add up to its men exactly); the readers round to whole men. */
'use strict';
const mcasDay = () => Math.floor(S.hour/24);
const mcasB = () => ({d:mcasDay(), t:0, y:0, all:0});
function mcasAdd(B, v, d){ if (B.d !== d){ B.y = B.d === d - 1 ? B.t : 0; B.t = 0; B.d = d; } B.t += v; B.all += v; }
// whether x and y are at war now, read from the state as it is (no entry is made)
const mcasFoe = (x, y) => x !== y && x !== SEA && y !== SEA && (x < 0 || y < 0 || (S.rel[rkeyC(x, y)] || NONE).st === 'war');
// the record of the war between victim v and nation k now (made at its first loss), or null: not at war (a gas zone outlasting the war, its
// fallout on a third nation): the loss counts for the nation only
function mcasWar(v, k){ if (v === k || v === SEA || k === SEA || (v < 0 && k < 0)) return null; const R = S.mcas;
  if (v < 0 || k < 0){ const o = v < 0 ? k : v, key = '-1,' + o; return R.war[key] || (R.war[key] = {a:-1, b:o, h0:S.hour, A:mcasB(), B:mcasB()}); }
  const r = S.rel[rkeyC(v, k)]; if (!r || r.st !== 'war') return null; const key = rkeyC(v, k) + '@' + r.since;
  return R.war[key] || (R.war[key] = {a:Math.min(v, k), b:Math.max(v, k), h0:r.since, A:mcasB(), B:mcasB()}); }
// hp of unit type t's health lost by nation o, at the hands of by (a nation, a Map of nation -> share, or null: nobody), of kind how
function mcasNote(o, t, hp, by, how){ const men = hp > 0 ? hp*(CAS_MEN[t] || 0)/UNITS[t].hp : 0; if (!(men > 0)) return;
  const R = S.mcas && S.mcas.nat && S.mcas.war ? S.mcas : (S.mcas = {v:1, nat:{}, war:{}}), d = mcasDay(), N = R.nat[o] || (R.nat[o] = Object.assign(mcasB(), {how:{}}));
  mcasAdd(N, men, d); N.how[how || 'other'] = (N.how[how || 'other'] || 0) + men;
  if (by == null) return;
  const add = (k, v) => { const W = v > 0 ? mcasWar(o, k) : null; if (W) mcasAdd(o === W.a ? W.A : W.B, v, d); };
  if (by instanceof Map){ for (const [k, f] of by) add(k, men*f); } else add(by, men); }
// the health a force's unit type t lost in a step that began with n units and wounds w0 (what is left now: a.u[t], a.w[t])
function mcasStep(a, t, n, w0, by, how){ const hp = UNITS[t].hp; mcasNote(a.owner, t, (n*hp - (w0 || 0)) - Math.max(0, a.u[t]*hp - (a.w[t] || 0)), by, how); }
// a whole force lost at once without a hit (surrendered, its nation fallen, an air wing destroyed on the ground or with nowhere to land): every
// unit's health that is left, called before its units are taken away. k: the CAS.count switch it falls under
function mcasGone(a, by, k){ if (!CAS.on || !CAS.count[k]) return; for (const t of UT){ const n = a.u[t]; if (n > 0) mcasNote(a.owner, t, n*UNITS[t].hp - (a.w[t] || 0), by, k); } }
// the enemies of force a standing in its province, by their health: who took a surrendering force
const mcasTakers = a => byShare(S.armies.filter(b => b.at === a.at && b.to === null && count(b) > 0 && mcasFoe(a.owner, b.owner)), effHP);

// ---- the readers (pure; for the newspaper later, and the test build's hook in index.html): whole men
const mcasR = (B, d = mcasDay()) => B ? {today:Math.round(B.d === d ? B.t : 0), yesterday:Math.round(B.d === d ? B.y : B.d === d - 1 ? B.t : 0), total:Math.round(B.all)} : {today:0, yesterday:0, total:0};
// nation n's losses (every cause and every war): today, yesterday, since the game began, and the total by kind
function mcasNation(n){ const N = S.mcas && S.mcas.nat[n], r = mcasR(N); r.how = {}; if (N) for (const k in N.how) r.how[k] = Math.round(N.how[k]); return r; }
// every nation's (and -1's) losses, the most first
function mcasAll(){ const R = S.mcas; if (!R) return []; return Object.keys(R.nat).map(Number).map(n => ({n, ...mcasNation(n)})).sort((x, y) => y.total - x.total || x.n - y.n); }
// a war record for the screens: its two sides, the hour it began, whether it goes on, each side's losses to the other in it
function mcasView(W){ const r = W.a < 0 ? null : S.rel[rkeyC(W.a, W.b)];
  return {a:W.a, b:W.b, since:W.h0, on:W.a < 0 || !!(r && r.st === 'war' && r.since === W.h0), [W.a]:mcasR(W.A), [W.b]:mcasR(W.B)}; }
// the wars of a with b (b omitted: with anyone), oldest first
function mcasWars(a, b){ const R = S.mcas; if (!R) return []; const L = [];
  for (const k in R.war){ const W = R.war[k]; if ((W.a === a && (b == null || W.b === b)) || (W.b === a && (b == null || W.a === b))) L.push(mcasView(W)); }
  return L.sort((x, y) => x.since - y.since); }
// a coalition war: side As against side Bs (lists of nations), the wars between them going on now, each side's losses to the other summed
// (today, yesterday, since each of those wars began)
function mcasSides(As, Bs){ const R = S.mcas, d = mcasDay(), sum = {A:{t:0, y:0, all:0}, B:{t:0, y:0, all:0}}, wars = [];
  if (R) for (const k in R.war){ const W = R.war[k], V = mcasView(W); if (!V.on) continue;
    const ab = As.includes(W.a) && Bs.includes(W.b), ba = Bs.includes(W.a) && As.includes(W.b); if (!ab && !ba) continue; wars.push(k);
    for (const [B, side] of [[W.A, ab ? sum.A : sum.B], [W.B, ab ? sum.B : sum.A]]){ side.t += B.d === d ? B.t : 0; side.y += B.d === d ? B.y : B.d === d - 1 ? B.t : 0; side.all += B.all; } }
  const rd = s => ({today:Math.round(s.t), yesterday:Math.round(s.y), total:Math.round(s.all)}); return {A:rd(sum.A), B:rd(sum.B), wars}; }
