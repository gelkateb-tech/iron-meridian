// Iron Meridian: the test games for the victory-point win limits (owner 10 Dec 05:55: "Set the numbers by testing: run AI-only games at full
// length and pick limits where a strong player or coalition only gets there around day 25-30").
// Plays computer-only games of the nations world in plain Node (as tools/headless.js) with NO win: the game never ends, so every game runs its
// full length. Every game day it records each nation's victory points (rules/state.js score: a city its level, any other province 1) and each
// coalition's (blocs(): its members' VP together, and its size). The computer never starts a war itself (AI_STARTS_WARS), so the harness provokes
// K wars between neighbours every P days (its own dice, as headless.js --provoke).
// A strong player stands in as a HAWK: a nation that, every morning, declares war on its weakest neighbour at peace while it has fewer than
// --hawkwars wars (the computer then fights that war as it fights any). A strong coalition: --coal "A+B,C+D+E" makes those nations allies at the
// start (a coalition, blocs()), every member a hawk that never attacks a partner.
//   node tools/win-limits.js --games 4 --days 40 --provoke 4 --every 5 --jobs 4 --json out.json
//   node tools/win-limits.js --games 4 --days 60 --hawks "Turkey,India" --coal "Germany+France,Brazil+Argentina+Chile" --json out.json
// Prints, per day: the best nation's VP and gain, the best coalition's VP (per size), and the day each candidate limit would first be reached.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.resolve(path.join(__dirname, '..'));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : d; };
const HAWKS = String(arg('hawks', '')).split(',').filter(Boolean), COAL = String(arg('coal', '')).split(',').filter(Boolean).map(c => c.split('+')), HW = +arg('hawkwars', 2), SMART = +arg('smart', 0);
const GAMES = +arg('games', 4), DAYS = +arg('days', 40), K = +arg('provoke', 4), EVERY = +arg('every', 5), JOBS = +arg('jobs', 4), SEED0 = +arg('seed', 1001);

globalThis.window = globalThis; require(path.join(ROOT, 'world.js')); require(path.join(ROOT, 'nations.js')); require(path.join(ROOT, 'lines.js'));
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const FILES = [...html.matchAll(/<script\s[^>]*\bsrc\s*=\s*"(rules\/[^"]+\.js)"/g)].map(m => m[1]);
let SRC = "'use strict';\n" + FILES.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n') + '\nreturn IM;';
// no win: checkEnd does nothing (the test only measures); the rules' own score and coalitions are read through T
if (!/\nfunction checkEnd\(\)\{\n/.test(SRC)) throw new Error('checkEnd not found');
SRC = SRC.replace(/\nfunction checkEnd\(\)\{\n/, '\nfunction checkEnd(){ return;\n').replace(/\nreturn IM;$/, '\nreturn {IM, T:{score, blocs, vpOf, cityLv, setRel, atWar, warsOf, natPower}};');

const lcg = s => () => ((s = (Math.imul(s, 1664525) + 1013904223) | 0) >>> 0)/4294967296;
const rk = (a, b) => a < b ? a + ',' + b : b + ',' + a;
const relSt = (S, a, b) => { const r = S.rel[rk(a, b)]; return r ? r.st : 'peace'; };
function provoke(api, k, rnd){ const S = api.S, G = api.G, pairs = new Set();
  for (let p = 0; p < G.P.length; p++){ const o = S.owner[p]; if (o < 0 || G.P[p].sea) continue; for (const v of G.P[p].nbs){ const q = S.owner[v]; if (q >= 0 && q !== o && !G.P[v].sea) pairs.add(o < q ? o + ',' + q : q + ',' + o); } }
  const L = [...pairs].sort().map(s => s.split(',').map(Number)).filter(([a, b]) => S.nations[a].alive && S.nations[b].alive && relSt(S, a, b) === 'peace'), out = [];
  for (let i = 0; i < k && L.length; i++){ const [a, b] = L.splice(Math.floor(rnd()*L.length), 1)[0], by = rnd() < 0.5 ? a : b, to = by === a ? b : a; if (api.declareWar(by, to)) out.push([by, to]); }
  return out; }

function play(seed){ const R = new Function(SRC)(), api = R.IM.api, T = R.T;
  api.useScenario('world64'); api.newGame(seed, 0, []); const S = api.S; S.started = true;
  const rnd = lcg(seed ^ 0x5bd1e995), days = [], names = S.nations.map(N => N.name), t0 = Date.now(), wars = [];
  const snap = d => { const vp = S.nations.map(N => N.alive ? T.score(N.id) : 0), bl = T.blocs().map(B => ({m:B.members.slice(), vp:B.members.reduce((s0, m) => s0 + vp[m], 0)}));
    days.push({d, vp, bl, wars:Object.values(S.rel).filter(r => r.st === 'war').length}); };
  const id = nm => { const i = names.indexOf(nm); if (i < 0) throw new Error('no nation ' + nm); return i; };
  const coals = COAL.map(c => c.map(id)), hawks = [...HAWKS.map(id), ...coals.flat()], partner = (a, b) => coals.some(c => c.includes(a) && c.includes(b));
  for (const c of coals) for (const a of c) for (const b of c) if (a < b) T.setRel(a, b, 'ally');
  const hawkDay = d => { for (const n of hawks){ if (!S.nations[n].alive || T.warsOf(n).length >= HW) continue;
    const nb = new Set(); for (let p = 0; p < G.P.length; p++) if (S.owner[p] === n) for (const v of G.P[p].nbs){ const q = S.owner[v]; if (q >= 0 && q !== n && !G.P[v].sea) nb.add(q); }
    // (--smart r: a hawk picks its fights as a good player does: only a neighbour whose forces are under 1/r of its own, the weakest first)
    const L = [...nb].filter(q => S.nations[q].alive && !partner(n, q) && relSt(S, n, q) === 'peace' && (!SMART || T.natPower(q)*SMART < T.natPower(n))).sort((a, b) => T.natPower(a) - T.natPower(b) || a - b);
    if (L.length && api.declareWar(n, L[0])) wars.push({d, by:names[n], to:names[L[0]], hawk:1}); } };
  const G = api.G; snap(0);
  for (let h = 1; h <= DAYS*24; h++){ for (let q = 0; q < api.BATTLE_Q; q++) api.tickQ();
    if (hawks.length && h % 24 === 0) hawkDay(h/24);
    if (h % (EVERY*24) === 0) for (const w of provoke(api, K, rnd)) wars.push({d:h/24, by:names[w[0]], to:names[w[1]]});
    if (h % 24 === 0) snap(h/24); }
  return {seed, names, days, wars, hawks, coals, ms:Date.now() - t0}; }

if (process.argv.includes('--child')){ process.stdout.write(JSON.stringify(play(+arg('seed', 1)))); process.exit(0); }

// the parent: games in child processes, JOBS at once
const seeds = Array.from({length:GAMES}, (_, i) => SEED0 + i), out = [];
let next = 0, running = 0;
const start = () => { while (running < JOBS && next < seeds.length){ const s = seeds[next++]; running++;
  const c = cp.spawn(process.execPath, ['--max-old-space-size=3000', __filename, '--child', '--seed', String(s), '--days', String(DAYS), '--provoke', String(K), '--every', String(EVERY), '--hawks', HAWKS.join(',') || '', '--coal', COAL.map(c => c.join('+')).join(',') || '', '--hawkwars', String(HW), '--smart', String(SMART)], {stdio:['ignore', 'pipe', 'inherit']});
  let buf = ''; c.stdout.on('data', d => buf += d); c.on('close', code => { running--; try { out.push(JSON.parse(buf)); process.stderr.write(`seed ${s} done\n`); } catch (e) { process.stderr.write(`seed ${s} failed (${code})\n`); } if (out.length + (seeds.length - next) === 0 || (running === 0 && next >= seeds.length)) report(); else start(); }); } };
start();

function report(){ out.sort((a, b) => a.seed - b.seed);
  const j = arg('json', null); if (j) fs.writeFileSync(j, JSON.stringify({games:GAMES, days:DAYS, provoke:K, every:EVERY, hawks:HAWKS, coal:COAL, smart:SMART, hawkwars:HW, out}));
  for (const g of out){ console.log(`\nseed ${g.seed} (${(g.ms/1000).toFixed(0)} s, ${g.wars.length} wars provoked)`);
    const v0 = g.days[0].vp;
    for (const D of g.days) if (D.d % 5 === 0 || D.d === g.days.length - 1){ const best = D.vp.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 3),
      gain = D.vp.map((v, i) => [v - v0[i], i, v]).sort((a, b) => b[0] - a[0]).slice(0, 2), cb = D.bl.slice().sort((a, b) => b.vp - a.vp)[0];
      const hv = g.hawks.length ? ' | hawks ' + [...new Set(g.hawks)].filter(n => !g.coals.flat().includes(n)).map(n => `${g.names[n]} ${D.vp[n]}`).join(', ') + (g.coals.length ? ' | coalitions ' + g.coals.map(c => `${c.length}:${c.reduce((s0, m) => s0 + D.vp[m], 0)}`).join(', ') : '') : '';
      console.log(`  day ${String(D.d).padStart(2)}:${hv} | top ${best.map(([v, i]) => `${g.names[i]} ${v}`).join(', ')} | most gained ${gain.map(([x, i, v]) => `${g.names[i]} +${x} (${v})`).join(', ')} | best coalition ${cb ? `${cb.vp} VP, ${cb.m.length} members` : 'none'} | wars ${D.wars}`); } } }
