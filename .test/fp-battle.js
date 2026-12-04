// Battles you can see and feel (the polish job, round 2): node .test/fp-battle.js   (run bash tools/mkpage.sh first; prints PASS/FAIL lines; exit 1 on a failure or a page error)
//   a battle of the player's lights an ember and flares once with its own sound; the ember is ambient motion (it asks for frames as the storms do, never
//   for fast ones) and paused it asks for none (the still glow); a battle the player wins and a force lost make no sound and leave no mark on the map
//   any more (XP and ranks, owner 2026-12-04: they are dispatch lines, "Battle won in ..." with its XP line under it); a battle
//   between others the player only sees makes no sound; war declared on the player pulses the map and beats the drum; Effects Off draws nothing and Reduced
//   motion leaves no marks (the sounds stay); the new sounds are short and none is louder than the explosion; the rules' state is never touched.
const pickNation = require('./pick-nation.js');
const { chromium } = require('playwright');
const log = [], errors = []; let bad = 0; const ok = (k, v, info) => { if (!v) bad++; log.push(`${v ? 'PASS' : 'FAIL'}  ${k}${v ? '' : '  ' + JSON.stringify(info ?? null)}`); };
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await ctx.newPage();
  p.on('pageerror', e => errors.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) errors.push('console: ' + m.text()); });
  await p.goto('file://' + __dirname + '/page.html?start=nations'); await require('./pick-nation.js').toPicker(p); await p.waitForTimeout(500);
  await pickNation(p, 'Germany'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && window.__im.S.started !== false && !window.__im.camFly, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { const k = document.querySelector('[data-act="tip-skip"]'); if (k) k.click(); const im = window.__im; im.S.speed = 0; im.S.storms = []; im.SET.saver = true; im.SET.fx = 'high'; document.querySelectorAll('.toast').forEach(t => t.remove()); }); await p.waitForTimeout(800);
  const heard = () => p.evaluate(() => window.__fp.heard.slice()), marks = () => p.evaluate(() => window.__fp.FPM.map(m => m.k)), seen = () => p.evaluate(() => window.__seen.splice(0)), embers = () => p.evaluate(() => [...window.__fp.FPB.values()].filter(e => !e.out).map(e => e.p));
  await p.evaluate(() => { const M = window.__fp.FPM, o = M.push; window.__seen = []; M.push = function(m){ window.__seen.push(m.k); return o.apply(this, arguments); }; });   // (every mark as it is made: a slow machine may be past its short life before the test looks)
  const ticks = (n, until) => p.evaluate(([n, until]) => { for (let i = 0; i < n; i++){ window.__im.tick(); if (until && window.__fp.heard.includes(until)) return i + 1; } return n; }, [n, until]);
  const look = (q, hx) => p.evaluate(([q, hx]) => { const im = window.__im, v = im.view, P = G.P[q], s = hx/(im.hexPx()/v.s), R = document.getElementById('map').getBoundingClientRect(); v.s = s; v.x = R.width/2 - P.x*s; v.y = R.height/2 - P.y*s; im.redraw(0); }, [q, hx]);
  // war with Poland; a strong force of ours meets a weak one in one of our own border provinces (no capture follows a win there)
  const sc = await p.evaluate(() => { const foe = S.nations.find(n => n.name === 'Poland'), cz = S.nations.find(n => n.name === 'Czechia') || S.nations.find(n => n.name === 'France'); setRel(0, foe.id, 'war');
    const own = G.P.filter(q => !q.sea && S.owner[q.id] === 0 && !q.city && q.nbs.some(v => S.owner[v] === foe.id)), theirs = G.P.filter(q => !q.sea && S.owner[q.id] === foe.id && !q.city && q.nbs.some(v => S.owner[v] === 0));
    const A = own[0].id, B = theirs[0].id; for (const a of S.armies) if (a.at === A || a.at === B) for (const t in a.u) a.u[t] = 0; removeEmpty();
    addArmy(0, A, {inf:8, tank:4, art:2}); addArmy(foe.id, A, {inf:1}); return { A, B, foe: foe.id }; });
  await look(sc.A, 60); const n0 = (await heard()).length; await ticks(1); await p.waitForTimeout(300);
  let h = (await heard()).slice(n0), m = await seen(), e = await embers();
  ok('a battle of the player lights an ember', e.includes(sc.A), e); ok('first contact flares once', m.filter(k => k === 'con').length === 1, m); ok('and cracks once', h.filter(x => x === 'contact').length === 1, h);
  // paused, the battle on screen: no redraw at all (the ember holds still); the saver is on
  await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); }); await p.mouse.move(5, 5); await p.waitForTimeout(8000);
  // (the page's own fight display keeps a paused battle drawing, as before this change; what is checked is that the ember adds no request of its own)
  const src = require('fs').readFileSync(__dirname + '/page.html', 'utf8').split('\n'), ln = src.findIndex(l => l.includes('if (live && !calm) animAmb();')) + 1, key = 'a' + ln;
  const tally = (ms, sp) => p.evaluate(([ms, sp]) => new Promise(r => { const RD = window.__im.rd; S.speed = sp; RD.dbg = {}; setTimeout(() => { const d = RD.dbg; RD.dbg = null; S.speed = 0; r(d); }, ms); }), [ms, sp]);
  const idle = await tally(2500, 0); ok('paused, the ember asks for no frame', ln > 0 && !idle[key], [key, idle]);
  // who asks for frames while it runs: the ember asks as ambient motion only
  const why = await tally(2500, 1), fast = Object.keys(why).filter(k => k === 'f' + ln || k === 'r' + ln);
  ok('running, the ember asks for ambient frames only', why[key] > 0 && !fast.length, [key, why]);
  // the battle is won: the ring and the two notes, a moment later
  const n1 = (await heard()).length, L1 = await p.evaluate(() => S.log.length); await p.evaluate(() => { S.speed = 1; }); let won = false; for (let i = 0; i < 60 && !won; i++){ await ticks(1); await p.waitForTimeout(700); won = await p.evaluate(L1 => S.log.slice(0, S.log.length - L1).some(e => /^Battle won in /.test(e.text)), L1); }
  h = (await heard()).slice(n1); m = await seen();
  ok('a battle won: its dispatch line "Battle won in ..."', won, h); ok('no sound and no mark on the map for it (XP and ranks)', !h.includes('won') && !m.includes('won'), [h, m]); ok('and its ember goes out', !(await embers()).includes(sc.A), await embers());
  ok('its XP line follows it in the dispatches', await p.evaluate(() => { const f = window.__xp.feed(20), i = f.findIndex(e => /^Battle won in /.test(e.text)); return i >= 0 && f[i + 1] && f[i + 1].kind === 'xp' && /^\+\d+ XP for defeating enemy /.test(f[i + 1].text); }));
  // a force of ours destroyed in the enemy's province: the falling note
  // (the battle's own events, sent as the rules send them: whether the computer stays to finish a weak force is its own business)
  await look(sc.B, 60); const n2 = (await heard()).length;
  await p.evaluate(sc => { S.speed = 0; const mine = addArmy(0, sc.B, {inf:1}), en = addArmy(sc.foe, sc.B, {inf:10, tank:10, art:6}), sides = new Map([[0, [mine]], [sc.foe, [en]]]); S.battles.push(sc.B); IM.emit('fxBattle', sc.B, [0, sc.foe], sides, [mine, en]); window.__im.redraw(0);
    setTimeout(() => { for (const t in mine.u) mine.u[t] = 0; IM.emit('fxWreck', sc.B, [0, sc.foe], mine); removeEmpty(); S.battles = S.battles.filter(q => q !== sc.B); window.__im.redraw(0); }, 400); }, sc);
  await seen(); await p.waitForTimeout(3500); h = (await heard()).slice(n2); m = await seen();
  ok('a force lost: no falling note any more', !h.includes('fallen'), h); ok('and no red ring', !m.includes('fallen'), m);
  // a battle between two others that the player sees: an ember, no flare, no sound
  const n2b = (await heard()).length; const oth = await p.evaluate(sc => { const cz = S.nations.find(n => n.name === 'Czechia'); if (!cz) return null; const a1 = addArmy(cz.id, sc.A, {inf:3}), a2 = addArmy(sc.foe, sc.A, {inf:3}), sides = new Map([[cz.id, [a1]], [sc.foe, [a2]]]);
    S.battles.push(sc.A); IM.emit('fxBattle', sc.A, [cz.id, sc.foe], sides, [a1, a2]); const lit = window.__fp.FPB.has(sc.A) && !window.__fp.FPB.get(sc.A).mine, mk = window.__fp.FPM.some(q => q.k === 'con' && q.e && q.e.p === sc.A);
    for (const a of [a1, a2]) for (const t in a.u) a.u[t] = 0; removeEmpty(); S.battles = S.battles.filter(q => q !== sc.A); window.__im.redraw(0); return { lit, mk }; }, sc);
  await p.waitForTimeout(900); h = (await heard()).slice(n2b); if (oth){ ok("a battle of others in sight: an ember, no flare", oth.lit && !oth.mk, oth); ok('it ends without a sound', !h.includes('won') && !h.includes('fallen') && !h.includes('contact'), h); }
  // war declared on the player: the pulse and the drum; never in the popup's way
  await p.evaluate(() => { S.speed = 0; document.querySelectorAll('.toast').forEach(t => t.remove()); }); await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  const n3 = (await heard()).length; await p.evaluate(() => { const fr = S.nations.find(n => n.name === 'France'); setRel(0, fr.id, 'war'); IM.emit('war', 0, fr.id); }); m = await seen(); h = (await heard()).slice(n3);
  ok('war declared pulses the map', m.includes('war'), m); ok('and beats the drum', h.includes('wardrum'), h); await p.waitForTimeout(400);
  ok('the war warning still opens', await p.evaluate(() => !document.getElementById('modal').hidden)); await p.keyboard.press('Escape'); await p.waitForTimeout(2500);
  ok('the pulse ends by itself', !(await marks()).includes('war'), await marks());
  // Effects Off: nothing is drawn by the ember; Reduced motion: no marks, the sound stays
  const drawn = fx => p.evaluate(fx => { const im = window.__im, c = document.getElementById('map').getContext('2d'), o = c.drawImage; let n = 0; im.SET.fx = fx; const own = new Set(Object.values(window.__fp.FPW.spr || {})); c.drawImage = function(...a){ if (own.has(a[0])) n++; return o.apply(this, a); }; im.redraw(0);
    return new Promise(r => setTimeout(() => { c.drawImage = o; r(n); }, 400)); }, fx);
  await p.evaluate(sc => { addArmy(0, sc.A, {inf:8, tank:4}); addArmy(sc.foe, sc.A, {inf:8, tank:4}); }, sc); await look(sc.A, 60); await ticks(1); await p.waitForTimeout(300);
  const nOn = await drawn('high'), nOff = await drawn('off'); ok('the ember is drawn with effects on', nOn > 0, nOn); ok('Effects Off: nothing of it is drawn', nOff === 0, nOff); await p.evaluate(() => { window.__im.SET.fx = 'high'; });
  await p.emulateMedia({ reducedMotion: 'reduce' }); await p.waitForTimeout(1800); const n4 = (await heard()).length; await seen(); await p.evaluate(() => { const it = S.nations.find(n => n.name === 'Italy'); IM.emit('war', 0, it.id); }); m = await seen(); h = (await heard()).slice(n4);
  ok('reduced motion: no pulse', !m.includes('war'), m); ok('reduced motion: the drum stays', h.includes('wardrum'), h); await p.emulateMedia({ reducedMotion: 'no-preference' });
  // the sounds by numbers
  const snd = await p.evaluate(async () => { const out = {}; for (const n of ['contact', 'wardrum', 'boom', 'battle', 'capture', 'lose', 'promo', 'coin', 'tick', 'stamp']){ let pk = 0, len = 0; for (let k = 0; k < 3; k++){ const d = await window.__fp.render(n); let last = 0; for (let i = 0; i < d.length; i++){ const v = Math.abs(d[i]); if (v > pk) pk = v; if (v > 0.002) last = i; } len = Math.max(len, last/44100); } out[n] = [+pk.toFixed(3), +len.toFixed(2)]; } return out; });
  for (const n of ['contact', 'wardrum', 'coin', 'tick', 'stamp']){ ok(`${n}: not louder than the explosion, nor than the battle rumble`, snd[n][0] < snd.boom[0] && snd[n][0] <= snd.battle[0], snd); ok(`${n}: short`, snd[n][1] > 0.005 && snd[n][1] < 1.2, snd[n]); }
  ok('promo (a promotion): not louder than the explosion, under 1.6 s', snd.promo[0] < snd.boom[0] && snd.promo[1] > 0.3 && snd.promo[1] < 1.6, snd.promo);
  ok('the won and fallen notes are gone', await p.evaluate(() => !window.__fp.SFX.won && !window.__fp.SFX.fallen));
  console.log(log.join('\n')); console.log('sounds [peak, seconds]:', JSON.stringify(snd)); if (errors.length) console.log('PAGE ERRORS:\n' + errors.join('\n')); console.log(bad || errors.length ? 'FAILED' : 'ALL PASS'); await b.close(); process.exit(bad || errors.length ? 1 : 0); })();
