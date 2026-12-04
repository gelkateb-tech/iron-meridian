// REPLAYS IN ARCHIVES: how big a finished game's replay record is (docs/LOBBY.md 10.8). Real headless games of the nations world (68 nations,
// the rules of tools/headless.js, every nation played by the computer; --provoke K: every 10 days K pairs of neighbours at peace go to war, as
// in tools/headless.js, so land changes hands as it does when a person plays). For each game: the record in the save today (S.own0 and S.rec as
// JSON), the packed record (LOBBY.replayOf, as kept), the bytes it takes on the device (localStorage counts 2 bytes a character), and a check
// that the packed record replays to the same owners as the game at its end.
//   node .test/replay-size.js [days,days,...] [provoke K] [seed] [save.json]     default 30,60  3  12345; save.json: the last save, for pictures
const path = require('path'), H = require(path.join(__dirname, '..', 'tools', 'headless.js'));
const { LOBBY } = require(path.join(__dirname, '..', 'lobby-data.js'));
const DAYS = (process.argv[2] || '30,60').split(',').map(Number), K = +(process.argv[3] ?? 3), SEED = +(process.argv[4] || 12345), OUT = process.argv[5] || '';
const lcg = s => () => ((s = (Math.imul(s, 1664525) + 1013904223) | 0) >>> 0)/4294967296;
function provoke(api, k, rnd){ const S = api.S, G = api.G, pairs = new Set();   // (tools/headless.js provoke, which it does not export)
  for (let p = 0; p < G.P.length; p++){ const o = S.owner[p]; if (o < 0 || G.P[p].sea) continue; for (const v of G.P[p].nbs){ const q = S.owner[v]; if (q >= 0 && q !== o && !G.P[v].sea) pairs.add(o < q ? o + ',' + q : q + ',' + o); } }
  const L = [...pairs].sort().map(s => s.split(',').map(Number)).filter(([a, b]) => S.nations[a].alive && S.nations[b].alive && H.relSt(S, a, b) === 'peace');
  for (let i = 0; i < k && L.length; i++){ const [a, b] = L.splice(Math.floor(rnd()*L.length), 1)[0]; api.declareWar(rnd() < 0.5 ? a : b, rnd() < 0.5 ? b : a); } }
const rows = []; let bad = 0;
const max = Math.max(...DAYS), R = new Function(H.SRCX)(), api = R.IM.api; api.useScenario('world64'); api.newGame(SEED, 0, []); const S = api.S; S.started = true;
const rnd = lcg(SEED ^ 0x5bd1e995); let hours = 0; const t0 = Date.now();
while (hours < max*24 && !S.over){
  if (K && S.hour % 240 === 0 && S.hour > 0) provoke(api, K, rnd);
  for (let q = 0; q < api.BATTLE_Q; q++) api.tickQ(); hours++;
  if (S.hour % 24 === 0 && DAYS.includes(S.hour/24) || S.over){
    const s = JSON.parse(api.saveJSON()), rec = LOBBY.replayOf(s), str = JSON.stringify(rec), raw = JSON.stringify({own0:s.own0, rec:s.rec});
    const F = LOBBY.replayFrames(JSON.parse(str)), fin = LOBBY.replayOwners(F, F.frames.length), same = fin.every((o, p) => o === s.owner[p]);
    if (!same) bad++;
    let ch = 0; for (const d of s.rec.d) ch += d.length/2;
    const key = 'iron-meridian-replay-L' + 'x'.repeat(11);
    const part = {start:rec.o.length, nations:JSON.stringify(rec.n).length, days:rec.d.length + rec.e.length};
    if (OUT) require('fs').writeFileSync(OUT, JSON.stringify(s));
    rows.push({day:S.hour/24, changes:ch, part, raw:raw.length, packed:str.length, stored:(key.length + str.length)*2, same, saveKB:Math.round(JSON.stringify(s).length/1024)});
    console.log(`day ${S.hour/24}: ${ch} owner changes, in the save ${raw.length} B, packed ${str.length} B, on the device ${(key.length + str.length)*2} B, the whole save ${Math.round(JSON.stringify(s).length/1024)} KB, replays to the end owners: ${same}; the parts: start owners ${part.start} B, nations ${part.nations} B, the days ${part.days} B  (${Math.round((Date.now() - t0)/1000)} s)`);
    if (S.over) break; } }
// projection: the fixed part (start owners and nation list) plus the mean bytes a day after day 30
const [a, b] = [rows[0], rows[rows.length - 1]], perDay = (b.packed - a.packed)/Math.max(1, b.day - a.day), fixed = a.packed - perDay*a.day;
for (const d of [90, 120, 200]) console.log(`projected day ${d}: packed about ${Math.round((fixed + perDay*d)/100)/10} KB, on the device about ${Math.round((fixed + perDay*d)*2/100)/10} KB`);
console.log(`fixed part ${Math.round(fixed)} B, ${Math.round(perDay)} B a day`);
console.log(JSON.stringify(rows));
console.log(bad ? 'FAIL: a packed record did not replay to the end owners' : 'PASS: every packed record replays to the owners at its end'); process.exit(bad ? 1 : 0);
