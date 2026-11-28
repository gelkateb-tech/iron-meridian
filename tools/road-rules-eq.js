// The rules' movement data before and after a change to the drawn roads (ROADS job): "movement and the road speed bonus stay exactly the same".
//   node tools/road-rules-eq.js [<base ref>]     (default: where this branch left master, git merge-base HEAD master)
// Loads the base ref (git archive into a temp folder) and this checkout, each with its own world.js, nations.js, lines.js and rules, and dumps
// for BOTH maps (the classic map of world.js and the nations world's split) everything the rules hold about the map (rules/map.js loadWorld):
// every province (centre point and cell, neighbours with the weights legs are timed on, road / rail / river sets, terrain, ...), every link
// (from, to) with its road level, rail level, river and generated flags (G.LK), the straits; and the parts of lines.js the rules read (road,
// river and rail pairs, the split's pairs, touch and drop lists, the sea lanes and ports). The drawn road geometry (net.ins, net.roads, the
// links' fork choices, net.maps[v].roads/links) is the only thing allowed to differ. Then a short all-computer game of each world is played
// on both (tools/headless.js) and the state hashes compared. Exit 1 on any difference (listed).
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
// a stable, comparable form of any value (Maps and Sets sorted, typed arrays as arrays; functions and the drawn network left out)
const SKIP = new Set(['net', 'netL']);
function plain(v, depth = 0){ if (v === null || typeof v !== 'object') return typeof v === 'function' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? String(v) : v);
  if (ArrayBuffer.isView(v)) return Array.from(v);
  if (v instanceof Map) return [...v].map(([k, x]) => [k, plain(x, depth + 1)]).sort((a, b) => String(a[0]) < String(b[0]) ? -1 : String(a[0]) > String(b[0]) ? 1 : 0);
  if (v instanceof Set) return [...v].map(x => plain(x, depth + 1)).sort((a, b) => JSON.stringify(a) < JSON.stringify(b) ? -1 : 1);
  if (Array.isArray(v)) return v.map(x => plain(x, depth + 1));
  const o = {}; for (const k of Object.keys(v).sort()){ if (depth === 0 && SKIP.has(k)) continue; const x = plain(v[k], depth + 1); if (x !== undefined) o[k] = x; } return o; }
function dump(root){ const Ld = require('./road-load.js')({root}), {R, LINES} = Ld, out = {maps:{}, lines:{}};
  for (const v of [0, R.MAP_NEW]){ const G = R.mapOf(v); if (!G) continue; const g = plain(G), m = {};
    // per province and per link separately (a difference is then named), the rest of the map as one
    m.P = (g.P || []).map(p => JSON.stringify(p)); m.LK = (g.LK || []).map(([k, r]) => k + ' ' + JSON.stringify(r));
    const rest = {...g}; delete rest.P; delete rest.LK; m.rest = Object.fromEntries(Object.entries(rest).map(([k, x]) => [k, JSON.stringify(x)])); out.maps[v] = m; }
  const L = LINES, N = L.net || {};
  for (const k of Object.keys(L).sort()) if (k !== 'net') out.lines[k] = JSON.stringify(L[k]);
  out.lines['net.lanes'] = JSON.stringify(N.lanes); out.lines['net.ports'] = JSON.stringify(N.ports);
  for (const v of Object.keys(N.maps || {})){ const M = N.maps[v]; for (const k of Object.keys(M).sort()) if (k !== 'roads' && k !== 'links') out.lines[`net.maps.${v}.${k}`] = JSON.stringify(M[k]); }
  // the link set of each map's network: every road link has a way (as the page draws it), on both (the ways' shapes may differ)
  for (const v of [0, R.MAP_NEW]){ const G = R.mapOf(v); if (!G) continue; const net = R.netOf(G); const lk = [];
    for (const r of G.LK.values()) if (r.r0) lk.push(`${r.a},${r.b} ${net && net.way(r.a, r.b) ? 'way' : 'NO WAY'}`); out.maps[v].ways = lk.sort(); }
  return out; }
if (process.argv[2] === '--dump') process.stdout.write(JSON.stringify(dump(process.argv[3])));   // (no exit: the pipe is drained first)
else main();
function main(){
const git = (...a) => cp.execFileSync('git', a, {cwd:ROOT, encoding:'utf8'}).trim();
const ref = process.argv[2] || git('merge-base', 'HEAD', 'master'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'road-eq-'));
cp.execSync(`git -C "${ROOT}" archive ${ref} | tar -x -C "${tmp}"`);
const run = root => JSON.parse(cp.execFileSync(process.execPath, [__filename, '--dump', root], {encoding:'utf8', maxBuffer:1 << 30}));
const A = run(tmp), B = run(ROOT), diffs = [];
const cmpList = (name, a, b) => { const sa = new Set(a), sb = new Set(b); const only = (x, y) => x.filter(s => !y.has(s)); const oa = only(a, sb), ob = only(b, sa);
  if (oa.length || ob.length || a.length !== b.length) diffs.push(`${name}: ${oa.length} only on ${ref.slice(0, 7)}, ${ob.length} only here` + (oa.length ? `\n      e.g. base: ${oa[0].slice(0, 300)}` : '') + (ob.length ? `\n      e.g. here: ${ob[0].slice(0, 300)}` : '')); };
let nLK = 0, nP = 0;
for (const v of new Set([...Object.keys(A.maps), ...Object.keys(B.maps)])){ const a = A.maps[v], b = B.maps[v]; if (!a || !b){ diffs.push(`map ${v} missing on one side`); continue; }
  cmpList(`map ${v} provinces`, a.P, b.P); cmpList(`map ${v} links`, a.LK, b.LK); cmpList(`map ${v} road links with a way`, a.ways, b.ways); nLK += a.LK.length; nP += a.P.length;
  for (const k of new Set([...Object.keys(a.rest), ...Object.keys(b.rest)])) if (a.rest[k] !== b.rest[k]) diffs.push(`map ${v} G.${k} differs`); }
for (const k of new Set([...Object.keys(A.lines), ...Object.keys(B.lines)])) if (A.lines[k] !== B.lines[k]) diffs.push(`lines.js ${k} differs`);
console.log(`base ${ref.slice(0, 7)} vs this checkout: ${nP} provinces and ${nLK} links over ${Object.keys(A.maps).length} maps; lines.js fields compared: ${Object.keys(A.lines).join(', ')}`);
// the same short games on both (the rules end to end: every leg's time, the road bonus, captures): equal state hashes
const game = (root, flags) => { const o = cp.execFileSync(process.execPath, [path.join(root, 'tools/headless.js'), '--days', '6', '--seed', '4242', ...flags], {encoding:'utf8', env:{...process.env, IM_ROOT:root}, maxBuffer:1 << 26}); const m = /state hash (\w+)/.exec(o); return m ? m[1] : o; };
for (const flags of [[], ['--nations']]){ const a = game(tmp, flags), b = game(ROOT, flags); console.log(`  6-day game${flags.length ? ' (nations world)' : ' (classic world)'}: state hash ${a} on base, ${b} here`); if (a !== b) diffs.push(`game ${flags.join(' ') || 'classic'}: state hashes differ`); }
fs.rmSync(tmp, {recursive:true, force:true});
if (diffs.length){ console.log('DIFFERENCES:\n  ' + diffs.join('\n  ')); process.exit(1); }
console.log('the diff is empty: every link, level and movement number the rules use is the same');
}
