// The unit family tag symbols, options A | B | C for every family (owner 2026-12-11, map markers), next to today's look, as one contact sheet.
//   node tools/markers-tags-sheet.js <out.jpg>   (bash tools/mkpage.sh first)   The page shows them with ?tags=A|B|C (index.html: TAGS).
'use strict';
const { chromium } = require('playwright'), path = require('path'), ROOT = path.join(__dirname, '..');
const OUT = path.resolve(process.argv[2] || 'tags-sheet.jpg');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), errors = [];
  const ctx = await b.newContext({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 }), p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message));
  await p.goto('file://' + path.join(ROOT, '.test/page.html')); await p.waitForFunction(() => window.__im && window.__im.uicon, null, { timeout: 60000 }); await p.waitForTimeout(1500); const nErr = errors.length;
  await p.evaluate(() => { const U = window.__im.uicon, T = U.tags; document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#2b3138;color:#e8e4d8;font:13px system-ui,sans-serif;overflow:auto;position:static';
    const wrap = document.createElement('div'); wrap.id = 'sheet'; wrap.style.cssText = 'padding:16px 20px;width:1460px;background:#2b3138'; document.body.appendChild(wrap);
    wrap.innerHTML = '<div style="font-size:18px;font-weight:600;margin-bottom:4px">Unit tag symbols: options for every family (nothing is picked)</div><div style="color:#aab;margin-bottom:12px">Pick one letter per family. Each cell: big, then the real badge sizes (28 and 18 px) on the white tag. Today = the current look. Fighters keep their new symbol; ships are the Tripo session’s. Try on the map with ?tags=A, ?tags=B, ?tags=C or per family: ?tags=inf:A,armour:C,heavy:B</div>';
    const rep = {inf:['inf', 'para', 'spec'], armour:['tank', 'ifv', 'mgrd'], art:['art', 'mlrs'], ad:['sam', 'maa', 'mmad'], ew:['jam'], heli:['heli'], heavy:['bomb', 'stealth', 'awacs', 'mpa'], drone:['drone', 'sdrone', 'swarm', 'mdrn']};
    const tile = (cv, sz, bg) => { const d = document.createElement('div'); d.style.cssText = `display:inline-flex;align-items:center;justify-content:center;width:${sz + 10}px;height:${sz + 10}px;background:${bg || '#fff'};border-radius:${Math.round(sz*0.24)}px;margin:0 4px;box-shadow:0 1px 3px rgba(0,0,0,.5)`; cv.style.cssText = `width:${sz}px;height:${sz}px`; d.appendChild(cv); return d; };
    const mk = (t, o, W) => { const c = U.navy(t, W*2, o); const q = document.createElement('canvas'); q.width = q.height = W*2; q.getContext('2d').drawImage(c, 0, 0); return q; };
    const tbl = document.createElement('div'); tbl.style.cssText = 'display:grid;grid-template-columns:210px repeat(4, 1fr);gap:8px 10px;align-items:center'; wrap.appendChild(tbl);
    for (const h of ['Family', 'Today', 'Option A', 'Option B', 'Option C']){ const d = document.createElement('div'); d.style.cssText = 'font-weight:600;color:#e2a23d;border-bottom:1px solid #556;padding-bottom:3px'; d.textContent = h; tbl.appendChild(d); }
    for (const [f, types] of Object.entries(rep)){ const nm = document.createElement('div'); nm.innerHTML = `<b>${T.TAG_NAMES[f]}</b><div style="color:#aab;font-size:11.5px">${types.join(', ')}</div>`; tbl.appendChild(nm);
      for (const o of [null, 'A', 'B', 'C']){ const cell = document.createElement('div'); cell.style.cssText = 'display:flex;align-items:center;flex-wrap:wrap;gap:4px;padding:4px 0;border-bottom:1px solid #3a424b';
        if (o === null){ for (const t of types) cell.appendChild(tile(mk(t, null, 64), 64)); }
        else { cell.appendChild(tile(mk(types[0], o, 64), 64)); cell.appendChild(tile(mk(types[0], o, 28), 28)); cell.appendChild(tile(mk(types[0], o, 18), 18)); }
        tbl.appendChild(cell); } }
    const ex = document.createElement('div'); ex.style.cssText = 'margin-top:10px;color:#aab'; ex.textContent = 'Kept as they are: fighters (Strike Fighter, Air Superiority Fighter) and rebels (crossed rifles). Skipped: ships (frigate, cruiser, carrier, submarine, cargo).'; wrap.appendChild(ex); });
  await p.waitForTimeout(400); const el = await p.$('#sheet'); await el.screenshot({ path: OUT, type: 'jpeg', quality: 88 });
  await b.close(); if (nErr){ console.log('page errors', errors.slice(0, 3)); process.exit(1); } console.log('ok', OUT); })().catch(e => { console.error(e); process.exit(1); });
