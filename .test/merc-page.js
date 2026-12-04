// Mercenaries on the page (owner D2, approved 2026-12-03; docs/MERCENARIES.md): a nations-world game as Germany, then
//  (S) the city sheet of an allowed countryside province offers the Mercenary Outpost card; a border province does not
//  (B) the BUILD panel lists it with its manpower price, its levels' cap and upkeep; building it starts the construction
//  (H) a built outpost (level II): the sheet's HIRE MERCENARIES button opens the hire panel with "Mercenaries k / cap", the outpost's upkeep,
//      the four contract units (Drone Team locked until level III), each card with its card scene (Gemini batch d), and the one-look note; a hire queues a unit
//  (C) a city's Mobilize panel lists no mercenaries
//  (A) a force with mercenaries: the army bar's diamonds carry the contract "C"; Army Info says it holds contract units
//  (M) the manpower tooltip names the outpost's upkeep; the map draws the outpost's picture (bn-merc-<level>); no console errors
//  (F) at close zoom a force of Contract Riflemen alone, and one led by them, stand as the contractor on foot (model 'mcr', the same for every nation,
//      MERCENARIES 7), never the regular Motorized Infantry's transport ('mot')
// Screenshots (deviceScaleFactor 2) for the owner.
//   node .test/merc-page.js [W H out-dir]     (bash tools/mkpage.sh first) prints JSON {checks, fails, errors}, exit 1 on a failure
const pickNation = require('./pick-nation.js');
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const W = +(process.argv[2] || 1440), H = +(process.argv[3] || 900), OUT = process.argv[4] || path.join(__dirname, 'shots'), PHONE = W <= 820, TAG = PHONE ? 'phone' : 'desktop';
(async () => {
  fs.mkdirSync(OUT, {recursive:true});
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: PHONE, isMobile: false });
  const p = await ctx.newPage(); const errors = [], checks = {}, fails = [];
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await p.goto('file://' + __dirname + '/page.html?start=nations'); await p.waitForTimeout(500);
  await pickNation(p, 'Germany'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 60000 });
  const clear = () => p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const k = document.querySelector('[data-act="tip-skip"]'); if (k) k.click(); });
  const C = await p.evaluate(() => { const im = window.__im, S = im.S, G = im.G, me = S.nations.findIndex(n => n.name === 'Germany'), N = S.nations[me]; window.__me = me; S.speed = 0; N.cash = 5000; N.mp = 3000; N.metal = N.iron = N.elec = 400000;
    const site = mercSites(me).find(q => !mercSiteWhy(me, q)), border = G.P.find(P => !P.sea && !P.city && S.owner[P.id] === me && S.home[P.id] === me && mercSiteWhy(me, P.id) && !mercSites(me).includes(P.id));
    const be = G.P.find(q => q.cityName === 'Berlin');
    return {mc:S.mc, me, site, siteXY:[G.P[site].x, G.P[site].y], siteName:G.P[site].name, border:border ? border.id : -1, be:be.id}; });
  checks.game = C; if (C.mc !== 1) fails.push('a new nations-world game has no mercenary rule (S.mc)');
  const look = (x, y, hp) => p.evaluate(([x, y, hp, W, H]) => { const im = window.__im, v = im.view, s = hp/12; v.s = s; v.x = W/2 - x*s; v.y = H*0.38 - y*s; im.redraw(); }, [x, y, hp, W, H]);
  const settle = async () => { for (let i = 0; i < 12; i++){ await p.waitForTimeout(250); if (!(await p.evaluate(() => window.__im.mapBusy && window.__im.mapBusy()))) break; } };
  // (S) the sheet's cards
  if (C.border >= 0){ await p.evaluate(id => window.__im.selectProv(id), C.border); await p.waitForTimeout(300);
    checks.borderCard = await p.evaluate(() => !!document.querySelector('#csheet .cs-c[data-k="merc"]')); if (checks.borderCard) fails.push('a border province offers the Mercenary Outpost card'); }
  await p.evaluate(id => window.__im.selectProv(id), C.site); await look(C.siteXY[0], C.siteXY[1], PHONE ? 60 : 70); await settle(); await clear(); await p.waitForTimeout(300);
  checks.siteCard = await p.evaluate(() => { const c = document.querySelector('#csheet .cs-c[data-k="merc"]'); return c ? c.textContent.trim() : null; });
  if (!checks.siteCard || !/Mercenary Outpost/.test(checks.siteCard)) fails.push('the allowed site has no Mercenary Outpost card: ' + checks.siteCard);
  await p.screenshot({ path: path.join(OUT, `merc-site-sheet-${TAG}.png`) });
  // (B) the BUILD panel
  await p.click('[data-act="cs-bld"]'); await p.waitForTimeout(400);
  checks.row = await p.evaluate(() => { const r = document.querySelector('#sheet .bld[data-bk="merc"]'); if (!r) return null; r.scrollIntoView({block:'start'}); const btn = r.querySelector('[data-act="build"]');
    return {text:r.textContent.replace(/\s+/g, ' ').trim(), mp:!!r.querySelector('.cq.res-mp'), can:!!btn && !btn.disabled}; });
  if (!checks.row) fails.push('no Mercenary Outpost row in the BUILD panel');
  else { if (!checks.row.mp || !/80k/.test(checks.row.text)) fails.push('the outpost row does not show its 80k manpower price: ' + checks.row.text);
    if (!/cap 4/.test(checks.row.text) || !/5k manpower a day/.test(checks.row.text)) fails.push('the outpost row does not show level I cap and upkeep: ' + checks.row.text);
    if (!checks.row.can) fails.push('the outpost cannot be built at an allowed site'); }
  await p.screenshot({ path: path.join(OUT, `merc-build-panel-${TAG}.png`) });
  if (checks.row && checks.row.can){ const m0 = await p.evaluate(() => window.__im.S.nations[window.__me].mp); await p.click('#sheet .bld[data-bk="merc"] [data-act="build"]'); await p.waitForTimeout(300);
    checks.built = await p.evaluate(([s, m0]) => { const S = window.__im.S; return {cons:S.cons[s] && S.cons[s].k, mp:m0 - S.nations[window.__me].mp}; }, [C.site, m0]);
    if (checks.built.cons !== 'merc' || checks.built.mp !== 80) fails.push('building the outpost did not start it for 80k manpower: ' + JSON.stringify(checks.built)); }
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // (H) a level II outpost: the hire panel
  await p.evaluate(s => { const S = window.__im.S; S.cons[s] = null; S.bld[s].merc = 2; S.nations[window.__me].member = true; }, C.site);
  await p.evaluate(id => window.__im.selectProv(id), C.site); await p.waitForTimeout(400); await clear();
  checks.hireBtn = await p.evaluate(() => { const b = document.querySelector('#csheet [data-act="cs-mob"]'); return b ? b.textContent.replace(/\s+/g, ' ').trim() : null; });
  if (!checks.hireBtn || !/Hire mercenaries/.test(checks.hireBtn) || !/0 \/ 8/.test(checks.hireBtn)) fails.push('the outpost sheet has no HIRE MERCENARIES button with 0 / 8: ' + checks.hireBtn);
  await p.screenshot({ path: path.join(OUT, `merc-outpost-sheet-${TAG}.png`) });
  if (checks.hireBtn){ await p.click('#csheet [data-act="cs-mob"]'); await p.waitForTimeout(400);
    checks.hire = await p.evaluate(() => { const sh = document.querySelector('#sheet'), head = sh.querySelector('.merc-head');
      return {title:(sh.querySelector('h1') || {}).textContent, head:head ? head.textContent.replace(/\s+/g, ' ').trim() : null, open:[...sh.querySelectorAll('.units')].map(u => [...u.querySelectorAll('[data-act="recruit"]')].map(x => x.dataset.t)), drn:(sh.querySelector('[data-t="mdrn"] .cost') || {}).textContent, pics:[...sh.querySelectorAll('.mcard .mpic img[data-ul]')].map(i => i.dataset.ul)}; });
    const h = checks.hire, all = h.open.flat();
    if (h.title !== 'Hire mercenaries') fails.push('the hire panel title: ' + h.title);
    if (!h.head || !/Mercenaries 0 \/ 8/.test(h.head) || !/10k manpower a day/.test(h.head) || !/One look for every nation/.test(h.head)) fails.push('the hire panel head: ' + h.head);
    if (h.pics.sort().join() !== 'ul-mdrn-merc-1-scene,ul-mgrd-merc-1-scene,ul-mmad-merc-1-scene,ul-mrif-merc-1-scene') fails.push('the hire cards do not show the four card scenes: ' + h.pics.join());
    if (all.sort().join() !== 'mdrn,mgrd,mmad,mrif') fails.push('the hire panel does not list exactly the four contract units: ' + all.join());
    checks.rallyRow = await p.evaluate(() => (document.querySelector('#sheet .rallyrow') || {}).textContent || '');   // (where its new units appear: the outpost is not in a city)
    if (!/New units appear at the outpost, in /.test(checks.rallyRow) || /stay in the city/.test(checks.rallyRow)) fails.push('the hire list does not say where new units appear: ' + checks.rallyRow);
    if (!/Outpost III/.test(h.drn || '')) fails.push('the Drone Team is not marked as needing Outpost III: ' + h.drn);
    await p.screenshot({ path: path.join(OUT, `merc-hire-panel-${TAG}.png`) });
    await p.click('#sheet [data-act="recruit"][data-t="mmad"]'); await p.waitForTimeout(300);
    checks.queued = await p.evaluate(s => window.__im.S.queue[s].map(it => it.t), C.site); if (checks.queued[0] !== 'mmad') fails.push('a hire did not queue Contract Air Defence: ' + checks.queued.join());
    await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
  // (C) a city's Mobilize panel: no mercenaries
  await p.evaluate(be => { const S = window.__im.S; S.bld[be].fac = 2; window.__im.selectProv(be); }, C.be); await p.waitForTimeout(300); await clear();
  await p.click('#csheet [data-act="cs-mob"]'); await p.waitForTimeout(400);
  checks.cityList = await p.evaluate(() => [...document.querySelectorAll('#sheet [data-act="recruit"]')].map(x => x.dataset.t));
  if (checks.cityList.some(t => /^m(rif|grd|mad|drn)$/.test(t))) fails.push('a city lists mercenaries: ' + checks.cityList.join());
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // (A) a force with mercenaries
  const aid = await p.evaluate(s => { const a = window.__im.addArmy(window.__me, s, {mrif:2, mgrd:1, mmad:1, mdrn:1, inf:1}); window.__im.selectArmy(a.id); return a.id; }, C.site); await p.waitForTimeout(500); await clear();
  checks.bar = await p.evaluate(() => [...document.querySelectorAll('.dia')].map(d => d.dataset.t + ':' + ((d.querySelector('.dmc') || {}).textContent || '')));
  if (['mrif', 'mgrd', 'mmad', 'mdrn'].some(t => !checks.bar.includes(t + ':C'))) fails.push('the army bar does not mark the contract units: ' + checks.bar.join(' '));
  await p.screenshot({ path: path.join(OUT, `merc-army-bar-${TAG}.png`) });
  checks.info = await p.evaluate(id => { const b = document.querySelector(`[data-act="army-info"][data-id="${id}"]`); if (!b) return null; b.click(); const t = document.querySelector('#sheet .si-merc'); return t ? t.textContent.replace(/\s+/g, ' ').trim() : ''; }, aid);
  await p.waitForTimeout(300); if (checks.info !== null && !/5 mercenary units/.test(checks.info)) fails.push('Army Info does not name the contract units: ' + checks.info);
  if (checks.info !== null) await p.screenshot({ path: path.join(OUT, `merc-army-info-${TAG}.png`) });
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // (M) the manpower tooltip and the map marker
  checks.mpTip = await p.evaluate(() => { const c = document.querySelector('#res .res-mp'); return c ? (c.dataset.tip || c.getAttribute('title') || '') : ''; });
  if (!/Mercenary Outpost 10k/.test(checks.mpTip)) fails.push('the manpower tooltip does not name the outpost upkeep: ' + checks.mpTip);
  { const m = /Upkeep -([\d.]+)k\/day \(Mercenary Outpost ([\d.]+)k, mercenaries ([\d.]+)k\)/.exec(checks.mpTip);   // (the owner's fix round, 4 December 2026: the parts add up to the total)
    checks.mpSum = m ? [+m[1], +m[2], +m[3]] : null; if (!m || Math.abs(+m[2] + +m[3] - +m[1]) > 1e-9) fails.push('the manpower upkeep parts do not add up to the total shown: ' + checks.mpTip); }
  await p.evaluate(() => { const s = window.__im.sel; s.prov = null; s.army = null; window.__im.redraw(); }); await look(C.siteXY[0], C.siteXY[1], PHONE ? 60 : 80); await settle(); await p.waitForTimeout(300);
  await p.waitForFunction(() => window.__im.bn.dbg.some(e => e.k === 'merc'), null, {timeout:15000}).catch(() => {});
  checks.marker = await p.evaluate(([x, y]) => { const im = window.__im, [sx, sy] = im.toScreen(x, y), e = im.bn.dbg.find(q => q.k === 'merc'); return {sx, sy, pic:e ? e.pic : null, box:e ? e.box : null}; }, C.siteXY);
  if (!checks.marker.pic || !/^bn-merc-[123]$/.test(checks.marker.pic)) fails.push('the map does not draw the outpost picture: ' + JSON.stringify(checks.marker));
  await p.screenshot({ path: path.join(OUT, `merc-map-marker-${TAG}.png`) });
  // (F) the Contract Riflemen's figure at close zoom: alone, and leading a mixed contract force
  const F = await p.evaluate(s => { const im = window.__im, S = im.S, G = im.G, me = window.__me, q = G.P.find(P => !P.sea && !P.city && P.id !== s && S.owner[P.id] === me && !S.armies.some(a => a.at === P.id));
    const a = im.addArmy(me, q.id, {mrif:2}), b = im.addArmy(me, s, {mrif:3, mgrd:1}); return {a:a.id, b:b.id, xy:[q.x, q.y], sxy:[G.P[s].x, G.P[s].y]}; }, C.site);
  const figs = async (xy, id) => { await look(xy[0], xy[1], 600); await settle(); await p.evaluate(() => { window.__fig.TMDBG.on = true; window.__im.redraw(); }); await p.waitForTimeout(400);
    const L = await p.evaluate(id => { const L = window.__fig.TMDBG.filter(e => e.ids && e.ids.includes(id)); window.__fig.TMDBG.on = false; return L.map(e => ({t:e.t, art:e.art, w:[e.wx, e.wy]})); }, id);
    if (L.length){ await look(L[0].w[0], L[0].w[1], 600); await settle(); await p.waitForTimeout(300); }   // (the shot centred on the figure itself)
    return L.map(e => e.t + (e.art ? ':' + e.art : '')); };
  checks.figAlone = await figs(F.xy, F.a); await p.screenshot({ path: path.join(OUT, `merc-figure-riflemen-z600-${TAG}.png`) });
  if (!checks.figAlone.includes('mcr') || checks.figAlone.some(x => /^mot/.test(x))) fails.push('a force of Contract Riflemen does not stand as the contractor figure (mcr): ' + checks.figAlone.join());
  checks.figLead = await figs(F.sxy, F.b); await p.screenshot({ path: path.join(OUT, `merc-figure-mixed-z600-${TAG}.png`) });
  if (checks.figLead.some(x => /^mot/.test(x))) fails.push('a contract force led by Riflemen shows the Motorized Infantry transport: ' + checks.figLead.join());
  checks.errors = errors; if (errors.length) fails.push('console errors: ' + errors.slice(0, 3).join(' | '));
  console.log(JSON.stringify({checks, fails, errors}, null, 1)); await b.close(); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
