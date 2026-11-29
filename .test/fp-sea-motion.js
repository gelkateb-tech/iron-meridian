// The sea's motion, measured: node .test/fp-sea-motion.js [desktop|phone] [quick]
// Germany, nations world, speed 1, a still camera over open water; two screenshots 0.7 s apart and the mean absolute grey difference (0-255)
// over an open-sea crop in the middle of the screen. A sea that visibly moves gives 3 or more by day close in (about 2 at play zoom, where it is gentler); a sea that stands still gives about 0.
//   desktop: 1900x1150 at pixel ratio 1, Battery saver off, at hexPx 26, 60 and 140 (day and night) and 14 (day): the targets are checked
//   phone:   the iPhone 14 Pro device at its opening zoom and at hexPx 60, with the Battery saver as the phone has it (on) and with it off
// Also checked: no console errors; with reduced motion the sea holds still; while paused the sea rests (no frames) once the ambient rest is over.
// env PAGE (default page.html), SHOTS=<dir> also saves a JPG of every view (and of the places named in PLACES below), TAG=<prefix> for their names.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
const pickNation = require('./pick-nation.js');
const MODE = process.argv[2] === 'phone' ? 'phone' : 'desktop', QUICK = process.argv.includes('quick'), PAGE = process.env.PAGE || 'page.html', SHOTS = process.env.SHOTS || '', TAG = process.env.TAG || '';
const SPOT = [4.2, 56.3];   // open North Sea, west of Hamburg and Jutland
// the places to look at (SHOTS): [name, lon, lat, hexPx]
const PLACES = [['northsea', 7.5, 55.2, 26], ['northsea', 7.5, 55.2, 60], ['northsea', 7.5, 55.2, 140], ['bergen', 5.1, 60.4, 140], ['sicily', 14, 38, 60], ['sicily', 14, 38, 26],
  ['dateline', 180, 30, 26], ['ladoga', 31.5, 61, 60], ['far', 0, 45, 8], ['wide', 5, 55, 14]];
const errs = [], fails = [], rows = [];
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const mk = async saver => { const ctx = await b.newContext(MODE === 'phone' ? { ...devices['iPhone 14 Pro'] } : { viewport: { width: 1900, height: 1150 }, deviceScaleFactor: 1 });
    await ctx.addInitScript(sv => { try { if (sv != null) localStorage.setItem('iron-meridian-settings', JSON.stringify({ saver: sv })); } catch (e) {} }, saver);
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
    await p.goto('file://' + path.join(__dirname, PAGE)); await p.waitForTimeout(900);
    const tap = sel => MODE === 'phone' ? p.tap(sel) : p.click(sel);
    await tap('[data-act="pickscn"][data-k="world64"]'); await p.waitForTimeout(300); await pickNation(p, 'Germany');
    await p.evaluate(() => document.querySelector('[data-act="begin"]').scrollIntoView()); await tap('[data-act="begin"]'); await p.waitForTimeout(1300);
    if (await p.locator('[data-act="start"]').count()) await tap('[data-act="start"]');
    await p.waitForFunction(() => window.__im && window.__im.S && window.__im.S.owner && !window.__im.camFly, null, { timeout: 30000 }); await p.waitForTimeout(2500);
    const open = await p.evaluate(() => window.__im.hexPx());
    await p.evaluate(() => { const im = window.__im; im.S.storms = []; im.SET.tipsOff = true; document.querySelectorAll('.toast').forEach(t => t.remove());
      const m = document.getElementById('modal'); if (m && !m.hidden && !m.classList.contains('docked')) document.querySelector('[data-act="resume"]')?.click();
      const x = document.querySelector('[data-act="side-x"]'); if (x && x.offsetParent) x.click(); });
    return { ctx, p, open }; };
  const calc = await (await b.newContext()).newPage();
  // mean absolute grey difference of two PNGs (worked out in a blank page: no image library needed)
  const diff = (A, B) => calc.evaluate(async ([a, b]) => { const im = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
    const x = await im(a), y = await im(b); let s = 0, n = 0, lum = 0; for (let i = 0; i < x.length; i += 4){ const ga = 0.299*x[i] + 0.587*x[i + 1] + 0.114*x[i + 2], gb = 0.299*y[i] + 0.587*y[i + 1] + 0.114*y[i + 2]; s += Math.abs(ga - gb); lum += ga; n++; } return [s/n, lum/n]; }, [A.toString('base64'), B.toString('base64')]);
  const settle = (p, max = 40000) => p.evaluate(max => new Promise(res => { const t0 = performance.now(); let ok = 0; const iv = setInterval(() => { const im = window.__im; ok = im.mapBusy ? (im.mapBusy() ? 0 : ok + 1) : 99; if (ok >= 6 || performance.now() - t0 > max){ clearInterval(iv); res(); } }, 200); }), max);
  // the camera over a longitude and latitude at a hex size; the hour set to the place's noon or midnight; speed 1 (or paused)
  const go = (p, lon, lat, hx, night, speed = 1) => p.evaluate(([lon, lat, hx, night, speed]) => { const im = window.__im, S = im.S, v = im.view, [wx, wy] = im.seaFx.ll(lon, lat), s = hx/(im.hexPx()/v.s);
    S.storms = []; S.armies.length = 0; document.querySelectorAll('.toast').forEach(t => t.remove());
    let P = null, bd = Infinity; for (const q of im.G.P){ const d = (q.x - wx)**2 + (q.y - wy)**2; if (d < bd){ bd = d; P = q; } }
    const h0 = 24*10; let bh = h0, be = night ? 9 : -9; for (let h = h0; h < h0 + 24; h++){ S.hour = h; const e = im.sunSinEl(P.id); if (night ? e < be : e > be){ be = e; bh = h; } } S.hour = bh;
    v.s = s; v.x = innerWidth/2 - wx*s; v.y = innerHeight/2 - wy*s; S.speed = speed; im.clampView && 0; }, [lon, lat, hx, night, speed]);
  const crop = p => { const v = p.viewportSize(), w = Math.min(520, v.width - 40), h = Math.min(360, v.height - 360); return { x: Math.round((v.width - w)/2), y: Math.round((v.height - h)/2), width: w, height: h }; };
  const keep = p => p.evaluate(() => { window.__im.rd.inp = performance.now(); });   // (as a hand on the map would: the ambient motion does not rest)
  const measure = async (p, lon, lat, hx, night, label, speed = 1) => { await go(p, lon, lat, hx, night, speed); await p.waitForTimeout(1200); await settle(p); await go(p, lon, lat, hx, night, speed); await keep(p); await p.waitForTimeout(900);
    const c = crop(p); let d = 0, lum = 0;   // (three pairs, the mean: one pair depends on where the swell happens to be)
    for (let k = 0; k < 3; k++){ const a = await p.screenshot({ clip: c }); await p.waitForTimeout(700); const bb = await p.screenshot({ clip: c }); const r = await diff(a, bb); d += r[0]/3; lum = r[1]; await keep(p); await p.waitForTimeout(500); }
    rows.push({ view: label, hexPx: +hx.toFixed(1), light: night ? 'night' : 'day', diff: +d.toFixed(2), grey: +lum.toFixed(1) }); return d; };
  const shot = async (p, name) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, `${TAG}${MODE}-${name}.jpg`), type: 'jpeg', quality: 88 }); };
  if (MODE === 'desktop'){ const { p, ctx } = await mk(false);
    for (const [hx, night] of QUICK ? [[26, 0], [60, 0], [60, 1]] : [[26, 0], [60, 0], [140, 0], [14, 0], [26, 1], [60, 1], [140, 1]]){ const d = await measure(p, SPOT[0], SPOT[1], hx, !!night, 'desktop, saver off');
      // (the sea is gentle from play zoom outward and full close in, so the least motion wanted grows with the zoom; further out than hexPx 20 it holds still)
      const wd = hx >= 100 ? 3 : hx >= 50 ? 1.8 : 0.6, wn = hx >= 50 ? 1 : 0.25;
      if (!night && hx >= 26 && d < wd) fails.push(`desktop day hexPx ${hx}: the sea moves too little to see (${d.toFixed(2)}, wanted ${wd} or more)`);
      if (!night && hx < 20 && d > 0.3) fails.push(`desktop day hexPx ${hx}: the far sea should hold still (${d.toFixed(2)})`);
      if (night && d < wn) fails.push(`desktop night hexPx ${hx}: the night sea moves too little (${d.toFixed(2)}, wanted ${wn} or more)`); }
    // reduced motion: the sea holds still
    await p.evaluate(() => { window.__im.SET.motion = 'reduced'; }); const dr = await measure(p, SPOT[0], SPOT[1], 60, false, 'desktop, reduced motion'); await p.evaluate(() => { window.__im.SET.motion = 'full'; });
    if (dr > 0.3) fails.push('reduced motion: the sea still moves (' + dr.toFixed(2) + ')');
    // paused and left alone: the sea rests, no frames drawn
    await go(p, SPOT[0], SPOT[1], 60, false, 0); await p.mouse.move(0, 0).catch(() => {}); await p.waitForTimeout(1500); await settle(p);
    await p.evaluate(() => new Promise(r => { const im = window.__im; const f = () => performance.now() - im.rd.inp > im.ambIdle() + 400 ? r() : setTimeout(f, 200); f(); }));
    // (who asks for frames is read off the redraw scheduler's tally: the sea's own requests are the animIn calls inside its functions)
    const src = fs.readFileSync(path.join(__dirname, PAGE), 'utf8').split('\n'), l0 = src.findIndex(l => /^function drawSeaSurface\(/.test(l)), l1 = src.findIndex(l => /^function drawSeaSheen\(/.test(l)), seaKeys = [];
    for (let i = l0; i >= 0 && i <= l1; i++) if (/anim(In|Amb|Fast)\(/.test(src[i])) seaKeys.push(String(i + 1));
    const rest = await p.evaluate(() => new Promise(r => { const RD = window.__im.rd, n0 = RD.n; RD.dbg = {}; setTimeout(() => { const d = RD.dbg; RD.dbg = null; r({ n: RD.n - n0, why: d }); }, 3000); }));
    const seaAsked = Object.keys(rest.why).filter(k => seaKeys.includes(k.slice(1)));
    rows.push({ view: 'desktop, paused and resting: frames in 3 s the sea asked for', hexPx: 60, light: 'day', diff: seaAsked.reduce((a, k) => a + rest.why[k], 0) }); if (seaAsked.length) fails.push('paused and resting, the sea still asks for frames: ' + JSON.stringify(rest.why));
    if (rest.n > 2) console.log('(paused and resting the map drew ' + rest.n + ' frames in 3 s for other reasons: ' + JSON.stringify(rest.why) + ')');
    // frames a second the moving sea asks for (speed 1, still camera)
    await go(p, SPOT[0], SPOT[1], 60, false, 1); await p.waitForTimeout(1500); await settle(p); await keep(p); const f0 = await p.evaluate(() => window.__im.rd.n); await p.waitForTimeout(3000); const f1 = await p.evaluate(() => window.__im.rd.n);
    rows.push({ view: 'desktop, saver off: frames a second over open sea', hexPx: 60, light: 'day', diff: +((f1 - f0)/3).toFixed(1) });
    if (SHOTS) for (const night of [0, 1]) for (const [nm, lon, lat, hx] of PLACES){ if (QUICK && hx !== 60) continue; await go(p, lon, lat, hx, !!night); await p.waitForTimeout(1300); await settle(p); await go(p, lon, lat, hx, !!night); await keep(p); await p.waitForTimeout(1300); await shot(p, `${nm}-${hx}-${night ? 'night' : 'day'}`); }
    await ctx.close(); }
  else for (const saver of [null, false]){ const { p, ctx, open } = await mk(saver), sv = await p.evaluate(() => window.__im.SET.saver), lab = 'phone, saver ' + (sv ? 'on (as the phone has it)' : 'off');
    for (const [hx, night] of QUICK ? [[open, 0], [60, 0]] : [[open, 0], [60, 0], [open, 1], [60, 1]]) await measure(p, SPOT[0], SPOT[1], hx, !!night, lab);
    await go(p, SPOT[0], SPOT[1], 60, false, 1); await p.waitForTimeout(1500); await settle(p); await keep(p); const f0 = await p.evaluate(() => window.__im.rd.n); await p.waitForTimeout(3000); const f1 = await p.evaluate(() => window.__im.rd.n);
    rows.push({ view: lab + ': frames a second over open sea', hexPx: 60, light: 'day', diff: +((f1 - f0)/3).toFixed(1) });
    if (SHOTS) for (const night of [0, 1]) for (const [nm, lon, lat, hx0] of PLACES){ const hx = hx0 === 26 ? +open.toFixed(1) : hx0; if (QUICK && hx0 !== 60) continue; if (nm === 'far' || nm === 'wide') continue;
      await go(p, lon, lat, hx, !!night); await p.waitForTimeout(1300); await settle(p); await go(p, lon, lat, hx, !!night); await keep(p); await p.waitForTimeout(1300); await shot(p, `${nm}-${hx0 === 26 ? 'open' : hx}-${night ? 'night' : 'day'}-saver${sv ? 'on' : 'off'}`); }
    await ctx.close(); }
  await b.close();
  console.table(rows); if (errs.length){ console.log('ERRORS:\n' + [...new Set(errs)].join('\n')); }
  if (fails.length) console.log('FAIL:\n' + fails.join('\n')); else console.log('PASS (' + MODE + ')');
  process.exit(errs.length || fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
