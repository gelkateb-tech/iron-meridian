// GUN RECOIL (job recoil-1212, docs/SMALL-MOVEMENTS-1212.md): short videos (MP4) from the real game, today's look against the new one, and
// the phone frame times in a battle with artillery on screen, recoil on and ?recoil=0.
//   node .test/recoil-rec.js <page.html> <out dir> [desktop|phone|both] [--only a,b]      videos: <out>/<clip>-<dev>-{today,new,compare}.mp4
//   node .test/recoil-rec.js <page.html> <out dir> phone --speed [--cpu 4] [--secs 8] [--rev]   frame times, recoil on and off
// Each clip runs twice with the same seed and the same virtual clock (every frame 1/30 s of game and animation time, however slow the
// machine: the videos play at true speed): once with the earlier look (?recoil=0, or without the ?mv prototype) and once with the new one; the
// compare video puts the two side by side (the middle of each, labelled). Real battles and real ranged fire (addArmy, at war; the rules' own
// hourly and 15-minute steps); visual only. Built on .test/fx-live-rec.js.
'use strict';
const path = require('path'), fs = require('fs'), { spawn, execFileSync } = require('child_process');
let PW; try { PW = require('playwright'); } catch (e) { PW = require('/opt/node22/lib/node_modules/playwright'); }
const { chromium, devices } = PW;
const A = process.argv.slice(2), PAGE = A[0], OUT = A[1], DEVS = (A[2] && !A[2].startsWith('--') ? A[2] : 'both');
if (!PAGE || !OUT) throw new Error('usage: node .test/recoil-rec.js <page.html> <out dir> [desktop|phone|both] [--only a,b] [--speed]');
const arg = (k, d) => A.includes(k) ? A[A.indexOf(k) + 1] : d;
const ONLY = A.includes('--only') ? arg('--only').split(',') : null, SPEED = A.includes('--speed'), CPU = +arg('--cpu', 1), SECS = +arg('--secs', 8);
fs.mkdirSync(OUT, { recursive: true });
const FPS = 30, STEP = 1000/FPS, FONT = '/usr/share/fonts/opentype/inter/InterDisplay-SemiBold.otf';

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

// the clips: pl / de the units of each side (a battle in Dresden), or ranged (the Polish guns in the Polish province nearest Dresden, a German
// force in Dresden: ranged fire, no battle); hex the zoom (css px a hex, desktop; the phone about half); flag the earlier look and the new one
const CLIPS = [
  { name: 'art-close', pl: { art: 12 }, de: { inf: 3 }, hex: 480, secs: 9, speed: 3, q: ['recoil=0', ''] },
  { name: 'art-ranged-close', ranged: true, pl: { art: 12 }, de: { tank: 10 }, hex: 480, secs: 8, speed: 2, q: ['recoil=0', ''] },
  { name: 'art-play', pl: { art: 12 }, de: { art: 12 }, hex: 180, secs: 10, speed: 3, q: ['recoil=0', ''] },
  { name: 'tank-close', pl: { tank: 12 }, de: { inf: 3 }, hex: 480, secs: 8, speed: 3, q: ['', 'mv=tank'] },
  { name: 'mlrs-close', pl: { mlrs: 10 }, de: { inf: 3 }, hex: 480, secs: 8, speed: 3, q: ['', 'mv=rock'] },
  { name: 'sam-close', pl: { sam: 10 }, de: { inf: 3 }, hex: 480, secs: 8, speed: 3, q: ['', 'mv=rock'] },
];

async function openPage(b, dev, qs){
  const ctx = await b.newContext(dev === 'phone' ? (o => { delete o.defaultBrowserType; return o; })({ ...devices['iPhone 13'] }) : { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(sd => { let a = sd >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }, 12345);
  await ctx.addInitScript(VF);
  const p = await ctx.newPage(), errs = [], bad = []; p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => bad.push(r.url())); p.setDefaultTimeout(180000);
  await p.goto('file://' + path.resolve(PAGE) + '?start=nations' + (qs ? '&' + qs : ''));
  await require('./pick-nation.js')(p, 'Poland'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && window.__im.S.started !== false && !window.__im.camFly, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { const k = document.querySelector('[data-act="tip-skip"]'); if (k) k.click(); window.__im.S.speed = 0; });
  await p.addStyleTag({ content: '#ftip,#toasts,.toast,#toast{display:none !important}' });
  await p.waitForFunction(() => window.__im.wfx.FXW.xt && window.__im.wfx.FXW.xt.ok, null, { timeout: 30000 }).catch(() => console.log('NOTE: the texture sheet did not load'));
  await p.evaluate(() => { const im = window.__im, S = im.S, PL = S.nations.findIndex(N => N.name === 'Poland'), DE = S.nations.findIndex(N => N.name === 'Germany');
    setRel(PL, DE, 'war'); window.__PL = PL; window.__DE = DE; const c = im.G.P.find(P => P.cityName === 'Dresden').id; S.storms = [];
    window.__noonIn = () => { const h0 = S.hour; let bk = 0, bv = -9; for (let k = 0; k < 24; k++){ S.hour = h0 + k; const v = im.sunSinEl(c); if (v > bv){ bv = v; bk = k; } } S.hour = h0; return bk; };
    window.__waitNoon = h => { const n = (window.__noonIn() - h + 24) % 24; for (let i = 0; i < n; i++) im.tick(); S.storms = []; S.speed = 0; return n; };
    S.speed = 0; window.__fig.TMDBG.on = true; });
  await p.waitForTimeout(800);
  await p.evaluate(() => window.__vman());
  return { ctx, p, errs, bad, dev }; }

async function step(E, n = 1){ for (let i = 0; i < n; i++) await E.p.evaluate(m => window.__vstep(m), STEP); }

// the scene: the forces placed, the game running, the camera on the Polish figure (desktop: the middle; phone: a little left of it, so the
// enemy shows too)
async function scene(E, C){
  const r = await E.p.evaluate(({ C }) => { const im = window.__im, S = im.S, G = im.G, W = im.wfx, PL = window.__PL, DE = window.__DE, c = G.P.find(P => P.cityName === 'Dresden').id;
    W.W.list.length = 0; W.W.burn.length = 0; W.W.flash = null; W.AFX.crater.length = 0; W.AFX.puff.length = 0; W.AFX.boom.length = 0; W.PART.length = 0; S.storms = []; if (im.clearSel) im.clearSel();
    window.__waitNoon(2); let at = c;
    if (C.ranged){ const near = G.P.filter(P => !P.sea && S.owner[P.id] === PL).sort((a, b) => Math.hypot(a.x - G.P[c].x, a.y - G.P[c].y) - Math.hypot(b.x - G.P[c].x, b.y - G.P[c].y)); at = near[0].id;
      const tg = G.P.filter(P => !P.sea && S.owner[P.id] === DE).sort((a, b) => Math.hypot(a.x - G.P[at].x, a.y - G.P[at].y) - Math.hypot(b.x - G.P[at].x, b.y - G.P[at].y))[0].id;   // (the nearest German province: in range)
      const ga = addArmy(PL, at, { ...C.pl }), gb = addArmy(DE, tg, { ...C.de }); window.__rng = 0; IM.on('fxRanged', () => { window.__rng++; });
      // (the rules' guns reach 80 km, less than from here to the nearest German force: the clip sends the rules' own ranged-fire event, which
      // the page draws exactly as a real shot, rules/combat.js rangedStep -> index.html IM.on('fxRanged') -> fx.js cfxFire)
      window.__fire = () => { const a = S.armies.find(x => x.owner === PL && x.at === at && x.u.art), b = S.armies.find(x => x.owner === DE && x.at === tg); if (a && b) IM.emit('fxRanged', a, null, tg, 0, [G.P[tg].x, G.P[tg].y], {types:['art'], b:b.id, kill:false}); }; }
    else { addArmy(PL, c, { ...C.pl }); addArmy(DE, c, { ...C.de }); }
    if (typeof visCache !== 'undefined') visCache = null; im.tick(); acc = 0.05; S.speed = C.speed;
    const P = G.P[at], R = document.getElementById('map').getBoundingClientRect(), v = im.view, HS0v = im.hexPx()/v.s, s = C.hex*(innerWidth < 700 ? 0.5 : 1)/HS0v;
    v.s = s; v.x = R.width*0.5 - P.x*s; v.y = R.height*0.55 - P.y*s; im.redraw(0); return { at, from: P.cityName || P.name }; }, { C });
  if (C.ranged){ await E.p.evaluate(() => window.__fire()); await step(E, 75); }   // (a first shot before the clip: the gun has turned to its target)
  // the camera follows the Polish figure until it stands still (its spot glides in once the forces are placed)
  for (let k = 0; k < 4; k++){ await step(E, 12);
    await E.p.evaluate(({ C }) => { const im = window.__im, v = im.view, R0 = document.getElementById('map').getBoundingClientRect(), t0 = Object.keys(C.pl)[0], L = window.__fig.TMDBG.filter(q => q.owner === window.__PL && !q.air && q.t === t0)
        .sort((a, b) => Math.hypot(a.x - R0.width/2, a.y - R0.height*0.55) - Math.hypot(b.x - R0.width/2, b.y - R0.height*0.55)); if (!L.length) return;   // (the clip's own figure: its type, the nearest to the middle)
      const q = L[0], R = document.getElementById('map').getBoundingClientRect(), ph = innerWidth < 700, tx = R.width*(ph ? 0.4 : 0.5), ty = R.height*(ph ? 0.5 : 0.55);
      v.x += tx - (q.box[0] + q.box[2])/2; v.y += ty - (q.box[1] + q.box[3])/2; im.redraw(0); }, { C }); }
  return r; }

function ffmpeg(out, w, h){ const vf = `scale=${w}:${h}:flags=lanczos`;
  const f = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => f.on('close', c => c ? rej(new Error('ffmpeg ' + c)) : res()));
  return { put: buf => new Promise(r => { if (!f.stdin.write(buf)) f.stdin.once('drain', r); else r(); }), end: () => { f.stdin.end(); return done; } }; }

async function clip(b, dev, C, which){ const qs = C.q[which], E = await openPage(b, dev, qs), p = E.p;
  try { const r = await scene(E, C); const phone = dev === 'phone', W = phone ? 780 : 1600, H = phone ? 1688 : 900;
    const out = path.join(OUT, `${C.name}-${dev}-${which ? 'new' : 'today'}.mp4`), F = ffmpeg(out, W, H);
    for (let i = 0; i < C.secs*FPS; i++){ if (C.ranged && i % 75 === 20) await p.evaluate(() => window.__fire()); await F.put(await p.screenshot({ type: 'jpeg', quality: 92, scale: phone ? 'device' : 'css' })); await step(E); }
    await F.end(); console.log(dev, C.name, which ? 'new' : 'today', qs || '(default)', r.from, `${Math.round(fs.statSync(out).size/1024)} KB`, E.errs.length ? 'PAGE ERRORS ' + JSON.stringify(E.errs.slice(0, 3)) : 'no page errors');
    if (E.bad.length) console.log('failed requests', E.bad.slice(0, 5)); return out; }
  finally { await E.ctx.close(); } }

// the two side by side: the middle half of each (desktop 800 x 900 each; phone 780 x 1688 each, scaled to half), labelled
function compare(a, b, out, dev, C){ const ph = dev === 'phone', lab = (t) => `drawtext=fontfile=${FONT}:text='${t}':x=24:y=${ph ? 40 : 24}:fontsize=${ph ? 30 : 26}:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=10`;
  const L = C.q[0] ? C.q[0].replace('=', ' = ') : 'default', R = C.q[1] ? C.q[1].replace('=', ' = ') : 'default';
  const crop = ph ? 'scale=780:1688' : 'crop=800:900:400:0';
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', a, '-i', b, '-filter_complex', `[0:v]${crop},${lab('TODAY  (' + L + ')')}[l];[1:v]${crop},${lab('NEW  (' + R + ')')}[r];[l][r]hstack=inputs=2[v]`, '-map', '[v]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', out]); }

// the phone in a battle with artillery on screen: draw plus a 1-pixel read each frame (the whole frame's time), recoil on and ?recoil=0
async function speed(b){ const res = [], order = A.includes('--rev') ? ['', 'recoil=0'] : ['recoil=0', ''];
  for (const qs of order){ const E = await openPage(b, 'phone', qs), p = E.p;
    if (CPU > 1){ const cdp = await E.ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU }); }
    await scene(E, { pl: { art: 12, tank: 4 }, de: { art: 10, inf: 8 }, hex: 360, speed: 3 });   // (the phone at 180 px a hex: the figures show)
    await p.evaluate(() => { const im = window.__im, S = im.S, G = im.G, c = G.P.find(P => P.cityName === 'Dresden').id, P = G.P[c];
      const nb = G.P.filter(Q => Q.id !== c && !Q.sea && S.owner[Q.id] === window.__DE).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y)).slice(0, 2);
      for (const Q of nb){ addArmy(window.__PL, Q.id, { art: 10 }); addArmy(window.__DE, Q.id, { art: 8, inf: 6 }); } if (typeof visCache !== 'undefined') visCache = null; im.tick(); acc = 0.05; S.speed = 3; });
    await step(E, 30);
    const ms = [], N = SECS*FPS;
    for (let i = 0; i < N; i++){ await step(E);
      ms.push(await p.evaluate(() => { const cv = [...document.querySelectorAll('canvas')].sort((a, c) => c.width*c.height - a.width*a.height)[0], t0 = window.__pn0(); window.__im.drawMs(); cv.getContext('2d').getImageData(0, 0, 1, 1); return window.__pn0() - t0; })); }
    const s = ms.slice().sort((a, c) => a - c), q = f => s[Math.min(s.length - 1, Math.floor(f*s.length))];
    const figs = await p.evaluate(() => window.__fig.TMDBG.filter(q => q.t === 'art').length);
    res.push({ look: qs || 'recoil on', median: +q(0.5).toFixed(1), p95: +q(0.95).toFixed(1), max: +s[s.length - 1].toFixed(1), mean: +(ms.reduce((a, v) => a + v, 0)/ms.length).toFixed(1), artFigures: figs });
    console.log(JSON.stringify(res[res.length - 1]), E.errs.length ? 'PAGE ERRORS ' + JSON.stringify(E.errs.slice(0, 3)) : 'no page errors');
    await E.ctx.close(); }
  fs.writeFileSync(path.join(OUT, `speed-phone-cpu${CPU}${A.includes('--rev') ? '-rev' : ''}.json`), JSON.stringify(res, null, 1)); }

(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  try { if (SPEED){ await speed(b); return; }
    if (A.includes('--probe')){ const C = CLIPS.find(c => c.name === (ONLY || ['art-close'])[0]), E = await openPage(b, 'desktop', arg('--q', '')); await scene(E, C); await step(E, +arg('--n', 60));
      console.log(JSON.stringify(await E.p.evaluate(() => ({ dbg: (() => { const S = window.__im.S, a = S.armies.find(x => x.owner === window.__PL && x.u.art); if (!a) return null; const [x, y] = armyXY(a); return { rg: rangeOf(a), fm: a.fm, fire: a.fire, at: a.at, foes: S.armies.filter(b => b.owner === window.__DE).map(b => { const [bx, by] = armyXY(b); return [b.at, +kmBetween(x, y, bx, by).toFixed(0), armyVisible(b, visibleSet(a.owner))]; }).slice(0, 5) }; })(), rng: window.__rng, bat: window.__im.S.battles, figs: window.__fig.TMDBG.map(q => ({ t: q.t, owner: q.owner, ang: q.ang, art: q.art, lvl: q.lvl, moving: q.moving, fr: q.fr })) }))));
      if (C.ranged){ await E.p.evaluate(() => window.__fire()); for (let i = 0; i < 45; i++){ await step(E); const g = await E.p.evaluate(() => { const G = [...window.__fig.GUNS.values()][0], W = window.__im.wfx; return G && { t0: Math.round(G.t0), seen: Math.round(G.seen), now: Math.round(performance.now()), fx: G.fx, mw: G.mw && G.mw.map(v => +v.toFixed(1)) }; }); console.log(i, JSON.stringify(g)); } }
      console.log(E.errs.length ? 'PAGE ERRORS ' + JSON.stringify(E.errs.slice(0, 3)) : 'no page errors'); await E.p.screenshot({ path: path.join(OUT, 'probe.png') }); await E.ctx.close(); return; }
    for (const dev of DEVS === 'both' ? ['desktop', 'phone'] : [DEVS])
      for (const C of CLIPS) if (!ONLY || ONLY.includes(C.name)){ const a = await clip(b, dev, C, 0), n = await clip(b, dev, C, 1);
        compare(a, n, path.join(OUT, `${C.name}-${dev}-compare.mp4`), dev, C); } }
  finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
