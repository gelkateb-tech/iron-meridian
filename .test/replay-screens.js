// REPLAYS IN ARCHIVES (docs/LOBBY.md 10.8) on the page, on a desktop (1440x900) and a phone (390x844, touch):
//   a game played from the lobby ends: its replay record is written to this device with the Archives entry; the end screen's Watch replay plays the
//   game's own record and its last frame is the owners at the end; in Archives the row and the sheet have a Replay button that plays the record
//   over the lobby (the game is not loaded), with Play/Pause, the day slider and the speed; the last frame is the owners the game ended with;
//   an Archives entry made before replays loads and its Replay is greyed with "No replay for this game."; no page error; nothing wider than the phone.
//   node .test/replay-screens.js [desk|phone]     (run bash tools/mkpage.sh first; PASS/FAIL lines; exit 1 on any failure or page error)
const { chromium } = require('playwright'); const path = require('path');
const pickNation = require('./pick-nation.js');
const ONLY = process.argv[2] || '', RES = [['desk', 1440, 900], ['phone', 390, 844]].filter(r => !ONLY || r[0] === ONLY);
const PAGE = 'file://' + path.join(__dirname, 'page.html');
const log = [], errors = []; let fails = 0;
const ok = (k, v, info) => { if (!v) fails++; log.push(`${v ? 'PASS' : 'FAIL'}  ${k}${v ? '' : '  ' + JSON.stringify(info ?? null).slice(0, 400)}`); };
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  for (const [TAG, W, H] of RES){ const PHONE = W < 800;
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: PHONE }), p = await ctx.newPage();
    p.on('pageerror', e => errors.push(TAG + ' pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::|WebGL|GPU/.test(m.text())) errors.push(TAG + ' console: ' + m.text()); });
    const tap = async sel => { const l = p.locator(sel).first(); await l.waitFor({ state: 'visible', timeout: 15000 }); await l.click({ force: true }); await p.waitForTimeout(300); };
    await p.goto(PAGE); await pickNation(p, 'Germany'); await p.click('[data-act="begin"]'); await p.waitForSelector('[data-act="start"]', { timeout: 30000 }); await p.click('[data-act="start"]');
    await p.waitForFunction(() => window.__im && window.__im.S && window.__im.S.started && !window.__im.camFly, null, { timeout: 30000 }); await p.waitForTimeout(500);
    // two days and a half of real play, with wars between computer neighbours so land can change hands
    const g = await p.evaluate(() => { S.speed = 0; for (const [a, c] of [[1, 2], [3, 4], [5, 6], [7, 8]]) try { IM.api.declareWar(a, c); } catch (e) {}
      for (let i = 0; i < 60; i++) tick(); const end = S.owner.slice(); S.over = 'win'; IM.emit('over'); return { id: window.__lobby.LB.cur.id, end, hour: S.hour, days: S.rec ? S.rec.d.length : 0 }; });
    await p.waitForTimeout(500);
    const kept = await p.evaluate(id => ({ rec: localStorage.getItem('iron-meridian-replay-' + id), ix: JSON.parse(localStorage.getItem('iron-meridian-replays') || 'null'), arch: JSON.parse(localStorage.getItem('iron-meridian-archive')).list.map(r => r.id) }), g.id);
    ok(`${TAG} the game ended: its replay record is on the device under its own key, in the replay index, beside its Archives entry`, kept.rec && kept.ix && kept.ix.list[0].id === g.id && kept.arch.includes(g.id), { id: g.id, ix: kept.ix });
    ok(`${TAG} the record is small: ${kept.rec ? kept.rec.length : 0} characters for ${g.days} days`, kept.rec && kept.rec.length < 20000);
    // the end screen's Watch replay: the game's own record, ending on the owners at the end
    await tap('.mo-btns [data-act="replay-open"]'); await p.waitForFunction(() => window.__replay.R, null, { timeout: 10000 }).catch(() => {});
    const iv = await p.evaluate(e => ({ open: !document.getElementById('modal').hidden && !!document.getElementById('replay'), n: window.__replay.R && window.__replay.R.n, same: window.__replay.F && LOBBY.replayOwners(window.__replay.F, window.__replay.F.frames.length).every((o, i) => o === e[i]) }), g.end);
    ok(`${TAG} Watch replay on the end screen plays the game's own record; the last frame is the owners at the end`, iv.open && iv.n >= 2 && iv.same, iv);
    await tap('#sheet [data-act="resume"]');
    // to the lobby: Archives
    await p.evaluate(() => window.__lobby.show('games')); await p.waitForTimeout(400); await tap('#lbs-arch'); await p.waitForTimeout(400);
    const row = await p.evaluate(id => { const w = document.querySelector(`#lbArch .lb-arow .lb-rp[data-id="${id}"]`); return { btn: !!w, on: w && w.dataset.lb === 'rp' && !w.classList.contains('is-off'), rows: document.querySelectorAll('#lbArch .lb-row').length, wrap: document.querySelectorAll('#lbArch > .lb-arow').length }; }, g.id);
    ok(`${TAG} Archives: the finished game's row has its Replay button, enabled`, row.btn && row.on && row.rows === 1 && row.wrap === 1, row);
    await tap(`#lbArch .lb-rp[data-id="${g.id}"]`); await p.waitForFunction(() => window.__replay.R, null, { timeout: 10000 }).catch(() => {});
    const av = await p.evaluate(() => ({ open: !document.getElementById('modal').hidden && !!document.getElementById('replay'), lobby: window.__lobby.LB.on, n: window.__replay.R && window.__replay.R.n, max: +document.getElementById('rpslider').max, title: document.querySelector('#sheet .eyebrow').textContent }));
    ok(`${TAG} Replay plays it over the lobby (the game is not loaded): the map, the slider over every frame, the nation in the title`, av.open && av.lobby && av.n === av.max && av.n >= 2 && /Germany/.test(av.title), av);
    await p.evaluate(() => { const s = document.getElementById('rpslider'); s.value = 0; s.dispatchEvent(new Event('input')); });   // (the slider pauses it, at the start)
    const [playing, paused] = await p.evaluate(() => { const b = document.getElementById('rpplay'), R = () => window.__replay.R; b.click(); const a = R().playing && b.textContent === 'Pause'; b.click(); return [a, !R().playing && b.textContent === 'Play']; });   // (in one go: a short game plays to its end in under a second)
    await tap('[data-act="rp-speed"][data-v="4"]'); const sp = await p.evaluate(() => ({ s: window.__replay.R.speed, on: document.querySelector('[data-act="rp-speed"][data-v="4"]').getAttribute('aria-pressed') }));
    ok(`${TAG} Play/Pause and the speed (4x)`, paused && playing && sp.s === 4 && sp.on === 'true', { paused, playing, sp });
    await p.evaluate(() => { const s = document.getElementById('rpslider'); s.value = s.max; s.dispatchEvent(new Event('input')); });
    const last = await p.evaluate(e => ({ day: document.getElementById('rpday').textContent, legend: document.getElementById('rplegend').children.length, same: LOBBY.replayOwners(window.__replay.F, window.__replay.R.day).every((o, i) => o === e[i]) }), g.end);
    ok(`${TAG} the slider's last frame: the owners the game ended with ("${last.day}"), with the legend`, last.same && /the end|Day \d+ of \d+/.test(last.day) && last.legend > 0, last);
    if (PHONE){ const wide = await p.evaluate(() => { const vw = innerWidth, bad = []; for (const e of document.querySelectorAll('#sheet *')){ const r = e.getBoundingClientRect(); if (r.width && e.offsetParent !== null && (r.right > vw + 1 || r.left < -1)) bad.push(e.id || e.className || e.tagName); } return bad; });
      ok(`${TAG} the replay fits the phone (nothing wider than the screen)`, !wide.length, wide); }
    await tap('#sheet [data-act="resume"]'); ok(`${TAG} Close returns to Archives`, await p.evaluate(() => document.getElementById('modal').hidden && window.__lobby.LB.on && window.__lobby.LB.seg === 'arch'));
    // an Archives entry from before replays (no record): it loads, its Replay is greyed with the reason
    await p.evaluate(() => { const a = JSON.parse(localStorage.getItem('iron-meridian-archive')); a.list.push({ id: 'Lold', ended: Date.now() - 9e8, days: 41, map: 'world64', nation: { name: 'Brazil', color: '#2a9d4a' }, result: 'lost', vp: 120, vpNeed: 300, place: 3, of: 68, xp: null, tiles: { days: 41, taken: 9, unitsKilled: 30, unitsLost: 22, peakArmy: 60, techs: 7, rareRes: 0, bestRank: 2 }, chart: [10, 20, 30], standings: [], keptSave: null });
      localStorage.setItem('iron-meridian-archive', JSON.stringify(a)); window.__lobby.LB.seg = 'my'; });
    await tap('#lbs-arch'); await p.waitForTimeout(400);
    const old = await p.evaluate(() => { const b = document.querySelector('#lbArch .lb-rp[data-id="Lold"]'); return b && { off: b.classList.contains('is-off') && b.getAttribute('aria-disabled') === 'true', why: b.dataset.lbWhy }; });
    ok(`${TAG} an entry from before replays: listed, its Replay greyed with "No replay for this game."`, old && old.off && old.why === 'No replay for this game.', old);
    await tap('#lbArch .lb-rp[data-id="Lold"]'); ok(`${TAG} tapping it says why`, /No replay for this game/.test(await p.textContent('#lbToast')));
    await tap('#lbArch .lb-row[data-id="Lold"]'); const sh = await p.evaluate(() => { const b = document.getElementById('lbRpSheet'); return { tiles: document.querySelectorAll('#lbTiles > div').length, off: b && b.classList.contains('is-off'), why: b && b.dataset.lbWhy }; });
    ok(`${TAG} its sheet loads as before (8 tiles), Replay greyed there too`, sh.tiles === 8 && sh.off && sh.why === 'No replay for this game.', sh);
    await tap('#lbSheet [data-lb="sheet-x"]'); await tap(`#lbArch .lb-row[data-id="${g.id}"]`);
    ok(`${TAG} the finished game's sheet: Replay enabled`, await p.evaluate(() => { const b = document.getElementById('lbRpSheet'); return b && b.dataset.lb === 'rp' && !b.classList.contains('is-off'); }));
    if (PHONE){ const wide = await p.evaluate(() => { const vw = innerWidth; return [...document.querySelectorAll('#lobby .lb-frame *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && e.offsetParent !== null && (r.right > vw + 1 || r.left < -1) && !e.closest('.lb-art'); }).map(e => e.className || e.tagName).slice(0, 5); });
      ok(`${TAG} Archives with the Replay buttons fits the phone`, !wide.length, wide); }
    await ctx.close(); }
  await b.close();
  ok('no page errors', !errors.length, errors.slice(0, 5));
  console.log(log.join('\n')); console.log(fails ? `FAILED (${fails})` : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
