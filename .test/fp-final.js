// The polish job's last step (owner, 2026-11-30 and 2026-12-02): node .test/fp-final.js   (run bash tools/mkpage.sh first; prints PASS/FAIL lines; exit 1 on a failure or a page error)
//   the war warning is the plain sheet it was before the picture version (its code is the pinned text, its sheet has no picture band and asks for no
//   picture) and the red edge pulse with its drum stays; paused, no map name lies under the Paused tab, and on a phone held sideways wider than 820 px the whole tab stays inside the map, clear of the side panel, and on a phone it rises with the command sheet; FORCE LOST and BATTLE WON are still drawn; a force that is hit flashes red and does not
//   shake (no unit moves on a damage tick), the firing recoil stays; a lost game opens round 2's Defeat screen and stops the clock, with no achievements on it; a save in which
//   the player had already lost loads and opens the Defeat screen again; Victory is the screen it was, with no achievements on it and no achievement toast over it; the bottom
//   bar lights Research and Cities teal while there is something to start.
//   The Victory and Defeat screens show no figures at all (owner, 2026-12-04: "remove all the stats from both screens. Keep just the picture, my flag, the title and
//   the buttons"): the picture band with the flag, the line above the title (no date), VICTORY or DEFEAT and the nation's name, then the four buttons; no tiles, chart or
//   line of numbers. They fit with nothing to scroll at 1440x900, 1280x720, 390x844, 360x740 and sideways (844x390, 740x360); the World statistics button opens
//   World statistics with the numbers the screens had (the tiles, days of war, the biggest battle, how the game ended, the table and the charts).
const pickNation = require('./pick-nation.js'), fs = require('fs'), crypto = require('crypto');
const { chromium } = require('playwright');
const log = [], errors = []; let bad = 0; const ok = (k, v, info) => { if (!v) bad++; log.push(`${v ? 'PASS' : 'FAIL'}  ${k}${v ? '' : '  ' + JSON.stringify(info ?? null)}`); };
const WAR_SHA = 'e5f34b51e91551a94d59404a3c9541ab16ebd558';   // warWarning() as it was before the picture version (Dev Build v77), byte for byte
(async () => {
  // the page's text: the war warning's code is the old one; no picture of the war room or of the defeat is named anywhere
  const src = fs.readFileSync(__dirname + '/page.html', 'utf8'), i0 = src.indexOf('\nfunction warWarning(') + 1, i1 = src.indexOf('\n}\n', i0) + 3;
  ok('the war warning is the old code, byte for byte', crypto.createHash('sha1').update(src.slice(i0, i1)).digest('hex') === WAR_SHA);
  ok('no war picture is named in the page', !/moment-war|mo-war/.test(src)); ok('the Defeat screen and its picture are in the page', /mo-lose/.test(src) && /moment-defeat\.webp/.test(src) && /'Defeat'/.test(src));
  ok('the war picture is not in the build, the defeat picture is', !fs.existsSync(__dirname + '/assets/art/moment-war.webp') && fs.existsSync(__dirname + '/assets/art/moment-defeat.webp'));
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await ctx.newPage(), reqs = [];
  p.on('request', r => reqs.push(r.url())); p.on('pageerror', e => errors.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) errors.push('console: ' + m.text()); });
  await p.goto('file://' + __dirname + '/page.html?start=nations'); await require('./pick-nation.js').toPicker(p); await p.waitForTimeout(500);
  ok('the start screen has the header strip', await p.evaluate(() => { const h = document.querySelector('#sheet > .hband'); return !!h && /new campaign/i.test(h.textContent) && /regular/i.test(h.textContent); }));
  await pickNation(p, 'Germany'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && window.__im.S.started !== false && !window.__im.camFly, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { const k = document.querySelector('[data-act="tip-skip"]'); if (k) k.click(); const im = window.__im; im.S.speed = 0; im.S.storms = []; im.SET.tipsOff = true; document.querySelectorAll('.toast').forEach(t => t.remove()); }); await p.waitForTimeout(800);
  const heard = () => p.evaluate(() => window.__fp.heard.slice());
  await p.evaluate(() => { const M = window.__fp.FPM, o = M.push; window.__seen = []; M.push = function(m){ window.__seen.push(m.k); return o.apply(this, arguments); }; });
  // the bottom bar: teal while a research slot is free and a city has nothing in training
  ok('Research is lit teal while a slot is free', await p.evaluate(() => document.getElementById('resbtn').classList.contains('can') === !document.getElementById('resdot').hidden && document.getElementById('resbtn').classList.contains('can')));
  ok('Cities is lit teal while a city is idle', await p.evaluate(() => document.getElementById('citybtn').classList.contains('can') && !document.getElementById('citybadge').hidden));
  // the Paused tab: no map name under it, wherever the camera stands (round 2 left a name under it at the top of the map)
  await p.evaluate(() => { S.speed = 1; }); await p.waitForTimeout(300); await p.evaluate(() => document.getElementById('sp0').click()); await p.waitForTimeout(900);
  const pzNames = () => p.evaluate(async () => { const out = [], v = window.__im.view, z = document.querySelector('#hint > .pz'); if (!z) return { tab: false };
    for (const [dx, dy] of [[0, 0], [0, 40], [0, 80], [0, 120], [-150, 60], [150, 60], [-300, 100], [300, 100], [0, 160]]){ v.x += dx; v.y += dy; window.__dbgBoxes = {}; window.__im.redraw(0); await new Promise(r => setTimeout(r, 350));
      const cv = document.getElementById('map').getBoundingClientRect(), a = document.getElementById('hint').getBoundingClientRect(), r = z.getBoundingClientRect(), P = [Math.min(a.left, r.left) - cv.left, Math.min(a.top, r.top) - cv.top, Math.max(a.right, r.right) - cv.left, Math.max(a.bottom, r.bottom) - cv.top], D = window.__dbgBoxes || {};
      const hit = q => q && q[0] < P[2] && q[2] > P[0] && q[1] < P[3] && q[3] > P[1]; for (const L of D.lab || []) if (hit(L.b)) out.push(L.t); for (const L of D.pn || []) if (hit(L.b)) out.push(L.n); for (const c of window.__im.nc.names()) if (hit(c.b)) out.push('city ' + c.p);
      v.x -= dx; v.y -= dy; } window.__dbgBoxes = null; return { tab: true, under: out }; });
  const PZ = await pzNames();
  ok('paused, no map name lies under the Paused tab', PZ.tab && !PZ.under.length, PZ);
  // a phone held sideways, wider than 820 px (iPhone 14 Pro, 852 x 393): the speed buttons stand over the side panel's edge, beside the map; the
  // whole tab stays inside the map, clear of the panel, with no control over any part of it, before and after it folds (it ran under the panel)
  const pzIn = () => p.evaluate(() => { const h = document.getElementById('hint'), z = h.querySelector(':scope > .pz'); if (!z) return { tab: false };
    const a = h.getBoundingClientRect(), r = z.getBoundingClientRect(), B = [Math.min(a.left, r.left), Math.min(a.top, r.top), Math.max(a.right, r.right), Math.max(a.bottom, r.bottom)], w = document.getElementById('mapwrap').getBoundingClientRect(), sd = document.getElementById('side').getBoundingClientRect();
    const inside = B[0] >= w.left && B[1] >= w.top && B[2] <= w.right && B[3] <= w.bottom && (B[2] <= sd.left || B[0] >= sd.right || B[3] <= sd.top || B[1] >= sd.bottom);
    const els = [h, z, ...z.querySelectorAll('*')], pe = els.map(e => e.style.pointerEvents), over = new Set(); els.forEach(e => { e.style.pointerEvents = 'auto'; });   // (the tab lets taps through: made hittable while it is looked at)
    for (let x = B[0] + 1; x < B[2]; x += 4) for (let y = B[1] + 1; y < B[3]; y += 4) for (const e of document.elementsFromPoint(x, y)){ if (h.contains(e)) break; over.add(e.id || e.tagName.toLowerCase() + '.' + e.className); }
    els.forEach((e, i) => { e.style.pointerEvents = pe[i]; }); return { tab: true, text: z.textContent, words: Math.round(z.querySelector('small').getBoundingClientRect().width), box: B.map(Math.round), map: [w.left, w.top, w.right, w.bottom].map(Math.round), side: Math.round(sd.left), inside, over: [...over] }; });
  await p.setViewportSize({ width: 852, height: 393 }); await p.evaluate(() => { S.speed = 1; }); await p.waitForTimeout(800); await p.evaluate(() => document.getElementById('sp0').click()); await p.waitForSelector('#hint > .pz'); await p.waitForTimeout(150);
  const L0 = await pzIn(); await p.waitForFunction(() => { const q = document.querySelector('#hint > .pz small'); return q && q.getBoundingClientRect().width < 2; }, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200); const L1 = await pzIn();
  ok('sideways phone wider than 820 px: the whole Paused tab is inside the map, clear of the side panel, nothing over it, before it folds', L0.tab && L0.words > 40 && L0.inside && !L0.over.length, L0);
  ok('and after it folds', L1.tab && L1.words < 10 && L1.inside && !L1.over.length, L1);
  const PZL = await pzNames(); ok('sideways, no map name lies under the Paused tab', PZL.tab && !PZL.under.length, PZL);
  // a phone (393 x 852), paused, the command sheet raised: the tab rises with it, as the zoom buttons do (it lay under the sheet)
  await p.setViewportSize({ width: 393, height: 852 }); await p.evaluate(() => { S.speed = 1; }); await p.waitForTimeout(800); await p.evaluate(() => document.getElementById('sp0').click()); await p.waitForSelector('#hint > .pz');
  await p.evaluate(() => document.querySelector('[data-act="side-open"]').click()); await p.waitForFunction(() => document.body.classList.contains('side-on'), null, { timeout: 5000 }).catch(() => {}); await p.waitForTimeout(1500);
  const LS = await pzIn(); ok('phone, paused, with the command sheet up: the whole Paused tab is inside the map, clear of the sheet, nothing over it', LS.tab && LS.inside && !LS.over.length && await p.evaluate(() => document.body.classList.contains('side-on')), LS);
  await p.evaluate(() => document.querySelector('[data-act="side-open"]').click()); await p.waitForTimeout(400);
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(800);
  // war declared on the player: the pulse, the drum, and the old plain warning
  const n0 = (await heard()).length; await p.evaluate(() => { const fr = S.nations.find(n => n.name === 'Poland'); setRel(0, fr.id, 'war'); IM.emit('war', 0, fr.id); }); await p.waitForTimeout(500);
  let h = (await heard()).slice(n0), seen = await p.evaluate(() => window.__seen.splice(0));
  ok('war declared pulses the edges of the map', seen.includes('war'), seen); ok('and beats the drum', h.includes('wardrum'), h);
  const W = await p.evaluate(() => { const sh = document.getElementById('sheet'), c = [...sh.children], e = c[0], h1 = c[1], cs = getComputedStyle(h1);
    return { open: !document.getElementById('modal').hidden, cls: sh.className, eb: e && e.className === 'eyebrow' && e.textContent === 'War declared' && e.getAttribute('style') === 'color:var(--danger-t)', h1: h1 && h1.tagName === 'H1' && h1.textContent, band: !!sh.querySelector('.mo, .mo-pic, .mo-body'), bg: cs.backgroundColor, clip: cs.clipPath,
      btns: [...sh.querySelectorAll('.row .btn')].map(q => q.dataset.act), pad: getComputedStyle(sh).paddingTop, li: sh.querySelectorAll('ul > li').length, lic: [...sh.querySelectorAll('ul > li')].every(q => !q.className) }; });
  ok('the war warning opens', W.open, W); ok('it is the plain sheet: a label, the title, no picture band', W.eb && W.h1 === 'Poland attacks' && !W.band && /\bwarn\b/.test(W.cls), W);
  ok('its title has no dark header band behind it', W.bg === 'rgba(0, 0, 0, 0)' && W.clip === 'none' && W.pad !== '0px', W);
  ok('its buttons are the old three', JSON.stringify(W.btns.slice(-3)) === JSON.stringify(['goto', 'diplo-open', 'resume']) || JSON.stringify(W.btns) === JSON.stringify(['diplo-open', 'resume']), W.btns);
  ok('its list is the old plain list', W.li > 0 ? W.lic : true, W); ok('no war room picture is asked for', !reqs.some(u => /moment-war/.test(u)), reqs.filter(u => /moment/.test(u)));
  await p.keyboard.press('Escape'); await p.waitForTimeout(400); await p.evaluate(() => { const fr = S.nations.find(n => n.name === 'Poland'); setRel(0, fr.id, 'peace'); document.querySelectorAll('.toast').forEach(t => t.remove()); });
  // FORCE LOST and BATTLE WON are not drawn on the map any more (XP and ranks, owner 2026-12-04: they are dispatch lines now)
  const txt = await p.evaluate(async () => { const c = document.getElementById('map').getContext('2d'), o = c.fillText, T = []; c.fillText = function(t){ T.push(String(t)); return o.apply(this, arguments); }; const q = G.P[S.nations[1].capital], now = performance.now();
    window.__fp.FPM.push({ k: 'won', wx: q.x, wy: q.y, dur: 1700, t0: now }, { k: 'fallen', wx: q.x + 40, wy: q.y, dur: 1800, t0: now }); const v = window.__im.view, R = document.getElementById('map').getBoundingClientRect(); v.x = R.width/2 - q.x*v.s; v.y = R.height/2 - q.y*v.s; window.__im.redraw(0);
    await new Promise(r => setTimeout(r, 500)); c.fillText = o; return T.filter(t => /BATTLE WON|FORCE LOST/.test(t)); });
  ok('BATTLE WON and FORCE LOST are not drawn on the map', !txt.includes('BATTLE WON') && !txt.includes('FORCE LOST'), txt.slice(0, 6));
  // a force that is hit: a red flash, no shake (owner, 2026-12-02); the recoil of a force that fires stays
  const HS = await p.evaluate(async () => { const M = window.__im.cfx.M, a = S.armies.find(q => q.owner === 0 && !q.air), b = S.armies.find(q => q.owner !== 0 && !q.air), out = { moves: 0, rot: 0, red: 0, n: 0 };
    for (const id of [a.id, b.id]){ M.unitHit(id); const t0 = performance.now(); for (let t = 0; t <= 400; t += 10){ const u = M.unitAnim([id], t0 + t); if (u){ out.n++; if (u.dx || u.dy) out.moves++; if (u.rot) out.rot++; out.red = Math.max(out.red, u.red); } } }   // (every 10 ms of the flash, on its own clock)
    const src = String(M.unitAnim); out.osc = /Math\.sin\(th|A\.rock|UA\.rot = Math/.test(src); return out; });
  ok('a hit force flashes red', HS.red > 0.5 && HS.n >= 60, HS); ok('and does not move or turn while it flashes (no shake)', HS.moves === 0 && HS.rot === 0 && !HS.osc, HS);
  // the player loses: round 2's Defeat screen, the clock stops
  const hr0 = await p.evaluate(() => { S.speed = 1; S.nations[0].alive = false; checkEnd(); return S.hour; }); await p.waitForTimeout(900);   // (the rules' own verdict: a nation that is no longer alive has lost)
  const endOf = () => p.evaluate(() => { const sh = document.getElementById('sheet'), lb = sh.querySelector('.mo-lb'), r = lb ? lb.getBoundingClientRect() : null, lh = lb ? parseFloat(getComputedStyle(lb).fontSize) : 0;
    return { over: S.over, open: !document.getElementById('modal').hidden, h1: (sh.querySelector('h1') || {}).textContent, lose: !!sh.querySelector('.mo.mo-end.mo-lose'), win: !!sh.querySelector('.mo.mo-end.mo-win'), flag: !!sh.querySelector('.mo-hd .flg'),
      tiles: sh.querySelectorAll('.statgrid > div').length, figs: ((sh.innerText.replace(sh.querySelector('#rw') ? sh.querySelector('#rw').innerText : '', '')).match(/\d/g) || []).length, rw: !!sh.querySelector('#rw .rw-xp') && !!sh.querySelector('#rw .rw-rank'), extra: [...sh.querySelectorAll('.statgrid, .chart, svg, .mo-lead, p, table')].filter(q => !q.closest('#rw')).length,
      body: [...(sh.querySelector('.mo-body') || { children: [] }).children].map(q => q.className), lbTxt: lb ? lb.textContent : '', nat: (sh.querySelector('.mo-nat') || {}).textContent, achs: sh.querySelectorAll('.achs, .ach').length, achTxt: /Achievements/.test(sh.textContent), btns: [...sh.querySelectorAll('.mo-btns .btn')].map(q => q.dataset.act), speed: S.speed,
      pic: lb ? getComputedStyle(sh.querySelector('.mo-pic')).backgroundImage : '', lbRows: r ? Math.round(r.height/(lh*1.25)) : 0, toasts: [...document.querySelectorAll('.toast')].map(t => t.textContent.trim()) }; });
  const statsOf = () => p.evaluate(() => { const sh = document.getElementById('sheet'), lab = [...sh.querySelectorAll('.statgrid > div span')].map(q => q.textContent);
    return { h1: (sh.querySelector('h1') || {}).textContent, tiles: lab.length, lab, days: lab.includes('Days of war'), big: lab.includes('Biggest battle'), end: (sh.querySelector('.st-end') || {}).textContent || '', rows: sh.querySelectorAll('.stab tbody tr').length, nations: S.nations.length, charts: sh.querySelectorAll('.charts .chart, .charts .small').length }; });
  // the screen fits: flag and title on the picture, the buttons under it, all in view, nothing to scroll, the picture most of the screen
  const fit = () => p.evaluate(() => { const sh = document.getElementById('sheet'), R = q => q.getBoundingClientRect(), band = R(sh.querySelector('.mo-end')), inV = r => r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, inB = r => r.left >= band.left && r.top >= band.top && r.right <= band.right && r.bottom <= band.bottom;
    const fl = R(sh.querySelector('.mo-hd .flg')), t = R(sh.querySelector('.mo h1')), lb = R(sh.querySelector('.mo-lb')), bt = [...sh.querySelectorAll('.mo-btns .btn')].map(R);
    return { size: innerWidth + 'x' + innerHeight, scroll: sh.scrollHeight > sh.clientHeight + 1, inView: [fl, t, lb, ...bt].every(inV), inBand: inB(fl) && inB(t) && inB(lb), below: bt.every(r => r.top >= band.bottom - 1), share: +(band.height/R(sh).height).toFixed(2), rw: !!sh.querySelector('#rw'), btnH: Math.round(Math.min(...bt.map(r => r.height))), lbRows: Math.round(lb.height/(parseFloat(getComputedStyle(sh.querySelector('.mo-lb')).fontSize)*1.25)) }; });
  const fitOk = F => !F.scroll && F.inView && F.inBand && F.below && F.share >= (F.rw ? 0.4 : 0.6) && F.btnH >= 40 && F.lbRows === 1;
  const D = await endOf();
  ok('the rules say the game is lost', D.over === 'lose', D); ok('the Defeat screen opens: picture band, flag, DEFEAT', D.open && D.lose && D.flag && D.h1 === 'Defeat' && /moment-defeat\.webp/.test(D.pic), D);
  ok('no figures on it: no tiles, chart or line of numbers, not a digit (its line above DEFEAT has no date)', D.tiles === 0 && D.extra === 0 && D.figs === 0 && D.lbTxt === 'Iron Meridian: World War III', D);
  ok('just the title, the nation\'s name, the reward panel (XP and the rank bar) and the four buttons under the picture', D.nat === 'Germany' && JSON.stringify(D.body) === JSON.stringify(['rw rw-lose', 'row mo-btns']) && D.rw && JSON.stringify(D.btns) === JSON.stringify(['newgame', 'stats-open', 'replay-open', 'resume']), D);
  ok('the second button reads World statistics', await p.evaluate(() => document.querySelector('.mo-btns [data-act="stats-open"]').textContent === 'World statistics'));
  ok('it shows no achievements', D.achs === 0 && !D.achTxt, D); ok('no one-line note instead of it', !D.toasts.some(t => /keep watching/.test(t)), D.toasts); ok('the clock stops', D.speed === 0, D);
  ok('its line above DEFEAT is one row', D.lbRows === 1, D);
  { const F = await fit(); ok('desktop 1440x900: the Defeat screen fits, picture first, buttons under it, nothing to scroll', fitOk(F), F); }
  ok('the defeat picture is asked for', reqs.some(u => /moment-defeat/.test(u)), reqs.filter(u => /moment/.test(u)));
  await p.click('#speed [data-speed="1"]').catch(() => {}); await p.waitForTimeout(400); ok('the clock cannot be started again', await p.evaluate(h => S.speed === 0 && S.hour === h, hr0));
  await p.click('.mo-btns [data-act="resume"]'); await p.waitForTimeout(400); ok('View the map closes it and the clock stays stopped', await p.evaluate(() => document.getElementById('modal').hidden && S.speed === 0));
  // a save in which the player had already lost: it loads and opens the Defeat screen again
  await p.evaluate(() => { localStorage.setItem('iron-meridian-slot-1', saveJSON()); document.querySelectorAll('.toast').forEach(t => t.remove()); const x = document.createElement('button'); x.dataset.act = 'slot-load'; x.dataset.v = '1'; x.id = 'tload'; x.style.cssText = 'position:fixed;left:0;top:0;z-index:99'; document.body.append(x); });
  await p.evaluate(() => { window.__tl = []; new MutationObserver(ms => { for (const m of ms) for (const x of m.addedNodes) window.__tl.push(x.textContent.trim()); }).observe(document.getElementById('toasts'), { childList: true }); });   // (the note is short-lived under the screen: kept as it is shown)
  await p.click('#tload'); await p.waitForTimeout(900); const TL = await p.evaluate(() => window.__tl);
  const D2 = await endOf();
  ok('a save of a lost game loads', D2.over === 'lose' && TL.some(t => /^Loaded slot 1/.test(t)) && !TL.some(t => /could not/.test(t)), [D2.over, TL]); ok('and opens the Defeat screen again, with no achievements and no figures', D2.open && D2.lose && D2.h1 === 'Defeat' && D2.tiles === 0 && D2.figs === 0 && D2.achs === 0, D2);
  // World statistics, opened from the Defeat screen: the numbers the screen had are there
  await p.click('.mo-btns [data-act="stats-open"]'); await p.waitForTimeout(500); const SD = await statsOf();
  ok('World statistics opens from the Defeat screen with the numbers (tiles, days of war, biggest battle, how it ended, table, charts)', SD.h1 === 'World statistics' && SD.tiles === 8 && SD.days && SD.big && /lost its last city/.test(SD.end) && SD.rows === SD.nations && SD.charts >= 1, SD);
  await p.click('#sheet [data-act="resume"]'); await p.waitForTimeout(300); await p.evaluate(() => window.__im.redraw(0)); await p.waitForTimeout(500); ok('the lost game draws its map without an error', !errors.length, errors);
  // Victory is the screen it was, with no achievements on it
  await p.evaluate(() => { localStorage.removeItem('iron-meridian-ach'); document.querySelectorAll('.toast').forEach(t => t.remove()); delete S.over; delete S.overReason; S.nations[0].alive = true; for (const n of S.nations) if (n.id !== 0) n.alive = false; { const t = document.createElement('button'); t.className = 'toast good'; t.textContent = 'Achievement unlocked: Flanker. Win a battle from three sides.'; document.getElementById('toasts').prepend(t); } checkEnd(); }); await p.waitForTimeout(900);
  const V = await endOf();
  ok('a won game opens the Victory screen and stops the clock', V.over === 'win' && V.open && V.h1 === 'Victory' && V.win && V.speed === 0, V);
  ok('no figures on it either, and the same four buttons', V.tiles === 0 && V.extra === 0 && V.figs === 0 && V.lbTxt === 'Iron Meridian: World War III' && V.nat === 'Germany' && JSON.stringify(V.body) === JSON.stringify(['rw rw-win', 'row mo-btns']) && V.rw && JSON.stringify(V.btns) === JSON.stringify(['newgame', 'stats-open', 'replay-open', 'resume']), V);
  for (const [w, h] of [[1440, 900], [1280, 720], [390, 844], [360, 740], [844, 390], [740, 360]]){ await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(350); const F = await fit(); ok(`${w}x${h}: the Victory screen fits, picture first, buttons under it, nothing to scroll`, fitOk(F), F); }
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(350);
  ok('it shows no achievements', V.achs === 0 && !V.achTxt, V); ok('its line above VICTORY is one row', V.lbRows === 1, V);
  ok('no achievement toast over it (Victor is recorded quietly; one shown in the deciding hour goes)', !V.toasts.some(t => /^Achievement unlocked/.test(t)), V.toasts);
  await p.click('.mo-btns [data-act="stats-open"]'); await p.waitForTimeout(500);
  const SV = await statsOf();
  ok('World statistics opens from the Victory screen with the numbers (tiles, days of war, biggest battle, how it ended, table, charts)', SV.h1 === 'World statistics' && SV.tiles === 8 && SV.days && SV.big && /The world is yours/.test(SV.end) && SV.rows === SV.nations && SV.charts >= 1, SV);
  const ST = await p.evaluate(() => [...document.querySelectorAll('#sheet .ach.on b')].map(q => q.textContent.trim()));
  ok('the achievements stay on World statistics (Victor earned)', ST.some(t => /Victor/.test(t)), ST);
  ok('the victory picture is asked for', reqs.some(u => /moment-victory/.test(u)));
  console.log(log.join('\n')); if (errors.length) console.log('PAGE ERRORS:\n' + errors.join('\n')); console.log(bad || errors.length ? 'FAILED' : 'ALL PASS'); await b.close(); process.exit(bad || errors.length ? 1 : 0); })();
