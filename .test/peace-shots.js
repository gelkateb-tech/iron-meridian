// Peace icon options (owner 10 Dec 2026, point 5): the Diplomacy screen with today's peace icon and the 3 candidates (?peaceIcon=dove|hand|flag), shots only.
//   node .test/peace-shots.js <outDir>   (run tools/mkpage.sh first). Writes <outDir>/raw/<variant>-<view>.png: list and nation page at 1600x900 and 390x844, and the six relation diamonds at real size and at 2x.
const pickNation = require('./pick-nation.js'); const fs = require('fs'); const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots-peace-1210'; fs.mkdirSync(OUT + '/raw', { recursive: true });
const VARS = ['today', 'dove', 'hand', 'flag'];
async function open(b, v, W, H, dsf) {
  const phone = W <= 820, ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dsf || 1, hasTouch: phone, isMobile: phone }), p = await ctx.newPage();
  await p.addInitScript(() => { let s = 0x2f6b1d3; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
  await p.goto('file://' + __dirname + '/page.html?start=nations' + (v === 'today' ? '' : '&peaceIcon=' + v)); await p.waitForTimeout(500);
  await pickNation(p, 'United States'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 60000 });
  await p.evaluate(() => { const im = window.__im, S = im.S, id = n => S.nations.findIndex(x => x.name === n); S.speed = 0; im.SET.tipsOff = true; document.querySelectorAll('.toast').forEach(t => t.remove());
    setRel(0, id('Russia'), 'war'); setRel(0, id('China'), 'truce', 6); setRel(0, id('Canada'), 'ally'); setRel(0, id('United Kingdom'), 'ally'); setRel(0, id('Mexico'), 'pass'); setRel(0, id('Brazil'), 'nap', 14); setRel(0, id('Japan'), 'nap', 18); blocs(); });
  return { ctx, p };
}
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  if (!process.env.STRIPS_ONLY) for (const [W, H, tag] of [[1600, 900, 'desk'], [390, 844, 'phone']]) for (const v of VARS) {
    const { ctx, p } = await open(b, v, W, H);
    await p.keyboard.press('d'); await p.waitForTimeout(400);
    await p.screenshot({ path: `${OUT}/raw/${v}-${tag}-list.png` });
    await p.evaluate(() => { const S = window.__im.S, g = S.nations.findIndex(x => x.name === 'Germany'); window.__im.dp.nation(g); }); await p.waitForTimeout(250);
    await p.click('#sheet .dp-chev'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${OUT}/raw/${v}-${tag}-menu.png` });
    await ctx.close();
  }
  for (const dsf of [1, 2]) for (const v of VARS) {   // the six relation diamonds at the two real sizes (36: list rows, 56: a nation's page)
    const { ctx, p } = await open(b, v, 700, 300, dsf);
    await p.evaluate(() => { document.querySelectorAll('#sheet').forEach(e => e.style.display = 'none'); const d = document.createElement('div'); d.id = 'strip'; d.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#25343d;padding:12px;display:flex;flex-direction:column;gap:8px;font:12px sans-serif;color:#fff';
      d.innerHTML = [36, 56].map(sz => `<div style="display:flex;gap:10px;align-items:center"><span style="width:34px">${sz}px</span>${['war', 'truce', 'peace', 'nap', 'pass', 'ally'].map(st => window.__im.dp.dm(st, sz)).join('')}</div>`).join(''); document.body.appendChild(d); });
    await p.waitForTimeout(300); await (await p.$('#strip')).screenshot({ path: `${OUT}/raw/${v}-strip-${dsf}x.png` }); await ctx.close();
  }
  await b.close();
})();
