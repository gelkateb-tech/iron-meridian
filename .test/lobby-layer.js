// The lobby's data layer (lobby-data.js; docs/LOBBY.md 9 and docs/ONLINE-SERVER.md 16), in Node with a fake device storage, no page:
//   every call answers with the fields the screens read; every greyed item carries a reason (why + text); the payments-off adapter refuses everything;
//   old saves (the autosave and the three slots) are adopted where they are, nothing copied, renamed or deleted; an unreadable save stays as it is;
//   the 3-game limit and the space check; the archive keeps only the last finished game's full save; deals: 24 h countdown, "No thanks" for 24 h;
//   the file itself never touches the page (no document, window or localStorage in it) and never calls out (no fetch, XMLHttpRequest or WebSocket).
// node .test/lobby-layer.js        (PASS/FAIL lines; exit 1 on any failure. Named -layer: tools/mkpage.sh copies the root lobby-data.js into .test/)
const fs = require('fs'), path = require('path');
const SRC = fs.readFileSync(path.join(__dirname, '..', 'lobby-data.js'), 'utf8');
const { LOBBY, LOBBY_LOCAL, PAY_OFF, makeLocal } = require(path.join(__dirname, '..', 'lobby-data.js'));
let fails = 0; const ok = (k, v, info) => { if (!v) fails++; console.log(`${v ? 'PASS' : 'FAIL'}  ${k}${v ? '' : '  ' + JSON.stringify(info ?? null).slice(0, 300)}`); };
const mkStore = (init = {}) => { const m = new Map(Object.entries(init));
  return { get length(){ return m.size; }, key: i => [...m.keys()][i] ?? null, getItem: k => m.has(k) ? m.get(k) : null, removeItem: k => { m.delete(k); }, clear: () => m.clear(),
    setItem(k, v){ m.set(k, String(v)); }, map: m }; };
// a small save in the game's format (rules/state.js saveJSON, v:4): the fields the lobby reads
const save = o => JSON.stringify(Object.assign({ v: 4, seed: 77, scn: 'world64', hour: 50, savedAt: 1.79e12, started: true, speed: 0,
  nations: [{ id: 0, name: 'Germany', color: '#333', alive: true }, { id: 1, name: 'France', color: '#00f', alive: true }, { id: 2, name: 'Spain', color: '#f00', alive: true }],
  owner: [0, 0, 1, 2, 0, 1], hist: [{ d: 1, n: [[30, 3, 10, 5], [40, 2, 9, 5], [10, 1, 3, 2]] }, { d: 2, n: [[50, 3, 10, 5], [40, 2, 9, 5], [10, 1, 3, 2]] }],
  unread: { 1: 2 }, offers: [{ from: 2 }], decl: [], mute: {}, stats: { taken: 4, unitsKilled: 9, unitsLost: 3 } }, o || {}));
const KEYS = LOBBY.KEYS, T0 = Date.UTC(2026, 11, 4, 12);
(async () => {
  // ---- the file: no page, no network
  ok('lobby-data.js never touches the page (no document, window. or localStorage in the code)', !/\bdocument\b|\bwindow\.|\blocalStorage\b/.test(SRC.replace(/\/\/[^\n]*/g, '')));
  ok('lobby-data.js never calls out (no fetch, XMLHttpRequest, WebSocket, sendBeacon, EventSource)', !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(SRC));
  ok('lobby-data.js holds no key or secret', !/api[_-]?key|secret|sk_live|pk_live/i.test(SRC));
  // ---- a new player
  let st = mkStore(), now = T0; const A = makeLocal(); A.init({ store: st, now: () => now }); LOBBY.use({ data: A, pay: PAY_OFF });
  ok('a new device is a new player', LOBBY.isNewPlayer() === true);
  const s0 = await LOBBY.status(); ok('status: offline, not signed in, payments off', s0.online === false && s0.signedIn === false && s0.payments === false, s0);
  const pr = await LOBBY.profile(); ok('profile: name Commander, the rank placeholder (Recruit, level 1, 0 of 50 XP), an empty record', pr.name === 'Commander' && pr.rank.name === 'Recruit' && pr.rank.level === 1 && pr.rank.xp === 0 && pr.rank.xpNext === 50 && /<svg/.test(pr.rank.insignia(24)) && pr.record.games === 0 && pr.record.best === null, pr);
  // (XP and ranks, 2026-12-04: rankOf reads the XP profile now. Without rank-insignia.js loaded, as here, it is Recruit for everyone; no profile or an old one: 0 XP, level 1)
  ok('rankOf: no profile, or one from before XP, is Recruit level 1 with 0 XP', [null, {}, { name: 'Commander' }].every(P => (r => r.name === 'Recruit' && r.level === 1 && r.xp === 0)(LOBBY.rankOf(P))));
  const w = await LOBBY.wallet(); ok('wallet: 0 gold, no subscription', w.gold === 0 && w.sub === null, w);
  const se = await LOBBY.seasons(); ok('seasons: inactive with a reason', se.active === false && se.enabled === false && se.why && se.text, se);
  const nw = await LOBBY.news(); ok('news: three posts with date, title, text and picture', nw.length === 3 && nw.every(n => n.date && n.title && n.text && n.image), nw);
  ok('setName: 3 to 20 characters', (await LOBBY.setName('ab')).ok === false && (await LOBBY.setName('Iron Fox')).ok === true && (await LOBBY.profile()).name === 'Iron Fox');
  ok('visit writes the lobby record: no longer a new player', (await LOBBY.visit({ tipsDone: true })) && LOBBY.isNewPlayer() === false && JSON.parse(st.getItem(KEYS.lobby)).firstVisit === T0);
  // ---- open games: samples only, all greyed with a reason; the filters
  const og = await LOBBY.openGames({}); ok('openGames: four samples, a note, every one greyed with why "offline" and its text', og.list.length === 4 && og.sample && /coming soon/.test(og.note) && og.list.every(g => g.enabled === false && g.why === 'offline' && g.text && g.seats && g.day && g.speed && g.joinEnds > now), og.list);
  const n = async f => (await LOBBY.openGames(f)).list.length;
  ok('filters: speed 4x 1, 1x 2, 2x 1; players up to 10: 0, 11 to 30: 1, 31 to 68: 3; 1x and 31 to 68: 2', await n({ speed: '4' }) === 1 && await n({ speed: '1' }) === 2 && await n({ speed: '2' }) === 1 && await n({ players: 'small' }) === 0 && await n({ players: 'mid' }) === 1 && await n({ players: 'big' }) === 3 && await n({ speed: '1', players: 'big' }) === 2);
  ok('joinGame and createGame refuse with a reason and change nothing', await (async () => { const b = JSON.stringify([...st.map]); const j = await LOBBY.joinGame('S-1'), c = await LOBBY.createGame({}); return j.ok === false && j.why === 'offline' && j.text && c.ok === false && c.why === 'sub-needed' && c.text && JSON.stringify([...st.map]) === b; })());
  ok('signIn and signOut refuse with a reason', (await LOBBY.signIn('email')).ok === false && (await LOBBY.signIn('email')).text && (await LOBBY.signOut()).ok === false);
  // ---- the shop: every item greyed with a reason; payments-off refuses
  const C = await LOBBY.shopCatalogue();
  ok('shopCatalogue: six gold packs $1.99..$119.99, 2,750..225,000 gold, ribbons 0/0/0/15/20/35, "Best offer" on the last', C.gold.length === 6 && C.gold[0].price.text === '$1.99' && C.gold[5].price.text === '$119.99' && C.gold.map(g => g.gold).join() === '2750,8300,18000,40000,100000,225000' && C.gold.map(g => g.bonus).join() === '0,0,0,15,20,35' && C.gold.filter(g => g.best).map(g => g.id).join() === 'gold-6' && C.gold.every(g => g.gold > 0 && g.image), C.gold.map(g => g.price.text));
  ok('War Cabinet (the owner\'s name, no longer a proposal), 30/60/186/365 days at $7.99/$11.99/$23.99/$39.99, "Best offer" on 365, eight perks', C.sub.name === 'War Cabinet' && LOBBY.SUB_NAME === 'War Cabinet' && C.sub.proposal === false && C.sub.list.map(s => s.days + ':' + s.price.text).join() === '30:$7.99,60:$11.99,186:$23.99,365:$39.99' && C.sub.list.filter(s => s.best).map(s => s.days).join() === '365' && C.sub.perks.length === 8, C.sub);
  const greyed = [...C.gold, ...C.sub.list, C.restore, C.manage];
  ok('every buy button, Restore and Manage greyed with why "payments-off" and its text', greyed.every(x => x.enabled === false && x.why === 'payments-off' && x.text === LOBBY.TEXT['payments-off']));
  ok('gold "?" text, Command Pass and Looks: later, with their lines', C.goldText && Object.keys(C.goldText).length && C.pass.text && C.pass.line && C.looks.text && C.looks.line);
  for (const [k, f] of [['startPurchase', () => LOBBY.startPurchase('gold-1')], ['restorePurchases', () => LOBBY.restorePurchases()], ['manageSubscription', () => LOBBY.manageSubscription()]]){ const r = await f(); ok(`PAY_OFF.${k} refuses: payments-off`, r.ok === false && r.why === 'payments-off' && r.text, r); }
  ok('every refusal text the screens can show exists', ['offline', 'server', 'payments-off', 'sub-needed', 'accounts', 'limit', 'storage-full'].every(k => typeof LOBBY.TEXT[k] === 'string' && LOBBY.TEXT[k].length > 5));
  // ---- the War Cabinet: per 30 days and the saving; the gold packs have no placeholder label; a purchase ADDS days (a fake store that says "done")
  ok('War Cabinet: the price per 30 days and the saving against 30 days', C.sub.list.map(x => x.per30.text + '/' + x.save).join() === '$7.99/0,$6.00/25,$3.87/52,$3.29/59', C.sub.list.map(x => x.per30.text + '/' + x.save));
  ok('gold packs carry no placeholder label or line', C.gold.every(g => !g.placeholder) && !C.goldPlaceholder, C.goldPlaceholder);
  ok('the perks list names the War Cabinet perks in the game and the free ones', C.sub.perks.some(q => q.title === 'Fire modes' && /Shoot on Sight/.test(q.text) && /Default and Hold Fire stay free/.test(q.text)) && C.sub.perks.some(q => /4 units and 4 buildings/.test(q.text)));
  { const now0 = now; let wh = 0; const offW = LOBBY.on('wallet', () => wh++); const FAKE = { startPurchase: id => ({ ok: true, status: 'done', productId: id }), restorePurchases: () => ({ ok: true }), manageSubscription: () => ({ ok: true }) };
    LOBBY.use({ data: A, pay: FAKE }); wh = 0;
    let r = await LOBBY.startPurchase('sub-30'); let w = await LOBBY.wallet();
    ok('a 30-day purchase: active, ends in 30 days, 30 days left', r.ok && w.sub && w.sub.active && w.sub.ends === now + 30*864e5 && w.sub.left === 30 && w.sub.name === 'War Cabinet', w);
    r = await LOBBY.startPurchase('sub-60'); w = await LOBBY.wallet(); ok('a second purchase ADDS its days to the end date (30 + 60 = 90)', w.sub.ends === now + 90*864e5 && w.sub.left === 90, w);
    ok('LOBBY.warCabinet() gives the active one', (await LOBBY.warCabinet()).ends === w.sub.ends);
    now += 91*864e5; w = await LOBBY.wallet(); ok('after its end: not active, kept as ended', w.sub && w.sub.active === false && w.sub.left === 0 && (await LOBBY.warCabinet()) === null, w);
    r = await LOBBY.startPurchase('sub-30'); w = await LOBBY.wallet(); ok('bought again after it ended: 30 days from now (not from the old end)', w.sub.active && w.sub.ends === now + 30*864e5, w);
    r = await LOBBY.startPurchase('gold-1'); ok('a gold pack cannot be granted (no gold yet)', r.grant && r.grant.ok === false && (await LOBBY.wallet()).gold === 0, r);
    ok('each purchase tells the screens (wallet)', wh >= 4, wh);
    // the Dev Build switch: on (30 days, marked dev) and off
    await LOBBY.devSub(false); ok('Dev Build switch off: no War Cabinet', (await LOBBY.wallet()).sub === null);
    await LOBBY.devSub(true); w = await LOBBY.wallet(); ok('Dev Build switch on: 30 days, marked as the dev switch', w.sub.active && w.sub.dev === true && w.sub.left === 30, w);
    await LOBBY.devSub(false); offW(); LOBBY.use({ data: A, pay: PAY_OFF }); now = now0; }
  { const pub = SRC.replace(/\/\*@DEV\*\/[\s\S]*?\/\*@ENDDEV\*\//g, '');   // (what tools/build.js does for the public build)
    ok('the public build has no Dev Build War Cabinet switch (devSub is only inside /*@DEV*/ blocks)', /devSub/.test(SRC) && !/devSub/.test(pub)); }
  // the War Cabinet deal: only after a finished game, only for a player who never had it; first 30 days $3.99, 48 h
  { const st2 = mkStore(), B2 = makeLocal(); let t2 = T0; B2.init({ store: st2, now: () => t2 });
    ok('War Cabinet deal: not for a new player (no finished game)', !B2.deals().some(d => d.id === 'deal-sub'));
    st2.setItem(KEYS.archive, JSON.stringify({ v: 1, list: [{ id: 'x', result: 'lost', ended: T0 }] }));
    const d = B2.deals().find(x => x.id === 'deal-sub'); ok('after a finished game: the War Cabinet deal, $3.99, 48 h, greyed (payments off)', d && d.price.text === '$3.99' && d.ends === t2 + 2*864e5 && d.enabled === false, d);
    ok('neither the gold deal nor the War Cabinet deal is marked as a placeholder', B2.deals().find(x => x.id === 'deal-gold').placeholder === false && d.placeholder === false);
    B2.dealSeen('deal-sub', 'shown'); t2 += 3*864e5; ok('once its 48 h are over it never comes back', !B2.deals().some(x => x.id === 'deal-sub'));
    const st3 = mkStore({ [KEYS.archive]: JSON.stringify({ v: 1, list: [{ id: 'x', result: 'won', ended: T0 }] }) }), B3 = makeLocal(); B3.init({ store: st3, now: () => T0 }); B3.grant('sub-30');
    ok('not for a player who has had the War Cabinet', !B3.deals().some(x => x.id === 'deal-sub')); }
  // ---- deals: shown, the 24 h countdown, "No thanks" for 24 h, a new one a week later
  let D = await LOBBY.deals('menu'); ok('deals: the gold week sample, greyed with its reason, ends in 24 h', D.length === 1 && D[0].id === 'deal-gold' && D[0].enabled === false && D[0].why === 'payments-off' && D[0].text && D[0].ends === now + 864e5, D);
  await LOBBY.dealSeen('deal-gold', 'shown'); now += 3600e3; D = await LOBBY.deals('menu'); ok('deals: the countdown keeps its first-shown time', D.length === 1 && D[0].ends === T0 + 864e5);
  await LOBBY.dealSeen('deal-gold', 'dismissed'); now += 3600e3; ok('deals: "No thanks" hides it', (await LOBBY.deals('menu')).length === 0);
  now += 24*3600e3; ok('deals: after its 24 h it is gone until a week after it was first shown', (await LOBBY.deals('menu')).length === 0);
  now = T0 + 8*864e5; ok('deals: a week later a new one may come', (await LOBBY.deals('menu')).length === 1);
  // ---- local games: start, save, the 3-game limit, the space check, My Games, open, delete
  now = T0; st = mkStore({ [KEYS.lobby]: JSON.stringify({ v: 1, tipsDone: true }) }); const B = makeLocal(); B.init({ store: st, now: () => now }); LOBBY.use({ data: B });
  ok('My Games empty', (await LOBBY.myGames()).length === 0);
  const g1 = await LOBBY.startGame({}); ok('startGame: an id and its own key; nothing written before the first save', g1.ok && /^L/.test(g1.gameId) && g1.key === KEYS.game(g1.gameId) && !st.getItem(g1.key) && (await LOBBY.myGames()).length === 0, g1);
  const meta = d => LOBBY.gameMeta(JSON.parse(d), 400);
  const put = (g, o) => { const d = save(o); st.setItem(g.key, d); LOBBY.local.saved(g.gameId, g.key, meta(d), true); };
  put(g1, { hour: 50 });
  let my = await LOBBY.myGames(); const m1 = my[0];
  ok('the first save makes the entry: map, nation, day, VP, rank, unread, seats, local, Continue enabled', my.length === 1 && m1.id === g1.gameId && m1.map.name === 'World War III' && m1.nation.name === 'Germany' && m1.day === 3 && m1.vp === 3 && m1.vpNeed === 400 && m1.place === 1 && m1.of === 3 && m1.unread === 3 && m1.seats.total === 3 && m1.local && m1.enabled && !m1.why && m1.need && typeof m1.need.reason === 'string', m1);
  const o1 = await LOBBY.openGame(g1.gameId); ok('openGame: the save from its own key', o1.ok && o1.mode === 'local' && o1.key === g1.key && o1.save.hour === 50, o1.ok);
  const g2 = await LOBBY.startGame({}); now += 1000; put(g2, { seed: 78, hour: 30, unread: {}, offers: [], decl: [{ by: 1, to: 0 }] });
  const g3 = await LOBBY.startGame({}); now += 1000; put(g3, { seed: 79, hour: 20, unread: {}, offers: [] });
  my = await LOBBY.myGames(); ok('"needs me most": a war declared on me first, then offers and messages, then the rest', my.map(g => g.id).join() === [g2.gameId, g1.gameId, g3.gameId].join() && my[0].need.level === 5 && /War declared/.test(my[0].need.reason), my.map(g => [g.id, g.need]));
  const g4 = await LOBBY.startGame({}); ok('the limit: a fourth game is refused with its reason', g4.ok === false && g4.why === 'limit' && g4.text, g4);
  const dl = await LOBBY.deleteGame(g3.gameId); ok('deleteGame: the key and the entry go; a "left" record stays in Archives', dl.ok && !st.getItem(g3.key) && (await LOBBY.myGames()).length === 2 && (await LOBBY.archives())[0].result === 'left', await LOBBY.archives());
  ok('a game left early does not count in the record', (await LOBBY.profile()).record.games === 0);
  // the space check: a nearly full device
  st.setItem('other-site-thing', 'x'.repeat(1.9e6)); const gs = await LOBBY.startGame({}); ok('space: refused with "storage-full" when a new game would not fit', gs.ok === false && gs.why === 'storage-full' && gs.text, gs); st.removeItem('other-site-thing');
  // a failed save: marked on the entry, nothing lost
  LOBBY.local.saved(g1.gameId, g1.key, null, false); ok('a failed save is marked on its entry (day)', (await LOBBY.myGames()).find(g => g.id === g1.gameId).saveFailed === 3);
  put(g1, { hour: 60 }); ok('the next good save clears the mark', !(await LOBBY.myGames()).find(g => g.id === g1.gameId).saveFailed);
  // ---- a finished game: Archives with its stats; only the last finished game keeps its full save
  const rec = (id, result) => LOBBY.recordOf(JSON.parse(st.getItem(LOBBY.local.entry(id).key)), id, { result, vpNeed: 400, keptSave: LOBBY.local.entry(id).key, now });
  st.setItem(g1.key, save({ hour: 80, over: 'win' })); LOBBY.local.ended(g1.gameId, rec(g1.gameId, 'won'));
  let ar = await LOBBY.archives(); ok('a finished game goes to Archives: result, VP, placing, XP "—" (null), days, its save kept', ar[0].id === g1.gameId && ar[0].result === 'won' && ar[0].vp === 3 && ar[0].place === 1 && ar[0].xp == null && ar[0].days === 4 && ar[0].keptSave === true, ar[0]);
  const r1 = await LOBBY.archive(g1.gameId); ok('archive(id): the 8 tiles, the chart, the standings', r1.ok && ['days', 'taken', 'unitsKilled', 'unitsLost', 'peakArmy', 'techs', 'rareRes', 'bestRank'].every(k => k in r1.tiles) && Array.isArray(r1.chart) && r1.standings.length >= 3, r1);
  ok('it left My Games', !(await LOBBY.myGames()).some(g => g.id === g1.gameId));
  ok('the profile record counts it (1 game, 1 won, best placing 1)', (p => p.record.games === 1 && p.record.won === 1 && p.record.best === 1)(await LOBBY.profile()));
  const ks = await LOBBY.archiveSave(g1.gameId); ok('archiveSave: the kept full save', ks.ok && ks.save.over === 'win');
  st.setItem(g2.key, save({ seed: 78, hour: 90, over: 'lose', nations: [{ id: 0, name: 'Germany', alive: false }, { id: 1, name: 'France', alive: true }, { id: 2, name: 'Spain', alive: true }] }));
  LOBBY.local.ended(g2.gameId, rec(g2.gameId, 'defeated'));
  ar = await LOBBY.archives(); ok('a second finished game: its save kept, the older lobby-made one deleted (its record stays)', ar[0].keptSave && !ar.find(r => r.id === g1.gameId).keptSave && !st.getItem(g1.key) && (await LOBBY.archive(g1.gameId)).tiles, ar.map(r => [r.id, r.keptSave]));
  ok('archiveSave for an older game says why', (r => r.ok === false && /last finished game/.test(r.text))(await LOBBY.archiveSave(g1.gameId)));
  // ---- old saves: the autosave and the slots of master c39d20c's page, adopted where they are
  now = T0; const old = { [KEYS.save]: save({ seed: 5, hour: 100, savedAt: 1.79e12 + 9 }), [KEYS.slot(1)]: save({ seed: 5, hour: 70, savedAt: 1.79e12 }), [KEYS.slot(3)]: '{not json', 'iron-meridian-tutorial': 'done', 'iron-meridian-settings': '{"sfx":1}' };
  st = mkStore(old); const before = JSON.stringify([...st.map]); const Cc = makeLocal(); Cc.init({ store: st, now: () => now }); LOBBY.use({ data: Cc });
  ok('a device with an old save is not a new player', LOBBY.isNewPlayer() === false);
  my = await LOBBY.myGames(); const byId = Object.fromEntries(my.map(g => [g.id, g]));
  ok('old saves: the autosave and each slot become My Games entries (A-save, A-slot1, A-slot3)', my.length === 3 && byId['A-save'] && byId['A-slot1'] && byId['A-slot3'], my.map(g => g.id));
  ok('old saves: they keep their keys (iron-meridian-save-v5, iron-meridian-slot-1)', byId['A-save'].key === KEYS.save && byId['A-slot1'].key === KEYS.slot(1));
  ok('old saves: the slot of the same game is marked as a saved copy', byId['A-slot1'].copyOf === 'A-save' && !byId['A-save'].copyOf);
  ok('old saves: an unreadable slot stays, greyed with a reason', byId['A-slot3'].bad && byId['A-slot3'].enabled === false && byId['A-slot3'].why);
  ok('old saves: the autosave is the current game (the main menu card)', LOBBY.local.cur() === 'A-save');
  ok('old saves: nothing copied, renamed or deleted (only the index written)', (() => { const m = new Map(st.map); m.delete(KEYS.index); return JSON.stringify([...m]) === before; })());
  ok('old saves: openGame("A-save") gives the save exactly', (await LOBBY.openGame('A-save')).save.hour === 100);
  ok('old saves: the start limit counts only lobby-made games (old saves do not block a new game)', (await LOBBY.startGame({})).ok === true);
  // a finished old autosave: archived with its stats, the save never deleted
  st = mkStore({ [KEYS.save]: save({ seed: 6, hour: 200, over: 'win' }) }); const Dd = makeLocal(); Dd.init({ store: st, now: () => now }); LOBBY.use({ data: Dd });
  ok('a finished old autosave goes to Archives, and its save is kept where it is', (await LOBBY.archives()).length === 1 && (await LOBBY.archives())[0].result === 'won' && (await LOBBY.myGames()).length === 0 && !!st.getItem(KEYS.save));
  // the index can always be rebuilt from the keys
  st.setItem(KEYS.index, '{broken'); const Ee = makeLocal(); Ee.init({ store: st, now: () => now }); LOBBY.use({ data: Ee }); ok('a broken index is rebuilt from the keys', (await LOBBY.myGames()).length === 0 && (await LOBBY.archives()).length === 1);
  // a lobby game whose save is on the device but not in the index (index lost, broken, or not written on a full device) comes back from its key
  st = mkStore({ [KEYS.game('Lx1')]: save({ seed: 9, hour: 77 }) }); st.setItem(KEYS.index, '{broken'); const Ff = makeLocal(); Ff.init({ store: st, now: () => now }); LOBBY.use({ data: Ff });
  ok('a broken index: a lobby game saved under its own key is still in My Games', (await LOBBY.myGames()).some(g => g.id === 'Lx1' && g.day === 4));
  st.setItem(KEYS.index, JSON.stringify({ v: 1, cur: null, list: [] })); const Gg = makeLocal(); Gg.init({ store: st, now: () => now }); LOBBY.use({ data: Gg });
  ok('an index that misses a game: the game is added back', (await LOBBY.myGames()).some(g => g.id === 'Lx1') && JSON.parse(st.getItem(KEYS.index)).list.some(e => e.id === 'Lx1'));
  // an old save that turns up after the index was written (an old page opened again): adopted at the next start
  st = mkStore(); const Ii = makeLocal(); Ii.init({ store: st, now: () => now }); LOBBY.use({ data: Ii }); await LOBBY.myGames();
  st.setItem(KEYS.save, save({ seed: 31, hour: 90 })); const Jj = makeLocal(); Jj.init({ store: st, now: () => now }); LOBBY.use({ data: Jj });
  ok('an old autosave written after the index exists is adopted at the next start', (await LOBBY.myGames()).some(g => g.id === 'A-save' && g.day === 4));
  // a save that fails (storage full or blocked): never silent, and the screens never break
  st = mkStore(); const Hh = makeLocal(); Hh.init({ store: st, now: () => now }); LOBBY.use({ data: Hh });
  Hh.local.saved('Lnew', KEYS.game('Lnew'), LOBBY.gameMeta(JSON.parse(save({ hour: 30 }))), false);
  let fl = (await LOBBY.myGames()).find(g => g.id === 'Lnew');
  ok('a new game whose first save fails: listed with its nation and "never saved" (saveFailed 0)', fl && fl.nation.name === 'Germany' && fl.saveFailed === 0, fl);
  Hh.local.saved('Lnew', KEYS.game('Lnew'), LOBBY.gameMeta(JSON.parse(save({ hour: 50 }))), true);
  Hh.local.saved('Lnew', KEYS.game('Lnew'), LOBBY.gameMeta(JSON.parse(save({ hour: 150 }))), false);
  Hh.local.saved('Lnew', KEYS.game('Lnew'), LOBBY.gameMeta(JSON.parse(save({ hour: 200 }))), false);
  fl = (await LOBBY.myGames()).find(g => g.id === 'Lnew');
  ok('later failed saves: "not saved since" the day of the last save that worked (day 3), the figures of that save', fl.saveFailed === 3 && fl.day === 3, fl);
  Hh.local.saved('Lnew', KEYS.game('Lnew'), LOBBY.gameMeta(JSON.parse(save({ hour: 210 }))), true);
  fl = (await LOBBY.myGames()).find(g => g.id === 'Lnew'); ok('a save that works again clears the warning', fl.saveFailed === null && fl.day === 9, fl);
  // ---- events: the screens listen
  let heard = 0; const off = LOBBY.on('games', () => heard++); LOBBY.use({ data: LOBBY_LOCAL }); off(); ok('LOBBY.use tells the screens (games, wallet, profile)', heard === 1);
  console.log(fails ? `FAILED (${fails})` : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
