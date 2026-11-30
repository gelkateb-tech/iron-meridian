// ART OPTIONS C9 (tanks at the city camera) and C10 (jets in flight), owner notes 2026-11-30: screenshots of one scene in each option.
//   node .test/art-opt-mapart.js <page.html> <outdir> <label> [query] [desk|phone|both] [probe]
// query is added to the page's URL (e.g. "opt9=b&opt10=b"; "" for today's look). Turkey plays, the clock paused; a Strike Fighter wing on patrol over Ankara's
// northern neighbour (on station), and at Ankara a tank force standing in the city and four tank forces on the move (east, north, south, west-north-west). Shots (<outdir>/<c9|c10>-<label>-<desk|phone>-<play|close>.png): c9 on the tanks, c10 on the wing; play = hexPx 150 (the pictures
// show), close = the closest zoom (hexPx 240).
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), pickNation = require('./pick-nation.js');
const PAGE = path.resolve(process.argv[2]), OUT = process.argv[3], LABEL = process.argv[4], Q = process.argv[5] || '', MODE = process.argv[6] || 'both', PROBE = process.argv[7] === 'probe';
fs.mkdirSync(OUT, { recursive: true });
async function run(phone){
  const W = phone ? 393 : 1440, H = phone ? 852 : 900, tag = phone ? 'phone' : 'desk';
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: phone ? 3 : 1, hasTouch: phone, isMobile: phone });
  const p = await ctx.newPage(), errors = []; p.setDefaultTimeout(20000); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await p.goto('file://' + PAGE + '?start=nations' + (Q ? '&' + Q : '')); await p.waitForSelector('[data-act="pick"]', { timeout: 90000 }); await p.waitForTimeout(800);
  await pickNation(p, 'Turkey'); for (const k of ['begin', 'start']) for (let i = 0; i < 3; i++){ try { await p.click(`[data-act="${k}"]`, { timeout: 20000 }); break; } catch (e) { if (i === 2) throw e; await p.waitForTimeout(1000); } }
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  await p.click('[data-act="tip-skip"]', { timeout: 1500 }).catch(() => {});
  // a Strike Fighter wing on patrol north of the city: the clock runs until it is over its station, then stops
  const sc = await p.evaluate(() => { const im = window.__im, S = im.S, G = im.G; S.speed = 0;
    const ank = G.P.find(P => (P.cityName || P.name) === 'Ankara'), C = G.P[ank.id];
    const dir = (q, ang) => { let best = null, bd = 9; for (const v of G.P[q].nbs){ const P = G.P[v]; if (P.sea) continue; const a = Math.atan2(P.y - G.P[q].y, P.x - G.P[q].x), d = Math.abs(Math.atan2(Math.sin(a - ang), Math.cos(a - ang))); if (d < bd){ bd = d; best = v; } } return best; };
    window.__dir = dir; const nb = dir(ank.id, -Math.PI/2) ?? ank.nbs[0];
    const jet = im.addArmy(0, ank.id, { jet: 2 }); jet.air = { base: ank.id, cd: 0 }; jet.m = 80; const ok = im.orderAir(jet, nb);
    return { ank: ank.id, x: C.x, y: C.y, jet: jet.id, nb: G.P[nb].name, ok, hs0: im.hexPx()/im.view.s, zmax: im.zmax }; });
  console.log(LABEL, tag, 'scene', JSON.stringify(sc));
  await p.evaluate(() => { window.__im.S.speed = 2; });
  await p.waitForFunction(id => { const v = window.__im.VW.get(id); return !!v && v.stage === 'over'; }, sc.jet, { timeout: 120000, polling: 100 }).catch(() => console.log('wing: no station'));
  await p.evaluate(() => { window.__im.S.speed = 0; }); await p.waitForTimeout(1500);
  // tanks at Ankara: one force standing, four ordered about 26 map units out (east, north, south, west-north-west) and stopped part way along their first leg
  const st = await p.evaluate(([ank, id]) => { const im = window.__im, G = im.G, dir = window.__dir, stand = im.addArmy(0, ank, { tank: 3 }), go = [];
    const C = G.P[ank], far = (ang, r) => { let best = null, bd = 1e9; for (const P of G.P){ if (P.sea || P.id === ank) continue; const d = Math.hypot(P.x - C.x - Math.cos(ang)*r, P.y - C.y - Math.sin(ang)*r); if (d < bd){ bd = d; best = P.id; } } return best; };
    for (const ang of [0, -Math.PI/2, Math.PI/2, -2.6]){ const a = im.addArmy(0, ank, { tank: 2 }); im.orderMove(a, far(ang, 26)); if (!a.path.length) im.orderMove(a, dir(ank, ang)); go.push(a); }   // (east, north, south, west-north-west: a province about 26 map units out)
    im.tick(); for (const a of go) if (a.to !== null) a.t = 0.45;   // (a leg takes about an hour: each force is put half way along its first leg, for the picture only)
    const v = im.VW.get(id), pos = go.map(a => im.dispPos(a)), all = [im.dispPos(stand), ...pos];
    return { v: v && { stage: v.stage, x: v.x, y: v.y }, go: go.map(a => ({ to: a.to, t: +(a.t || 0).toFixed(2), at: a.at, path: a.path.length })), tx: all.reduce((s, q) => s + q[0], 0)/all.length, ty: all.reduce((s, q) => s + q[1], 0)/all.length }; }, [sc.ank, sc.jet]);
  console.log(LABEL, tag, 'state', JSON.stringify(st));
  // the camera: on the tanks (C9 shots), then on the wing (C10 shots)
  const center = async (cx, cy, hp) => { await p.evaluate(([x, y, hp]) => { const im = window.__im; im.camGo(x, y, hp/(im.hexPx()/im.view.s)); }, [cx, cy, hp]);
    await p.waitForFunction(() => !window.__im.camFly, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(400);
    await p.evaluate(([x, y]) => { const im = window.__im, v = im.view, r = document.getElementById('map').getBoundingClientRect(), [sx, sy] = im.toScreen(x, y); v.x += r.width/2 - sx; v.y += r.height*0.5 - sy; im.redraw(); }, [cx, cy]);
    for (let i = 0; i < 40; i++){ await p.waitForTimeout(500); if (!await p.evaluate(() => window.__im.mapBusy())) break; }
    await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove())); await p.waitForTimeout(1200); };
  const shots = [['c9', 'play', st.tx, st.ty, 150], ['c9', 'close', st.tx, st.ty, sc.zmax*sc.hs0]];
  if (st.v) shots.push(['c10', 'play', st.v.x, st.v.y, 150], ['c10', 'close', st.v.x, st.v.y, sc.zmax*sc.hs0]);
  for (const [it, n, x, y, hp] of PROBE ? shots.slice(0, 1) : shots){ await center(x, y, hp); const f = path.join(OUT, `${it}-${LABEL}-${tag}-${n}.png`); await p.screenshot({ path: f });
    console.log(LABEL, tag, it, n, JSON.stringify({ hexPx: +(await p.evaluate(() => window.__im.hexPx())).toFixed(1) }), f); }
  if (errors.length) console.log(LABEL, tag, 'ERRORS', errors.slice(0, 5).join(' | '));
  await b.close(); }
(async () => { if (MODE !== 'phone') await run(false); if (MODE !== 'desk') await run(true); })().catch(e => { console.error(e); process.exit(1); });
