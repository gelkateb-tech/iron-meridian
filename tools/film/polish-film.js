#!/usr/bin/env node
/* Before / after films of the game, frame by frame (smooth 30 fps, however slow the machine is). No game code is changed or needed.

   HOW TO CALL
     node tools/film/polish-film.js <job.json>                  capture every shot in both trees, build the film, stills and check report
     node tools/film/polish-film.js <job.json> --only a,b       capture only the shots named a and b again (the others keep their clips), rebuild
     node tools/film/polish-film.js <job.json> --assemble       no capture: rebuild the film from the clips already in the work folder
     node tools/film/polish-film.js <job.json> --serial         one tree after the other (default: both trees at once, two browsers)
   Needs: node with playwright (NODE_PATH or /opt/node-tools), ffmpeg + ffprobe on the PATH, the Inter or DejaVu fonts.
   Each tree needs its test page first:  (cd <tree> && bash tools/mkpage.sh)   ->  <tree>/.test/page.html

   HOW IT WORKS
   A virtual frame driver is installed before the page's scripts: requestAnimationFrame, performance.now, Date.now, timers of 100 ms or more
   and all CSS / Web animations and transitions are taken off the real clock. Every video frame is exactly one page frame of 1/30 s: step the
   page, screenshot, pipe the picture into ffmpeg. Nothing is sped up, dropped or doubled; the game itself runs at its 1x speed (15 real
   seconds a game hour) unless a shot says otherwise. Workers and short timers keep real time, so map tiles and city bakes finish between
   frames. Before and after use the same seed, camera, clock and actions, so the two pictures line up.
   Day and night use the game's own clock: the game is ticked forward hour by hour until the sun is up (or down) at the camera's place.
   The known 1-3 frame dimming of the map at a game-hour tick is kept out of the shots: each shot first rolls the game to the start of an
   hour (so it has about 14 clean seconds), and any dim that still slips in is found and the frame before it repeated (deflash, reported).

   THE JOB FILE (JSON; paths may be relative to the job file; "//" keys are comments)
   {
     "out":    "film.mp4",                     the film (H.264, 30 fps, yuv420p, faststart, 1920x1080)
     "work":   "film-work",                    optional: folder for clips and segments (default: <out without .mp4>-work). Safe to delete
     "before": "/path/to/tree-before",         a checkout with .test/page.html
     "after":  "/path/to/tree-after",
     "labels": ["Before", "After"],            optional
     "title":  ["Big line", "small line", ..], optional 2-second title card (the only slide)
     "seed": 12345, "crf": 20,                 optional
     "defaults": { ...any shot field... },     optional, applied to every shot
     "shots": [ {
       "name":   "desk-play-day",              unique, used in file names
       "cap":    "What changed, in plain words"   (or [[t0, t1, "text"], ...] for captions that change during the shot)
       "device": "desktop" | "phone",          desktop = 1900x1150 at 2x; phone = Playwright's iPhone 14 Pro (393x660 at 3x, touch)
       "scene":  "game" | "start",             game (default): pick the nation, begin, start. start: the start screen, nothing clicked
       "nation": "France",
       "at":     {"lonlat": [2.35, 48.85]} | {"prov": "name or id"} | {"world": [x, y]} | {"capital": true}   (default: the home view)
       "zoom":   "play" | "closest" | 3.5,     play = the zoom a new game opens at; closest = the closest zoom; a number = the view scale
       "time":   "day" | "night",              optional; the game clock is ticked forward until it is so at the camera's place
       "speed":  1,                            game speed during the shot: 0 paused, 1..4 (default 1)
       "secs":   6,
       "layout": "split" | "seq",              split (default): before and after side by side. seq: before, then after, full width
       "crop":   [x, y, w, h] | "map" | "full" the part of the page that is filmed, CSS px. Defaults: desktop split = 958x984 around the map's
                                               centre (1:1 pixels); desktop seq and phone = the whole screen
       "pre":     [ action, ... ],             actions before the capture starts (each "t" in seconds from the start of the pre-roll)
       "actions": [ action, ... ],             actions during the capture ("t" in seconds from the first frame)
       "stills":  [1.0, 4.5],                  optional: times in the shot to save as before | after JPG sheets (max 1600 px wide)
       "hide":    "#id,.class",                optional CSS selectors to hide
       "fresh":   true,                        optional: a newly loaded page for this shot (default: shots of the same device, scene and
                                               nation share one page and one game, in the order given)
       "sync": true, "deflash": true, "preroll": 0.6     optional (see above)
     } ]
   }
   ACTIONS (real mouse / touch / keyboard input unless noted). A target is [x, y] in CSS px of the page, or {"sel": "css selector"},
   {"lonlat": [lon, lat]}, {"prov": "name or id"}, {"world": [x, y]}, {"capital": true}, {"army": n} (the player's n-th force, 0 first):
     {"t": 1, "tap": target}                         a click (desktop) or a finger tap (phone)
     {"t": 1, "hover": target}                       desktop: move the mouse there
     {"t": 1, "drag": [from, to], "over": 0.8}       a mouse or finger drag over that many seconds (pans the map)
     {"t": 1, "wheel": -600, "at": target, "over": 0.5}   desktop: mouse wheel (negative = zoom in)
     {"t": 1, "pinch": 1.8, "at": target, "over": 0.6}    phone: a two-finger pinch (above 1 = zoom in)
     {"t": 1, "key": "r"}                            a key press
     {"t": 1, "open": "research"}                    taps the bottom bar: research | market | cities | diplo
     {"t": 1, "select": {"army": 0}}                 selects that force (page call, no input)
     {"t": 1, "move": {"army": 0, "to": target}}     orders that force to the province at the target (page call)
     {"t": 1, "cam": target, "zoom": "closest"}      the game's own camera glide
     {"t": 1, "eval": "window.__im.S.speed = 2"}     any page code (escape hatch)

   WHAT COMES OUT
     <out>                      the film: title card, then one section per shot, each with its caption bar
     <out>.timeline.txt         start and end time of every section
     <out base>-sheet.jpg       contact sheet, one frame every 2 s
     <out base>-<shot>-<t>.jpg  the stills asked for
     <work>/report.txt          the smoothness check of every clip: the frame count (must be secs x 30), pictures identical to the one
                                before (fine on a still screen; on a moving map it means a frame was not drawn), dim flicker, deflash
   An example job (the 4-section tool test, before = after) is tools/film/example-job.json.
   Films and frames are never committed (keep "out" outside the repository, or in a folder git ignores). */
'use strict';
const path = require('path'), fs = require('fs'), cp = require('child_process');
let PW; try { PW = require('playwright'); } catch (e) { PW = require('/opt/node-tools/node_modules/playwright'); }
const { chromium, devices } = PW;
const ARGV = process.argv.slice(2), JOBF = ARGV.find(a => !a.startsWith('--'));
if (!JOBF){ console.error('usage: node polish-film.js <job.json> [--only a,b] [--assemble] [--serial]'); process.exit(2); }
const flag = k => ARGV.includes('--' + k), ONLY = ARGV.includes('--only') ? ARGV[ARGV.indexOf('--only') + 1].split(',') : null;
const JD = path.dirname(path.resolve(JOBF)), rel = p => path.resolve(JD, p), J = JSON.parse(fs.readFileSync(JOBF, 'utf8'));
const OUT = rel(J.out), BASE = OUT.replace(/\.mp4$/, ''), WORK = J.work ? rel(J.work) : BASE + '-work';
fs.mkdirSync(WORK, { recursive: true }); fs.mkdirSync(path.join(WORK, 'txt'), { recursive: true });
const TREES = { before: rel(J.before), after: rel(J.after) }, LAB = J.labels || ['Before', 'After'], FPS = 30, STEP = 1000/FPS, CRF = String(J.crf || 20);
const SHOTS = J.shots.map(s => Object.assign({ device: 'desktop', scene: 'game', nation: 'France', zoom: 'play', speed: 1, secs: 6, layout: 'split' }, J.defaults || {}, s));
{ const n = new Set(); for (const s of SHOTS){ if (!s.name || n.has(s.name)) throw new Error('every shot needs its own name: ' + s.name); n.add(s.name); } }
const W = 1920, H = 1080, CAPH = 96, PH = H - CAPH, HALF = 958;
const even = v => Math.max(2, Math.round(v/2)*2);
const LOGF = path.join(WORK, 'capture.log');
const log = (...a) => { const s = a.join(' '); console.log(s); fs.appendFileSync(LOGF, s + '\n'); };
const FONT = (() => { const c = [['/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', '/usr/share/fonts/opentype/inter/Inter-Medium.otf'], ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']];
  return c.find(q => q.every(f => fs.existsSync(f))) || c[1]; })();

/* ------------------------------------------------ the page side: the virtual frame driver ------------------------------------------------ */
const seedJs = sd => { let a = sd >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; };
// Until __vman() a real rAF loop drives the page (natural time: loading, the start flow). After it only __vstep(ms) runs a frame: timers that
// are due, then the rAF callbacks with the virtual time V, then every CSS / Web animation is moved on by ms. performance.now() is V plus the
// real time spent inside the step, capped at 25 ms (the game's own time budgets still end; never past the next frame). Animations that start
// (a tap, a class change) are caught at their first frame (__vadopt) and from then on move only with the steps.
const VF = () => { const raf0 = window.requestAnimationFrame.bind(window), pn0 = performance.now.bind(performance), dn0 = Date.now.bind(Date);
  const st0 = window.setTimeout.bind(window), ct0 = window.clearTimeout.bind(window), si0 = window.setInterval.bind(window), ci0 = window.clearInterval.bind(window);
  const q = new Map(), tq = new Map(), seen = new WeakSet(); let id = 0, tid = 1e9, man = false, V = 0, R = 0, V0 = 0, D0 = 0;
  const run = t => { const cbs = [...q.values()]; q.clear(); for (const cb of cbs){ try { cb(t); } catch (e){ st0(() => { throw e; }); } } return cbs.length; };
  window.requestAnimationFrame = cb => { q.set(++id, cb); return id; }; window.cancelAnimationFrame = i => { q.delete(i); };
  performance.now = () => man ? V + Math.min(pn0() - R, 25) : pn0();
  Date.now = () => man ? Math.round(D0 + V - V0 + Math.min(pn0() - R, 25)) : dn0();
  window.setTimeout = (fn, ms, ...a) => { if (!man || !(ms >= 100) || typeof fn !== 'function') return st0(fn, ms, ...a); tq.set(++tid, { at: V + ms, fn, a }); return tid; };
  window.setInterval = (fn, ms, ...a) => { if (!man || !(ms >= 100) || typeof fn !== 'function') return si0(fn, ms, ...a); tq.set(++tid, { at: V + ms, fn, a, ev: ms }); return tid; };
  window.clearTimeout = window.clearInterval = i => { if (!tq.delete(i)){ ct0(i); ci0(i); } };
  const timers = () => { for (let k = 0; k < 50; k++){ let b = null, bi = 0; for (const [i, t] of tq) if (t.at <= V && (!b || t.at < b.at)){ b = t; bi = i; } if (!b) break;
      if (b.ev) b.at += b.ev; else tq.delete(bi); try { b.fn(...b.a); } catch (e){ st0(() => { throw e; }); } } };
  const anims = () => { try { return document.getAnimations(); } catch (e){ return []; } };
  const adopt = () => { let n = 0; for (const a of anims()) if (!seen.has(a)){ seen.add(a); try { a.pause(); a.currentTime = 0; n++; } catch (e){} } return n; };
  const advance = ms => { for (const a of anims()){ if (!seen.has(a)) continue; try { a.currentTime = (a.currentTime || 0) + ms*(a.playbackRate || 1);
        const et = a.effect && a.effect.getComputedTiming().endTime; if (isFinite(et) && a.currentTime >= et) a.finish(); } catch (e){} } };
  const loop = t => { if (man) return; run(pn0()); raf0(loop); }; raf0(loop);
  window.__vman = () => { if (man) return; V = V0 = pn0(); R = pn0(); D0 = dn0(); man = true; adopt(); };
  window.__vadopt = () => man ? adopt() : 0;
  window.__vstep = ms => { V += ms; R = pn0(); if (ms > 0) advance(ms); timers(); const n = run(V); adopt(); return n; }; };

/* ------------------------------------------------ capture ------------------------------------------------ */
const DEV = { desktop: () => ({ viewport: { width: 1900, height: 1150 }, deviceScaleFactor: 2 }), phone: () => { const o = { ...devices['iPhone 14 Pro'] }; delete o.defaultBrowserType; return o; } };
const clipOf = (S, tree) => path.join(WORK, `${S.name}-${tree}.mp4`);
// the part of the page a shot films, and the size of its panel in the film
function panel(S, vp, mapR){ let c = S.crop;
  if (c === 'map') c = mapR.slice();
  else if (!Array.isArray(c)){ if (c !== 'full' && S.device === 'desktop' && S.layout === 'split' && mapR && mapR[2] >= HALF && mapR[3] >= PH - 12){ const h = Math.min(PH, Math.floor(mapR[3])); c = [Math.round(mapR[0] + mapR[2]/2 - HALF/2), Math.round(mapR[1] + mapR[3]/2 - h/2), HALF, h]; }
    else c = [0, 0, vp.width, vp.height]; }
  const bw = S.layout === 'seq' ? W : HALF, k = Math.min(bw/c[2], PH/c[3]);
  return { clip: { x: c[0], y: c[1], width: c[2], height: c[3] }, ow: even(c[2]*k), oh: even(c[3]*k) }; }

async function openPage(browser, tree, S){
  const ctx = await browser.newContext(DEV[S.device]()); await ctx.addInitScript(seedJs, J.seed || 12345); await ctx.addInitScript(VF);
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(120000);
  const page = path.join(TREES[tree], '.test', 'page.html'); if (!fs.existsSync(page)) throw new Error(page + ' is missing: run "bash tools/mkpage.sh" in ' + TREES[tree]);
  await p.goto('file://' + page + '?start=nations'); await p.waitForSelector('[data-act="pick"]', { timeout: 90000 }); await p.waitForTimeout(800);
  const E = { ctx, p, errs, tree, phone: S.device === 'phone', game: S.scene !== 'start', home: null, cdp: null };
  if (E.game){
    const card = () => p.locator('[data-act="pick"]').filter({ has: p.locator('b', { hasText: new RegExp('^' + S.nation + '$') }) });
    if (!await card().count()) throw new Error('no nation called ' + S.nation + ' on the start screen');
    if (!await card().first().isVisible()) await p.fill('#pickq', S.nation);
    await card().first().click(); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
    await p.waitForFunction(() => window.__im && window.__im.S && window.__im.S.started !== false && !window.__im.camFly, null, { timeout: 90000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { const k = document.querySelector('[data-act="tip-skip"]'); if (k) k.click(); window.__im.S.speed = 0; });
    await p.waitForTimeout(1200);   // (the HUD's own entrance finishes in natural time)
    E.home = await p.evaluate(() => { const v = window.__im.view; return { x: v.x, y: v.y, s: v.s }; }); }
  await p.evaluate(() => window.__vman());
  if (E.phone) E.cdp = await ctx.newCDPSession(p);
  return E; }

async function shoot(E, S){ const p = E.p, tree = E.tree, tag = `[${tree}] ${S.name}:`;
  const ev = (f, a) => p.evaluate(f, a), step = async (ms = STEP) => ev(m => window.__vstep(m), ms), steps = async n => { for (let i = 0; i < n; i++) await step(); };
  const vp = p.viewportSize();
  if (S.hide) await p.addStyleTag({ content: S.hide + '{display:none!important}' });
  const mapR = await ev(() => { const c = document.getElementById('map'); if (!c) return null; const q = c.getBoundingClientRect(); return q.width > 10 ? [q.left, q.top, q.width, q.height] : null; });
  const P = panel(S, vp, E.game ? mapR : null), cc = [P.clip.x + P.clip.width/2, P.clip.y + P.clip.height/2];
  // ---- targets -> CSS px of the page
  const world = async t => { if (t.world) return t.world; if (t.lonlat) return ev(q => window.__im.wx.at(q[0], q[1]), t.lonlat);
    return ev(t => { const im = window.__im, G = im.G, S = im.S; let P = null;
      if (t.capital) P = G.P[S.nations[0].capital]; else if (typeof t.prov === 'number') P = G.P[t.prov];
      else { const n = String(t.prov).toLowerCase(); P = G.P.find(q => !q.sea && ((q.cityName || '').toLowerCase() === n || (q.name || '').toLowerCase() === n)) || G.P.find(q => (q.name || '').toLowerCase() === n); }
      if (!P) throw new Error('no province called ' + t.prov); return [P.x, P.y]; }, t); };
  const pt = async t => { if (Array.isArray(t)) return t;
    if (t.sel){ const r = await ev(s => { const e = [...document.querySelectorAll(s)].find(e => e.getClientRects().length); if (!e) return null; const q = e.getBoundingClientRect(); return [q.left + q.width/2, q.top + q.height/2]; }, t.sel); if (!r) throw new Error(tag + ' nothing visible matches ' + t.sel); return r; }
    if (t.army != null){ const r = await ev(n => { const im = window.__im, own = im.S.armies.filter(a => a.owner === 0), a = own[n]; if (!a) return null; const h = im.v3c.hits().find(h => h.ids.includes(a.id));
        if (h) return [h.x + h.w/2, h.y + h.h/2]; const q = im.armyPos(a); return im.toScreen(q[0], q[1]); }, t.army); if (!r) throw new Error(tag + ' no force number ' + t.army); return [r[0] + mapR[0], r[1] + mapR[1]]; }
    const w = await world(t), s = await ev(q => window.__im.toScreen(q[0], q[1]), w); return [s[0] + mapR[0], s[1] + mapR[1]]; };
  const scaleOf = z => z === 'play' || z == null ? E.home.s : z === 'closest' ? ev(() => window.__im.zmax) : +z;
  // ---- actions: compiled to "what happens on which frame"
  const touch = (type, pts) => E.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q[0], y: q[1], id: i })) });
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k], ease = k => k*k*(3 - 2*k);
  const compile = list => { const F = new Map(), at = (f, fn) => { if (!F.has(f)) F.set(f, []); F.get(f).push(fn); }; let seq = 0;
    for (const A of list || []){ const f0 = Math.round((A.t != null ? A.t : (seq += 0.5))*FPS), n = Math.max(1, Math.round((A.over || 0.5)*FPS));
      if (A.tap) at(f0, async () => { const q = await pt(A.tap); if (E.phone) await p.touchscreen.tap(q[0], q[1]); else await p.mouse.click(q[0], q[1]); });
      else if (A.hover) at(f0, async () => { const q = await pt(A.hover); await p.mouse.move(q[0], q[1]); });
      else if (A.open) at(f0, async () => { const q = await pt({ sel: `[data-act="${A.open}-open"][data-kind]` }); if (E.phone) await p.touchscreen.tap(q[0], q[1]); else await p.mouse.click(q[0], q[1]); });
      else if (A.key) at(f0, () => p.keyboard.press(A.key));
      else if (A.eval) at(f0, () => ev(A.eval));
      else if (A.select) at(f0, () => ev(n => { const im = window.__im, a = im.S.armies.filter(a => a.owner === 0)[n]; im.selectArmy(a.id); }, A.select.army));
      else if (A.move) at(f0, async () => { const w = await world(A.move.to); await ev(({ n, w }) => { const im = window.__im, a = im.S.armies.filter(a => a.owner === 0)[n]; const q = im.toScreen(w[0], w[1]), P = im.G.P.find(P => P.x === w[0] && P.y === w[1]); im.orderMove(a, P ? P.id : im.provAt(q[0], q[1])); im.redraw(0); }, { n: A.move.army, w }); });
      else if (A.cam) at(f0, async () => { const w = await world(A.cam), s = A.zoom != null ? await scaleOf(A.zoom) : undefined; await ev(({ w, s }) => window.__im.camGo(w[0], w[1], s), { w, s }); });
      else if (A.drag){ let a, b; at(f0, async () => { a = await pt(A.drag[0]); b = await pt(A.drag[1]); if (E.phone) await touch('touchStart', [a]); else { await p.mouse.move(a[0], a[1]); await p.mouse.down(); } });
        for (let i = 1; i <= n; i++) at(f0 + i, async () => { const q = lerp(a, b, ease(i/n)); if (E.phone) await touch('touchMove', [q]); else await p.mouse.move(q[0], q[1]); });
        at(f0 + n + 1, async () => { if (E.phone) await touch('touchEnd', []); else await p.mouse.up(); }); }
      else if (A.wheel){ at(f0, async () => { const q = await pt(A.at || cc); await p.mouse.move(q[0], q[1]); }); for (let i = 0; i < n; i++) at(f0 + i, () => p.mouse.wheel(0, A.wheel/n)); }
      else if (A.pinch){ let c; const d0 = A.pinch > 1 ? 40 : 40*Math.max(1, 1/A.pinch), d1 = d0*A.pinch, two = d => [[c[0] - d, c[1]], [c[0] + d, c[1]]];
        at(f0, async () => { c = await pt(A.at || cc); await touch('touchStart', two(d0)); });
        for (let i = 1; i <= n; i++) at(f0 + i, () => touch('touchMove', two(d0 + (d1 - d0)*ease(i/n))));
        at(f0 + n + 1, () => touch('touchEnd', [])); }
      else throw new Error(tag + ' unknown action ' + JSON.stringify(A)); }
    return F; };
  const act = async (F, f) => { const L = F.get(f); if (!L) return; for (const fn of L) await fn(); await ev(() => window.__vadopt()); };
  const last = F => Math.max(-1, ...F.keys());

  if (E.game){
    // ---- reset from the shot before: panels closed, nothing selected, paused
    for (let i = 0; i < 3; i++){ await p.keyboard.press('Escape'); await steps(2); }
    await ev(() => { const im = window.__im; if (im.clearSel) im.clearSel(); im.S.speed = 0; document.querySelectorAll('.toast').forEach(t => t.remove()); const k = document.querySelector('[data-act="tip-skip"]'); if (k) k.click(); });
    // ---- the camera: the target sits at the centre of the filmed part
    const Wd = S.at ? await world(S.at) : null, s = await scaleOf(S.zoom);
    const setCam = () => ev(({ w, s, h, ox, oy }) => { const im = window.__im, v = im.view, c = document.getElementById('map');
      if (!w){ const cx = (c.clientWidth/2 - h.x)/h.s, cy = (c.clientHeight/2 - h.y)/h.s; if (s === h.s){ v.x = h.x; v.y = h.y; v.s = h.s; } else im.v3c.centerOn(cx, cy, s); }
      else { im.v3c.centerOn(w[0], w[1], s); v.x += ox - c.clientWidth/2; v.y += oy - c.clientHeight/2; } im.redraw(0); }, { w: Wd, s, h: E.home, ox: cc[0] - mapR[0], oy: cc[1] - mapR[1] });
    await setCam();
    // ---- day or night by the game's own clock: whole hours are ticked until the sun stands so at the camera's place
    if (S.time === 'day' || S.time === 'night'){ const r = await ev(({ want, ox, oy }) => { const im = window.__im; let pr = im.provAt(ox, oy);   // (provAt: the province under a point of the map canvas)
        if (pr == null || pr < 0 || !im.G.P[pr]) pr = im.S.nations[0].capital; const ok = () => { const e = im.sunSinEl(pr); return want === 'day' ? e > 0.22 : e < -0.3; };
        let n = 0; while (!ok() && n < 24){ im.tick(); n++; } return { n, el: +im.sunSinEl(pr).toFixed(2), hour: im.S.hour, ok: ok() }; }, { want: S.time, ox: cc[0] - mapR[0], oy: cc[1] - mapR[1] });
      log(tag, S.time, 'game hours ticked', r.n, 'sun', r.el, 'game hour', r.hour, r.ok ? '' : 'WARNING: not reached in 24 hours (polar place?)'); }
    await ev(() => window.__im.redraw(0));
    // ---- settle: frames with real pauses between them (tile and city workers answer) until the map has nothing left to load
    const busy = () => ev(() => window.__im.mapBusy ? window.__im.mapBusy() : false);
    let n = 0; const t0 = Date.now(); for (; n < 60; n++){ await steps(3); await p.waitForTimeout(40); if (n >= 12 && !await busy()) break; }
    await setCam();
    // ---- the hour: roll the game (at 8x, not filmed) to the start of a game hour, so the shot has about 14 s before the next hour's tick
    if (S.speed > 0 && S.sync !== false){ const h0 = await ev(() => { const S = window.__im.S; S.speed = 4; return S.hour; }); let k = 0;
      for (; k < 120; k++){ await step(); if (await ev(() => window.__im.S.hour) !== h0) break; }
      await ev(() => { window.__im.S.speed = 0; }); await steps(8); for (let i = 0; i < 20 && await busy(); i++){ await steps(2); await p.waitForTimeout(40); }
      log(tag, 'rolled to the next game hour in', k, 'frames'); }
    await ev(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); });
    log(tag, 'settled in', n, 'rounds,', ((Date.now() - t0)/1000).toFixed(0), 's; view scale', (+s).toFixed(2)); }
  // ---- pre actions (not filmed), then the game's speed and a short pre-roll
  const PRE = compile(S.pre); for (let f = 0; f <= last(PRE) + 12 && S.pre; f++){ await act(PRE, f); await step(); }
  if (E.game) await ev(sp => { window.__im.S.speed = sp; }, S.speed);
  await steps(Math.round((S.preroll != null ? S.preroll : 0.6)*FPS));
  // ---- the frames: one page frame of exactly 1/30 s per video frame, piped into ffmpeg
  const N = Math.round(S.secs*FPS), ACT = compile(S.actions), out = clipOf(S, tree);
  const ff = cp.spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', `scale=${P.ow}:${P.oh}:flags=lanczos,format=yuv420p`,
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise(r => ff.on('close', r)), tc = Date.now();
  let prev = null, same = 0, run = 0, longest = 0;   // (pictures that are byte for byte the one before: a still screen, or a map that was not redrawn)
  for (let i = 0; i < N; i++){ await act(ACT, i);
    const buf = await p.screenshot({ clip: P.clip, type: 'jpeg', quality: 93, animations: 'allow', caret: 'initial' });
    if (prev && buf.equals(prev)){ same++; run++; longest = Math.max(longest, run); } else run = 0; prev = buf;
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    await step(); }
  for (let f = N; f <= last(ACT); f++){ await act(ACT, f); await step(); }   // (a gesture that ends after the last frame is finished: no finger left down)
  ff.stdin.end(); const code = await done; if (code) throw new Error(tag + ' ffmpeg failed');
  fs.writeFileSync(out + '.json', JSON.stringify({ frames: N, same, longest }));
  if (E.game) await ev(() => { window.__im.S.speed = 0; });
  log(tag, N, 'frames,', P.ow + 'x' + P.oh, 'from', JSON.stringify(P.clip), 'in', ((Date.now() - tc)/1000).toFixed(0), 's');
  if (E.errs.length){ log(tag, 'PAGE ERRORS', JSON.stringify(E.errs.slice(0, 4))); E.errs.length = 0; }
  return { ow: P.ow, oh: P.oh }; }

async function captureTree(tree, shots){ const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), M = {};
  try { const groups = new Map(); let fr = 0;
    for (const S of shots){ const k = [S.device, S.scene, S.nation, S.fresh || S.scene === 'start' ? 'fresh' + (fr++) : ''].join('|'); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(S); }
    for (const [k, L] of groups){ log(`[${tree}] page for`, k, '(' + L.map(s => s.name).join(', ') + ')'); const E = await openPage(b, tree, L[0]);
      try { for (const S of L) M[S.name] = await shoot(E, S); } finally { await E.ctx.close(); } } }
  finally { await b.close(); }
  return M; }

/* ------------------------------------------------ check, deflash, assemble ------------------------------------------------ */
const sh = (cmd, args) => cp.execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28 }).toString();
const ffm = args => sh('ffmpeg', ['-y', '-loglevel', 'error', ...args]);
const dur = f => parseFloat(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));
const dims = f => sh('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f]).trim().split(',').map(Number);
const nframes = f => parseInt(sh('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', f]), 10);
const yavg = (f, vf) => cp.spawnSync('ffmpeg', ['-loglevel', 'error', '-i', f, '-vf', vf + 'signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-f', 'null', '-'], { maxBuffer: 1 << 28 }).stdout.toString().split('\n').filter(l => l.includes('YAVG')).map(l => parseFloat(l.split('=')[1]));
// one clip: the frame count, pictures identical to the one before (counted at capture; a still screen repeats by right, a moving map should not), and the hour-tick
// dimming (the picture gets darker by more than 4 and is back within 4 frames): the frame before it is repeated over the dim
function check(S, tree, rep){ const f = clipOf(S, tree), N = Math.round(S.secs*FPS), n = nframes(f), Y = yavg(f, ''), runs = []; let drop = 0, Q = {};
  try { Q = JSON.parse(fs.readFileSync(f + '.json', 'utf8')); } catch (e) {}
  for (let i = 1; i < Y.length; i++){ drop = Math.max(drop, Y[i - 1] - Y[i]);
    if (Y[i - 1] - Y[i] > 4){ let j = -1; for (let q = i + 1; q < Math.min(i + 5, Y.length); q++) if (Math.abs(Y[q] - Y[i - 1]) < 2.5){ j = q; break; } if (j > 0){ runs.push([i, j - 1]); i = j; } } }
  let note = '';
  if (runs.length && S.deflash !== false){ const t = f.replace(/\.mp4$/, '-df.mp4'); let ch = `[0:v]split=${runs.length + 1}` + runs.map((r, k) => `[s${k}]`).join('') + '[s' + runs.length + '];', cur = '[s0]';
    runs.forEach(([a, b], k) => { ch += `${cur}[s${k + 1}]freezeframes=first=${a}:last=${b}:replace=${a - 1}[o${k}];`; cur = `[o${k}]`; });
    ffm(['-i', f, '-filter_complex', ch.replace(/;$/, ''), '-map', cur, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', '-r', String(FPS), t]); fs.renameSync(t, f); note = ' -> the frame before each dim was repeated over it'; }
  const line = `${(S.name + ' ' + tree).padEnd(34)} frames ${n}/${N}${n === N ? '' : '  WRONG COUNT'}   identical to the frame before ${String(Q.same).padStart(3)} (longest run ${Q.longest})   biggest one-frame darkening ${drop.toFixed(1)}   dim flicker ${runs.length ? JSON.stringify(runs) + note : 'none'}`;
  rep.push(line); log(line); return n === N; }

let ntxt = 0;
const tfile = s => { const f = path.join(WORK, 'txt', `t${++ntxt}.txt`); fs.writeFileSync(f, s); return f; };
const dt = (text, x, y, size, o = {}) => `drawtext=fontfile=${o.font || FONT[0]}:textfile=${tfile(text)}:x=${x}:y=${y}:fontsize=${size}:fontcolor=${o.color || 'white'}${o.extra || ''}`;
const BG = '0x12161b', BAR = '0x0b0e12', C_B = '0xffc861', C_A = '0x7be08a';
// the caption bar: one line at 38 px, or two lines at 30 px when the text is long; `right` px are kept free at the right end
function caption(cap, right = 0){ const f = [`drawbox=x=0:y=${PH}:w=iw:h=${CAPH}:color=${BAR}@1:t=fill`, `drawbox=x=0:y=${PH}:w=iw:h=2:color=0x2c3a44@1:t=fill`], room = W - 88 - right;
  for (const [t0, t1, s] of typeof cap === 'string' ? [[0, 1e9, cap]] : cap){ const en = `:enable='between(t,${t0},${t1})'`;
    if (s.length*38*0.53 <= room) f.push(dt(s, 44, `${PH}+(${CAPH}-th)/2`, 38, { extra: en }));
    else { const w = s.split(' '), max = Math.floor(room/(30*0.53)); let a = ''; while (w.length && (a + ' ' + w[0]).trim().length <= Math.max(max, 20) && (a.length < s.length/2 + 6)) a = (a + ' ' + w.shift()).trim();
      f.push(dt(a, 44, PH + 12, 30, { extra: en })); f.push(dt(w.join(' '), 44, PH + 52, 30, { extra: en })); } }
  return f; }
const tagBox = (text, x, y, col, size = 30) => dt(text.toUpperCase(), x, y, size, { color: col, extra: `:box=1:boxcolor=${BAR}@0.86:boxborderw=12` });
const ENC = ['-c:v', 'libx264', '-preset', 'medium', '-crf', CRF, '-pix_fmt', 'yuv420p', '-r', String(FPS), '-profile:v', 'high', '-an'];

function assemble(){ const segs = [], tl = []; let t = 0; ntxt = 0;
  const add = (f, what) => { const d = dur(f); segs.push(f); tl.push(`${t.toFixed(2).padStart(7)} - ${(t + d).toFixed(2).padStart(7)}  ${what}`); t += d; };
  if (J.title && J.title.length){ const o = path.join(WORK, 'seg-title.mp4'), f = ['format=yuv420p', dt(J.title[0], '(w-tw)/2', '(h/2)-110', 62)];
    J.title.slice(1).forEach((s, j) => f.push(dt(s, '(w-tw)/2', `(h/2)+${10 + j*52}`, 32, { font: FONT[1], color: '0xb8c6d0' })));
    ffm(['-f', 'lavfi', '-i', `color=c=${BG}:s=${W}x${H}:r=${FPS}:d=2`, '-vf', f.join(','), ...ENC, o]); add(o, 'TITLE  ' + J.title[0]); }
  for (const S of SHOTS){ const A = clipOf(S, 'before'), B = clipOf(S, 'after'); if (!fs.existsSync(A) || !fs.existsSync(B)){ log('no clips yet for', S.name, '(skipped)'); continue; }
    const [pw, ph] = dims(A), o = path.join(WORK, `seg-${S.name}.mp4`), y0 = Math.round((PH - ph)/2), capText = typeof S.cap === 'string' ? S.cap : (S.cap || [[0, 0, S.name]]).map(c => c[2]).join(' / ');
    if (S.layout === 'seq'){ const x0 = Math.round((W - pw)/2), parts = [];   // before, then after, each full width with its tag in the caption bar (and in the margin when there is one)
      [[A, LAB[0], C_B], [B, LAB[1], C_A]].forEach(([src, lab, col], k) => { const q = path.join(WORK, `seg-${S.name}-${k}.mp4`), tw = Math.round(lab.length*30*0.68) + 24;
        const f = [`pad=${W}:${H}:${x0}:${y0}:color=${BG}`, ...caption(S.cap || S.name, tw + 60), tagBox(lab, `w-tw-44`, `${PH}+(${CAPH}-th)/2`, col), `drawbox=x=0:y=${PH}:w=iw:h=4:color=${col}@1:t=fill`];
        ffm(['-i', src, '-vf', f.join(','), ...ENC, q]); parts.push(q); });
      const lst = path.join(WORK, `seg-${S.name}.txt`); fs.writeFileSync(lst, parts.map(q => `file '${q}'\n`).join('')); ffm(['-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', o]); }
    else { const wide = pw > 760, gap = wide ? W - 2*pw : 72, xa = wide ? 0 : W/2 - gap/2 - pw, xb = wide ? W - pw : W/2 + gap/2;   // side by side; phones stand close together with their tags above the outer corners
      const tags = wide ? [tagBox(LAB[0], 24, 24, C_B), tagBox(LAB[1], xb + 24, 24, C_A), `drawbox=x=${pw}:y=0:w=${W - 2*pw}:h=${PH}:color=0xffffff@0.9:t=fill`]
        : [tagBox(LAB[0], `${xa}-tw-36`, y0 + 24, C_B, 34), tagBox(LAB[1], xb + pw + 36, y0 + 24, C_A, 34), `drawbox=x=${xa - 2}:y=${y0}:w=${pw + 4}:h=${ph}:color=0x3a4852@1:t=2`, `drawbox=x=${xb - 2}:y=${y0}:w=${pw + 4}:h=${ph}:color=0x3a4852@1:t=2`];
      const fc = `[0:v]pad=${W}:${H}:${xa}:${y0}:color=${BG}[a];[a][1:v]overlay=${xb}:${y0}[b];[b]` + [...tags, ...caption(S.cap || S.name)].join(',');
      ffm(['-i', A, '-i', B, '-filter_complex', fc, '-shortest', ...ENC, o]); }
    const t0 = t; add(o, capText);
    for (const st of S.stills || []){ const jpg = `${BASE}-${S.name}-${String(st).replace('.', '_')}s.jpg`;
      if (S.layout === 'seq'){ const a = path.join(WORK, `seg-${S.name}-0.mp4`), b = path.join(WORK, `seg-${S.name}-1.mp4`);   // (a still of a seq shot: its before frame over its after frame)
        ffm(['-ss', String(st), '-i', a, '-ss', String(st), '-i', b, '-filter_complex', '[0:v][1:v]vstack,scale=1600:-2:flags=lanczos', '-frames:v', '1', '-q:v', '3', jpg]); }
      else ffm(['-ss', String(st), '-i', o, '-vf', 'scale=1600:-2:flags=lanczos', '-frames:v', '1', '-q:v', '3', jpg]);
      log('still', jpg, '(film time ' + (t0 + st).toFixed(2) + ' s)'); } }
  const lst = path.join(WORK, 'list.txt'); fs.writeFileSync(lst, segs.map(s => `file '${s}'\n`).join(''));
  ffm(['-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movflags', '+faststart', OUT]);
  fs.writeFileSync(OUT + '.timeline.txt', tl.join('\n') + '\n'); log(tl.join('\n'));
  const D = dur(OUT), n = nframes(OUT), rows = Math.ceil(Math.ceil(D/2)/4), sheet = BASE + '-sheet.jpg';
  ffm(['-i', OUT, '-vf', `fps=1/2,scale=400:-1,drawtext=fontfile=${FONT[0]}:text='%{pts\\:hms}':x=w-tw-8:y=8:fontsize=15:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=4,tile=4x${rows}:padding=4:margin=4:color=${BG}`, '-frames:v', '1', '-q:v', '3', sheet]);
  log(`film ${OUT}  ${D.toFixed(2)} s, ${n} frames (${(n/D).toFixed(2)} fps), ${(fs.statSync(OUT).size/1e6).toFixed(1)} MB`); log('sheet ' + sheet); }

(async () => { log('---- ' + new Date().toISOString() + ' ' + JOBF + ' ' + ARGV.slice(1).join(' '));
  const todo = SHOTS.filter(s => !ONLY || ONLY.includes(s.name));
  if (!flag('assemble')){
    if (flag('serial')){ await captureTree('before', todo); await captureTree('after', todo); } else await Promise.all([captureTree('before', todo), captureTree('after', todo)]);
    const rep = []; let ok = true; for (const S of todo) for (const tr of ['before', 'after']) ok = check(S, tr, rep) && ok;
    fs.appendFileSync(path.join(WORK, 'report.txt'), rep.join('\n') + '\n'); if (!ok) throw new Error('a clip has the wrong number of frames (see report.txt)'); }
  assemble(); })().catch(e => { log('FAILED ' + (e && e.stack || e)); process.exit(1); });
