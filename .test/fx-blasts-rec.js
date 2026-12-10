// EXPLOSIONS examples (docs/EXPLOSIONS-PLAN-1210.md): short clips of strike and blast effects in a real nations game, frame by frame on a
// virtual clock (every video frame is one page frame of 1/30 s, however slow the machine), plus a contact sheet of stills per clip.
//   node .test/fx-blasts-rec.js <page.html> <out dir> [desktop|phone|both] [--only a,b] [--fxb 0|1]
// --fxb 1 opens the page with ?fxb=1 (the example looks, test build only); --fxb 0 records today's look. Clips are mp4 (H.264), at most 10 s.
// The frame driver is the one of tools/film/polish-film.js (copied: that tool is a script, not a module). Visual only: nothing here touches
// the rules' dice; the strikes are started through the test hooks (window.__im.wfx), the battle through the rules' own fxBattle event.
'use strict';
const path = require('path'), fs = require('fs'), cp = require('child_process');
let PW; try { PW = require('playwright'); } catch (e) { PW = require('/opt/node22/lib/node_modules/playwright'); }
const { chromium, devices } = PW;
const A = process.argv.slice(2), PAGE = A[0], OUT = A[1], DEVS = (A[2] && !A[2].startsWith('--') ? A[2] : 'both');
if (!PAGE || !OUT) throw new Error('usage: node .test/fx-blasts-rec.js <page.html> <out dir> [desktop|phone|both] [--only a,b] [--fxb 0|1]');
const ONLY = A.includes('--only') ? A[A.indexOf('--only') + 1].split(',') : null, FXB = A.includes('--fxb') ? A[A.indexOf('--fxb') + 1] : '1';
const TAG = A.includes('--tag') ? A[A.indexOf('--tag') + 1] : (FXB === '1' ? 'new' : 'today');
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
  window.__vman = () => { if (man) return; V = V0 = pn0(); R = pn0(); D0 = dn0(); man = true; };
  window.__vstep = ms => { V += ms; R = pn0(); timers(); return run(V); }; };

// the scenes: target city, zoom (hex px), seconds, and what starts at which second (page code run with the scene's spot)
// k: a strike kind for window.__im.wfx.strike (cm bm chem ccm ncm nuc icbm), or a page function for the battle, the city and the globe
// ev: [second, what, kind, x offset (share of the visible map's width), y offset (share of its height)]
const SCENES = [
  { name: 'bm-conventional', city: 'Dresden', hex: 150, secs: 8, ev: [[0.3, 'strike', 'bm']], cap: 'Ballistic missile, conventional warhead' },
  { name: 'bm-chemical', city: 'Dresden', hex: 120, secs: 10, ev: [[0.3, 'strike', 'chem']], cap: 'Ballistic missile, chemical warhead' },
  { name: 'bm-nuclear', city: 'Dresden', hex: 80, secs: 10, ev: [[0.3, 'strike', 'nuc']], cap: 'Ballistic missile, nuclear warhead' },
  { name: 'cm-row', city: 'Dresden', hex: 110, secs: 10, ev: [[0.3, 'strike', 'cm', -0.3, 0.05], [0.5, 'strike', 'ccm', 0, 0.05], [0.7, 'strike', 'ncm', 0.3, 0.05]], cap: 'Cruise missile: conventional, chemical, nuclear (left to right)' },
  { name: 'icbm', city: 'Dresden', hex: 45, secs: 10, ev: [[0.3, 'strike', 'icbm']], cap: 'ICBM (nuclear only; later in the rules)' },
  { name: 'play-zoom-row', city: 'Dresden', hex: 26, secs: 8, ev: [[0.3, 'strike', 'cm', -0.25, 0], [0.5, 'strike', 'chem', 0, 0], [0.7, 'strike', 'nuc', 0.25, 0]], cap: 'At the zoom a game opens at: cruise, chemical ballistic, nuclear ballistic' },
  { name: 'battle', city: 'Dresden', hex: 160, secs: 8, ev: [[0.1, 'army']].concat([[0.3, 'A', -5, 3], [0.7, 'I', 4, 4], [1.0, 'I', 6, 2.5], [1.4, 'A', -2, 5], [1.8, 'T', 5.5, -2], [2.4, 'I', -6, 1], [2.8, 'A', 1, 5.5], [3.3, 'F', -4, -3], [3.9, 'T', -6.5, 3.5], [4.4, 'I', 3, 6], [4.9, 'A', -3.5, 4.5], [5.5, 'I', 7, 4], [6.1, 'A', 2.5, 3]].map(([t, k, x, y]) => [t, 'blast', k, x, y])), cap: 'Battle blasts by unit kind: artillery shells, infantry, armour, an aircraft shot down' },
  { name: 'city-hit', city: 'Dresden', hex: 200, secs: 9, ev: [[0.3, 'strike', 'bm', 0.06, 0.06]], cap: 'A city hit (ballistic, conventional): blocks burning, smoke' },
  { name: 'globe', city: 'Dresden', hex: 26, secs: 10, ev: [[0, 'globe'], [0.9, 'gzoom'], [1.5, 'globe2']], cap: 'Globe view mock-up: conventional, chemical, nuclear impacts' },
];

async function openPage(b, dev){
  const ctx = await b.newContext(dev === 'phone' ? (o => { delete o.defaultBrowserType; return o; })({ ...devices['iPhone 14 Pro'] }) : { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(sd => { let a = sd >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }, 12345);
  await ctx.addInitScript(VF);
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(120000);
  await p.goto('file://' + path.resolve(PAGE) + '?start=nations' + (FXB === '1' ? '&fxb=1' : ''));
  await require('./pick-nation.js')(p, 'Poland'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && window.__im.S.started !== false && !window.__im.camFly, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { const k = document.querySelector('[data-act="tip-skip"]'); if (k) k.click(); window.__im.S.speed = 0; });
  await p.addStyleTag({ content: '#ftip,#toasts,.toast,#toast{display:none !important}' });
  // a clear sky over the scenes (no storm drawn over a blast), by day at Dresden
  await p.evaluate(() => { const im = window.__im, S = im.S, G = im.G, c = G.P.find(P => P.cityName === 'Dresden').id; S.storms = [];
    let n = 0; while (!(im.sunSinEl(c) > 0.35) && n < 30){ im.tick(); n++; } S.storms = []; });
  await p.waitForTimeout(800); await p.evaluate(() => window.__vman());
  return { ctx, p, errs, dev }; }

async function scene(E, S){
  const p = E.p, ev = (f, a) => p.evaluate(f, a), step = () => ev(m => window.__vstep(m), STEP);
  // the camera and a clean slate (no effects left from the scene before)
  const info = await ev(({ S }) => { const im = window.__im, G = im.G, St = im.S, W = im.wfx, c = G.P.find(P => P.cityName === S.city).id, P = G.P[c];
    W.W.list.length = 0; W.W.burn.length = 0; W.W.flash = null; W.AFX.crater.length = 0; W.AFX.heat.clear(); W.AFX.puff.length = 0; W.AFX.boom.length = 0; W.PART.length = 0; St.storms = [];
    if (im.clearSel) im.clearSel();
    const R = document.getElementById('map').getBoundingClientRect(), sd = document.getElementById('side'), sr = sd && sd.getBoundingClientRect(), vw = (sr && sr.width > 0 && sr.left > R.left + 200 && sr.top < R.top + R.height*0.5 ? sr.left : R.right) - R.left;
    const HS0v = im.hexPx()/im.view.s, s = S.hex ? S.hex/HS0v : im.view.s;
    if (S.hex){ const v = im.view; v.s = s; v.x = vw/2 - P.x*s; v.y = R.height*0.6 - P.y*s; }
    im.redraw(0); return { c, x: P.x, y: P.y, vw: vw/s, vh: R.height/s, sx: R.left + vw/2, sy: R.top + R.height*0.6 }; }, { S });
  for (let i = 0; i < 40; i++){ await step(); if (i > 10 && !(await ev(() => window.__im.mapBusy && window.__im.mapBusy()))) break; await p.waitForTimeout(30); }
  const N = Math.round(S.secs*FPS), out = path.join(OUT, `${TAG}-${E.dev}-${S.name}.mp4`), vp = p.viewportSize(), sc = E.dev === 'phone' ? 2 : 1;
  const ow = Math.round(vp.width*sc/2)*2, oh = Math.round(vp.height*sc/2)*2;
  const ff = cp.spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', `scale=${ow}:${oh}:flags=lanczos,format=yuv420p`,
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-movflags', '+faststart', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise(r => ff.on('close', r)), ms = [], stills = [], want = [0.6, 1.2, 2.5, 4.5, 7].filter(t => t < S.secs).map(t => Math.round(t*FPS));
  for (let i = 0; i < N; i++){
    for (const e of S.ev) if (Math.round(e[0]*FPS) === i) await ev(({ e, info }) => window.__fxbScene(e, info), { e, info });
    const buf = await p.screenshot({ type: 'jpeg', quality: 90 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (want.includes(i)){ const f = path.join(OUT, `.st-${E.dev}-${S.name}-${i}.jpg`); fs.writeFileSync(f, buf); stills.push([f, (i/FPS).toFixed(1)]); }
    if (i > 2 && i % 10 === 0){ const t = process.hrtime.bigint(); await ev(() => { window.__im.redraw(0); window.__vstep(0); }); ms.push(Number(process.hrtime.bigint() - t)/1e6); }
    await step(); }
  ff.stdin.end(); if (await done) throw new Error('ffmpeg failed');
  // contact sheet: the stills side by side, each labelled with its second
  const sheet = path.join(OUT, `${TAG}-${E.dev}-${S.name}-sheet.jpg`), tw = E.dev === 'phone' ? 300 : 400, phone = E.dev === 'phone', dsf = phone ? 3 : 1;
  const cwid = phone ? 393 : Math.min(1100, Math.round(info.sx*2 - 20)), chei = phone ? 520 : 680, cx0 = Math.max(0, Math.round(info.sx - cwid/2)), cy0 = Math.max(0, Math.round(info.sy - chei*0.62));
  const crop = S.name === 'globe' ? '' : `crop=${cwid*dsf}:${chei*dsf}:${cx0*dsf}:${Math.min(cy0, vp.height - chei)*dsf},`;
  const inputs = stills.flatMap(s => ['-i', s[0]]), lab = stills.map((s, i) => `[${i}:v]${crop}scale=${tw}:-2,drawtext=text='${s[1]} s':x=8:y=8:fontsize=${E.dev === 'phone' ? 16 : 20}:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=4[v${i}]`).join(';');
  cp.execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', `${lab};${stills.map((s, i) => `[v${i}]`).join('')}hstack=inputs=${stills.length}`, '-q:v', '4', sheet]);
  for (const s of stills) fs.unlinkSync(s[0]);
  ms.sort((a, b) => a - b); console.log(E.dev, S.name, '->', path.basename(out), (fs.statSync(out).size/1e6).toFixed(2) + ' MB', 'frame ms median', (ms[ms.length >> 1] || 0).toFixed(1), 'max', (ms[ms.length - 1] || 0).toFixed(1), E.errs.length ? 'PAGE ERRORS ' + JSON.stringify(E.errs.slice(0, 3)) : '');
  E.errs.length = 0; }

(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  try { for (const dev of DEVS === 'both' ? ['desktop', 'phone'] : [DEVS]){ const E = await openPage(b, dev);
      await E.p.evaluate(() => { window.__fxbScene = (e, info) => { const im = window.__im, W = im.wfx, F = W.FXW, xb = F.xbOn && F.xbOn(), S = im.S, G = im.G;
        const x = info.x + (e[3] || 0)*info.vw, y = info.y + (e[4] || 0)*info.vh;
        if (e[1] === 'strike'){ if (xb) F.xbStrike(e[2], x, y, { force: true, p: info.c, dir: 0.25 }); else W.strike({ ccm: 'chem' }[e[2]] || e[2], x, y, { force: true, p: info.c }); }
        else if (e[1] === 'blast'){ const bx = info.x + e[3], by = info.y + e[4]; if (xb) F.xbStart('ex' + e[2], bx, by, { force: true }); else W.start('ex' + ({ I: 'S', A: 'M', T: 'M', F: 'M' }[e[2]]), bx, by, { force: true }); }
        else if (e[1] === 'army'){ const DE = S.nations.findIndex(N => N.name === 'Germany'); setRel(0, DE, 'war'); addArmy(0, info.c, { inf: 6, tank: 3, art: 2 }); addArmy(DE, info.c, { inf: 5, tank: 2, ifv: 2 }); if (typeof visCache !== 'undefined') visCache = null; im.redraw(0); }
        else if (e[1] === 'globe'){ document.getElementById('zglobe').click(); } else if (e[1] === 'globe2') window.__fxbGlobe(); else if (e[1] === 'gzoom') im.xbgz(0.45); };
        window.__fxbGlobe = () => { const c = { lon: 13.7, lat: 51 }; window.__im.xbg([{ k: 'conv', lon: c.lon - 6, lat: c.lat + 1, at: 0 }, { k: 'chem', lon: c.lon + 1, lat: c.lat - 4, at: 900 }, { k: 'nuc', lon: c.lon + 8, lat: c.lat + 3, at: 1800 }]); }; });
      for (const S of SCENES) if (!ONLY || ONLY.includes(S.name)) await scene(E, S);
      await E.ctx.close(); } }
  finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
