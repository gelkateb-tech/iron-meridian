#!/usr/bin/env node
// Tripo test: the game at Ankara with ?tripo=1, the Tripo units next to today's units, on desktop (1440 x 900) and phone (390 x 844),
// device scale 2. bash tools/mkpage.sh first. Pictures to tripo-out/show/shots/, clips (webm, then mp4 with ffmpeg) to tripo-out/show/clips/.
//   node tools/tripo-shots.js
// Forces (all the player's, Turkey; every other force of the player removed; the clock stopped at noon, fog off):
//   Eskisehir: today's tank        Ankara: the Tripo tank
//   Bolu: today's rifle squad      Karabuk: the Tripo squad (NATO, Turkey's doctrine)
//   Kastamonu, Kirikkale, Aksaray, Konya: the Tripo squad in the China, East, Europe and Export colours
// Zooms: play (view.s 5: the map shows counters, no models), near (view.s 12: models just in), close (view.s 20, the closest).
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'tripo-out/show'), SH = path.join(OUT, 'shots'), CL = path.join(OUT, 'clips'), TMP = path.join(ROOT, '.test/tripo-video');
const pickNation = require(path.join(ROOT, '.test/pick-nation.js'));
for (const d of [SH, CL, TMP]) fs.mkdirSync(d, { recursive: true });
// the test page reads the sheets next to it
fs.rmSync(path.join(ROOT, '.test/tripo-out'), { recursive: true, force: true });
fs.mkdirSync(path.join(ROOT, '.test/tripo-out/show'), { recursive: true });
fs.cpSync(path.join(OUT, 'game'), path.join(ROOT, '.test/tripo-out/show/game'), { recursive: true });
const FORCES = [
  { at: 1160, u: { tank: 1 }, tri: false, label: "Today's tank" },
  { at: 1110, u: { tank: 1 }, tri: true, label: 'Tripo tank' },
  { at: 1109, u: { inf: 1 }, tri: false, label: "Today's squad" },
  { at: 1078, u: { inf: 1 }, tri: true, doc: 'nato', label: 'Tripo squad (NATO)' },
  { at: 1048, u: { inf: 1 }, tri: true, doc: 'china', label: 'China' },
  { at: 1161, u: { inf: 1 }, tri: true, doc: 'east', label: 'East' },
  { at: 1215, u: { inf: 1 }, tri: true, doc: 'europe', label: 'Europe' },
  { at: 1213, u: { inf: 1 }, tri: true, doc: 'export', label: 'Export' }];
const DEV = { desk: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, isMobile: false, hasTouch: false },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
const QUICK = !!process.env.TRIPO_QUICK;   // (a quick look: desktop, close zoom, no clip)
const ZOOM = QUICK ? { close: 20 } : { play: 5, near: 12, close: 20 };
const errors = [];
async function open(b, dk, video) {
  const ctx = await b.newContext({ ...DEV[dk], ...(video ? { recordVideo: { dir: TMP, size: DEV[dk].viewport } } : {}) }), t0 = Date.now(), p = await ctx.newPage();
  p.on('pageerror', e => errors.push(dk + ': ' + e.message)); p.on('console', m => { if (/troop models|tripo/i.test(m.text())) console.log('console:', m.text().slice(0, 300)); });
  await p.goto('file://' + path.join(ROOT, '.test/page.html') + '?tripo=1'); await p.waitForTimeout(800);
  await p.click('[data-act="pickscn"][data-k="world64"]'); await pickNation(p, 'Turkey'); await p.click('[data-act="begin"]'); await p.waitForTimeout(800);
  if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 90000 }); await p.waitForTimeout(1200);
  await p.waitForFunction(() => window.TRIPO_META && window.U3D.mapMeta('tri-tank') && window.U3D.map('tri-tank'), null, { timeout: 60000 });
  await p.evaluate(F => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im, S = im.S; S.speed = 0; im.SET.tipsOff = true; im.SET.saver = false; DEV.reveal = true; S.sunOff = 0; S.hour = 227*24 + Math.round(((12 - 32.86/15) + 48) % 24);   // (local noon at Ankara, as tools/road-shots.js does)
    for (let i = S.armies.length - 1; i >= 0; i--) if (S.armies[i].owner === 0) S.armies.splice(i, 1);   // (the player is nation 0; removed in place, the rules keep indexes of this list)
    window.TRIPO_IDS = new Set(); window.TRIPO_DOC = {}; window.TRIPO_FORCE = {}; window.TRIPO_ANG = {}; window.TRIPO_TF = [];
    for (const f of F) { const a = im.addArmy(0, f.at, f.u); window.TRIPO_TF.push(a.id); if (f.tri) TRIPO_IDS.add(a.id); if (f.doc) TRIPO_DOC[a.id] = f.doc; }
    im.air.visibleSet(); im.redraw(); }, FORCES);
  return { ctx, p, t0 };
}
async function aim(p, s, cx) {   // the camera on Ankara (cx: the share of the width it stands at), labels over each force
  await p.evaluate(([s, cx, F]) => { const im = window.__im, G = im.G, v = im.view, r = document.getElementById('map').getBoundingClientRect(), P = G.P[1110], sd = document.getElementById('side'), q = sd && sd.offsetParent ? sd.getBoundingClientRect() : null, mw = q && q.width < r.width * 0.6 && q.left > r.left + r.width * 0.4 ? q.left - r.left : r.width;
    v.s = s; v.x = mw * cx - (P.x - 4) * s; v.y = r.height * 0.5 - (P.y - (s >= 20 ? 10 : 3)) * s;   // (a little north and west of Ankara: the squads at Bolu and Karabuk in view) im.redraw();
    document.querySelectorAll('.trilab').forEach(e => e.remove());
    if (s < 11) return;
    F.forEach((f, i) => { const a = im.S.armies.find(a => a.id === TRIPO_TF[i]), wp = a ? im.armyPos(a) : null, Q = G.P[f.at], [x, y] = wp ? im.toScreen(wp[0] ?? wp.x, wp[1] ?? wp.y) : im.toScreen(Q.x, Q.y), d = document.createElement('div'); d.className = 'trilab'; d.textContent = f.label;
      d.style.cssText = `position:fixed;left:${r.left + x}px;top:${r.top + y + 26 * s / 20}px;transform:translateX(-50%);z-index:99999;pointer-events:none;font:600 ${s >= 20 ? 13 : 11}px system-ui,sans-serif;color:#fff;background:${f.tri ? 'rgba(170,60,20,.85)' : 'rgba(20,40,70,.85)'};padding:2px 6px;border-radius:3px;white-space:nowrap`;
      document.body.appendChild(d); }); }, [s, cx, FORCES]);
  for (let i = 0, ok = 0; i < 200 && ok < 3; i++) { await p.waitForTimeout(150); ok = await p.evaluate(() => { window.__im.redraw(); return !window.__im.mapBusy(); }) ? ok + 1 : 0; }
  await p.waitForTimeout(500);
}
const mode = (p, m) => p.evaluate(m => { TRIPO_TF.forEach((id, i) => { TRIPO_FORCE[id] = m ? (i < 2 ? (m === 'move' ? 'drive' : 'fire') : (m === 'move' ? 'walk' : 'fire')) : undefined; }); window.__im.redraw(); }, m);
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), list = [];
  for (const dk of QUICK ? ['desk'] : ['desk', 'phone']) {
    const { ctx, p } = await open(b, dk, false), cx = dk === 'phone' ? 0.5 : 0.45;
    for (const [zn, s] of Object.entries(ZOOM)) for (const m of zn === 'play' ? [null] : [null, 'move', 'fire']) {
      await aim(p, s, cx); await mode(p, m); await p.waitForTimeout(400);
      if (QUICK && process.env.TRIPO_DEBUG) console.log(JSON.stringify(await p.evaluate(() => { const A = U3D.map('tri-sol-nato'), H = U3D.map('tri-sol-nato', 1); return { mid: A && { w: A.w, h: A.h, cols: A.cols, ppm: A.ppm, nw: A.cv.naturalWidth, nh: A.cv.naturalHeight, ox: A.ox }, hi: H && { w: H.w, cols: H.cols, ppm: H.ppm, nw: H.cv.naturalWidth }, meta: Object.keys(U3D.mapMeta('tri-sol-nato')) }; })));
      const n = `ankara-${dk}-${zn}${m ? '-' + m : ''}.jpg`; await p.screenshot({ path: path.join(SH, n), type: 'jpeg', quality: 88 }); list.push(n); console.log(n); }
    // speed: the time to draw a frame at the close zoom, Tripo sheets on and off (100 frames, all moving)
    await aim(p, 20, cx); await mode(p, 'move');
    const perf = await p.evaluate(async () => { const run = async () => { let n = 0; const t0 = performance.now(); await new Promise(res => { const f = () => { window.__im.redraw(); n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); }); return +((performance.now() - t0) / n).toFixed(1); };
      const on = await run(); const keep = window.TRIPO_IDS; window.TRIPO_IDS = new Set(); const off = await run(); window.TRIPO_IDS = keep; return { ms_per_frame_tripo: on, ms_per_frame_today: off, note: 'headless, software graphics, this machine; a phone is slower' }; });
    fs.writeFileSync(path.join(SH, `speed-${dk}.json`), JSON.stringify(perf)); console.log(dk, perf);
    await ctx.close(); if (QUICK) continue;
    // the clip: move 4 s (the tank turns once round), fire 4 s, at the close zoom
    const v = await open(b, dk, true);
    await aim(v.p, 20, cx); await v.p.waitForTimeout(600); await mode(v.p, 'move'); const ss = (Date.now() - v.t0) / 1000;
    const id = await v.p.evaluate(() => TRIPO_TF[1]);
    for (let i = 0; i <= 40; i++) { await v.p.evaluate(([id, a]) => { TRIPO_ANG[id] = a; window.__im.redraw(); }, [id, i / 40 * Math.PI * 2]); await v.p.waitForTimeout(100); }
    await v.p.evaluate(id => { delete TRIPO_ANG[id]; }, id); await mode(v.p, 'fire'); await v.p.waitForTimeout(4000);
    const vp = await v.p.video().path(); await v.ctx.close();
    const mp4 = path.join(CL, `ankara-${dk}-close.mp4`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', ss.toFixed(2), '-i', vp, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-movflags', '+faststart', mp4]);
    console.log(mp4, fs.statSync(mp4).size);
  }
  await b.close();
  fs.writeFileSync(path.join(SH, 'list.json'), JSON.stringify(list));
  if (errors.length) { console.log('page errors:', errors.slice(0, 8)); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
