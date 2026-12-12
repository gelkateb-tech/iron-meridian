// The lobby's data layer (docs/LOBBY.md section 9): every screen outside the game reads and changes its data ONLY through LOBBY.
// No DOM here and no game state (S): the page passes in what it needs (LOBBY.init({store}) and the three page hooks in LOBBY.local).
// Two adapters with the same calls and the same answers:
//   data:     LOBBY_LOCAL today (this device: the storage the page hands in, and the saves); a server adapter later (HTTPS and one live channel)
//   payments: PAY_OFF today (every call answers 'payments-off'); later the web (Stripe), iOS (StoreKit) or Android (Play Billing) adapter
// Going online means one line at start-up, LOBBY.use({data:SERVER, pay:PAY_WEB}); no screen changes.
// Every call returns a promise of plain data. An expected refusal is an answer, never an exception: {ok:false, why, text}. Every list item and
// every button carries its own enabled and why, so the screens grey out what the data says, with the data's reason.
(function(root){
'use strict';

const KEYS = {save:'iron-meridian-save-v5', slot:i => 'iron-meridian-slot-' + i, game:id => 'iron-meridian-game-' + id, gamePre:'iron-meridian-game-',
  index:'iron-meridian-games', archive:'iron-meridian-archive', lobby:'iron-meridian-lobby', profile:'iron-meridian-profile',
  ach:'iron-meridian-ach', settings:'iron-meridian-settings', tut:'iron-meridian-tutorial'};
const LIMIT_GAMES = 3, SPACE_MAX = 4.5e6, GAME_ROOM = 1e6, ARCH_MAX = 300, DAY_MS = 864e5;
const RP_KEYS = {index:'iron-meridian-replays', rec:id => 'iron-meridian-replay-' + id}, RP_MAX = 1e6;   // the replay records (docs/LOBBY.md 10.8): at most about 1 MB together
const TEXT = {
  offline:'Multiplayer coming soon.',
  server:'Needs the server.',
  'payments-off':'Payments are not connected yet.',
  'sub-needed':'A War Cabinet perk. Needs the server.',
  'accounts':'Accounts come with multiplayer.',
  limit:'You have 3 games in progress on this device. Finish or delete one to start another.',
  'storage-full':'Not enough space on this device for another game. Delete a game in My Games.',
  closed:'Joining has closed.', full:'This game is full.', 'not-enough-gold':'Not enough gold.', pending:'Waiting for the store.',
  error:'Something went wrong.',
};
const refuse = (why, text) => ({ok:false, why, text:text || TEXT[why] || TEXT.error});

// ---- the rank (docs/LOBBY.md 2.4; docs/XP-RANKS-PROPOSAL.md f). Every rank, level, XP and insignia comes through rankOf(profile), the
// profile kept by the XP (xp.js through the page: xpProfile / xpPut below; {v, xp, mil, eco, win, wins, games}). No profile, or one from
// before XP (no xp field): Recruit, level 1, 0 XP, the next level at 50 XP. The levels and insignia come from rank-insignia.js
// (RankInsignia); where it is not loaded (a test in Node without it) the same Recruit with a plain olive stripe.
function rankOf(profile){
  const RI = root.RankInsignia, xp = profile && +profile.xp > 0 ? Math.floor(+profile.xp) : 0;
  if (!RI){ const r = {n:0, name:'Recruit', level:1, xp, xpLevel:0, xpNext:50, placeholder:true, mil:0, eco:0};
    r.insignia = (sz = 24) => `<svg class="lb-ins" width="${sz}" height="${sz}" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h16v15l-8 4-8-4z" fill="#3c4a2c" stroke="#a3b58a" stroke-width="1.2"/><path d="M7 10l5 3 5-3" fill="none" stroke="#dfe8c9" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    return r; }
  const level = RI.levelOf(xp), R = RI.rankOfLevel(level), top = level >= RI.MAX_LEVEL, nextR = RI.RANKS[R.i + 1] || null;
  const xpLevel = RI.levelXP(level), xpNext = top ? null : RI.levelXP(level + 1);
  return {n:R.i, name:R.name, level, xp, xpLevel, xpNext, top, frac:top ? 1 : (xp - xpLevel)/Math.max(1, xpNext - xpLevel), nextRank:nextR ? {name:nextR.name, xp:nextR.xp} : null,
    rankFrac:nextR ? (xp - R.xp)/Math.max(1, nextR.xp - R.xp) : 1, mil:profile && +profile.mil || 0, eco:profile && +profile.eco || 0, placeholder:false,
    insignia:(sz = 24) => RI.img(R.i, sz, 'lb-ins')};
}

// ---- one game's figures, from a save object (the live state or a parsed save: both have the same fields; docs/LOBBY.md 4.4).
// VP: see below (D20 changes only this function); rank from the last daily history row; unread = the in-game Diplomacy badge's count.
// (vpNow: the seat's VP as the rules count them, rules/state.js winHeld, when the game is open. From a save alone: the nations world counts
// victory points, a city its level (the save's clv) and any other land province 1; the classic world its land provinces)
function gameMeta(s, vpNeed, vpNow){
  if (!s || !Array.isArray(s.nations) || !s.nations[0]) return null;
  const me = s.nations[0], own = Array.isArray(s.owner) ? s.owner : [], clv = s.scn === 'world64' && Array.isArray(s.clv) ? s.clv : null;
  let vp = 0; for (let p = 0; p < own.length; p++) if (own[p] === 0) vp += clv && clv[p] > 0 ? clv[p] : 1;
  if (typeof vpNow === 'number') vp = vpNow;
  let place = null, of = null; const H = Array.isArray(s.hist) && s.hist.length ? s.hist[s.hist.length - 1] : null;
  if (H && Array.isArray(H.n)){ const alive = H.n.filter(Boolean); of = alive.length; const mine = H.n[0]; if (mine && me.alive !== false) place = 1 + alive.filter(r => r[0] > mine[0]).length; }
  const mute = s.mute || {}, muted = n => !!mute[n];
  let msgs = 0; for (const k in s.unread || {}) if (!muted(+k)) msgs += s.unread[k] || 0;
  let offers = 0; for (const o of s.offers || []) if (!muted(o.from)) offers++;
  for (const o of s.deals || []) if (o.to === 0 && !muted(o.from)) offers++;
  for (const o of (s.terr && s.terr.offers) || []) if (o.to === 0 && !muted(o.from)) offers++;
  const decl = (s.decl || []).filter(d => d.to === 0).length;
  const over = s.over || null, result = !over ? null : over === 'win' ? 'won' : me.alive === false ? 'defeated' : 'lost';
  return {day:Math.floor((s.hour || 0)/24) + 1, hour:s.hour || 0, vp, vpNeed:vpNeed || null, place, of, unread:msgs + offers + decl, decl, offers, msgs, over, result,
    reason:s.overReason || null, seed:s.seed, scn:s.scn || 'world', map:s.scn === 'world64' ? 'world64' : 'world', nation:{name:me.name, color:me.color},
    savedAt:s.savedAt || null};
}
// the "needs me most" level of a game (docs/LOBBY.md 4.2): 6 under attack (online), 5 war declared on me, 4 ended and not seen,
// 3 offers waiting, 2 unread messages, 1 the clock ran while away (online), 0 nothing waiting
function needOf(e){
  if (e.over && !e.endSeen) return {level:4, count:1, reason:'Ended: see the result'};
  if (e.decl) return {level:5, count:e.decl, reason:e.decl > 1 ? `${e.decl} war declarations on you` : 'War declared on you'};
  if (e.offers) return {level:3, count:e.offers, reason:e.offers > 1 ? `${e.offers} offers waiting` : '1 offer waiting'};
  if (e.msgs) return {level:2, count:e.msgs, reason:e.msgs > 1 ? `${e.msgs} unread messages` : '1 unread message'};
  return {level:0, count:0, reason:''};
}
const sortGames = L => L.sort((a, b) => b.need.level - a.need.level || b.need.count - a.need.count || (b.lastPlayed || 0) - (a.lastPlayed || 0));

// the kind of a finished game, for Stats and Archives: 'solo' or 'coalition' (a win), 'defeat' (lost or defeated), 'left'. Records from
// before XP have no win field: a win then is a coalition one if the game ended by coalition, else solo
const winKind = r => !r ? null : r.result === 'won' ? (r.win || (r.coalition || r.reason === 'coalition' ? 'coalition' : 'solo')) : r.result === 'left' ? 'left' : r.result ? 'defeat' : null;
// ---- the archive record of a finished (or left) game, from a save object (docs/LOBBY.md 10.5). extra: {vpNeed, keptSave, result, now}
function recordOf(s, id, extra = {}){
  const m = gameMeta(s, extra.vpNeed, extra.vp); if (!m) return null;
  const st = s.stats || {}, me = s.nations[0], H = Array.isArray(s.hist) ? s.hist : [];
  const sc = H.map(r => r && r.n && r.n[0] ? r.n[0][0] : 0), step = Math.max(1, Math.ceil(sc.length/100)), chart = sc.filter((v, i) => i % step === 0 || i === sc.length - 1);
  const last = H.length ? H[H.length - 1].n : null, rows = last ? last.map((r, i) => ({i, r})).filter(x => x.r).sort((a, b) => b.r[0] - a.r[0]) : [];
  const standings = rows.slice(0, 10).map((x, k) => ({place:k + 1, name:s.nations[x.i].name, color:s.nations[x.i].color, score:x.r[0], alive:true, me:x.i === 0}));
  if (last && !standings.some(x => x.me) && last[0]){ const k = rows.findIndex(x => x.i === 0); standings.push({place:k + 1, name:me.name, color:me.color, score:last[0][0], alive:true, me:true}); }
  const now = extra.now || Date.now();
  return {id, started:extra.started || null, ended:now, days:m.day, map:m.map, nation:m.nation, result:extra.result || m.result, reason:m.reason, coalition:m.reason === 'coalition',
    vp:m.vp, vpNeed:m.vpNeed, place:m.place, of:m.of, xp:extra.xp != null ? extra.xp : null,
    win:(extra.result || m.result) === 'won' ? (extra.win || (m.reason === 'coalition' ? 'coalition' : 'solo')) : null,
    tiles:{days:m.day, taken:st.taken || 0, unitsKilled:st.unitsKilled || 0, unitsLost:st.unitsLost || 0, peakArmy:st.peakArmy || 0, techs:Object.keys(me.tech || {}).length,
      rareRes:st.rareRes || 0, bestRank:st.bestRank || null, bestRankDay:st.bestRankDay || null},
    bigBattle:st.bigBattle ? {where:st.bigBattleAt || '', day:st.bigBattleDay || null, size:st.bigBattle} : null,
    chart, standings, keptSave:extra.keptSave || null};
}

// ---- the shop's catalogue (docs/SHOP-SUBSCRIPTION-PROPOSAL.md). Data, not screen. The War Cabinet's name, prices and perks are the owner's
// (2026-12-04 07:07): $7.99 / $11.99 / $23.99 / $39.99 for 30 / 60 / 186 / 365 days, one-off purchases that ADD days to the end date (no
// auto-renew). The gold packs and the deals with gold are PLACEHOLDERS: the owner is still working out what gold is worth (goldPlaceholder).
const usd = a => ({text:'$' + a.toFixed(2), amount:a, currency:'USD'});
const SUB_NAME = 'War Cabinet';
const CATALOGUE = {
  gold:[[1, 0.99, 100, 0], [2, 4.99, 550, 10], [3, 9.99, 1200, 20], [4, 19.99, 2500, 25], [5, 49.99, 6500, 30], [6, 99.99, 14000, 40]]
    .map(([i, p, g, b]) => ({id:'gold-' + i, gold:g, bonus:b, image:'gold-' + i, best:i === 6, price:usd(p), placeholder:true})),
  goldPlaceholder:'Gold packs and their prices are placeholders: what gold is worth is still being decided.',
  sub:{name:SUB_NAME, proposal:false,
    perks:[['Longer queues', 'Up to 4 units and 4 buildings queued in each city (2 units train at once). Waiting items cancel for a full refund.', ''],
      ['Fire modes', 'Aggressive, Offensive, Return Fire and Shoot on Sight for your guns. (Default and Hold Fire stay free.)', ''],
      ['Fire control', 'Choose what your guns fire at first, spare cities, fire only at close range, and keep firing at a Bombard target.', ''],
      ['Rally point extras', 'Rally points for ships and aircraft, one per kind of unit, and joining a force. (Today\'s rally point stays free.)', ''],
      ['Your own games', 'Create games with your own map, speed and players.', 'with multiplayer'],
      ['Clans', 'Create and lead a clan.', 'with multiplayer'],
      ['More games at once', '10 instead of 3.', 'with multiplayer'],
      ['The War Cabinet chat', '', 'with multiplayer']].map(([t, d, w]) => ({title:t, text:d, when:w})),
    note:'Computer nations never get these. Everyone can win without them. Each purchase adds its days to your end date; nothing renews by itself.',
    list:[[30, 7.99], [60, 11.99], [186, 23.99], [365, 39.99]].map(([d, p]) => ({id:'sub-' + d, days:d, image:'sub-badge', best:d === 365, price:usd(p), per30:usd(Math.round(p/d*30*100)/100), save:d === 30 ? 0 : Math.round((1 - p/d*30/7.99)*100)}))},
  goldText:{title:'What gold buys in a game', items:[
    ['Speed-ups', 'Finish research, training and construction sooner. One tap skips up to 12 hours; up to 24 hours a game day.'],
    ['The State Supplier', 'Buy oil, materials, iron, electronics or rare materials without the Market. One order a game day.'],
    ['Healing', 'Heal a force by 10% a tap, outside battle. 3 taps a game day.']],
    note:'Gold never buys units, research, land, victory points, the Command Pass or looks. Other players are not told when you use gold. No random boxes: you always see what you get.'},
  pass:{active:false, text:'Command Pass: coming with seasons', line:'A free track and a paid track of season rewards, earned by playing.', tiers:5},
  looks:{active:false, text:'Looks: coming later', line:'Flags, frames and badges, bought with money or earned by playing. Never with gold, never changing play.'},
};
const SAMPLE_GAMES = [[41, 68, 3, 4, 2*DAY_MS + 5*36e5], [12, 68, 1, 1, 6*DAY_MS + 20*36e5], [60, 68, 6, 1, 18*36e5], [27, 30, 2, 2, DAY_MS + 2*36e5]]
  .map(([t, n, d, sp, left], i) => ({id:'sample-' + (i + 1), sample:true, map:{key:'world64', name:'World War III', thumb:'map-world64'}, seats:{taken:t, total:n}, day:d, speed:sp, joinLeft:left}));
const NEWS = [
  {id:'n3', date:'2026-12-04', title:'Lobby preview', text:'The new screens outside the game: the main menu, My Games, Find New Games, Archives and the Shop. Multiplayer, accounts and payments come later.', image:'news-1'},
  {id:'n2', date:'2026-12-03', title:'Dev Build v79: polish', text:'Light, battles, big moments and screens: the polish round is in the Dev Build.', image:'news-2'},
  {id:'n1', date:'2026-12-01', title:'Seasons are coming', text:'The Command Pass arrives with seasons: rewards for playing, a free track and a paid one.', image:'news-3', pass:true},   // (pass: hidden while the Command Pass is: index.html lbNews)
];
// deal-gold is a PLACEHOLDER (gold waits for the owner); deal-sub is the War Cabinet deal (proposal 1.5, the owner's "suggested answers"): the
// first 30 days for $3.99, for 48 hours, once, to a player who never had the War Cabinet, after the first finished game. (The starter offer
// has gold in it: it waits with the gold packs.)
const DEALS = {'deal-gold':{id:'deal-gold', image:'deal-gold', title:'Gold week', line:'More gold on any pack while it lasts.', offer:'+30%', buy:'Get +30% gold', productId:'gold-3', len:DAY_MS, every:7*DAY_MS, placeholder:true},
  'deal-sub':{id:'deal-sub', image:'deal-sub', title:'War Cabinet', line:'Your first 30 days of the War Cabinet.', offer:'$3.99', buy:'Get 30 days for $3.99', productId:'sub-30-first', len:2*DAY_MS, every:Infinity,
    when:(r, played) => !r.sub && played > 0}};
const SUB_FIRST = {id:'sub-30-first', days:30, price:usd(3.99)};   // (the deal's product: not in the shop's list)

// ---- the payments adapter for today: nothing ever charges and nothing calls out
const PAY_OFF = {
  name:'off', payments:false,
  startPurchase:() => refuse('payments-off'),
  restorePurchases:() => refuse('payments-off'),
  manageSubscription:() => refuse('payments-off'),
};

// ---- the replay record of a finished game (docs/LOBBY.md 10.8, docs/ONLINE-SERVER.md 9.1): who held which province at the start, after each
// game day and at the end, packed small. Made from a save object (the live state or a parsed save: own0, rec.d, owner, nations), so the
// rules are not touched. The packed form:
//   {v:1, map, scn, p (provinces), h (the hour it ended), days (daily frames), n:[[name, colour], ...] (the nations by id),
//    o: the start owners, run-length coded; d: the changes of each day, days split by ','; e: the changes after the last full day (or '')}
// A number is written in base 45 with the 90 characters below (no " \ , ` or space, so JSON keeps each as one byte): a digit from the first 45
// ends the number, one from the last 45 carries on. An owner is written as owner + 2 (sea -2, independent -1, nation k), so nations 0 to 42 take
// one character; a change is (provinces skipped since the last change that day, new owner).
const RP_ABC = (() => { let s = ''; for (let c = 33; c < 127; c++){ const ch = String.fromCharCode(c); if (!'"\\,`'.includes(ch)) s += ch; } return s; })(), RP_B = 45;
const RP_IX = (() => { const m = {}; for (let i = 0; i < RP_ABC.length; i++) m[RP_ABC[i]] = i; return m; })();
function rpNum(n){ let s = ''; n = Math.max(0, Math.floor(n)); while (n >= RP_B){ s += RP_ABC[RP_B + n % RP_B]; n = Math.floor(n/RP_B); } return s + RP_ABC[n]; }
function rpRead(str){ let i = 0; return {more:() => i < str.length, next(){ let v = 0, mul = 1; while (i < str.length){ const k = RP_IX[str[i++]]; if (k == null) return NaN; if (k < RP_B) return v + k*mul; v += (k - RP_B)*mul; mul *= RP_B; } return NaN; }}; }
const rpDiff = (a, b) => { let s = '', prev = -1; for (let p = 0; p < b.length; p++) if (a[p] !== b[p]){ s += rpNum(p - prev - 1) + rpNum(b[p] + 2); prev = p; } return s; };
function replayOf(s){
  if (!s || !Array.isArray(s.nations) || !Array.isArray(s.owner) || !s.rec || !Array.isArray(s.rec.d)) return null;
  const own0 = Array.isArray(s.own0) && s.own0.length === s.owner.length ? s.own0 : null; if (!own0) return null;
  let o = ''; for (let p = 0; p < own0.length;){ let q = p; while (q + 1 < own0.length && own0[q + 1] === own0[p]) q++; o += rpNum(own0[p] + 2) + rpNum(q - p); p = q + 1; }
  const cur = own0.slice(), days = [];
  for (const df of s.rec.d){ const nx = cur.slice(); if (Array.isArray(df)) for (let j = 0; j + 1 < df.length; j += 2) if (df[j] >= 0 && df[j] < nx.length) nx[df[j]] = df[j + 1];
    days.push(rpDiff(cur, nx)); for (let p = 0; p < nx.length; p++) cur[p] = nx[p]; }
  return {v:1, map:s.map || 0, scn:s.scn || 'world', p:own0.length, h:s.hour || 0, days:days.length, n:s.nations.map(N => [String(N.name || ''), String(N.color || '#777')]), o, d:days.join(','), e:rpDiff(cur, s.owner)};
}
// the frames of a packed record, for the replay view: {map, scn, h, days, end, nations:[{id, name, color}], own0, frames}; frames[k] is
// [p, owner, p, owner, ...] of the changes into frame k + 1 (frame 0 is the start; with end, the last frame is the part-day at the end).
// null for a record this build cannot read.
function replayFrames(r){
  if (!r || r.v !== 1 || typeof r.o !== 'string' || typeof r.d !== 'string' || !(r.p > 0)) return null;
  const own0 = new Array(r.p), rd = rpRead(r.o); let p = 0;
  while (rd.more() && p < r.p){ const c = rd.next(), n = rd.next(); if (!(c >= 0) || !(n >= 0)) return null; for (let k = 0; k <= n && p < r.p; k++) own0[p++] = c - 2; }
  if (p !== r.p) return null;
  const one = str => { const out = [], q = rpRead(str); let at = -1; while (q.more()){ const sk = q.next(), c = q.next(); if (!(sk >= 0) || !(c >= 0)) return null; at += sk + 1; if (at >= r.p) return null; out.push(at, c - 2); } return out; };
  const frames = (r.days ? r.d.split(',') : []).map(one); if (frames.length !== (r.days || 0) || frames.some(f => !f)) return null;
  const end = typeof r.e === 'string' && r.e.length > 0; if (end){ const f = one(r.e); if (!f) return null; frames.push(f); }
  return {map:r.map || 0, scn:r.scn || 'world', h:r.h || 0, days:r.days || 0, end, nations:(r.n || []).map(([name, color], id) => ({id, name, color})), own0, frames};
}
// who held each province after frame k (0 = the start)
function replayOwners(F, k){ const own = F.own0.slice(); for (let i = 0; i < k && i < F.frames.length; i++){ const f = F.frames[i]; for (let j = 0; j < f.length; j += 2) own[f[j]] = f[j + 1]; } return own; }
const RP_TEXT = {none:'No replay for this game.', dropped:'Replay removed to make room on this device. The newest games keep theirs.',
  notice:'This device was running short of space, so the replays of your oldest finished games were removed. The games stay in Archives.'};

// ---- the local data adapter: this device's storage (handed in by the page: LOBBY.init({store}))
function makeLocal(){
  let store = null, now = () => Date.now();
  const get = k => { try { return store ? store.getItem(k) : null; } catch (e) { return null; } };
  const getJ = k => { const r = get(k); if (!r) return null; try { return JSON.parse(r); } catch (e) { return null; } };
  const put = (k, v) => { try { store.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); return true; } catch (e) { return false; } };
  const del = k => { try { store.removeItem(k); } catch (e) {} };
  const keys = () => { const out = []; try { for (let i = 0; i < store.length; i++) out.push(store.key(i)); } catch (e) {} return out; };
  const used = () => { let n = 0; for (const k of keys()){ const v = get(k); n += (k.length + (v ? v.length : 0))*2; } return n; };   // (UTF-16: 2 bytes a character)
  const lobbyRec = () => Object.assign({v:1, name:null, firstVisit:null, tipsDone:false, deals:{}, lastTab:null}, getJ(KEYS.lobby) || {});
  const setLobby = f => { const r = lobbyRec(); f(r); put(KEYS.lobby, r); return r; };
  // (every reader of the archive calls index() first: the first start adopts a finished old autosave into the archive)
  const archive = () => { const a = getJ(KEYS.archive); return a && Array.isArray(a.list) ? a : {v:1, list:[]}; };
  let IDX = null;
  // the game index (docs/LOBBY.md 10.2), built from the keys on the first start (10.3): today's autosave and the three slots are adopted where they
  // are, nothing copied, renamed or deleted. The index is written last; it can always be rebuilt from the keys, so losing it loses nothing.
  function index(){
    if (IDX) return IDX;
    const ix = getJ(KEYS.index);
    if (ix && Array.isArray(ix.list)){ IDX = ix; if (adoptOld(IDX.list) + orphans(IDX.list)) put(KEYS.index, IDX); return IDX; }
    IDX = adopt(); return IDX;
  }
  // a lobby game whose save is on this device but not in the index (the index was lost, unreadable, or not written when the device was full):
  // its own entry again, from the save, so no game ever drops out of My Games. A finished one stays hidden (its record is in Archives).
  function orphans(list){ let n = 0; const arch = archive().list;
    for (const key of keys()){ if (!key || key.indexOf(KEYS.gamePre) !== 0 || list.some(e => e.key === key)) continue;
      const id = key.slice(KEYS.gamePre.length); let d = null; try { d = JSON.parse(get(key)); } catch (e) {}
      const m = d ? gameMeta(d) : null; if (!m){ list.push({id, key, made:null, bad:true, lastPlayed:0, nation:{name:'Cannot be read', color:'#777'}}); n++; continue; }
      if (m.over && arch.some(r => r.keptSave === key || r.id === id)) continue;
      list.push(Object.assign({id, key, made:m.savedAt || null, lastPlayed:m.savedAt || 0, endSeen:!!m.over, seenHour:null}, m)); n++; }
    return n; }
  // today's autosave and the three old slots, adopted where they are (nothing copied, renamed or deleted). Run at every first read of the index,
  // so an old save that turns up later (an old page opened again) is adopted too; one already in the list is left alone.
  function adoptOld(list){
    const arch = archive(); let archChanged = false; const added = [];
    const found = [[KEYS.save, 'A-save', 'autosave'], ...[1, 2, 3].map(i => [KEYS.slot(i), 'A-slot' + i, 'slot ' + i])];
    for (const [key, id, label] of found){
      if (list.some(e => e.key === key)) continue;
      const raw = get(key); if (!raw) continue;
      let d = null; try { d = JSON.parse(raw); } catch (e) {}
      const m = d ? gameMeta(d) : null;
      if (!m){ list.push({id, key, adopted:label, bad:true, made:null, lastPlayed:0, nation:{name:'Cannot be read', color:'#777'}}); continue; }
      const e = Object.assign({id, key, adopted:label, made:null, lastPlayed:m.savedAt || 0, endSeen:false, seenHour:null}, m);
      if (m.over && key === KEYS.save){ e.endSeen = true; if (!arch.list.some(r => r.id === id)){ const rec = recordOf(d, id, {keptSave:key, now:m.savedAt || now()}); if (rec){ arch.list.unshift(rec); archChanged = true; } } }
      list.push(e); added.push(e);
    }
    // an earlier copy of the same game (same seed and nation as an entry above it): its own entry, marked, so nothing is hidden
    for (const e of added){ const i = list.indexOf(e); const o = list.slice(0, i).find(x => !x.bad && x.seed === e.seed && x.nation && x.nation.name === e.nation.name); if (o) e.copyOf = o.id; }
    if (archChanged) put(KEYS.archive, arch);
    return added.length; }
  function adopt(){
    const list = []; adoptOld(list); orphans(list);
    const ix = {v:1, cur:list.length && !list[0].bad && !list[0].over ? list[0].id : null, list};
    put(KEYS.index, ix);   // (last: if it fails the next start tries again)
    return ix;
  }
  const writeIndex = () => put(KEYS.index, IDX);
  // the replay records (docs/LOBBY.md 10.8): one key each (RP_KEYS.rec), and their index {v:1, list:[{id, key, at, days, h, size, dropped}], drop, told},
  // newest first. All records together stay under RP_MAX; when space is short the oldest records go first, never a game or an archive entry.
  const rpIndex = () => { const r = getJ(RP_KEYS.index); return r && Array.isArray(r.list) ? r : {v:1, list:[], drop:0, told:false}; };
  const rpLive = R => R.list.filter(e => !e.dropped);
  function rpDropOldest(R){ const L = rpLive(R); if (!L.length) return false; const x = L.reduce((a, b) => (b.at || 0) < (a.at || 0) ? b : a);
    del(x.key); x.dropped = true; x.size = 0; R.drop = (R.drop || 0) + 1; return true; }
  function rpKeep(id, rec, at){ const R = rpIndex(), key = RP_KEYS.rec(id), str = JSON.stringify(rec), size = (key.length + str.length)*2;
    R.list = R.list.filter(e => e.id !== id); del(key);
    const x = {id, key, at:at || now(), days:rec.days, h:rec.h, size};
    while (rpLive(R).reduce((n, e) => n + (e.size || 0), 0) + size > RP_MAX && rpDropOldest(R)){}
    let ok = size <= RP_MAX && put(key, str);
    while (!ok && size <= RP_MAX && rpDropOldest(R)) ok = put(key, str);   // (the device is full: the oldest records make room)
    if (!ok){ x.dropped = true; x.size = 0; R.drop = (R.drop || 0) + 1; }
    R.list.push(x); R.list.sort((a, b) => (b.at || 0) - (a.at || 0)); put(RP_KEYS.index, R); return {ok, size:ok ? size : 0, dropped:R.drop || 0}; }
  // room for a game (a new game, or a save that failed): the oldest replay records go until `need` more bytes fit; true if it fits now
  function rpRoom(need){ if (used() + need <= SPACE_MAX) return true; const R = rpIndex(); let n = 0;
    while (used() + need > SPACE_MAX && rpDropOldest(R)) n++; if (n) put(RP_KEYS.index, R); return used() + need <= SPACE_MAX; }
  const entry = id => index().list.find(e => e.id === id) || null;
  const visible = e => !e.deleted && !(e.over && e.endSeen);
  const gameItem = e => { const need = e.bad ? {level:0, count:0, reason:'Cannot be read'} : needOf(e);
    return {id:e.id, key:e.key, map:{key:e.map || 'world64', name:'World War III', thumb:'map-world64'}, nation:e.nation || {name:'Unknown', color:'#777'}, day:e.day, hour:e.hour, vp:e.vp, vpNeed:e.vpNeed, place:e.place, of:e.of,
      unread:e.unread || 0, need, over:e.over || null, result:e.result || null, endSeen:!!e.endSeen, local:true, adopted:e.adopted || null, copyOf:e.copyOf || null, bad:!!e.bad,
      lastPlayed:e.lastPlayed || 0, saveFailed:e.saveFailed != null ? e.saveFailed : null, seats:{taken:1, total:e.of || (e.map === 'world64' ? 68 : 15)}, enabled:!e.bad, why:e.bad ? 'error' : null}; };
  const lobbyMade = e => !e.adopted;
  const A = {
    name:'local', online:false,
    init(o){ store = o.store || null; if (o.now) now = o.now; IDX = null; },
    status:() => ({online:false, signedIn:false, payments:false, build:null}),
    // a new player: none of the lobby record, a save, a slot, a game key, achievements, seen tips, or the tutorial mark (docs/LOBBY.md 8.2)
    isNewPlayer(){
      if (get(KEYS.lobby) || get(KEYS.save) || get(KEYS.ach) || get(KEYS.tut) || get(KEYS.index)) return false;
      if ([1, 2, 3].some(i => get(KEYS.slot(i)))) return false;
      if (keys().some(k => k && k.indexOf(KEYS.gamePre) === 0)) return false;
      const st = getJ(KEYS.settings); if (st && ((st.tipSeen && Object.keys(st.tipSeen).length) || st.tipsOff)) return false;
      return true; },
    visit(o){ return setLobby(r => { if (!r.firstVisit) r.firstVisit = now(); Object.assign(r, o || {}); }); },
    profile(){ index(); const r = lobbyRec(), P = getJ(KEYS.profile), L = archive().list.filter(x => x.result !== 'left'), best = L.reduce((b, x) => x.place && (!b || x.place < b) ? x.place : b, null);
      return {id:'device', name:r.name || 'Commander', flag:null, rank:rankOf(P), local:true,
        record:{games:L.length, won:L.filter(x => x.result === 'won').length, solo:L.filter(x => winKind(x) === 'solo').length, coalition:L.filter(x => winKind(x) === 'coalition').length, lost:L.filter(x => x.result === 'lost').length, defeated:L.filter(x => x.result === 'defeated').length, best,
          taken:L.reduce((s, x) => s + ((x.tiles && x.tiles.taken) || 0), 0), killed:L.reduce((s, x) => s + ((x.tiles && x.tiles.unitsKilled) || 0), 0),
          lostUnits:L.reduce((s, x) => s + ((x.tiles && x.tiles.unitsLost) || 0), 0), longest:L.reduce((m, x) => Math.max(m, x.days || 0), 0)},
        firstVisit:r.firstVisit, tipsDone:!!r.tipsDone}; },
    setName(name){ const n = String(name || '').trim(); if (n.length < 3 || n.length > 20) return refuse('error', 'A name has 3 to 20 characters.');
      setLobby(r => { r.name = n; }); return {ok:true}; },
    // the wallet: gold (0 until gold exists) and the War Cabinet ({active, ends, left (days, rounded up)}; null: never had it)
    wallet(){ const r = lobbyRec(), e = r.sub && r.sub.ends, t = now();
      return {gold:0, pass:null, sub:e ? {name:SUB_NAME, active:e > t, ends:e, left:Math.max(0, Math.ceil((e - t)/DAY_MS)), dev:!!r.sub.dev} : null}; },
    // a purchase the store confirmed (the pay adapter's answer, through LOBBY.startPurchase): a War Cabinet length ADDS its days to the end date
    // (from now when it has ended). Gold packs: refused (placeholders, no gold yet). Online the server does this and the wallet event follows
    grant(productId){ const L = productId === SUB_FIRST.id ? SUB_FIRST : CATALOGUE.sub.list.find(x => x.id === productId); if (!L) return refuse('error', 'Not on sale yet.');
      const r = setLobby(x => { const t = now(), e = x.sub && x.sub.ends > t ? x.sub.ends : t; x.sub = {ends:e + L.days*DAY_MS}; });
      return {ok:true, sub:{ends:r.sub.ends}}; },
    /*@DEV*/
    // Dev Build only (stripped from the public build): War Cabinet on (30 days from now) or off, for testing. The More tab's "War Cabinet (Dev
    // Build)" switch and the in-game developer panel call it; nothing is bought
    devSub(on){ setLobby(x => { if (on) x.sub = {ends:now() + 30*DAY_MS, dev:true}; else delete x.sub; }); return {ok:true}; },
    /*@ENDDEV*/
    seasons:() => ({active:false, name:'Season 1', chapter:null, ends:null, tier:1, points:0, need:100, claim:false, enabled:false, why:'server', text:'Command Pass: coming with seasons'}),
    news:() => NEWS.map(n => Object.assign({}, n)),
    openGames(f = {}){
      const sp = f.speed && f.speed !== 'any' ? +f.speed : null, pl = f.players || 'any';
      const inP = n => pl === 'any' || (pl === 'small' && n <= 10) || (pl === 'mid' && n >= 11 && n <= 30) || (pl === 'big' && n >= 31);
      return {note:'Multiplayer coming soon. These are sample games: you cannot join them yet.', sample:true,
        list:SAMPLE_GAMES.filter(g => (sp == null || g.speed === sp) && inP(g.seats.total)).map(g => Object.assign({}, g, {joinEnds:now() + g.joinLeft, enabled:false, why:'offline', text:TEXT.offline}))}; },
    // a new local game: an id and its own key; the entry is written by the first save (LOBBY.local.saved), so leaving the nation picker leaves nothing
    startGame(){
      const open = index().list.filter(e => visible(e) && lobbyMade(e) && !e.over && !e.bad).length;
      if (open >= LIMIT_GAMES) return refuse('limit');
      if (used() + GAME_ROOM > SPACE_MAX && !rpRoom(GAME_ROOM)) return refuse('storage-full');   // (the oldest replay records make room first)
      const id = 'L' + now().toString(36) + Math.random().toString(36).slice(2, 6);
      return {ok:true, gameId:id, key:KEYS.game(id), local:true}; },
    createGame:() => refuse('sub-needed'),
    joinGame:() => refuse('offline'),
    myGames(){ return sortGames(index().list.filter(visible).map(gameItem)); },
    openGame(id){ const e = entry(id); if (!e) return refuse('error', 'That game is not on this device.');
      const raw = get(e.key); if (!raw) return refuse('error', 'That game\'s save is missing on this device.');
      let d = null; try { d = JSON.parse(raw); } catch (e2) { return refuse('error', 'That save cannot be read.'); }
      return {ok:true, mode:'local', id, key:e.key, save:d}; },
    deleteGame(id){ const ix = index(), e = entry(id); if (!e) return refuse('error');
      if (!e.over && !e.bad){ const raw = get(e.key); let d = null; try { d = raw ? JSON.parse(raw) : null; } catch (x) {}
        const rec = d ? recordOf(d, id, {result:'left', vpNeed:e.vpNeed, now:now()}) : null; if (rec){ const a = archive(); a.list.unshift(rec); put(KEYS.archive, a); } }
      del(e.key); ix.list = ix.list.filter(x => x.id !== id); if (ix.cur === id) ix.cur = null; writeIndex(); emit('games'); return {ok:true}; },
    archives(){ index(); return archive().list.map(r => ({id:r.id, ended:r.ended, nation:r.nation, result:r.result, kind:winKind(r), vp:r.vp, vpNeed:r.vpNeed, place:r.place, of:r.of, xp:r.xp, days:r.days,
      keptSave:!!r.keptSave, summary:!r.tiles})); },
    archive(id){ index(); const r = archive().list.find(x => x.id === id); return r ? Object.assign({ok:true}, r) : refuse('error', 'That record is not on this device.'); },
    // the kept full save of a finished game (World statistics and Replay; only the last finished game keeps it)
    archiveSave(id){ index(); const r = archive().list.find(x => x.id === id); if (!r || !r.keptSave) return refuse('error', 'Kept for your last finished game only.');
      const raw = get(r.keptSave); if (!raw) return refuse('error', 'Kept for your last finished game only.');
      try { return {ok:true, mode:'local', id, key:r.keptSave, save:JSON.parse(raw)}; } catch (e) { return refuse('error'); } },
    shopCatalogue(){ const off = {enabled:false, why:'payments-off', text:TEXT['payments-off']};
      return {gold:CATALOGUE.gold.map(g => Object.assign({}, g, off)), goldText:CATALOGUE.goldText, goldPlaceholder:CATALOGUE.goldPlaceholder,
        sub:Object.assign({}, CATALOGUE.sub, {list:CATALOGUE.sub.list.map(s => Object.assign({}, s, off))}), pass:CATALOGUE.pass, looks:CATALOGUE.looks,
        restore:Object.assign({}, off), manage:Object.assign({}, off)}; },
    // the deals this player may see, in order (docs/LOBBY.md 7.3). Today: the gold bonus sample, its buy button greyed
    deals(){ const r = lobbyRec(), t = now(), out = [];
      const played = archive().list.filter(x => x.result !== 'left').length;
      for (const D of Object.values(DEALS)){ const s = (r.deals || {})[D.id] || {}; if (D.when && !s.first && !D.when(r, played)) continue;   // (not for this player, unless already shown)
        if (s.first && t - s.first > D.every) s.first = null;   // (a week after it was first shown: a new one may come)
        const ends = s.first ? s.first + D.len : t + D.len; if (s.first && t >= ends) continue;   // its countdown has run out
        if (s.dismissed && t - s.dismissed < DAY_MS) continue;   // "No thanks": not again for 24 hours
        out.push({id:D.id, image:D.image, title:D.title, line:D.line, offer:D.offer, buy:D.buy, productId:D.productId, ends, price:D.productId === SUB_FIRST.id ? SUB_FIRST.price : null, placeholder:!!D.placeholder, enabled:false, why:'payments-off', text:TEXT['payments-off']}); }
      return out; },
    dealSeen(id, what){ setLobby(r => { const d = r.deals[id] || (r.deals[id] = {}); if (what === 'shown' && !d.first) d.first = now(); if (what === 'dismissed') d.dismissed = now(); }); return {ok:true}; },
    signIn:() => refuse('offline', TEXT.accounts),
    signOut:() => refuse('offline', TEXT.accounts),
    // ---- replays (docs/LOBBY.md 10.8): the record of one finished game, and which Archives entries have one
    replay(id){ index(); const R = rpIndex(), x = R.list.find(e => e.id === id);
      if (x && !x.dropped){ const raw = get(x.key); if (raw) try { return {ok:true, id, replay:JSON.parse(raw)}; } catch (e) {} }
      if (!x){ const r = archive().list.find(a => a.id === id), raw = r && r.keptSave ? get(r.keptSave) : null; let d = null; try { d = raw ? JSON.parse(raw) : null; } catch (e) {}
        const rec = d && d.over ? replayOf(d) : null;   // (a game finished before replays were kept: made once from its kept full save)
        if (rec){ rpKeep(id, rec, r.ended); return {ok:true, id, replay:rec}; } }
      return x && x.dropped ? refuse('replay-dropped', RP_TEXT.dropped) : refuse('no-replay', RP_TEXT.none); },
    replayList(){ index(); const R = rpIndex(), by = new Map(R.list.map(e => [e.id, e]));
      return {notice:R.drop && !R.told ? RP_TEXT.notice : null, list:archive().list.map(r => { const x = by.get(r.id), on = x ? !x.dropped : !!r.keptSave;
        return {id:r.id, enabled:on, why:on ? null : x ? 'replay-dropped' : 'no-replay', text:on ? null : x ? RP_TEXT.dropped : RP_TEXT.none, days:x ? x.days : null, bytes:x && !x.dropped ? x.size : null}; })}; },
    replayTold(){ const R = rpIndex(); R.told = true; put(RP_KEYS.index, R); return {ok:true}; },
    // ---- the page's three hooks (docs/LOBBY.md 9.3); online these are not called: the server knows
    local:{
      saved(id, key, meta, ok = true){ const ix = index(); let e = ix.list.find(x => x.id === id);
        if (!e){ e = {id, key, made:now(), endSeen:false, seenHour:null}; ix.list.unshift(e); }
        // a failed save: the entry keeps the figures of the last save that worked (a game never saved gets them now, with no save behind it),
        // and the day of that last save, so My Games says "Not saved since day N" until a save works again
        if (!ok){ if (!e.nation && meta) Object.assign(e, meta, {key, neverSaved:true}); if (!e.saveFailed) e.saveFailed = e.neverSaved ? 0 : e.day || 1; writeIndex(); emit('games'); return; }
        Object.assign(e, meta || {}, {key, lastPlayed:now()}); delete e.saveFailed; delete e.neverSaved; delete e.copyOf; ix.cur = id; writeIndex(); emit('games'); },
      ended(id, rec){ const ix = index(), e = ix.list.find(x => x.id === id), a = archive();
        if (e){ e.over = rec.result === 'won' ? 'win' : 'lose'; e.result = rec.result; e.endSeen = true; }
        const old = a.list.find(x => x.id === id); if (old) a.list = a.list.filter(x => x.id !== id);
        // only the last finished game keeps its full save: an older lobby-made one is deleted, its record stays (adopted old saves are never deleted)
        for (const r of a.list) if (r.keptSave && r.keptSave !== rec.keptSave){ if (r.keptSave.indexOf(KEYS.gamePre) === 0 && !ix.list.some(x => x.key === r.keptSave && !x.over)){ del(r.keptSave); ix.list = ix.list.filter(x => x.key !== r.keptSave); } r.keptSave = null; }
        a.list.unshift(rec);
        if (a.list.length > ARCH_MAX) for (const r of a.list.slice(ARCH_MAX)){ delete r.tiles; delete r.chart; delete r.standings; delete r.bigBattle; }
        put(KEYS.archive, a); writeIndex(); emit('games'); emit('profile'); },
      endSeen(id){ const e = entry(id); if (e){ e.endSeen = true; writeIndex(); } },
      seen(id, hour){ const e = entry(id); if (e){ e.seenHour = hour; writeIndex(); } },
      cur(){ return index().cur; },
      entry(id){ const e = entry(id); return e ? Object.assign({}, e) : null; },
      // the XP profile (xp.js through the page): read as stored (null: none yet), written whole
      xpProfile(){ const P = getJ(KEYS.profile); return P && typeof P === 'object' ? P : null; },
      xpPut(P){ if (!P || typeof P !== 'object') return refuse('error'); return put(KEYS.profile, P) ? {ok:true} : refuse('storage-full'); },
      // the replay record of the game that just ended (after ended); and room for a game's save that failed (the oldest replay record goes)
      replayKeep(id, rec){ if (!rec) return {ok:false}; const a = archive().list.find(r => r.id === id); return rpKeep(id, rec, a ? a.ended : now()); },
      replayFree(){ const R = rpIndex(), k = rpDropOldest(R); if (k) put(RP_KEYS.index, R); return k; },
    },
  };
  return A;
}

const LOBBY_LOCAL = makeLocal();
const L = {};   // event listeners
function emit(ev){ for (const fn of L[ev] || []) try { fn(ev); } catch (e) {} }
let DATA = LOBBY_LOCAL, PAY = PAY_OFF;
const P = v => Promise.resolve(v);
const LOBBY = {
  KEYS, TEXT, LIMIT_GAMES, rankOf, winKind, gameMeta, recordOf, needOf, sortGames,
  init(o){ if (DATA.init) DATA.init(o || {}); return LOBBY; },
  use(o){ if (o.data) DATA = o.data; if (o.pay) PAY = o.pay; emit('games'); emit('wallet'); emit('profile'); return LOBBY; },
  get adapter(){ return DATA.name; },
  get local(){ return DATA.local || null; },
  isNewPlayer:() => DATA.isNewPlayer ? DATA.isNewPlayer() : false,
  visit:o => P(DATA.visit ? DATA.visit(o) : {ok:true}),
  status:() => P(Object.assign({}, DATA.status(), {payments:!!PAY.payments})),
  profile:() => P(DATA.profile()),
  setName:n => P(DATA.setName(n)),
  wallet:() => P(DATA.wallet()),
  seasons:() => P(DATA.seasons()),
  news:() => P(DATA.news()),
  openGames:f => P(DATA.openGames(f)),
  startGame:o => P(DATA.startGame(o)),
  createGame:o => P(DATA.createGame(o)),
  joinGame:(id, pick) => P(DATA.joinGame(id, pick)),
  myGames:() => P(DATA.myGames()),
  openGame:id => P(DATA.openGame(id)),
  deleteGame:id => P(DATA.deleteGame(id)),
  archives:() => P(DATA.archives()),
  archive:id => P(DATA.archive(id)),
  archiveSave:id => P(DATA.archiveSave ? DATA.archiveSave(id) : refuse('server')),
  shopCatalogue:() => P(DATA.shopCatalogue()),
  /*@DEV*/devSub:on => { const r = DATA.devSub ? DATA.devSub(on) : refuse('server'); emit('wallet'); return P(r); },/*@ENDDEV*/
  // a purchase: the pay adapter talks to the store; when it reports the purchase done, the data layer grants it (adds the days)
  startPurchase:(productId, o) => P(PAY.startPurchase(productId, o || {})).then(r => { if (r && r.ok && r.status === 'done' && DATA.grant){ const g = DATA.grant(productId); emit('wallet'); return Object.assign({}, r, {grant:g}); } return r; }),
  // the War Cabinet now: {active, ends, left} or null (the page sets the player's seat's flag from it)
  warCabinet:() => P(DATA.wallet()).then(w => w.sub && w.sub.active ? w.sub : null),
  SUB_NAME,
  restorePurchases:() => P(PAY.restorePurchases()),
  manageSubscription:() => P(PAY.manageSubscription()),
  deals:where => P(DATA.deals(where)),
  dealSeen:(id, what) => P(DATA.dealSeen(id, what)),
  // replays (docs/LOBBY.md 10.8): {ok, replay} or a refusal (no-replay, replay-dropped); the Archives list's Replay buttons; the space notice, told once
  replay:id => P(DATA.replay ? DATA.replay(id) : refuse('server')),
  replayList:() => P(DATA.replayList ? DATA.replayList() : {notice:null, list:[]}),
  replayTold:() => P(DATA.replayTold ? DATA.replayTold() : {ok:true}),
  replayOf, replayFrames, replayOwners, RP_TEXT,
  signIn:m => P(DATA.signIn(m)),
  signOut:() => P(DATA.signOut()),
  on(ev, fn){ (L[ev] || (L[ev] = [])).push(fn); return () => { L[ev] = L[ev].filter(f => f !== fn); }; },
  emit,
};
root.LOBBY = LOBBY; root.LOBBY_LOCAL = LOBBY_LOCAL; root.PAY_OFF = PAY_OFF;
if (typeof module !== 'undefined' && module.exports) module.exports = {LOBBY, LOBBY_LOCAL, PAY_OFF, makeLocal};
})(typeof window !== 'undefined' ? window : globalThis);
