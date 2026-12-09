// B8 darker enemy red: Turkey at war with Russia and Iran; the same three views on desktop and phone.
// node .test/enemy-red-shots.js <page.html> <out-prefix> [phone]
const { chromium } = require('playwright'); const pickNation = require('./pick-nation.js');
const page = process.argv[2], out = process.argv[3], PHONE = process.argv[4] === 'phone';
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const ctx = await b.newContext(PHONE ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(() => { let s = 0x2f6b1d3; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; });
  if (process.env.WARDARK) await p.addInitScript(w => { window.__warDark = JSON.parse(w); }, process.env.WARDARK);   // (tests: try another coat)
  await p.goto('file://' + require('path').resolve(page)); await p.waitForTimeout(600);
  await pickNation(p, 'Turkey'); await p.click('[data-act="begin"]'); await p.waitForTimeout(300); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 60000 }); await p.waitForTimeout(2500);
  const info = await p.evaluate(() => { const im = window.__im, S = im.S; S.speed = 0; document.querySelectorAll('.toast').forEach(t => t.remove());
    for (const nm of ['Russia', 'Iran']){ const N = S.nations.find(n => n.name === nm); if (N) im.fix.declareWar(0, N.id); }
    document.querySelectorAll('.toast,.modal').forEach(t => t.remove()); try { closeModal(); } catch (e) {}
    const by = n => im.G.P.find(P => P.cityName === n); const o = {s0: im.view.s, c: {}}; for (const n of ['Ankara', 'Tbilisi', 'Tabriz', 'Tehran']){ const P = by(n); if (P) o.c[n] = [P.x, P.y]; } return o; });
  const go = async (x, y, s) => { await p.evaluate(([x, y, s]) => { const im = window.__im, v = im.view; v.s = s; v.x = innerWidth/2 - x*s; v.y = innerHeight/2 - y*s; im.redraw(); }, [x, y, s]);
    for (let i = 0, ok = 0; i < 60 && ok < 4; i++){ await p.waitForTimeout(500); ok = await p.evaluate(() => { window.__im.redraw(); return !window.__im.mapBusy(); }) ? ok + 1 : 0; } await p.waitForTimeout(600);
    await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove())); };
  const A = info.c.Ankara, T = info.c.Tabriz || info.c.Tehran, s0 = info.s0, k = PHONE ? 0.6 : 1;
  await go((A[0] + T[0])/2, (A[1] + T[1])/2 - 30, s0*0.35*k); await p.screenshot({ path: out + '-wide.png' });
  await go((A[0] + T[0])/2, (A[1] + T[1])/2, s0*k); await p.screenshot({ path: out + '-play.png' });
  await go(T[0] - 40, T[1] - 30, s0*2.4*k); await p.screenshot({ path: out + '-close.png' });
  console.log(JSON.stringify(info), 'errors', errors.length, errors.slice(0, 3)); await b.close(); })();
