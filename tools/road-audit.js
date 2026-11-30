// The road audit (ROADS job): counts the owner's five road problems over the whole map, on both maps (the classic map of world.js and the
// nations world's split, NATIONS.map), on the roads AS DRAWN (index.html netDraw: the road graph cut into chains from fork to fork, each made
// natural), and lists where they are by province.
//   node tools/road-audit.js [--root <checkout>] [--lines <lines.js>] [--list N] [--json <file>] [--near <province>,<province>...]
//   (--root: another checkout's world, rules and page drawing, e.g. the base for the 'before' counts; --lines: a lines.js to use instead)
// Units: a cell (CW = HS*sqrt(3) world units, 20 Q units); at play zoom (view.s 5, 60 px a map hex) a cell is about 35 css px, at the closest
// zoom (view.s 20) about 140 px.
//   DEAD END   a road end (a graph node with one road) that is not a province centre, not at a coast (sea, or a big lake of coast.js, within 0.6 cell) and not at a
//              border crossing (another country's land within 0.6 cell, or the map's edge)
//   OVERSHOOT  a short tail: a road end whose road runs less than 1 cell back to a fork (it ran past the junction; 0.5 cell for an end at a
//              coast or a border crossing), or a dead end that stops within 0.5 cell of another road without joining it
//   HOOK       a short kink or doubled-back bit: a turn of more than 100 degrees at a point with a leg under 0.6 cell, or two roads leaving a
//              fork within 20 degrees of each other with a leg under 0.6 cell (they run back along each other)
//   CROSSING   two drawn roads crossing with no junction (the drawn lines intersect away from a shared node)
//   TRIANGLE   junctions bunched together: two or more forks (or a fork and a province centre) within 0.4 cell of each other
//   DOUBLE     a thin double road: two drawn roads between the same two junctions, the shorter under 2 cells, apart by more than 0.1 cell
//              somewhere but under 0.5 cell all along (a thin eye; wider ones are loops, counted apart and not as a problem), or a road under
//              4 cells and a two-piece road through a third junction beside it, apart by more than 0.1 cell but within 0.1 + 0.2 x its
//              length (at most 0.45) all along (a long thin triangle)
// A road end at a border is a border crossing only with a road of the other country within 1.2 cells; else it is a dead end.
// "play": the problem touches a road drawn at play zoom (highways, the roads between provinces and the longer local roads, tracks on a way).
'use strict';
const path = require('path'), fs = require('fs');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
function audit(Ld, opt = {}){ const {R, draw} = Ld, CW = R.HS*R.SQ3, out = {};
  const TH = require('./roadfix.js').TH, T = {deadR:TH.END_R, tail:TH.TAIL, tailEnd:TH.TAIL_END, gap:TH.GAP, hookA:TH.HOOK_A, hookL:TH.HOOK_L, forkA:TH.FORK_A, tri:0.4, crossR:TH.CROSS_R, dblL:2, dblMin:0.1, dblMax:0.5, triL:4};   // (the fixer's own thresholds, tools/roadfix.js)
  const lake = require('./roadfix.js').lakeAt(R);
  for (const v of [0, R.MAP_NEW]){ if (v && !R.mapOf(v)) continue; const G = R.mapOf(v), ND = draw(G), net = ND.net, A = net.A, n = net.X.length;
    const W = i => net.nodeW(i), provAt = (x, y) => { const c = R.worldToCell(x, y); return c >= 0 ? G.prov[c] : -1; };
    const where = (x, y) => { const p = provAt(x, y); return p >= 0 ? G.P[p].name : '(sea)'; };
    const centre = new Set(); for (const P of G.P) if (!P.sea){ const c = net.cOf(P.id); if (c !== undefined) centre.add(c); }
    const fork = i => A[i].length >= 3 || centre.has(i);
    // the chains: node lists, drawn points, visible at play zoom
    const play = c => c.cls === 3 || (c.cls === 2 && (c.way || c.len >= CW*5)) || (c.cls === 1 && c.way);
    const ofNode = new Map(); ND.chains.forEach((c, ci) => { for (const e of [c.n[0], c.n[c.n.length - 1]]){ let a = ofNode.get(e); if (!a) ofNode.set(e, a = []); a.push(ci); } });
    // segment grid of the drawn chains
    const GB = CW*2, grid = new Map(), gk = (x, y) => Math.floor(x/GB)*100000 + Math.floor(y/GB);
    ND.chains.forEach((c, ci) => { for (let k = 1; k < c.pts.length; k++){ const [ax, ay] = c.pts[k - 1], [bx, by] = c.pts[k];
      for (let x = Math.floor(Math.min(ax, bx)/GB); x <= Math.floor(Math.max(ax, bx)/GB); x++) for (let y = Math.floor(Math.min(ay, by)/GB); y <= Math.floor(Math.max(ay, by)/GB); y++){ const key = x*100000 + y; let g = grid.get(key); if (!g) grid.set(key, g = []); g.push([ci, k]); } } });
    const near = (x, y, r) => { const s = new Set(); for (let gx = Math.floor((x - r)/GB); gx <= Math.floor((x + r)/GB); gx++) for (let gy = Math.floor((y - r)/GB); gy <= Math.floor((y + r)/GB); gy++){ const g = grid.get(gx*100000 + gy); if (g) for (const e of g) s.add(e); } return [...s]; };
    const segD = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx*dx + dy*dy || 1e-9, t = Math.max(0, Math.min(1, ((px - a[0])*dx + (py - a[1])*dy)/l2)); return Math.hypot(a[0] + dx*t - px, a[1] + dy*t - py); };
    const endsOk = {coast:0, border:0, loops:0}, P = {dead:[], over:[], hook:[], cross:[], tri:[], dbl:[]}, add = (k, x, y, pl, what) => P[k].push({x, y, prov:where(x, y), play:!!pl, what});
    // ends
    const ringOf = (x, y, r) => { const o = [[x, y]]; for (let k = 0; k < 12; k++){ const a = k*Math.PI/6; o.push([x + Math.cos(a)*r, y + Math.sin(a)*r], [x + Math.cos(a)*r*0.5, y + Math.sin(a)*r*0.5]); } return o; };
    for (let i = 0; i < n; i++){ if (A[i].length !== 1 || centre.has(i)) continue; const [x, y] = W(i), p0 = provAt(x, y);
      const c = ND.chains[ofNode.get(i)[0]], pl = play(c);
      let coast = false, border = false; for (const [qx, qy] of ringOf(x, y, CW*T.deadR)){ const cc = R.worldToCell(qx, qy); if (cc < 0){ border = true; continue; } const p = G.prov[cc]; if (p < 0 || G.P[p].sea || lake(qx, qy)) coast = true; else if (p0 >= 0 && G.P[p].country !== G.P[p0].country) border = true; }
      if (x < CW || x > (R.W - 1)*CW) border = true;
      const fe = c.n[0] === i ? c.n[c.n.length - 1] : c.n[0];
      if (c.len < CW*(coast || border ? T.tailEnd : T.tail) && (A[fe].length >= 3 || centre.has(fe))){ add('over', x, y, pl, `tail ${(c.len/CW).toFixed(2)} cell past a fork`); continue; }
      // (a border crossing: a road of the other country within crossR; a road that stops at a border with none is a dead end)
      if (border && !coast){ let across = false; for (const [ci, k] of near(x, y, CW*T.crossR)){ const C = ND.chains[ci]; if (C.n.includes(i)) continue; const q = C.pts[k], pq = provAt(q[0], q[1]);
          if (pq >= 0 && p0 >= 0 && !G.P[pq].sea && G.P[pq].country !== G.P[p0].country && Math.hypot(q[0] - x, q[1] - y) < CW*T.crossR){ across = true; break; } }
        if (!across){ add('dead', x, y, pl, `stops at a border with no road across, road ${(c.len/CW).toFixed(1)} cells`); continue; } }
      if (coast || border){ endsOk[coast ? 'coast' : 'border']++; continue; }
      // stops just short of another road
      const ci0 = ofNode.get(i)[0]; let gap = Infinity; for (const [ci, k] of near(x, y, CW*T.gap)){ if (ci === ci0) continue; const C = ND.chains[ci]; if (C.n.includes(i)) continue; gap = Math.min(gap, segD(x, y, C.pts[k - 1], C.pts[k])); }
      if (gap < CW*T.gap){ add('over', x, y, pl, `stops ${(gap/CW).toFixed(2)} cell short of a road`); continue; }
      add('dead', x, y, pl, `dead end, road ${(c.len/CW).toFixed(1)} cells`); }
    // hooks: sharp turns with a short leg along each chain (raw nodes), and near-parallel roads out of a fork
    const ang = (a, b, c) => { const ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - b[0], vy = c[1] - b[1]; return Math.acos(Math.max(-1, Math.min(1, (ux*vx + uy*vy)/((Math.hypot(ux, uy)*Math.hypot(vx, vy)) || 1e-9))))*180/Math.PI; };
    for (const c of ND.chains){ const raw = c.n.map(W); for (let k = 1; k + 1 < raw.length; k++){ const l = Math.min(Math.hypot(raw[k][0] - raw[k - 1][0], raw[k][1] - raw[k - 1][1]), Math.hypot(raw[k + 1][0] - raw[k][0], raw[k + 1][1] - raw[k][1]));
      const t = ang(raw[k - 1], raw[k], raw[k + 1]); if (t > T.hookA && l < CW*T.hookL) add('hook', raw[k][0], raw[k][1], play(c), `turns ${t.toFixed(0)} deg, leg ${(l/CW).toFixed(2)} cell`); } }
    for (let i = 0; i < n; i++){ if (A[i].length < 2) continue; const o = W(i), dir = A[i].map(j => { const q = W(j); return [Math.atan2(q[1] - o[1], q[0] - o[0]), Math.hypot(q[0] - o[0], q[1] - o[1]), j]; });
      for (let a = 0; a < dir.length; a++) for (let b = a + 1; b < dir.length; b++){ let d = Math.abs(dir[a][0] - dir[b][0])*180/Math.PI; if (d > 180) d = 360 - d;
        if (d < T.forkA && Math.min(dir[a][1], dir[b][1]) < CW*T.hookL){ const cs = (ofNode.get(i) || []).map(ci => ND.chains[ci]); add('hook', o[0], o[1], cs.some(play), `two roads leave ${d.toFixed(0)} deg apart`); } } }
    // crossings: drawn segments of different chains (or far apart on one chain) that intersect away from a shared node
    const X = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0]*s[1] - r[1]*s[0]; if (Math.abs(den) < 1e-12) return null;
      const t = ((c[0] - a[0])*s[1] - (c[1] - a[1])*s[0])/den, u = ((c[0] - a[0])*r[1] - (c[1] - a[1])*r[0])/den; return t > 1e-6 && t < 1 - 1e-6 && u > 1e-6 && u < 1 - 1e-6 ? [a[0] + r[0]*t, a[1] + r[1]*t] : null; };
    { const seen = []; for (const g of grid.values()) for (let x = 0; x < g.length; x++) for (let y = x + 1; y < g.length; y++){ const [ci, k] = g[x], [cj, m] = g[y]; if (ci === cj && Math.abs(k - m) < 2) continue;
      const C = ND.chains[ci], D = ND.chains[cj], p = X(C.pts[k - 1], C.pts[k], D.pts[m - 1], D.pts[m]); if (!p) continue;
      // (within a quarter cell of a node the two chains share: two roads meeting at a narrow angle at their junction, not a crossing)
      const sh = [C.n[0], C.n[C.n.length - 1]].filter(e => e === D.n[0] || e === D.n[D.n.length - 1]); if (sh.some(e => { const q = W(e); return Math.hypot(q[0] - p[0], q[1] - p[1]) < CW*0.25; })) continue;
      if (seen.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < CW*0.1)) continue; seen.push(p); add('cross', p[0], p[1], play(C) && play(D), `class ${C.cls} x ${D.cls}`); } }
    // tiny triangles: forks within T.tri of each other (clusters)
    { const F = []; for (let i = 0; i < n; i++) if (A[i].length >= 3 || (centre.has(i) && A[i].length >= 1)) F.push(i);
      const fg = new Map(); for (const i of F){ const [x, y] = W(i), key = gk(x, y); let a = fg.get(key); if (!a) fg.set(key, a = []); a.push(i); }
      const par = new Map(F.map(i => [i, i])), find = i => { while (par.get(i) !== i){ par.set(i, par.get(par.get(i))); i = par.get(i); } return i; };
      for (const i of F){ const [x, y] = W(i); for (let gx = Math.floor(x/GB) - 1; gx <= Math.floor(x/GB) + 1; gx++) for (let gy = Math.floor(y/GB) - 1; gy <= Math.floor(y/GB) + 1; gy++) for (const j of fg.get(gx*100000 + gy) || []){ if (j <= i) continue; const [u, w] = W(j); if (Math.hypot(u - x, w - y) < CW*T.tri) par.set(find(i), find(j)); } }
      const cl = new Map(); for (const i of F){ const r = find(i); let a = cl.get(r); if (!a) cl.set(r, a = []); a.push(i); }
      for (const a of cl.values()) if (a.length >= 2){ const pts = a.map(W), x = pts.reduce((s, q) => s + q[0], 0)/a.length, y = pts.reduce((s, q) => s + q[1], 0)/a.length; const cs = a.flatMap(i => (ofNode.get(i) || []).map(ci => ND.chains[ci]));
        add('tri', x, y, cs.some(play), `${a.length} junctions within ${T.tri} cell${a.some(i => centre.has(i)) ? ' (one a province centre)' : ''}`); } }
    // thin double roads: eyes (two chains between the same two junctions) and long thin triangles (a chain and a two-chain path beside it)
    { const dl = c => { let l = 0; for (let k = 1; k < c.pts.length; k++) l += Math.hypot(c.pts[k][0] - c.pts[k - 1][0], c.pts[k][1] - c.pts[k - 1][1]); return l; };
      const haus = (A0, B0) => { let h = 0; for (const [S0, S1] of [[A0, B0], [B0, A0]]) for (const q of S0){ let b = Infinity; for (let k = 1; k < S1.length; k++) b = Math.min(b, segD(q[0], q[1], S1[k - 1], S1[k])); h = Math.max(h, b); } return h; };
      const byEnds = new Map(); ND.chains.forEach(c => { const a = c.n[0], b = c.n[c.n.length - 1]; if (a === b) return; const k = Math.min(a, b) + ',' + Math.max(a, b); let L = byEnds.get(k); if (!L) byEnds.set(k, L = []); L.push(c); });
      for (const L of byEnds.values()) for (let x = 0; x < L.length; x++) for (let y = x + 1; y < L.length; y++){ const A = L[x], B = L[y], la = dl(A), lb = dl(B); if (Math.min(la, lb) >= CW*T.dblL) continue; const h = haus(A.pts, B.pts);
        if (h >= CW*T.dblMax){ endsOk.loops++; continue; } if (h <= CW*T.dblMin) continue; const q = W(A.n[0]); add('dbl', q[0], q[1], play(A) || play(B), `two roads of ${(Math.min(la, lb)/CW).toFixed(2)} and ${(Math.max(la, lb)/CW).toFixed(2)} cells between the same junctions, ${(h/CW).toFixed(2)} cell apart`); }
      ND.chains.forEach((D, di) => { const a = D.n[0], b = D.n[D.n.length - 1], lD = dl(D); if (a === b || lD >= CW*T.triL) return;
        for (const ci of ofNode.get(a)){ if (ci === di) continue; const C = ND.chains[ci], c = C.n[0] === a ? C.n[C.n.length - 1] : C.n[0]; if (c === a || c === b) continue;
          for (const ei of ofNode.get(c)){ if (ei === ci || ei === di) continue; const E2 = ND.chains[ei], e = E2.n[0] === c ? E2.n[E2.n.length - 1] : E2.n[0]; if (e !== b) continue;
            const Pp = (C.n[0] === a ? C.pts : C.pts.slice().reverse()).concat(E2.n[0] === c ? E2.pts : E2.pts.slice().reverse()), h = haus(D.pts, Pp);
            if (h > CW*T.dblMin && h < CW*Math.min(0.45, 0.1 + 0.2*lD/CW)){ const q = W(c); add('dbl', q[0], q[1], play(D), `a road of ${(lD/CW).toFixed(2)} cells and a road through a junction beside it, ${(h/CW).toFixed(2)} cell apart`); } } } }); }
    out[v] = {P, chains:ND.chains.length, nodes:n, endsOk}; }
  return {maps:out, T, CW}; }
module.exports = audit;
if (require.main === module){ const linesF = arg('lines'), LIST = +arg('list', 25), JS = arg('json'), NEAR = (arg('near', '') || '').split(',').filter(Boolean);
  let lines = null; if (linesF){ const w = {}; new Function('window', fs.readFileSync(linesF, 'utf8'))(w); lines = w.LINES; }
  const Ld = require('./road-load.js')({lines, ...(arg('root') ? {root:path.resolve(arg('root'))} : {})}), r = audit(Ld), names = {dead:'dead ends', over:'overshoots (tails)', hook:'hooks and zigzags', cross:'crossings with no junction', tri:'tiny triangles', dbl:'thin double roads'};
  const res = {};
  for (const [v, M] of Object.entries(r.maps)){ console.log(`map ${v} (${v === '0' ? 'classic, world.js' : 'nations world split'}): ${M.chains} drawn chains, ${M.nodes} nodes; road ends allowed: ${M.endsOk.coast} at a coast, ${M.endsOk.border} at a border crossing; loops kept (two roads between the same junctions, 0.5 cell apart or more): ${M.endsOk.loops}`);
    res[v] = {};
    for (const k of Object.keys(names)){ const L = M.P[k], pl = L.filter(e => e.play).length; res[v][k] = {all:L.length, play:pl}; console.log(`  ${names[k].padEnd(28)} ${String(L.length).padStart(5)}  (${pl} on roads drawn at play zoom)`); }
    if (NEAR.length) for (const k of Object.keys(names)){ const L = M.P[k].filter(e => NEAR.includes(e.prov)); if (L.length) console.log(`    ${names[k]} in ${NEAR.join(', ')}: ` + L.map(e => `${e.prov} (${e.what})`).join('; ')); }
    if (LIST) for (const k of Object.keys(names)){ const by = new Map(); for (const e of M.P[k]) by.set(e.prov, (by.get(e.prov) || 0) + 1); const top = [...by].sort((a, b) => b[1] - a[1]).slice(0, LIST); if (top.length) console.log(`    ${names[k]} by province: ` + top.map(([p, c]) => `${p} ${c}`).join(', ') + (by.size > LIST ? `, ... (${by.size} provinces)` : '')); } }
  if (JS) fs.writeFileSync(JS, JSON.stringify({counts:res, thresholds:r.T, problems:Object.fromEntries(Object.entries(r.maps).map(([v, M]) => [v, M.P]))}, null, 0));
}
