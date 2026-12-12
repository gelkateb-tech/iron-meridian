// THE GAME'S EXPLOSIONS IN PLAY (job fx-live-1212, docs/EXPLOSIONS-EXAMPLES-1211.md section 10): short videos (MP4) recorded from the real game, and
// the phone frame times in a busy war, earlier looks (?fxb=0) against the new ones.
//   node .test/fx-live-rec.js <page.html> <out dir> [desktop|phone|both] [--only a,b] [--fxb 0]     videos: <out>/<name>-<dev>.mp4
//   node .test/fx-live-rec.js <page.html> <out dir> phone --speed [--cpu 4] [--secs 8]               frame times (and texture memory), old and new
// Every clip is the real game path: real missiles launched by the rules (launchMissile) from a Polish silo at German Dresden, flying their
// hours and landing (fxMissile); the ICBM, which the rules do not have yet, through the game's warhead event (fxWarhead); real battles between
// Polish and German forces (addArmy, at war), their blasts from the hourly battle step (fxBattle). The game runs at a game speed; the clock is
// virtual (every frame is 1/30 s of game and animation time however slow the machine), so the videos play at true speed. Visual only: the
// rules' dice are untouched (the missile is marked as already fired at, so the air defence cannot shoot the clip's missile down).
'use strict';
const path = require('path'), fs = require('fs'), { spawn } = require('child_process');
let PW; try { PW = require('playwright'); } catch (e) { PW = require('/opt/node22/lib/node_modules/playwright'); }
const { chromium, devices } = PW;
const A = process.argv.slice(2), PAGE = A[0], OUT = A[1], DEVS = (A[2] && !A[2].startsWith('--') ? A[2] : 'both');
if (!PAGE || !OUT) throw new Error('usage: node .test/fx-live-rec.js <page.html> <out dir> [desktop|phone|both] [--only a,b] [--speed]');
const arg = (k, d) => A.includes(k) ? A[A.indexOf(k) + 1] : d;
const ONLY = A.includes('--only') ? arg('--only').split(',') : null, FXB = arg('--fxb', '1'), SPEED = A.includes('--speed'), CPU = +arg('--cpu', 1), SECS = +arg('--secs', 8);
fs.mkdirSync(OUT, { recursive: true });
const FPS = 30, STEP = 1000/FPS;

const VF = () => { const raf0 = window.requestAnimationFrame.bind(window), pn0 = performance.now.bind(performance), dn0 = Date.now.bind(Date);
  const st0 = window.setTimeout.bind(window), ct0 = window.clearTimeout.bind(window), si0 = window.setInterval.bind(window), ci0 = window.clearInterval.bind(window);
  const q = new Map(), tq = new Map(); let id = 0, tid = 1e9, man = false, V = 0, R = 0, V0 = 0, D0 = 0;
  const run = t => { const cbs = [...q.values()]; q.clear(); for (const cb of cbs){ try { cb(t); } catch (e){ st0(() => { throw e; }); } } return cbs.length; };
  window.requestAnimationFrame = cb => { q.set(++id, cb); return id; }; window.cancelAnimationFrame = i => { q.delete(i); };
  performance.now = () => man ? V + Math.min(pn0() - R, 25) : pn0();
  Date.now = () => man ? Math.round(D0 + V - V0 + Math.min(pn0() - R, 25)) : dn0();
  window.setTimeout = (fn, ms, ...a) => { if (!man || !(ms >= 30) || typeof fn !== 'function') return st0(fn, ms, ...a); tq.set(++tid, { at: V + ms, fn, a }); return tid; };
  window.setInterval = (fn, ms, ...a) => { if (!man || !(ms >= 100) || typeof fn !== 'function') return si0(fn, ms, ...a); tq.set(++tid, { at: V + ms, fn, a, ev: ms }); return tid; };
  window.clearTimeout = window.clearInterval = i => { if (!tq.delete(i)){ ct0(i); ci0(i); } };
  const timers = () => { for (let k = 0; k < 50; k++){ let b = null, bi = 0; for (const [i, t] of tq) if (t.at <= V && (!b || t.at < b.at)){ b = t; bi = i; } if (!b) break;
      if (b.ev) b.at += b.ev; else tq.delete(bi); try { b.fn(...b.a); } catch (e){ st0(() => { throw e; }); } } };
  const loop = t => { if (man) return; run(pn0()); raf0(loop); }; raf0(loop);
  window.__pn0 = pn0;
  window.__vman = () => { if (man) return; V = V0 = pn0(); R = pn0(); D0 = dn0(); man = true; };
  window.__vstep = ms => { V += ms; R = pn0(); timers(); return run(V); }; };

// the clips: kind (missile: the rules' kind; icbm: the warhead event; battle: the units of each side), the zoom (hex px), the seconds after the
// impact (or the battle's seconds), the game speed while it runs
const CLIPS = [
  { name: 'ballistic-conventional', msl: 'bm', hex: 400, secs: 9 },
  { name: 'ballistic-chemical', msl: 'chem', hex: 260, secs: 17 },
  { name: 'ballistic-nuclear', msl: 'nuc', hex: 180, secs: 17 },
  { name: 'cruise', msl: 'cm', hex: 420, secs: 8 },
  { name: 'icbm', icbm: true, hex: 95, secs: 18 },
  { name: 'battle-tank', units: { tank: 16 }, hex: 440, secs: 14, speed: 3 },
  { name: 'battle-infantry', units: { inf: 18 }, hex: 440, secs: 14, speed: 3 },
  { name: 'battle-artillery', units: { art: 16 }, hex: 440, secs: 14, speed: 3 },
  { name: 'battle-naval', units: { frig: 8, crui: 4 }, sea: true, hex: 400, secs: 14, speed: 3 },
];

async function openPage(b, dev, fxb){
  const ctx = await b.newContext(dev === 'phone' ? (o => { delete o.defaultBrowserType; return o; })({ ...devices['iPhone 13'] }) : { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(sd => { let a = sd >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }, 12345);
  await ctx.addInitScript(VF);
  const p = await ctx.newPage(), errs = [], bad = []; p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => bad.push(r.url())); p.setDefaultTimeout(180000);
  await p.goto('file://' + path.resolve(PAGE) + '?start=nations' + (fxb === '0' ? '&fxb=0' : ''));
  await require('./pick-nation.js')(p, 'Poland'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && window.__im.S.started !== false && !window.__im.camFly, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { const k = document.querySelector('[data-act="tip-skip"]'); if (k) k.click(); window.__im.S.speed = 0; });
  await p.addStyleTag({ content: '#ftip,#toasts,.toast,#toast{display:none !important}' });
  if (fxb !== '0') await p.waitForFunction(() => window.__im.wfx.FXW.xt && window.__im.wfx.FXW.xt.ok, null, { timeout: 30000 }).catch(() => console.log('NOTE: the texture sheet did not load (code-drawn fallback)'));
  await p.evaluate(() => { const im = window.__im, S = im.S, PL = S.nations.findIndex(N => N.name === 'Poland'), DE = S.nations.findIndex(N => N.name === 'Germany');
    setRel(PL, DE, 'war'); window.__PL = PL; window.__DE = DE; const c = im.G.P.find(P => P.cityName === 'Dresden').id; S.storms = [];
    // the hours from now to Dresden's noon (the sun's height read with the hour moved, then put back): each clip waits so its blast lands near noon
    window.__noonIn = () => { const h0 = S.hour; let bk = 0, bv = -9; for (let k = 0; k < 24; k++){ S.hour = h0 + k; const v = im.sunSinEl(c); if (v > bv){ bv = v; bk = k; } } S.hour = h0; return bk; };
    window.__waitNoon = h => { const n = (window.__noonIn() - h + 24) % 24; for (let i = 0; i < n; i++) im.tick(); S.storms = []; S.speed = 0; return n; };
    S.speed = 0; });
  await p.waitForTimeout(800);
  await p.evaluate(() => window.__vman());
  return { ctx, p, errs, bad, dev }; }

// the camera on the scene's province, a clean slate
async function frame(E, C){ return E.p.evaluate(({ C }) => { const im = window.__im, G = im.G, W = im.wfx;
    let c; if (C.sea){ const g = G.P.find(P => /^(Gda[nń]sk|Danzig)$/.test(P.cityName || '')) || G.P.find(P => P.cityName === 'Kiel'); let bd = 1e9; for (const P of G.P) if (P.sea){ const d = Math.hypot(P.x - g.x, P.y - g.y); if (d < bd){ bd = d; c = P.id; } } }
    else c = G.P.find(P => P.cityName === 'Dresden').id;
    const P = G.P[c]; W.W.list.length = 0; W.W.burn.length = 0; W.W.flash = null; W.AFX.crater.length = 0; W.AFX.puff.length = 0; W.AFX.boom.length = 0; W.PART.length = 0; im.S.storms = [];
    if (im.clearSel) im.clearSel();
    const R = document.getElementById('map').getBoundingClientRect(), sd = document.getElementById('side'), sr = sd && sd.getBoundingClientRect(), vw = (sr && sr.width > 0 && sr.left > R.left + 200 && sr.top < R.top + R.height*0.5 ? sr.left : R.right) - R.left;
    const HS0v = im.hexPx()/im.view.s, s = C.hex*(innerWidth < 700 ? (C.units ? 0.4 : 0.55) : 1)/HS0v, v = im.view; v.s = s; v.x = vw*(C.units && innerWidth < 700 ? 0.36 : 0.5) - P.x*s; v.y = R.height*(C.icbm ? 0.66 : 0.62) - P.y*s;
    im.redraw(0); return { c, hex: Math.round(im.hexPx()) }; }, { C }); }
async function settle(E){ for (let i = 0; i < 40; i++){ await E.p.evaluate(m => window.__vstep(m), STEP); if (i > 10 && !(await E.p.evaluate(() => window.__im.mapBusy && window.__im.mapBusy()))) break; await E.p.waitForTimeout(30); } }

// a real launch: a Polish province with a silo and the missile in store, the nearest in range of Dresden; the hours flown until it lands within
// the coming hour; then the game runs at speed 4 (an hour in under 2 s) so the last stretch of flight shows before the blast
const launch = (E, k, c) => E.p.evaluate(({ k, c }) => { const im = window.__im, S = im.S, G = im.G, PL = window.__PL, M = MISSILES[k];
  let from = -1, bd = 1e9; for (const P of G.P) if (S.owner[P.id] === PL && !P.sea){ const d = hexDist(P.cc, G.P[c].cc); if (d <= M.range && d >= 4 && d < bd){ bd = d; from = P.id; } }
  S.bld[from].silo = Math.max(2, S.bld[from].silo || 0); const st = mstock(from); st[k] = 1; if (M.wmd) st.wo = PL; const h = missileCheck(PL, from, c, k).hours; if (h) window.__waitNoon(h); S.bld[from].silo = Math.max(2, S.bld[from].silo || 0); delete (S.nations[PL].wmdT || {})[k]; st[k] = Math.max(1, st[k] || 0); if (M.wmd) st.wo = PL;
  const ok = launchMissile(PL, from, c, k); if (!ok) return { ok: false, why: missileCheck(PL, from, c, k).why };
  const m = S.inflight[S.inflight.length - 1]; m.def = 1; window.__msl = m;
  let n = 0; while (!(m.t + m.dt >= 1 - 1e-9) && n < 40){ m.def = 1; im.tick(); n++; } m.def = 1; acc = 0.02; S.speed = 4; return { ok: true, from: G.P[from].cityName || G.P[from].name, hours: n + 1 }; }, { k, c });

const battle = (E, C, c) => E.p.evaluate(({ C, c }) => { const im = window.__im, S = im.S; window.__waitNoon(2); addArmy(window.__PL, c, { ...C.units }); addArmy(window.__DE, c, { ...C.units });
  if (typeof visCache !== 'undefined') visCache = null; im.tick(); acc = 0.05; S.speed = C.speed; im.redraw(0); }, { C, c });

function ffmpeg(out, w, h){ const vf = `scale=${w}:${h}:flags=lanczos`;
  const f = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => f.on('close', c => c ? rej(new Error('ffmpeg ' + c)) : res()));
  return { put: buf => new Promise(r => { if (!f.stdin.write(buf)) f.stdin.once('drain', r); else r(); }), end: () => { f.stdin.end(); return done; } }; }

async function clip(E, C){ const p = E.p, { c } = await frame(E, C); await settle(E);
  const vp = p.viewportSize(), phone = E.dev === 'phone', W = phone ? 780 : vp.width, H = phone ? Math.round(vp.height*2/2)*2 : vp.height;
  const out = path.join(OUT, `${C.name}-${E.dev}.mp4`), F = ffmpeg(out, W, phone ? 1688 : H), shot = () => p.screenshot({ type: 'jpeg', quality: 90, scale: phone ? 'device' : 'css' });
  let lead = 0, info = 'hex ' + (await frame(E, C)).hex + ' ';
  if (C.msl){ const r = await launch(E, C.msl, c); if (!r.ok) throw new Error(C.name + ': launch refused: ' + r.why); info += `from ${r.from}, ${r.hours} h, lands ${await p.evaluate(() => new Date(0).toISOString() && window.__im.S.hour % 24)}:00 game time`; await frame(E, C); }
  else if (C.icbm){ lead = 1; await p.evaluate(() => window.__waitNoon(0)); await frame(E, C); await settle(E); await p.evaluate(() => { acc = 0.05; window.__im.S.speed = 1; }); }
  else { await battle(E, C, c); info += JSON.stringify(C.units);
    await p.evaluate(() => { const im = window.__im, v = im.view, f = im.air.foeHits(), W = innerWidth; if (!f.length || W >= 700) return;   // (a phone: the camera moved so the enemy's counter shows too)
      const fx = Math.max(...f.map(q => q[0])), dx = fx - W*0.8; if (dx > 0){ v.x -= dx; im.redraw(0); } }); }
  let i = 0, hit = -1; const N0 = Math.round((C.icbm ? lead : 0)*FPS);
  for (;;){
    if (C.icbm && i === N0){ await p.evaluate(c => { IM.emit('fxWarhead', { kind: 'icbm', p: c, by: window.__PL }); }, c); hit = i; }
    await F.put(await shot());
    await p.evaluate(m => window.__vstep(m), STEP); i++;
    if (C.msl && hit < 0 && await p.evaluate(() => !window.__im.S.inflight.includes(window.__msl))){ hit = i; await p.evaluate(() => { window.__im.S.speed = 1; }); }
    if (C.msl && hit < 0 && i > 8*FPS) throw new Error(C.name + ': the missile did not land');
    if ((C.msl || C.icbm) && hit >= 0 && i - hit >= C.secs*FPS) break;
    if (C.units && i >= C.secs*FPS) break; }
  await F.end(); await p.evaluate(() => { window.__im.S.speed = 0; });
  const kb = Math.round(fs.statSync(out).size/1024);
  console.log(E.dev, C.name, `${(i/FPS).toFixed(1)} s`, `${kb} KB`, info, E.errs.length ? 'PAGE ERRORS ' + JSON.stringify(E.errs.slice(0, 3)) : 'no page errors'); E.errs.length = 0; }

// the phone in a busy war: four battles round Dresden on screen (tanks, infantry, artillery, a mixed one) at game speed 3, a cruise missile
// landing among them; draw plus a 1-pixel read each frame (the whole frame's time), old looks and new; and the texture memory
async function speed(b){ const res = [];
  for (const fxb of A.includes('--rev') ? ['1', '0'] : ['0', '1']){ const E = await openPage(b, 'phone', fxb), p = E.p;
    if (CPU > 1){ const cdp = await E.ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU }); }
    const { c } = await frame(E, { hex: 90 }); await settle(E);
    await launch(E, 'cm', c).then(r => { if (!r.ok) console.log('launch refused', r.why); });
    await p.evaluate(c => { const im = window.__im, S = im.S, G = im.G, P = G.P[c], nb = G.P.filter(Q => Q.id !== c && !Q.sea && S.owner[Q.id] === window.__DE).map(Q => Q.id).sort((a, b) => Math.hypot(G.P[a].x - P.x, G.P[a].y - P.y) - Math.hypot(G.P[b].x - P.x, G.P[b].y - P.y));
      const sets = [{ tank: 14 }, { inf: 16 }, { art: 12 }, { tank: 6, inf: 8, art: 4, mlrs: 3 }], at = [c, ...nb].slice(0, 4);
      at.forEach((q, i) => { addArmy(window.__PL, q, { ...sets[i] }); addArmy(window.__DE, q, { ...sets[i] }); }); if (typeof visCache !== 'undefined') visCache = null; im.tick(); acc = 0.05; S.speed = 3; window.__bat = at.length; }, c);
    await p.evaluate(() => { window.__im.S.speed = 3; });
    const ms = [], N = SECS*FPS; let peak = 0;
    for (let i = 0; i < N; i++){
      await p.evaluate(m => window.__vstep(m), STEP);
      ms.push(await p.evaluate(() => { const cv = [...document.querySelectorAll('canvas')].sort((a, c) => c.width*c.height - a.width*a.height)[0], t0 = window.__pn0(); window.__im.drawMs(); cv.getContext('2d').getImageData(0, 0, 1, 1); return window.__pn0() - t0; }));
      if (i % 15 === 0) peak = Math.max(peak, await p.evaluate(() => { const X = window.__im.wfx.FXW.xt; return X && X.mem ? X.mem() + X.base() : 0; })); }
    const s = ms.slice().sort((a, c) => a - c), q = f => s[Math.min(s.length - 1, Math.floor(f*s.length))];
    const live = await p.evaluate(() => window.__im.wfx.W.list.length);
    res.push({ fxb, what: `busy war: ${await p.evaluate(() => window.__bat)} battles + a cruise missile, speed 3, ${SECS} s`, median: +q(0.5).toFixed(1), p95: +q(0.95).toFixed(1), max: +s[s.length - 1].toFixed(1), mean: +(ms.reduce((a, v) => a + v, 0)/ms.length).toFixed(1), texPeakMB: +(peak/1048576).toFixed(1), liveFx: live });
    console.log(JSON.stringify(res[res.length - 1]), E.errs.length ? 'PAGE ERRORS ' + JSON.stringify(E.errs.slice(0, 3)) : 'no page errors');
    await E.ctx.close(); }
  fs.writeFileSync(path.join(OUT, `speed-phone-cpu${CPU}.json`), JSON.stringify(res, null, 1)); }

// --extra: the three new blast kinds (rockets, helicopter, bombs) on land and at sea through the developer entry (FXW.xbStart, the blast the
// battle step starts), 4 s each, one video each: a look and page-error check of kinds the real-battle clips above do not show
async function extra(b, dev){ const E = await openPage(b, dev, '1'), p = E.p;
  for (const [k, sea] of [['R', 0], ['H', 0], ['B', 0], ['R', 1], ['B', 1]]){ const C = { hex: sea ? 400 : 440, sea: !!sea }; await frame(E, C); await settle(E);
    const vp = p.viewportSize(), phone = dev === 'phone', out = path.join(OUT, `extra-${k}${sea ? '-sea' : ''}-${dev}.mp4`), F = ffmpeg(out, phone ? 780 : vp.width, phone ? 1688 : vp.height);
    for (let i = 0; i < 4*FPS; i++){
      if (i % 36 === 0) await p.evaluate(({ k, sea }) => { const im = window.__im, G = im.G; let c; if (sea){ const g = G.P.find(P => /^(Gda[nń]sk|Danzig)$/.test(P.cityName || '')); let bd = 1e9; for (const P of G.P) if (P.sea){ const d = Math.hypot(P.x - g.x, P.y - g.y); if (d < bd){ bd = d; c = P.id; } } } else c = G.P.find(P => P.cityName === 'Dresden').id;
        const P = G.P[c]; im.wfx.FXW.xbStart('ex' + k, P.x + (Math.random() - 0.5)*4, P.y + (Math.random() - 0.5)*2, { force: true, sea: !!sea, dir: Math.random()*6.28 }); }, { k, sea });
      await F.put(await p.screenshot({ type: 'jpeg', quality: 90, scale: phone ? 'device' : 'css' })); await p.evaluate(m => window.__vstep(m), STEP); }
    await F.end(); console.log(dev, 'extra', k, sea ? 'sea' : 'land', E.errs.length ? 'PAGE ERRORS ' + JSON.stringify(E.errs.slice(0, 3)) : 'no page errors'); E.errs.length = 0; }
  await E.ctx.close(); }

(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  try { if (SPEED){ await speed(b); return; } if (A.includes('--extra')){ for (const dev of DEVS === 'both' ? ['desktop', 'phone'] : [DEVS]) await extra(b, dev); return; }
    for (const dev of DEVS === 'both' ? ['desktop', 'phone'] : [DEVS]){
      for (const C of CLIPS) if (!ONLY || ONLY.includes(C.name)){ const E = await openPage(b, dev, FXB); try { await clip(E, C); } finally { if (E.bad.length) console.log('failed requests', E.bad.slice(0, 5)); await E.ctx.close(); } } } }
  finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
