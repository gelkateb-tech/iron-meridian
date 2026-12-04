#!/usr/bin/env node
// The XP table of the XP AND RANKS PROPOSAL (docs/XP-RANKS-PROPOSAL.md), worked out from the rules' own prices so it can never drift from them.
// Reads the rules (rules/*.js) and rank-insignia.js; changes nothing. Prints Markdown:
//   node tools/xp-table.js            every table (units by level, buildings by level, roads and railways, annexing, missiles, the 220 levels)
//   node tools/xp-table.js units      one of: units, buildings, other, levels, ranks
// THE PROPOSED FORMULA (nothing of it is in the game yet):
//   value  = money ($M) + 3 x (oil + materials + iron + electronics, in thousands) + 6 x rare materials (thousands). Manpower is left out.
//            (about $3M per 1,000 of a raw resource on the Market; rare materials count double)
//   unit   XP = value / 20 x tier x level factor, rounded, at least 1
//            tier = 1 + 0.1 per base level above I that the unit needs (its highest building need) + 0.2 for the elite units
//            level factor = 1 + 0.15 per level above 1 (level 1 x1.00 ... level 8 x2.05); a Swarm Drones card is 6 drones: value / 6 each
//   building XP = value / 30 of the level built (the base price: no 40% rise, no Combat Engineers half price), rounded, at least 1
//   roads, railways and Annex City: the same as a building (value / 30), at the base price of one link (length and terrain left out)
//   a missile shot down: half its value / 20
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
globalThis.window = globalThis;
for (const f of ['world.js', 'nations.js', 'lines.js', 'rank-insignia.js']) require(path.join(ROOT, f));
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const FILES = [...html.matchAll(/<script\s[^>]*\bsrc\s*=\s*"(rules\/[^"]+\.js)"/g)].map(m => m[1]);
const R = new Function("'use strict';\n" + FILES.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n') +
  '\nreturn {IM, buildCost, UNITS, BUILD, BASE_LV, R_LINES, UL_MAX, MISSILES, LINK_COST, ANNEX_COST, RES_K};')();
R.IM.api.newGame(1, 0, []);   // (a game only so buildCost can run; nation -1 owns nothing, so no price rise)

const DIV_UNIT = 20, DIV_BLD = 30, LV_STEP = 0.15, TIER_STEP = 0.1, ELITE = 0.2;
const k = v => (v || 0)/R.RES_K;   // the rules hold goods in units (rules/data.js multiplies the tables by RES_K = 1,000 as it loads)
const value = c => (c.cost ?? c.cash ?? 0) + 3*(k(c.oil) + k(c.metal) + k(c.iron) + k(c.elec)) + 6*k(c.rare);
const lvF = L => 1 + LV_STEP*(L - 1);
const ELITES = new Set(R.R_LINES.filter(L => L.elite).map(L => L.u));
const unitLv = t => { const U = R.UNITS[t]; return Math.max(...(U.reqs || [U.req, U.req2]).filter(Boolean).map(r => r.l || 1)); };
const BNAME = {fac:'Army Base', air:'Airbase', yard:'Naval Yard'};
const units = Object.keys(R.UNITS).map(t => { const U = R.UNITS[t], pack = U.pack || 1, V = value(U)/pack, bl = unitLv(t), r = (U.reqs || [U.req]).find(x => x && x.l === bl) || U.req;
  const T = 1 + TIER_STEP*(bl - 1) + (ELITES.has(t) ? ELITE : 0), B = V/DIV_UNIT*T;
  return {t, name:U.name, pack, V, need:`${BNAME[r.b] || r.b} ${'I II III IV V'.split(' ')[bl - 1]}`, elite:ELITES.has(t), T, B, xp:[1, 2, 3, 4, 5, 6, 7, 8].map(L => Math.max(1, Math.round(B*lvF(L))))}; })
  .sort((a, b) => a.B - b.B);
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
const blds = Object.keys(R.BUILD).map(b => ({b, name:R.BUILD[b].name, lv:[...Array(R.BUILD[b].max)].map((_, i) => { const c = R.buildCost(-1, b, i + 1, null), V = c.cash + 3*(k(c.metal) + k(c.iron) + k(c.elec));
  return {V, xp:Math.max(1, Math.round(V/DIV_BLD))}; })}));
const xpOf = (t, L) => units.find(u => u.t === t).xp[L - 1];
const fmt = n => n.toLocaleString('en-US');

function out(which){ const L = [];
  if (!which || which === 'units'){
    L.push('| Unit | value | needs | tier | base | L1 | L2 | L3 | L4 | L5 | L6 | L7 | L8 |', '|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
    for (const u of units) L.push(`| ${u.name}${u.pack > 1 ? ` (each of the ${u.pack} drones of a card)` : ''}${u.elite ? ' (elite)' : ''} | ${Math.round(u.V)} | ${u.need} | ${u.T.toFixed(1)} | ${u.B.toFixed(2)} | ${u.xp.join(' | ')} |`);
    L.push(''); }
  if (!which || which === 'buildings'){
    L.push('| Building | I | II | III | IV | V | all five |', '|---|---:|---:|---:|---:|---:|---:|');
    for (const b of blds) L.push(`| ${b.name} | ${b.lv.map(x => x.xp).join(' | ')} | ${b.lv.reduce((s, x) => s + x.xp, 0)} |`);
    L.push(''); }
  if (!which || which === 'other'){
    const LN = {road:['Track', 'Road', 'Highway'], rail:['Railway', 'High-speed rail']};
    L.push('| Other work | value | XP |', '|---|---:|---:|');
    for (const key of ['road', 'rail']) R.LINK_COST[key].forEach((c, i) => { if (!c) return; const V = value(c); L.push(`| ${LN[key][i - 1]} (one link) | ${Math.round(V)} | ${Math.max(1, Math.round(V/DIV_BLD))} |`); });
    R.ANNEX_COST.forEach((c, i) => L.push(`| Annex City (${['town', 'city', 'large city', 'metropolis'][i]}) | ${c.cash} | ${Math.max(1, Math.round(c.cash/DIV_BLD))} |`));
    for (const m in R.MISSILES){ const M = R.MISSILES[m], V = value(M); L.push(`| ${M.name} shot down | ${V} | ${Math.max(1, Math.round(V/DIV_UNIT/2))} |`); }
    L.push(''); }
  if (!which || which === 'ranks'){
    const RI = window.RankInsignia; L.push('| # | Rank | Levels | Minimum XP |', '|---:|---|---|---:|');
    for (const r of RI.RANKS) L.push(`| ${r.i + 1} | ${r.name} | ${r.lo === r.hi ? r.lo : r.lo + '-' + r.hi} | ${fmt(r.xp)} |`); L.push(''); }
  if (!which || which === 'levels'){
    const RI = window.RankInsignia; L.push('| Rank | XP for each level (level: XP) | step |', '|---|---|---:|');
    for (const r of RI.RANKS){ const cells = []; for (let l = r.lo; l <= r.hi; l++) cells.push(`${l}: ${fmt(RI.levelXP(l))}`);
      const step = r.hi > r.lo ? fmt(RI.levelXP(r.lo + 1) - RI.levelXP(r.lo)) : '-'; L.push(`| ${r.name} | ${cells.join(' · ')} | ${step}${r.i === 29 ? ' (proposed)' : ''} |`); }
    L.push(''); }
  return L.join('\n'); }
if (require.main === module) console.log(out(process.argv[2]));
module.exports = {units, blds, xpOf, out};
