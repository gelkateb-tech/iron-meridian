// XP and ranks in the page: node .test/xp-page.js   (run bash tools/mkpage.sh first; prints PASS/FAIL lines; exit 1 on a failure or a page error)
//   an old save (no XP record) and an old lobby profile (no XP fields) load: 0 XP this game, Recruit level 1; the XP lines reach the dispatches;
//   a save keeps the game's XP record ("xpg") outside the rules' state, and loading it again pays nothing twice; the profile shows the rank card;
//   the reward celebration: Victory plays it (with confetti), a tap skips to the end state, Battery saver gets the light version (no confetti,
//   a short count-up), Defeat is the quiet one (no rank-up stamp, no confetti); the gold reel is off unless the Dev Build switch is on, and the
//   public build (node tools/build.js) has neither the switch nor the placeholder amount; Mobilize no longer repeats "at most N".
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const pickNation = require('./pick-nation.js'); const { chromium } = require('playwright');
const log = [], errors = []; let bad = 0; const ok = (k, v, info) => { if (!v) bad++; log.push(`${v ? 'PASS' : 'FAIL'}  ${k}${v ? '' : '  ' + JSON.stringify(info ?? null)}`); };
(async () => {
  // the public build: no Dev toggle, no dev gold amount, no test hooks
  const ROOT = path.join(__dirname, '..'); execFileSync('node', [path.join(ROOT, 'tools/build.js'), '--cloudflare'], { cwd: ROOT, stdio: 'ignore' });
  const pub = fs.readFileSync(path.join(ROOT, 'dist/public/index.html'), 'utf8'), tst = fs.readFileSync(path.join(ROOT, 'dist/test/index.html'), 'utf8');
  ok('the public build has no gold-reel or insignia Dev toggle, no placeholder amount', !/dev-flag|im-dev-goldreel|im-dev-rkart|Victory gold reel|Rank insignia, new art|g = 14600/.test(pub), (pub.match(/dev-flag|im-dev-goldreel|im-dev-rkart|Victory gold reel|g = 14600/g) || []).slice(0, 4));
  ok('the test build has them', /im-dev-goldreel/.test(tst) && /dev-flag/.test(tst) && /g = 14600/.test(tst));
  ok('the public build still has the celebration (the reel switch reads 0 there)', /function rwStart/.test(pub) && /function rwGold\(win\)\{ let g = 0;\s*return g; \}/.test(pub), (pub.match(/function rwGold[^}]*\}/) || [''])[0]);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await ctx.newPage();
  p.on('pageerror', e => errors.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) errors.push('console: ' + m.text()); });
  // an old save in the autosave key and a lobby profile from before XP
  const old = fs.readFileSync(path.join(__dirname, 'fixtures', 'upgrades-oldsave.json'), 'utf8');
  await p.goto('file://' + __dirname + '/page.html?start=nations'); await p.waitForTimeout(300);
  // (written by an init script on the reload: the page going away keeps its own state, so the keys are put in after it, as an old device has them)
  await ctx.addInitScript(t => { if (sessionStorage.getItem('xpseed') === '1'){ sessionStorage.removeItem('xpseed'); localStorage.clear(); localStorage.setItem('iron-meridian-save-v5', t); localStorage.setItem('iron-meridian-profile', JSON.stringify({name:'Commander', motto:'Old'})); } }, old);
  await p.evaluate(() => sessionStorage.setItem('xpseed', '1')); await p.reload(); await pickNation.playCard(p); await p.waitForTimeout(1200);
  const O = await p.evaluate(() => { const r = window.__xp.rec(), P = window.__xp.prof(), R = LOBBY.rankOf(P); return { rec: !!r, xp: r && r.xp, lines: r && r.lines.length, pxp: P.xp, name: R.name, level: R.level, kept: P.name, sx: 'xpg' in window.__im.S }; });
  ok('an old save loads: a new XP record at 0', O.rec && O.xp === 0 && O.lines === 0 && !O.sx, O);
  ok('an old lobby profile loads: 0 XP, Recruit level 1, its own fields kept', O.pxp === 0 && O.name === 'Recruit' && O.level === 1 && O.kept === 'Commander', O);
  // XP in play: kills and a building, the dispatches
  const G = await p.evaluate(() => { const S = window.__im.S, me = 0; document.querySelectorAll('[data-act="tip-skip"]').forEach(k => k.click()); S.speed = 0;
    const foe = S.armies.find(a => a.owner !== me && a.owner >= 0 && !a.fly && !a.rebel); declareWar(me, foe.owner); const ty = Object.keys(foe.u).find(k => foe.u[k] > 0) || 'inf';
    IM.emit('kill', me, foe, ty, 60, 'battle'); IM.emit('battleEnd', me, foe.at, 'rpT', 'won'); IM.emit('built', me, S.owner.indexOf(me), 'arms', 2); IM.emit('hour');
    const r = window.__xp.rec(); return { xp: r.xp, eco: r.eco, feed: window.__xp.feed(12).map(e => (e.kind || '') + '|' + e.text), prof: window.__xp.prof().xp }; });
  ok('kills and a building give XP, kept in the profile', G.xp > 0 && G.eco > 0 && G.prof === G.xp, G);
  ok('the XP lines are in the dispatches', G.feed.some(f => /^xp\|\+\d+ XP for defeating enemy /.test(f)) && G.feed.some(f => /^xp\|\+\d+ XP for building Arms Industry II/.test(f)), G.feed);
  await p.click('[data-act="tab"][data-v="log"], #tablog, [data-tab="log"]').catch(() => {}); await p.waitForTimeout(300);
  // the save: the record rides along outside the rules' state; loading it again pays nothing twice
  await p.evaluate(() => { for (const [id, act] of [['tsave', 'slot-save'], ['tload', 'slot-load']]){ const t = document.createElement('button'); t.dataset.act = act; t.dataset.v = '1'; t.id = id; t.style.cssText = 'position:fixed;left:0;top:' + (id === 'tsave' ? 0 : 30) + 'px;z-index:99999'; document.body.append(t); } });
  await p.click('#tsave'); await p.waitForTimeout(300); await p.keyboard.press('Escape');
  const SV = await p.evaluate(() => { const j = saveJSON(), d = JSON.parse(localStorage.getItem('iron-meridian-slot-1')); return { rulesHas: /"xpg"/.test(j), fileHas: !!d.xpg, xp: d.xpg && d.xpg.xp }; });
  ok('the save file holds the XP record, the rules\' own save does not', SV.fileHas && !SV.rulesHas && SV.xp === G.xp, SV);
  const RL = await p.evaluate(() => window.__xp.prof().xp);
  await p.click('#tload'); await p.waitForTimeout(900);
  const R2 = await p.evaluate(() => { const S = window.__im.S, me = 0, r = window.__xp.rec(); const foe = S.armies.find(a => a.owner !== me && a.owner >= 0 && !a.fly && !a.rebel); const ty = Object.keys(foe.u).find(k => foe.u[k] > 0) || 'inf';
    const x0 = window.__xp.prof().xp; IM.emit('built', me, S.owner.indexOf(me), 'arms', 2); return { rec: r.xp, sx: 'xpg' in S, x0, x1: window.__xp.prof().xp }; });
  ok('loading it again: the record comes back, the rules\' state stays clean', R2.rec === G.xp && !R2.sx, R2);
  ok('and the same building pays nothing twice', R2.x1 === R2.x0 && R2.x0 === RL, [RL, R2]);
  // the profile's rank card
  const card = await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = window.__xp.card(); const c = d.querySelector('.dp-rank'); return c ? c.textContent.replace(/\s+/g, ' ') : ''; });
  ok('the profile shows the rank, its level, the XP and where this game\'s came from', /Your rank/.test(card) && /Recruit|Private/.test(card) && /Level \d/.test(card) && /This game: \+\d+ XP/.test(card) && /kills \d+/.test(card) && /buildings \d+/.test(card) && /Wins: 0 solo, 0 coalition/.test(card), card);
  // Mobilize: "2 training at once." with no "at most 2" after it
  { const src = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8'), ln = src.split('\n').find(l => l.includes('training at once${S.bld[p].fac')) || '';
    ok('Mobilize no longer says "at most N" when N are training (kept when fewer are)', ln.includes("${Math.min(lanes(p), TRAIN_WC) < TRAIN_WC ? `, at most ${TRAIN_WC}` : ''}.") && ln.includes('(Army Base I opens a second line)'), ln.slice(0, 200)); }
  // the celebration: Victory, a rank up (the profile is put near Private's next rank)
  const win = async (o) => { await p.evaluate(o => { const S = window.__im.S; document.getElementById('modal').hidden = true; window.__im.SET.saver = !!o.saver; if (o.gold) localStorage.setItem('im-dev-goldreel', '1'); else localStorage.removeItem('im-dev-goldreel');
      window.__fx = 0; window.__mo = new MutationObserver(ms => { for (const m of ms) for (const x of m.addedNodes) if (x.classList && x.classList.contains('rw-fx')) window.__fx++; }); window.__mo.observe(document.body, { childList: true });
      const P = window.__xp.prof(), r = window.__xp.rec(); P.xp = 180 + r.xp; delete S.over; delete S.overReason; r.winKind = null;
      if (o.lose){ S.nations[0].alive = false; } else { S.nations[0].alive = true; for (const n of S.nations) if (n.id !== 0) n.alive = false; } window.__t0 = performance.now(); checkEnd(); }, o); };
  const doneAt = () => p.waitForFunction(() => document.getElementById('rw') && document.getElementById('rw').dataset.done === '1' && performance.now() - window.__t0, null, { timeout: 20000, polling: 'raf' }).then(h => h.jsonValue());
  const st = () => p.evaluate(() => { const r = document.getElementById('rw'); return r && { want: '+' + Math.floor(window.__xp.rec().xp).toLocaleString('en-US'), done: r.dataset.done, light: r.dataset.light, up: r.dataset.up, num: r.querySelector('.rw-num').textContent, name: r.querySelector('.rw-name').textContent, gold: !!r.querySelector('.rw-gold'), stamp: !!r.querySelector('.rw-rank.stamp, .rw-rank.stamped'), upShown: !r.querySelector('.rw-up').hidden, fx: window.__fx, shine: !!document.querySelector('#sheet h1.rw-shine'), t: performance.now() - window.__t0 }; });
  // the stray focus ring: a control left holding keyboard focus (here a helper button in the top-left corner) lost it when the end screen opened;
  // the end screen itself (a container) takes the focus with no ring, and Tab starts at its first button, which shows its ring
  const stale = () => p.evaluate(() => { let x = document.getElementById('tfoc'); if (!x){ x = document.createElement('button'); x.id = 'tfoc'; x.textContent = '.'; x.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'; document.body.append(x); } x.focus(); }).then(() => p.keyboard.press('Shift'));
  const foc = () => p.evaluate(() => { const a = document.activeElement, f = [...document.querySelectorAll(':focus-visible')]; return { on: a && (a.id || a.tagName), fv: f.map(e => e.id || e.dataset.act || e.tagName), ring: a ? getComputedStyle(a).outlineStyle : '' }; });
  const tab = () => p.keyboard.press('Tab').then(() => p.evaluate(() => { const a = document.activeElement; return { act: a && a.dataset.act, fv: !!(a && a.matches(':focus-visible')), ring: a ? getComputedStyle(a).outlineStyle : '' }; }));
  await stale(); const F0 = await foc();
  await win({}); await p.waitForTimeout(600); const V0 = await st();
  ok('Victory: the reward panel plays (XP counting, not done yet), no gold reel while it is off', V0 && V0.done === '0' && !V0.gold && V0.light === '0', V0);
  const tFull = await doneAt(); const V1 = await st();
  { const F1 = await foc(), T1 = await tab();
    ok('Victory: the focus left the corner button for the end screen (no ring anywhere), and Tab goes to New game with its ring', F0.on === 'tfoc' && F0.fv.includes('tfoc') && F1.on === 'sheet' && F1.fv.every(x => x === 'sheet') && F1.ring === 'none' && T1.act === 'newgame' && T1.fv && T1.ring === 'solid', [F0, F1, T1]); }
  ok('it ends with the full XP, the rank-up stamp and "Rank up!", the shimmer and the confetti', V1.up === '1' && V1.stamp && V1.upShown && V1.shine && V1.fx >= 1 && V1.num === V1.want && V1.name !== 'Recruit', [V1, tFull]);
  await win({}); await p.waitForTimeout(500); await p.mouse.click(720, 400); await p.waitForTimeout(100); const K = await st();
  ok('a tap skips to the end state at once (the same figures, the stamp, no confetti)', K.done === '1' && K.num === K.want && K.stamp && K.upShown && K.t < tFull*0.6 && K.fx === 0, [K, tFull]);
  await win({ saver: true }); const tLight = await doneAt(); const L = await st();
  ok('Battery saver: the light version (no confetti, done in well under the time of the full one, the same figures)', L.light === '1' && L.fx === 0 && tLight < tFull*0.6 && L.num === L.want && L.stamp, [L, tLight, tFull]);
  await win({ gold: true }); await p.waitForTimeout(400); const GR = await st(); const gtxt = await p.evaluate(() => document.querySelector('.rw-reels') && document.querySelector('.rw-reels').getAttribute('aria-label'));
  ok('the Dev Build switch shows the gold reel with its dev amount', GR.gold && gtxt === '14,600 gold', [GR, gtxt]);
  await p.mouse.click(720, 400); await p.waitForTimeout(100);
  await stale(); await win({ lose: true }); await doneAt(); const D = await st();
  { const F2 = await foc(); ok('Defeat: the same (the end screen holds the focus, no ring)', F2.on === 'sheet' && F2.fv.every(x => x === 'sheet') && F2.ring === 'none', F2); }
  ok('Defeat: the XP and the rank bar only, quieter (no gold, no stamp, no shimmer, no confetti)', D && !D.gold && !D.stamp && !D.shine && D.fx === 0 && /^\+\d/.test(D.num) && await p.evaluate(() => !!document.querySelector('.rw.rw-lose .rw-bar')), D);
  await p.evaluate(() => localStorage.removeItem('im-dev-goldreel'));
  console.log(log.join('\n')); if (errors.length) console.log('PAGE ERRORS:\n' + errors.join('\n')); console.log(bad || errors.length ? 'FAILED' : 'ALL PASS'); await b.close(); process.exit(bad || errors.length ? 1 : 0); })();
