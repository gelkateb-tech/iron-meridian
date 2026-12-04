// Map modes and overlays (map-modes): node .test/map-modes.js [W H dpr] [nation] [quick]   (default 1440 900 2 'United States'; a width <= 820 is a phone)
// Env: ONLY=<letters> runs only those sections (U N O B G S P F W M; S the screenshots). OUT=<dir> saves screenshots (the owner's case, the two modes and each overlay); SHOTS=<prefix> names them; SEED=n seeds the random sequence.
// The map has two modes, Political and Terrain, and two overlays switched on and off over the Political map, Relations and Supply (owner's scope
// change). A nations-world game; every action goes through the buttons (MAP-2: no switch on the map; the mode through the More menu's 'Map' item,
// the overlays through Settings > Map, opened with O (section U opens it from More), then closed again). Exits 1 on any failure; prints JSON.
//  (U) UI       no switch on the map (#modes gone); Settings > Map has exactly two map styles and two overlay switches (no Resources, Stability,
//               Trade, or Relations / Supply modes), the More menu one Map item naming the style; in Terrain the overlays are hidden (no overlay
//               canvas) and a switch pressed there brings the Political map back with that overlay; the V key switches the style
//  (N) NO REBUILD  switching an overlay on or off never re-renders the base map (the layer's full-render count and its pixels stay as they were)
//  (O) OWNER    the owner's case: Political, + Relations, + Supply, Terrain, Political, each followed by a zoom in and a zoom out across the zoom bands
//               (wheel glide; a pinch on a phone: world view -> play zoom -> close up and back); once it settles the base layer is a fresh full render
//               of the view in that mode, rendered at the layer's own place (pixel share that differs < 0.002) and the overlay canvas is a fresh build of the overlays shown
//  (P) PAIRS    every ordered pair of the 4 actions (Political, Terrain, Relations on/off, Supply on/off: all 16, in one circuit), each followed by a zoom
//               to the next of 3 zooms (in or out, fast steps every third) and a pan every fourth, the clock at 8x between checks; checked as (O)
//  (F) FAST     50 random actions 0-50 ms apart interleaved with wheel zooms, fast big zoom steps, drags and provinces changing hands near the view
//               (partial redraws, visDirty), the clock at 8x, at each of 3 zooms; settled, checked as (O)
//  (B) BACK     an overlay on and off again, Terrain and back, gives the same pixels as before (clock paused)
//  (G) GFX      after a graphics reset (every canvas cache dropped, fix-black's gfxReset) with both overlays on, the map and the overlay come back
//               as fresh builds
//  (W) WRAP     across the map's east-west seam (Alaska / Chukotka) switching, toggling, zooming and panning leaves no stale strip on either copy
//  (M) MEMORY   flat with repeated switching: the live canvas pixels and count (every canvas the page made, after a forced GC, idle) and the
//               JS heap after the owner's switch-and-zoom workload run twice more against before it, the caches warm; the overlay canvas no bigger than the layer
//  (E) ERRORS   no console error or page error
const pickNation = require('./pick-nation.js'); const { chromium } = require('playwright'); const path = require('path');
const W = +(process.argv[2] || 1440), H = +(process.argv[3] || 900), DPR = +(process.argv[4] || 2), NATION = process.argv[5] || 'United States', QUICK = process.argv[6] === 'quick', PHONE = W <= 820;
const ONLY = process.env.ONLY, on = k => !ONLY || ONLY.includes(k);   // ONLY=UNOBGSPFWM runs those sections (S: the screenshots)
const OUT = process.env.OUT, TAG = (process.env.SHOTS || 'mm') + (PHONE ? '-phone' : ''), ACTS = ['P', 'T', 'R', 'U'];
let seed = +(process.env.SEED || 7); const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647;
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--js-flags=--expose-gc'] }), errors = [], checks = {}, fails = [], t0 = Date.now();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile: PHONE, hasTouch: PHONE }); const p = await ctx.newPage();
  // every canvas the page makes, held weakly: the live canvas pixels after a GC (memory flat)
  await p.addInitScript(() => { const L = [], ce = Document.prototype.createElement; Document.prototype.createElement = function(t, o){ const e = ce.call(this, t, o); if (String(t).toLowerCase() === 'canvas') L.push(new WeakRef(e)); return e; };
    window.__cvs = () => { let px = 0, n = 0; for (const r of L){ const c = r.deref(); if (c && c.width*c.height > 1){ n++; px += c.width*c.height; } } return {n, mpx:+(px/1e6).toFixed(1)}; }; });
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('crash', () => { console.log(JSON.stringify({fails:['the page crashed (its renderer was killed: out of memory?)', ...fails], errors})); process.exit(1); });   // (a pending call would wait for ever)
  await p.goto('file://' + path.join(__dirname, 'page.html')); await p.waitForTimeout(600);
  await require('./pick-nation.js').toPicker(p); await p.click('[data-act="pickscn"][data-k="world64"]'); await pickNation(p, NATION); await p.click('[data-act="begin"]'); await p.waitForTimeout(800);
  if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im; im.S.speed = 0; im.SET.tipsOff = true; im.SET.saver = false; im.S.hour = 0; });   // (daylight over the Americas)
  const MAP = await p.evaluate(() => { const r = document.getElementById('map').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const cdp = PHONE ? await ctx.newCDPSession(p) : null;
  const fail = (k, v) => { fails.push(k + ': ' + (typeof v === 'string' ? v : JSON.stringify(v))); };
  const log = m => { if (process.env.VERBOSE) console.error(((Date.now() - t0)/1000).toFixed(0) + 's ' + m); };
  const clock = sp => p.evaluate(sp => { window.__im.S.speed = sp; }, sp);
  const settle = async () => { await clock(0); for (let i = 0, ok = 0; i < 160 && ok < 3; i++){ await p.waitForTimeout(120); ok = await p.evaluate(() => { window.__im.redraw(); return !window.__im.mapBusy(); }) ? ok + 1 : 0; } await p.waitForTimeout(120); };
  const setView = (x, y, s) => p.evaluate(([x, y, s, mw, mh]) => { const v = window.__im.view; v.s = s; v.x = mw/2 - x*s; v.y = mh/2 - y*s; window.__im.redraw(); }, [x, y, s, MAP.w, MAP.h]);
  const scale = () => p.evaluate(() => window.__im.view.s);
  const shot = async name => { if (OUT) await p.screenshot({ path: path.join(OUT, `${TAG}-${name}.png`) }); };
  const state = () => p.evaluate(() => ({mode:window.__im.mapMode, rel:window.__im.ovl.on.rel, sup:window.__im.ovl.on.sup}));
  // the buttons: the map style through the More menu's Map item (it switches Political <-> Terrain), an overlay through Settings > Map (On / Off),
  // opened with O and closed with its Done button (a modal pauses the clock and closing it gives the speed back)
  // (a button in a sliding sheet or menu: its box read twice 150 ms apart until it holds still, then a real click on it; Playwright's own
  //  stability check counts animation frames, and a heavy map frame on a slow machine can keep it waiting past any timeout)
  const tap = async sel => { await p.waitForSelector(sel, { state: 'visible', timeout: 30000 }); let a = null;
    for (let i = 0; i < 60; i++){ const b = await p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(); }, sel); if (b === a) break; a = b; await p.waitForTimeout(150); }
    await p.click(sel, { force: true, timeout: 30000 }); };
  const more = async sel => { await tap('#morebtn'); await tap(`#morepop ${sel}`); };
  const press = async (act, k) => { const st = await state();
    if (act === 'mode'){ if (st.mode !== k) await more('#mapsbtn'); return; }
    await p.keyboard.press('o'); const on = st.mode === 'political' && st[k];   // (O opens Settings, as the More menu's Settings item does)
    await tap(`#sheet [data-act="ovl"][data-k="${k}"][data-v="${!on}"]`); await tap('#sheet [data-act="resume"]'); await p.waitForTimeout(120); };   // (the closing sheet's ghost slides out)
  const act = a => a === 'P' ? press('mode', 'political') : a === 'T' ? press('mode', 'terrain') : press('ovl', a === 'R' ? 'rel' : 'sup');
  // zoom toward scale s1 round the middle of the map: wheel steps (desktop) or a pinch (phone, real touch events); fast = big steps, no pause
  const zoom = async (s1, fast) => { const cx = MAP.x + MAP.w*0.5, cy = MAP.y + MAP.h*0.5;
    if (PHONE){ for (let k = 0; k < 8; k++){ const s = await scale(), f = s1/s; if (Math.abs(Math.log(f)) < 0.05) break; const st = Math.max(1/2.5, Math.min(2.5, f)), d0 = 60, d1 = d0*st, n = fast ? 3 : 8;
        const tp = d => [{ x: cx - d, y: cy, id: 1 }, { x: cx + d, y: cy, id: 2 }];
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(d0) });
        for (let i = 1; i <= n; i++){ await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(d0 + (d1 - d0)*i/n) }); if (!fast) await p.waitForTimeout(16); }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(fast ? 10 : 60); } return; }
    // (a glide the page cuts short, a slow frame in the headless browser: more wheel steps until the scale is there)
    await p.mouse.move(cx, cy); for (let r = 0; r < (fast ? 1 : 6); r++){ const s = await scale(); if (Math.abs(Math.log(s1/s)) < 0.04) break; const dy = -Math.log(s1/s)/0.0015, n = fast ? Math.max(1, Math.ceil(Math.abs(dy)/900)) : Math.max(1, Math.ceil(Math.abs(dy)/240));
      for (let i = 0; i < n; i++){ await p.mouse.wheel(0, dy/n); await p.waitForTimeout(fast ? 0 : 35); }
      if (!fast) for (let k = 0, last = 0; k < 40; k++){ await p.waitForTimeout(60); const v = await scale(); if (v === last) break; last = v; } } };
  // (from a spot with no counter under it: a press on your own force drags the force, not the map)
  const drag = async (dx, dy) => { const [cx, cy] = await p.evaluate(([M, dx, dy]) => { for (const [fx, fy] of [[0.45, 0.55], [0.6, 0.4], [0.3, 0.35], [0.55, 0.7], [0.7, 0.6], [0.35, 0.65], [0.5, 0.3]]){ const x = M.w*fx, y = M.h*fy;
      if (!window.__im.hitAt(x, y) && !window.__im.hitAt(x + dx, y + dy)) return [M.x + x, M.y + y]; } return [M.x + M.w*0.45, M.y + M.h*0.55]; }, [MAP, dx, dy]);
    if (PHONE){ const tp = (x, y) => [{ x, y, id: 3 }]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(cx, cy) }); for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(cx + dx*i/8, cy + dy*i/8) }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); return; }
    await p.mouse.move(cx, cy); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(cx + dx*i/8, cy + dy*i/8); await p.mouse.up(); await p.mouse.move(MAP.x + 4, MAP.y + 4); };
  // the base layer as it is against a fresh full render of the same view and mode, and the overlay canvas against a fresh build of the overlays
  // shown (both are left as those fresh ones)
  // (compared in strips of rows from canvas copies, so a check never holds whole-layer pixel arrays: the page's memory stays as in play)
  await p.evaluate(() => { const T = {};
    window.__mmSnap = (C, k) => { const S = T[k] || (T[k] = document.createElement('canvas')); if (S.width !== C.width || S.height !== C.height){ S.width = C.width; S.height = C.height; }
      const g = S.getContext('2d', {willReadFrequently:true}); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'copy'; g.drawImage(C, 0, 0); g.globalCompositeOperation = 'source-over'; return S; };
    window.__mmGet = k => T[k];
    window.__mmDiff = (A, B) => { if (!A || !B || A.width !== B.width || A.height !== B.height) return {share:1, size:true}; const w = A.width, h = A.height, ga = A.getContext('2d'), gb = B.getContext('2d');
      let n = 0, big = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = 0; y < h; y += 128){ const hh = Math.min(128, h - y), a = ga.getImageData(0, y, w, hh).data, b = gb.getImageData(0, y, w, hh).data;
        for (let i = 0; i < a.length; i += 4){ n++; if (Math.abs(a[i] - b[i]) > 6 || Math.abs(a[i + 1] - b[i + 1]) > 6 || Math.abs(a[i + 2] - b[i + 2]) > 6 || Math.abs(a[i + 3] - b[i + 3]) > 6){ big++; const q = i/4, x = q % w, yy = y + (q - x)/w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; } } }
      return {share:+(big/n).toFixed(5), box:big ? [x0, y0, x1, y1] : null}; }; });
  const cmpFull = () => p.evaluate(() => { const im = window.__im, L = im.layer, st = {mode:im.mapMode, rel:im.ovl.on.rel, sup:im.ovl.on.sup, s:+im.view.s.toFixed(3)}; if (L.s !== im.view.s) return {...st, scaled:true, share:1};
    const a = window.__mmSnap(L, 'L'), was = {vx:L.vx - im.view.x, vy:L.vy - im.view.y, full:L.full, strips:L.strips || 0, lite:L.lite, dp:L.dp, k:im.layerKey ? im.layerKey() : null};
    // (fresh at the layer's own place: a settled layer is rightly reused a few px off the view after a short pan, e.g. a drag the world's edge clamped)
    { const v = im.view, x0 = v.x, y0 = v.y; v.x = L.vx; v.y = L.vy; try { im.renderLayer(); } finally { v.x = x0; v.y = y0; } } const base = window.__mmDiff(a, im.layer);
    if (base.share > 0.002 && window.__mmDump){ const h = c => c.toDataURL('image/png'); base.dump = [h(a), h(im.layer)]; base.was = was; }
    const O0 = im.ovl.cv, show = im.mapMode === 'political' && (im.ovl.on.rel || im.ovl.on.sup);
    let ovl = {share:0}; if (show){ if (!O0 || O0.width !== im.layer.width) ovl = {share:1, missing:true}; else { const o = window.__mmSnap(O0, 'O'); ovl = window.__mmDiff(o, im.ovl.fresh()); } }
    else if (O0 && O0.width > 1) ovl = {share:1, leftover:true};
    return {...st, share:base.share, box:base.box, was:base.was, dump:base.dump, ovl:ovl.share, ovlBox:ovl.box || (ovl.missing ? 'missing' : ovl.leftover ? 'left over' : null)}; });
  const TH = 0.002;
  if (process.env.DUMP_DIR) await p.evaluate(() => { window.__mmDump = true; });
  const check = async (tag, name) => { await settle(); const r = await cmpFull();
    if (r.dump){ const fs = require('fs'), nm = (name + '-' + tag).replace(/[^\w.-]+/g, '_'); r.dump.forEach((u, i) => fs.writeFileSync(path.join(process.env.DUMP_DIR, nm + (i ? '-fresh' : '-was') + '.png'), Buffer.from(u.split(',')[1], 'base64'))); delete r.dump; } (checks[name] || (checks[name] = [])).push({tag, ...r}); log(name + ' ' + tag + ' ' + JSON.stringify(r));
    if (r.share > TH || r.ovl > TH || r.scaled) fail(name, {tag, ...r}); return r; };
  const mem = async () => { await p.evaluate(() => { if (window.gc){ window.gc(); window.gc(); } }); await p.waitForTimeout(200); await p.evaluate(() => { if (window.gc) window.gc(); });
    // (the city bakes and ground tiles are capped caches of the town art the views visited: their pixels are counted apart, 'rest' is everything else)
    return p.evaluate(() => { const c = window.__cvs(), m = window.__im.cityDbg.mem(), O = window.__im.ovl.cv, L = window.__im.layer;
      return {...c, cache:+(m.total/4).toFixed(1), capMpx:+(m.max/4).toFixed(1), rest:+(c.mpx - m.total/4).toFixed(1), ovlMpx:O ? +(O.width*O.height/1e6).toFixed(1) : 0, layerMpx:+(L.width*L.height/1e6).toFixed(1), heapMB:performance.memory ? +(performance.memory.usedJSHeapSize/1e6).toFixed(1) : null}; }); };
  const G0 = await p.evaluate(() => { const im = window.__im, S = im.S; return {nn:S.nations.length, map:S.map, me:S.nations[0].name, cap:[im.G.P[S.nations[0].capital].x, im.G.P[S.nations[0].capital].y], min:im.wrap.minScale()}; });
  checks.game = G0; if (G0.nn !== 68 || G0.me !== NATION) fail('game', G0);
  const home = G0.cap, Z = [Math.max(G0.min*1.05, PHONE ? 0.5 : 0.7), 2.2, 7];   // world view, play zoom (detail tiles fading in), close up (fine coast, towns)

  // (U) the buttons
  if (on('U')) { await more('#setbtn');
    const u = await p.evaluate(() => ({onMap:!!document.querySelector('#mapwrap .modes, #modes'), modes:[...document.querySelectorAll('#sheet [data-act="mode"]')].map(b => b.dataset.k), ovls:[...new Set([...document.querySelectorAll('#sheet [data-act="ovl"]')].map(b => b.dataset.k))],
      inMap:!!document.querySelector('#set-map') && [...document.querySelectorAll('#sheet [data-act="mode"], #sheet [data-act="ovl"]')].every(b => b.compareDocumentPosition(document.querySelector('#set-map')) & Node.DOCUMENT_POSITION_PRECEDING),
      more:[...document.querySelectorAll('#morepop [data-act="mapstyle"]')].map(b => b.textContent.trim())}));
    await tap('#sheet [data-act="resume"]'); await p.waitForTimeout(250);
    checks.ui = u; if (u.onMap || u.modes.join() !== 'political,terrain' || u.ovls.join() !== 'rel,sup' || !u.inMap || u.more.length !== 1 || !/^Map: Political/.test(u.more[0])) fail('ui: buttons', u);
    { await p.keyboard.press('v'); const a = await state(); await p.keyboard.press('v'); const b2 = await state(); if (a.mode !== 'terrain' || b2.mode !== 'political') fail('ui: the V key switches the map style', [a.mode, b2.mode]); }
    await setView(home[0], home[1], Z[1]); await settle(); await act('T'); await act('R');
    const st = await state(); if (st.mode !== 'political' || !st.rel) fail('ui: an overlay pressed in Terrain brings the Political map back with it', st);
    await act('R'); await act('U'); await act('T'); await settle();
    const t = await p.evaluate(() => ({cv:window.__im.ovl.cv ? window.__im.ovl.cv.width : 0, pressed:document.getElementById('zrel').getAttribute('aria-pressed') === 'true' ? 1 : 0, sup:window.__im.ovl.on.sup, more:document.querySelector('#mapsbtn .ln').textContent}));
    if (t.more !== 'Map: Terrain') fail('ui: the More menu names the style shown', t);
    checks.uiTerrain = t; if (t.cv > 1 || t.pressed || !t.sup) fail('ui: overlays hidden in Terrain (and remembered)', t);
    await act('P'); await act('U'); await settle(); }
  await cmpFull(); await p.evaluate(() => { window.__mmSnap(window.__im.layer, 'N'); window.__mmSnap(window.__im.layer, 'B'); });   // (the test's own copies exist before the baseline)
  const m0 = await mem(); checks.memStart = m0; log('mem start ' + JSON.stringify(m0));

  // (N) an overlay switched on and off never re-renders the base map
  if (on('N')) { await setView(home[0], home[1], Z[1]); await settle(); await cmpFull();
    const before = await p.evaluate(() => { const L = window.__im.layer; window.__mmSnap(L, 'N'); return L.full; });
    for (const a of ['R', 'U', 'R', 'U']){ await act(a); await p.waitForTimeout(250); }
    await settle(); const after = await p.evaluate(() => { const L = window.__im.layer; return {full:L.full, d:window.__mmDiff(window.__mmGet('N'), L).share}; });
    checks.noRebuild = {before, ...after}; if (after.full !== before || after.d > 0) fail('overlay toggles re-rendered the base map', checks.noRebuild); }

  // (O) the owner's case: switch, then zoom in and out across the bands
  if (on('O')){ await setView(home[0], home[1], Z[1]); await settle();
  for (const [i, a] of ['P', 'R', 'U', 'T', 'P', 'R'].entries()){ await act(a); await p.waitForTimeout(60);
    await zoom(Z[2]); await p.waitForTimeout(300); if (i === 3) await shot('owner-terrain-zoomin-mid'); await check(a + ' zoom in', 'owner'); if (i === 3) await shot('owner-terrain-zoomin');
    await zoom(Z[0]); await p.waitForTimeout(250); await check(a + ' zoom out', 'owner'); if (i === 3) await shot('owner-terrain-zoomout');
    await zoom(Z[1]); await p.waitForTimeout(100); }
  { const st = await state(); if (st.rel){ await act('R'); } } }   // (Relations off again: the owner's case ends with it on)

  // (B) back and forth: the same pixels as before (the zoom away and back ends on the very same view)
  if (on('B')) { await setView(home[0], home[1], Z[1]); await settle(); await cmpFull();
    const snap = () => p.evaluate(() => { const im = window.__im, O = im.ovl.cv; window.__mmSnap(im.layer, 'B'); window.__mmBO = !!(O && O.width > 1); if (window.__mmBO) window.__mmSnap(O, 'BO'); });
    const same = () => p.evaluate(() => { const im = window.__im, d = window.__mmDiff(window.__mmGet('B'), im.layer).share, O = im.ovl.cv, on = !!(O && O.width > 1);
      return Math.max(d, on !== window.__mmBO ? 1 : on ? window.__mmDiff(window.__mmGet('BO'), O).share : 0); });
    // (each sequence ends where it began; in Terrain an overlay press brings the Political map back with that overlay on)
    const res = []; for (const seq of [['R', 'R'], ['U', 'U'], ['T', 'P'], ['R', 'T', 'P', 'R'], ['T', 'R', 'R'], ['U', 'R', 'T', 'P', 'R', 'U']]){ await snap(); for (const a of seq){ await act(a); await p.waitForTimeout(40); } await zoom(Z[2], true); await zoom(Z[1]); await setView(home[0], home[1], Z[1]); await settle();
      const d = await same(); res.push([seq.join(''), d]); if (d > TH) fail('back', [seq.join(''), d]); }
    checks.back = res; }

  // (G) the graphics memory dropped (fix-black's gfxReset: every canvas cache let go, the layer rendered again): the overlay comes back too, built afresh
  if (on('G')) { await setView(home[0], home[1], Z[1]); let st = await state(); if (st.mode !== 'political') await act('P'); st = await state(); if (!st.rel) await act('R'); st = await state(); if (!st.sup) await act('U'); await settle();
    const n0 = await p.evaluate(() => { const g = window.__im.gfx; g.reset(); return g.n; }); await check('gfx reset, both overlays', 'gfx');
    const r = await p.evaluate(() => { const O = window.__im.ovl.cv, L = window.__im.layer; return {n:window.__im.gfx.n, ow:O ? O.width : 0, lw:L.width}; });
    checks.gfxReset = {n0, ...r}; if (r.ow !== r.lw) fail('gfx: the overlay is not back after a graphics reset', checks.gfxReset);
    await act('R'); await act('U'); await settle(); }

  // the screenshots: the two modes and each overlay, on one view
  if (OUT && on('S')){ await setView(home[0], home[1], Z[1]*1.15); const st0 = await state();
    const to = async (mode, rel, sup) => { let st = await state(); if (st.mode !== mode && mode === 'terrain') await act('T'); st = await state();
      if (mode === 'political'){ if (st.mode !== 'political') await act('P'); st = await state(); if (st.rel !== rel) await act('R'); st = await state(); if (st.sup !== sup) await act('U'); } await settle(); };
    await to('political', false, false); await shot('mode-political'); await to('terrain'); await shot('mode-terrain');
    await to('political', true, false); await shot('overlay-relations'); await to('political', false, true); await shot('overlay-supply'); await to('political', true, true); await shot('overlay-both');
    await to('political', st0.rel, st0.sup); }

  // (P) every ordered pair of the 4 actions (16, a circuit through all of them), each followed by a zoom and sometimes a pan, the clock at 8x between checks
  if (!QUICK && on('P')){ const out = {}; for (const a of ACTS) out[a] = [...ACTS]; const st = ['P'], seq = [];   // (an Euler circuit of the 16 ordered pairs, Hierholzer)
    while (st.length){ const v = st[st.length - 1]; if (out[v].length) st.push(out[v].shift()); else seq.push(st.pop()); } seq.reverse();
    const used = new Set(seq.slice(1).map((b, i) => seq[i] + b));
    checks.pairsN = used.size; if (used.size !== 16) fail('pairs: circuit', used.size);
    await setView(home[0], home[1], Z[0]); await act('P'); await settle(); let zi = 0, dir = 1;
    for (let i = 1; i < seq.length; i++){ await clock(4); await act(seq[i]); await p.waitForTimeout(30); zi += dir; if (zi === 2 || zi === 0) dir = -dir; await zoom(Z[zi], i % 3 === 0);
      if (i % 4 === 0) await drag(i % 8 ? 140 : -160, i % 8 ? 60 : -50);
      await check(seq[i - 1] + '>' + seq[i] + ' z' + Z[zi], 'pairs'); } }

  // (F) fast: random actions 0-50 ms apart with zooms, drags, the clock at 8x and captures near the view (partial redraws)
  if (on('F')) { const owners = await p.evaluate(() => { const im = window.__im, S = im.S, G = im.G; return G.P.filter(P => !P.sea && S.owner[P.id] === 0 && P.nbs.some(q => S.owner[q] !== 0 && !G.P[q].sea)).slice(0, 40).map(P => P.id); });
    for (const s of Z){ await setView(home[0], home[1], s); await settle(); await clock(4);
      for (let i = 0; i < (QUICK ? 20 : 50); i++){ const r = rnd(); await act(ACTS[Math.floor(rnd()*ACTS.length)]);
        if (r < 0.2) await zoom(s*(rnd() < 0.5 ? 1.6 : 0.62), true); else if (r < 0.3) await zoom(s, true); else if (r < 0.4) await drag((rnd() - 0.5)*300, (rnd() - 0.5)*200);
        else if (r < 0.55){ const q = owners[Math.floor(rnd()*owners.length)]; await p.evaluate(q => { const im = window.__im, S = im.S, G = im.G, P = G.P[q], o = P.nbs.map(n => S.owner[n]).find(o => o !== 0 && o >= 0); window.__mmO = window.__mmO || {}; if (!(q in window.__mmO)) window.__mmO[q] = S.owner[q]; S.owner[q] = S.owner[q] === 0 && o != null ? o : window.__mmO[q]; im.geoDirty(); }, q); }
        await p.waitForTimeout(Math.floor(rnd()*51)); }
      await zoom(s); await check('fast z' + s, 'fast'); }
    await p.evaluate(() => { const im = window.__im, S = im.S; for (const q in (window.__mmO || {})) S.owner[q] = window.__mmO[q]; window.__mmO = {}; im.geoDirty(); im.redraw(); }); await settle(); }

  // (W) the wrap seam: views either side of the map's east-west seam (Alaska / Chukotka)
  if (on('W')) { const X0 = await p.evaluate(() => window.__im.wrap.X0), y = await p.evaluate(() => { const P = window.__im.G.P.find(P => P.cityName === 'Anchorage'); return P ? P.y : 300; });
    for (const s of [Z[0]*1.4, Z[1], Z[2]]){ await setView(X0 + 2, y, s); await settle();
      for (const a of QUICK ? ['R', 'T'] : ['R', 'T', 'P']){ await act(a); await zoom(s*1.5); await drag(PHONE ? 120 : 260, 0); await zoom(s); await check('seam ' + a + ' z' + s, 'wrap'); } } }

  // (M) memory flat: the switching workload (the owner's sequence with zooms across the bands at home) run twice more once everything above
  // has warmed the bounded caches (town masks and bakes, ground and detail tiles, the fade pool: fix-black's budgets): the live canvas pixels
  // after it against before it, both measured idle (the fade pool let go) with the same mode and overlays. The growth from the warm-up start
  // (new places visited fill those caches up to their budgets) is reported, not judged
  if (on('M')) { const idle = async () => { await setView(home[0], home[1], Z[1]); let st = await state(); if (st.mode !== 'political') await act('P'); st = await state(); if (st.rel) await act('R'); st = await state(); if (!st.sup) await act('U');
      await settle(); await p.waitForTimeout(5000); const m = await mem(); m.caches = await p.evaluate(() => window.__im.gfx ? window.__im.gfx.caches() : null); return m; };
    const m1 = await idle(); checks.memWarm = m1; log('mem warm ' + JSON.stringify(m1));
    for (let r = 0; r < 2; r++) for (const a of ['R', 'U', 'T', 'P', 'R', 'U']){ await act(a); await p.waitForTimeout(60); await zoom(Z[2]); await zoom(Z[0]); await zoom(Z[1]); }
    const m2 = await idle(); checks.memEnd = m2; log('mem end ' + JSON.stringify(m2));
    if (m2.mpx > m1.mpx*1.08 + 2 || m2.n > m1.n*1.1 + 50) fail('memory: canvases grew with repeated switching', {warm:m1, end:m2});
    if (m2.ovlMpx > m2.layerMpx + 0.1) fail('memory: the overlay canvas is bigger than the layer', m2);
    if (m0.heapMB != null && m2.heapMB > m1.heapMB*1.3 + 20) fail('memory: JS heap grew with repeated switching', {warm:m1, end:m2}); }

  checks.errors = errors; if (errors.length) fail('errors', errors.slice(0, 5));
  const summ = {}; for (const k of ['owner', 'pairs', 'fast', 'wrap', 'gfx']) if (checks[k]) summ[k] = {n:checks[k].length, worstBase:Math.max(...checks[k].map(r => r.share)), worstOverlay:Math.max(...checks[k].map(r => r.ovl))};
  console.log(JSON.stringify({summary:summ, ui:checks.ui, noRebuild:checks.noRebuild, back:checks.back, gfxReset:checks.gfxReset, mem:{start:checks.memStart, warm:checks.memWarm, end:checks.memEnd}, game:checks.game, secs:Math.round((Date.now() - t0)/1000), fails, errors}, null, 1));
  if (process.env.DUMP) console.log(JSON.stringify(checks));
  await b.close(); process.exit(fails.length ? 1 : 0); })().catch(e => { console.error(e); process.exit(1); });
