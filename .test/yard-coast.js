// Naval Yards facing their water (owner 2026-11-29, "NAVAL YARDS": "turn or mirror the picture so its docks face the nearest water ... across the
// shoreline ... never fully on land or fully out at sea ... check all 349 coastal cities with a script, and list any that still look wrong").
// A nations-world game as bld-land.js sets it up (every city by the sea a Naval Yard, level 1 + id % 5). For every Naval Yard as drawn (bn.layout,
// its picture at its hexPx 140 size):
//   water   the direction of the nearest water from its lot's middle (its own waterfront lot, cityLots; no lot: its anchor): every water point
//           (the sea or a big lake as the map draws it, bnWater off the small lakes; for a river port its river line too) within 1.5 pictures,
//           each weighted 1/r^2, and the nearest one's distance
//   facing  where its docks open: the pictures' piers run down to the LEFT (bn-yard-1..5, the v2 art: piers at 150 deg, the quay's normal at
//           120 deg on the screen, y down), so the docks face 135 deg; mirrored 45 deg. (Also given at 150/30 deg, the piers' own axis: FACE=150)
//   land    the share of its land part (the cells behind the line through its anchor across the docks' facing: quay, cranes, tower, sheds) on land
//   docks   the share of its docks part (the piers, ships and what stands out among them) over the water (sea, lake, its river; a dock basin
//           painted under them is reported apart)
// Flags: off (facing more than 45 deg from the water), land (fully on land: no dock cell over the water), sea (fully at sea: no land cell on
// land), lot (a cell on land over another lot, the HQ's or the square round the point), blocks (more than 15% of its painted cells on land
// outside its own lot: over the town's blocks), name (a painted cell over the city's name), far (no water within 1.5 pictures).
//   node .test/yard-coast.js [out.json]    (PAGE: the page, default page.html; BEFORE=page-before.html also runs that page and prints both,
//   with the yards whose flags are new; exit 1 when a yard is fully at sea, or over another lot or a name it was not over before, or fully on
//   land where it had some of its docks over the water before (Kobe, Barcelona, Angeles, Alor Setar in round 1). Fully on land as before is
//   listed, not failed: a coast facing up the map, which neither way round of the pictures can face, keeps its dock basin)
const path = require('path'), fs = require('fs'), pickNation = require('./pick-nation.js'), { chromium } = require('playwright');
const OUT = process.argv[2] || null, FACE = +(process.env.FACE || 135);
async function measure(b, page){ const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }), p = await ctx.newPage(), errors = [];
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, page) + '?start=nations'); await p.waitForTimeout(500);
  await pickNation(p, 'India'); await p.click('[data-act="begin"]'); await p.waitForTimeout(500); if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 60000 });
  const R = await p.evaluate(FACE => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im, S = im.S, G = im.G, bn = im.bn, META = bn.meta; S.speed = 0;
    const caps = new Set(S.nations.filter(N => N.alive).map(N => N.capital));
    for (const P of G.P){ if (P.sea || !(P.city || caps.has(P.id))) continue; const B = S.bld[P.id];   // (as bld-land.js: the same buildings, the same layouts)
      Object.assign(B, {air:Math.max(1, B.air || 0), rec:Math.max(1, B.rec || 0), fort:Math.max(1, B.fort || 0)}); if (P.coast && !B.yard) B.yard = 1 + P.id % 5;
      if (!B.fac && !S.cons[P.id]) (P.id % 3 ? B.fac = 1 + P.id % 5 : S.cons[P.id] = {k:'fac', lvl:1, h:30, h0:72}); }
    bn.reset();
    const fa = FACE*Math.PI/180, DF = [Math.cos(fa), Math.sin(fa)], DC = [Math.cos(3*Math.PI/4), Math.sin(3*Math.PI/4)];   // (DC: the line the land part is cut by: across 135 deg, through the anchor)
    const SPL = new Map(), split = nm => { let o = SPL.get(nm); if (o) return o; const M = META[nm], L = Math.max(M.w, M.h), land = [], dock = [];
      for (const c of bn.foot(nm).all) (((c[0] - M.ax)*M.w*DC[0] + (c[1] - M.ay)*M.h*DC[1])/L <= 0 ? land : dock).push(c); SPL.set(nm, o = {land, dock}); return o; };
    const ang = (a, b) => Math.round(Math.acos(Math.max(-1, Math.min(1, a[0]*b[0] + a[1]*b[1])))*180/Math.PI);
    const ins = (q, x, y, t = 0) => x > q[0] - t && x < q[2] + t && y > q[1] - t && y < q[3] + t;
    const out = [];
    for (const P of G.P){ if (P.sea) continue; const it = bn.items(P.id), i = it.findIndex(e => e.k === 'yard'); if (i < 0) continue; const e = it[i], L = bn.layout(P.id), sh = L.shore || {};
      if (!L.shr[i]){ out.push({city:P.cityName || P.name, p:P.id, hidden:1}); continue; }
      const LT = P.city ? im.cityDbg.lots(P.id) : null, l = LT && LT.k.yard && L.lot && L.lot[i] ? LT.k.yard : null, riv = !!sh.riv;
      const M = META[e.nm], s = bn.wsize(P.id, i, 140), Lm = Math.max(M.w, M.h), w = s*M.w/Lm, h = s*M.h/Lm, mir = !!L.mir[i], ax = L.pos[i][0], ay = L.pos[i][1];
      const at = c => [ax + (mir ? M.ax - c[0] : c[0] - M.ax)*w, ay + (c[1] - M.ay)*h];   // (a cell's middle, world px from the city's point)
      const water = (gx, gy) => { const x = P.x + gx, y = P.y + gy; return bn.water(x, y) || (riv && bn.rivDist(x, y, 0.4) < 0.4); };
      const sea = (gx, gy) => { const x = P.x + gx, y = P.y + gy; return (bn.water(x, y) && !bn.lake(x, y)) || (riv && bn.rivDist(x, y, 0.4) < 0.4); };
      const sp = split(e.nm);
      // the water's direction from its lot's middle
      const O = l ? [(l.q[0] + l.q[2])/2, (l.q[1] + l.q[3])/2] : (() => { let u = 0, v = 0; for (const c of sp.land){ const q = at(c); u += q[0]; v += q[1]; } const n = Math.max(1, sp.land.length); return [u/n, v/n]; })();
      const Rw = Math.max(6, 1.5*s); let sx = 0, sy = 0, near = null;
      for (let r = 0.5; r <= Rw; r += 0.5) for (let k = 0; k < 72; k++){ const a = k*Math.PI/36, c = Math.cos(a), si = Math.sin(a); if (sea(O[0] + c*r, O[1] + si*r)){ sx += c/(r*r); sy += si/(r*r); if (near === null) near = r; } }
      const wl = Math.hypot(sx, sy), W = wl ? [sx/wl, sy/wl] : null, F = mir ? [-DF[0], DF[1]] : DF, F2 = mir ? DF : [-DF[0], DF[1]];
      let lo = 0, dw = 0, hit = 0, spill = 0, onl = 0, nm = 0;
      for (const c of sp.land){ const q = at(c); if (!water(q[0], q[1])) lo++; }
      for (const c of sp.dock){ const q = at(c); if (water(q[0], q[1])) dw++; }
      const others = LT ? LT.list.filter(o => o.k !== 'yard').map(o => o.q).concat([LT.fc]) : [];
      for (const c of sp.land.concat(sp.dock)){ const q = at(c); if (water(q[0], q[1])) continue; onl++;
        if (l && ins(l.q, q[0], q[1], 0.3)) continue; if (others.some(o => ins(o, q[0], q[1]))) hit++; else spill++; }
      { const k = 12/bn.NAMEH, hw = ((P.cityName || P.name || '').length*6.2 + 6)/2*k, nb = [-hw, 21*k, hw, 37*k], sn = bn.wsize(P.id, i, bn.NAMEH), wn = sn*M.w/Lm, hn = sn*M.h/Lm;
        if (P.city) for (const c of sp.land.concat(sp.dock)){ const x = ax + (mir ? M.ax - c[0] : c[0] - M.ax)*wn, y = ay + (c[1] - M.ay)*hn; if (ins(nb, x, y)) nm++; } }
      const n = sp.land.length + sp.dock.length, rec = {city:P.cityName || P.name, p:P.id, kind:riv ? 'river' : sh.far ? 'cluster' : 'coast', basin:sh.bas ? 1 : 0, lot:l ? 1 : 0, mir:mir ? 1 : 0, shr:+L.shr[i].toFixed(2),
        water:W ? Math.round(Math.atan2(W[1], W[0])*180/Math.PI) : null, near, off:W ? ang(F, W) : null, offOther:W ? ang(F2, W) : null,
        land:+(lo/Math.max(1, sp.land.length)).toFixed(3), docks:+(dw/Math.max(1, sp.dock.length)).toFixed(3), lotHit:hit, blocks:+(spill/n).toFixed(3), name:nm, pos:[+ax.toFixed(2), +ay.toFixed(2)]};
      rec.flags = []; if (!W) rec.flags.push('far'); else if (rec.off > 45) rec.flags.push('off'); if (dw === 0) rec.flags.push('land'); if (lo === 0) rec.flags.push('sea');
      if (hit) rec.flags.push('lot'); if (rec.blocks > 0.15) rec.flags.push('blocks'); if (nm) rec.flags.push('name'); out.push(rec); }
    return out; }, FACE);
  await ctx.close(); return {yards:R, errors}; }
function counts(Y){ const c = {yards:Y.length, ok:0, off:0, land:0, sea:0, lot:0, blocks:0, name:0, far:0, hidden:0, mirrored:0, basin:0, river:0, cluster:0, noOrientation:0, waterUp:0};
  for (const y of Y){ if (y.hidden){ c.hidden++; continue; } if (!y.flags.length) c.ok++; for (const f of y.flags) c[f]++; c.mirrored += y.mir; c.basin += y.basin; if (y.kind === 'river') c.river++; if (y.kind === 'cluster') c.cluster++;
    if (y.water !== null && Math.min(y.off, y.offOther) > 45) c.noOrientation++; if (y.water !== null && y.water < -5 && y.water > -175) c.waterUp++; }
  const off = Y.filter(y => y.off != null).map(y => y.off).sort((a, b) => a - b); c.offMedian = off[off.length >> 1]; return c; }
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const res = {face:FACE};
  try { if (process.env.BEFORE) res.before = await measure(b, process.env.BEFORE); res.after = await measure(b, process.env.PAGE || 'page.html'); } finally { await b.close(); }
  const A = res.after.yards, fails = [], errors = res.after.errors.concat(res.before ? res.before.errors : []);
  if (res.before){ const Bm = new Map(res.before.yards.map(y => [y.p, y])); res.newFlags = [];
    for (const y of A){ const o = Bm.get(y.p); if (!o || y.hidden) continue; for (const f of ['lot', 'name', 'blocks', 'land', 'sea']) if (y.flags.includes(f) && !(o.flags || []).includes(f)) res.newFlags.push(`${y.city} ${f}`); }
    console.log('BEFORE ' + JSON.stringify(counts(res.before.yards))); }
  console.log((res.before ? 'AFTER  ' : '') + JSON.stringify(counts(A)));
  const wrong = A.filter(y => !y.hidden && y.flags.length);
  console.log(`still wrong: ${wrong.length} of ${A.length}`); for (const y of wrong) console.log(`  ${y.city} (${y.kind}${y.basin ? ', dock basin' : ''}${y.mir ? ', mirrored' : ''}): ${y.flags.join(' ')} | water ${y.water} deg, facing off ${y.off} deg (other way ${y.offOther}), land ${y.land}, docks ${y.docks}, blocks ${y.blocks}${y.lotHit ? ', ' + y.lotHit + ' cells on another lot' : ''}`);
  if (res.newFlags){ console.log('new flags vs before: ' + (res.newFlags.join(', ') || 'none')); for (const f of res.newFlags) if (/ (lot|name|sea|land)$/.test(f)) fails.push('new ' + f); }
  for (const y of A) if (!y.hidden && y.flags.includes('sea')) fails.push(`${y.city}: fully at sea`);
  if (A.length < 300) fails.push(`only ${A.length} Naval Yards`); if (errors.length) fails.push(...errors.slice(0, 5));
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
  console.log(fails.length ? 'FAILED ' + fails.slice(0, 12).join('; ') : 'OK'); process.exit(fails.length ? 1 : 0); })().catch(e => { console.error(e); process.exit(2); });
