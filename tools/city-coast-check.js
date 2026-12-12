// Coast check for the v85 towns (owner 12 Dec, C1): does any building's drawn shape (its footprint, its walls and its roof leaning to the east
// and up) reach over water, where the town layer's coast clip would cut it? For each coastal city the plan's buildings and the separate lots they
// split into are drawn over the real coast rings at 0.06 km a pixel (the finest set the map clips to at play zoom, lakes out); a building counts as
// cut if 0.01 km2 or more of its shape is over water (about 3 px at the closest zoom).
//   node tools/city-coast-check.js [--page .test/page.html] [--cities Istanbul,Tunis | --all] [--limit 400]   (bash tools/mkpage.sh first)
// prints one line per city with a cut building, then the totals. Exit 1 if any building is cut.
'use strict';
const { chromium } = require('playwright'), path = require('path');
const ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const PAGE = path.resolve(arg('page') || path.join(ROOT, '.test/page.html')), pickNation = require(path.join(ROOT, '.test/pick-nation.js'));
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), ctx = await b.newContext({ viewport: { width: 1200, height: 800 } }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + PAGE); await p.waitForTimeout(800);
  await pickNation.toPicker(p); await p.click('[data-act="pickscn"][data-k="world64"]'); await p.waitForTimeout(300); await pickNation(p, 'Turkey');
  await p.evaluate(() => document.querySelector('[data-act="begin"]').scrollIntoView()); await p.click('[data-act="begin"]'); await p.waitForTimeout(800);
  if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 120000 }); await p.waitForTimeout(1500);
  const names = arg('cities') ? arg('cities').split(',') : null, lim = +(arg('limit') || 1000);
  const list = await p.evaluate(([names]) => G.P.filter(P => P.city && !P.sea && (names ? names.includes(P.cityName) : P.nbs.some(q => G.P[q].sea))).map(P => [P.id, P.cityName]), [names]);
  let tot = 0, cut = 0, bad = 0, over = 0; const rows = [];
  for (const [id, nm] of list.slice(0, lim)){
    const r = await p.evaluate(([id]) => { const D = __im.cityDbg, I = D.info(id); if (!I) return null; D.plan(id); const pl = I.plan; if (!pl) return null; const K = KM_W, Ek = I.E/K, PX = 0.06, TS = 256, tk = TS*PX;
      const items = []; for (const b of pl.B){ items.push(b); if (b.sp) for (const l of D.c3lots(b)) if (l !== b) items.push(l); }
      const cp = new Path2D(), RS = D.coastRings(), x0 = I.x - I.E, y0 = I.y - I.E, x1 = I.x + I.E, y1 = I.y + I.E; let nr = 0;
      for (const R of RS){ if (R.b[2] < x0 || R.b[0] > x1 || R.b[3] < y0 || R.b[1] > y1) continue; nr++; const r = R.r; cp.moveTo(r[0], r[1]); for (let j = 2; j < r.length; j += 2) cp.lineTo(r[j], r[j + 1]); cp.closePath(); }
      if (!nr) return {n:items.length, cut:0, over:0, bad:[]};
      const lp = D.lakePath(), L = 0.26, parts = b => { const q = b.q, z = b.z0, H = b.z0 + b.h, bx = L*z, by = -z, tx = L*H, ty = -H, P = [];
          P.push([q[0] + bx, q[1] + by, q[2] + bx, q[3] + by, q[4] + bx, q[5] + by, q[6] + bx, q[7] + by], [q[0] + tx, q[1] + ty, q[2] + tx, q[3] + ty, q[4] + tx, q[5] + ty, q[6] + tx, q[7] + ty]);
          for (let k = 0; k < 4; k++){ const a = q[2*k], c = q[2*k + 1], d = q[(2*k + 2) % 8], e = q[(2*k + 3) % 8]; P.push([a + bx, c + by, d + bx, e + by, d + tx, e + ty, a + tx, c + ty]); } return P; };
      const bbox = b => { let a = 1e9, c = 1e9, d = -1e9, e = -1e9; for (const P of parts(b)) for (let k = 0; k < 8; k += 2){ a = Math.min(a, P[k]); d = Math.max(d, P[k]); c = Math.min(c, P[k + 1]); e = Math.max(e, P[k + 1]); } return [a, c, d, e]; };
      const T = document.createElement('canvas'), H = document.createElement('canvas'); T.width = T.height = H.width = H.height = TS; const tg = T.getContext('2d', {willReadFrequently:true}), hg = H.getContext('2d', {willReadFrequently:true});
      const byT = new Map(); for (const b of items){ const bb = b.bbk || (b.bbk = bbox(b)); for (let ty = Math.floor((bb[1] + Ek)/tk); ty <= Math.floor((bb[3] + Ek)/tk); ty++) for (let tx = Math.floor((bb[0] + Ek)/tk); tx <= Math.floor((bb[2] + Ek)/tk); tx++){ const k = ty*1000 + tx; if (!byT.has(k)) byT.set(k, []); byT.get(k).push(b); } }
      const draw = (g, b, tx, ty) => { g.setTransform(1/PX, 0, 0, 1/PX, -(-Ek + tx*tk)/PX, -(-Ek + ty*tk)/PX); g.fillStyle = '#000'; for (const P of parts(b)){ g.beginPath(); g.moveTo(P[0], P[1]); for (let k = 2; k < 8; k += 2) g.lineTo(P[k], P[k + 1]); g.closePath(); g.fill(); } };
      const count = () => { const d = hg.getImageData(0, 0, TS, TS).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] >= 128) n++; return n; };
      const bad = new Map(); let over = 0;
      for (const [k, arr] of byT){ const ty = Math.floor(k/1000), tx = k % 1000, kk = 1/(PX*K); tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, TS, TS);
        tg.setTransform(kk, 0, 0, kk, -(I.x + (-Ek + tx*tk)*K)*kk, -(I.y + (-Ek + ty*tk)*K)*kk); tg.fillStyle = '#fff'; tg.fill(cp, 'evenodd'); if (lp){ tg.globalCompositeOperation = 'destination-out'; tg.fill(lp); tg.globalCompositeOperation = 'source-over'; }
        const td = tg.getImageData(0, 0, TS, TS).data; let all = true; for (let i = 3; i < td.length; i += 4) if (td[i] < 255){ all = false; break; } if (all) continue;   // (all land: nothing to cut)
        for (const b of arr){ hg.setTransform(1, 0, 0, 1, 0, 0); hg.globalCompositeOperation = 'source-over'; hg.clearRect(0, 0, TS, TS); draw(hg, b, tx, ty); hg.setTransform(1, 0, 0, 1, 0, 0); hg.globalCompositeOperation = 'destination-out'; hg.drawImage(T, 0, 0); const n = count();
          if (n){ const a = n*PX*PX; if (a >= 0.01 && a > (bad.get(b) || 0)) bad.set(b, a); } } }
      const out = []; for (const [b, a] of bad){ over += a; out.push([+((b.q[0] + b.q[4])/2).toFixed(1), +((b.q[1] + b.q[5])/2).toFixed(1), +b.h.toFixed(1), +a.toFixed(3)]); }
      return {n:items.length, cut:out.length, over, bad:out.slice(0, 6)}; }, [id]);
    if (!r){ console.log("skipped (no plan):", nm); continue; } tot += r.n; cut += r.cut; if (r.cut){ bad++; over += r.over; rows.push([nm, r]); console.log(`${nm}: ${r.cut} of ${r.n} buildings cut (${r.over.toFixed(2)} km2 over water)`, JSON.stringify(r.bad)); } }
  console.log(`cities checked: ${Math.min(lim, list.length)}, buildings: ${tot}, cut: ${cut} in ${bad} cities (${over.toFixed(2)} km2 over water), page errors: ${errs.length ? errs.slice(0, 3) : 'none'}`);
  await b.close(); process.exit(cut || errs.length ? 1 : 0); })().catch(e => { console.error(e); process.exit(1); });
