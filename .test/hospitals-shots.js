// The hospitals on the page (owner 11 Dec 2026, docs/HOSPITALS-1211.md): pictures for the owner, desktop 1600x900 and phone (iPhone 13), as JPG.
//   1 city-panel: Berlin's city sheet with its Hospital III card        2 build-menu: Berlin's BUILD list, the Hospital's row and level table
//   3 fh-map: a Field Hospital II in the countryside on the Polish front 4 fh-build: that province's BUILD list, the Field Hospital's row
//   3b fh-closeup: the map zoomed in on it
//   5 heal-city: a wounded force in Berlin, its army bar's healing line  6 heal-field: a wounded force at the Field Hospital, its army bar
// Checks: the pictures drawn (bn-fhosp-2 on the map, bn-hospital-3 on the card), the army bar's lines, no page errors.
//   node .test/hospitals-shots.js [out-dir]      (bash tools/mkpage.sh first; exit 1 on a failed check)
const pickNation = require('./pick-nation.js');
const { chromium, devices } = require('playwright'); const path = require('path'), fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, '..', 'shots-hospitals-1211'); fs.mkdirSync(OUT, {recursive:true});
const RES = [['desktop', {viewport:{width:1600, height:900}, deviceScaleFactor:1}], ['phone', {...devices['iPhone 13'], isMobile:false}]];
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), fails = [], all = {};
  for (const [TAG, opt] of RES){ const ctx = await b.newContext(opt), p = await ctx.newPage(), errors = [], W = opt.viewport.width, H = opt.viewport.height, PHONE = W <= 820;
    p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::/.test(m.text())) errors.push(m.text()); });
    await p.goto('file://' + __dirname + '/page.html?start=nations'); await p.waitForTimeout(500);
    await pickNation(p, 'Germany'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
    await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 60000 });
    const C = await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im, S = im.S, G = im.G; S.speed = 0;
      const nat = n => S.nations.findIndex(q => q.name === n), DE = 0, PL = nat('Poland'), rk = (a, b) => Math.min(a, b) + ',' + Math.max(a, b);
      const be = G.P.find(q => q.cityName === 'Berlin'), fr = G.P.find(q => !q.city && !q.sea && S.owner[q.id] === DE && q.nbs.some(v => S.owner[v] === PL));
      S.rel[rk(DE, PL)] = {st:'war', since:S.hour, until:null};
      Object.assign(S.bld[be.id], {fac:2, rec:1, hosp:3}); S.bld[fr.id].fhosp = 2; const N = S.nations[DE]; N.cash = 2000; N.metal = N.iron = N.elec = 200000;
      // wounded forces standing still: 4 infantry and 2 tanks in Berlin, 5 infantry at the Field Hospital
      const a = im.addArmy(DE, be.id, {inf:4, tank:2}); a.w.inf = 4*10*0.45; a.w.tank = 2*14*0.3; a.m = 70;
      const f = im.addArmy(DE, fr.id, {inf:5}); f.w.inf = 5*10*0.5; f.m = 70;
      im.computeSupply(); im.geoDirty();
      return {be:be.id, beXY:[be.x, be.y], fr:fr.id, frXY:[fr.x, fr.y], frName:fr.name, a:a.id, f:f.id}; });
    all[TAG] = {front:C.frName};
    const look = (xy, hp, dy = 0) => p.evaluate(([x, y, hp, W, H, PHONE, dy]) => { const v = window.__im.view, s = hp/12; v.s = s; v.x = (W - (PHONE ? 0 : 360))/2 - x*s; v.y = H*(PHONE ? 0.32 : 0.45) - y*s + dy; window.__im.redraw && window.__im.redraw(); }, [xy[0], xy[1], hp, W, H, PHONE, dy]);
    const settle = async () => { for (let i = 0; i < 16; i++){ await p.waitForTimeout(250); if (!(await p.evaluate(() => window.__im.mapBusy && window.__im.mapBusy()))) break; } await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); await p.waitForTimeout(400); };
    const clear = () => p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); document.querySelectorAll('[data-act="tip-skip"], [data-act="tip-ok"], .ftip button').forEach(k => k.click()); window.__im.S.speed = 0; });
    const shot = async n => { await clear(); await p.waitForTimeout(200); await p.screenshot({ path: path.join(OUT, `${n}-${TAG}.jpg`), type:'jpeg', quality:88 }); };
    // 1. Berlin's city sheet
    await p.evaluate(id => window.__im.selectProv(id), C.be); await look(C.beXY, PHONE ? 110 : 140); await settle(); await p.waitForTimeout(1500); await settle();
    all[TAG].card = await p.evaluate(() => { const c = [...document.querySelectorAll('#csheet .cs-c')].find(e => /Hospital/.test(e.textContent)); if (!c) return null; c.scrollIntoView({inline:'center', block:'nearest'}); const i = c.querySelector('.cs-ci'); return {txt:c.textContent.replace(/\s+/g, ' ').trim(), bg:i ? i.style.backgroundImage.slice(0, 60) : '', title:c.title}; });
    if (!all[TAG].card || !/Hospital/.test(all[TAG].card.txt)) fails.push(TAG + ': no Hospital card on Berlin\'s city sheet');
    await p.waitForTimeout(600); await shot('1-city-panel');
    // 2. the BUILD list: the Hospital's row
    await p.click('[data-act="cs-bld"]'); await p.waitForTimeout(600);
    all[TAG].row = await p.evaluate(() => { const r = document.querySelector('.bld[data-bk="hosp"]'); if (!r) return null; r.scrollIntoView({block:'start'}); const t = r.querySelector('.bkt');
      return {name:r.querySelector('.nm').textContent, lv:r.querySelector('.lv').textContent, rows:t ? [...t.querySelectorAll('.bkr')].map(x => [...x.children].map(c => c.textContent).join(' | ')) : [], img:!!r.querySelector('img, .bimg, [style*="bn-hospital"]')}; });
    if (!all[TAG].row || all[TAG].row.rows.length !== 7 || !/60% a day \| 6 health/.test(all[TAG].row.rows[6])) fails.push(TAG + ': the Hospital row: ' + JSON.stringify(all[TAG].row));
    await p.waitForTimeout(500); await shot('2-build-menu');
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    // 3. the Field Hospital on the map, on the Polish front
    await p.evaluate(id => window.__im.selectProv(id), C.fr); await look(C.frXY, PHONE ? 150 : 190); await settle(); await p.waitForTimeout(1500); await settle();
    all[TAG].map = await p.evaluate(id => window.__im.bn.dbg.filter(e => e.p === id).map(e => e.k + ':' + (e.pic || e.nm || '')), C.fr);
    if (!all[TAG].map.some(s => s === 'fhosp:bn-fhosp-2')) fails.push(TAG + ': the Field Hospital is not drawn: ' + all[TAG].map.join(' '));
    await shot('3-fh-map');
    // 3b. a close look at it (the map zoomed in, cut around the province's point)
    await look(C.frXY, PHONE ? 260 : 340); await settle(); await p.waitForTimeout(1200); await settle(); await clear(); await p.waitForTimeout(200);
    { const cx = (W - (PHONE ? 0 : 360))/2, cy = H*(PHONE ? 0.32 : 0.45), cw = PHONE ? 360 : 640, ch = PHONE ? 240 : 400;
      await p.screenshot({ path: path.join(OUT, `3b-fh-closeup-${TAG}.jpg`), type:'jpeg', quality:90, clip:{x:Math.max(0, cx - cw/2), y:Math.max(0, cy - ch*0.7), width:cw, height:ch} }); }
    // 4. that province's BUILD list
    if (await p.locator('[data-act="cs-bld"]').count()){ await p.click('[data-act="cs-bld"]'); await p.waitForTimeout(600);
      all[TAG].fhRow = await p.evaluate(() => { const r = document.querySelector('.bld[data-bk="fhosp"]'); if (!r) return null; r.scrollIntoView({block:'start'}); const t = r.querySelector('.bkt'); return {lv:r.querySelector('.lv').textContent, rows:t ? [...t.querySelectorAll('.bkr')].map(x => [...x.children].map(c => c.textContent).join(' | ')) : []}; });
      if (!all[TAG].fhRow || all[TAG].fhRow.rows.length !== 5) fails.push(TAG + ': the Field Hospital row: ' + JSON.stringify(all[TAG].fhRow));
      await p.waitForTimeout(500); await shot('4-fh-build'); await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
    else fails.push(TAG + ': no BUILD button on the front province');
    // 5-6. the army bars
    for (const [n, id, xy, want] of [['5-heal-city', C.a, C.beXY, /Healing \+46% a day \(own city\) · Hospital III/], ['6-heal-field', C.f, C.frXY, /Healing \+24% a day in the field · Field Hospital II/]]){
      await p.evaluate(id => window.__im.selectArmy(id), id); await look(xy, PHONE ? 60 : 90); await settle(); await p.waitForTimeout(800);
      const t = await p.evaluate(() => { const e = document.querySelector('#armybar, .ab, .armybar'); return e ? e.textContent.replace(/\s+/g, ' ') : document.body.textContent.match(/Healing[^·]*·[^A-Z]*[A-Z][a-z]+( Hospital)? [IVX]+/)?.[0] || ''; });
      const m = (t.match(/Healing[^)]*\)?[^·]*(· [A-Za-z ]*Hospital [IVX]+)?/) || [''])[0]; all[TAG][n] = m;
      if (!want.test(t)) fails.push(`${TAG} ${n}: the army bar says "${m || t.slice(0, 160)}"`);
      await shot(n); }
    if (errors.length) fails.push(TAG + ' page errors: ' + errors.slice(0, 3).join(' | '));
    await ctx.close(); }
  console.log(JSON.stringify(all, null, 1)); console.log(fails.length ? 'FAIL\n' + fails.join('\n') : 'OK'); await b.close(); process.exit(fails.length ? 1 : 0); })();
