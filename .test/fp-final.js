// The polish job's last step (owner, 2026-11-30): node .test/fp-final.js   (run bash tools/mkpage.sh first; prints PASS/FAIL lines; exit 1 on a failure or a page error)
//   the war warning is the plain sheet it was before the picture version (its code is the pinned text, its sheet has no picture band and asks for no
//   picture) and the red edge pulse with its drum stays; a lost game opens no screen: one line says so, nothing covers the map, the clock runs on, the
//   camera moves, FORCE LOST and BATTLE WON are still drawn; a save in which the player had already lost loads and says the same line; Victory is the
//   screen it was and shows the achievement it earns as earned; the bottom bar lights Research and Cities teal while there is something to start.
const pickNation = require('./pick-nation.js'), fs = require('fs'), crypto = require('crypto');
const { chromium } = require('playwright');
const log = [], errors = []; let bad = 0; const ok = (k, v, info) => { if (!v) bad++; log.push(`${v ? 'PASS' : 'FAIL'}  ${k}${v ? '' : '  ' + JSON.stringify(info ?? null)}`); };
const WAR_SHA = 'e5f34b51e91551a94d59404a3c9541ab16ebd558';   // warWarning() as it was before the picture version (Dev Build v77), byte for byte
(async () => {
  // the page's text: the war warning's code is the old one; no picture of the war room or of the defeat is named anywhere
  const src = fs.readFileSync(__dirname + '/page.html', 'utf8'), i0 = src.indexOf('\nfunction warWarning(') + 1, i1 = src.indexOf('\n}\n', i0) + 3;
  ok('the war warning is the old code, byte for byte', crypto.createHash('sha1').update(src.slice(i0, i1)).digest('hex') === WAR_SHA);
  ok('no war or defeat picture is named in the page', !/moment-war|moment-defeat|mo-war|mo-lose/.test(src)); ok('the Defeat title is gone from the page', !/>Defeat<|'Defeat'/.test(src));
  ok('the two pictures are not in the build', !fs.existsSync(__dirname + '/assets/art/moment-war.webp') && !fs.existsSync(__dirname + '/assets/art/moment-defeat.webp'));
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await ctx.newPage(), reqs = [];
  p.on('request', r => reqs.push(r.url())); p.on('pageerror', e => errors.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) errors.push('console: ' + m.text()); });
  await p.goto('file://' + __dirname + '/page.html?start=nations'); await p.waitForSelector('[data-act="pick"]'); await p.waitForTimeout(500);
  ok('the start screen has the header strip', await p.evaluate(() => { const h = document.querySelector('#sheet > .hband'); return !!h && /new campaign/i.test(h.textContent) && /regular/i.test(h.textContent); }));
  await pickNation(p, 'Germany'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && window.__im.S.started !== false && !window.__im.camFly, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { const k = document.querySelector('[data-act="tip-skip"]'); if (k) k.click(); const im = window.__im; im.S.speed = 0; im.S.storms = []; im.SET.tipsOff = true; document.querySelectorAll('.toast').forEach(t => t.remove()); }); await p.waitForTimeout(800);
  const heard = () => p.evaluate(() => window.__fp.heard.slice());
  await p.evaluate(() => { const M = window.__fp.FPM, o = M.push; window.__seen = []; M.push = function(m){ window.__seen.push(m.k); return o.apply(this, arguments); }; });
  // the bottom bar: teal while a research slot is free and a city has nothing in training
  ok('Research is lit teal while a slot is free', await p.evaluate(() => document.getElementById('resbtn').classList.contains('can') === !document.getElementById('resdot').hidden && document.getElementById('resbtn').classList.contains('can')));
  ok('Cities is lit teal while a city is idle', await p.evaluate(() => document.getElementById('citybtn').classList.contains('can') && !document.getElementById('citybadge').hidden));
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
  // the player loses: no screen, one line, the map stays the player's
  const sv0 = await p.evaluate(() => saveJSON().length); const hr0 = await p.evaluate(() => { S.speed = 1; S.nations[0].alive = false; checkEnd(); return S.hour; }); await p.waitForTimeout(600);   // (the rules' own verdict: a nation that is no longer alive has lost)
  const L = await p.evaluate(() => ({ over: S.over, modal: document.getElementById('modal').hidden, toasts: [...document.querySelectorAll('.toast')].map(t => t.textContent), keep: document.querySelectorAll('.toast.keep').length, speed: S.speed,
    top: (() => { const r = document.getElementById('map').getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2); return e && e.id; })() }));
  ok('the rules say the game is lost', L.over === 'lose', L); ok('no screen opens', L.modal === true, L);
  ok('one line says it and that the map can be watched', L.keep === 1 && L.toasts.some(t => /^Germany has fallen\. You can keep watching the map\.$/.test(t.trim())), L.toasts);
  ok('nothing covers the map', L.top === 'map', L.top); ok('the clock is not stopped', L.speed > 0, L);
  await p.waitForTimeout(5200); ok('the line stays longer than an ordinary note (12 s, not 4.5)', await p.evaluate(() => document.querySelectorAll('.toast.keep:not(.out)').length === 1));
  await p.click('#sp0'); await p.waitForTimeout(200); const sp0 = await p.evaluate(() => S.speed); await p.click('#speed [data-speed="4"]'); await p.waitForTimeout(200); const sp4 = await p.evaluate(() => S.speed); ok('the speed buttons still work', sp0 === 0 && sp4 === 4, [sp0, sp4]);
  const ran = await p.waitForFunction(h => S.hour > h, hr0, { timeout: 30000 }).then(() => true, () => false); ok('the clock runs on', ran, [hr0, await p.evaluate(() => S.hour)]); await p.click('#speed [data-speed="1"]');
  const v0 = await p.evaluate(() => ({ ...window.__im.view })), mr = await p.evaluate(() => { const r = document.getElementById('map').getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; });
  await p.mouse.move(mr[0], mr[1]); await p.mouse.down(); await p.mouse.move(mr[0] - 160, mr[1] - 90, { steps: 6 }); await p.mouse.up(); await p.mouse.wheel(0, -300); await p.waitForTimeout(600);
  const v1 = await p.evaluate(() => ({ ...window.__im.view })); ok('the camera pans and zooms', Math.abs(v1.x - v0.x) > 50 && v1.s !== v0.s, [v0, v1]);
  // FORCE LOST and BATTLE WON are still drawn
  const txt = await p.evaluate(async () => { const c = document.getElementById('map').getContext('2d'), o = c.fillText, T = []; c.fillText = function(t){ T.push(String(t)); return o.apply(this, arguments); }; const q = G.P[S.nations[1].capital], now = performance.now();
    window.__fp.FPM.push({ k: 'won', wx: q.x, wy: q.y, dur: 1700, t0: now }, { k: 'fallen', wx: q.x + 40, wy: q.y, dur: 1800, t0: now }); const v = window.__im.view, R = document.getElementById('map').getBoundingClientRect(); v.x = R.width/2 - q.x*v.s; v.y = R.height/2 - q.y*v.s; window.__im.redraw(0);
    await new Promise(r => setTimeout(r, 500)); c.fillText = o; return T.filter(t => /BATTLE WON|FORCE LOST/.test(t)); });
  ok('BATTLE WON and FORCE LOST are still drawn', txt.includes('BATTLE WON') && txt.includes('FORCE LOST'), txt.slice(0, 6));
  // a save in which the player had already lost: it loads, says the line, opens no screen
  await p.evaluate(() => { S.speed = 0; localStorage.setItem('iron-meridian-slot-1', saveJSON()); document.querySelectorAll('.toast').forEach(t => t.remove()); const x = document.createElement('button'); x.dataset.act = 'slot-load'; x.dataset.v = '1'; x.id = 'tload'; x.style.cssText = 'position:fixed;left:0;top:0;z-index:99'; document.body.append(x); });
  await p.click('#tload'); await p.waitForTimeout(700);
  const L2 = await p.evaluate(() => ({ over: S.over, modal: document.getElementById('modal').hidden, toasts: [...document.querySelectorAll('.toast')].map(t => t.textContent.trim()), alive: S.nations[0].alive })); await p.evaluate(() => document.getElementById('tload').remove());
  ok('a save of a lost game loads', L2.over === 'lose' && L2.toasts.some(t => /^Loaded slot 1/.test(t)), L2); ok('and says the same line, with no screen', L2.modal && L2.toasts.some(t => /has fallen\. You can keep watching the map\./.test(t)), L2);
  await p.click('#speed [data-speed="1"]'); await p.waitForTimeout(300); const h2 = await p.evaluate(() => S.hour); await p.evaluate(() => { for (let i = 0; i < 48; i++) window.__im.tick(); }); const h3 = await p.evaluate(() => S.hour);
  ok('the lost game plays on for two days without an error', h3 >= h2 + 47 && !errors.length, [h2, h3, errors]);
  // Victory is the screen it was; the achievement it earns shows as earned, gold
  await p.evaluate(() => { localStorage.removeItem('iron-meridian-ach'); document.querySelectorAll('.toast').forEach(t => t.remove()); delete S.over; delete S.overReason; S.nations[0].alive = true; for (const n of S.nations) if (n.id !== 0) n.alive = false; checkEnd(); }); await p.waitForTimeout(900);
  const V = await p.evaluate(() => { const sh = document.getElementById('sheet'), a = [...sh.querySelectorAll('.ach')]; return { over: S.over, open: !document.getElementById('modal').hidden, h1: (sh.querySelector('h1') || {}).textContent, win: !!sh.querySelector('.mo.mo-end.mo-win'), speed: S.speed,
    eb: (sh.querySelector('.achs') && sh.querySelector('.achs').previousElementSibling || {}).textContent, on: a.filter(q => q.classList.contains('on')).map(q => q.querySelector('b').textContent.trim()), nw: a.filter(q => q.classList.contains('new')).length, btns: [...sh.querySelectorAll('.mo-btns .btn')].map(q => q.dataset.act) }; });
  ok('a won game opens the Victory screen and stops the clock', V.over === 'win' && V.open && V.h1 === 'Victory' && V.win && V.speed === 0, V);
  ok('its four buttons are there', JSON.stringify(V.btns) === JSON.stringify(['newgame', 'stats-open', 'replay-open', 'resume']), V.btns);
  ok('the achievement earned with the win shows as earned, gold', V.on.some(t => /Victor/.test(t)) && V.nw >= 1 && /· [1-9]\d* of/.test(V.eb || ''), V);
  ok('the victory picture is asked for', reqs.some(u => /moment-victory/.test(u)));
  console.log(log.join('\n')); if (errors.length) console.log('PAGE ERRORS:\n' + errors.join('\n')); console.log(bad || errors.length ? 'FAILED' : 'ALL PASS'); await b.close(); process.exit(bad || errors.length ? 1 : 0); })();
