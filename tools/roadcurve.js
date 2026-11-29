// The roads curved gently along the ground (ROADS job, part 2): the road graph of lines.js net, made clean by tools/roadfix.js, still runs in
// straight pieces from point to point (Natural Earth's roads simplified, the generated ways a few straight legs), so the map reads like a
// spiderweb between the province centres. This bends every road between its forks (a chain: from a fork, a province centre or an end to the
// next) into a gentle curve that follows the ground:
//   - round the higher ground: the per-cell terrain (index.html TERRC: mountains, marshes, snow, hills and forest cost more, as in
//     tools/roadnet.js) as a smooth field, the road pushed down its slope, so it keeps to the plains and the valleys between the hills,
//   - along a river: a road running the way a river runs (within RIV_R of it, within about 40 degrees of its course) keeps RIV_D off its
//     bank (the river as the page draws it, index.html naturalLine), so it follows the valley instead of crossing back and forth,
//   - along a coast: a road running along the shore keeps COAST_D inland (the land mask and the big lakes, as tools/roadnet.js reads them),
//   - and a slow, wide bend of its own (a smooth field, BOW_LAM cells long, BOW_AMP at most) where nothing else shapes it,
// held to its old line by a spring and a smoothing (an elastic band: no kinks), never more than DMAX from it, and not at all at its ends (the
// bend grows from nothing over the first E0 cells: every fork and province centre keeps its roads' directions, and the junctions their shape).
// Natural Earth's roads (their real line, simplified) bend about half as much as the generated ones.
// A curve is kept only where it changes nothing else: on each map it passes through exactly the same provinces (no province gains or loses a
// road), stays on land where the road was on land, runs no further over water (on the province grid) than it did, comes no nearer another province's centre than CENTRE_R (or than it was), crosses no other
// road and comes no closer than CLOSE to one it was not that close to; else it is tried at two thirds, one third, then left straight.
// Only the drawn roads move: the forks, ends and province centres stay where they are, the ways (the links' node lists) are carried through
// the new points, and the rules' data (pairs, levels, centres, neighbours, lanes) is not touched (tools/road-rules-eq.js). Run by
// tools/roadfix.js as its last step when asked (tools/build-lines.js does), or alone:
//   node tools/roadcurve.js        lines.js cleaned (roadfix) and curved; does nothing when lines.js net is already curved (net.cv)
'use strict';
const fs = require('fs'), path = require('path');
const CV = {STEP:0.3, ITER:90, ETA:0.3, SMOOTH:0.4, TETHER:0.25, SLOPE:0.07, RIV_R:0.9, RIV_D:0.26, RIV_K:0.35, COAST_R:1.0, COAST_D:0.32, COAST_K:0.3, WATER_K:1.2,
  TIGHT:26, FORK_L:0.62, HOOK_A:95, BOW_LAM:3.2, BOW_AMP:0.8, DMAX:1.1, NE_K:0.85, E0:0.6, MIN_LEN:0.6, DP:0.025, CENTRE_R:0.4, CLOSE:0.07, LEVELS:[1, 2/3, 1/3, 0]};   // cells
function roadcurve(g, log = () => {}){
  const {L:LN, R, Gs, NM, NX, NY, alive, adj, nb, E, ek, getE, addE, delE, nodeQ, byKey, K, WI, reway, isCentre, centre, pres, mx, my, ky, CW, lake} = g;
  const ROOT = path.join(__dirname, '..'), {OX, OY, W, H} = R, html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const m2w = (x, y) => [OX + CW*x, OY + CW*y], w2m = (x, y) => [(x - OX)/CW, (y - OY)/CW];   // (metric: cells, rows ky high)
  const sm = t => t <= 0 ? 0 : t >= 1 ? 1 : t*t*(3 - 2*t);
  // ---- the ground: terrain cost per cell (as tools/roadnet.js), a smooth field of it on a lattice RU apart, filled as asked
  const TCLS = new Uint8Array(W*H); { const terrc = /const TERRC = '([^']+)'/.exec(html)[1], AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', ix = new Int8Array(128).fill(-1); for (let i = 0; i < 64; i++) ix[AL.charCodeAt(i)] = i;
    let k = 0; for (let i = 0; i < terrc.length && k < W*H;){ const v = ix[terrc.charCodeAt(i++)], L = v & 7, n = L < 7 ? L + 1 : ix[terrc.charCodeAt(i++)]*64 + ix[terrc.charCodeAt(i++)] + 8; TCLS.fill(v >> 3, k, Math.min(W*H, k + n)); k += n; } }
  const TCOST = [1, 1.3, 2.6, 1.08, 1.2, 1.6, 1.9, 2.2], G0 = Gs[0], landC = i => { const p = G0.prov[i]; return p >= 0 && !G0.P[p].sea; };
  const RU = 0.25, UW = Math.ceil((W + 2)/RU), UH = Math.ceil((H*ky + 2)/RU), UF = new Float32Array(UW*UH).fill(NaN), SIG2 = 2*0.6*0.6;
  const Ucell = (ix0, iy0) => { const k = iy0*UW + ix0; let u = UF[k]; if (u === u) return u; const x = ix0*RU, y = iy0*RU, r0 = Math.round(y/ky); let s = 0, ws = 0;
    for (let r = r0 - 2; r <= r0 + 2; r++){ if (r < 0 || r >= H) continue; const c0 = Math.round(x - 0.5*(r & 1)); for (let c = c0 - 2; c <= c0 + 2; c++){ if (c < 0 || c >= W) continue; const i = r*W + c; if (!landC(i)) continue;
      const dx = c + 0.5*(r & 1) - x, dy = r*ky - y, d2 = dx*dx + dy*dy; if (d2 > 3.3) continue; const w = Math.exp(-d2/SIG2); s += w*TCOST[TCLS[i]]; ws += w; } }
    return (UF[k] = ws > 1e-6 ? s/ws : 1); };
  const U = (x, y) => { const fx = x/RU, fy = y/RU, i = Math.floor(fx), j = Math.floor(fy); if (i < 0 || j < 0 || i + 1 >= UW || j + 1 >= UH) return 1; const u = fx - i, v = fy - j;
    return (Ucell(i, j)*(1 - u) + Ucell(i + 1, j)*u)*(1 - v) + (Ucell(i, j + 1)*(1 - u) + Ucell(i + 1, j + 1)*u)*v; };
  const gradU = (x, y) => { const h = 0.2; return [(U(x + h, y) - U(x - h, y))/(2*h), (U(x, y + h) - U(x, y - h))/(2*h)]; };
  // ---- the water: the land mask with the big lakes cut out (as tools/roadnet.js), its distance to water (chamfer), in cells
  const MK = require('./roadnet.js').readPNG(path.join(ROOT, 'assets/landmask.png')), RH = R.HS*1.5, WW = CW*(W + 0.5) + 16, WH = RH*(H - 1) + 2*R.HS + 16, kx = MK.w/WW, kyM = MK.h/WH;
  { const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'coast.js'), 'utf8'))(w); const Lk = new Uint8Array(MK.w*MK.h);
    for (const ring of w.LAKES || []){ let x = 0, y = 0; const pts = []; for (let i = 0; i < ring.length; i += 2){ x += ring[i]; y += ring[i + 1]; pts.push([(OX + CW*x/10)*kx, (OY + RH*y/10)*kyM]); }
      let y0 = Infinity, y1 = -Infinity; for (const p of pts){ y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      for (let py = Math.max(0, Math.floor(y0)); py <= Math.min(MK.h - 1, Math.ceil(y1)); py++){ const yc = py + 0.5, xs = [];
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++){ const [xa, ya] = pts[i], [xb, yb] = pts[j]; if ((ya > yc) !== (yb > yc)) xs.push(xa + (yc - ya)/(yb - ya)*(xb - xa)); }
        xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) for (let px = Math.max(0, Math.ceil(xs[k] - 0.5)); px <= Math.min(MK.w - 1, Math.floor(xs[k + 1] - 0.5)); px++) Lk[py*MK.w + px] ^= 1; } }
    for (let i = 0; i < Lk.length; i++) if (Lk[i]) MK.A[i] = 0; }
  const DT = new Float32Array(MK.w*MK.h); { const w = MK.w, h = MK.h, BIG = 1e6, D2 = Math.SQRT2;
    for (let i = 0; i < DT.length; i++) DT[i] = MK.A[i] >= 128 ? BIG : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const i = y*w + x; let d = DT[i]; if (!d) continue; if (x) d = Math.min(d, DT[i - 1] + 1); if (y){ d = Math.min(d, DT[i - w] + 1); if (x) d = Math.min(d, DT[i - w - 1] + D2); if (x + 1 < w) d = Math.min(d, DT[i - w + 1] + D2); } DT[i] = d; }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--){ const i = y*w + x; let d = DT[i]; if (!d) continue; if (x + 1 < w) d = Math.min(d, DT[i + 1] + 1); if (y + 1 < h){ d = Math.min(d, DT[i + w] + 1); if (x + 1 < w) d = Math.min(d, DT[i + w + 1] + D2); if (x) d = Math.min(d, DT[i + w - 1] + D2); } DT[i] = d; } }
  const PXC = kx*CW;   // mask px per cell
  const water = (x, y) => { const [wx, wy] = m2w(x, y), px = wx*kx - 0.5, py = wy*kyM - 0.5, i = Math.floor(px), j = Math.floor(py); if (i < 0 || j < 0 || i + 1 >= MK.w || j + 1 >= MK.h) return 0; const u = px - i, v = py - j, w = MK.w;
    return Math.min(3, ((DT[j*w + i]*(1 - u) + DT[j*w + i + 1]*u)*(1 - v) + (DT[(j + 1)*w + i]*(1 - u) + DT[(j + 1)*w + i + 1]*u)*v)/PXC); };
  // ---- segment grids (metric, buckets of a cell): the rivers as the page draws them, and Natural Earth's roads
  const segGrid = () => { const m = new Map(); return {m, add(s){ for (let x = Math.floor(Math.min(s[0], s[2])); x <= Math.floor(Math.max(s[0], s[2])); x++) for (let y = Math.floor(Math.min(s[1], s[3])); y <= Math.floor(Math.max(s[1], s[3])); y++){ const k = x*100000 + y; let a = m.get(k); if (!a) m.set(k, a = []); a.push(s); } },
    near(x, y, r){ const out = new Set(); for (let gx = Math.floor(x - r); gx <= Math.floor(x + r); gx++) for (let gy = Math.floor(y - r); gy <= Math.floor(y + r); gy++){ const a = m.get(gx*100000 + gy); if (a) for (const s of a) out.add(s); } return out; } }; };
  const segP = (px, py, s) => { const dx = s[2] - s[0], dy = s[3] - s[1], l2 = dx*dx + dy*dy || 1e-12, t = Math.max(0, Math.min(1, ((px - s[0])*dx + (py - s[1])*dy)/l2)); const qx = s[0] + dx*t, qy = s[1] + dy*t; return [qx, qy, Math.hypot(qx - px, qy - py)]; };
  const RIV = segGrid(); { const fnSource = require('./road-load.js').fnSource, nat = new Function(['vnoise', 'meander', 'naturalLine'].map(n => fnSource(html, n)).join('\n') + '\nreturn naturalLine;')();
    for (const Rv of LN.rivers || []){ const pts = []; for (let i = 1; i + 1 < Rv.length; i += 2) pts.push([OX + CW*Rv[i]/20, OY + RH*Rv[i + 1]/20]); if (pts.length < 2) continue;
      const q = nat(pts, CW*0.22, CW*1.5, CW*0.2, 10).map(([x, y]) => w2m(x, y)); for (let i = 1; i < q.length; i++){ const l = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (l > 1e-6) RIV.add([q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], (q[i][0] - q[i - 1][0])/l, (q[i][1] - q[i - 1][1])/l]); } } }
  const NE = segGrid(); for (const Rd of LN.roads || []){ let x = Rd[1], y = Rd[2], px = x/20, py = y/20*ky; for (let i = 3; i + 1 < Rd.length; i += 2){ if (LN.delta){ x += Rd[i]; y += Rd[i + 1]; } else { x = Rd[i]; y = Rd[i + 1]; } const qx = x/20, qy = y/20*ky; NE.add([px, py, qx, qy]); px = qx; py = qy; } }
  const onNE = (x, y) => { for (const s of NE.near(x, y, 0.1)) if (segP(x, y, s)[2] < 0.08) return true; return false; };
  // ---- the province centres (per map), for the CENTRE_R test
  const CG = segGrid(), cM = i => [NX[i]/20, NY[i]/20*ky]; for (let mi = 0; mi < NM; mi++) for (const c of centre[mi]){ const [x, y] = cM(c); CG.add([x, y, x, y, c, mi]); }
  // ---- the chains of the graph: from a break (a fork, an end, a province centre, a change of class or of the maps a road is on) to the next
  const sameAt = (e, f) => e.s === f.s && e.o.every((v, m) => v === f.o[m]);
  const brk = v => { const a = adj[v]; if (!a || a.size !== 2 || isCentre(v)) return true; const [p, q] = [...a]; return !sameAt(getE(v, p), getE(v, q)); };
  const chains = [], seen = new Set();
  for (let v = 0; v < NX.length; v++){ if (!alive[v] || !adj[v] || !brk(v)) continue; for (const j0 of [...adj[v]].sort((a, b) => a - b)){ if (seen.has(ek(v, j0))) continue;
      const n = [v, j0]; seen.add(ek(v, j0)); let prev = v, cur = j0; while (!brk(cur) && cur !== v){ const [p, q] = [...adj[cur]], nx = p === prev ? q : p; seen.add(ek(cur, nx)); n.push(nx); prev = cur; cur = nx; }
      if (n[0] !== n[n.length - 1]) chains.push({n}); } }
  // ---- one chain bent: the elastic band (see the head of this file)
  const stat = {chains:chains.length, short:0, bent:0, levels:[0, 0, 0, 0], prov:0, land:0, near:0, cross:0, close:0, kink:0, fork:0};
  for (const C of chains){ const P = C.n.map(cM); let L = 0; const cum = [0]; for (let i = 1; i < P.length; i++){ L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); cum.push(L); }
    C.P = P; C.L = L; const e0 = getE(C.n[0], C.n[1]); C.at = {s:e0.s, o:e0.o.slice()}; C.ms = []; for (let m = 0; m < NM; m++) if (pres(e0, m)) C.ms.push(m);
    if (L < CV.MIN_LEN){ stat.short++; continue; }
    // an end where another road leaves within TIGHT degrees of this one (a narrow fork): the first FORK_L of the road stays exactly on its old
    // line and has no point of its own (the two roads do not run along each other from a new point close to the fork)
    C.tight = [0, C.n.length - 1].map(k0 => { const v = C.n[k0], w = C.n[k0 ? k0 - 1 : 1], a = Math.atan2(my(w) - my(v), mx(w) - mx(v));
      for (const j of adj[v]){ if (j === w) continue; let d = Math.abs(Math.atan2(my(j) - my(v), mx(j) - mx(v)) - a)*180/Math.PI; if (d > 180) d = 360 - d; if (d < CV.TIGHT) return true; } return false; });
    const e0s = C.tight.map(t => t ? CV.FORK_L + CV.STEP + 0.1 : 0);
    // resampled about every STEP along the old line (r), the bend allowed (env: nothing at the ends, all of it E0 in)
    const m = Math.max(2, Math.ceil(L/CV.STEP)), r = [], env = []; let k = 0;
    for (let i = 0; i <= m; i++){ const s = L*i/m; while (k + 1 < cum.length - 1 && cum[k + 1] < s) k++; const l = cum[k + 1] - cum[k] || 1e-12, t = Math.max(0, Math.min(1, (s - cum[k])/l)); r.push([P[k][0] + (P[k + 1][0] - P[k][0])*t, P[k][1] + (P[k + 1][1] - P[k][1])*t]); const e = sm(Math.min((s - e0s[0])/CV.E0, (L - s - e0s[1])/CV.E0)); env.push(e*e); }
    let ne = 0; for (let i = 0; i <= m; i++) if (onNE(r[i][0], r[i][1])) ne++; const isNE = ne > 0.6*(m + 1), kf = isNE ? CV.NE_K : 1;
    const bowK = kf*Math.min(1, L/2.5), tgt = r.map(([x, y], i) => { const [wx, wy] = m2w(x, y), d = bow(wx, wy, CW); return [x + d[0]/CW*bowK*env[i], y + d[1]/CW*bowK*env[i]]; });
    const p = r.map(q => q.slice()), dmax = CV.DMAX*kf, f = [];
    for (let it = 0; it < CV.ITER; it++){
      for (let i = 1; i < m; i++){ const a = p[i - 1], b = p[i + 1], c = p[i]; let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1e-9; tx /= tl; ty /= tl; const nx = -ty, ny = tx;
        let fx = CV.SMOOTH*(a[0] + b[0] - 2*c[0]) + CV.TETHER*(tgt[i][0] - c[0]), fy = CV.SMOOTH*(a[1] + b[1] - 2*c[1]) + CV.TETHER*(tgt[i][1] - c[1]);
        let fn = 0;   // (the ground's pulls, across the road only)
        { const [gx, gy] = gradU(c[0], c[1]); fn -= CV.SLOPE*kf*(gx*nx + gy*ny); }
        { let best = null; for (const s of RIV.near(c[0], c[1], CV.RIV_R)){ const q = segP(c[0], c[1], s); if (q[2] < CV.RIV_R && (!best || q[2] < best[0][2])) best = [q, s]; }
          if (best){ const [q, s] = best, al = Math.abs(tx*s[4] + ty*s[5]), w = sm((al - 0.75)/0.2)*sm((CV.RIV_R - q[2])/0.35);
            if (w > 0){ const rnx = -s[5], rny = s[4]; let side = (c[0] - q[0])*rnx + (c[1] - q[1])*rny; if (Math.abs(side) < 0.02) side = (r[i][0] - q[0])*rnx + (r[i][1] - q[1])*rny; const sg = side < 0 ? -1 : 1;
              const ax = q[0] + sg*CV.RIV_D*rnx - c[0], ay = q[1] + sg*CV.RIV_D*rny - c[1]; fn += CV.RIV_K*kf*w*(ax*nx + ay*ny); } } }
        { const dw = water(c[0], c[1]); if (dw < CV.COAST_R){ const h = 0.15, gx = (water(c[0] + h, c[1]) - water(c[0] - h, c[1]))/(2*h), gy = (water(c[0], c[1] + h) - water(c[0], c[1] - h))/(2*h), gl = Math.hypot(gx, gy);
            if (gl > 1e-6){ const ux = gx/gl, uy = gy/gl, w = sm((0.5 - Math.abs(tx*ux + ty*uy))/0.3)*sm((CV.COAST_R - dw)/0.4), un = ux*nx + uy*ny;
              fn += CV.COAST_K*kf*w*(CV.COAST_D - dw)*un; if (dw < 0.15) fn += CV.WATER_K*(0.15 - dw)*un; } } }
        f[i] = [fx + fn*nx, fy + fn*ny]; }
      for (let i = 1; i < m; i++){ const c = p[i]; c[0] += CV.ETA*f[i][0]; c[1] += CV.ETA*f[i][1]; const dx = c[0] - r[i][0], dy = c[1] - r[i][1], d = Math.hypot(dx, dy), lim = dmax*env[i]; if (d > lim){ c[0] = r[i][0] + dx/d*lim; c[1] = r[i][1] + dy/d*lim; } } }
    C.r = r; C.cur = p; C.isNE = isNE; C.m = m; }
  // ---- a chain's points at a level of its bend (thinned, on the Q lattice), and the tests of one chain on its own
  const dp = (Pt, tol) => { const n = Pt.length; if (n < 3) return Pt.map((_, i) => i); const keep = new Uint8Array(n), st = [[0, n - 1]]; keep[0] = keep[n - 1] = 1;
    while (st.length){ const [a, b] = st.pop(); if (b - a < 2) continue; const [ax, ay] = Pt[a], dx = Pt[b][0] - ax, dy = Pt[b][1] - ay, L = Math.hypot(dx, dy) || 1e-9; let md = -1, mi = a + 1;
      for (let i = a + 1; i < b; i++){ const d = Math.abs((Pt[i][0] - ax)*dy - (Pt[i][1] - ay)*dx)/L; if (d > md){ md = d; mi = i; } } if (md > tol){ keep[mi] = 1; st.push([a, mi], [mi, b]); } }
    return Pt.map((_, i) => i).filter(i => keep[i]); };
  const at = (C, s) => { if (!C.cur || !s) return null; const q = C.r.map((r, i) => [r[0] + (C.cur[i][0] - r[0])*s, r[1] + (C.cur[i][1] - r[1])*s]);
    const keep = dp(q, CV.DP).filter(i => { const sa = C.L*i/C.m; return i === 0 || i === C.m || !((C.tight[0] && sa < CV.FORK_L) || (C.tight[1] && C.L - sa < CV.FORK_L)); });
    const Q = keep.map(i => [Math.round(q[i][0]*20), Math.round(q[i][1]/ky*20)]), a = [NX[C.n[0]], NY[C.n[0]]], b = [NX[C.n[C.n.length - 1]], NY[C.n[C.n.length - 1]]], out = [a];
    for (let i = 1; i < Q.length - 1; i++){ const v = Q[i], l = out[out.length - 1]; if ((v[0] === l[0] && v[1] === l[1]) || (v[0] === b[0] && v[1] === b[1])) continue; out.push(v); } out.push(b);
    if (out.length === 2 && C.n.length > 2) return null; return out.map(([X, Y]) => [X/20, Y/20*ky]); };
  const sample = (Pt, f) => { for (let i = 1; i < Pt.length; i++){ const [ax, ay] = Pt[i - 1], [bx, by] = Pt[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)/0.08)); for (let k = i === 1 ? 0 : 1; k <= n; k++) f(ax + (bx - ax)*k/n, ay + (by - ay)*k/n); } };
  // (the provinces a road passes, -1 for water; s.wet: how far of it runs over water, on the province grid: a curve may not add to it)
  const provSet = (Pt, mi) => { const s = new Set(), G = Gs[mi]; s.wet = 0; sample(Pt, (x, y) => { const [wx, wy] = m2w(x, y), c = R.worldToCell(wx, wy), p = c >= 0 ? G.prov[c] : -1, ok = p >= 0 && !G.P[p].sea && !lake(wx, wy); s.add(ok ? p : -1); if (!ok) s.wet++; }); return s; };
  const cenMin = (Pt, C) => { let d = Infinity; const ends = new Set([C.n[0], C.n[C.n.length - 1]]); for (let i = 1; i < Pt.length; i++){ const s = [Pt[i - 1][0], Pt[i - 1][1], Pt[i][0], Pt[i][1]], mx0 = (s[0] + s[2])/2, my0 = (s[1] + s[3])/2, rr = Math.hypot(s[2] - s[0], s[3] - s[1])/2 + CV.CENTRE_R;
      for (const c of CG.near(mx0, my0, rr)){ if (ends.has(c[4]) || !C.ms.includes(c[5])) continue; d = Math.min(d, segP(c[0], c[1], s)[2]); } } return d; };
  const eqSet = (a, b) => a.size === b.size && [...a].every(x => b.has(x)) && a.wet*0.08 <= b.wet*0.08 + 0.1;   // (a: the curve's, b: the old line's)
  for (const C of chains){ if (!C.cur){ C.lv = 3; continue; } C.prov0 = C.ms.map(mi => provSet(C.P, mi)); C.cen0 = cenMin(C.P, C);
    C.lv = 3; for (let l = 0; l < 3; l++){ const Pt = at(C, CV.LEVELS[l]); if (!Pt) continue;
      if (!C.ms.every((mi, k) => eqSet(provSet(Pt, mi), C.prov0[k]))){ if (!l) stat.prov++; continue; }
      if (cenMin(Pt, C) < Math.min(CV.CENTRE_R, C.cen0 - 0.02)){ if (!l) stat.near++; continue; }
      C.lv = l; break; } }
  // ---- the roads among themselves: a bent road that now crosses another, or comes within CLOSE of one it was not that close to, bends less
  const geom = C => C.lv < 3 ? C.pts || (C.pts = at(C, CV.LEVELS[C.lv])) : C.P;
  const X = (a, b, c, d) => { const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1], den = rx*sy - ry*sx; if (Math.abs(den) < 1e-12) return null;
    const t = ((c[0] - a[0])*sy - (c[1] - a[1])*sx)/den, u = ((c[0] - a[0])*ry - (c[1] - a[1])*rx)/den; return t > 1e-9 && t < 1 - 1e-9 && u > 1e-9 && u < 1 - 1e-9 ? [a[0] + rx*t, a[1] + ry*t] : null; };
  const segSeg = (a, b, c, d) => X(a, b, c, d) ? 0 : Math.min(segP(a[0], a[1], [...c, ...d])[2], segP(b[0], b[1], [...c, ...d])[2], segP(c[0], c[1], [...a, ...b])[2], segP(d[0], d[1], [...a, ...b])[2]);
  const polyD = (A, B, ex) => { let d = Infinity; for (let i = 1; i < A.length; i++) for (let j = 1; j < B.length; j++){ if (ex(A[i - 1], A[i]) || ex(B[j - 1], B[j])) continue; d = Math.min(d, segSeg(A[i - 1], A[i], B[j - 1], B[j])); } return d; };
  const ends = new Map(); chains.forEach((C, ci) => { for (const v of [C.n[0], C.n[C.n.length - 1]]){ let a = ends.get(v); if (!a) ends.set(v, a = []); if (!a.includes(ci)) a.push(ci); } });
  for (let round = 0; round < 12; round++){ const SG = segGrid(); chains.forEach((C, ci) => { const Pt = geom(C); for (let i = 1; i < Pt.length; i++) SG.add([Pt[i - 1][0], Pt[i - 1][1], Pt[i][0], Pt[i][1], ci, i]); });
    const bad = new Set();
    chains.forEach((C, ci) => { if (C.lv === 3) return; const Pt = geom(C), ends = [C.n[0], C.n[C.n.length - 1]];
      for (let i = 1; i < Pt.length && !bad.has(ci); i++){ const s = [Pt[i - 1][0], Pt[i - 1][1], Pt[i][0], Pt[i][1]], rr = Math.hypot(s[2] - s[0], s[3] - s[1])/2 + CV.CLOSE + 0.01;
        for (const o of SG.near((s[0] + s[2])/2, (s[1] + s[3])/2, rr)){ const cj = o[4]; if (cj === ci) continue; const D = chains[cj]; if (!C.ms.some(m => D.ms.includes(m))) continue;
          const sh = ends.filter(e => e === D.n[0] || e === D.n[D.n.length - 1]).map(cM), nearSh = (a, b) => sh.some(q => Math.hypot((a[0] + b[0])/2 - q[0], (a[1] + b[1])/2 - q[1]) < 0.3 + Math.hypot(b[0] - a[0], b[1] - a[1])/2);
          const a = [s[0], s[1]], b = [s[2], s[3]], c = [o[0], o[1]], d = [o[2], o[3]];
          if (X(a, b, c, d)){ if (sh.some(q => { const p = X(a, b, c, d); return Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.03; })) continue; bad.add(ci); if (D.lv < 3) bad.add(cj); stat.cross++; break; }
          if (nearSh(a, b) || nearSh(c, d)) continue; const dn = segSeg(a, b, c, d); if (dn >= CV.CLOSE) continue;
          // (as close as that before? then it is not the bend's doing)
          if (dn >= polyD(C.P, D.P, nearSh) - 0.005) continue; bad.add(ci); if (D.lv < 3) bad.add(cj); stat.close++; break; } } });
    // (and no new kink: a sharp turn with a short leg, or two roads leaving a fork close together with a short leg, the audit's tests)
    const ang = (o, a, b) => { const ux = a[0] - o[0], uy = a[1] - o[1], vx = b[0] - o[0], vy = b[1] - o[1]; return Math.acos(Math.max(-1, Math.min(1, (ux*vx + uy*vy)/((Math.hypot(ux, uy)*Math.hypot(vx, vy)) || 1e-12))))*180/Math.PI; };
    const leg = (C, v, orig) => { const Pt = orig ? C.P : geom(C); return C.n[0] === v ? [Pt[0], Pt[1]] : [Pt[Pt.length - 1], Pt[Pt.length - 2]]; };
    chains.forEach((C, ci) => { if (C.lv === 3 || bad.has(ci)) return; const Pt = geom(C);
      for (let i = 1; i + 1 < Pt.length; i++){ const l = Math.min(Math.hypot(Pt[i][0] - Pt[i - 1][0], Pt[i][1] - Pt[i - 1][1]), Math.hypot(Pt[i + 1][0] - Pt[i][0], Pt[i + 1][1] - Pt[i][1]));
        if (180 - ang(Pt[i], Pt[i - 1], Pt[i + 1]) > CV.HOOK_A && l < CV.FORK_L){ bad.add(ci); stat.kink++; return; } }
      for (const v of [C.n[0], C.n[C.n.length - 1]]) for (const cj of ends.get(v)){ if (cj === ci) continue; const D = chains[cj]; if (!C.ms.some(m => D.ms.includes(m))) continue;
        // (where only two roads meet, a road going on into the next piece of itself: no turn sharper than HOOK_A there either)
        const lim = adj[v].size === 2 ? 180 - CV.HOOK_A : CV.TIGHT - 5;
        const [o, a] = leg(C, v), [, b] = leg(D, v); if (ang(o, a, b) >= lim || Math.min(Math.hypot(a[0] - o[0], a[1] - o[1]), Math.hypot(b[0] - o[0], b[1] - o[1])) >= CV.FORK_L) continue;
        const [o0, a0] = leg(C, v, true), [, b0] = leg(D, v, true); if (ang(o0, a0, b0) < lim && Math.min(Math.hypot(a0[0] - o0[0], a0[1] - o0[1]), Math.hypot(b0[0] - o0[0], b0[1] - o0[1])) < CV.FORK_L) continue;
        bad.add(ci); if (D.lv < 3) bad.add(cj); stat.fork++; return; } });
    if (!bad.size) break; for (const ci of bad){ const C = chains[ci]; C.pts = null; let l = C.lv + 1;
      for (; l < 3; l++){ const Pt = at(C, CV.LEVELS[l]); if (Pt && C.ms.every((mi, k) => eqSet(provSet(Pt, mi), C.prov0[k])) && cenMin(Pt, C) >= Math.min(CV.CENTRE_R, C.cen0 - 0.02)) break; } C.lv = l; } }
  // ---- the new points into the graph: each bent chain's old inside nodes replaced by the new ones, the ways on it carried through
  for (const C of chains){ stat.levels[C.lv]++; if (C.lv === 3) continue; const Pt = geom(C), n = C.n, v0 = n[0], vk = n[n.length - 1], ws = new Set(WI.get(ek(v0, n[1])) || []);
    for (let i = 1; i < n.length; i++) delE(n[i - 1], n[i]); for (let i = 1; i < n.length - 1; i++){ alive[n[i]] = false; byKey.delete(K(NX[n[i]], NY[n[i]])); }
    const nn = [v0]; for (let i = 1; i < Pt.length - 1; i++){ let X0 = Math.round(Pt[i][0]*20), Y0 = Math.round(Pt[i][1]/ky*20); while (byKey.has(K(X0, Y0))) X0++; nn.push(nodeQ(X0, Y0)); } nn.push(vk);
    for (let i = 1; i < nn.length; i++) addE(nn[i - 1], nn[i], C.at);
    const old = n.join(','), rev = n.slice().reverse().join(','), k = n.length;
    reway(ws, L0 => { const o = []; for (let i = 0; i < L0.length;){ if (i + k <= L0.length){ const s = L0.slice(i, i + k).join(','); if (s === old){ o.push(...nn.slice(0, -1)); i += k - 1; continue; } if (s === rev){ o.push(...nn.slice(1).reverse()); i += k - 1; continue; } } o.push(L0[i]); i++; } return o; });
    stat.bent++; }
  log(`  roadcurve: ${stat.chains} roads between forks, ${stat.short} too short to bend; bent ${stat.bent} (in full ${stat.levels[0]}, two thirds ${stat.levels[1]}, one third ${stat.levels[2]}), left straight ${stat.levels[3] - stat.short}; held back for: provinces passed ${stat.prov}, a centre near ${stat.near}, crossing ${stat.cross}, too close ${stat.close}, a sharp turn ${stat.kink}, a narrow fork ${stat.fork}`);
  return stat; }
// the slow, wide bend of a road of its own: a smooth field (index.html meander's noise, its own seed), world units
let bowF = null; function bow(x, y, CW){ if (!bowF){ const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), fnSource = require('./road-load.js').fnSource;
    bowF = new Function(['vnoise', 'meander'].map(n => fnSource(html, n)).join('\n') + '\nreturn meander;')(); }
  return bowF(x, y, CW*CV.BOW_LAM, CW*CV.BOW_AMP, 40); }
module.exports = roadcurve; module.exports.CV = CV;
if (require.main === module){ const file = path.join(__dirname, '..', 'lines.js'), fi = process.argv.indexOf('--from');
  // --from <git ref>: start again from that commit's lines.js (the network as tools/build-lines.js made it, before roadfix: net v1), e.g. after
  // a change to roadfix or roadcurve; the rest of lines.js is taken from there as it is
  let lines = null; if (fi > 0){ const w = {}; new Function('window', require('child_process').execFileSync('git', ['show', process.argv[fi + 1] + ':lines.js'], {cwd:path.join(__dirname, '..'), encoding:'utf8', maxBuffer:1 << 28}))(w); lines = w.LINES;
    if (!lines.net || lines.net.cv) throw new Error('--from: that lines.js is already curved; give a commit before the roads were cleaned (net v1)'); }
  const Ld = require('./road-load.js')({lines});
  if (Ld.LINES.net && Ld.LINES.net.cv){ console.log('lines.js: the roads are already curved (net.cv): nothing to do (--from <ref> starts again from an older lines.js)'); process.exit(0); }
  const out = require('./roadfix.js')(Ld.LINES, Ld.R, console.log, {curve:roadcurve});
  fs.writeFileSync(file, '// Generated by tools/build-lines.js from Natural Earth rivers, roads and railroads (public domain).\nwindow.LINES = ' + JSON.stringify(out) + ';\n'); console.log('wrote ' + file); }
