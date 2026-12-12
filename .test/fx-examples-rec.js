// EXPLOSION EXAMPLES, round 2 (docs/EXPLOSIONS-EXAMPLES-1211.md): stills of each example over time in a real nations game, frame by frame on
// a virtual clock (every step is one page frame of 1/30 s, however slow the machine), and the phone frame times before and after.
//   node .test/fx-examples-rec.js <page.html> <out dir> [desktop|phone|both] [--only a,b] [--fxb 0|1]     stills (<out>/st/...)
//   node .test/fx-examples-rec.js <page.html> <out dir> phone --speed [--only nuclear|battle] [--fxb 0|1] [--notex]   frame times
//   node .test/fx-examples-rec.js <page.html> <out dir> phone --mem [--cpu 4]   the texture memory (bytes of the sheet and the tinted copies) through a nuclear strike, a battle and 60 s idle,
//   and --again: the frame times of a second nuclear strike after 40 s idle (the tinted copies dropped and re-made); --cpu N slows the CPU N times
//   (--notex: the examples' parts with the code-drawn sprites, to split the textures' cost from the parts')
// The stills are put together into one sheet per example by tools/fx-sheets.py. Visual only: nothing here touches the rules' dice; the
// strikes and blasts are started through the test hooks (window.__im.wfx), the infantry battle is a real one (its red ember shows).
'use strict';
const path = require('path'), fs = require('fs');
let PW; try { PW = require('playwright'); } catch (e) { PW = require('/opt/node22/lib/node_modules/playwright'); }
const { chromium, devices } = PW;
const A = process.argv.slice(2), PAGE = A[0], OUT = A[1], DEVS = (A[2] && !A[2].startsWith('--') ? A[2] : 'both');
if (!PAGE || !OUT) throw new Error('usage: node .test/fx-examples-rec.js <page.html> <out dir> [desktop|phone|both] [--only a,b] [--fxb 0|1] [--speed]');
const ONLY = A.includes('--only') ? A[A.indexOf('--only') + 1].split(',') : null, FXB0 = A.includes('--fxb') ? A[A.indexOf('--fxb') + 1] : '1', SPEED = A.includes('--speed'), MEM = A.includes('--mem'), AGAIN = A.includes('--again'), CPU = A.includes('--cpu') ? +A[A.indexOf('--cpu') + 1] : 1, NOTEX = A.includes('--notex');
fs.mkdirSync(path.join(OUT, 'st'), { recursive: true });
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
  window.__pn0 = pn0;   // the real clock, for frame times
  window.__vman = () => { if (man) return; V = V0 = pn0(); R = pn0(); D0 = dn0(); man = true; };
  window.__vstep = ms => { V += ms; R = pn0(); timers(); return run(V); }; };

// the scenes: where (a city, or 'sea' for the sea next to Gdansk), zoom (hex px), seconds, the stills' seconds, and what starts when:
// ev: [second, 'strike', kind, x offset, y offset (shares of the visible map)] or [second, 'blast', kind, x, y (world units)] or [second, 'battle']
const T6 = [0.05, 0.15, 0.3, 0.6, 1.2, 2.4];
const SCENES = [
  { name: 'conventional', city: 'Dresden', hex: 200, secs: 6, at: [0.05, 0.2, 0.45, 0.9, 1.8, 3.2, 4.6, 5.9], ev: [[0, 'strike', 'bm']], cap: 'Ballistic missile, conventional warhead' },
  { name: 'conventional-cruise', city: 'Dresden', hex: 200, secs: 5, at: [0.05, 0.2, 0.45, 0.9, 1.8, 3.6], ev: [[0, 'strike', 'cm']], cap: 'Cruise missile, conventional warhead (flying in from the left)' },
  { name: 'chemical', city: 'Dresden', hex: 140, secs: 20, at: [0.05, 0.25, 0.55, 0.9, 1.6, 3.5, 8, 14, 19.5], ev: [[0, 'strike', 'chem']], cap: 'Ballistic missile, chemical warhead' },
  { name: 'chemical-cruise', city: 'Dresden', hex: 140, secs: 12, at: [0.05, 0.25, 0.55, 0.9, 1.6, 3.5, 8, 11.5], ev: [[0, 'strike', 'ccm']], cap: 'Cruise missile, chemical warhead' },
  { name: 'nuclear', city: 'Dresden', hex: 100, secs: 18, at: [0.03, 0.25, 0.7, 1.5, 3, 5, 8, 11, 14, 17.5], ev: [[0, 'strike', 'nuc']], cap: 'Ballistic missile, nuclear warhead' },
  { name: 'tank', city: 'Dresden', hex: 230, secs: 3, at: T6, ev: [[0, 'blast', 'T', -2, 4]], cap: 'Battle: tank cannon (fired from the left)' },
  { name: 'infantry', city: 'Dresden', hex: 230, secs: 4.5, at: [1.3, 1.45, 1.65, 1.9, 2.3, 3.4], ev: [[0, 'battle'], [1.2, 'blast', 'I', -2, 5]], cap: 'Battle: infantry gunfire and dust (fired from the left), in a real battle (its red ember under it)' },
  { name: 'artillery', city: 'Dresden', hex: 230, secs: 3, at: T6, ev: [[0, 'blast', 'A', 0, 0]], cap: 'Battle: artillery shells bursting' },
  { name: 'naval', city: 'sea', hex: 200, secs: 3, at: [0.05, 0.3, 0.5, 0.7, 1.0, 1.8], ev: [[0, 'blast', 'N', 0, 0]], cap: 'Battle: naval gunfire at sea (the ship off to the left), splashes and a hit' },
  { name: 'naval-coast', city: 'Dresden', hex: 200, secs: 3, at: [0.05, 0.3, 0.5, 0.7, 1.0, 1.8], ev: [[0, 'blast', 'N', 0, 0]], cap: 'Battle: naval gunfire at a land target, bursts of earth and a hit' },
];

async function openPage(b, dev, fxb){
  const ctx = await b.newContext(dev === 'phone' ? (o => { delete o.defaultBrowserType; return o; })({ ...devices['iPhone 13'] }) : { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(sd => { let a = sd >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }, 12345);
  await ctx.addInitScript(VF);
  const p = await ctx.newPage(), errs = [], bad = []; p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => bad.push(r.url())); p.setDefaultTimeout(120000);
  await p.goto('file://' + path.resolve(PAGE) + '?start=nations' + (fxb === '1' ? '&fxb=1' : ''));
  await require('./pick-nation.js')(p, 'Poland'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && window.__im.S.started !== false && !window.__im.camFly, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { const k = document.querySelector('[data-act="tip-skip"]'); if (k) k.click(); window.__im.S.speed = 0; });
  await p.addStyleTag({ content: '#ftip,#toasts,.toast,#toast{display:none !important}' });
  await p.evaluate(() => { const im = window.__im, S = im.S, G = im.G, c = G.P.find(P => P.cityName === 'Dresden').id; S.storms = [];
    let n = 0; while (!(im.sunSinEl(c) > 0.35) && n < 30){ im.tick(); n++; } S.storms = []; });
  if (fxb === '1') await p.waitForFunction(() => window.__im.wfx.FXW.xt && window.__im.wfx.FXW.xt.ok, null, { timeout: 30000 }).catch(() => console.log('NOTE: the texture sheet did not load (code-drawn fallback)'));
  await p.waitForTimeout(800);
  await p.evaluate(() => { window.__fxbScene = (e, info) => { const im = window.__im, W = im.wfx, F = W.FXW, xb = F.xbOn && F.xbOn();
    const x = info.x + (e[3] || 0)*info.vw, y = info.y + (e[4] || 0)*info.vh;
    if (e[1] === 'strike'){ if (xb) F.xbStrike(e[2], x, y, { force: true, p: info.c, dir: 0 }); else W.strike({ ccm: 'chem' }[e[2]] || e[2], x, y, { force: true, p: info.c }); }
    else if (e[1] === 'blast'){ const bx = info.x + e[3], by = info.y + e[4], sea = im.G.P[info.c].sea; if (xb) F.xbStart('ex' + e[2], bx, by, { force: true, sea, dir: 0 }); else W.start('ex' + ({ I: 'S', A: 'M', T: 'M', N: 'L' }[e[2]]), bx, by, { force: true, sea }); } }; });
  await p.evaluate(() => window.__vman());
  return { ctx, p, errs, bad, dev }; }

// the camera on the scene's spot and a clean slate (no effects left from the scene before)
async function frame(E, S){ const p = E.p;
  return p.evaluate(({ S }) => { const im = window.__im, G = im.G, St = im.S, W = im.wfx;
    let c; if (S.city === 'sea'){ const g = G.P.find(P => /^(Gda[nń]sk|Danzig)$/.test(P.cityName || '')) || G.P.find(P => P.cityName === 'Kiel'); let bd = 1e9; for (const P of G.P) if (P.sea){ const d = Math.hypot(P.x - g.x, P.y - g.y); if (d < bd){ bd = d; c = P.id; } } }
    else c = G.P.find(P => P.cityName === S.city).id;
    const P = G.P[c]; W.W.list.length = 0; W.W.burn.length = 0; W.W.flash = null; W.AFX.crater.length = 0; W.AFX.heat.clear(); W.AFX.puff.length = 0; W.AFX.boom.length = 0; W.PART.length = 0; St.storms = [];
    if (im.clearSel) im.clearSel();
    const R = document.getElementById('map').getBoundingClientRect(), sd = document.getElementById('side'), sr = sd && sd.getBoundingClientRect(), vw = (sr && sr.width > 0 && sr.left > R.left + 200 && sr.top < R.top + R.height*0.5 ? sr.left : R.right) - R.left;
    const HS0v = im.hexPx()/im.view.s, s = S.hex ? S.hex/HS0v : im.view.s;
    if (S.hex){ const v = im.view; v.s = s; v.x = vw/2 - P.x*s; v.y = R.height*0.62 - P.y*s; }
    im.redraw(0); return { c, x: P.x, y: P.y, vw: vw/s, vh: R.height/s, sx: R.left + vw/2, sy: R.top + R.height*0.62 }; }, { S }); }
async function settle(E){ for (let i = 0; i < 40; i++){ await E.p.evaluate(m => window.__vstep(m), STEP); if (i > 10 && !(await E.p.evaluate(() => window.__im.mapBusy && window.__im.mapBusy()))) break; await E.p.waitForTimeout(30); } }
// a real battle in the province: Poland and Germany at war, an army of each there, one game hour run (its red ember and fight label show)
const battle = (E, info) => E.p.evaluate(info => { const im = window.__im, S = im.S, DE = S.nations.findIndex(N => N.name === 'Germany'), PL = S.nations.findIndex(N => N.name === 'Poland');
  setRel(PL, DE, 'war'); addArmy(PL, info.c, { inf: 8 }); addArmy(DE, info.c, { inf: 8 }); if (typeof visCache !== 'undefined') visCache = null; im.tick(); S.speed = 0; im.redraw(0); }, info);

async function scene(E, S){ const p = E.p, info = await frame(E, S); await settle(E);
  const N = Math.round(S.secs*FPS), want = S.at.map(t => Math.round(t*FPS)), stills = [];
  for (let i = 0; i <= N; i++){
    for (const e of S.ev) if (Math.round(e[0]*FPS) === i){ if (e[1] === 'battle') await battle(E, info); else await p.evaluate(({ e, info }) => window.__fxbScene(e, info), { e, info }); }
    if (want.includes(i)){ const f = path.join(OUT, 'st', `${E.dev}-${S.name}-${String(i).padStart(4, '0')}.jpg`); await p.screenshot({ path: f, type: 'jpeg', quality: 90 }); stills.push(f); }
    if (i >= Math.max(...want)) break;
    await p.evaluate(m => window.__vstep(m), STEP); }
  fs.writeFileSync(path.join(OUT, 'st', `${E.dev}-${S.name}.json`), JSON.stringify({ name: S.name, dev: E.dev, cap: S.cap, at: S.at, sx: info.sx, sy: info.sy, vp: p.viewportSize(), dsf: E.dev === 'phone' ? 3 : 1, stills }));
  console.log(E.dev, S.name, stills.length, 'stills', E.errs.length ? 'PAGE ERRORS ' + JSON.stringify(E.errs.slice(0, 3)) : 'no page errors'); E.errs.length = 0; }

// frame times on the phone: a whole map frame (draw, and a 1-pixel read so it finishes rasterizing) each virtual frame for the first seconds of the nuclear strike, and of a battle with
// blasts (six of the battle kinds a second apart, plus a real battle in the province), before (today's looks) and after (the examples)

// the texture memory: the decoded sheet plus the tinted copies' canvases (bytes), sampled every frame (peak) and at the end of each phase
async function mem(b){ const E = await openPage(b, 'phone', '1'), p = E.p, out = [];
  await p.evaluate(() => { const X = window.__im.wfx.FXW.xt; window.__mb = () => { let n = 0, k = 0; for (const F of X.C.values()){ k++; for (const c of F) n += c.width*c.height*4; } const im = X.im; return [im && im.naturalWidth ? im.naturalWidth*im.naturalHeight*4 : 0, n, k]; };
    window.__mpk = 0; window.__mstep = m => { const r = window.__vstep(m), b = window.__mb(), t = b[0] + b[1]; if (t > window.__mpk) window.__mpk = t; return r; }; });
  const MB = v => +(v/1048576).toFixed(1), snap = async (name, peak) => { const [b0, n, k] = await p.evaluate(() => window.__mb()), pk = await p.evaluate(() => { const v = window.__mpk; window.__mpk = 0; return v; });
    out.push({ phase: name, sheetMB: MB(b0), copiesMB: MB(n), copies: k, totalMB: MB(b0 + n), peakMB: MB(Math.max(pk, b0 + n)) }); console.log(JSON.stringify(out[out.length - 1])); };
  const run = async s => { for (let i = 0; i < s*FPS; i++) await p.evaluate(m => window.__mstep(m), STEP); };
  let info = await frame(E, { city: 'Dresden', hex: 100 }); await settle(E); await run(3); await snap('sheet loaded, idle 3 s');
  await p.evaluate(({ info }) => window.__fxbScene([0, 'strike', 'nuc'], info), { info }); await run(18); await snap('nuclear strike (18 s)');
  info = await frame(E, { city: 'Dresden', hex: 150 }); await settle(E); await battle(E, info);
  for (let j = 0; j < 8; j++){ const k = ['T', 'I', 'A', 'I', 'T', 'A', 'I', 'A'][j]; await p.evaluate(({ k, info, j }) => window.__fxbScene([0, 'blast', k, ((j*37) % 9) - 4, ((j*53) % 5) - 2], info), { k, info, j }); await run(0.5); }
  await run(6); await snap('nuclear + battle (8 s more)');
  await p.evaluate(() => { const W = window.__im.wfx; W.W.list.length = 0; W.W.burn.length = 0; });
  await run(30); await snap('idle 30 s'); await run(30); await snap('idle 60 s');
  if (E.errs.length) console.log('PAGE ERRORS', E.errs.slice(0, 3));
  fs.writeFileSync(path.join(OUT, 'mem-phone.json'), JSON.stringify(out, null, 1)); await E.ctx.close(); }

async function speed(b){ const res = [];
  for (const fxb of NOTEX ? ['1'] : A.includes('--fxb') ? [FXB0] : ['0', '1']){ const E = await openPage(b, 'phone', fxb), p = E.p; if (CPU > 1){ const cdp = await E.ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU }); }
    if (NOTEX) await p.evaluate(() => { const X = window.__im.wfx.FXW.xt; X.ok = false; X.px = 1e6; });   // (--notex: the examples' parts with the code-drawn sprites, to split the cost)
    for (const what of (AGAIN ? ['nuclear', 'again'] : ['nuclear', 'battle']).filter(w => !ONLY || ONLY.includes(w))){ const S = { city: 'Dresden', hex: what !== 'battle' ? 70 : 150 }, info = await frame(E, S); await settle(E);
      if (what === 'battle') await battle(E, info);
      if (what === 'again'){ await p.evaluate(({ info }) => window.__fxbScene([0, 'strike', 'nuc'], info), { info }); for (let i = 0; i < 18*FPS; i++) await p.evaluate(m => window.__vstep(m), STEP);
        await p.evaluate(() => { const W = window.__im.wfx; W.W.list.length = 0; W.W.burn.length = 0; }); for (let i = 0; i < 40*FPS; i++) await p.evaluate(m => window.__vstep(m), STEP); }   // (the first strike, then 40 s with nothing running: the cache lets go of its copies)
      const ms = [], N = 6*FPS;
      for (let i = 0; i < N; i++){
        if ((what === 'nuclear' || what === 'again') && i === 0) await p.evaluate(({ info }) => window.__fxbScene([0, 'strike', 'nuc'], info), { info });
        if (what === 'battle' && i % 15 === 0 && i < 4*FPS){ const k = ['T', 'I', 'A', 'I', 'T', 'A', 'I', 'A'][i/15 | 0]; await p.evaluate(({ k, info, j }) => window.__fxbScene([0, 'blast', k, ((j*37) % 9) - 4, ((j*53) % 5) - 2], info), { k, info, j: i/15 | 0 }); }
        await p.evaluate(m => window.__vstep(m), STEP); ms.push(await p.evaluate(() => { const cv = [...document.querySelectorAll('canvas')].sort((a, c) => c.width*c.height - a.width*a.height)[0], t0 = window.__pn0(); window.__im.drawMs(); cv.getContext('2d').getImageData(0, 0, 1, 1); return window.__pn0() - t0; }));   // (the 1-pixel read makes the frame finish rasterizing, so the time is the whole frame's)
        if (i === 0 && fxb === '1') await p.waitForTimeout(50); }
      const s = ms.slice().sort((a, c) => a - c), q = f => s[Math.min(s.length - 1, Math.floor(f*s.length))];
      const mem = await p.evaluate(() => { const X = window.__im.wfx.FXW.xt; return X && X.mem ? +(X.mem()/1048576).toFixed(1) : 0; });
      res.push({ fxb, what, median: +q(0.5).toFixed(1), p95: +q(0.95).toFixed(1), max: +s[s.length - 1].toFixed(1), first5: ms.slice(0, 5).map(v => +v.toFixed(1)), texMB: mem });
      console.log(JSON.stringify(res[res.length - 1]), E.errs.length ? 'PAGE ERRORS ' + JSON.stringify(E.errs.slice(0, 3)) : ''); }
    await E.ctx.close(); }
  fs.writeFileSync(path.join(OUT, 'speed-phone.json'), JSON.stringify(res, null, 1)); }

(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  try { if (MEM){ await mem(b); return; } if (SPEED){ await speed(b); return; }
    for (const dev of DEVS === 'both' ? ['desktop', 'phone'] : [DEVS]){ const E = await openPage(b, dev, FXB0);
      for (const S of SCENES) if (!ONLY || ONLY.includes(S.name)) await scene(E, S);
      if (E.bad.length) console.log('failed requests', E.bad.slice(0, 5));
      await E.ctx.close(); } }
  finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
