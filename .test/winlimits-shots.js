// The win in victory points (owner 11 Dec 2026, docs/WIN-LIMITS-1211.md): pictures for the owner, desktop 1600x900 and phone (iPhone 13), as JPG.
//   1 picker: the nation picker's line on how to win          2 briefing: the briefing's win tip
//   3 topbar: the score bar and the side list at the start   3b topbar-vp: the same with 400 VP (the bar shows VP against the limit)
//   4 vbar-tip: the score bar's tooltip
//   5 coalition: Diplomacy > Coalitions, Germany in a 3-member coalition (its VP and its limit)
//   6 help: the field manual's header and its Getting started goal     7 victory: the Victory screen once Germany holds the limit
//   8 stats: World statistics after the win (the line on how the game ended)
// Checks: the score bar reads "<VP>/1225 VP", the coalition limit for 3 is 2,610, the game is won by VP, no page errors.
//   node .test/winlimits-shots.js [out-dir]      (bash tools/mkpage.sh first; exit 1 on a failed check)
const pickNation = require('./pick-nation.js');
const { chromium, devices } = require('playwright'); const path = require('path'), fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, '..', 'shots-winlimits-1211'); fs.mkdirSync(OUT, {recursive:true});
const RES = [['desktop', {viewport:{width:1600, height:900}, deviceScaleFactor:1}], ['phone', {...devices['iPhone 13'], isMobile:false}]];
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), fails = [], all = {};
  for (const [TAG, opt] of RES){ const ctx = await b.newContext(opt), p = await ctx.newPage(), errors = [], W = opt.viewport.width;
    p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::/.test(m.text())) errors.push(m.text()); });
    const clear = () => p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); document.querySelectorAll('[data-act="tip-skip"], [data-act="tip-ok"], .ftip button').forEach(k => k.click()); if (window.__im && window.__im.S) window.__im.S.speed = 0; });
    const shot = async (n, clip) => { await p.waitForTimeout(250); await p.screenshot({ path: path.join(OUT, `${n}-${TAG}.jpg`), type:'jpeg', quality:88, ...(clip ? {clip} : {}) }); };
    const R = all[TAG] = {};
    await p.goto('file://' + __dirname + '/page.html?start=nations'); await p.waitForTimeout(500);
    await pickNation(p, 'Germany'); await p.waitForTimeout(400);
    R.picker = await p.evaluate(() => (document.querySelector('.pickintro') || {}).textContent || '');
    if (!/1,225 victory points/.test(R.picker)) fails.push(TAG + ': picker line: ' + R.picker);
    await shot('1-picker');
    await p.click('[data-act="begin"]'); await p.waitForTimeout(600);
    R.brief = await p.evaluate(() => document.querySelector('#sheet') ? document.querySelector('#sheet').textContent.replace(/\s+/g, ' ') : '');
    if (!/Win: \d+ capitals or 1,225 VP/.test(R.brief)) fails.push(TAG + ': briefing win tip missing');
    await shot('2-briefing');
    await p.click('[data-act="start"]');
    await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 60000 }); await clear();
    // Germany in a coalition with France and Poland
    await p.evaluate(() => { const S = window.__im.S, nat = n => S.nations.findIndex(q => q.name === n), rk = (a, b) => Math.min(a, b) + ',' + Math.max(a, b), m = [0, nat('France'), nat('Poland')];
      for (const a of m) for (const c of m) if (a < c) S.rel[rk(a, c)] = {st:'ally', since:S.hour, until:null}; S.speed = 0; });
    await p.waitForTimeout(1500); await clear();
    R.vbar = await p.evaluate(() => document.querySelector('#vbar').textContent.trim());
    // (the bar shows the better of the two ways to win, as before: at the start that is the capitals for most nations, Germany's 56/1225 VP
    // being 5% against 1/11 capitals' 9%)
    if (!/^\d+\/1225|^\d+\/11 capitals/.test(R.vbar)) fails.push(TAG + ': score bar reads ' + R.vbar);
    await shot('3-topbar');
    await p.hover('#vbar'); await p.waitForTimeout(700);
    R.tip = await p.evaluate(() => { const t = document.getElementById('uitip'); return t ? t.textContent : document.querySelector('#vbar').getAttribute('data-tip') || document.querySelector('#vbar').title; });
    if (!/1,225 VP/.test(R.tip) || !/3,920 VP with 5 or more/.test(R.tip)) fails.push(TAG + ': tooltip: ' + R.tip);
    await shot('4-vbar-tip'); await p.mouse.move(W/2, 600); await p.waitForTimeout(300);
    await p.keyboard.press('d'); await p.waitForTimeout(600); await p.click('[data-act="dp-tab"][data-k="coal"]'); await p.waitForTimeout(600);
    R.coal = await p.evaluate(() => (document.querySelector('.dp-card.mine') || {}).textContent || '');
    if (!/Coalition victory: 2,610 VP/.test(R.coal)) fails.push(TAG + ': coalition card: ' + R.coal.replace(/\s+/g, ' '));
    await shot('5-coalition');
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    await p.keyboard.press('?'); await p.waitForTimeout(700);
    R.help = await p.evaluate(() => (document.querySelector('.hhead') || {}).textContent || '');
    if (!/win with 1,225 victory points/.test(R.help)) fails.push(TAG + ': help header: ' + R.help);
    await shot('6-help');
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    // Germany handed land up to 400 VP: the bar shows the VP against the limit
    const give = to => p.evaluate(to => { const S = window.__im.S, G = window.__im.G, c = G.P[S.nations[0].capital];
      const vp = p => G.P[p].city ? S.clv[p] : 1; let v = 0; for (let p = 0; p < G.P.length; p++) if (S.owner[p] === 0) v += vp(p);
      const L = G.P.filter(P => !P.sea && S.owner[P.id] !== 0 && !S.nations.some(N => N.capital === P.id)).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y));
      for (const P of L){ if (v >= to) break; S.owner[P.id] = 0; v += vp(P.id); } return v; }, to);
    R.vp400 = await give(400); await p.evaluate(() => { window.__im.geoDirty(); window.__im.tick(); window.__im.S.speed = 0; }); await p.waitForTimeout(1500); await clear();
    R.vbar400 = await p.evaluate(() => document.querySelector('#vbar').textContent.trim());
    if (!/^\d+\/1225/.test(R.vbar400)) fails.push(TAG + ': score bar at 400 VP reads ' + R.vbar400);
    await shot('3b-topbar-vp');
    // the bar's trophy and number keep clear of the speed buttons, at 400 VP and at a four-digit 1,100 VP
    const clearOf = () => p.evaluate(() => { const a = document.querySelector('#speed').getBoundingClientRect(), c = document.querySelector('#vbar').getBoundingClientRect(); return {speedRight:Math.round(a.right), vbarLeft:Math.round(c.left), ok:c.left >= a.right - 0.5, txt:document.querySelector('#vbar').textContent.trim()}; });
    R.clear400 = await clearOf(); if (!R.clear400.ok) fails.push(TAG + ': the score bar overlaps the speed buttons at 400 VP ' + JSON.stringify(R.clear400));
    await give(1100); await p.evaluate(() => { window.__im.tick(); window.__im.S.speed = 0; }); await p.waitForTimeout(1200); await clear();
    R.clear1100 = await clearOf(); if (!R.clear1100.ok || !/^\d{4}\/1225/.test(R.clear1100.txt)) fails.push(TAG + ': the score bar at 1,100 VP ' + JSON.stringify(R.clear1100));
    await shot('3c-topbar-1100');
    // the win: the coalition broken up (a coalition win would show its own line), then Germany handed land until it holds 1,225 VP; one hour on
    await p.evaluate(() => { const S = window.__im.S; for (const k in S.rel) if (S.rel[k].st === 'ally') S.rel[k] = {st:'peace', since:S.hour, until:null}; });
    R.win = await give(1230);
    // (the verdict comes with the day's end: the hours played here, up to a day and a bit)
    await p.evaluate(() => { const im = window.__im; for (let i = 0; i < 30 && !im.S.over; i++) im.tick(); });
    await p.waitForFunction(() => window.__im.S.over && document.querySelector('.mo-end'), null, { timeout: 60000 }); await p.waitForTimeout(1500);
    R.over = await p.evaluate(() => [window.__im.S.over, window.__im.S.overReason || '']);
    if (R.over[0] !== 'win') fails.push(TAG + ': not won: ' + R.over);
    await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove())); await shot('7-victory');
    await p.click('.mo-end [data-act="stats-open"], #sheet [data-act="stats-open"]'); await p.waitForTimeout(800);
    R.stats = await p.evaluate(() => document.querySelector('#sheet') ? document.querySelector('#sheet').textContent.replace(/\s+/g, ' ').match(/Germany holds [^.]*\./) : null);
    if (!R.stats) fails.push(TAG + ': no end line on World statistics');
    await shot('8-stats');
    if (errors.length) fails.push(TAG + ': page errors: ' + errors.join(' | '));
    await ctx.close(); }
  await b.close();
  console.log(JSON.stringify(all, null, 1)); if (fails.length){ console.log('FAIL\n' + fails.join('\n')); process.exit(1); } console.log('OK'); })();
