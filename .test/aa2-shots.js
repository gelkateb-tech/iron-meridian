// ANTI-AIR JOB 2 pictures for the owner: the same scenes on a page from before the change (master: the Interceptor) and after (the Mobile
// Anti-Air gun, the ASF from day 1), desktop 1440 x 900 and phone 390 x 844, pixel ratio 2, JPG.
//   node .test/aa2-shots.js <page.html> <out dir> <before|after> [old save json]
// before: the Mobilize list, the unit cards of the Interceptor and the ASF, the Tactical Air research tree; it also writes an old save of
// France with Interceptors everywhere (int-save.json in the out dir: wings, a patrol, a queue, research held and running, a battle report)
// after: the same, with the Mobile Anti-Air gun; the old save loaded (its message in the Dispatches, the old battle report); a Mobile Anti-Air
// gun in an army on the map; enemy Attack Helicopters and drones meeting it (the effect on the map and the line in the Dispatches)
'use strict';
const pickNation = require('./pick-nation.js'), { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [PAGE, OUT, TAG, OLDSAVE] = process.argv.slice(2);
const VIEWS = {desktop:{viewport:{width:1440, height:900}, deviceScaleFactor:2}, phone:{viewport:{width:390, height:844}, deviceScaleFactor:2, isMobile:true, hasTouch:true}};
fs.mkdirSync(OUT, {recursive:true});
(async () => { const b = await chromium.launch(), errs = [];
  for (const [vn, opt] of Object.entries(VIEWS)){
    const ctx = await b.newContext(opt), p = await ctx.newPage(); const tag = `${TAG}-${vn}`;
    p.on('pageerror', e => errs.push(`${tag}: ${e.message}`)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(`${tag}: ${m.text()}`); });
    const shot = async (name, el) => { await p.waitForTimeout(450); const f = path.join(OUT, `${name}-${tag}.jpg`); if (el) await p.locator(el).first().screenshot({path:f, type:'jpeg', quality:85}); else await p.screenshot({path:f, type:'jpeg', quality:85}); console.log('wrote', f); };
    const esc = async () => { for (const s of ['#sheet [data-act="resume"]', '.rs-card [data-act="rcard-x"]', '[data-act="research-close"]']) await p.click(s, {timeout:300}).catch(() => {}); await p.keyboard.press('Escape').catch(() => {}); await p.waitForTimeout(200); };
    const openLog = async () => { await p.evaluate(() => { const o = document.querySelector('[data-act="side-open"]'); if (o && o.offsetParent) o.click(); }); await p.waitForTimeout(300);
      await p.evaluate(() => { const t = document.querySelector('[data-act="tab"][data-tab="log"]'); if (t) t.click(); }); await p.waitForTimeout(400); };   // (the phone: the side panel opens first)
    await p.goto('file://' + PAGE); await p.waitForTimeout(600);
    await pickNation(p, 'France'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]'); await p.waitForTimeout(900);
    // a France of day 6 with money, Army Base II, Airbase I and the fighters researched
    const cap = await p.evaluate(() => { const im = window.__im, S = im.S, N = S.nations[0], c = N.capital, K = RES_K;
      S.hour = 5*24 + 8; N.cash = 4000; N.mp = 3000; for (const k of ['oil', 'metal', 'iron', 'elec', 'rare']) N[k] = 3000*K;
      for (const id of ['u_jet', 'u_asf', 'u_heli', 'u_drone']) N.tech[id] = 1; if (UNITS.int) N.tech.u_int = 1; N.tv = (N.tv || 0) + 1;
      S.bld[c].fac = Math.max(2, S.bld[c].fac || 0); S.bld[c].air = Math.max(1, S.bld[c].air || 0); S.bld[c].rec = Math.max(1, S.bld[c].rec || 0); S.cons[c] = null; S.speed = 0; return c; });
    // 1. the Mobilize list (the build menu) at the capital, scrolled to the anti-air and the fighters
    await p.evaluate(c => window.__im.selectProv(c), cap); await p.waitForTimeout(300); await p.click('#csheet [data-act="cs-mob"]'); await p.waitForTimeout(500);
    await p.evaluate(() => { const e = document.querySelector('#sheet .unit[data-t="maa"]') || document.querySelector('#sheet .unit[data-t="sam"]'); if (e) e.scrollIntoView({block:'center'}); });
    await shot('1-build-ground');
    await p.evaluate(() => { const e = document.querySelector('#sheet .unit[data-t="asf"]'); if (e) e.scrollIntoView({block:'center'}); });
    await shot('1-build-air');
    await esc();
    // 2. the unit cards (the army bar's unit detail): the Mobile Anti-Air gun (after) and the fighters (the Interceptor before, the ASF)
    const ids = await p.evaluate(c => { const im = window.__im, S = im.S; const g = im.addArmy(0, c, UNITS.maa ? {inf:4, art:1, maa:1} : {inf:4, art:1, sam:1});
      const w = im.addArmy(0, c, {asf:4}); w.air = {base:c, cd:0}; const wi = UNITS.int ? im.addArmy(0, c, {int:4}) : null; if (wi) wi.air = {base:c, cd:0}; return {g:g.id, w:w.id, wi:wi && wi.id}; }, cap);
    const detail = async (id, t, name) => { await p.evaluate(id => window.__im.selectArmy(id), id); await p.waitForTimeout(400);
      const sel = `[data-act="unit-detail"][data-t="${t}"]`; if (await p.locator(sel).count()){ await p.click(sel); await shot(name); await p.click(sel).catch(() => {}); } else console.log('no unit button', t); };
    if (TAG === 'after') await detail(ids.g, 'maa', '2-card-maa'); else await detail(ids.g, 'sam', '2-card-sam');
    const wing = async (id, name) => { await p.evaluate(id => window.__im.selectArmy(id), id); await p.waitForTimeout(500); await shot(name);
      if (await p.locator('[data-act="airguide"]').count()){ await p.click('[data-act="airguide"]'); await p.waitForTimeout(400); await p.evaluate(() => { const e = [...document.querySelectorAll('#modal td, #modal tr, #modal li, #modal div')].find(x => /^(Mobile Anti-Air|Interceptor)/.test(x.innerText || '')); if (e) e.scrollIntoView({block:'center'}); }); await shot(name.replace('card', 'guide')); await esc(); } };
    if (ids.wi) await wing(ids.wi, '2-card-int');
    await wing(ids.w, '2-card-asf');
    await esc();
    // 3. the research tree, Tactical Air (where the Interceptor's column was) and the Mobile Anti-Air gun's line (Support)
    await p.click('[data-act="research-open"]'); await p.waitForTimeout(400);
    const cat = async c => { await p.evaluate(() => { const x = document.querySelector('[data-act="rback"]'); if (x) x.click(); }); await p.waitForTimeout(150); await p.click(`[data-act="rbranch"][data-b="${c}"]`); await p.waitForTimeout(400); };
    await cat('tac'); await shot('3-research-tac');
    await cat('sup'); await p.evaluate(() => { const e = document.querySelector('.rnode[data-id="u_maa"]') || document.querySelector('.rnode[data-id="u_sam"]'); if (e) e.scrollIntoView({block:'center', inline:'center'}); }); await shot('3-research-sup');
    await esc(); await p.evaluate(() => { const x = document.querySelector('[data-act="research-close"], #rsheet [data-act="resume"]'); if (x) x.click(); }); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    if (TAG === 'before' && vn === 'desktop'){
      // the old save for the after pictures: Interceptors in wings, a patrol, a queue, research held and running, and a battle report naming them
      const js = await p.evaluate(c => { const im = window.__im, S = im.S, N = S.nations[0];
        const w2 = im.addArmy(0, c, {int:3}); w2.air = {base:c, cd:0}; w2.w.int = 6;
        for (const id of ['int_fp', 'int_msl']) N.tech[id] = 1; N.research = {id:'int_rng', lv:1, h:30, h0:72}; N.tv++;
        S.queue[c] = [{t:'int', h:20, h0:54}];
        (S.reports || (S.reports = [])).unshift({p:c, h0:S.hour - 6, h1:S.hour, s:{0:{peak:6, lost:{int:2, inf:1}, dirs:1, hp:[60, 50, 41]}, 1:{peak:5, lost:{jet:2}, dirs:1, hp:[70, 40, 22]}}, res:'win', terrain:'Plains', front:12, id:S.hour*10000 + c});
        return im.rs.save(); }, cap);
      fs.writeFileSync(path.join(OUT, 'int-save.json'), js); console.log('wrote the old save'); }
    if (TAG === 'after'){
      // 4. the old save: its message in the Dispatches, and its battle report
      if (OLDSAVE && fs.existsSync(OLDSAVE)){
        await p.evaluate(js => window.__im.restore(JSON.parse(js)), fs.readFileSync(OLDSAVE, 'utf8')); await p.waitForTimeout(600);
        await p.evaluate(() => { window.__im.S.speed = 0; }); await esc();
        await openLog(); await shot('4-oldsave-message');
        const rid = await p.evaluate(() => (window.__im.S.reports || [])[0] && window.__im.S.reports[0].id);
        if (rid != null){ await p.evaluate(id => { const x = document.createElement('button'); x.dataset.act = 'report'; x.dataset.id = id; x.style.display = 'none'; document.body.appendChild(x); x.click(); x.remove(); }, rid); await p.waitForTimeout(500); await shot('4-oldsave-report'); await esc(); }
        await p.evaluate(() => { const t = document.querySelector('[data-act="tab"]'); if (t) t.click(); });
      }
      // 5. a Mobile Anti-Air gun in an army on the map (selected: its unit row shows the gun)
      const G5 = await p.evaluate(() => { const im = window.__im, S = im.S, G = im.G, N = S.nations[0], c = N.capital;
        const q = G.P.find(P => S.owner[P.id] === 0 && !P.sea && !P.city && P.nbs.includes(c)) || G.P[c];
        for (const a of S.armies.slice()) if (a.owner === 0 && a.at === q.id && !a.air) for (const t in a.u) a.u[t] = 0; im.v3c.removeEmpty();
        const g = im.addArmy(0, q.id, {inf:4, art:2, maa:1}); im.v3c.centerOn(q.x, q.y, 6); im.geoDirty(); im.selectArmy(g.id); return {id:g.id, q:q.id}; });
      await p.waitForTimeout(900); await shot('5-maa-on-map');
      // 6. enemy Attack Helicopters strike the army: the gun fires (the effect on the map) and the Dispatches line
      const E = await p.evaluate(({q}) => { const im = window.__im, S = im.S, G = im.G;
        let best = null; for (const N of S.nations) if (N.id && N.alive !== false){ const d = Math.hypot(G.P[N.capital].x - G.P[q].x, G.P[N.capital].y - G.P[q].y); if (!best || d < best.d) best = {n:N.id, d}; }
        const e = best.n, k = [0, e].sort((x, y) => x - y).join(','); S.rel[k] = {...(S.rel[k] || {}), st:'war', since:S.hour, until:null};
        const ec = S.nations[e].capital; S.bld[ec].air = Math.max(1, S.bld[ec].air || 0);
        const h = im.addArmy(e, ec, {heli:2}); h.air = {base:ec, cd:0}; h.fly = {kind:'strike', ph:'over', tgt:q, t:1, dt:0.5};
        const d = im.addArmy(e, ec, {sdrone:2}); d.air = {base:ec, cd:0}; d.fly = {kind:'strike', ph:'over', tgt:q, t:1, dt:0.5};
        S.speed = 1; im.air.resolveStrike(h, q);   // (a staged picture: one helicopter raid, then strike-drone raids until the gun downs a drone, at most 8)
        for (let i = 0, w = d; i < 8; i++){ if (i){ w = im.addArmy(e, ec, {sdrone:2}); w.air = {base:ec, cd:0}; w.fly = {kind:'strike', ph:'over', tgt:q, t:1, dt:0.5}; } const n0 = w.u.sdrone; im.air.resolveStrike(w, q); if ((w.u.sdrone || 0) < n0) break; }
        return {e, h:h.id}; }, G5);
      await p.waitForTimeout(250); await shot('6-maa-fires-map');
      for (let i = 0; i < 3; i++){ await p.evaluate(() => window.__im.tick()); await p.waitForTimeout(140); }
      await p.evaluate(() => { window.__im.S.speed = 0; }); await esc();
      await openLog(); await shot('6-maa-dispatch');
      const L = await p.evaluate(() => (window.__im.S.log || []).slice(0, 8).map(l => l.text)); console.log('dispatches', JSON.stringify(L));
    }
    await ctx.close(); }
  await b.close(); console.log('ERRORS', errs.length ? JSON.stringify(errs.slice(0, 10)) : 'none'); })();
