// The sea's waves move (look B, the owner's "faint waves as they are, but moving"): node .test/sea-b-motion.js [quick]   (bash tools/mkpage.sh first)
// Env: PAGE (default page.html), BASE (a second page to compare with, e.g. a copy of master's page: the same numbers measured on it), DEV=desktop|phone
// (default both), SAVER=off|on (default both), HEX=19,26 (default 19,26,60,140; quick: 26,60), PARTS=views,frames,pan,quiet,paused,rest (default all),
// SHOTS=dir (a JPG of every view), JSON=file (the raw numbers).
// A classic-world game as Germany, the game running at 1x, the camera still, the waves' phases made, no storms. For the open sea (mid North Atlantic) and a
// coast (Lisbon), at hex sizes 19 (the phone's opening view), 26, 60 and 140 (the closest zoom), by day (the sun highest there) and by night (lowest).
// The sea is the screen points where the cells at the point and 10 css px round it are sea and no panel covers it, read from the map canvas:
//  (M) MOTION  the mean change of brightness (0-255) there between frames 0.7 s apart: by day at least 0.8, by night at least 0.15 (the waves are
//              faint, and fainter at night: they move as much as they show, and out of sight they show through the sea's veil; at hex 19,
//              where B's drifting light is not drawn, 75% of that); with
//              BASE at least 1.8 times BASE's (whose faint waves hold still). With the Battery saver on a desktop the waves move at a
//              low rate of their own (3 steps a second): by day at least 0.6, by night at least 0.12, and with BASE at least BASE's + 0.4 by day.
//              HELD: on a phone (a touch screen) with the Battery saver on (its default there) the waves hold still, as the sea was before they
//              moved (owner, 4 December 2026): the change at most 0.1 (with BASE: BASE's + 0.1); with BASE the still sea within 0.3 grey levels
//              on the mean and 3% on the spread and texture, and on a quiet sea no frame asked by the waves, no wave step and no more draws a
//              second than BASE's + 1 (the coast's draws a second too)
//  (S) STILL   the sea's mean brightness, its spread (standard deviation) and its fine texture (the mean step between points 3 css px apart: the
//              waves): with BASE within 1.5 grey levels on the mean, 12% on the spread and 15% on the texture (the same picture, the waves' phase apart)
//  (R) REST    paused, no input past the scheduler's rest time (ambIdle): no frame drawn in 4 s
//  (F) FRAMES  draws a second on the coast at hex size 60, running, no input: with BASE no more than BASE's + 3 (saver on: + 6), else at most 25 (8)
//  (Q) QUIET   the open sea at hex 26, the game at 1x, no input; where nothing else moves on screen (the scheduler's tally shows no other
//              ambient or fast motion: a storm drifting in makes it not quiet): the waves still move (brightness change between reads 1 s apart: at least 0.5 by day)
//              and the map draws no more than 5 a second (the waves' own 3 and the ticks); the extra draws a second against BASE are reported.
//              Saver off: at most 16 a second (the waves' 80 ms and the ticks). (W) WAVE STEPS: there, with the saver on, the full map draws
//              (draw) and the waves' own steps (seaStep: only the sea and what lies over it drawn again) are counted apart: the waves' steps
//              at least 1 a second, the full draws at most 2.2 a second (the night's timed steps, which take a wave step with them, and the
//              ticks: about what the map draws without the waves), and the two together 2-4.5 a second (the waves' 3)
//  (Z) PAUSED  the game paused (input still recent, so the other ambient motion may still draw): the waves ask for no frame and do not change
//  (H) SHELF   the lighter, shallower shelf water (the North Sea at hex 140, the English Channel at hex 60, by day, running): the sea's mean
//              brightness and fine texture read every 0.5 s for 6 s; with BASE the waves keep the base's strength there as they move (the mean
//              texture at most 1.2 times the base's, the mean brightness within 0.6 grey levels: a change made for the open sea darkened the
//              shelf a grey level and drew its waves up to half again as strong)
//  (P) PAN     a pan over the coast at hex size 60 and its end: the waves' motion fades out while the view moves (laid every frame of a pan it
//              costs a phone too much), but the waves stay on the sea (the layer has them baked in: the sea's fine texture mid-pan at least 65% of
//              the still view's), and must not pop back when it ends: the first frames after it change no more than the waves themselves do
// Exits 1 on any failure; prints JSON.
const pickNation = require('./pick-nation.js'); const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const PAGE = process.env.PAGE || 'page.html', BASE = process.env.BASE || '', quick = process.argv[2] === 'quick';
const VPS = { desktop: { viewport: { width: 1400, height: 860 } }, phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } };
const DEVS = process.env.DEV ? process.env.DEV.split(',') : ['desktop', 'phone'], HEX = process.env.HEX ? process.env.HEX.split(',').map(Number) : quick ? [26, 60] : [19, 26, 60, 140];
const SAVERS = process.env.SAVER ? [process.env.SAVER === 'on'] : [false, true], SHOTS = process.env.SHOTS || '', PARTS = (process.env.PARTS || 'views,frames,pan,quiet,paused,rest,shelf').split(',');
const VIEWS = { sea: [-33, 41], coast: [-9.6, 38.9] };
const SHELF = { northsea140: [3.0, 54.6, 140], channel60: [-1.6, 50.0, 60] };
const fails = [], errors = [];
const fail = (k, v) => fails.push(k + ': ' + (typeof v === 'string' ? v : JSON.stringify(v)));
async function open(b, dev, saver, page){
  const ctx = await b.newContext(VPS[dev]), p = await ctx.newPage();
  p.on('pageerror', e => errors.push(page + ' ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(page + ' ' + m.text()); });
  await p.addInitScript(sv => { try { localStorage.setItem('iron-meridian-settings', JSON.stringify({saver: sv})); } catch (e) {} }, saver);
  await p.goto('file://' + path.join(__dirname, page)); await p.waitForTimeout(900);
  await pickNation(p, 'Germany'); await p.click('[data-act="begin"]'); await p.waitForTimeout(300); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && !window.__im.camFly, null, { timeout: 30000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const m = document.getElementById('modal'); if (m && !m.hidden && !m.classList.contains('docked')) document.querySelector('[data-act="resume"]')?.click(); window.__im.v3c.clearSel(); });
  await p.mouse.move(0, 0).catch(() => {});
  // (the waves' phases are made in the background after the page opens: wait for them, so the motion measured is the waves' own)
  // (none while they are held still: a phone with the saver on)
  await p.waitForFunction(() => !window.__im.seaFx.frames || (window.__im.seaFx.held && window.__im.seaFx.held()) || window.__im.seaFx.FX.made.fb, null, { timeout: 120000 });
  return { ctx, p };
}
const settle = (p, max = 30000) => p.evaluate(max => new Promise(res => { const t0 = performance.now(); let ok = 0; const iv = setInterval(() => { ok = window.__im.mapBusy() ? 0 : ok + 1; if (ok >= 5 || performance.now() - t0 > max){ clearInterval(iv); res(); } }, 200); }), max);
// the camera on a longitude and latitude at a hex size, the hour noon (day) or midnight (night) there, the game at speed sp
const go = (p, ll, hex, night, sp) => p.evaluate(([lon, lat, hex, night, sp]) => { const im = window.__im, v = im.view, HS0 = im.hexPx()/v.s;
  const row = (YMAX - miller(lat))/(YMAX - YMIN)*(H - 1), wx = OX + HS*SQ3*((((lon - WORLD.lon0) % 360) + 360) % 360/360*W - 0.5), wy = OY + HS*1.5*row;
  const S = im.S, s = hex/HS0; v.s = s; v.x = innerWidth/2 - wx*s; v.y = innerHeight/2 - wy*s; S.speed = sp;
  if (S.storms) S.storms.length = 0;   // (no rain cloud drifting over the sea being measured: the game's weather differs from run to run)
  // (the hour of the sun's highest or lowest there: of the 24 hours of the next day, the one where the sun stands highest, or lowest, over the view's centre)
  const p0 = im.provAt(innerWidth/2, innerHeight/2), d0 = Math.floor(S.hour/24 + 1)*24; let best = d0, bv = night ? 9 : -9;
  for (let h = 0; h < 24; h++){ S.hour = d0 + h; const e = im.sunSinEl(p0); if (night ? e < bv : e > bv){ bv = e; best = d0 + h; } } S.hour = best; im.redraw(); return im.hexPx(); }, [...ll, hex, night, sp]);
// the sea mask (screen grid every 3 css px, where the cells at the point and 10 css px round it are all sea, and the HUD does not cover it) and
// reads of the map canvas there: luma of each sample, and the mean colour
const SAMPLER = `window.__mkS = () => { const im = window.__im, v = im.view, cv = document.getElementById('map'), R = cv.getBoundingClientRect(), k = cv.width/R.width, ky = cv.height/R.height, pts = [];
  const sea = (x, y) => { const wx = (x - R.left - v.x)/v.s, wy = (y - R.top - v.y)/v.s, c = G.prov[worldToCell(wx, wy)]; return c >= 0 && G.P[c].sea; };
  const top = (x, y) => { const e = document.elementFromPoint(x, y); return !e || e === cv || e.id === 'ov' || e.tagName === 'CANVAS'; };
  for (let y = Math.max(60, R.top + 12); y < Math.min(innerHeight - 60, R.bottom - 12); y += 3) for (let x = Math.max(6, R.left + 6); x < Math.min(innerWidth, R.right) - 12; x += 3){ if (!sea(x, y) || !sea(x - 10, y) || !sea(x + 10, y) || !sea(x, y - 10) || !sea(x, y + 10) || !top(x, y)) continue; pts.push(Math.round((x - R.left)*k), Math.round((y - R.top)*ky)); }
  const g = cv.getContext('2d');
  const dx = Math.round(3*k)*4, lu = (d, o) => 0.299*d[o] + 0.587*d[o + 1] + 0.114*d[o + 2];
  const read = () => { const d = g.getImageData(0, 0, cv.width, cv.height).data, L = new Float32Array(pts.length/2), m = [0, 0, 0]; let tx = 0; for (let i = 0; i < pts.length; i += 2){ const o = (pts[i + 1]*cv.width + pts[i])*4; L[i/2] = lu(d, o); tx += Math.abs(L[i/2] - lu(d, o + dx)); m[0] += d[o]; m[1] += d[o + 1]; m[2] += d[o + 2]; } const n = pts.length/2 || 1; return {L, m:m.map(x => x/n), tex:tx/n}; };
  return {n:pts.length/2, read}; }; window.__seaS = __mkS()`;
const stats = (A, B) => { let s = 0, s2 = 0, dd = 0; const n = A.L.length || 1; for (let i = 0; i < A.L.length; i++){ s += A.L[i]; s2 += A.L[i]*A.L[i]; if (B) dd += Math.abs(A.L[i] - B.L[i]); }
  const mean = s/n; return { mean: +mean.toFixed(2), spread: +Math.sqrt(Math.max(0, s2/n - mean*mean)).toFixed(2), tex: +(A.tex || 0).toFixed(2), rgb: A.m.map(x => +x.toFixed(1)), diff: B ? +(dd/n).toFixed(2) : undefined }; };
let page_ = '', dev_ = '';
async function views(p){ const out = {};
  for (const [vn, ll] of Object.entries(VIEWS)) for (const hex of HEX) for (const night of [false, true]){ const k = vn + hex + (night ? 'n' : 'd');
    await go(p, ll, hex, night, 1); await p.waitForTimeout(800); await settle(p); await p.waitForTimeout(400);
    const r = await p.evaluate(SAMPLER + `; new Promise(res => { const a = __seaS.read(); setTimeout(() => { const b = __seaS.read(); setTimeout(() => { const c = __seaS.read(); res({n:__seaS.n, a, b, c}); }, 700); }, 700); })`);
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, page_ + '-' + dev_ + '-' + k + '.jpg'), type: 'jpeg', quality: 88 });
    if (r.n < 200){ out[k] = { n: r.n }; continue; }
    const cv_ = x => ({ L: Float32Array.from(Object.values(x.L)), m: x.m, tex: x.tex }), A = cv_(r.a), B = cv_(r.b), C = cv_(r.c);
    const s = stats(A, B), s2 = stats(B, C); out[k] = { n: r.n, mean: s.mean, spread: s.spread, tex: s.tex, rgb: s.rgb, motion: +((s.diff + s2.diff)/2).toFixed(2) }; }
  return out; }
// (H) shelf water by day, running: mean brightness and fine texture, 12 reads 0.5 s apart
async function shelf(p){ const out = {};
  for (const [k, [lon, lat, hex]] of Object.entries(SHELF)){ await go(p, [lon, lat], hex, false, 1); await p.waitForTimeout(800); await settle(p); await p.waitForTimeout(1200);
    const r = await p.evaluate(SAMPLER + `; new Promise(async res => { const S = []; for (let i = 0; i < 12; i++){ const a = __seaS.read(); let s = 0; for (const x of a.L) s += x; S.push([a.tex, s/(a.L.length || 1)]); await new Promise(r => setTimeout(r, 500)); } res({n:__seaS.n, S}); })`);
    if (r.n < 200){ out[k] = { n: r.n }; continue; } const av = j => +(r.S.reduce((a, x) => a + x[j], 0)/r.S.length).toFixed(3);
    out[k] = { n: r.n, tex: av(0), texMax: +Math.max(...r.S.map(x => x[0])).toFixed(3), mean: +av(1).toFixed(2) }; }
  return out; }
async function rest(p){ await p.evaluate(() => { window.__im.S.speed = 0; }); await p.mouse.move(0, 0).catch(() => {});
  await p.evaluate(() => new Promise(r => { const im = window.__im; const f = () => performance.now() - im.rd.inp > im.ambIdle() + 500 ? r() : setTimeout(f, 200); f(); })); await settle(p);
  const d0 = await p.evaluate(() => window.__im.rd.n + (window.__im.rd.ns || 0)); await p.waitForTimeout(4000); return (await p.evaluate(() => window.__im.rd.n + (window.__im.rd.ns || 0))) - d0; }
async function frames(p){ await go(p, VIEWS.coast, 60, false, 1); await p.waitForTimeout(800); await settle(p); await p.waitForTimeout(500);
  const d0 = await p.evaluate(() => window.__im.rd.n + (window.__im.rd.ns || 0)), t0 = Date.now(); await p.waitForTimeout(5000); return +(((await p.evaluate(() => window.__im.rd.n + (window.__im.rd.ns || 0))) - d0)/((Date.now() - t0)/1000)).toFixed(1); }
// the waves' frame request (drawSeaSurface: seaIn() right after the SEAFX.wet test), as .test/battery.js finds it: i + its line in the page
const waveKey = pg => { try { const ls = fs.readFileSync(path.join(__dirname, pg), 'utf8').split('\n'), i = ls.findIndex(l => /SEAFX\.wet( && !SV)?\) (anim(Amb|In)|seaIn)\(/.test(l)); return i >= 0 ? 'i' + (i + 1) : null; } catch (e) { return null; } };
const tallyOn = p => p.evaluate(() => { window.__im.rd.dbg = {}; }), tallyOff = p => p.evaluate(() => { const RD = window.__im.rd, d = RD.dbg || {}; RD.dbg = null; return d; });
// (Q) the open sea at hex 26 by day, running at 1x, no input: draws a second over 6 s, the tally of what asked, and the sea's change between reads 1 s apart
async function quiet(p, pg){ await go(p, VIEWS.sea, 26, false, 1); await p.waitForTimeout(800); await settle(p); await p.waitForTimeout(1200); await p.mouse.move(0, 0).catch(() => {});
  await tallyOn(p); const [d0, s0] = await p.evaluate(() => [window.__im.rd.n, window.__im.rd.ns || 0]), t0 = Date.now();
  const r = await p.evaluate(SAMPLER + `; new Promise(res => { const a = __seaS.read(); setTimeout(() => { const b = __seaS.read(); setTimeout(() => { const c = __seaS.read(); res({a, b, c}); }, 1000); }, 1000); })`);
  await p.waitForTimeout(Math.max(0, 6000 - (Date.now() - t0))); const [d1, s1] = await p.evaluate(() => [window.__im.rd.n, window.__im.rd.ns || 0]), n = d1 - d0, ns = s1 - s0, dt = (Date.now() - t0)/1000, why = await tallyOff(p), wk = waveKey(pg);
  const cv_ = x => ({ L: Object.values(x.L), m: x.m, tex: x.tex }), A = cv_(r.a), B = cv_(r.b), C = cv_(r.c);
  return { drawsPerS: +(n/dt).toFixed(2), waveStepsPerS: +(ns/dt).toFixed(2), motion1s: +((stats(A, B).diff + stats(B, C).diff)/2).toFixed(2), waves: !!(wk && why[wk]), others: Object.keys(why).filter(k => k !== wk && (k[0] === 'a' || k[0] === 'f')).join(' ') || 'none' }; }   // (others: anything else moving on screen, a + f keys as .test/battery.js tells them; the game's ticks and the lights' timed steps are not motion)
// (Z) paused at once (input recent): the waves' frame request in the tally over 3 s, and the sea's change between reads 1.5 s apart
async function paused(p, pg){ await go(p, VIEWS.sea, 26, false, 1); await p.waitForTimeout(800); await settle(p); await p.waitForTimeout(800);
  await p.evaluate(() => { window.__im.S.speed = 0; }); await p.waitForTimeout(600); await tallyOn(p);
  const r = await p.evaluate(SAMPLER + `; new Promise(res => { const a = __seaS.read(); setTimeout(() => res({a, b:__seaS.read()}), 1500); })`); await p.waitForTimeout(1500);
  const why = await tallyOff(p), wk = waveKey(pg), cv_ = x => ({ L: Object.values(x.L), m: x.m, tex: x.tex });
  return { wavesAsked: wk && why[wk] ? why[wk] : 0, change: stats(cv_(r.a), cv_(r.b)).diff }; }
// a pan of 3 css px a frame for 1.2 s over the coast at hex size 60 (running), sampled on the sea at the pan's end and just after it settles
async function pan(p){ await go(p, VIEWS.coast, 60, false, 1); await p.waitForTimeout(800); await settle(p); await p.waitForTimeout(500);
  return p.evaluate(SAMPLER + `; new Promise(res => { const v = window.__im.view, st = __seaS.read(); let n = 0, mid = null;
    // (the samples are screen points and the coast moves under them: the mask is made again for the pan's middle and for its end, where the
    // last frame drawn while the view moved and the frames after it share one view)
    const f = () => { if (n < 72){ v.x += 3; window.__im.redraw(); n++; if (n === 40) mid = __mkS().read(); requestAnimationFrame(f); return; }
      requestAnimationFrame(() => { const E = __mkS(), last = E.read(); setTimeout(() => { const after = E.read(); setTimeout(() => res({st, mid, last, after, after2:E.read()}), 120); }, 120); }); };
    requestAnimationFrame(f); })`); }
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), res = {};
  for (const dev of DEVS){ res[dev] = {};
    for (const saver of SAVERS){ const key = saver ? 'saverOn' : 'saverOff', R = res[dev][key] = {};
      for (const pg of BASE ? [PAGE, BASE] : [PAGE]){ const P = await open(b, dev, saver, pg), r = R[pg] = {}; page_ = pg.replace('.html', '') + (saver ? '-sv' : ''); dev_ = dev;
        if (PARTS.includes('views')) r.views = await views(P.p); if (PARTS.includes('frames')) r.frames = await frames(P.p);
        if (pg === PAGE && PARTS.includes('pan')){ const q = await pan(P.p), cv_ = x => ({ L: Object.values(x.L), m: x.m, tex: x.tex }), st = cv_(q.st), mid = cv_(q.mid), last = cv_(q.last), af = cv_(q.after), af2 = cv_(q.after2);
          r.pan = { still: stats(st).tex, mid: stats(mid).tex, last: stats(last).tex, after: stats(af).tex, endJump: stats(af, last).diff, settled: stats(af2, af).diff }; }
        if (PARTS.includes('shelf')) r.shelf = await shelf(P.p);
        if (PARTS.includes('quiet')) r.quiet = await quiet(P.p, pg); if (pg === PAGE && PARTS.includes('paused')) r.paused = await paused(P.p, pg);
        if (PARTS.includes('rest')) r.rest = await rest(P.p); await P.ctx.close(); }
      const r = R[PAGE], held = saver && dev === 'phone';   // (the phone emulation is a touch screen: the game's phone test)
      for (const [k, v] of Object.entries(r.views || {})){ if (v.motion == null) continue; const hex = +k.replace(/\D/g, '');
        if (!(v.mean >= 0)) fail('M no reading of the sea', [dev, key, k]);
        if (held){ if (v.motion > 0.1 + (BASE && (R[BASE].views || {})[k] ? (R[BASE].views || {})[k].motion || 0 : 0)) fail('M the waves move on a phone with the saver on', [dev, key, k, v.motion]); }
        else if (v.motion < (hex < 26 ? 0.75 : 1)*(saver ? (k.endsWith('n') ? 0.12 : 0.6) : k.endsWith('n') ? 0.15 : 0.8)) fail('M motion too small', [dev, key, k, v.motion]);
        if (BASE){ const w = (R[BASE].views || {})[k]; if (w && w.mean != null){ v.base = { mean: w.mean, spread: w.spread, tex: w.tex, motion: w.motion };
          if (held){ if (Math.abs(v.mean - w.mean) > 0.3 || Math.abs(v.spread - w.spread) > 0.03*w.spread + 0.05 || Math.abs(v.tex - w.tex) > 0.03*w.tex + 0.05) fail('S a phone with the saver on not as the base', [dev, key, k, v, w]); }
          else if (saver ? !k.endsWith('n') && v.motion < w.motion + 0.4 : v.motion < 1.8*w.motion) fail('M motion not above the base', [dev, key, k, v.motion, w.motion]);
          if (Math.abs(v.mean - w.mean) > 1.5) fail('S still mean moved', [dev, key, k, v.mean, w.mean]);
          if (Math.abs(v.spread - w.spread) > 0.12*w.spread + 0.3) fail('S still spread changed', [dev, key, k, v.spread, w.spread]);
          if (Math.abs(v.tex - w.tex) > 0.15*w.tex + 0.15) fail('S still wave texture changed', [dev, key, k, v.tex, w.tex]); } } }
      if (r.shelf && BASE && R[BASE].shelf) for (const [k, v] of Object.entries(r.shelf)){ const w = R[BASE].shelf[k]; if (!w || v.tex == null || w.tex == null) continue; v.base = { tex: w.tex, mean: w.mean };
        if (v.tex > 1.2*w.tex) fail('H the waves on shelf water stronger than the base', [dev, key, k, v.tex, w.tex]);
        if (Math.abs(v.mean - w.mean) > 0.6) fail('H shelf water brightness moved', [dev, key, k, v.mean, w.mean]); }
      if (r.rest != null && r.rest > 0) fail('R frames while paused and resting', [dev, key, r.rest]);
      if (r.quiet){ if (BASE && R[BASE].quiet) r.quiet.extraDrawsPerS = +(r.quiet.drawsPerS - R[BASE].quiet.drawsPerS).toFixed(2);   // (full draws only)
        if (held){ if (r.quiet.waves || r.quiet.waveStepsPerS > 0) fail('Q the waves asked for frames on a phone with the saver on', [dev, key, r.quiet]);
          if (BASE && R[BASE].quiet && r.quiet.others === 'none' && r.quiet.drawsPerS > R[BASE].quiet.drawsPerS + 1) fail('Q a phone with the saver on draws more than the base on a quiet sea', [dev, key, r.quiet, R[BASE].quiet]); }
        else { if (r.quiet.others === 'none'){ if (r.quiet.drawsPerS + r.quiet.waveStepsPerS > (saver ? 5 : 16)) fail('Q draws a second on a quiet sea over the cap', [dev, key, r.quiet]); }
          if (!r.quiet.waves || r.quiet.motion1s < 0.5) fail('Q the waves do not move on a quiet sea', [dev, key, r.quiet]); }
        if (saver && !held && r.quiet.others === 'none'){ const q = r.quiet, tot = q.drawsPerS + q.waveStepsPerS;
          if (q.waveStepsPerS < 1 || q.drawsPerS > 2.2 || tot < 2 || tot > 4.5) fail('W the waves redraw the whole map on a quiet sea', [dev, key, q]); } }
      if (r.paused && (r.paused.wavesAsked || r.paused.change > 0.05)) fail('Z the waves asked for frames or moved while paused', [dev, key, r.paused]);
      if (r.frames != null && (BASE ? r.frames > R[BASE].frames + (held ? 1 : saver ? 6 : 3) : r.frames > (saver ? 8 : 25))) fail('F draws a second over the wave rate', [dev, key, r.frames, BASE ? R[BASE].frames : '']);
      if (r.pan){
        if (r.pan.endJump > 2*Math.max(0.5, r.pan.settled) + 1) fail('P pop at the end of the pan', [dev, key, r.pan]);
        if (r.pan.mid < 0.65*r.pan.still) fail('P the waves left the sea while it panned', [dev, key, r.pan]); } } }
  if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(res, null, 1));
  console.log(JSON.stringify(res, null, 1).replace(/\n\s+(?=[^\s{\[])/g, ' ').replace(/\n\s+}/g, ' }'));
  console.log('FAILS', fails.length ? fails : 'none'); console.log('ERRORS', errors.length ? errors.slice(0, 5) : 'none');
  await b.close(); process.exit(fails.length || errors.length ? 1 : 0); })();
