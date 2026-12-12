// The screens outside the game (docs/LOBBY.md), played like a player on a desktop (1440x900) and a phone (390x844, touch):
//   first visit lands on the main menu with the three tips; the game card shows the game and Play resumes it; Find New Games > Play now starts a game
//   (no other game deleted); leaving to the lobby (Help > Main menu) and Continue from My Games resumes the same game; an old save from master c39d20c's
//   page shows on the card and in My Games and opens exactly as before (the save and two slots, nothing lost); a finished game goes to Archives with
//   its 8 tiles; the sample open games, Join, Create game and every pay button are greyed, give their reason and change nothing; the filters work;
//   the shop tabs; the deal card waits about 3 s on the menu, never shows twice in one page load, "No thanks" closes it, and in a match it waits
//   while a battle or a war warning is on; the fake server adapter shows the online state with no screen change; no overflow on the phone.
//   node .test/lobby-screens.js [desk|phone] [shots folder]     (run bash tools/mkpage.sh first; PASS/FAIL lines; exit 1 on any failure or page error)
// The old build (master c39d20c, the last master before the lobby) is made once in .test/basec39 (code only; its assets link to .test/assets).
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), { execSync } = require('child_process');
const pickNation = require('./pick-nation.js');
const ONLY = process.argv[2] || '', SHOTS = process.argv[3] || '';
const RES = [['desk', 1440, 900, 1], ['phone', 390, 844, 2]].filter(r => !ONLY || r[0] === ONLY);
const NEW = 'file://' + path.join(__dirname, 'page.html'), ROOT = path.join(__dirname, '..');
const OLDDIR = path.join(__dirname, 'basec39'), OLD = 'file://' + path.join(OLDDIR, '.test', 'page.html');
const log = [], errors = []; let fails = 0;
const ok = (k, v, info) => { if (!v) fails++; log.push(`${v ? 'PASS' : 'FAIL'}  ${k}${v ? '' : '  ' + JSON.stringify(info ?? null)}`); };
const HASH = `s => { let h1 = 0x811c9dc5, h2 = 0x1b873593; for (let i = 0; i < s.length; i++){ const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 + c, 0x85ebca6b) ^ (h2 >>> 13); } return (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16); }`;
function oldBuild(){
  if (fs.existsSync(path.join(OLDDIR, '.test', 'page.html'))) return;
  fs.rmSync(OLDDIR, { recursive: true, force: true }); fs.mkdirSync(OLDDIR, { recursive: true });
  execSync(`git -C "${ROOT}" archive c39d20c -- index.html rules tools ':(glob)*.js' | tar -x -C "${OLDDIR}"`);
  execSync(`bash "${OLDDIR}/tools/mkpage.sh"`, { stdio: 'ignore' });
  fs.symlinkSync(path.join(__dirname, 'assets'), path.join(OLDDIR, '.test', 'assets'));
}
(async () => {
  oldBuild();
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  // ---- the old save: made by master c39d20c's own page (its Start campaign, 3 days of play, its autosave and two of its save slots)
  const OLDSAVE = await (async () => { const ctx = await b.newContext({ viewport: { width: 1200, height: 800 } }), o = await ctx.newPage();
    o.on('pageerror', e => errors.push('old page: ' + e.message));
    await o.goto(OLD); await o.waitForSelector('[data-act="pick"]', { timeout: 60000 }); await pickNation(o, 'Brazil'); await o.click('[data-act="begin"]'); await o.click('[data-act="start"]'); await o.waitForTimeout(800);
    const r = await o.evaluate(() => { S.speed = 0; const sv = () => { S.savedAt = Date.now(); localStorage.setItem('iron-meridian-save-v5', saveJSON()); };   // (what its save() does: SAVE_KEY)
      for (let i = 0; i < 72; i++) tick(); sv(); localStorage.setItem('iron-meridian-slot-1', localStorage.getItem('iron-meridian-save-v5'));
      for (let i = 0; i < 24; i++) tick(); sv(); localStorage.setItem('iron-meridian-slot-2', localStorage.getItem('iron-meridian-save-v5'));
      return {save:localStorage.getItem('iron-meridian-save-v5'), s1:localStorage.getItem('iron-meridian-slot-1'), s2:localStorage.getItem('iron-meridian-slot-2'), hour:S.hour, name:S.nations[0].name}; });
    await ctx.close(); return r; })();
  log.push(`-- old save from c39d20c: ${OLDSAVE.name}, hour ${OLDSAVE.hour}, ${Math.round(OLDSAVE.save.length/1024)} KB`);
  for (const [TAG, W, H, DPR] of RES){
    const PHONE = W <= 820;
    const mkCtx = () => b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, hasTouch: PHONE, isMobile: false });
    const watch = p => { p.on('pageerror', e => errors.push(TAG + ' pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::|WebGL|GPU/.test(m.text())) errors.push(TAG + ' console: ' + m.text()); }); };
    const shot = (p, n) => SHOTS ? p.screenshot({ path: `${SHOTS}/lobby-${TAG}-${n}.png` }) : null;
    const lb = p => p.evaluate(() => ({ on: window.__lobby.LB.on, tab: window.__lobby.LB.tab, seg: window.__lobby.LB.seg, tip: !document.getElementById('lbTip').hidden, deal: !document.getElementById('deal').hidden }));
    const tapSel = async (p, sel) => { const l = p.locator(sel).first(); await l.waitFor({ state: 'visible', timeout: 15000 }); await l.scrollIntoViewIfNeeded().catch(() => {});
      // a toast lasts 4.5 s and on a phone it can lie over a button at the bottom of a sheet (Help's Main menu after the War Cabinet toasts): wait until
      // it has gone, as a player would, instead of tapping the toast (that tap used to land on the toast when the steps before ran fast enough)
      await p.waitForFunction(s0 => { const e = document.querySelector(s0); if (!e) return true; const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2); return !at || !at.closest('#toasts'); }, sel, { timeout: 8000 }).catch(() => {});
      // the lobby redraws the open screen 60 ms after a data-layer event (lbLater; e.g. the LOBBY.use calls below), putting new buttons in place of the old:
      // when that lands between Playwright finding the button and clicking it, the forced click on the old, now detached, button fails as "Element is
      // not visible" (seen at the fake-server step on master too). Only in that case: find the button again and tap it once more. A button that is still
      // in the page and cannot be clicked, or a hidden lobby, still fails.
      const h = await l.elementHandle();
      try { await l.click({ force: true }); } catch (e) { if (await h.evaluate(n => n.isConnected).catch(() => true)) throw e; await l.waitFor({ state: 'visible', timeout: 15000 }); await l.click({ force: true }); }
      await p.waitForTimeout(250); };   // (force: a greyed button is aria-disabled, which Playwright counts as not clickable; a player can still tap it and read why)
    const settle = (p, ms = 350) => p.waitForTimeout(ms);
    const noOverflow = p => p.evaluate(() => { const vw = innerWidth, bad = []; const m = document.getElementById('lbMain');
      if (document.documentElement.scrollWidth > vw + 1) bad.push('page ' + document.documentElement.scrollWidth);
      if (m && m.scrollWidth > m.clientWidth + 1) bad.push('main ' + m.scrollWidth + '>' + m.clientWidth);
      for (const e of document.querySelectorAll('#lobby .lb-frame *, #lobby .lb-sheet *, #deal *')){ const r = e.getBoundingClientRect(); if (r.width && r.height && e.offsetParent !== null && (r.right > vw + 1 || r.left < -1) && !e.closest('.lb-art')) bad.push((e.className || e.tagName) + ' ' + Math.round(r.left) + '..' + Math.round(r.right)); }
      return bad.slice(0, 5); });
    // the Games tabs (My Games, Find New Games, Archives) end above the segment's first row: nothing of the tab bar or its buttons lies over it
    const tabsClear = p => p.evaluate(() => { const t = document.querySelector('#lbMain .lb-tabs'), f = document.querySelector('#lbMain .lb-in > *'); if (!t || !f) return { none: true };
      const bot = Math.max(t.getBoundingClientRect().bottom, ...[...t.children].map(b => b.getBoundingClientRect().bottom)), top = f.getBoundingClientRect().top; return { ok: bot <= top + 0.5, bot: Math.round(bot), top: Math.round(top) }; });
    const greyReasons = p => p.evaluate(() => [...document.querySelectorAll('#lobby [aria-disabled="true"], #deal [aria-disabled="true"]')].filter(e => e.offsetParent !== null).map(e => (e.dataset.lbWhy || '').trim()).filter(t => !t).length);
    const toastText = p => p.evaluate(() => { const t = document.getElementById('lbToast'); return t.classList.contains('show') ? t.textContent : ''; });
    const overflowAll = {};
    // ======== 1. a new player: first visit, the tips, the empty main menu, every screen
    { const ctx = await mkCtx(), p = await ctx.newPage(); watch(p);
      await p.goto(NEW); await p.waitForFunction(() => window.__lobby && window.__lobby.LB.on && document.getElementById('lbFrame').children.length, null, { timeout: 60000 }); await settle(p, 600);
      let s = await lb(p); ok(`${TAG} first visit lands on the main menu`, s.on && s.tab === 'profile', s);
      ok(`${TAG} a new player sees the tips (tip 1 on Find New Games)`, s.tip && await p.evaluate(() => document.getElementById('lbFind').classList.contains('lb-hi')), s);
      await shot(p, '01-first-visit-tip');
      await tapSel(p, '[data-lb="tip-next"]'); ok(`${TAG} tip 2 points at the game card`, await p.evaluate(() => document.getElementById('lbCard').classList.contains('lb-hi')));
      await tapSel(p, '[data-lb="tip-next"]'); ok(`${TAG} tip 3 points at More`, await p.evaluate(() => document.getElementById('lbt-more').classList.contains('lb-hi')));
      await tapSel(p, '[data-lb="tip-next"]'); s = await lb(p); ok(`${TAG} the tips end`, !s.tip && await p.evaluate(() => !document.querySelector('#lobby .lb-hi') && JSON.parse(localStorage.getItem('iron-meridian-lobby')).tipsDone === true));
      ok(`${TAG} the main menu with no game: "No game yet", gold 0, War Cabinet`, await p.evaluate(() => /No game yet/.test(document.getElementById('lbCard').textContent) && document.querySelector('.lb-gold b').textContent === '0' && /War Cabinet/.test(document.querySelector('.lb-subt').textContent)));
      ok(`${TAG} rank placeholder: Recruit, level 1, 0 / 50 XP`, await p.evaluate(() => /Recruit · Level 1/.test(document.querySelector('.lb-pn').textContent) && /0 \/ 50 XP/.test(document.querySelector('.lb-xpn').textContent)));
      ok(`${TAG} five feature tiles on a six-column row (room for Officers); Ranking, Social, Missions greyed`, await p.evaluate(() => { const T = [...document.querySelectorAll('.lb-ft')]; const r = T[0].getBoundingClientRect(), row = document.querySelector('.lb-feat').getBoundingClientRect();
        const used = T.reduce((s0, e) => s0 + e.getBoundingClientRect().width, 0); return T.length === 5 && !document.getElementById('lbf-officers') && row.width - used >= r.width - 1 && ['ranking', 'social', 'missions'].every(k => document.getElementById('lbf-' + k).getAttribute('aria-disabled') === 'true') && !document.getElementById('lbf-stats').hasAttribute('aria-disabled'); }));
      ok(`${TAG} the season block and emblem are hidden with the Command Pass (LB_HIDE.pass)`, await p.evaluate(() => !document.querySelector('.lb-season') && !document.querySelector('.lb-sem')));
      ok(`${TAG} main menu: every greyed button has a reason`, (await greyReasons(p)) === 0);
      overflowAll.menu = await noOverflow(p); await shot(p, '02-main-menu-empty');
      await tapSel(p, '#lbf-ranking'); ok(`${TAG} a greyed tile says why when tapped`, /Needs the server/.test(await toastText(p)));
      await tapSel(p, '#lbf-stats'); ok(`${TAG} Stats opens this device's record`, await p.evaluate(() => !document.getElementById('lbSheet').hidden && /Your record on this device/.test(document.getElementById('lbSheet').textContent))); await shot(p, '03-stats'); await tapSel(p, '#lbSheet [data-lb="sheet-x"]');
      await tapSel(p, '#lbf-news'); ok(`${TAG} News opens the news list (the Command Pass post hidden with the pass: LB_HIDE.pass)`, await p.evaluate(() => document.querySelectorAll('#lbSheet .lb-post').length === 2 && !/Seasons are coming/.test(document.getElementById('lbSheet').textContent))); await tapSel(p, '#lbSheet [data-lb="sheet-x"]');
      // ---- Find New Games: the samples, the note, Join, the filters, Create game
      await tapSel(p, '#lbFind'); s = await lb(p); ok(`${TAG} Find New Games opens the Games tab's second segment`, s.tab === 'games' && s.seg === 'find', s);
      const og = () => p.evaluate(() => [...document.querySelectorAll('#lbOpen [data-og]')].map(e => ({ id: e.dataset.og, off: e.querySelector('[data-lb]').getAttribute('aria-disabled') === 'true', t: e.textContent })));
      let L = await og(); ok(`${TAG} four sample games, all greyed, with "Multiplayer coming soon"`, L.length === 4 && L.every(x => x.off && /Sample/.test(x.t)) && await p.isVisible('#lbSoon') && /Multiplayer coming soon/.test(await p.textContent('#lbSoon')), L.length);
      ok(`${TAG} each open game shows players, day, speed and time left to join`, L.every(x => /\d+ \/ \d+/.test(x.t) && /Day \d/.test(x.t) && /\dx/.test(x.t) && /Joining closes in/.test(x.t)));
      { const c = await tabsClear(p); ok(`${TAG} Find New Games: the tabs do not cover the first row`, c.ok, c); }
      overflowAll.find = await noOverflow(p); await shot(p, '04-find-new-games');
      const before = await p.evaluate(() => JSON.stringify(Object.keys(localStorage).sort()));
      await tapSel(p, '#lbOpen [data-lb="why"]'); ok(`${TAG} Join is greyed and says why`, /Multiplayer coming soon/.test(await toastText(p)));
      ok(`${TAG} Join changes nothing`, before === await p.evaluate(() => JSON.stringify(Object.keys(localStorage).sort())) && (await lb(p)).seg === 'find');
      await tapSel(p, '[data-lb="filt"][data-k="speed"][data-v="4"]'); L = await og(); ok(`${TAG} speed 4x: one game`, L.length === 1 && /4x/.test(L[0].t), L.map(x => x.id));
      await tapSel(p, '[data-lb="filt"][data-k="speed"][data-v="1"]'); L = await og(); ok(`${TAG} speed 1x: two games`, L.length === 2, L.map(x => x.id));
      await tapSel(p, '[data-lb="filt"][data-k="players"][data-v="big"]'); L = await og(); ok(`${TAG} 1x and 31 to 68 players: two games`, L.length === 2, L.map(x => x.id));
      await tapSel(p, '[data-lb="filt"][data-k="speed"][data-v="any"]'); await tapSel(p, '[data-lb="filt"][data-k="players"][data-v="mid"]'); L = await og(); ok(`${TAG} 11 to 30 players: the 30-seat game`, L.length === 1 && /27 \/ 30/.test(L[0].t), L.map(x => x.id));
      await tapSel(p, '[data-lb="filt"][data-k="players"][data-v="small"]'); L = await og(); ok(`${TAG} up to 10 players: none, with a line`, L.length === 0 && /No open games match/.test(await p.textContent('#lbOpen')));
      await tapSel(p, '[data-lb="filt"][data-k="players"][data-v="any"]');
      await tapSel(p, '[data-lb="create"]'); ok(`${TAG} Create game is greyed: a War Cabinet perk`, /War Cabinet perk/i.test(await toastText(p)) && await p.evaluate(() => document.getElementById('lbSheet').hidden));
      // ---- the shop tabs
      await tapSel(p, '#lbt-shop'); s = await lb(p);
      const shop = () => p.evaluate(() => ({ packs: [...document.querySelectorAll('#lobby .lb-pack')].map(e => ({ t: e.querySelector('.amt').textContent, best: !!e.querySelector('.lb-best'), price: e.querySelector('.lb-price').textContent })), pay: !!document.getElementById('lbPay'), payOff: document.getElementById('lbPayBtn') ? document.getElementById('lbPayBtn').getAttribute('aria-disabled') : null, payTxt: document.getElementById('lbPay') ? document.getElementById('lbPay').textContent : '' }));
      let sh = await shop(); ok(`${TAG} Shop > Gold: six packs, $1.99 to $119.99, "Best offer" on $119.99`, s.tab === 'shop' && sh.packs.length === 6 && sh.packs[0].price === '$1.99' && sh.packs[5].price === '$119.99' && sh.packs[0].t === '2,750 GOLD' && sh.packs[5].t === '225,000 GOLD' && sh.packs[5].best && sh.packs.filter(x => x.best).length === 1, sh);
      ok(`${TAG} the pay bar is greyed: "Payments are not connected yet."`, sh.pay && sh.payOff === 'true' && /Pay \$119\.99/.test(sh.payTxt) && /Payments are not connected yet/.test(sh.payTxt), sh);
      overflowAll.gold = await noOverflow(p); await shot(p, '05-shop-gold');
      await tapSel(p, '#lobby .lb-pack:nth-child(3)'); sh = await shop(); ok(`${TAG} tapping a pack chooses it for the pay bar`, /Pay \$12\.99/.test(sh.payTxt) && /18,000 gold/i.test(sh.payTxt), sh.payTxt);
      const wal0 = await p.evaluate(() => JSON.stringify(localStorage));
      await tapSel(p, '#lbPayBtn'); ok(`${TAG} Pay says why and buys nothing`, /Payments are not connected yet/.test(await toastText(p)) && await p.evaluate(() => document.querySelector('.lb-chip .g').textContent.trim() === '0'));
      await tapSel(p, '[data-lb="qgold"]'); ok(`${TAG} the gold "?" text: what gold buys`, /Speed-ups/.test(await p.textContent('#lbSheet')) && /No random boxes/.test(await p.textContent('#lbSheet'))); await tapSel(p, '#lbSheet [data-lb="sheet-x"]');
      await tapSel(p, '#lbst-sub'); sh = await shop(); ok(`${TAG} Shop > Subscription: 30, 60, 186 and 365 days, "Best offer" on 365`, sh.packs.length === 4 && /^30 DAYS/.test(sh.packs[0].t) && /^365 DAYS/.test(sh.packs[3].t) && sh.packs[3].best && sh.packs.map(x => x.price).join() === '$7.99,$11.99,$23.99,$39.99', sh.packs);
      ok(`${TAG} the subscription header says "[ Not active ]"`, /\[ Not active \]/.test(await p.textContent('#lbSubState')));
      await tapSel(p, '[data-lb="qsub"]'); ok(`${TAG} the "?" explains the War Cabinet perks (no longer a proposal)`, await p.evaluate(() => { const t = document.getElementById('lbSheet').textContent; return /^War Cabinet/.test(t) && /Longer queues/.test(t) && /Fire control/.test(t) && /Shoot on Sight/.test(t) && /Computer nations never get these/.test(t) && !/proposal/i.test(t); }), await p.evaluate(() => document.getElementById('lbSheet').textContent.slice(0, 200)));
      await shot(p, '06-shop-sub-perks'); await tapSel(p, '#lbSheet [data-lb="sheet-x"]'); overflowAll.sub = await noOverflow(p); await shot(p, '07-shop-sub');
      ok(`${TAG} Restore purchases and Manage subscription are greyed`, await p.evaluate(() => [...document.querySelectorAll('.lb-restore .lb-btn')].every(e => e.getAttribute('aria-disabled') === 'true')));
      ok(`${TAG} Shop: no Command Pass tab`, !(await p.$('#lbst-pass')));
      ok(`${TAG} Shop: no Looks tab (hidden since 2026-12-09)`, !(await p.$('#lbst-looks')));
      ok(`${TAG} nothing bought anywhere (storage unchanged by the pay buttons)`, wal0 === await p.evaluate(() => JSON.stringify(localStorage)));
      ok(`${TAG} the Command Pass tab is hidden (LB_HIDE.pass, LATER.md)`, !(await p.$('#lbt-pass')) && !(await p.$('.lb-season')));
      await tapSel(p, '#lbt-more'); ok(`${TAG} More: settings, help, tutorial, sign-in (Achievements hidden: LB_HIDE.ach) greyed, export greyed, terms, credits, the build`, await p.evaluate(() => { const t = document.getElementById('lbMore').textContent; return ['Settings', 'Help and controls', 'Replay the tutorial', 'Sign in', 'Export or import profile', 'Privacy and terms', 'Credits'].every(x => t.includes(x)) && /Dev Build v79/.test(document.querySelector('.lb-build').textContent) && document.querySelector('#lbMore [data-lb="why"]').getAttribute('aria-disabled') === 'true'; }));
      overflowAll.more = await noOverflow(p); await shot(p, '10-more');
      await tapSel(p, '#lbMore [data-lb="m-settings"]'); ok(`${TAG} More > Settings opens the settings sheet over the lobby, with no Save slots block`, await p.evaluate(() => !document.getElementById('modal').hidden && /Settings/.test(document.getElementById('sheet').textContent) && !/Save slots/.test(document.getElementById('sheet').textContent)));
      await p.keyboard.press('Escape'); await settle(p); if (!await p.evaluate(() => document.getElementById('modal').hidden)) await tapSel(p, '#sheet [data-act="resume"]');
      ok(`${TAG} Settings closes back to the lobby`, await p.evaluate(() => document.getElementById('modal').hidden && window.__lobby.LB.on));
      await tapSel(p, '#lbt-games'); await tapSel(p, '#lbs-my'); ok(`${TAG} My Games empty: "No games yet." with Find New Games`, /No games yet/.test(await p.textContent('#lbMain'))); await shot(p, '11-my-games-empty');
      await tapSel(p, '#lbs-arch'); ok(`${TAG} Archives empty: the line`, /No finished games yet/.test(await p.textContent('#lbMain')));
      ok(`${TAG} every greyed button on these screens had a reason`, (await greyReasons(p)) === 0);
      // ---- Play now: a game against computer nations (a new player: the tutorial is offered first; Skip starts as before)
      await tapSel(p, '#lbs-find'); await tapSel(p, '#lbPlayNow');
      ok(`${TAG} Play now opens today's nation picker, with a Back button`, await p.isVisible('[data-act="pick"]') && await p.isVisible('[data-act="lb-back"]') && !(await lb(p)).on);
      await tapSel(p, '[data-act="lb-back"]'); s = await lb(p); ok(`${TAG} the picker's Back returns to Find New Games`, s.on && s.seg === 'find', s);
      await tapSel(p, '#lbPlayNow'); await pickNation(p, 'Germany'); await p.click('[data-act="begin"]'); await p.waitForSelector('[data-act="start"]', { timeout: 30000 });
      ok(`${TAG} a new player's first game offers the tutorial first, Skip second`, await p.evaluate(() => { const B = [...document.querySelectorAll('.bbtns .btn')].map(e => e.dataset.act); return B[0] === 'start-tut' && B[1] === 'start'; }));
      await shot(p, '12-briefing-tutorial');
      await p.click('[data-act="start"]'); await p.waitForFunction(() => window.__im && window.__im.S && window.__im.S.started && !window.__im.camFly, null, { timeout: 30000 }); await settle(p, 600);
      const g1 = await p.evaluate(() => ({ cur: window.__lobby.LB.cur, keys: Object.keys(localStorage).filter(k => /^iron-meridian-(game-|save-v5)/.test(k)), name: S.nations[0].name }));
      ok(`${TAG} the new game saves to its own key (no iron-meridian-save-v5 written)`, g1.cur && g1.keys.length === 1 && g1.keys[0] === 'iron-meridian-game-' + g1.cur.id && g1.name === 'Germany', g1);
      // ---- way out (Help > Main menu) and back in (the game card's Play)
      await p.evaluate(() => { for (let i = 0; i < 30; i++) tick(); }); const hour1 = await p.evaluate(() => S.hour);
      await p.evaluate(() => window.__lobby.help()); await settle(p); ok(`${TAG} Help has "Main menu" instead of "New campaign…"`, await p.evaluate(() => !!document.querySelector('#sheet [data-act="lb-menu"]') && !/New campaign/.test(document.getElementById('sheet').textContent)));
      await tapSel(p, '#sheet [data-act="lb-menu"]'); s = await lb(p); ok(`${TAG} Main menu leaves the game for the lobby (the clock stopped)`, s.on && s.tab === 'profile' && await p.evaluate(() => S.speed === 0 && document.getElementById('modal').hidden), s);
      ok(`${TAG} the game card shows the game: map, nation, players, day, time to the next day, Play (the test page's classic world: 15 nations)`, await p.evaluate(h => { const t = document.getElementById('lbCard').textContent; return /World War III/.test(t) && /Germany/.test(t) && /1 \/ (15|68)/.test(t) && new RegExp('Day ' + (Math.floor(h/24) + 1)).test(t) && /Next day in \d+ min of play/.test(t) && /Play/.test(t); }, hour1));
      overflowAll.menuGame = await noOverflow(p); await shot(p, '13-main-menu-game');
      await tapSel(p, '#lbCard [data-lb="enter"]'); await settle(p, 400);
      ok(`${TAG} Play resumes the same game (in memory: the lobby only closes)`, await p.evaluate(([h, id]) => !window.__lobby.LB.on && S.started && S.nations[0].name === 'Germany' && S.hour >= h && S.hour <= h + 1 && window.__lobby.LB.cur.id === id && S.speed === 1, [hour1, g1.cur.id]));
      // ---- a second game from Find New Games: the first one is kept; My Games lists both; Continue resumes the first
      await p.evaluate(() => window.__lobby.settings()); await settle(p);
      ok(`${TAG} the in-game Settings has a Main menu row`, await p.isVisible('#sheet [data-act="lb-menu"]')); await tapSel(p, '#sheet [data-act="lb-menu"]');
      await tapSel(p, '#lbFind'); await tapSel(p, '#lbPlayNow'); await pickNation(p, 'France'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
      await p.waitForFunction(() => window.__im.S.started && !window.__im.camFly && window.__im.S.nations[0].name === 'France', null, { timeout: 30000 }); await settle(p, 400);
      await p.evaluate(() => { for (let i = 0; i < 5; i++) tick(); window.__lobby.save(); });
      ok(`${TAG} Play now starts a game without deleting another (two game keys)`, await p.evaluate(() => Object.keys(localStorage).filter(k => /^iron-meridian-game-/.test(k)).length === 2));
      await p.evaluate(() => window.__lobby.help()); await tapSel(p, '#sheet [data-act="lb-menu"]'); await tapSel(p, '#lbt-games'); await tapSel(p, '#lbs-my');
      const my = await p.evaluate(() => [...document.querySelectorAll('#lbMy .lb-row')].map(e => ({ id: e.dataset.game, t: e.textContent })));
      ok(`${TAG} My Games lists both games: flag, day, VP, rank, Continue`, my.length === 2 && my.every(x => /Day \d+/.test(x.t) && /VP \d+ \/ \d+/.test(x.t) && /Rank (\d+ of \d+|—)/.test(x.t) && /Continue/.test(x.t)) && my.some(x => /Germany/.test(x.t)) && my.some(x => /France/.test(x.t)), my.map(x => x.t.slice(0, 80)));
      { const c = await tabsClear(p); ok(`${TAG} My Games: the tabs do not cover the first row`, c.ok, c); }
      overflowAll.my = await noOverflow(p); await shot(p, '14-my-games');
      // the unread badge: a war declared on Germany puts it first ("needs me most") with the Diplomacy badge's count
      await p.evaluate(gid => { const raw = localStorage.getItem('iron-meridian-game-' + gid); const d = JSON.parse(raw); (d.decl = d.decl || []).push({by:3, to:0, at:d.hour}); localStorage.setItem('iron-meridian-game-' + gid, JSON.stringify(d));
        const ix = JSON.parse(localStorage.getItem('iron-meridian-games')); const e = ix.list.find(x => x.id === gid); Object.assign(e, LOBBY.gameMeta(d, e.vpNeed)); localStorage.setItem('iron-meridian-games', JSON.stringify(ix)); LOBBY.init({store:localStorage}); }, g1.cur.id);
      await tapSel(p, '#lbs-arch'); await tapSel(p, '#lbs-my');
      const my2 = await p.evaluate(() => [...document.querySelectorAll('#lbMy .lb-row')].map(e => ({ id: e.dataset.game, badge: (e.querySelector('.lb-badge') || {}).textContent || '', t: e.textContent })));
      ok(`${TAG} "needs me most": the game with a war declared on me comes first, with its unread badge and reason`, my2[0].id === g1.cur.id && my2[0].badge === '1' && /War declared on you/.test(my2[0].t), my2.map(x => [x.id, x.badge]));
      ok(`${TAG} the Games tab's badge is the total unread`, await p.evaluate(() => (document.querySelector('#lbt-games .lb-badge') || {}).textContent === '1'));
      await tapSel(p, `#lbMy .lb-row[data-game="${g1.cur.id}"] [data-lb="enter"]`); await settle(p, 600);
      ok(`${TAG} Continue from My Games resumes the other game`, await p.evaluate(id => !window.__lobby.LB.on && S.nations[0].name === 'Germany' && window.__lobby.LB.cur.id === id && S.started, g1.cur.id));
      // ---- a finished game goes to Archives with its stats (the rules' verdict: won)
      await p.evaluate(() => { S.over = 'win'; IM.emit('over'); }); await settle(p, 500);
      ok(`${TAG} the end screen keeps its four buttons in order; New game first`, await p.evaluate(() => [...document.querySelectorAll('.mo-btns .btn')].map(e => e.dataset.act).join() === 'newgame,stats-open,replay-open,resume'));
      await tapSel(p, '.mo-btns [data-act="newgame"]'); s = await lb(p); ok(`${TAG} the end screen's New game opens Find New Games`, s.on && s.tab === 'games' && s.seg === 'find', s);
      await tapSel(p, '#lbs-arch'); const ar = await p.evaluate(() => [...document.querySelectorAll('#lbArch .lb-row')].map(e => e.textContent));
      ok(`${TAG} Archives: the finished game, Won, its kind of win, VP, placing, its XP`, ar.length === 1 && /Germany/.test(ar[0]) && /Won/.test(ar[0]) && /(Solo|Coalition) win/.test(ar[0]) && /VP \d+/.test(ar[0]) && /XP \+\d+/.test(ar[0]), ar);   // (XP and ranks: the game's XP and the win bonus)
      { const c = await tabsClear(p); ok(`${TAG} Archives: the tabs do not cover the first row`, c.ok, c); }
      await shot(p, '15-archives');
      await tapSel(p, '#lbArch .lb-row'); ok(`${TAG} tapping it opens its end-of-game stats: the band and 8 tiles`, await p.evaluate(() => document.querySelectorAll('#lbTiles > div').length === 8 && /Victory/.test(document.querySelector('.lb-endband').textContent)));
      ok(`${TAG} World statistics works for the last finished game, and Replay for every game with a replay record (REPLAYS IN ARCHIVES)`, await p.evaluate(() => [...document.querySelectorAll('#lbSheet [data-lb="kept"]')].length === 1 && document.querySelectorAll('#lbSheet [data-lb="rp"]').length === 1));
      overflowAll.archStats = await noOverflow(p); await shot(p, '16-archive-stats');
      await tapSel(p, '#lbSheet [data-lb="kept"][data-k="stats-open"]'); await settle(p, 500); ok(`${TAG} World statistics opens the game's statistics`, await p.evaluate(() => !document.getElementById('modal').hidden && document.getElementById('modal').querySelector('.sheet') && !window.__lobby.LB.on));
      await p.evaluate(() => { window.__lobby.closeModal(); }); await p.evaluate(() => { document.querySelectorAll('#toasts .toast').forEach(t => t.remove()); window.__lobby.help(); }); await tapSel(p, '#sheet [data-act="lb-menu"]');   /* (the won game's XP and promotion toasts would cover the phone's Main menu button) */ await tapSel(p, '#lbt-games'); await tapSel(p, '#lbs-my');
      ok(`${TAG} the finished game left My Games`, await p.evaluate(id => !document.querySelector(`#lbMy .lb-row[data-game="${id}"]`) && document.querySelectorAll('#lbMy .lb-row').length === 1, g1.cur.id));
      // ---- a save that fails (the device's storage full or blocked) is never silent: a warning in the game, "Not saved" on the card and in My Games
      await tapSel(p, '#lbMy [data-lb="enter"]'); await settle(p, 500);
      await p.evaluate(() => { window.__setItem = Storage.prototype.setItem; Storage.prototype.setItem = function(k, v){ if (/^iron-meridian-game-/.test(k)) throw new DOMException('full', 'QuotaExceededError'); return window.__setItem.call(this, k, v); };
        for (let i = 0; i < 24; i++) tick(); window.__lobby.save(); });
      ok(`${TAG} storage full: a warning in the game`, await p.evaluate(() => [...document.querySelectorAll('#toasts .toast')].some(t => /could not be saved/.test(t.textContent))));
      await p.evaluate(() => { document.querySelectorAll('#toasts .toast').forEach(t => t.remove()); window.__lobby.help(); }); await tapSel(p, '#sheet [data-act="lb-menu"]');   // (the warning would cover the phone's Main menu button)
      ok(`${TAG} storage full: the game card says it is not saved`, /Not saved/.test(await p.textContent('#lbCard')));
      await tapSel(p, '#lbt-games'); await tapSel(p, '#lbs-my'); ok(`${TAG} storage full: My Games says "Not saved since day"`, /Not saved since day \d+/.test(await p.textContent('#lbMy')));
      await p.evaluate(() => { Storage.prototype.setItem = window.__setItem; }); await tapSel(p, '#lbMy [data-lb="enter"]'); await settle(p, 400); await p.evaluate(() => window.__lobby.save());
      await p.evaluate(() => window.__lobby.help()); await tapSel(p, '#sheet [data-act="lb-menu"]'); await tapSel(p, '#lbt-games'); await tapSel(p, '#lbs-my');
      ok(`${TAG} a save that works again clears the warning`, !/Not saved/.test(await p.textContent('#lbMy'))); await tapSel(p, '#lbt-profile');
      // ---- the War Cabinet in a match: a locked fire mode says "War Cabinet" and opens the shop's War Cabinet tab; with the War Cabinet (the Dev
      // Build switch) Shoot on Sight warns once per game; turning it off puts the force back to Default; Hold Fire stays free
      await tapSel(p, '#lbt-games'); await tapSel(p, '#lbs-my'); await tapSel(p, '#lbMy [data-lb="enter"]'); await settle(p, 500);
      const wc = await p.evaluate(async () => { const W = window.__wc, wait = ms => new Promise(r => setTimeout(r, ms)), A = addArmy(0, S.nations[0].capital, {mlrs:2}), row = () => { W.selectArmy(A.id); W.openModal(W.armyHTML(A), 'army'); return document.querySelector('#fmRow'); };
        const out = {}; let r = row(); const lk = r.querySelector('[data-k="agg"]'); out.locked = lk.dataset.act === 'wc-shop' && /War Cabinet/.test(lk.title) && ['sos', 'off', 'ret'].every(k => r.querySelector(`[data-k="${k}"]`).dataset.act === 'wc-shop');
        out.holdFree = r.querySelector('[data-k="hold"]').dataset.act === 'fmode' && r.querySelector('[data-k="def"]').dataset.act === 'fmode';
        lk.click(); await wait(500); out.shop = window.__lobby.LB.on && window.__lobby.LB.tab === 'shop' && window.__lobby.LB.shop === 'sub' && /War Cabinet/.test(document.querySelector('#lbst-sub').textContent); window.__lobby.hide(); await wait(200);
        await LOBBY.devSub(true); await W.wcSync(); out.member = isMember(0);
        row().querySelector('[data-k="sos"]').click(); await wait(200); out.warn = W.modalKind === 'sos' && /declares war/.test(document.getElementById('sheet').textContent) && A.fm === undefined;
        document.querySelector('[data-act="sos-ok"]').click(); await wait(200); out.set = A.fm === 'sos';
        row().querySelector('[data-k="def"]').click(); await wait(100); row().querySelector('[data-k="sos"]').click(); await wait(200); out.once = W.modalKind !== 'sos' && A.fm === 'sos';
        await LOBBY.devSub(false); await W.wcSync(); out.off = !isMember(0) && A.fm === undefined; W.closeModal(false); A.u.mlrs = 0; removeEmpty(); return out; });
      ok(`${TAG} War Cabinet in a match: paid fire modes locked with "War Cabinet"; Default and Hold Fire free`, wc.locked && wc.holdFree, wc);
      ok(`${TAG} War Cabinet in a match: a locked mode opens the shop's War Cabinet tab`, wc.shop, wc);
      ok(`${TAG} War Cabinet in a match: the Dev Build switch turns it on in the game`, wc.member, wc);
      ok(`${TAG} Shoot on Sight: a warning first (nothing set until confirmed), then set; no second warning in this game`, wc.warn && wc.set && wc.once, wc);
      ok(`${TAG} War Cabinet off: the force is back to Default`, wc.off, wc);
      await p.evaluate(() => { document.querySelectorAll('#toasts .toast').forEach(t => t.remove()); window.__lobby.help(); }); await tapSel(p, '#sheet [data-act="lb-menu"]'); await tapSel(p, '#lbt-profile');   // (the War Cabinet's two toasts would cover the phone's Main menu button)
      // ---- the fake server adapter: the online state with no screen change
      await p.evaluate(() => { const B = LOBBY_LOCAL, F = Object.assign({}, B, { name: 'fake-server', online: true, status: () => ({ online: true, signedIn: true, payments: true }),
          wallet: () => ({ gold: window.__g || 1234, sub: { active: true, ends: Date.UTC(2027, 1, 12), name: 'War Cabinet' }, pass: null }),
          openGames: f => { const r = B.openGames(f); r.list = r.list.map(x => Object.assign(x, { enabled: true, why: null, sample: false })); r.note = null; return r; },
          shopCatalogue: () => { const c = B.shopCatalogue(), on = x => Object.assign(x, { enabled: true, why: null, text: null }); c.gold.forEach(on); c.sub.list.forEach(on); on(c.restore); on(c.manage); return c; },
          joinGame: () => ({ ok: false, why: 'full', text: 'This game is full.' }) });
        window.__lbPrev = { d: B }; LOBBY.use({ data: F, pay: { name: 'fake', payments: true, startPurchase: () => ({ ok: true, status: 'pending' }), restorePurchases: () => ({ ok: true }), manageSubscription: () => ({ ok: true }) } }); });
      await tapSel(p, '#lbt-profile'); await settle(p);
      ok(`${TAG} fake server: gold and the end date under it, on the same screen`, await p.evaluate(() => document.querySelector('.lb-gold b').textContent === '1,234' && /Ends 12 Feb 2027/.test(document.querySelector('.lb-subt').textContent)));
      await shot(p, '17-fake-server-menu');
      await tapSel(p, '#lbFind'); ok(`${TAG} fake server: Join enabled and no "coming soon" note`, await p.evaluate(() => !document.getElementById('lbSoon') && [...document.querySelectorAll('#lbOpen [data-lb="join"]')].length === 4));
      await tapSel(p, '#lbOpen [data-lb="join"]'); ok(`${TAG} fake server: Join asks the data layer (its answer shown)`, /This game is full/.test(await toastText(p)));
      await tapSel(p, '#lbt-shop'); await tapSel(p, '#lbst-gold'); ok(`${TAG} fake server: the pay button is live; the store's answer shows`, await p.evaluate(() => !document.getElementById('lbPayBtn').hasAttribute('aria-disabled')));
      await tapSel(p, '#lbPayBtn'); ok(`${TAG} fake server: Pay waits for the store`, /Waiting for the store/.test(await toastText(p)));
      // a purchase that completes: the store grants it, the server's wallet event redraws the open screen with the new gold (no screen change)
      await p.evaluate(() => LOBBY.use({ pay: { name: 'fake', payments: true, startPurchase: () => { window.__g = 1234 + 18000; setTimeout(() => LOBBY.emit('wallet'), 30); return { ok: true, status: 'done' }; }, restorePurchases: () => ({ ok: true }), manageSubscription: () => ({ ok: true }) } }));
      await tapSel(p, '#lbPayBtn'); await settle(p, 400);
      ok(`${TAG} fake store: a completed purchase shows the new gold at once (19,234)`, /Done/.test(await toastText(p)) && await p.evaluate(() => /19,234/.test(document.querySelector('.lb-top .lb-chip').textContent)));
      await tapSel(p, '#lbst-sub'); ok(`${TAG} fake server: "[ Active, ends on 12 Feb 2027 · n days left ]"`, /\[ Active, ends on 12 Feb 2027 · \d+ days? left \]/.test(await p.textContent('#lbSubState')), await p.textContent('#lbSubState')); await shot(p, '18-fake-server-sub');
      await p.evaluate(() => LOBBY.use({ data: window.__lbPrev.d, pay: PAY_OFF })); await tapSel(p, '#lbt-profile');
      ok(`${TAG} back on the local adapter: gold 0 again`, await p.evaluate(() => document.querySelector('.lb-gold b').textContent === '0'));
      // ---- a reload: no tips for a returning player; the card's Play loads the saved game from storage
      await p.reload(); await p.waitForFunction(() => window.__lobby && window.__lobby.LB.on && document.getElementById('lbCard'), null, { timeout: 60000 }); await settle(p, 500);
      ok(`${TAG} after a reload: the main menu, no tips, the card shows France`, await p.evaluate(() => !window.__lobby.LB.tips && document.getElementById('lbTip').hidden && /France/.test(document.getElementById('lbCard').textContent)));
      const savedF = await p.evaluate(() => { const ix = JSON.parse(localStorage.getItem('iron-meridian-games')); return JSON.parse(localStorage.getItem(ix.list.find(e => e.nation.name === 'France').key)).hour; });
      await tapSel(p, '#lbCard [data-lb="enter"]'); await p.waitForFunction(() => window.__im.S.started && !window.__lobby.LB.on, null, { timeout: 30000 });
      ok(`${TAG} Play loads the saved game from storage`, await p.evaluate(h => S.nations[0].name === 'France' && Math.abs(S.hour - h) <= 1, savedF));
      await ctx.close(); }
    // ======== 2. an old save from master c39d20c's page: the autosave and two slots, shown and opened exactly as before
    { const ctx = await mkCtx(), p = await ctx.newPage(); watch(p);
      await p.goto(NEW); await p.waitForFunction(() => window.__lobby && window.__lobby.LB.on, null, { timeout: 60000 });
      await p.evaluate(o => { localStorage.clear(); localStorage.setItem('iron-meridian-save-v5', o.save); localStorage.setItem('iron-meridian-slot-1', o.s1); localStorage.setItem('iron-meridian-slot-2', o.s2); localStorage.setItem('iron-meridian-tutorial', 'done'); }, OLDSAVE);
      await p.reload(); await p.waitForFunction(() => window.__lobby && window.__lobby.LB.on && document.getElementById('lbCard'), null, { timeout: 60000 }); await settle(p, 500);
      ok(`${TAG} old save: a returning player (no tips)`, await p.evaluate(() => document.getElementById('lbTip').hidden && !window.__lobby.LB.tips));
      ok(`${TAG} old save: the main menu card shows it (${OLDSAVE.name}, day ${Math.floor(OLDSAVE.hour/24) + 1})`, await p.evaluate(o => { const t = document.getElementById('lbCard').textContent; return t.includes(o.name) && t.includes('Day ' + (Math.floor(o.hour/24) + 1)); }, OLDSAVE));
      await shot(p, '19-old-save-menu');
      await tapSel(p, '#lbt-games'); await tapSel(p, '#lbs-my');
      const rows = await p.evaluate(() => [...document.querySelectorAll('#lbMy .lb-row')].map(e => e.textContent));
      ok(`${TAG} old save: My Games lists the autosave and both slots (slots marked as saved copies)`, rows.length === 3 && rows.filter(t => /saved copy/.test(t)).length === 2, rows.map(t => t.slice(0, 70)));
      ok(`${TAG} old save: nothing copied, renamed or deleted`, await p.evaluate(o => localStorage.getItem('iron-meridian-save-v5') === o.save && localStorage.getItem('iron-meridian-slot-1') === o.s1 && localStorage.getItem('iron-meridian-slot-2') === o.s2 && !Object.keys(localStorage).some(k => /^iron-meridian-game-/.test(k)), OLDSAVE));
      await shot(p, '20-old-save-my-games'); await tapSel(p, '#lbt-profile');
      await tapSel(p, '#lbCard [data-lb="enter"]'); await p.waitForFunction(() => window.__im.S && window.__im.S.started && !window.__lobby.LB.on, null, { timeout: 30000 });
      // (S.clv, the city levels, is made the first time anything asks for a city's level (rules/economy.js cityLv): the opened game has drawn its map
      // by now, the save restored directly has not, so it is asked for here once before the two are compared; it comes from the same people, so the same)
      const same = await p.evaluate(`(o => { const H = ${HASH}; const a = JSON.parse(saveJSON()), sp = a.speed; delete a.savedAt; delete a.speed; const h1 = H(JSON.stringify(a)), hr = S.hour; restore(JSON.parse(o.save)); if (typeof cityLv === 'function') cityLv(G.P.findIndex(P => P.city)); const b = JSON.parse(saveJSON()); delete b.savedAt; delete b.speed; return { h1, h2: H(JSON.stringify(b)), hr, o: o.hour, sp, name: S.nations[0].name }; })(${JSON.stringify({ save: OLDSAVE.save, hour: OLDSAVE.hour })})`);
      ok(`${TAG} old save: Play opens it exactly as before (same state as restoring the save directly; the clock running, as the old Continue did)`, same.h1 === same.h2 && same.hr === same.o && same.sp === 1, same);
      await p.evaluate(() => { for (let i = 0; i < 2; i++) tick(); window.__lobby.save(); });
      ok(`${TAG} old save: it keeps saving to iron-meridian-save-v5 (a rollback still finds it)`, await p.evaluate(o => JSON.parse(localStorage.getItem('iron-meridian-save-v5')).hour > o.hour && !Object.keys(localStorage).some(k => /^iron-meridian-game-/.test(k)), OLDSAVE));
      await ctx.close(); }
    // ======== 3. the deal card on the main menu (?deals=1: the test pages otherwise count the deal as shown)
    { const ctx = await mkCtx(), p = await ctx.newPage(); watch(p);
      await p.goto(NEW + '?deals=1'); await p.waitForFunction(() => window.__lobby && window.__lobby.LB.on, null, { timeout: 60000 });
      await p.evaluate(() => { localStorage.clear(); localStorage.setItem('iron-meridian-tutorial', 'done'); }); await p.reload(); await p.waitForFunction(() => window.__lobby && window.__lobby.LB.on && document.getElementById('lbCard'), null, { timeout: 60000 });
      await p.waitForFunction(() => window.__lobby.LB.menuAt, null, { timeout: 10000 });
      let s = await p.evaluate(() => ({ wait: performance.now() - window.__lobby.LB.menuAt, deal: !document.getElementById('deal').hidden })); ok(`${TAG} deal: not straight away on the menu`, !s.deal || s.wait >= 2900, s);
      await p.waitForFunction(() => !document.getElementById('deal').hidden, null, { timeout: 8000 }).catch(() => {});
      const dt = await p.evaluate(() => Math.round(window.__lobby.LB.dealAt - window.__lobby.LB.menuAt)); s = await lb(p);
      ok(`${TAG} deal: shows about 3 s after the menu (${dt} ms)`, s.deal && dt >= 2900 && dt <= 4000, dt);
      ok(`${TAG} deal card: headline, offer, countdown, a greyed buy button with its reason, No thanks`, await p.evaluate(() => { const d = document.getElementById('deal'); return /Gold week/i.test(d.textContent) && /\+30%/.test(d.textContent) && /^\d+[dh] \d+[hm]$/.test(document.getElementById('dlCd').textContent.trim()) && d.querySelector('.dl-buy').getAttribute('aria-disabled') === 'true' && /Payments are not connected yet/.test(d.textContent) && !!d.querySelector('[data-lb="deal-no"]'); }));
      overflowAll.deal = await noOverflow(p); await shot(p, '21-deal-card');
      await tapSel(p, '.dl-buy'); ok(`${TAG} deal: the buy button says why and stays`, /Payments are not connected yet/.test(await toastText(p)) && (await lb(p)).deal);
      await p.keyboard.press('Space'); ok(`${TAG} deal: game keys do nothing behind it`, await p.evaluate(() => S.speed === 0));
      await tapSel(p, '[data-lb="deal-no"]'); ok(`${TAG} deal: "No thanks" closes it`, !(await lb(p)).deal);
      await tapSel(p, '#lbt-shop'); await tapSel(p, '#lbt-profile'); await p.waitForTimeout(4500); ok(`${TAG} deal: at most once per page load (not again on the menu)`, !(await lb(p)).deal);
      ok(`${TAG} deal: the countdown's first-shown time is kept`, await p.evaluate(() => !!JSON.parse(localStorage.getItem('iron-meridian-lobby')).deals['deal-gold'].first));
      await p.reload(); await p.waitForFunction(() => window.__lobby && window.__lobby.LB.on, null, { timeout: 60000 }); await p.waitForTimeout(4500);
      ok(`${TAG} deal: after No thanks, not again for 24 hours (even after a reload)`, !(await lb(p)).deal);
      // These two checks need the player to leave the menu within 3 s of it showing. On a busy machine a tap can come later: the deal then shows on the
      // menu first, the late tap lands on its backdrop and closes it ("a tap outside"), both checks pass for the wrong reason and the next one fails.
      // So the page logs each tab tap from its start (ms since the menu showed, and whether a deal had already shown in this page load), the taps
      // here are quick ones (no extra waits), and a run whose tap still came too late does not count: it starts again from a fresh page load (at
      // most 6 runs). What is checked is unchanged.
      await ctx.addInitScript(() => { window.__tabs = []; document.addEventListener('click', e => { const b0 = e.target.closest && e.target.closest('#lobby [data-lb="tab"]'); if (b0 && window.__lobby) window.__tabs.push({ k: b0.dataset.k, since: Math.round(performance.now() - window.__lobby.LB.menuAt), shown: window.__lobby.DEAL_VISIT }); }, true); });
      const lastTap = k => p.evaluate(k0 => (window.__tabs || []).filter(x => x.k === k0).pop() || null, k), dealUp = async () => (await lb(p)).deal || await p.evaluate(() => window.__lobby.DEAL_VISIT);
      const quickTap = sel => p.locator(sel).first().click({ force: true });
      let tGames = null, tMore = null, onGames = null, onMore = null, runs = 0;
      for (; runs < 6; runs++){
        tGames = tMore = onGames = onMore = null;
        await p.evaluate(() => { const r = JSON.parse(localStorage.getItem('iron-meridian-lobby')); r.deals['deal-gold'].dismissed = Date.now() - 25*3600e3; localStorage.setItem('iron-meridian-lobby', JSON.stringify(r)); });
        await p.reload(); await p.waitForFunction(() => window.__lobby && window.__lobby.LB.on && window.__lobby.LB.menuAt && document.getElementById('lbt-games'), null, { timeout: 60000 });
        await quickTap('#lbt-games'); tGames = await lastTap('games');
        if (!tGames || tGames.shown){ log.push(`-- ${TAG} deal: the tap on Games came after the deal had shown on the menu (busy machine); again from a fresh page load`); continue; }
        await p.waitForTimeout(3500); onGames = await dealUp();
        await tapSel(p, '#lbt-profile'); await p.waitForTimeout(300); await quickTap('#lbt-more'); tMore = await lastTap('more');
        if (!onGames && (!tMore || tMore.shown)){ log.push(`-- ${TAG} deal: the tap on More came after the deal had shown on the menu (busy machine); again from a fresh page load`); continue; }
        await p.waitForTimeout(3000); onMore = await dealUp(); break;
      }
      ok(`${TAG} deal: never on another screen (Games; left the menu after ${tGames && tGames.since} ms)`, !!tGames && !tGames.shown && onGames === false, { runs, tGames, onGames });
      ok(`${TAG} deal: leaving the menu before 3 s stops the timer (left after ${tMore && tMore.since} ms)`, !!tMore && !tMore.shown && tMore.since < 3000 && onMore === false, { runs, tMore, onMore });
      await tapSel(p, '#lbt-profile'); await p.waitForFunction(() => !document.getElementById('deal').hidden, null, { timeout: 12000 }).catch(() => {}); ok(`${TAG} deal: a new visit (page load) may show it again`, (await lb(p)).deal);
      await p.mouse.click(5, 5); ok(`${TAG} deal: a tap outside closes it too`, !(await lb(p)).deal);
      await ctx.close(); }
    // ======== 4. the deal card in a match: only once the map has loaded and nothing urgent is on (desktop only: it takes a minute)
    if (!PHONE){ const ctx = await mkCtx(), p = await ctx.newPage(); watch(p);
      await p.goto(NEW + '?deals=1'); await p.waitForFunction(() => window.__lobby && window.__lobby.LB.on, null, { timeout: 60000 });
      await p.evaluate(() => { localStorage.clear(); localStorage.setItem('iron-meridian-tutorial', 'done'); }); await p.reload(); await p.waitForFunction(() => window.__lobby && window.__lobby.LB.on, null, { timeout: 60000 });
      await tapSel(p, '#lbFind'); await tapSel(p, '#lbPlayNow'); await pickNation(p, 'Germany'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');   // (within 3 s of the menu: no menu deal)
      await p.waitForFunction(() => window.__im.S.started && !window.__im.camFly, null, { timeout: 30000 });
      // a battle in my land: no deal however long it lasts
      await p.evaluate(() => { window.__im.SET.tipsOff = true; S.hour = 30; window.__lobby.setSpeed(0); const mine = S.owner.findIndex(o => o === 0); S.battles = [mine]; window.__lbBattle = mine; });
      await p.waitForTimeout(33000); ok(`${TAG} deal in a match: none while a battle of mine is on (33 s)`, !(await lb(p)).deal);
      // a war warning a moment ago: none for 60 s after it
      await p.evaluate(() => { S.battles = []; window.__lobby.LB.warAt = Date.now(); });
      await p.waitForTimeout(13000); ok(`${TAG} deal in a match: none right after a war warning`, !(await lb(p)).deal);
      // an enemy missile flying at my land: none
      await p.evaluate(() => { window.__lobby.LB.warAt = 0; const mine = S.owner.findIndex(o => o === 0); const from = S.owner.findIndex(o => o === 3); S.inflight = [{ id: S.nid++, owner: 3, k: 'cruise', from, to: mine, t: 0.2, dt: 0.01 }]; });
      await p.waitForTimeout(13000); ok(`${TAG} deal in a match: none while a missile flies at me`, !(await lb(p)).deal);
      await p.evaluate(() => { S.inflight = []; window.__lobby.setSpeed(1); });
      const t0 = Date.now();
      await p.waitForFunction(() => !document.getElementById('deal').hidden, null, { timeout: 16000 }).catch(() => {}); const dt = Date.now() - t0;
      ok(`${TAG} deal in a match: shows after 10 calm seconds (${dt} ms)`, (await lb(p)).deal && dt >= 9000, dt);
      ok(`${TAG} deal in a match: the clock pauses while it shows`, await p.evaluate(() => S.speed === 0));
      await shot(p, '22-deal-in-match');
      await p.keyboard.press('Escape'); await settle(p); ok(`${TAG} deal in a match: Esc closes it and the clock runs again`, await p.evaluate(() => document.getElementById('deal').hidden && S.speed === 1));
      await p.waitForTimeout(13000); ok(`${TAG} deal in a match: not again in this visit`, !(await lb(p)).deal);
      await ctx.close(); }
    const ov = Object.entries(overflowAll).filter(([, v]) => v.length);
    ok(`${TAG} no horizontal overflow on any lobby screen`, !ov.length, ov);
  }
  await b.close();
  for (const l of log) console.log(l);
  if (errors.length) console.log('ERRORS\n' + [...new Set(errors)].slice(0, 12).join('\n'));
  console.log(fails || errors.length ? `FAILED (${fails} checks, ${errors.length} errors)` : 'ALL PASS');
  process.exit(fails || errors.length ? 1 : 0);
})().catch(e => { for (const l of log) console.log(l); if (errors.length) console.log('ERRORS\n' + errors.slice(0, 8).join('\n')); console.error(e); process.exit(1); });
