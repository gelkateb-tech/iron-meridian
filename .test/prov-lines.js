// The "Province outlines" switch (owner 2026-12-02, D1): Settings, On by default, saved with the other settings; an old settings store without
// it reads On; Off hides the lines between provinces (and the sea-zone dashes) and keeps the country borders.
//   node .test/prov-lines.js [W H dpr]   (bash tools/mkpage.sh first; prints JSON, exits 1 on a failed check or a page error)
const pickNation = require('./pick-nation.js');
const { chromium } = require('playwright');
const W = +(process.argv[2] || 1440), H = +(process.argv[3] || 900), DPR = +(process.argv[4] || 1), PHONE = W <= 820;
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const errs = [], checks = {};
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, hasTouch: PHONE, isMobile: PHONE });
  // an old settings store (made before the switch): it has other settings, no provLines
  await ctx.addInitScript(() => { if (!sessionStorage.getItem('pl-seeded')){ sessionStorage.setItem('pl-seeded', '1'); localStorage.setItem('iron-meridian-settings', JSON.stringify({ vol: 0.2, cityLights: false, models: true, fx: 'low', fxPick: true })); } });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await p.goto('file://' + __dirname + '/page.html'); await p.waitForTimeout(500);
  await pickNation(p, 'Germany'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 30000 });
  const st = await p.evaluate(() => ({ on: window.__im.SET.provLines, vol: window.__im.SET.vol, lights: window.__im.SET.cityLights }));
  checks.oldStore = { ok: st.on === true && st.vol === 0.2 && st.lights === false, ...st };
  // the Settings row: On pressed by default
  await p.evaluate(() => document.querySelector('[data-act="settings-open"]').click()); await p.waitForTimeout(300);
  const row = await p.evaluate(() => { const on = document.querySelector('[data-act="set"][data-k="provLines"][data-v="true"]'), off = document.querySelector('[data-act="set"][data-k="provLines"][data-v="false"]');
    return { on: !!on && on.classList.contains('on'), off: !!off && !off.classList.contains('on'), label: on ? on.closest('.srow').innerText.replace(/\s+/g, ' ').slice(0, 60) : '' }; });
  checks.row = { ok: row.on && row.off && /Province outlines/.test(row.label), ...row };
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  // the map at a province zoom over central Europe (hex 30): On, Off, and On with only country and national borders (the test switch __bvLines = 6)
  const shot = async () => { await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im, G = im.G, P = G.P.find(q => q.cityName === 'Prague') || G.P.find(q => q.cityName === 'Berlin'), v = im.view, s = 30/12; v.s = s; v.x = innerWidth/2 - P.x*s; v.y = innerHeight/2 - P.y*s; im.redraw && im.redraw(); });
    await p.waitForTimeout(900); await p.waitForFunction(() => !window.__im.mapBusy || !window.__im.mapBusy(), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(400);
    return p.evaluate(() => { const c = document.getElementById('map'), g = document.createElement('canvas'); g.width = c.width; g.height = c.height; const x = g.getContext('2d'); x.drawImage(c, 0, 0); return Array.from(x.getImageData(0, 0, g.width, g.height).data.filter((v, i) => i % 4 !== 3 && (i >> 2) % 7 === 0)); }); };
  const diff = (a, c) => { let n = 0; for (let i = 0; i < a.length; i += 3) if (Math.abs(a[i] - c[i]) + Math.abs(a[i + 1] - c[i + 1]) + Math.abs(a[i + 2] - c[i + 2]) > 24) n++; return n/(a.length/3); };
  const setP = async v => { await p.evaluate(() => document.querySelector('[data-act="settings-open"]').click()); await p.waitForTimeout(250); await p.click(`[data-act="set"][data-k="provLines"][data-v="${v}"]`); await p.waitForTimeout(250);
    await p.keyboard.press('Escape'); await p.waitForTimeout(200); };
  const on1 = await shot();
  await setP('false');
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('iron-meridian-settings') || '{}').provLines);
  const off = await shot();
  await p.evaluate(() => { window.__bvLines = 6; }); await setP('true');   // (setting a switch drops the cached layer: drawn again with the test switch)
  const only = await shot(); await p.evaluate(() => { window.__bvLines = undefined; });
  const dOnOff = diff(on1, off), dOffOnly = diff(off, only);
  checks.saved = { ok: saved === false, saved };
  checks.offHides = { ok: dOnOff > 0.004, share: +dOnOff.toFixed(4) };
  checks.offKeepsBorders = { ok: dOffOnly < dOnOff*0.35, share: +dOffOnly.toFixed(4), note: 'Off against On with only the country and national borders drawn: the same but for the faint sea-zone dashes' };
  const fails = Object.entries(checks).filter(([k, v]) => !v.ok).map(([k]) => k);
  console.log(JSON.stringify({ checks, fails, errors: errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0); })();
