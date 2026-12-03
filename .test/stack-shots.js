// Army efficiency on the screen (anti-air plan job 1, owner 2026-11-28 and 2026-12-03): the army panel's "Efficiency" line under the health bar
// (100% at or under the limit, limit ÷ size over it) with the exact losses under it (damage dealt, damage taken, speed) and the size against the
// limit; its words and colours (green 100%, amber 50-99%, red below 50%); land armies, a fleet, troops on ships, a force boarding in its port (its
// "At sea" line), an air wing (its line in the wing panel), an identified foreign army, Army Info's note, the route box (the count at sea with
// "Sail as convoys of 5", and the crowding line), the Merge button's packing ("Merged into 3 armies: 10, 10, 7"). And what must be gone: no mark
// on the map (stackMark), no red warning box (ab-stk, stk-warn), no toast about stacks, no "Stack" row.
// Screenshots on desktop (1440 × 900) and two phones (390 × 844, 440 × 956).
//   node .test/stack-shots.js [outDir]      (run bash tools/mkpage.sh first)
const fs = require('fs'), path = require('path');
const pickNation = require('./pick-nation.js');
const { chromium } = require('playwright');
const OUT = process.argv[2] || path.join(__dirname, 'stack-shots'); fs.mkdirSync(OUT, { recursive: true });
const RES = [['desk', 1440, 900, 1], ['phone390', 390, 844, 2], ['phone440', 440, 956, 2]];
const checks = {}, ok = (k, v, i) => { checks[k] = v ? 'PASS' : 'FAIL ' + JSON.stringify(i ?? null); };
// the page source: the old warnings are gone from it
{ const src = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  ok('source: no stackMark, ab-stk box, stk-warn line, stackText, stackWarn or Stack row', !/stackMark\(|class="ab-stk|stk-warn|stackText\(|stackWarn\(|<dt>Stack<\/dt>/.test(src)); }
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const errors = [];
  for (const [TAG, W, H, DPR] of RES){
    const PHONE = W <= 820;
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, hasTouch: PHONE });
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push(TAG + ' pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) errors.push(TAG + ' console: ' + m.text()); });
    await p.goto('file://' + __dirname + '/page.html'); await p.waitForTimeout(500);
    await pickNation(p, 'Germany'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
    await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 30000 });
    // every toast shown from here on (none may speak of stacks or limits but the Merge button's own)
    await p.evaluate(() => { window.__toasts = []; new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.classList && n.classList.contains('toast')) window.__toasts.push(n.textContent); }).observe(document.body, { childList: true, subtree: true }); });
    const setup = await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im, S = im.S; S.speed = 0;
      const cap = S.nations[0].capital, C = G.P[cap];
      const port = G.P.find(P => S.owner[P.id] === 0 && P.city && navalCity(P.id) && P.nbs.some(v => G.P[v].sea)), sea = port.nbs.find(v => G.P[v].sea);
      const nb = C.nbs.find(v => S.owner[v] === 0 && !G.P[v].sea && v !== port.id), far = G.P.filter(P => S.owner[P.id] === 0 && !P.sea && P.id !== cap && P.id !== nb && P.id !== port.id).sort((x, y) => hexDist(y.cc, C.cc) - hexDist(x.cc, C.cc))[0].id;
      S.armies = S.armies.filter(a => a.owner !== 0 || ![cap, port.id, sea, nb, far].includes(a.at));
      // an ally with an army of 13 in its own land: identified (allies are), over its limit
      const fr = S.nations.findIndex(q => q.name === 'France'), rk = (x, y) => Math.min(x, y) + ',' + Math.max(x, y); S.rel[rk(0, fr)] = { st: 'ally', since: S.hour, until: null };
      const mk = (o, at, u, f) => { const a = im.addArmy(o, at, u); a.still = S.hour - 30; if (f) f(a); return a.id; };
      const ids = {
        land10: mk(0, cap, { inf: 6, tank: 2, art: 1, ifv: 1 }),
        land13: mk(0, cap, { inf: 8, tank: 3, art: 1, ifv: 1 }),
        land20: mk(0, cap, { inf: 12, tank: 4, art: 2, ifv: 2 }),
        land25: mk(0, cap, { inf: 15, tank: 5, art: 3, ifv: 2 }),
        fleet7: mk(0, sea, { frig: 4, crui: 2, sub: 1 }),
        convoy7: mk(0, sea, { inf: 5, tank: 2 }),
        convoyMix: mk(0, sea, { frig: 2, inf: 5 }),
        board8: mk(0, port.id, { inf: 6, tank: 2 }, a => { a.path = [sea]; a.emb = 3; }),
        wing7: mk(0, cap, { jet: 7 }, a => { a.air = { base: cap, cd: 0 }; }),
        ally13: mk(fr, S.nations[fr].capital, { inf: 8, tank: 3, art: 1, ifv: 1 }),
        port13: mk(0, port.id, { inf: 9, tank: 4 }),
      };
      // a crowded province next to the capital: 7 armies of 10 (70 own ground units)
      for (let i = 0; i < 7; i++) mk(0, nb, { inf: 8, art: 2 });
      // three armies at a far province for the Merge button: 10 + 10 + 7
      const m1 = mk(0, far, { inf: 8, tank: 2 }); mk(0, far, { inf: 6, ifv: 2, art: 2 }); mk(0, far, { inf: 5, tank: 2 });
      ids.merge = m1;
      return { cap, port: port.id, sea, nb, far, fr, xy: { c: [C.x, C.y], p: [port.x, port.y], f: [G.P[far].x, G.P[far].y], a: [G.P[S.nations[fr].capital].x, G.P[S.nations[fr].capital].y] }, ids }; });
    const look = async (xy, hp = PHONE ? 40 : 60) => { await p.evaluate(([x, y, hp, W, H, PH]) => { const v = window.__im.view, s = hp/12; v.s = s; v.x = (W - (PH ? 0 : 360))/2 - x*s; v.y = (PH ? H/3.2 : H/2) - y*s; }, [xy[0], xy[1], hp, W, H, PHONE]); await p.waitForTimeout(600); };
    const effOf = () => p.evaluate(() => { const e = document.querySelector('#side .ab-eff, #ctx .ab-eff, .ab-eff'); if (!e) return null; e.scrollIntoView({ block: 'center' });
      const bs = [...e.querySelectorAll('b')].map(x => ({ t: x.textContent, st: x.getAttribute('style') || '', c: getComputedStyle(x).color })), hpE = document.querySelector('.ab-hp'), st = document.querySelector('.ab-stats');
      const after = hpE && st ? !!(hpE.compareDocumentPosition(e) & 4) && !!(e.compareDocumentPosition(st) & 4) : null;
      return { text: e.innerText.replace(/\n/g, ' / '), bs, cls: e.className, after, stk: !!document.querySelector('.ab-stk, .stk-warn'), stackRow: [...document.querySelectorAll('dl.kv dt')].some(d => d.textContent === 'Stack') }; });
    const shot = async n => { await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove())); await p.waitForTimeout(150); await p.screenshot({ path: `${OUT}/${TAG}-${n}.png` }); };
    const show = async (k, xy) => { await p.evaluate(id => { document.querySelectorAll('.toast').forEach(t => t.remove()); window.__im.selectArmy(id); }, setup.ids[k]); await look(xy); return effOf(); };
    const col = e => (e.bs[0] || {}).st;
    // land: 10 (green), 13 (amber), 20 (amber, 50%), 25 (red)
    let e = await show('land10', setup.xy.c); await shot('land10');
    ok(TAG + ' land 10: "Efficiency 100% · 10 / 10 ground units", green, between the health bar and the stats', e && /^Efficiency 100% · 10 \/ 10 ground units$/.test(e.text) && /--ok-t/.test(col(e)) && e.after && !e.stk && !e.stackRow, e);
    e = await show('land13', setup.xy.c); await shot('land13');
    ok(TAG + ' land 13: 77%, −23% damage · +30% damage taken · −15% speed · 13 / 10, amber', e && e.text === 'Efficiency 77% / −23% damage · +30% damage taken · −15% speed · 13 / 10 ground units' && /--warn-t/.test(col(e)) && !e.stk, e);
    e = await show('land20', setup.xy.c); await shot('land20');
    ok(TAG + ' land 20: 50%, −50% damage · +100% damage taken · −50% speed', e && e.text === 'Efficiency 50% / −50% damage · +100% damage taken · −50% speed · 20 / 10 ground units' && /--warn-t/.test(col(e)), e);
    e = await show('land25', setup.xy.c); await shot('land25');
    ok(TAG + ' land 25: 40%, red', e && /^Efficiency 40% \/ −60% damage · \+150% damage taken · −50% speed · 25 \/ 10 ground units$/.test(e.text) && /--danger-t/.test(col(e)), e);
    // Army Info of the 20: its note
    await p.evaluate(id => window.__im.selectArmy(id), setup.ids.land20); await p.waitForTimeout(300);
    await p.click('.ab-i'); await p.waitForTimeout(500);
    const si = await p.evaluate(() => [...document.querySelectorAll('.si-note')].map(n => n.innerText).find(t => /Efficiency/.test(t)) || null);
    ok(TAG + ' Army Info: "Efficiency 50%: −50% damage, +100% damage taken, −50% speed (20 / 10 ground units)"', si && si.startsWith('Efficiency 50%: −50% damage, +100% damage taken, −50% speed (20 / 10 ground units).'), si);
    await shot('armyinfo20'); await p.evaluate(() => { const r = document.querySelector('[data-act="resume"]'); if (r) r.click(); }); await p.waitForTimeout(300);
    // ships and troops on the water
    e = await show('fleet7', setup.xy.p); await shot('fleet7');
    ok(TAG + ' fleet 7: 71%, 7 / 5 ships', e && /^Efficiency 71% \/ −29% damage · \+40% damage taken · −20% speed · 7 \/ 5 ships$/.test(e.text), e);
    e = await show('convoy7', setup.xy.p); await shot('convoy7');
    ok(TAG + ' troops on ships 7: 7 / 5 at sea (troops on ships)', e && /7 \/ 5 at sea \(troops on ships\)$/.test(e.text) && /^Efficiency 71%/.test(e.text), e);
    e = await show('convoyMix', setup.xy.p);
    ok(TAG + ' 2 frigates + 5 infantry at sea: 7 / 5 at sea (ships + troops)', e && /7 \/ 5 at sea \(ships \+ troops\)$/.test(e.text), e);
    // speed cell on the water: the sea speed (seaSpeed), troops counted with the ships
    const spd = await p.evaluate(id => { const a = window.__im.S.armies.find(x => x.id === id), c = [...document.querySelectorAll('.abs')].find(x => /Speed/.test(x.textContent)); return { cell: c ? c.querySelector('b').textContent : null, want: Math.round(seaSpeed(a)*KM_HEX/10)*10 }; }, setup.ids.convoyMix);
    ok(TAG + ' speed cell at sea shows the sea speed', spd.cell && parseInt(spd.cell.replace(/[^0-9]/g, ''), 10) === spd.want, spd);
    e = await show('board8', setup.xy.p); await shot('board8');
    ok(TAG + ' boarding 8 in port: 100% on land and "At sea: 63%" under it', e && /^Efficiency 100% · 8 \/ 10 ground units \/ At sea: 63% · −37% damage · \+60% damage taken · −30% speed · 8 \/ 5$/.test(e.text), e);
    // the air wing: its line in the wing panel
    e = await show('wing7', setup.xy.c); await shot('wing7');
    ok(TAG + ' wing 7: 7 / 5 aircraft in the wing panel', e && / 7 \/ 5 aircraft$/.test(e.text) && /^Efficiency 71%/.test(e.text) && /\bw\b/.test(e.cls) && !e.stk && !e.stackRow, e);
    // an identified foreign (allied) army over its limit
    await p.evaluate(id => window.__im.selectFoe(id), setup.ids.ally13); await look(setup.xy.a); e = await effOf(); await shot('ally13');
    ok(TAG + ' identified foreign army 13: its efficiency shows', e && /^Efficiency 77%/.test(e.text), e);
    // the route box: 13 in port sent over the sea (its count at sea, and the convoy action)
    await p.evaluate(([id, sea]) => { window.__im.selectArmy(id); window.__im.setTarget(id, sea); }, [setup.ids.port13, setup.sea]); await look(setup.xy.p); await p.waitForTimeout(300);
    const rb = await p.evaluate(() => { const s = document.querySelector('.status.move'); const btn = document.querySelector('[data-act="convoy"]'); if (btn) btn.scrollIntoView({ block: 'center' }); return { text: s ? s.innerText : null, btn: btn ? btn.textContent : null }; });
    await shot('route-sea13');
    ok(TAG + ' route box over the sea: "At sea: 13 / 5, efficiency 38%" and "Sail as convoys of 5"', rb.text && /At sea: 13 \/ 5, efficiency 38% · −62% damage · \+160% damage taken · −50% speed/.test(rb.text) && rb.btn === 'Sail as convoys of 5', rb);
    if (TAG === 'desk'){   // (the action itself once: three convoys of 5, 4, 4 on the same route, tagged to join again)
      await p.click('[data-act="convoy"]'); await p.waitForTimeout(300);
      const cv = await p.evaluate(id => { const S = window.__im.S, a = S.armies.find(x => x.id === id), L = S.armies.filter(x => x.cvy === a.cvy && x.owner === 0); return { n: L.length, sizes: L.map(x => Object.values(x.u).reduce((s, v) => s + v, 0)).sort(), paths: [...new Set(L.map(x => JSON.stringify(x.path)))].length }; }, setup.ids.port13);
      ok(TAG + ' Sail as convoys of 5: 13 become 5, 4, 4 on one route', cv.n === 3 && cv.sizes.join() === '4,4,5' && cv.paths === 1, cv); }
    // the route box: into a crowded province (70 own ground units: −30%)
    // (by road: a rail move is never slowed, so the rail line between the two, if any, is damaged for this check)
    await p.evaluate(([id, nb, cap]) => { const L = window.__im.links.of(cap, nb); if (L && L.rail) L.dmg = 1;   // (a damaged line: no trains, the road one class down)
    window.__im.sel.target = null; window.__im.selectArmy(id); window.__im.setTarget(id, nb); }, [setup.ids.land10, setup.nb, setup.cap]); await look(setup.xy.c); await p.waitForTimeout(300);
    const cr = await p.evaluate(() => { const s = document.querySelector('.status.move'); if (s) s.scrollIntoView({ block: 'center' }); return s ? s.innerText : null; });
    await shot('route-crowded');
    ok(TAG + ' route box: "−30% speed going into a crowded province: … (70 / 50)"', cr && /−30% speed going into a crowded province: .+ \(70 \/ 50\)/.test(cr), cr);
    // the Merge button: 10 + 10 + 7 merged and packed again into 10, 10, 7
    await p.evaluate(id => { window.__im.sel.target = null; window.__im.selectArmy(id); }, setup.ids.merge); await look(setup.xy.f); await p.waitForTimeout(300);
    await p.evaluate(() => { window.__toasts.length = 0; const m = document.querySelector('[data-act="merge"]'); m.scrollIntoView({ block: 'center' }); m.click(); }); await p.waitForTimeout(400);
    const mg = await p.evaluate(far => ({ toasts: window.__toasts.slice(), sizes: window.__im.S.armies.filter(a => a.owner === 0 && a.at === far && !a.air).map(a => Object.values(a.u).reduce((s, v) => s + v, 0)).sort((x, y) => y - x) }), setup.far);
    await p.screenshot({ path: `${OUT}/${TAG}-merge.png` });
    ok(TAG + ' Merge button: "Merged into 3 armies: 10, 10, 7."', mg.toasts.some(t => /Merged into 3 armies: 10, 10, 7\./.test(t)) && mg.sizes.join() === '10,10,7', mg);
    // the map: no mark for an army over its limit (the counter of the 25 at the capital), far and close
    await p.evaluate(() => { window.__im.sel.target = null; window.__im.sel.army = null; }); await look(setup.xy.c, PHONE ? 14 : 18); await shot('map-far'); await look(setup.xy.c, 120); await shot('map-close');
    // a join order taking an army over its limit (the hourly join, rules/combat.js joinHour): allowed, no warning
    const jn = await p.evaluate(([a, b]) => { const S = window.__im.S, A = S.armies.find(x => x.id === a); window.__toasts.length = 0; A.join = b; joinHour(); const B = S.armies.find(x => x.id === b); return { size: B ? Object.values(B.u).reduce((s, v) => s + v, 0) : 0, gone: !S.armies.some(x => x.id === a && Object.values(x.u).some(v => v)) }; }, [setup.ids.land13, setup.ids.land10]);
    await p.waitForTimeout(300);
    const allT = await p.evaluate(() => window.__toasts.slice());
    ok(TAG + ' join over the limit allowed: 10 + 13 = 23 in one army', jn.size === 23 && jn.gone, jn);
    ok(TAG + ' no toast about stacks or limits (only the Merge button\'s own)', !allT.some(t => /stack|limit|efficien|⚠|penalt/i.test(t) && !/^Merged into/.test(t)), allT);
    await ctx.close();
  }
  await b.close();
  const fails = Object.entries(checks).filter(([, v]) => v !== 'PASS');
  for (const [k, v] of Object.entries(checks)) console.log((v === 'PASS' ? 'PASS ' : v + ' ') + k);
  if (errors.length) console.log('ERRORS:\n' + errors.join('\n'));
  console.log(fails.length || errors.length ? `FAIL: ${fails.length} check(s), ${errors.length} page error(s)` : `ALL PASS (${Object.keys(checks).length} checks; shots in ${OUT})`);
  process.exit(fails.length || errors.length ? 1 : 0);
})();
