// B1 tap again to deselect, and the phone long-press fix: a province, a city, your force and a foreign force, each tapped twice (a long press
// never releases); the page selects no text outside the text boxes. node .test/deselect-tap.js <page.html> [phone]
const { chromium } = require('playwright'); const pickNation = require('./pick-nation.js');
const page = process.argv[2], PHONE = process.argv[3] === 'phone';
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const ctx = await b.newContext(PHONE ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto('file://' + require('path').resolve(page)); await p.waitForTimeout(600);
  await pickNation(p, 'Turkey'); await p.click('[data-act="begin"]'); await p.waitForTimeout(300); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 60000 }); await p.waitForTimeout(2000);
  const ev = (f, a) => p.evaluate(f, a);
  const look = async (wx, wy) => { await ev(([x, y]) => { const im = window.__im, v = im.view; v.s = 6; v.x = innerWidth/2 - x*v.s; v.y = innerHeight/2 - y*v.s; im.redraw(); }, [wx, wy]); await p.waitForTimeout(700); };
  const tap = (x, y, lg = false) => ev(([x, y, lg]) => { const im = window.__im, s = im.sel; im.tap(x, y, false, lg); return {prov: s.prov, army: s.army, foe: s.foe}; }, [x, y, lg]);
  const R = {}, fail = [];
  const setup = await ev(() => { const im = window.__im, S = im.S, G = im.G; S.speed = 0; const Rn = S.nations.find(n => n.name === 'Russia'); im.fix.declareWar(0, Rn.id);
    const pr = G.P.find(P => !P.sea && !P.city && S.owner[P.id] === 0 && !S.armies.some(a => a.at === P.id));
    const ank = G.P.find(P => P.cityName === 'Ankara'), a0 = null;
    // a Russian force in a Turkish province with no other force (in sight), for the foreign-force taps
    const fp = G.P.find(P => !P.sea && !P.city && S.owner[P.id] === 0 && P.id !== pr.id && !S.armies.some(q => q.at === P.id)); const f = im.addArmy(Rn.id, fp.id, {inf: 2});
    const op = G.P.find(P => !P.sea && !P.city && S.owner[P.id] === 0 && P.id !== pr.id && P.id !== fp.id && !S.armies.some(q => q.at === P.id)), a = im.addArmy(0, op.id, {inf: 2});   // (your force outside a city: a city's point wins a plain tap)
    return {pr: [pr.id, pr.x, pr.y], ank: [ank.id, ank.x, ank.y], aid: a.id, fid: f.id}; });
  const cx = () => ev(() => [innerWidth/2, innerHeight/2]);
  // province: tap, tap again, tap, long press (stays), tap (released)
  await look(setup.pr[1], setup.pr[2]); let [x, y] = await ev(([wx, wy]) => window.__im.toScreen(wx, wy), [setup.pr[1], setup.pr[2]]);
  R.prov = [await tap(x, y), await tap(x, y), await tap(x, y), await tap(x, y, true), await tap(x, y)].map(s => s.prov);
  if (JSON.stringify(R.prov) !== JSON.stringify([setup.pr[0], null, setup.pr[0], setup.pr[0], null])) fail.push('province');
  // city: tap its point, tap again
  await look(setup.ank[1], setup.ank[2]); [x, y] = await ev(([wx, wy]) => window.__im.toScreen(wx, wy), [setup.ank[1], setup.ank[2]]);
  R.city = [await tap(x, y), await tap(x, y)].map(s => s.prov); if (JSON.stringify(R.city) !== JSON.stringify([setup.ank[0], null])) fail.push('city');
  // a counter's hit point near a force (scanned: the counter stands above its spot)
  const hitNear = async id => { const pos = await ev(id => window.__im.armyPos(window.__im.S.armies.find(q => q.id === id)), id); await look(pos[0], pos[1]); await ev(() => window.__im.redraw()); await p.waitForTimeout(300);
    return ev(() => { const im = window.__im, W = innerWidth/2, H = innerHeight/2; for (let r = 0; r < 60; r += 2) for (let dy = -r; dy <= r; dy += 2) for (const dx of [-r, r, 0]) if (im.hitAt(W + dx, H + dy)) return [W + dx, H + dy]; return null; }); };
  let h = await hitNear(setup.aid); if (!h) fail.push('no own counter found'); else {
    R.army = [await tap(...h), await tap(...h)].map(s => s.army); if (R.army[0] == null || R.army[1] !== null) fail.push('own force'); }
  h = await hitNear(setup.fid); if (!h) fail.push('no foreign counter found'); else {
    R.foe = [await tap(...h), await tap(...h)].map(s => s.foe); if (R.foe[0] == null || R.foe[1] !== null) fail.push('foreign force'); }
  R.css = await ev(() => { const cs = e => getComputedStyle(e), i = document.createElement('input'), t = document.createElement('textarea'); document.body.append(i, t);
    const o = {page: cs(document.body).userSelect, callout: cs(document.body).webkitTouchCallout, input: cs(i).userSelect, textarea: cs(t).userSelect}; i.remove(); t.remove(); return o; });
  if (R.css.page !== 'none' || R.css.input !== 'text' || R.css.textarea !== 'text') fail.push('selection css');
  console.log(JSON.stringify(R)); console.log(fail.length ? 'FAILED: ' + fail.join(', ') : 'PASSED', 'errors', errors.length, errors.slice(0, 3)); await b.close(); process.exit(fail.length ? 1 : 0); })();
