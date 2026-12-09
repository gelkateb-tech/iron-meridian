// Pictures for the owner (REPLAYS IN ARCHIVES, docs/LOBBY.md 10.8): Archives with its Replay buttons, a game's sheet, and the replay playing (an
// early day, a middle day, the last day), on a desktop (1440x900) and a phone (390x844), at device scale 2; "before": the same Archives on another
// build's page (origin/lobby), which has no replay records. The games shown are real headless games of the nations world (tools/headless.js rules,
// every nation played by the computer; .test/replay-size.js writes the save), put into Archives through the lobby's data layer as the page does
// when a game ends; their result is set for the picture (a computer-played game has no player result).
//   node .test/replay-shots.js <page.html> <out folder> <tag: before|after> <save.json> [save2.json]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [PAGE, OUT, TAG, SAVE1, SAVE2] = process.argv.slice(2);
const saves = [SAVE1, SAVE2].filter(Boolean).map(f => fs.readFileSync(f, 'utf8'));
const errors = [];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  for (const [DEV, W, H] of [['desktop', 1440, 900], ['phone', 390, 844]]){ const PHONE = W < 800;
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: PHONE }), p = await ctx.newPage();
    p.on('pageerror', e => errors.push(DEV + ': ' + e.message));
    const shot = async n => { const f = path.join(OUT, `${TAG}-${DEV}-${n}.jpg`); await p.screenshot({ path: f, type: 'jpeg', quality: 85 }); console.log(f, Math.round(fs.statSync(f).size/1024) + ' KB'); };
    await p.goto('file://' + PAGE); await p.waitForFunction(() => window.__lobby && window.__lobby.LB.on, null, { timeout: 90000 });
    // the device: a player who has visited before; two finished games from saves (with their replay records, where this build keeps them) and
    // one finished before replays were kept
    await p.evaluate(SV => { localStorage.clear(); const T = Date.now();
      localStorage.setItem('iron-meridian-lobby', JSON.stringify({ v: 1, name: 'Commander', firstVisit: T - 20*864e5, tipsDone: true, deals: { 'deal-gold': { first: T, dismissed: T } }, lastTab: 'games' }));
      localStorage.setItem('iron-meridian-tutorial', 'done');
      LOBBY.init({ store: localStorage });
      const old = { id: 'Lold', ended: T - 12*864e5, started: null, days: 41, map: 'world64', nation: { name: 'Brazil', color: '#2a9d4a' }, result: 'lost', reason: null, coalition: false, vp: 120, vpNeed: 300, place: 3, of: 68, xp: null,
        tiles: { days: 41, taken: 9, unitsKilled: 30, unitsLost: 22, peakArmy: 60, techs: 7, rareRes: 0, bestRank: 2, bestRankDay: 30 }, bigBattle: null, chart: [10, 20, 30, 25], standings: [], keptSave: null };
      localStorage.setItem('iron-meridian-archive', JSON.stringify({ v: 1, list: [old] }));
      SV.forEach((raw, i) => { const s = JSON.parse(raw), id = 'Lh' + i; s.over = i ? 'win' : 'lose'; s.overReason = null;
        const rec = LOBBY.recordOf(s, id, { now: T - i*3*864e5 }); LOBBY.local.ended(id, rec);
        if (LOBBY.local.replayKeep) LOBBY.local.replayKeep(id, LOBBY.replayOf(s)); });
    }, saves);
    await p.reload(); await p.waitForFunction(() => window.__lobby && window.__lobby.LB.on, null, { timeout: 90000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { const D = document.getElementById('deal'); if (D && !D.hidden) window.__lobby.dealClose(false); window.__lobby.LB.tab = 'games'; window.__lobby.LB.seg = 'arch'; return window.__lobby.render(); });
    await p.waitForTimeout(1500); await shot('1-archives');
    await p.locator('#lbArch .lb-row').first().click(); await p.waitForTimeout(1200);
    if (PHONE) await p.evaluate(() => { const s = document.querySelector('#lbSheet .sh'); if (s) s.scrollTop = s.scrollHeight; });
    await p.waitForTimeout(300); await shot('2-sheet');
    if (TAG === 'after'){
      await p.evaluate(() => document.querySelector('#lbSheet [data-lb="sheet-x"]').click()); await p.waitForTimeout(400);
      await p.locator('#lbArch .lb-rp').first().click(); await p.waitForFunction(() => window.__replay && window.__replay.R, null, { timeout: 15000 }); await p.waitForTimeout(300);
      const n = await p.evaluate(() => window.__replay.R.n);
      for (const [k, d] of [['3-replay-early', Math.min(n, 6)], ['4-replay-middle', Math.round(n/2)], ['5-replay-last', n]]){
        await p.evaluate(d => { const s = document.getElementById('rpslider'); s.value = d; s.dispatchEvent(new Event('input')); }, d); await p.waitForTimeout(600); await shot(k); } }
    await ctx.close(); }
  await b.close(); if (errors.length) console.log('PAGE ERRORS', errors); process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
