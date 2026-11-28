// PATROL LOOP screenshots and clips (owner 2026-11-28: "make its flight loop much smaller: a small, slow orbit close to the centre of the
// patrol area, easy to tap"). Browser, after bash tools/mkpage.sh in the tree whose page is shot:
//   node .test/patrol-loop-shots.js <page.html> <label> <outdir> [phone|desk|both] [clip]
// label names the files (<outdir>/<label>-<phone|desk>-<wing>-<zoom>.png), so a master page and a branch page shot with this script give
// pairs with the same camera. Russia plays (nations world); three wings fly from Moscow: its Air Superiority Fighter on Patrol, a Strike
// Fighter on Patrol (its Patrol button, rules/air.js jetPatrol) and an AWACS on its Orbit, each over its own province of Russia (and, for the
// report, a Maritime Patrol Aircraft hunting over a sea zone off Saint Petersburg). For each wing at the play zoom (hexPx 34 phone, 44 desktop)
// and the closest zoom (hexPx 240):
//   <wing>-<play|close>.png       the map, the game running at 1x
//   <wing>-<play|close>-path.png  the same with the drawn plane's path over 8 s (magenta) and the rules' sight ring (cyan: the patrol's 200 km,
//                                 the AWACS's radar range, the MPA's sea search) drawn over it by the script, so a still shows the loop
// and the plane's farthest distance from the patrol point in screen px at each zoom goes to <label>-log.txt.
// clip (desktop only): <outdir>/<label>-<wing>-clip.webm.json holds the times; the video <label>-video.webm (the caller cuts it with ffmpeg):
// for each wing 4 s at the play zoom and 4 s at the closest, the game at 8x.
const { chromium, devices } = require('playwright'); const path = require('path'), fs = require('fs'), pickNation = require('./pick-nation.js');
const PAGE = path.resolve(process.argv[2]), LABEL = process.argv[3], OUT = path.resolve(process.argv[4]), MODE = process.argv[5] || 'both', CLIP = process.argv[6] === 'clip';
fs.mkdirSync(OUT, { recursive: true });
const LOGF = path.join(OUT, `${LABEL}-log.txt`); const log = (...a) => { const t = [LABEL, ...a].join(' '); console.log(t); fs.appendFileSync(LOGF, t + '\n'); };
async function run(phone){
  const tag = phone ? 'phone' : 'desk', b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), clip = CLIP && !phone;
  const dev = phone ? { ...devices['iPhone 14 Pro'] } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }; delete dev.defaultBrowserType;
  const ctx = await b.newContext({ ...dev, ...(clip ? { recordVideo: { dir: OUT, size: { width: 1440, height: 900 } } } : {}) }), t0 = Date.now();
  const p = await ctx.newPage(), errors = []; p.setDefaultTimeout(20000); p.on('pageerror', e => errors.push(e.message));
  await p.goto('file://' + PAGE + '?start=nations'); await p.waitForSelector('[data-act="pick"]', { timeout: 60000 }); await p.waitForTimeout(800);
  await pickNation(p, 'Russia'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  await p.click('[data-act="tip-skip"]', { timeout: 1500 }).catch(() => {});
  // the scene (the same in every build: plain rules calls)
  const sc = await p.evaluate(() => { const im = window.__im, S = im.S, G = im.G; S.speed = 0; document.querySelectorAll('.toast').forEach(t => t.remove());
    const asf = S.armies.find(x => x.owner === 0 && x.air && x.u.asf), cap = asf.air.base, C = G.P[cap];
    const jet = im.addArmy(0, cap, { jet: 2 }); jet.air = { base: cap, cd: 0 }; jet.m = 80;
    const awacs = im.addArmy(0, cap, { awacs: 1 }); awacs.air = { base: cap, cd: 0 }; awacs.m = 80;
    const mpa = im.addArmy(0, cap, { mpa: 1 }); mpa.air = { base: cap, cd: 0 }; mpa.m = 80; asf.air.cd = 0;
    // three provinces of Russia 30 to 70 world px from Moscow, at least 45 apart; the MPA over the sea zone nearest Saint Petersburg
    const L = G.P.filter(P => !P.sea && S.owner[P.id] === 0 && P.id !== cap && !S.bld[P.id].air).map(P => [P, Math.hypot(P.x - C.x, P.y - C.y)]).filter(q => q[1] > 30 && q[1] < 70).sort((x, y) => x[1] - y[1]).map(q => q[0]);
    const pick = []; for (const P of L){ if (pick.every(Q => Math.hypot(P.x - Q.x, P.y - Q.y) > 45)) pick.push(P); if (pick.length === 3) break; }
    const spb = G.P.find(P => (P.cityName || P.name) === 'Saint Petersburg'), sea = G.P.filter(P => P.sea && P.nbs.includes(spb.id)).sort((a, b) => a.id - b.id)[0];
    const W = [['asf', asf, pick[0]], ['jet', jet, pick[1]], ['awacs', awacs, pick[2]], ['mpa', mpa, sea]], out = {};
    for (const [k, a, T] of W){ const ok = k === 'jet' ? !!(a.fly = { tgt: T.id, kind: 'patrol', ph: 'out', t: 0, hrs: 0 }) : im.orderAir(a, T.id);   /* (the Strike Fighter: as its Patrol button's order, rules/air.js orderAir with want 'patrol') */ out[k] = { id: a.id, ok, T: T.id, name: T.cityName || T.name, tx: T.x, ty: T.y, kind: a.fly && a.fly.kind }; }
    for (let i = 0; i < 16 && W.some(w => w[1].fly && w[1].fly.ph === 'out'); i++) im.tick();
    for (const [k, a] of W){ out[k].ph = a.fly && a.fly.ph; if (a.fly) a.fly.hrs = 12; im.VW.delete(a.id); }   // (drawn afresh: on station at once)
    return out; });
  log(tag, 'scene', JSON.stringify(sc));
  const keep = () => p.evaluate(ids => { for (const id of ids){ const a = window.__im.S.armies.find(q => q.id === id); if (a && a.fly && a.fly.ph !== 'out') a.fly.hrs = 12; } }, Object.values(sc).map(w => w.id));
  const center = (w, hp) => p.evaluate(([x, y, hp]) => { const im = window.__im, v = im.view, s = hp/12, r = document.getElementById('map').getBoundingClientRect(); v.s = s; v.x = r.width/2 - x*s; v.y = r.height*0.45 - y*s; im.redraw(); }, [w.tx, w.ty, hp]);
  const settle = () => p.waitForFunction(() => !window.__im.mapBusy || !window.__im.mapBusy(), null, { timeout: 20000 }).catch(() => {});
  const clean = () => p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const k = document.querySelector('[data-act="tip-skip"]'); if (k) k.click(); window.__im.clearSel && window.__im.clearSel(); });
  // the drawn plane's screen spots for ms (relative to the patrol point's screen spot)
  const sample = (w, ms) => p.evaluate(([id, tx, ty, ms]) => new Promise(res => { const pts = [], t0 = performance.now(); const f = () => { const im = window.__im, v = im.VW.get(id);
    if (v){ const a = im.toScreen(v.x, v.y), c = im.toScreen(tx, ty); pts.push([a[0], a[1], a[0] - c[0], a[1] - c[1], v.stage]); } if (performance.now() - t0 < ms) requestAnimationFrame(f); else res(pts); }; f(); }), [w.id, w.tx, w.ty, ms]);
  const ringKm = { asf: 200, jet: 200 };
  const overlay = (w, k, pts) => p.evaluate(([pts, tx, ty, km, k]) => { const im = window.__im, r = document.getElementById('map').getBoundingClientRect(), o = document.createElement('canvas'); o.id = 'pl-ov';
    o.width = r.width; o.height = r.height; o.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;pointer-events:none;z-index:5`; document.body.appendChild(o);
    const c = o.getContext('2d'), [cx, cy] = im.toScreen(tx, ty), s = im.view.s, KMW = 12*Math.sqrt(3)/180;
    c.strokeStyle = 'rgba(60,220,255,.9)'; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.arc(cx, cy, km*KMW*s, 0, 7); c.stroke(); c.setLineDash([]);
    c.strokeStyle = 'rgba(255,60,220,.95)'; c.lineWidth = 2; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy, 3, 0, 7); c.fill();
    c.font = '600 13px sans-serif'; c.fillStyle = '#fff'; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 3; const t = `${k}: drawn path 8 s (magenta), sight range ${km} km (cyan)`; c.strokeText(t, 12, r.height - 14); c.fillText(t, 12, r.height - 14); }, [pts, w.tx, w.ty, ringKm[k] || (k === 'awacs' ? 500 : 400), k]);
  const awKm = await p.evaluate(() => { try { return window.__im.air.visibleSet().locs.map(s => Math.round(s[4]/(12*Math.sqrt(3)/180))); } catch (e){ return null; } }); log(tag, 'radar/sea ranges (km)', JSON.stringify(awKm));
  const shot = n => p.screenshot({ path: path.join(OUT, `${LABEL}-${tag}-${n}.png`) });
  const play = phone ? 34 : 44, ZC = 240, res = {};
  for (const k of ['asf', 'jet', 'awacs', 'mpa']){ const w = sc[k]; if (!w.ok){ log(tag, k, 'not sent'); continue; }
    for (const [zn, hp] of [['play', play], ['close', ZC]]){
      await keep(); await clean(); await p.evaluate(() => { window.__im.S.speed = 1; }); await center(w, hp); await p.waitForTimeout(900); await settle(); await center(w, hp); await p.waitForTimeout(1500);
      await shot(`${k}-${zn}`);
      const pts = await sample(w, 8000), on = pts.filter(q => q[4] === 'over'), dmax = on.length ? Math.max(...on.map(q => Math.hypot(q[2], q[3]))) : null;
      let len = 0; for (let i = 1; i < on.length; i++) len += Math.hypot(on[i][0] - on[i - 1][0], on[i][1] - on[i - 1][1]);
      res[`${k}-${zn}`] = { hexPx: hp, maxPx: dmax && Math.round(dmax), pxPerSec: +(len/8).toFixed(1), frames: on.length };
      await overlay(w, k, on); await shot(`${k}-${zn}-path`); await p.evaluate(() => document.getElementById('pl-ov').remove()); } }
  log(tag, 'drawn plane from the patrol point (screen px, 8 s at 1x)', JSON.stringify(res));
  if (clip){ const segs = [];
    for (const k of ['asf', 'jet', 'awacs']){ const w = sc[k];
      for (const [zn, hp] of [['play', 44], ['close', ZC]]){ await keep(); await clean(); await p.evaluate(() => { window.__im.S.speed = 4; }); await center(w, hp); await p.waitForTimeout(600); await settle(); await center(w, hp);
        const a = Date.now() - t0; await p.waitForTimeout(4000); segs.push({ k, zn, a, b: Date.now() - t0 }); } }
    fs.writeFileSync(path.join(OUT, `${LABEL}-clip.json`), JSON.stringify(segs)); }
  await p.evaluate(() => { window.__im.S.speed = 0; });
  log(tag, 'page errors', JSON.stringify(errors.slice(0, 3)));
  const vid = clip ? p.video() : null; await ctx.close(); await b.close();
  if (vid){ const f = await vid.path(), to = path.join(OUT, `${LABEL}-video.webm`); fs.renameSync(f, to); log('video', to); } }
(async () => { if (MODE !== 'desk') await run(true); if (MODE !== 'phone') await run(false); })().catch(e => { console.error(e); process.exit(1); });
