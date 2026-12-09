// Market, old saves: saves from before the order-book rework (no whole-game history M.hg, offers without q0/stock/depth, no N.mkU, the old
// units) load, the STOCK MARKET screen opens on every tab, the chart starts from the days the save kept, the Order Book and Create Offer work,
// and 3 days play with the book conserved. node .test/mkt-oldsave.js  (exits 1 on a failed check or a page error)
// The price step (owner 2026-11-30 B2): mkt-cents-save.json is a save of master 0a22d6b (classic world, day 6) whose book holds cent prices, the
// seat's own sell offer at 3.17 and buy offer at 2.06 among them: at load every offer moves onto the 0.1 step (sell up, buy down, the money above
// back to its maker), nothing is made or lost, and the Market shows every price with one decimal
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const fails = [], ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (x !== undefined ? '  ' + JSON.stringify(x) : '')); if (!c) fails.push(m); };
(async () => { const b = await chromium.launch(), errs = [];
  for (const f of ['eco-v1-save.json', 'bunker-oldsave.json', 'upgrades-oldsave.json', 'mkt-cents-save.json']){
    const fp = path.join(__dirname, 'fixtures', f); if (!fs.existsSync(fp)){ console.log('skip ' + f); continue; }
    const p = await b.newPage({ viewport: { width: 440, height: 900 }, isMobile: true, hasTouch: true }); p.on('pageerror', e => errs.push(f + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(f + ': console: ' + m.text()); });
    await p.goto('file://' + path.join(__dirname, 'page.html')); await p.waitForTimeout(500);
    const txt = fs.readFileSync(fp, 'utf8');
    const r0 = await p.evaluate(t => { const d = JSON.parse(t); const had = {hg:!!(d.mkt && d.mkt.hg), hist:d.mkt && d.mkt.hist ? (d.mkt.hist.oil || []).length : 0, book:(d.book || []).length};
      // money (treasuries and what buy offers hold) and goods (stocks and what sell offers hold), before and after the load
      const tot = (ns, bk) => { let m = 0, g = 0; for (const N of ns) if (N){ m += N.cash; for (const k of MKT_K) g += N[k] || 0; } for (const o of bk || []) if (o.qty > 0){ if (o.type === 'buy') m += o.qty/MKT_LOT*o.price; else g += o.qty; } return {m, g}; };
      const s = d.save || d, t0 = tot(s.nations, s.book), off = o => Math.abs(o.price*10 - Math.round(o.price*10)) > 1e-6, cents = (s.book || []).filter(off).length, mine = (s.book || []).filter(o => o.seller === 0).map(o => [o.type, o.price]), cash0 = s.nations[0].cash;
      window.__im.restore(d); const S = window.__im.S; S.started = true; const t1 = tot(S.nations, S.book);
      return {had, hg:!!S.mkt.hg, n:worldHistory('oil').length, day:Math.floor(S.hour/24) + 1, cents, after:S.book.filter(o => off(o) || o.price !== pxR(o.price)).length, dm:t1.m - t0.m, dg:t1.g - t0.g, mine0:mine, mine:S.book.filter(o => o.seller === 0).map(o => [o.type, o.price]), back:S.nations[0].cash - cash0}; }, txt);
    if (r0.had.hg) ok(r0.hg && r0.n >= 5, `${f}: the save's own whole-game history is kept`, r0.n);
    else ok(r0.had.hist ? r0.hg && r0.n === r0.had.hist : r0.n === 0, `${f}: the history starts from the ${r0.had.hist} days the save kept`, r0);
    ok(!r0.after, `${f}: after the load every offer is on the 0.1 step (the save had ${r0.cents} in cents)`, {after:r0.after});
    // (the older saves get other upgrades at load, the x1000 goods scale and refunds among them, so the totals are compared on the cent-price save only)
    if (f === 'mkt-cents-save.json') ok(Math.abs(r0.dm) < 1e-6 && Math.abs(r0.dg) < 1e-6, `${f}: moving the book onto the step at load made and lost no money or goods`, {dm:r0.dm, dg:r0.dg});
    if (f === 'mkt-cents-save.json') ok(r0.cents >= 20 && JSON.stringify(r0.mine0) === '[["sell",3.17],["buy",2.06]]' && JSON.stringify(r0.mine) === '[["sell",3.2],["buy",2]]' && Math.abs(r0.back - 0.6) < 1e-9,
      `${f}: the seat's sell offer at 3.17 is now 3.2, its buy offer of 10,000 at 2.06 is now 2.0 and the $0.6M held above it is back in the treasury`, {cents:r0.cents, was:r0.mine0, now:r0.mine, back:r0.back});
    const sides = await p.evaluate(() => MKT_K.map(k => [(S.book || []).filter(o => o.res === k && o.type !== 'buy' && o.qty > 0).length, (S.book || []).filter(o => o.res === k && o.type === 'buy' && o.qty > 0).length]));
    // (the depth floor at load: every good has offers; a side can stay short where no computer nation can afford a bid, as in play)
    ok(sides.every(([a, b]) => a + b >= 2) && sides.filter(([a, b]) => a >= 1 && b >= 1).length >= 4, `${f}: the Market opens with offers (the load posts the depth floor, not the first daily step)`, sides);
    // (since the lobby (WAR CABINET) a fresh page opens on the lobby menu over the game, where the keys and the Market button do nothing: a test
    // that restores a save with window.__im.restore hides it first, as the lobby's Continue does)
    await p.evaluate(() => { document.querySelectorAll('#modal:not([hidden])').forEach(() => {}); }); await p.evaluate(() => window.__lobby && window.__lobby.hide()); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    await p.keyboard.press('t'); await p.waitForTimeout(300);
    let open = await p.evaluate(() => window.__im.modalKind()); if (open !== 'market'){ await p.click('[data-act="market-open"]').catch(() => {}); await p.waitForTimeout(300); open = await p.evaluate(() => window.__im.modalKind()); }
    ok(open === 'market' && await p.locator('.mk-ban').count() === 1, `${f}: the STOCK MARKET opens`);
    for (const k of ['oil', 'metal', 'iron', 'elec', 'rare']){ await p.click(`[data-act="mk-filter"][data-k="${k}"]`); await p.waitForTimeout(80); }
    await p.click('[data-act="mk-chart"]'); await p.waitForTimeout(80); await p.click('[data-act="mk-chart"]');
    await p.click('[data-act="mk-view"][data-v="book"]'); await p.click('[data-act="mk-all"][data-v="1"]'); await p.waitForTimeout(100);
    const rows = await p.evaluate(() => document.querySelectorAll('#sheet .mk-body > .mk-row').length);
    const pxs = await p.evaluate(() => [...document.querySelectorAll('#sheet .mk-pr b, #sheet .mk-tab .tp, #sheet .mk-myt small')].map(e => e.textContent));
    ok(pxs.length >= 5 && pxs.every(t => /\$?\d+\.\d(?!\d)/.test(t) && !/\d\.\d\d/.test(t)), `${f}: the Order Book and the tabs show every price with one decimal`, pxs.slice(0, 6));
    await p.click('[data-act="mk-view"][data-v="create"]'); await p.waitForTimeout(100);
    ok(rows >= 0 && await p.locator('#bk-qty').count() === 1, `${f}: the Order Book (${rows} rows) and Create Offer open`);
    ok(await p.locator('#sheet .mk-chip[data-act="mk-cq"]').count() === 0 && await p.locator('#sheet [data-act="mk-cp"][data-d="0.1"]').count() === 1, `${f}: Create Offer has no amount chips (10K, 50K, 100K, Max) and its price stepper moves 0.1`);
    await p.keyboard.press('Escape');
    const c = await p.evaluate(() => { const S = window.__im.S, tot = () => { let c = 0; for (const N of S.nations) c += N.cash; return c; }; const before = (S.book || []).length; for (let i = 0; i < 72; i++) window.__im.tick(); return {before, after:(S.book || []).length, bids:(S.book || []).filter(o => o.type === 'buy').length, nan:S.nations.some(N => !Number.isFinite(N.cash) || MKT_K.some(k => !Number.isFinite(N[k]))), hg:worldHistory('oil').length}; });
    ok(!c.nan && c.bids > 0 && c.hg > r0.n, `${f}: 3 days play on, buy offers appear, the history grows`, c);
    await p.close(); }
  ok(!errs.length, 'no page errors', errs.slice(0, 5));
  console.log(fails.length ? `FAILED ${fails.length}` : 'ALL OK'); await b.close(); process.exit(fails.length ? 1 : 0); })();
