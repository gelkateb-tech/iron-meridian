// REPLAYS IN ARCHIVES (docs/LOBBY.md 10.8), the data layer in Node with a fake device storage, and one real headless game of the nations world:
//   the record is written when a game ends (LOBBY.local.replayKeep after ended), kept under its own key with an index, and replays to the same
//   final owners as the end of the game (a real game: every day's frame equals the owners the game had that day); Archives entries made before
//   replays (no record) still load and answer "No replay for this game"; an old finished game whose full save is kept gets its record from that
//   save; when space is short the oldest records go first (never a game or an Archives entry), the newest stay, and the player is told once;
//   a new game makes room by dropping the oldest records; the budget (all records together under about 1 MB) holds.
// node .test/replays.js        (PASS/FAIL lines; exit 1 on any failure)
const path = require('path');
const { LOBBY, PAY_OFF, makeLocal } = require(path.join(__dirname, '..', 'lobby-data.js'));
let fails = 0; const ok = (k, v, info) => { if (!v) fails++; console.log(`${v ? 'PASS' : 'FAIL'}  ${k}${v ? '' : '  ' + JSON.stringify(info ?? null).slice(0, 300)}`); };
// a fake localStorage; cap: the most characters it holds (keys and values), beyond which setItem throws QuotaExceededError like a browser
const mkStore = (init = {}, cap = Infinity) => { const m = new Map(Object.entries(init)), size = () => { let n = 0; for (const [k, v] of m) n += k.length + v.length; return n; };
  return { get length(){ return m.size; }, key: i => [...m.keys()][i] ?? null, getItem: k => m.has(k) ? m.get(k) : null, removeItem: k => { m.delete(k); },
    setItem(k, v){ v = String(v); const old = m.has(k) ? k.length + m.get(k).length : 0; if (size() - old + k.length + v.length > cap){ const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; } m.set(k, v); }, map: m }; };
const KEYS = LOBBY.KEYS, T0 = Date.UTC(2026, 11, 4, 12);
// a small game in the save format: P provinces, three nations, `days` days of changes (S.rec.d as rules/tick.js recordStats writes it), then a part-day
function fakeGame(P = 400, days = 20, seed = 1, per = 12){ let r = seed; const rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) | 0) >>> 0)/4294967296;
  const own0 = Array.from({ length: P }, (_, p) => p % 7 === 0 ? -2 : p < P/3 ? 0 : p < 2*P/3 ? 1 : p % 5 === 0 ? -1 : 2), cur = own0.slice(), d = [], byDay = [own0.slice()];
  for (let k = 0; k < days; k++){ const df = []; for (let i = 0, n = 1 + Math.floor(rnd()*per); i < n; i++){ const p = Math.floor(rnd()*P); if (cur[p] === -2) continue; const o = Math.floor(rnd()*3); if (o !== cur[p]){ cur[p] = o; } }
    const last = byDay[byDay.length - 1]; for (let p = 0; p < P; p++) if (cur[p] !== last[p]) df.push(p, cur[p]); d.push(df); byDay.push(cur.slice()); }
  const owner = cur.slice(); for (let p = 1; p < P; p += 37) if (owner[p] !== -2) owner[p] = 0;   // (changes after the last full day: the game ended mid-day)
  return { v: 4, seed, scn: 'world64', map: 1, hour: days*24 + 9, savedAt: T0, started: true, speed: 0, over: 'win', overReason: null,
    nations: [{ id: 0, name: 'Germany', color: '#333333', alive: true, tech: {} }, { id: 1, name: 'France', color: '#0000ff', alive: true }, { id: 2, name: 'Spain', color: '#ff0000', alive: true }],
    own0, owner, rec: { last: byDay[byDay.length - 1].slice(), d }, hist: [{ d: 1, n: [[50, 3, 10, 5], [40, 2, 9, 5], [10, 1, 3, 2]] }], stats: { taken: 4 }, byDay }; }
const end = (A, id, s, at) => { const rec = LOBBY.recordOf(s, id, { keptSave: null, now: at }); A.local.ended(id, rec); return A.local.replayKeep(id, LOBBY.replayOf(s)); };
(async () => { if (process.argv[2] === "sizes"){ for (const [P, d, per] of [[2000, 150, 120], [3000, 300, 600]]) console.log(P, d, per, JSON.stringify(LOBBY.replayOf(fakeGame(P, d, 1, per))).length); return; }
  // ---- the packed record: round trip, every day, the end
  const g = fakeGame(), rec = LOBBY.replayOf(g), F = LOBBY.replayFrames(JSON.parse(JSON.stringify(rec)));
  ok('replayOf packs a game: version 1, the map, provinces, days, nations, and only characters JSON keeps as they are', rec && rec.v === 1 && rec.map === 1 && rec.p === 400 && rec.days === 20 && rec.n.length === 3 && !/["\\`]/.test(rec.o + rec.d + rec.e), rec && { v: rec.v, p: rec.p, days: rec.days });
  ok('every day of the replay shows the owners the game had that day', F && g.byDay.every((own, k) => LOBBY.replayOwners(F, k).every((o, p) => o === own[p])));
  ok('the last frame is the end of the game (the part-day after the last full day): the same owners as the game at its end', F && F.end && F.frames.length === 21 && LOBBY.replayOwners(F, F.frames.length).every((o, p) => o === g.owner[p]));
  ok('a game with no record (an old save, before day 1) gives no replay; a damaged record is refused, not shown wrong', LOBBY.replayOf(Object.assign({}, g, { rec: undefined })) === null && LOBBY.replayFrames({ v: 1, p: 400, o: '!!', d: '' }) === null && LOBBY.replayFrames({ v: 2 }) === null && LOBBY.replayFrames(Object.assign({}, rec, { d: rec.d + ',~' })) === null);
  { const big = Object.assign({}, g, { nations: Array.from({ length: 120 }, (_, i) => ({ id: i, name: 'N' + i, color: '#123456' })), own0: g.own0.map((o, p) => o === 2 ? 100 + p % 20 : o), owner: g.owner.map((o, p) => o === 2 ? 119 : o), rec: { d: [[5, 110, 4000 % 400, 99]] } });
    const Fb = LOBBY.replayFrames(LOBBY.replayOf(big)); ok('nation numbers past 42 and big jumps between provinces pack and unpack (two-character numbers)', Fb && LOBBY.replayOwners(Fb, Fb.frames.length).every((o, p) => o === big.owner[p]) && Fb.own0.every((o, p) => o === big.own0[p])); }
  // ---- kept when a game ends; listed; old entries
  let st = mkStore(), now = T0; const A = makeLocal(); A.init({ store: st, now: () => now }); LOBBY.use({ data: A, pay: PAY_OFF });
  // an Archives entry from before replays (no record, no kept save): it must still load
  st.setItem(KEYS.archive, JSON.stringify({ v: 1, list: [{ id: 'Lold', ended: T0 - 9e8, days: 40, map: 'world64', nation: { name: 'Brazil', color: '#0a0' }, result: 'lost', vp: 10, place: 3, of: 12, xp: null, tiles: { days: 40 }, chart: [1, 2], standings: [], keptSave: null }] }));
  const w = end(A, 'Lnew', g, now);
  ok('the record is written when the game ends: its own key, in the index, its size', w.ok && w.size > 0 && !!st.getItem('iron-meridian-replay-Lnew') && JSON.parse(st.getItem('iron-meridian-replays')).list.some(e => e.id === 'Lnew' && e.days === 20 && e.size === w.size), w);
  const r1 = await LOBBY.replay('Lnew'); ok('LOBBY.replay gives the record back, and it replays to the end owners', r1.ok && LOBBY.replayOwners(LOBBY.replayFrames(r1.replay), 21).every((o, p) => o === g.owner[p]));
  const AR = await LOBBY.archives(); ok('Archives still lists both games, the old one first-class (the record changes no Archives entry)', AR.length === 2 && AR[0].id === 'Lnew' && AR[1].id === 'Lold' && !('replay' in (await LOBBY.archive('Lnew'))), AR.map(a => a.id));
  let RL = await LOBBY.replayList(); const rn = RL.list.find(x => x.id === 'Lnew'), ro = RL.list.find(x => x.id === 'Lold');
  ok('replayList: the new game\'s Replay enabled; the old entry greyed with "No replay for this game."', rn.enabled && !ro.enabled && ro.why === 'no-replay' && ro.text === 'No replay for this game.' && RL.notice === null, RL);
  const r0 = await LOBBY.replay('Lold'); ok('the old entry: LOBBY.replay refuses with the same text, and its sheet still loads', !r0.ok && r0.text === 'No replay for this game.' && (await LOBBY.archive('Lold')).ok === true);
  // an old finished autosave (the last finished game before this build): its record is made from its kept full save
  { const s2 = mkStore({ [KEYS.save]: JSON.stringify(Object.assign(fakeGame(300, 8, 5), { byDay: undefined })) }); const B = makeLocal(); B.init({ store: s2, now: () => now }); LOBBY.use({ data: B });
    const L2 = await LOBBY.replayList(), id = (await LOBBY.archives())[0].id, rb = await LOBBY.replay(id);
    ok('an old finished autosave: Replay enabled, its record made from the kept save and then kept', L2.list[0].enabled && rb.ok && rb.replay.days === 8 && !!s2.getItem('iron-meridian-replay-' + id), L2); }
  // ---- storage full: the oldest records go first, never an entry; told once
  { const s3 = mkStore({}, 8e4); const C = makeLocal(); C.init({ store: s3, now: () => now }); LOBBY.use({ data: C });
    const games = [1, 2, 3, 4, 5, 6, 7, 8].map(i => fakeGame(2000, 150, i, 120)), size = JSON.stringify(LOBBY.replayOf(games[0])).length;
    for (let i = 0; i < games.length; i++) end(C, 'G' + i, games[i], T0 + i*864e5);
    const L3 = await LOBBY.replayList(), on = L3.list.filter(x => x.enabled).map(x => x.id), off = L3.list.filter(x => !x.enabled).map(x => x.id);
    ok(`a full device (${Math.round(8e4/1024)} K characters, records of ${Math.round(size/1024)} K): the newest games keep their records, the oldest lost theirs`, on.length >= 2 && off.length >= 1 && on.includes('G7') && Math.min(...on.map(s => +s.slice(1))) > Math.max(...off.map(s => +s.slice(1))), { on, off });
    ok('no Archives entry is ever dropped', (await LOBBY.archives()).length === 8);
    ok('a dropped record: greyed with its reason, and LOBBY.replay says the same', L3.list.filter(x => !x.enabled).every(x => x.why === 'replay-dropped' && /make room/.test(x.text)) && (await LOBBY.replay(off[0])).text === LOBBY.RP_TEXT.dropped);
    ok('the player is told once: a notice, then none after it was shown', L3.notice === LOBBY.RP_TEXT.notice && (await LOBBY.replayTold()).ok && (await LOBBY.replayList()).notice === null);
    // a game whose save fails for want of space: the page frees the oldest record (LOBBY.local.replayFree) and saves again
    const before = (await LOBBY.replayList()).list.filter(x => x.enabled).length; ok('replayFree drops exactly the oldest kept record', C.local.replayFree() === true && (await LOBBY.replayList()).list.filter(x => x.enabled).length === before - 1 && !(await LOBBY.replayList()).list.find(x => x.id === on[on.length - 1]).enabled); }
  // a new game when space is short: the oldest records make room (a 1 MB game needs room under the 4.5 MB the lobby allows)
  { const s4 = mkStore(); s4.setItem('filler', 'x'.repeat(1.5e6)); const D = makeLocal(); D.init({ store: s4, now: () => now }); LOBBY.use({ data: D });
    for (let i = 0; i < 4; i++) end(D, 'H' + i, fakeGame(3000, 300, 20 + i, 600), T0 + i*864e5);
    const has = (await LOBBY.replayList()).list.filter(x => x.enabled).length, sg = await LOBBY.startGame({}), after = (await LOBBY.replayList()).list.filter(x => x.enabled).map(x => x.id);
    ok('Play now on a nearly full device: the oldest records make room and the game starts', has === 4 && sg.ok && after.length < 4 && after.includes('H3'), { has, sg, after }); }
  // the budget: all records together stay under about 1 MB (UTF-16 bytes, as the lobby counts space)
  { const s5 = mkStore(); const E = makeLocal(); E.init({ store: s5, now: () => now }); LOBBY.use({ data: E });
    for (let i = 0; i < 12; i++) end(E, 'K' + i, fakeGame(3000, 300, 40 + i, 600), T0 + i*864e5);
    const ix = JSON.parse(s5.getItem('iron-meridian-replays')), tot = ix.list.filter(e => !e.dropped).reduce((n, e) => n + e.size, 0);
    ok(`the budget: ${ix.list.filter(e => !e.dropped).length} records kept, ${Math.round(tot/1024)} KB together (at most 1 MB), the newest kept`, tot <= 1e6 && !ix.list.find(e => e.id === 'K11').dropped && ix.list.find(e => e.id === 'K0').dropped, { tot }); }
  // ---- a real game: the nations world, played by the rules in Node (tools/headless.js), ended, kept and replayed
  { const H = require(path.join(__dirname, '..', 'tools', 'headless.js')), R = new Function(H.SRCX)(), api = R.IM.api; api.useScenario('world64'); api.newGame(4242, 0, []); const S = api.S; S.started = true;
    const daily = [S.own0.slice()]; let wars = 0;
    for (let h = 0; h < 4*24 + 7; h++){ if (h === 12) for (const [a, b] of [[1, 2], [3, 4], [5, 6], [0, 7]]) if (api.declareWar(a, b)) wars++; for (let q = 0; q < api.BATTLE_Q; q++) api.tickQ(); if (S.hour % 24 === 0) daily.push(S.owner.slice()); }
    S.over = 'win'; const s = JSON.parse(api.saveJSON()), st6 = mkStore(), G6 = makeLocal(); G6.init({ store: st6, now: () => now }); LOBBY.use({ data: G6 });
    const w6 = end(G6, 'Lreal', s, now), F6 = LOBBY.replayFrames((await LOBBY.replay('Lreal')).replay);
    ok(`a real game (nations world, ${s.nations.length} nations, ${s.owner.length} provinces, ${wars} wars, 4 days and 7 hours): kept, ${w6.size} bytes on the device`, w6.ok && F6 && F6.days === 4 && F6.nations.length === s.nations.length);
    ok('the real game replays day by day to the owners it had, and ends on the owners at its end', daily.every((own, k) => LOBBY.replayOwners(F6, k).every((o, p) => o === own[p])) && LOBBY.replayOwners(F6, F6.frames.length).every((o, p) => o === s.owner[p])); }
  console.log(fails ? `FAILED (${fails})` : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
