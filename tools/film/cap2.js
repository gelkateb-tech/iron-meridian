// Deterministic film capture for the scan look and the patrol loop (no game code changed).
//   node cap.js <job.json>
// A job opens ONE page (tree, desk|phone, scan on/off, scene) with a virtual frame driver (VF below), then for each shot: pauses the game,
// sets the camera so the target sits at the crop's centre, steps frames until the map has settled, runs the game at 1x, pre-rolls 0.6 s,
// then captures secs*30 frames, ONE game frame of exactly 1/30 s per video frame (the game clock, the drawn planes and the scan look's own
// clock FXQ.gt all advance from the rAF timestamps), each frame a 2x-DPR JPEG of the crop piped straight into ffmpeg (no frames on disk).
const { chromium, devices } = require('playwright'); const path = require('path'), fs = require('fs'), cp = require('child_process');
const J = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), SV = __dirname, OUTD = path.join(SV, 'shots'); fs.mkdirSync(OUTD, { recursive: true });
const TREES = { sc: '/home/user/iron-meridian-sc/.test', rcn: path.join(SV, 'rcn/.test'), pl: '/home/user/iron-meridian-pl/.test', pre: path.join(SV, 'pre/.test') };
const T0 = Date.UTC(2026, 10, 28, 12, 0, 0), FPS = 30;
const seedJs = sd => { let a = sd >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; };
// the frame driver (init script, before the game's scripts): requestAnimationFrame is taken over. Until __vman(true) a real rAF loop drives
// it (natural time). After, only __vstep(ms) runs a frame: the callbacks get a virtual timestamp V advancing exactly ms per step, and
// performance.now() returns V plus the real time spent in the step capped at 25 ms (so the game's own time budgets still end, and it never
// passes the next frame's V: monotonic). Workers and timers keep real time (tile and city bakes finish between steps).
const VF = () => { const raf0 = window.requestAnimationFrame.bind(window), pn0 = performance.now.bind(performance), q = new Map(); let id = 0, man = false, V = 0, R = 0;
  const run = t => { const cbs = [...q.values()]; q.clear(); for (const cb of cbs){ try { cb(t); } catch (e){ setTimeout(() => { throw e; }); } } return cbs.length; };
  window.requestAnimationFrame = cb => { q.set(++id, cb); return id; }; window.cancelAnimationFrame = i => { q.delete(i); };
  performance.now = () => man ? V + Math.min(pn0() - R, 25) : pn0();
  const loop = t => { if (man) return; run(pn0()); raf0(loop); }; raf0(loop);
  window.__vman = () => { if (man) return; V = pn0(); R = pn0(); man = true; };
  window.__vstep = ms => { V += ms; R = pn0(); return run(V); }; };
const HIDE = '#ilegend,#hint,#ftip,.toast{display:none!important}';   // (UI legend, the paused hint, first-time tips, toasts: not the map)
const log = (...a) => { const s = `[${J.name}] ` + a.join(' '); console.log(s); fs.appendFileSync(path.join(SV, 'cap2.log'), s + '\n'); };
const phone = J.dev === 'phone';
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const opt = phone ? { ...devices['iPhone 14 Pro'] } : { viewport: { width: (J.vp || [1900])[0], height: (J.vp || [0, 1150])[1] }, deviceScaleFactor: 2 }; delete opt.defaultBrowserType;
  const ctx = await b.newContext(opt); await ctx.addInitScript(seedJs, 12345); await ctx.addInitScript(VF); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  p.setDefaultTimeout(120000);
  const url = 'file://' + path.join(TREES[J.tree], 'page.html') + '?start=nations' + (J.scan === false ? '&scan=0' : '');
  let sc;
  if (J.scene === 'scan'){ sc = await require('/home/user/iron-meridian-sc/.test/scan-scene.js').open(p, url); }
  else if (J.scene === 'solo'){ // France at peace, nothing added but the job's extra units (J.extra): one scanner on its own
    const pickNation = require('/home/user/iron-meridian-sc/.test/pick-nation.js');
    await p.goto(url); await p.waitForSelector('[data-act="pick"]', { timeout: 90000 }); await p.waitForTimeout(600);
    await pickNation(p, 'France'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
    await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 90000 }); await p.waitForTimeout(1200);
    await p.evaluate(() => { const k = document.querySelector('[data-act="tip-skip"]'); if (k) k.click(); window.__im.S.speed = 0; });
    sc = { ids: {}, pts: {} }; }
  else { // the patrol-loop scene (.test/patrol-loop-shots.js on branch patrol-loop): Russia; ASF, Strike Fighter and AWACS on station over provinces near Moscow
    const pickNation = require('/home/user/iron-meridian-pl/.test/pick-nation.js');
    await p.goto(url); await p.waitForSelector('[data-act="pick"]', { timeout: 90000 }); await p.waitForTimeout(800);
    await pickNation(p, 'Russia'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
    await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 90000 }); await p.waitForTimeout(1500);
    await p.click('[data-act="tip-skip"]', { timeout: 1500 }).catch(() => {});
    sc = await p.evaluate(() => { const im = window.__im, S = im.S, G = im.G; S.speed = 0;
      const asf = S.armies.find(x => x.owner === 0 && x.air && x.u.asf), cap = asf.air.base, C = G.P[cap];
      const jet = im.addArmy(0, cap, { jet: 2 }); jet.air = { base: cap, cd: 0 }; jet.m = 80;
      const awacs = im.addArmy(0, cap, { awacs: 1 }); awacs.air = { base: cap, cd: 0 }; awacs.m = 80; asf.air.cd = 0;
      const L = G.P.filter(P => !P.sea && S.owner[P.id] === 0 && P.id !== cap && !S.bld[P.id].air).map(P => [P, Math.hypot(P.x - C.x, P.y - C.y)]).filter(q => q[1] > 30 && q[1] < 70).sort((x, y) => x[1] - y[1]).map(q => q[0]);
      const pick = []; for (const P of L){ if (pick.every(Q => Math.hypot(P.x - Q.x, P.y - Q.y) > 45)) pick.push(P); if (pick.length === 3) break; }
      const W = [['asf', asf, pick[0]], ['jet', jet, pick[1]], ['awacs', awacs, pick[2]]], ids = {}, pts = {}, ok = {};
      for (const [k, a, T] of W){ ok[k] = k === 'jet' ? !!(a.fly = { tgt: T.id, kind: 'patrol', ph: 'out', t: 0, hrs: 0 }) : im.orderAir(a, T.id); ids[k] = a.id; pts[k] = [T.x, T.y]; }
      for (let i = 0; i < 16 && W.some(w => w[1].fly && w[1].fly.ph === 'out'); i++) im.tick();
      for (const [k, a] of W){ ok[k] = ok[k] && a.fly && a.fly.ph; if (a.fly) a.fly.hrs = 9999; im.VW.delete(a.id); }
      return { ids, pts, ok }; });
  }
  if (J.extra){ const ex = await p.evaluate(E => { const im = window.__im, S = im.S, G = im.G, cap = S.nations[0].capital, ids = {}, pts = {};
      const prov = (lon, lat, sea) => { const [x, y] = im.wx.at(lon, lat); let best = -1, bd = 1e9; for (const P of G.P){ if (!!P.sea !== !!sea) continue; const d = Math.hypot(P.x - x, P.y - y); if (d < bd){ bd = d; best = P.id; } } return best; };
      for (const e of E){ const T = e.pid ?? prov(e.lonlat[0], e.lonlat[1], e.sea), a = im.addArmy(0, e.fly ? cap : T, e.u); a.tag = 'scan';
        if (e.fly){ a.air = { base: cap, cd: 0 }; a.fly = Object.assign({ t: 0, hrs: 9999, tgt: T }, e.fly); pts[e.key] = [G.P[T].x, G.P[T].y]; } else pts[e.key] = im.armyPos(a);
        ids[e.key] = a.id; } im.redraw(0); return { ids, pts }; }, J.extra);
    Object.assign(sc.ids, ex.ids); Object.assign(sc.pts, ex.pts); }
  log('scene', JSON.stringify({ ids: sc.ids, ok: sc.ok }));
  await p.addStyleTag({ content: HIDE });
  const clean = () => p.evaluate(() => { const k = [...document.querySelectorAll('[data-act="tip-skip"]')][0]; if (k) k.click(); document.querySelectorAll('.toast').forEach(t => t.remove()); });
  await clean();
  if (J.crowd) await p.evaluate(() => { const im = window.__im, S = im.S, G = im.G, cap = S.nations[0].capital, C = G.P[cap];
    const near = G.P.filter(P => !P.sea && S.owner[P.id] === 0 && Math.hypot(P.x - C.x, P.y - C.y) < 70).slice(0, 14);
    for (const P of near){ const a = im.addArmy(0, cap, { asf: 1 }); a.air = { base: cap, cd: 0 }; a.fly = { tgt: P.id, kind: 'patrol', ph: 'patrol', t: 0, hrs: 9999 }; }
    const land = G.P.filter(P => !P.sea && S.owner[P.id] === 0 && Math.hypot(P.x - C.x, P.y - C.y) < 50).slice(20, 26);
    for (const P of land) im.addArmy(0, P.id, { sam: 1, inf: 1 }); im.redraw(0); });
  await p.evaluate(() => window.__vman());
  const mapR = await p.evaluate(() => { const q = document.getElementById('map').getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; });
  log('map rect', JSON.stringify(mapR));
  const step = async ms => { for (let k = 0; k < Math.round(ms/33.333); k++) await p.evaluate(() => window.__vstep(100/3)); };   // (one game frame per 1/30 s step)
  const where = async at => { if (Array.isArray(at)) return at;                 // world point
    if (at.lonlat) return p.evaluate(q => window.__im.wx.at(q[0], q[1]), at.lonlat);
    if (at.dot) return p.evaluate(({ id, d }) => window.__im.uc.dot(id) || d, { id: sc.ids[at.dot], d: sc.pts[at.dot] });
    return sc.pts[at.pt]; };
  for (const S of J.shots){
    if (S.sel === undefined) await p.evaluate(() => window.__im.clearSel && window.__im.clearSel());
    await p.evaluate(() => { window.__im.S.speed = 0; });
    const W = await where(S.at), cx = S.cx ?? (phone ? mapR[0] + mapR[2]/2 : J.vp ? 535 : 740), cy = S.cy ?? (phone ? mapR[1] + mapR[3]/2 : J.vp ? 470 : 512), tof = S.toff || [0, 0], s = S.h/12;
    const setCam = () => p.evaluate(({ x, y, s, ox, oy }) => { const im = window.__im, v = im.view; im.v3c.centerOn(x, y, s); const c = document.getElementById('map'); v.x += ox - c.clientWidth/2; v.y += oy - c.clientHeight/2; im.redraw(0); }, { x: W[0], y: W[1], s, ox: cx + tof[0] - mapR[0], oy: cy + tof[1] - mapR[1] });
    await setCam();
    // settle: step 3 frames at a time (real pauses let the tile workers answer) until the map is idle, at least 2 s of page time
    let n = 0; const ts = Date.now(); for (; n < 40; n++){ const a = Date.now(); await step(100); await p.waitForTimeout(40); const busy = await p.evaluate(() => window.__im.mapBusy ? window.__im.mapBusy() : false);
      if (n < 3 || n % 10 === 0) log(S.name, 'settle', n, 'busy', busy, 'ms', Date.now() - a); if (n >= 12 && !busy) break; }
    log(S.name, 'settled in', n, 'steps,', ((Date.now() - ts)/1000).toFixed(0), 's');
    await setCam(); await clean();
    await p.evaluate(() => { const o = document.getElementById('cap-mk'); if (o) o.remove(); window.__capTr = []; });
    if (S.sel === 'now') await p.evaluate(id => window.__im.selectArmy(id), sc.ids[S.selKey]);
    if (S.sel === 'now') { await setCam(); }
    await p.evaluate(() => { window.__im.S.speed = 1; });
    await step(S.preroll || 600);   // pre-roll: the look's trails come back 250 ms after the view stops; the game is running at 1x
    await clean(); await setCam();
    await step(100);
    if (S.waitPh){ let k = 0; for (; k < 400; k++){ const ph = await p.evaluate(id => { const d = (window.__im.scan.drawn || []).find(q => q.id === id); return d ? d.ph : null; }, sc.ids[S.waitPh.key]);
        if (ph != null && ph >= S.waitPh.ph[0] && ph <= S.waitPh.ph[1]) break; await p.evaluate(() => window.__vstep(100/3)); } log(S.name, 'phase wait steps', k); }
    const OVC = { marker: S.marker ? { x: W[0], y: W[1], r: S.marker, label: S.markLabel || null } : null, trace: S.trace ? sc.ids[S.trace] : null, follow: S.follow ? { id: sc.ids[S.follow.key], text: S.follow.text, dx: S.follow.dx ?? 30, dy: S.follow.dy ?? -34 } : null };
    const overlay = () => p.evaluate(C => { const im = window.__im; if (!C.marker && C.trace == null && !C.follow) return null; let o = document.getElementById('cap-mk'); const r = document.getElementById('map').getBoundingClientRect();
      if (!o){ o = document.createElement('canvas'); o.id = 'cap-mk'; document.body.appendChild(o); o.width = r.width*2; o.height = r.height*2; o.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;pointer-events:none;z-index:30`; }
      const c = o.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, r.width, r.height); const Y = 'rgba(255,226,110,', out = {};
      const VW = im.VW || (im.cfx && im.cfx.VW);
      if (C.trace != null){ const v = VW && VW.get(C.trace); if (v) window.__capTr.push([v.x, v.y]); const T = window.__capTr; out.tr = T.length;
        if (T.length > 1){ c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); T.forEach((q, i) => { const [sx, sy] = im.toScreen(q[0], q[1]); i ? c.lineTo(sx, sy) : c.moveTo(sx, sy); });
          c.strokeStyle = 'rgba(10,12,16,.55)'; c.lineWidth = 4.5; c.stroke(); c.strokeStyle = 'rgba(255,70,200,.95)'; c.lineWidth = 2.4; c.stroke(); } }
      if (C.marker){ const [sx, sy] = im.toScreen(C.marker.x, C.marker.y); c.setLineDash([4, 3]); c.lineWidth = 3.6; c.strokeStyle = 'rgba(10,12,16,.6)'; c.beginPath(); c.arc(sx, sy, C.marker.r, 0, 7); c.stroke();
        c.lineWidth = 1.8; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke(); c.setLineDash([]);
        c.beginPath(); c.moveTo(sx - 6, sy); c.lineTo(sx + 6, sy); c.moveTo(sx, sy - 6); c.lineTo(sx, sy + 6); c.lineWidth = 3.4; c.strokeStyle = 'rgba(10,12,16,.6)'; c.stroke(); c.lineWidth = 1.6; c.strokeStyle = '#fff'; c.stroke();
        if (C.marker.label){ c.font = '600 13px Inter, sans-serif'; const tw = c.measureText(C.marker.label).width, lx = sx - tw/2, ly = sy + C.marker.r + 8; c.fillStyle = 'rgba(11,14,18,.72)'; c.fillRect(lx - 5, ly - 2, tw + 10, 19); c.fillStyle = '#fff'; c.fillText(C.marker.label, lx, ly + 13); } }
      if (C.follow){ const a = im.S.armies.find(q => q.id === C.follow.id), v = VW && VW.get(C.follow.id); let P = v ? [v.x, v.y] : (im.uc && im.uc.dot(C.follow.id)) || (a && im.armyPos(a));
        if (P){ const [sx, sy] = im.toScreen(P[0], P[1]); out.f = [Math.round(sx), Math.round(sy)]; c.font = '700 15px Inter, sans-serif'; const tw = c.measureText(C.follow.text).width, lx = sx + C.follow.dx, ly = sy + C.follow.dy;
          c.beginPath(); c.arc(sx, sy, 17, 0, 7); c.lineWidth = 3.6; c.strokeStyle = 'rgba(10,12,16,.55)'; c.stroke(); c.lineWidth = 1.8; c.strokeStyle = Y + '1)'; c.stroke();
          const ex = lx + (C.follow.dx >= 0 ? 0 : tw + 12), ey = ly + 10, d = Math.hypot(ex - sx, ey - sy) || 1; c.beginPath(); c.moveTo(sx + (ex - sx)/d*17, sy + (ey - sy)/d*17); c.lineTo(ex, ey); c.lineWidth = 1.8; c.stroke();
          c.fillStyle = 'rgba(11,14,18,.78)'; c.fillRect(lx, ly, tw + 12, 21); c.fillStyle = Y + '1)'; c.fillText(C.follow.text, lx + 6, ly + 16); } }
      return out; }, OVC);
    const busy = () => p.evaluate(() => window.__im.mapBusy ? window.__im.mapBusy() : false);
    let waits = 0, waitFrames = 0;
    const scr = await p.evaluate(({ x, y }) => window.__im.toScreen(x, y), { x: W[0], y: W[1] });
    const [cw, ch] = S.crop, clip = { x: cx - cw/2, y: cy - ch/2, width: cw, height: ch };
    const dbg = await p.evaluate(() => ({ sinceMv: Math.round(performance.now() - window.__im.rd.mv), vx: [window.__im.rd.vx, window.__im.view.x], d0: window.__im.scan ? JSON.stringify(window.__im.scan.drawn.find(q => q.t === 'awacs') || null).slice(0, 300) : 'no scan look in this build', hexPx: Math.round(window.__im.hexPx()), date: window.__im.S.day, drawn: (window.__im.scan && window.__im.scan.drawn || []).map(q => [q.t, Math.round(q.r), q.sel ? 1 : 0, q.anim ? 1 : 0]) }));
    log(S.name, 'target on screen', JSON.stringify(scr.map(Math.round)), 'want', cx - mapR[0], cy - mapR[1], 'settle steps', n, JSON.stringify(dbg));
    if (S.logDots){ const D = await p.evaluate(ks => ks.map(([k, id]) => { const im = window.__im, a = im.S.armies.find(q => q.id === id), P = (im.uc && im.uc.dot(id)) || (a && im.armyPos(a)); return [k, P ? im.toScreen(P[0], P[1]).map(Math.round) : null]; }), S.logDots.map(k => [k, sc.ids[k]]));
      log(S.name, 'dots (in the crop, css px)', JSON.stringify(D.map(([k, q]) => [k, q && [q[0] - clip.x + mapR[0], q[1] - clip.y + mapR[1]]])), 'drawn', JSON.stringify((await p.evaluate(() => window.__im.scan.drawn)).map(q => [q.t, q.x, q.y, q.r, q.cm ? 1 : 0]))); }
    const out = path.join(OUTD, S.name + '.mp4'), [OW, OH] = S.out, N = Math.round(S.secs*FPS);
    const ff = cp.spawn('/usr/bin/ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', `scale=${OW}:${OH}:flags=lanczos,format=yuv420p`,
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise(r => ff.on('close', r)); const tc = Date.now();
    for (let i = 0; i < N; i++){
      if (S.selAt != null && i === Math.round(S.selAt*FPS)){ await p.evaluate(id => window.__im.selectArmy(id), sc.ids[S.selKey]); await setCam(); }
      if (S.guard !== false){ let k = 0; while (k < 30 && await busy()){ await p.evaluate(() => window.__vstep(0)); await p.waitForTimeout(20); k++; } if (k){ waits += k; waitFrames++; } }
      const ovo = await overlay(); if (i === 0 || i === N - 1) log(S.name, 'overlay', i, JSON.stringify(ovo));
      const buf = await p.screenshot({ clip, type: 'jpeg', quality: 93, animations: 'allow', caret: 'initial' });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      await p.evaluate(() => window.__vstep(100/3));
      if (i % 30 === 29) await clean(); }
    ff.stdin.end(); const code = await done;
    log(S.name, 'frames', N, 'busy-wait frames', waitFrames, 'zero steps', waits, 'ffmpeg', code, 'real s', ((Date.now() - tc)/1000).toFixed(0)); }
  if (errs.length) log('page errors', JSON.stringify(errs.slice(0, 5)));
  await b.close(); })().catch(e => { console.error(e); fs.appendFileSync(path.join(SV, 'cap2.log'), `[${J.name}] FAIL ${e.stack}\n`); process.exit(1); });
