// Feedback you can feel (the polish job): node .test/feel.js     (run bash tools/mkpage.sh first; prints PASS/FAIL lines; exit 1 on a failure or a page error)
//   a press ticks once (the page's own click sound does not double it), a tab and a main action have their own tick; a tap on the map ticks and leaves
//   no ring (the province's highlight confirms it); a Move order pings its destination; a building started is marked at its city (the mark waits while a
//   panel covers the city and plays once it can be seen; the city then carries the work-in-hand arc), its tile glows, and it sounds as work started
//   (not as work finished); a finished building rings like a finished unit; with reduced motion there are no marks and the sounds stay; and every sound,
//   rendered without a loudspeaker, is short, does not clip, is not one bare tone, and none is louder than the explosion.
const pickNation = require('./pick-nation.js');
const { chromium } = require('playwright');
const log = [], errors = []; let bad = 0; const ok = (k, v, info) => { if (!v) bad++; log.push(`${v ? 'PASS' : 'FAIL'}  ${k}${v ? '' : '  ' + JSON.stringify(info ?? null)}`); };
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await ctx.newPage();
  p.on('pageerror', e => errors.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) errors.push('console: ' + m.text()); });
  await p.goto('file://' + __dirname + '/page.html?start=nations'); await require('./pick-nation.js').toPicker(p); await p.waitForTimeout(500);
  const heard = () => p.evaluate(() => window.__fp.heard.slice()), marks = () => p.evaluate(() => window.__fp.FPM.map(m => m.k + (m.k === 'ord' ? (m.atk ? ':atk' : ':move') : '')));
  // the start screen: a press ticks before the game has begun
  await p.evaluate(() => { window.__fp.heard.length = 0; });   // (the lobby's own taps on the way to the picker tick too: count only the picker's)
  await pickNation(p, 'Germany'); let h = await heard(); ok('a press on the start screen ticks', h.length === 1 && h[0] === 'click', h);
  await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && window.__im.S.started !== false && !window.__im.camFly, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { const k = document.querySelector('[data-act="tip-skip"]'); if (k) k.click(); window.__im.S.speed = 0; document.querySelectorAll('.toast').forEach(t => t.remove()); }); await p.waitForTimeout(1200);
  const R = await p.evaluate(() => { const r = document.getElementById('map').getBoundingClientRect(); return [r.left, r.top]; });
  const at = q => p.evaluate(q => { const im = window.__im, P = im.G.P[q]; return im.toScreen(P.x, P.y); }, q).then(a => [a[0] + R[0], a[1] + R[1]]);
  const sc = await p.evaluate(() => { const im = window.__im, S = im.S, G = im.G, cap = S.nations[0].capital, mine = q => !G.P[q].sea && S.owner[q] === 0; let A = -1, A2 = -1;
    for (const P of G.P){ if (P.sea || !mine(P.id) || P.city) continue; const own = P.nbs.filter(q => mine(q) && !G.P[q].city); if (own.length){ A = P.id; A2 = own[0]; break; } }
    for (const a of S.armies) if (a.owner === 0 && (a.at === A || a.at === A2)) for (const t in a.u) a.u[t] = 0; removeEmpty(); const a = im.addArmy(0, A, { inf: 3 }); im.redraw(0); return { cap, A, A2, a: a.id }; });
  // one tick per press: the mouse going down ticks, the click that follows adds nothing
  const n0 = (await heard()).length, dk = p.locator('#dock .dk').first(), bx = await dk.boundingBox();
  await p.mouse.move(bx.x + bx.width/2, bx.y + bx.height/2); await p.mouse.down(); h = await heard(); ok('a dock item ticks as a tab the moment it is pressed', h.length === n0 + 1 && h[h.length - 1] === 'tab', h.slice(n0));
  const pressed = await dk.evaluate(e => getComputedStyle(e).transform + '|' + getComputedStyle(e).backgroundColor); await p.mouse.up(); await p.waitForTimeout(150); h = await heard(); ok('the click that follows does not tick again', h.length === n0 + 1, h.slice(n0));
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  // a tap on the map: a faint tick and no ring
  let xy = await at(sc.A2); const n1 = (await heard()).length; await p.mouse.click(xy[0] + 6, xy[1] + 5); let m = await marks(); h = await heard();
  ok('a tap on the map leaves no ring', !m.length, m); ok('and a faint tick', h.slice(n1).includes('tap'), h.slice(n1));
  await p.waitForTimeout(600);   // (not a double tap with the next one)
  // a Move order: the ping stands on the destination, then goes
  await p.evaluate(id => window.__im.selectArmy(id), sc.a); await p.waitForTimeout(150); await p.keyboard.press('m'); await p.waitForTimeout(150);
  const n2 = (await heard()).length; await p.mouse.click(xy[0], xy[1]); m = await marks(); h = await heard();
  ok('a Move order pings its destination (not as an attack)', m.length === 1 && m[0] === 'ord:move', m); ok('and sounds as an order received', h.slice(n2).includes('order'), h.slice(n2));
  const moving = await p.evaluate(id => { const a = window.__im.S.armies.find(q => q.id === id); return a.to != null || a.path.length > 0; }, sc.a); ok('the force has its order', moving);
  ok('the ping carries the first leg of the route', await p.evaluate(() => { const m = window.__fp.FPM.find(q => q.k === 'ord'); return !!(m && m.leg && m.leg.length === 4); }));
  await p.waitForTimeout(2500); m = await marks(); ok('the ping is gone within 2.5 s', !m.length, m); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  // a building started in the capital: the city sheet's Build menu
  xy = await at(sc.cap); await p.mouse.click(xy[0], xy[1] + 3); await p.waitForTimeout(700); await p.click('[data-act="cs-bld"]'); await p.waitForTimeout(300);
  const n3 = (await heard()).length; await p.click('#sheet [data-act="build"][data-k="fac"]'); m = await marks(); h = (await heard()).slice(n3);
  ok('a building started is marked at its city', m.includes('work'), m); ok('the mark waits while the panel covers the city', await p.evaluate(() => window.__fp.FPM.some(q => q.k === 'work' && q.hold > 0))); ok('it sounds as work started, once, and not as work finished', h.filter(x => x === 'build').length === 1 && !h.includes('ready'), h);
  ok('its tile glows once in the panel', await p.evaluate(() => !!document.querySelector('#sheet .bld.cs-flash, #csheet .cs-flash')));
  const going = await p.evaluate(cap => !!window.__im.S.cons[cap], sc.cap); ok('the building is going up', going);
  await p.evaluate(() => { const x = document.querySelector('#sheet [data-act="resume"]'); if (x) x.click(); }); await p.keyboard.press('Escape'); await p.evaluate(() => { if (window.__im.clearSel) window.__im.clearSel(); }); await p.waitForTimeout(700);
  ok('the mark plays once the city can be seen', await p.evaluate(() => window.__fp.FPM.some(q => q.k === 'work' && !q.hold)), await p.evaluate(() => window.__fp.FPM.map(q => [q.k, q.hold || 0])));
  ok('the busy city carries the work-in-hand arc', await p.evaluate(cap => window.__fp.busy().includes(cap), sc.cap)); await p.waitForTimeout(600);
  // it finishes: the same ring and sound as a finished unit
  const n4 = (await heard()).length; await p.evaluate(cap => { const S = window.__im.S; S.cons[cap].h = 0.01; window.__im.tick(); }, sc.cap); h = (await heard()).slice(n4); ok('a finished building sounds as ready', h.includes('ready'), h);
  // reduced motion: no marks, the sounds stay
  await p.waitForTimeout(1200); await p.keyboard.press('Escape'); await p.emulateMedia({ reducedMotion: 'reduce' }); await p.waitForTimeout(200);
  xy = await at(sc.A); const n5 = (await heard()).length; await p.mouse.click(xy[0] + 8, xy[1] + 6); m = await marks(); h = (await heard()).slice(n5);
  ok('reduced motion: a tap leaves no ring', !m.length, m); ok('reduced motion: the tick stays', h.includes('tap'), h); await p.emulateMedia({ reducedMotion: 'no-preference' });
  // the sounds by numbers
  const S = await p.evaluate(async () => { const out = {}; for (const n of Object.keys(window.__fp.SFX)){ const d = await window.__fp.render(n); let peak = 0, last = 0, zc = 0, e = 0; for (let i = 0; i < d.length; i++){ const a = Math.abs(d[i]); if (a > peak) peak = a; if (a > 0.002) last = i; }
      // not one bare tone: the wave's zero crossings are not evenly spaced (a pure tone's are)
      const gaps = []; let lz = -1; for (let i = 1; i <= last; i++) if ((d[i - 1] < 0) !== (d[i] < 0)){ if (lz >= 0) gaps.push(i - lz); lz = i; } const mean = gaps.reduce((a, b) => a + b, 0)/Math.max(1, gaps.length), sd = Math.sqrt(gaps.reduce((a, b) => a + (b - mean)*(b - mean), 0)/Math.max(1, gaps.length));
      out[n] = { ms: Math.round(last/44.1), peak: +peak.toFixed(3), spread: +(sd/Math.max(1e-9, mean)).toFixed(2) }; } return out; });
  const names = Object.keys(S); log.push('   sounds: ' + names.map(n => `${n} ${S[n].ms} ms peak ${S[n].peak}`).join(', '));
  ok('every old sound is still there, and the new ones', ['click', 'order', 'battle', 'capture', 'lose', 'alarm', 'ready', 'research', 'launch', 'boom', 'win', 'tap', 'tab', 'confirm', 'deny', 'build', 'train'].every(n => S[n]), names);
  ok('no sound clips (peak under 0.9 at full volume)', names.every(n => S[n].peak > 0.005 && S[n].peak < 0.9), names.filter(n => !(S[n].peak > 0.005 && S[n].peak < 0.9)));
  ok('nothing is louder than the explosion', names.every(n => S[n].peak <= S.boom.peak), names.filter(n => S[n].peak > S.boom.peak));
  ok('the interface ticks are short (under 0.15 s), the rest under 2 s', ['click', 'tap', 'tab', 'confirm', 'deny'].every(n => S[n].ms < 150) && names.every(n => S[n].ms < 2000), S);
  ok('no sound is one bare tone', names.every(n => S[n].spread > 0.12), names.filter(n => !(S[n].spread > 0.12)).map(n => n + ' ' + S[n].spread));
  ok('no page errors', !errors.length, errors);
  console.log(log.join('\n')); console.log(bad ? `\n${bad} FAILED` : '\nall passed'); await b.close(); process.exit(bad ? 1 : 0); })().catch(e => { console.log(log.join('\n')); console.error(e); process.exit(1); });
