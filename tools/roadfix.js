// The road joins made clean (ROADS job): the road graph of lines.js net (tools/roadnet.js: the Natural Earth roads with the junctions the ways
// made on them, and the generated roads) has broken joins where Natural Earth's pieces and the generated ways meet: ends that stop just short
// of a road or run a little past it, roads crossing with no junction, junctions bunched together, short kinks and doubled-back bits. This
// rewrites the graph of both maps (the classic map of world.js and the nations world's split) so that
//   - every crossing of two roads is a junction (a node both roads pass through),
//   - a road end that stops within GAP of another road is snapped onto it (a junction there), and a dead end within LINK of a road or a
//     province centre is joined to it by a short straight piece over land; one that still leads nowhere is removed back to its fork,
//   - a tail running less than TAIL past a fork (an overshoot) is removed, as is any dead-end stub (ends at a coast or a big lake's shore
//     stay); a road that stops at a border is a crossing only once it is joined to a road across the border (within LINK_B, over land): with
//     none there it is a dead end like any other,
//   - junctions within MERGE of each other are merged into one (into the province centre when one of them is a centre: centres never move),
//     and a piece of road shorter than SHORT is closed up; a point within ZIP of a road it is not on is put on that road (two roads running
//     along each other become one),
//   - a sharp turn (over HOOK_A degrees) with a short leg (under HOOK_L) is cut straight, and two roads leaving a fork within FORK_A degrees
//     of each other share the first stretch (the shorter one's end becomes the fork) instead of running back along each other,
//   - two roads between the same two junctions running close together (a thin eye: the shorter under DBL_L, within DBL_H all along), or a
//     road beside a two-piece road through a third junction (a long thin triangle: under TRI_L, within TRI_0 + TRI_K x its length, at most
//     TRI_H) become one: the one road goes and the ways on it are carried onto the other;
// and every link's way (its node list from one province centre to the other) is carried through each step, then encoded again as the choices
// at the forks of the new graph. The rules' data (road pairs, levels, the split's pairs, province centres, the lanes) is not touched: only the
// drawn roads and the ways along them (net.roads, net.maps[v].roads, the links' choices). The result is net format 2: every road line is in net
// (shared: net.roads; a map's own: net.maps[v].roads) and the Natural Earth roads of lines.js `roads` (kept as they are, for
// tools/build-provsplit.js) are not part of the graph (rules/map.js netOf).
//   node tools/roadfix.js            rewrites lines.js (tools/build-lines.js runs the same step on a fresh build)
//   require('./roadfix.js')(LINES, R) -> a new LINES object (R: the rules' map helpers, as tools/road-load.js gives them)
'use strict';
// the big lakes (coast.js LAKES, as tools/roadnet.js cuts them from the land): a road may end at a lake shore as at the sea. lakeAt(R) ->
// (world x, y) -> inside a lake
function lakeAt(R){ const w = {}; new Function('window', require('fs').readFileSync(require('path').join(__dirname, '..', 'coast.js'), 'utf8'))(w); const CW = R.HS*R.SQ3, RH = R.HS*1.5;
  const rings = (w.LAKES || []).map(ring => { let x = 0, y = 0; const pts = []; for (let i = 0; i < ring.length; i += 2){ x += ring[i]; y += ring[i + 1]; pts.push([R.OX + CW*x/10, R.OY + RH*y/10]); }
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const [a, b] of pts){ x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); } return {pts, x0, y0, x1, y1}; });
  return (x, y) => { let inside = false; for (const r of rings){ if (x < r.x0 || x > r.x1 || y < r.y0 || y > r.y1) continue; const P = r.pts; for (let i = 0, j = P.length - 1; i < P.length; j = i++){ const [xa, ya] = P[i], [xb, yb] = P[j]; if ((ya > y) !== (yb > y) && x < xa + (y - ya)/(yb - ya)*(xb - xa)) inside = !inside; } } return inside; }; }
const TH = {ZIP:0.15, SHORT:0.12, GAP:0.5, LINK:1.0, TAIL:1.0, TAIL_END:0.5, MERGE:0.45, MERGE_D:0.5, MERGE_C:0.4, PUSH:0.5, DETOUR:0.35, HOOK_A:100, HOOK_L:0.6, FORK_A:20, END_R:0.6,
  LINK_B:2.5, CROSS_R:1.2, DBL_L:2.5, DBL_H:0.8, TRI_L:4, TRI_H:0.55, TRI_0:0.15, TRI_K:0.25};   // cells
function roadfix(L, R, log = () => {}, opt = {}){
  const N0 = L.net; if (!N0 || (N0.v !== 1 && N0.v !== 2)) throw new Error('roadfix: lines.js has no network');
  const vs = [0, R.MAP_NEW].filter((v, i) => i === 0 || (v && R.mapOf(v))), Gs = vs.map(v => R.mapOf(v)), NM = vs.length;
  for (const G of Gs){ G.net = undefined; } const nets = Gs.map(G => R.netOf(G, L));
  const RH = R.HS*1.5, CW = R.HS*R.SQ3, ky = RH/CW;   // metric: cells; a row is ky (0.866) cells high
  // ---- the union graph: nodes by Q key; edges with their class in the shared lines (s) and in each map's own lines (o[m])
  const NX = [], NY = [], alive = [], byKey = new Map(), K = (x, y) => x*8192 + y;
  const nodeQ = (x, y) => { const k = K(x, y); let i = byKey.get(k); if (i === undefined){ i = NX.length; NX.push(x); NY.push(y); alive.push(true); byKey.set(k, i); } return i; };
  const adj = [], E = new Map(), ek = (a, b) => a < b ? a*1048576 + b : b*1048576 + a;
  const nb = i => adj[i] || (adj[i] = new Set());
  const mx = i => NX[i]/20, my = i => NY[i]/20*ky, dist = (a, b) => Math.hypot(mx(a) - mx(b), my(a) - my(b));
  const wxy = i => [R.OX + CW*NX[i]/20, R.OY + RH*NY[i]/20];
  const pres = (e, m) => e.s > 0 || e.o[m] > 0, clsM = (e, m) => Math.max(e.s, e.o[m]);
  const samePres = (e, f) => (e.s > 0) === (f.s > 0) && e.o.every((v, m) => (v > 0) === (f.o[m] > 0));   // (on the same maps, in the same lines' kind)
  const getE = (a, b) => E.get(ek(a, b));
  const addE = (a, b, at) => { if (a === b) return; const k = ek(a, b); let e = E.get(k); if (!e){ e = {a:Math.min(a, b), b:Math.max(a, b), s:0, o:new Array(NM).fill(0)}; E.set(k, e); nb(a).add(b); nb(b).add(a); }
    e.s = Math.max(e.s, at.s); for (let m = 0; m < NM; m++) e.o[m] = Math.max(e.o[m], at.o[m]); return e; };
  const delE = (a, b) => { E.delete(ek(a, b)); nb(a).delete(b); nb(b).delete(a); };
  for (let mi = 0; mi < NM; mi++){ const net = nets[mi]; for (const Ln of net.lines){ if (!Ln.own && mi > 0) continue;   // (the shared lines once)
      for (let i = 1; i < Ln.n.length; i++){ const a = nodeQ(net.X[Ln.n[i - 1]], net.Y[Ln.n[i - 1]]), b = nodeQ(net.X[Ln.n[i]], net.Y[Ln.n[i]]); if (a === b) continue;
        const at = {s:0, o:new Array(NM).fill(0)}; if (Ln.own) at.o[mi] = Ln.cls; else at.s = Ln.cls; addE(a, b, at); } } }
  // province centres (never moved, never removed): per map
  const centre = Gs.map((G, mi) => { const s = new Set(); for (const P of G.P){ if (P.sea) continue; const c = nets[mi].cOf(P.id); if (c !== undefined) s.add(nodeQ(nets[mi].X[c], nets[mi].Y[c])); } return s; });
  const isCentre = i => centre.some(s => s.has(i));
  // ---- the ways: node lists; m: -1 for a way of both maps (the shared graph), else the map's index. Index: edge key -> the ways on it
  const ways = [], WI = new Map();
  const idxAdd = w => { for (let i = 1; i < w.n.length; i++){ const k = ek(w.n[i - 1], w.n[i]); let s = WI.get(k); if (!s) WI.set(k, s = new Set()); s.add(w); } };
  const idxDel = w => { for (let i = 1; i < w.n.length; i++){ const s = WI.get(ek(w.n[i - 1], w.n[i])); if (s){ s.delete(w); if (!s.size) WI.delete(ek(w.n[i - 1], w.n[i])); } } };
  const tidy = n => { const o = []; for (const v of n) if (o[o.length - 1] !== v) o.push(v);   // (consecutive repeats dropped, loops cut out)
    for (let i = 0; i < o.length; i++){ const j = o.lastIndexOf(o[i]); if (j > i) o.splice(i + 1, j - i); } return o; };
  const wayOf = (mi, a, b, own) => { const net = nets[mi], w = net.way(a, b); if (!w) throw new Error(`roadfix: link ${a}-${b} has no way`); return w.map(i => nodeQ(net.X[i], net.Y[i])); };
  for (const [a, b] of N0.links || []){ const w = {a, b, m:-1, n:tidy(wayOf(0, a, b))}; ways.push(w); }
  vs.forEach((v, mi) => { const MD = N0.maps && N0.maps[v]; for (const [a, b] of (MD && MD.links) || []){ const w = {a, b, m:mi, n:tidy(wayOf(mi, a, b))}; ways.push(w); } });
  for (const w of ways) idxAdd(w);
  const thru0 = (() => ways.filter(w => w.n.some((v, k) => k > 0 && k < w.n.length - 1 && isCentre(v))).length)();
  const wayOk = w => w.n.every((v, i) => i === 0 || (e => e && (w.m < 0 ? e.s > 0 : pres(e, w.m)))(getE(w.n[i - 1], v)));
  { const bad = ways.filter(w => !wayOk(w)); if (bad.length) throw new Error(`roadfix: ${bad.length} ways off the graph at the start`); }
  const onWay = (a, b) => WI.has(ek(a, b));
  // a way never passes through a third province's centre (a force on it would be drawn crossing that province's heart): node c may join
  // the ways `ws` only when it is no centre, or the centre one of them ends at
  // merging node v into r lengthens no way through v by more than DETOUR (cells): the ways keep their line
  // (detour(v, x, y, grp): how much longer the ways through v get with v moved to metric point (x, y), the nodes of grp moving there too)
  const detour = (v, x, y, grp) => { let worst = 0; const dp = (a, X, Y) => grp.has(a) ? 0 : Math.hypot(mx(a) - X, my(a) - Y);
    for (const w of waysAt(v)) for (let k = 0; k < w.n.length; k++){ if (w.n[k] !== v) continue; const p = w.n[k - 1], q = w.n[k + 1];
      const d0 = (p !== undefined ? dist(p, v) : 0) + (q !== undefined ? dist(v, q) : 0), d1 = (p !== undefined ? dp(p, x, y) : 0) + (q !== undefined ? dp(q, x, y) : 0); worst = Math.max(worst, d1 - d0); } return worst; };
  const detourOk = (v, r) => detour(v, mx(r), my(r), new Set([v, r])) <= TH.DETOUR;
  const centreFree = (c, ws) => !isCentre(c) || [...ws].every(w => w.n[0] === c || w.n[w.n.length - 1] === c);
  const reway = (ws, fn) => { for (const w of [...ws]){ idxDel(w); w.n = tidy(fn(w.n)); idxAdd(w); } };
  const waysAt = i => { const s = new Set(); for (const j of nb(i)) for (const w of WI.get(ek(i, j)) || []) s.add(w); return s; };
  // ---- the edits
  // put node n on edge a-b (n not a or b): the edge becomes a-n-b, the ways on it pass through n
  const split = (a, b, n) => { const e = getE(a, b); if (!e || n === a || n === b) return; const at = {s:e.s, o:e.o.slice()}, ws = WI.get(ek(a, b)) || new Set();
    delE(a, b); addE(a, n, at); addE(n, b, at);
    reway(ws, L0 => { const o = [L0[0]]; for (let i = 1; i < L0.length; i++){ const p = L0[i - 1], q = L0[i]; if ((p === a && q === b) || (p === b && q === a)) o.push(n); o.push(q); } return o; }); };
  // merge node n into node r (r keeps its place): n's roads come to r, the ways through n pass through r
  const merge = (n, r) => { if (n === r) return; const ws = waysAt(n);
    for (const q of [...nb(n)]){ const e = getE(n, q), at = {s:e.s, o:e.o.slice()}; delE(n, q); if (q !== r) addE(r, q, at); }
    reway(ws, L0 => L0.map(v => v === n ? r : v)); alive[n] = false; byKey.delete(K(NX[n], NY[n])); };
  // move node n to Q point (x, y) (merged into a node already there)
  const move = (n, x, y) => { const k = K(x, y), o = byKey.get(k); if (o !== undefined && o !== n) return merge(n, o), o; byKey.delete(K(NX[n], NY[n])); NX[n] = x; NY[n] = y; byKey.set(k, n); return n; };
  // a node at Q point (x, y) on edge a-b (an end of it when within `snapEnd` cells of one)
  const nodeOn = (a, b, x, y, snapEnd = 0.15) => { for (const c of [a, b]) if (Math.hypot(NX[c]/20 - x/20, (NY[c] - y)/20*ky) < snapEnd) return c;
    const k = K(x, y), o = byKey.get(k); if (o !== undefined) return o; const n = nodeQ(x, y); split(a, b, n); return n; };
  const deg = (i, m) => { let d = 0; for (const j of nb(i)) if (pres(getE(i, j), m)) d++; return d; };
  // ---- the segment grid (rebuilt for each pass), metric cells
  const GB = 2; let grid = null;
  const buildGrid = () => { grid = new Map(); for (const e of E.values()){ const x0 = Math.min(mx(e.a), mx(e.b)), x1 = Math.max(mx(e.a), mx(e.b)), y0 = Math.min(my(e.a), my(e.b)), y1 = Math.max(my(e.a), my(e.b));
      for (let x = Math.floor(x0/GB); x <= Math.floor(x1/GB); x++) for (let y = Math.floor(y0/GB); y <= Math.floor(y1/GB); y++){ const k = x*100000 + y; let g = grid.get(k); if (!g) grid.set(k, g = []); g.push(e); } } };
  const edgesNear = (x, y, r) => { const s = new Set(); for (let gx = Math.floor((x - r)/GB); gx <= Math.floor((x + r)/GB); gx++) for (let gy = Math.floor((y - r)/GB); gy <= Math.floor((y + r)/GB); gy++) for (const e of grid.get(gx*100000 + gy) || []) if (E.get(ek(e.a, e.b)) === e) s.add(e); return [...s]; };
  const proj = (px, py, e) => { const ax = mx(e.a), ay = my(e.a), dx = mx(e.b) - ax, dy = my(e.b) - ay, l2 = dx*dx + dy*dy || 1e-12, t = Math.max(0, Math.min(1, ((px - ax)*dx + (py - ay)*dy)/l2)); return {t, x:ax + dx*t, y:ay + dy*t, d:Math.hypot(ax + dx*t - px, ay + dy*t - py)}; };
  const toQ = (x, y) => [Math.round(x*20), Math.round(y/ky*20)];
  // land along a straight piece, on every map where the road is (sampled every 0.1 cell)
  const landAt = (mi, x, y) => { const c = R.worldToCell(R.OX + CW*x, R.OY + RH*y/ky); if (c < 0) return false; const p = Gs[mi].prov[c]; return p >= 0 && !Gs[mi].P[p].sea; };
  const landLine = (ms, x0, y0, x1, y1) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)/0.1)); for (let k = 0; k <= n; k++){ const t = k/n; for (const m of ms) if (!landAt(m, x0 + (x1 - x0)*t, y0 + (y1 - y0)*t)) return false; } return true; };
  // an end that may stay: at a coast (sea or lake within END_R: 'coast'), at the map's edge ('edge'), or at a border ('border': another
  // country's land within END_R). A border end is a crossing only once it is joined to a road across the border (ends(): LINK_B)
  const lake = lakeAt(R);
  const endOk = (i, mi) => { const G = Gs[mi], [x, y] = wxy(i), c0 = R.worldToCell(x, y), p0 = c0 >= 0 ? G.prov[c0] : -1, r = CW*TH.END_R; if (x < CW || x > (R.W - 1)*CW) return 'edge';
    let border = false; for (let k = 0; k <= 24; k++){ const a = k*Math.PI/6, f = k === 0 ? 0 : k <= 12 ? 1 : 0.5, c = R.worldToCell(x + Math.cos(a)*r*f, y + Math.sin(a)*r*f); if (c < 0){ border = true; continue; } const p = G.prov[c];
      if (p < 0 || G.P[p].sea || lake(x + Math.cos(a)*r*f, y + Math.sin(a)*r*f)) return 'coast'; if (p0 >= 0 && G.P[p].country !== G.P[p0].country) border = true; } return border ? 'border' : false; };
  const crossedAt = new Set();   // (an end joined across a border once is not joined again: two ends facing each other could undo each other's join)
  const countryAt = (mi, x, y) => { const c = R.worldToCell(R.OX + CW*x, R.OY + RH*y/ky); if (c < 0) return -1; const p = Gs[mi].prov[c]; return p >= 0 && !Gs[mi].P[p].sea ? Gs[mi].P[p].country : -1; };
  const stat = {zip:0, cross:0, snap:0, link:0, linkB:0, tail:0, stub:0, stubLen:0, merge:0, hook:0, fork:0, dbl:0, tri:0};
  // (1) every crossing a junction
  function crossings(){ buildGrid(); const ins = new Map(); let n = 0;   // edge -> [[t, node]]
    const X = (e, f) => { const ax = mx(e.a), ay = my(e.a), rx = mx(e.b) - ax, ry = my(e.b) - ay, cx = mx(f.a), cy = my(f.a), sx = mx(f.b) - cx, sy = my(f.b) - cy, den = rx*sy - ry*sx; if (Math.abs(den) < 1e-12) return null;
      const t = ((cx - ax)*sy - (cy - ay)*sx)/den, u = ((cx - ax)*ry - (cy - ay)*rx)/den; return t > 1e-6 && t < 1 - 1e-6 && u > 1e-6 && u < 1 - 1e-6 ? [t, u, ax + rx*t, ay + ry*t] : null; };
    const seen = new Set();
    for (const g of grid.values()) for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++){ const e = g[i], f = g[j]; if (e === f || e.a === f.a || e.a === f.b || e.b === f.a || e.b === f.b) continue;
      const pk = ek(e.a, e.b) + ':' + ek(f.a, f.b); if (seen.has(pk)) continue; seen.add(pk);
      let common = false; for (let m = 0; m < NM; m++) if (pres(e, m) && pres(f, m)) common = true; if (!common) continue;
      const r = X(e, f); if (!r) continue; const [x, y] = toQ(r[2], r[3]), v0 = byKey.get(K(x, y)); if (v0 !== undefined && !centreFree(v0, new Set([...(WI.get(ek(e.a, e.b)) || []), ...(WI.get(ek(f.a, f.b)) || [])]))) continue; const v = nodeQ(x, y);
      for (const [h, t] of [[e, r[0]], [f, r[1]]]){ if (v === h.a || v === h.b) continue; let L0 = ins.get(h); if (!L0) ins.set(h, L0 = []); L0.push([t, v]); } n++; }
    for (const [e, L0] of ins){ L0.sort((p, q) => p[0] - q[0]); let a = e.a; for (const [, v] of L0){ if (v === a || !getE(a, e.b)) continue; split(a, e.b, v); a = v; } }
    stat.cross += n; return n; }
  // (2) the ends: snapped onto a road just short of them, joined to one near, or removed back to their fork
  function ends(){ let n = 0; buildGrid();
    for (let mi = NM - 1; mi >= 0; mi--) for (let i = 0; i < NX.length; i++){ if (!alive[i] || !adj[i] || deg(i, mi) !== 1 || centre[mi].has(i)) continue;
      // the chain back to the fork (on this map)
      const ch = [i]; let len = 0, prev = -1, cur = i; for (let g = 0; g < 100000; g++){ const nx = [...nb(cur)].filter(j => j !== prev && pres(getE(cur, j), mi)); if (nx.length !== 1) break; len += dist(cur, nx[0]); prev = cur; cur = nx[0]; ch.push(cur); if (deg(cur, mi) !== 2 || centre[mi].has(cur)) break; }
      const fk = ch[ch.length - 1], forked = deg(fk, mi) >= 3 || centre[mi].has(fk), ok = endOk(i, mi);
      if (ch.length < 2) continue; if (ch.some((v, k) => k && onWay(ch[k - 1], v))) continue;
      const e0 = getE(i, ch[1]), ms = []; for (let m = 0; m < NM; m++) if (pres(e0, m)) ms.push(m);
      const drop = () => { for (let k = 1; k < ch.length; k++){ const e = getE(ch[k - 1], ch[k]); if (!e) continue; if (e.s > 0){ for (let m = 0; m < NM; m++) if (m !== mi) e.o[m] = Math.max(e.o[m], e.s); e.s = 0; } e.o[mi] = 0; if (!pres(e, 0) && (NM < 2 || !pres(e, 1))) delE(ch[k - 1], ch[k]); } n++; };
      if (forked && len < (ok ? TH.TAIL_END : TH.TAIL)){ drop(); stat.tail++; continue; }
      if (ok === 'coast' || ok === 'edge') continue;
      const own = new Set(ch.slice(1).map((v, k) => ek(ch[k], v))); let best = null;
      // a road stopping at a border: a crossing, joined by a straight piece over land to the nearest road across the border (another
      // country's, on every map this road is on) within LINK_B; with no road across it is a dead end like any other
      if (ok === 'border'){ const k0 = countryAt(mi, mx(i), my(i));
        for (const e of edgesNear(mx(i), my(i), TH.LINK_B)){ if (own.has(ek(e.a, e.b)) || e.a === i || e.b === i) continue; if (!ms.every(m => e.s > 0 || e.o[m] > 0)) continue; if (ms.length > 1 && !(e.s > 0)) continue;
          const p = proj(mx(i), my(i), e), k1 = countryAt(mi, p.x, p.y); if (p.d < TH.LINK_B && k1 >= 0 && k1 !== k0 && (!best || p.d < best.p.d)) best = {e, p}; }
        if (best && landLine(ms, mx(i), my(i), best.p.x, best.p.y)){ const t = nodeOn(best.e.a, best.e.b, ...toQ(best.p.x, best.p.y), 0.2);
          if (t !== i && alive[t] && !ch.includes(t) && !crossedAt.has(K(NX[i], NY[i]))){ crossedAt.add(K(NX[i], NY[i])); addE(i, t, {s:e0.s, o:e0.o.slice()}); stat.linkB++; n++; continue; } }
        best = null; }
      // a road near: the nearest point on an edge present on every map this end's road is on (not the end's own road)
      for (const e of edgesNear(mx(i), my(i), TH.LINK)){ if (own.has(ek(e.a, e.b)) || e.a === i || e.b === i) continue; if (!ms.every(m => e.s > 0 || e.o[m] > 0)) continue; if (ms.length > 1 && !(e.s > 0)) continue;
        const p = proj(mx(i), my(i), e); if (p.d < TH.LINK && (!best || p.d < best.p.d)) best = {e, p}; }
      for (const c of centre[mi]) if (Math.hypot(mx(c) - mx(i), my(c) - my(i)) < TH.LINK && (!best || Math.hypot(mx(c) - mx(i), my(c) - my(i)) < best.p.d)) best = {c, p:{d:Math.hypot(mx(c) - mx(i), my(c) - my(i)), x:mx(c), y:my(c)}};
      if (best && best.p.d < TH.GAP){ const t = best.c !== undefined ? best.c : nodeOn(best.e.a, best.e.b, ...toQ(best.p.x, best.p.y), 0.2);
        if (t !== i && alive[t] && !ch.includes(t)){ merge(i, t); stat.snap++; n++; continue; } }
      if (best && landLine(ms, mx(i), my(i), best.p.x, best.p.y)){ const t = best.c !== undefined ? best.c : nodeOn(best.e.a, best.e.b, ...toQ(best.p.x, best.p.y), 0.2);
        if (t !== i && alive[t] && !ch.includes(t)){ const at = {s:e0.s, o:e0.o.slice()}; addE(i, t, at); stat.link++; n++; continue; } }
      drop(); if (forked && len < TH.TAIL) stat.tail++; else { stat.stub++; stat.stubLen += len; } }
    return n; }
  // (3) junctions close together merged (forks: three roads or more, and the province centres)
  function mergeClose(){ let n = 0; const F = []; for (let i = 0; i < NX.length; i++) if (alive[i] && adj[i] && (adj[i].size >= 3 || (isCentre(i) && adj[i].size))) F.push(i);
    const fg = new Map(), gk = (x, y) => Math.floor(x/GB)*100000 + Math.floor(y/GB); for (const i of F){ const k = gk(mx(i), my(i)); let a = fg.get(k); if (!a) fg.set(k, a = []); a.push(i); }
    const pairs = []; for (const i of F){ const x = mx(i), y = my(i); for (let gx = Math.floor(x/GB) - 1; gx <= Math.floor(x/GB) + 1; gx++) for (let gy = Math.floor(y/GB) - 1; gy <= Math.floor(y/GB) + 1; gy++) for (const j of fg.get(gx*100000 + gy) || []){ if (j <= i) continue; const d = dist(i, j); if (d < TH.MERGE) pairs.push([d, i, j]); } }
    pairs.sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2]);
    const grp = new Map(); const gOf = i => { let g = grp.get(i); if (!g) grp.set(i, g = {m:[i]}); return g; };
    for (const [, i, j] of pairs){ const gi = gOf(i), gj = gOf(j); if (gi === gj) continue; const all = gi.m.concat(gj.m); if (all.filter(isCentre).length > 1) continue;
      let far = 0; for (const a of all) for (const b of all) far = Math.max(far, dist(a, b)); if (far > TH.MERGE_D) continue; const g = {m:all}; for (const v of all) grp.set(v, g); }
    const done = new Set(); for (const g of grp.values()){ if (done.has(g) || g.m.length < 2) continue; done.add(g); const live = g.m.filter(v => alive[v]); if (live.length < 2) continue;
      const c = live.find(isCentre); let r;
      if (c !== undefined){ r = c; for (let k = live.length - 1; k >= 0; k--) if (live[k] !== c && (dist(live[k], c) >= TH.MERGE_C || !centreFree(c, waysAt(live[k])))) live.splice(k, 1); } else { // the place: a member's or the middle, where the ways through the group are lengthened least (the busiest junction first)
        const imp = v => waysAt(v).size*16 + adj[v].size, grp = new Set(live), cand = live.slice().sort((p, q) => imp(q) - imp(p)).map(v => [mx(v), my(v), v]);
        cand.push([live.reduce((t, v) => t + mx(v), 0)/live.length, live.reduce((t, v) => t + my(v), 0)/live.length, -1]);
        let best = null; for (const [x, y, v] of cand){ const d = Math.max(...live.map(u => detour(u, x, y, grp))); if (!best || d < best.d - 1e-9) best = {d, x, y, v}; }
        r = best.v >= 0 ? best.v : live.reduce((p, q) => imp(q) > imp(p) ? q : p); if (best.v < 0 && best.d <= TH.DETOUR) r = move(r, ...toQ(best.x, best.y)); }
      for (const v of live) if (v !== r && alive[v] && detourOk(v, r)){ merge(v, r); n++; } }
    // a fork that may not join a centre close by (a way through it goes on to other provinces) is moved out to PUSH from that centre
    buildGrid(); const CS = [...new Set(centre.flatMap(x => [...x]))];
    for (const c of CS){ if (!alive[c]) continue; for (const e of edgesNear(mx(c), my(c), TH.PUSH)) for (const f of [e.a, e.b]){ if (f === c || !alive[f] || !adj[f] || adj[f].size < 3 || isCentre(f)) continue;
        const d = dist(f, c); if (d >= TH.PUSH || d < 1e-6) continue; const k = (TH.PUSH + 0.05)/d, [x, y] = toQ(mx(c) + (mx(f) - mx(c))*k, my(c) + (my(f) - my(c))*k);
        if (CS.some(z => z !== c && Math.hypot(mx(z) - x/20, my(z) - y/20*ky) < TH.PUSH)) continue; move(f, x, y); n++; } }
    // and a piece of road shorter than SHORT closed up (its ends merged; a province centre keeps its place)
    for (const e of [...E.values()]){ if (E.get(ek(e.a, e.b)) !== e || !alive[e.a] || !alive[e.b] || dist(e.a, e.b) >= TH.SHORT) continue; const ca = isCentre(e.a), cb = isCentre(e.b); if (ca && cb) continue; if ((ca && !centreFree(e.a, waysAt(e.b))) || (cb && !centreFree(e.b, waysAt(e.a)))) continue;
      if (ca || (!cb && adj[e.a].size >= adj[e.b].size)) merge(e.b, e.a); else merge(e.a, e.b); n++; }
    stat.merge += n; return n; }
  // (1b) roads running along each other (a generated way beside a Natural Earth road it could not split, two pieces of one road): a node
  // within ZIP of a road it is not on is put on that road, so the two become one line through the same nodes (and a road passing a fork that
  // close passes through it)
  function zip(){ buildGrid(); const ins = new Map(); let n = 0;
    for (let i = 0; i < NX.length; i++){ if (!alive[i] || !adj[i] || !adj[i].size) continue; const ms = []; for (let m = 0; m < NM; m++) for (const j of adj[i]) if (pres(getE(i, j), m)){ ms.push(m); break; }
      for (const e of edgesNear(mx(i), my(i), TH.ZIP)){ if (e.a === i || e.b === i || nb(i).has(e.a) || nb(i).has(e.b)) continue;   // (a node next to the road's own end: a short piece, step 3) if (!ms.some(m => pres(e, m))) continue;
        const p = proj(mx(i), my(i), e); if (p.d >= TH.ZIP || p.t <= 0.02 || p.t >= 0.98 || !centreFree(i, WI.get(ek(e.a, e.b)) || [])) continue; let L0 = ins.get(e); if (!L0) ins.set(e, L0 = []); L0.push([p.t, i]); } }
    const hit = new Set();   // (a node moved onto a road, or a road's end, is left alone for the rest of the pass: two such moves could undo each other)
    for (const [e, L0] of ins){ L0.sort((p, q) => p[0] - q[0]); let a = e.a; for (const [, v] of L0){ if (!alive[v] || v === a || v === e.b || !getE(a, e.b) || hit.has(v) || hit.has(e.a) || hit.has(e.b)) continue; split(a, e.b, v); hit.add(v); a = v; n++; } if (a !== e.a){ hit.add(e.a); hit.add(e.b); } }
    stat.zip += n; return n; }
  // (4) kinks: a sharp turn with a short leg cut straight; two roads out of a fork along each other share their first stretch
  function hooks(only){ let n = 0;   // (only: a Set of nodes, the kinks at those alone: round two's)
    const ang = (o, a, b) => { const ux = mx(a) - mx(o), uy = my(a) - my(o), vx = mx(b) - mx(o), vy = my(b) - my(o); return Math.acos(Math.max(-1, Math.min(1, (ux*vx + uy*vy)/((Math.hypot(ux, uy)*Math.hypot(vx, vy)) || 1e-12))))*180/Math.PI; };
    for (let i = 0; i < NX.length; i++){ if (only && !only.has(i)) continue; if (!alive[i] || !adj[i] || adj[i].size !== 2 || isCentre(i)) continue; const [p, q] = [...adj[i]], e = getE(i, p), f = getE(i, q); if (!samePres(e, f)) continue;
      const turn = 180 - ang(i, p, q); if (!(turn > TH.HOOK_A && Math.min(dist(i, p), dist(i, q)) < TH.HOOK_L)) continue;
      const ws = waysAt(i), at = {s:Math.max(e.s, f.s), o:e.o.map((v, m) => Math.max(v, f.o[m]))}; delE(i, p); delE(i, q); addE(p, q, at);
      reway(ws, L0 => L0.filter(v => v !== i)); alive[i] = false; byKey.delete(K(NX[i], NY[i])); n++; stat.hook++; }
    for (let f = 0; f < NX.length; f++){ if (only && !only.has(f)) continue; if (!alive[f] || !adj[f] || adj[f].size < 2) continue; let again = true;
      while (again){ again = false; const N = [...adj[f]];
        for (let x = 0; x < N.length && !again; x++) for (let y = 0; y < N.length && !again; y++){ const a = N[x], b = N[y]; if (a === b || !(dist(f, a) < dist(f, b)) || dist(f, a) >= TH.HOOK_L) continue; if (ang(f, a, b) >= TH.FORK_A || !centreFree(a, WI.get(ek(f, b)) || [])) continue;
          // the road f-b runs on along f-a first: f-a-b
          const efb = getE(f, b), efa = getE(f, a), ws = WI.get(ek(f, b)) || new Set(); delE(f, b); addE(f, a, {s:efb.s, o:efb.o.slice()}); addE(a, b, {s:efb.s, o:efb.o.slice()});
          reway(ws, L0 => { const o = [L0[0]]; for (let i = 1; i < L0.length; i++){ const p = L0[i - 1], q = L0[i]; if ((p === f && q === b) || (p === b && q === f)) o.push(a); o.push(q); } return o; }); void efa; n++; stat.fork++; again = true; } } }
    return n; }
  // (5) double roads: two roads between the same two junctions running close together (a thin eye: the shorter under DBL_L cells, the two
  // within DBL_H of each other all along), or a road and a two-piece road beside it through a third junction (a thin triangle: under TRI_L
  // cells, within TRI_H) become one: the one road is removed and the ways on it carried onto the other (its class raised to the removed
  // one's). Only where the kept road is on every map the removed one is on, and no way is sent through a third province's centre
  function doubles(){ let n = 0; const stop = v => !adj[v] || adj[v].size !== 2 || isCentre(v);
    const segs = [], seen = new Set();
    for (let v = 0; v < NX.length; v++){ if (!alive[v] || !adj[v] || !adj[v].size || !stop(v)) continue; for (const j0 of [...adj[v]].sort((a, b) => a - b)){ if (seen.has(ek(v, j0))) continue;
        const nd = [v, j0]; seen.add(ek(v, j0)); let prev = v, cur = j0; while (!stop(cur) && cur !== v){ const [p, q] = [...adj[cur]], nx = p === prev ? q : p; seen.add(ek(cur, nx)); nd.push(nx); prev = cur; cur = nx; }
        if (nd[0] !== nd[nd.length - 1]) segs.push(nd); } }
    const segLen = nd => { let l = 0; for (let k = 1; k < nd.length; k++) l += dist(nd[k - 1], nd[k]); return l; };
    const dense = nd => { const o = []; for (let k = 1; k < nd.length; k++){ const ax = mx(nd[k - 1]), ay = my(nd[k - 1]), bx = mx(nd[k]), by = my(nd[k]), m = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)/0.05)); for (let t = k === 1 ? 0 : 1; t <= m; t++) o.push([ax + (bx - ax)*t/m, ay + (by - ay)*t/m]); } return o; };
    const sdist = (q, P) => { let b = Infinity; for (let k = 1; k < P.length; k++){ const [ax, ay] = P[k - 1], dx = P[k][0] - ax, dy = P[k][1] - ay, l2 = dx*dx + dy*dy || 1e-12, t = Math.max(0, Math.min(1, ((q[0] - ax)*dx + (q[1] - ay)*dy)/l2)); b = Math.min(b, Math.hypot(ax + dx*t - q[0], ay + dy*t - q[1])); } return b; };
    const haus = (A0, B0) => { const A = dense(A0), B = dense(B0); let h = 0; for (const q of A) h = Math.max(h, sdist(q, B)); for (const q of B) h = Math.max(h, sdist(q, A)); return h; };
    const edgesOf = nd => nd.slice(1).map((v, k) => getE(nd[k], v));
    // can segment D (node list a..b) go, its ways carried onto path P (node list a..b)?
    const canGo = (D, P) => { const eD = edgesOf(D), eP = edgesOf(P); if (eD.some(e => !e) || eP.some(e => !e)) return false;
      for (let m = 0; m < NM; m++) if (eD.some(e => pres(e, m)) && !eP.every(e => pres(e, m))) return false;
      const ws = new Set(); for (let k = 1; k < D.length; k++) for (const w of WI.get(ek(D[k - 1], D[k])) || []) ws.add(w);
      for (const w of ws) if (!eP.every(e => w.m < 0 ? e.s > 0 : pres(e, w.m))) return false;
      for (let k = 1; k < P.length - 1; k++) if (isCentre(P[k]) && !centreFree(P[k], ws)) return false;
      return ws; };
    const gone = new Set(), dead = nd => nd.some(v => !alive[v]) || nd.slice(1).some((v, k) => !getE(nd[k], v) || gone.has(ek(nd[k], v)));
    const remove = (D, P, ws) => { const at = {s:0, o:new Array(NM).fill(0)}; for (const e of edgesOf(D)){ at.s = Math.max(at.s, e.s); for (let m = 0; m < NM; m++) at.o[m] = Math.max(at.o[m], e.o[m]); }
      for (const e of edgesOf(P)){ for (let m = 0; m < NM; m++){ if (at.o[m] > 0) e.o[m] = Math.max(e.o[m], at.o[m]); } if (at.s > 0){ if (e.s > 0) e.s = Math.max(e.s, at.s); else for (let m = 0; m < NM; m++) if (e.o[m] > 0) e.o[m] = Math.max(e.o[m], at.s); } }
      for (let k = 1; k < D.length; k++){ gone.add(ek(D[k - 1], D[k])); delE(D[k - 1], D[k]); } for (let k = 1; k < D.length - 1; k++){ alive[D[k]] = false; byKey.delete(K(NX[D[k]], NY[D[k]])); }
      const fw = D.join(','), bw = D.slice().reverse().join(','), L = D.length;
      reway(ws, L0 => { const o = []; for (let i = 0; i < L0.length;){ if (i + L <= L0.length){ const s0 = L0.slice(i, i + L).join(','); if (s0 === fw){ o.push(...P.slice(0, -1)); i += L - 1; continue; } if (s0 === bw){ o.push(...P.slice(1).reverse()); i += L - 1; continue; } } o.push(L0[i]); i++; } return o; }); };
    // the eyes: segments with the same two ends
    const byEnds = new Map(), byEnd = new Map(); segs.forEach(nd => { const a = nd[0], b = nd[nd.length - 1], k = ek(a, b); let L = byEnds.get(k); if (!L) byEnds.set(k, L = []); L.push(nd);
      for (const v of [a, b]){ let M = byEnd.get(v); if (!M) byEnd.set(v, M = []); M.push(nd); } });
    const nWays = nd => { const ws = new Set(); for (let k = 1; k < nd.length; k++) for (const w of WI.get(ek(nd[k - 1], nd[k])) || []) ws.add(w); return ws.size; };
    const cls = nd => Math.max(...edgesOf(nd).map(e => Math.max(e.s, ...e.o)));
    for (const L of byEnds.values()){ if (L.length < 2) continue; for (let x = 0; x < L.length; x++) for (let y = x + 1; y < L.length; y++){ let A = L[x], B = L[y]; if (dead(A) || dead(B)) continue;
        const la = segLen(A), lb = segLen(B); if (Math.min(la, lb) >= TH.DBL_L || haus(A, B) >= TH.DBL_H) continue;
        // keep the road with the most ways on it, then the better class, then the shorter
        const score = nd => nWays(nd)*100 + cls(nd)*10 - segLen(nd); if (score(A) > score(B)){ const t = A; A = B; B = t; }   // (A goes, B stays)
        const Bo = B[0] === A[0] ? B : B.slice().reverse(); let ws = canGo(A, Bo);
        if (ws){ remove(A, Bo, ws); n++; stat.dbl++; continue; }
        const Ao = A[0] === B[0] ? A : A.slice().reverse(); ws = canGo(B, Ao); if (ws){ remove(B, Ao, ws); n++; stat.dbl++; } } }
    // the thin triangles: segment D (a-b) and segments a-c, c-b
    for (const D of segs){ if (dead(D)) continue; const a = D[0], b = D[D.length - 1], lD = segLen(D); if (lD >= TH.TRI_L) continue;
      let done = false; for (const S1 of byEnd.get(a) || []){ if (done) break; if (S1 === D || dead(S1)) continue; const P1 = S1[0] === a ? S1 : S1.slice().reverse(), c = P1[P1.length - 1]; if (c === b || c === a) continue;
        for (const S2 of byEnd.get(c) || []){ if (S2 === S1 || S2 === D || dead(S2) || dead(D) || dead(S1)) continue; const P2 = S2[0] === c ? S2 : S2.slice().reverse(); if (P2[P2.length - 1] !== b) continue;
          const P = P1.concat(P2.slice(1)); if (new Set(P).size !== P.length || segLen(P) > lD*1.35 + 0.2) continue; if (haus(D, P) >= Math.min(TH.TRI_H, TH.TRI_0 + TH.TRI_K*lD)) continue;
          const ws = canGo(D, P); if (!ws) continue; remove(D, P, ws); n++; stat.tri++; done = true; break; } } }
    return n; }
  // ---- ROADS round two (owner 2026-12-09 12:32 part 3: "some roads stop dead in a little dot, some short stubs go nowhere, some roads cross
  // with no junction, and a spur loops out to the province marker and back in a sharp triangle"; opt.round2, after the curving):
  //   - a short stub that goes nowhere (a road end, not a province centre, less than R2.STUB_L back to its fork, at a coast or not) is removed,
  //   - a longer road end that runs into another road without joining it (within R2.TOUCH) is joined to it (a junction there),
  //   - an out-and-back spur to a province centre (two of its roads going to two junctions A and B that a road of their own joins, or both to
  //     the same junction, leaving the centre within R2.SPUR_A degrees of each other: a narrow triangle) becomes a single clean branch: the leg
  //     meeting the road at the sharper angle goes (the longer one when alike), and the ways on it are carried along the kept leg and the road
  //     from A to B (the same edges, no class raised; only where the kept roads are on every map the removed leg is on, and no way is sent
  //     through a third province's centre).
  // (the thresholds are tools/road-audit.js's "as seen" ones: what that audit counts, this removes)
  const R2 = {STUB_L:1.5, TOUCH:0.2, SPUR_A:80, SPUR_L:4, SPUR_AB:3, TRI_P:2}, stat2 = {stub:0, stubLen:0, touch:0, spur:0, eye:0, tri:0};
  function round2(){ let n = 0; buildGrid(); const tch = new Set(), near1 = v => { tch.add(v); for (const j of nb(v)){ tch.add(j); for (const k of nb(j)) tch.add(k); } };
    // (a) the ends, map by map
    for (let mi = NM - 1; mi >= 0; mi--) for (let i = 0; i < NX.length; i++){ if (!alive[i] || !adj[i] || deg(i, mi) !== 1 || centre[mi].has(i)) continue;
      const ch = [i]; let len = 0, prev = -1, cur = i; for (let g = 0; g < 100000; g++){ const nx = [...nb(cur)].filter(j => j !== prev && pres(getE(cur, j), mi)); if (nx.length !== 1) break; len += dist(cur, nx[0]); prev = cur; cur = nx[0]; ch.push(cur); if (deg(cur, mi) !== 2 || centre[mi].has(cur)) break; }
      if (ch.length < 2 || ch.some((v, k) => k && [...(WI.get(ek(ch[k - 1], v)) || [])].some(w => w.m < 0 || w.m === mi))) continue;
      if (len < R2.STUB_L){ for (let k = 1; k < ch.length; k++){ const e = getE(ch[k - 1], ch[k]); if (!e) continue; if (e.s > 0){ for (let m = 0; m < NM; m++) if (m !== mi) e.o[m] = Math.max(e.o[m], e.s); e.s = 0; } e.o[mi] = 0; if (!pres(e, 0) && (NM < 2 || !pres(e, 1))) delE(ch[k - 1], ch[k]); }
        near1(ch[ch.length - 1]); stat2.stub++; stat2.stubLen += len; n++; continue; }
      const own = new Set(ch.slice(1).map((v, k) => ek(ch[k], v))); let best = null;
      for (const e of edgesNear(mx(i), my(i), R2.TOUCH)){ if (own.has(ek(e.a, e.b)) || e.a === i || e.b === i) continue; const p = proj(mx(i), my(i), e); if (p.d < R2.TOUCH && (!best || p.d < best.p.d)) best = {e, p}; }
      if (best){ let fk = null; for (const e of edgesNear(best.p.x, best.p.y, TH.MERGE)) for (const v of [e.a, e.b]){ if (v === i || ch.includes(v) || !(adj[v].size >= 3 || isCentre(v))) continue; const d = Math.hypot(mx(v) - best.p.x, my(v) - best.p.y); if (d < TH.MERGE && Math.hypot(mx(v) - mx(i), my(v) - my(i)) < TH.MERGE_D && (!fk || d < fk.d)) fk = {v, d}; }
        const t = fk ? fk.v : nodeOn(best.e.a, best.e.b, ...toQ(best.p.x, best.p.y), 0.15); if (t !== i && alive[t] && !ch.includes(t)){ merge(i, t); near1(t); stat2.touch++; n++; }
        // (it runs back along its own road: the doubled-back stretch is cut, the road ends where it turned)
        else if (t !== i && alive[t] && ch.includes(t)){ const k = ch.indexOf(t); for (let q = 1; q <= k; q++){ const e = getE(ch[q - 1], ch[q]); if (e){ if (e.s > 0){ for (let m = 0; m < NM; m++) if (m !== mi) e.o[m] = Math.max(e.o[m], e.s); e.s = 0; } e.o[mi] = 0; if (!pres(e, 0) && (NM < 2 || !pres(e, 1))) delE(ch[q - 1], ch[q]); } } stat2.touch++; n++; } } }
    // (b) the spurs out and back to a province centre
    const stop = v => !adj[v] || adj[v].size !== 2 || isCentre(v);
    const legsOf = c => [...adj[c]].sort((a, b) => a - b).map(j => { const nd = [c, j]; let len = dist(c, j), prev = c, cur = j; while (!stop(cur) && cur !== c){ const [p, q] = [...adj[cur]], nx = p === prev ? q : p; len += dist(cur, nx); nd.push(nx); prev = cur; cur = nx; } return {nd, len, end:cur}; });
    const edgesOf = nd => nd.slice(1).map((v, k) => getE(nd[k], v));
    const canGo = (D, P) => { const eD = edgesOf(D), eP = edgesOf(P); if (eD.some(e => !e) || eP.some(e => !e)) return false;
      for (let m = 0; m < NM; m++) if (eD.some(e => pres(e, m)) && !eP.every(e => pres(e, m))) return false;
      const ws = new Set(); for (let k = 1; k < D.length; k++) for (const w of WI.get(ek(D[k - 1], D[k])) || []) ws.add(w);
      for (const w of ws) if (!eP.every(e => w.m < 0 ? e.s > 0 : pres(e, w.m))) return false;
      for (let k = 1; k < P.length - 1; k++) if (isCentre(P[k]) && !centreFree(P[k], ws)) return false;
      return ws; };
    const remove = (D, P, ws) => { for (let k = 1; k < D.length; k++) delE(D[k - 1], D[k]); for (let k = 1; k < D.length - 1; k++){ if (adj[D[k]] && adj[D[k]].size) continue; alive[D[k]] = false; byKey.delete(K(NX[D[k]], NY[D[k]])); }
      const fw = D.join(','), bw = D.slice().reverse().join(','), L0 = D.length;
      reway(ws, W0 => { const o = []; for (let i = 0; i < W0.length;){ if (i + L0 <= W0.length){ const s0 = W0.slice(i, i + L0).join(','); if (s0 === fw){ o.push(...P.slice(0, -1)); i += L0 - 1; continue; } if (s0 === bw){ o.push(...P.slice(1).reverse()); i += L0 - 1; continue; } } o.push(W0[i]); i++; } return o; }); };
    const ang = (o, a, b) => { const ux = mx(a) - mx(o), uy = my(a) - my(o), vx = mx(b) - mx(o), vy = my(b) - my(o); return Math.acos(Math.max(-1, Math.min(1, (ux*vx + uy*vy)/((Math.hypot(ux, uy)*Math.hypot(vx, vy)) || 1e-12))))*180/Math.PI; };
    const noWays = nd => nd.slice(1).every((v, k) => !WI.has(ek(nd[k], v)));
    // leg D taken off every map where the path P is too (no way on D): true when it went from at least one map
    const dropOn = (D, P) => { const eD = edgesOf(D), eP = edgesOf(P); if (eD.some(e => !e) || eP.some(e => !e)) return false; const ms = [];
      for (let m = 0; m < NM; m++) if (eD.some(e => pres(e, m)) && eP.every(e => pres(e, m))) ms.push(m); if (!ms.length) return false;
      for (let k = 1; k < D.length; k++){ const e = getE(D[k - 1], D[k]); for (const m of ms){ if (e.s > 0){ for (let q = 0; q < NM; q++) if (q !== m) e.o[q] = Math.max(e.o[q], e.s); e.s = 0; } e.o[m] = 0; } if (!e.s && e.o.every(x => !x)) delE(D[k - 1], D[k]); }
      for (let k = 1; k < D.length - 1; k++) if (!(adj[D[k]] && adj[D[k]].size)){ alive[D[k]] = false; byKey.delete(K(NX[D[k]], NY[D[k]])); } return true; };
    for (let c = 0; c < NX.length; c++){ if (!alive[c] || !adj[c] || adj[c].size < 2 || !isCentre(c)) continue;
      let done = false; const L = legsOf(c);
      for (let x = 0; x < L.length && !done; x++) for (let y = x + 1; y < L.length && !done; y++){ const L1 = L[x], L2 = L[y], a = L1.end, b = L2.end; if (a === c || b === c) continue;
        if (L1.len > R2.SPUR_L || L2.len > R2.SPUR_L || ang(c, a, b) > R2.SPUR_A) continue;
        if (a === b){ const [D, K0] = L1.len >= L2.len ? [L1, L2] : [L2, L1], ws = canGo(D.nd, K0.nd); if (ws){ remove(D.nd, K0.nd, ws); near1(a); stat2.eye++; n++; done = true; } continue; }
        // the road from A to B (its own: not through the centre)
        const ab = legsOf(a).filter(l => l.end === b && !l.nd.includes(c) && l.len <= R2.SPUR_AB).sort((p, q) => p.len - q.len)[0]; if (!ab) continue;
        // keep the leg that meets the road nearer a right angle (|sin| of its angle with the road at its junction), the shorter when alike
        const meet = (Lg, j, base) => { const pj = Lg.nd[Lg.nd.length - 2], q = base[1]; return Math.sin(ang(j, pj, q)*Math.PI/180); };
        const s1 = meet(L1, a, ab.nd), s2 = meet(L2, b, ab.nd.slice().reverse());
        const order = Math.abs(s1 - s2) > 0.15 ? (s1 >= s2 ? [L1, L2] : [L2, L1]) : (L1.len <= L2.len ? [L1, L2] : [L2, L1]);
        for (const [Kp, Dp] of [order, [order[1], order[0]]]){ const P = Kp === L1 ? L1.nd.concat(ab.nd.slice(1)) : L2.nd.concat(ab.nd.slice().reverse().slice(1));
          if (new Set(P).size !== P.length) continue; const ws = canGo(Dp.nd, P); if (ws){ remove(Dp.nd, P, ws); near1(Dp.nd[Dp.nd.length - 1]); stat2.spur++; n++; done = true; break; }
          // (a leg with no way on it, where the kept roads are on one map only: it goes from that map alone)
          if (noWays(Dp.nd) && dropOn(Dp.nd, P)){ near1(Dp.nd[Dp.nd.length - 1]); stat2.spur++; n++; done = true; break; }
          if (process.env.R2DBG) log('  round two: a spur left at ' + wxy(c).map(Math.round) + ': ' + edgesOf(Dp.nd).map(e => e.s + '/' + e.o).join(' ') + ' | ' + edgesOf(P).map(e => e && (e.s + '/' + e.o)).join(' ')); } }
      // a loop out of the centre and back into it with no way on it (a road out and back to the same junctions): one branch out to its far point
      if (!done) for (const Lg of L){ if (Lg.end !== c || Lg.nd.length < 4 || !noWays(Lg.nd)) continue; let far = 1; for (let k = 1; k < Lg.nd.length - 1; k++) if (dist(c, Lg.nd[k]) > dist(c, Lg.nd[far])) far = k;
        const h1 = Lg.nd.slice(0, far + 1), h2 = Lg.nd.slice(far), l1 = h1.slice(1).reduce((t, v, k) => t + dist(h1[k], v), 0), l2 = h2.slice(1).reduce((t, v, k) => t + dist(h2[k], v), 0);
        if (Math.min(l1, l2) > R2.SPUR_L) continue; const D = l1 > l2 ? h1 : h2; for (let k = 1; k < D.length; k++) delE(D[k - 1], D[k]); for (const v of D) if (v !== c && !(adj[v] && adj[v].size)){ alive[v] = false; byKey.delete(K(NX[v], NY[v])); }
        near1(Lg.nd[far]); stat2.eye++; n++; break; } }
    // (c) a little triangle of three forks (no province centre; all round under R2.TRI_P, a road of its own on each side): its longest side
    // goes (the two others meet at the widest corner: a gentle bend there, no sharp point), its ways carried along the two others
    for (let i = 0; i < NX.length; i++){ if (!alive[i] || !adj[i] || adj[i].size < 3 || isCentre(i)) continue; const L = legsOf(i).filter(l => l.end !== i && !isCentre(l.end) && adj[l.end] && adj[l.end].size >= 3 && l.len < R2.TRI_P);
      let done = false; for (let x = 0; x < L.length && !done; x++) for (let y = x + 1; y < L.length && !done; y++){ const j = L[x].end, k = L[y].end; if (j === k || j < i || k < i) continue;
        const jk = legsOf(j).filter(l => l.end === k && !l.nd.includes(i)).sort((p, q) => p.len - q.len)[0]; if (!jk || L[x].len + L[y].len + jk.len >= R2.TRI_P) continue;
        const sides = [[L[x].nd, L[y].nd.slice().reverse().concat(jk.nd.slice().reverse().slice(1)), L[x].len], [L[y].nd, L[x].nd.concat(jk.nd.slice(1)), L[y].len], [jk.nd, L[x].nd.slice().reverse().concat(L[y].nd.slice(1)), jk.len]];
        // (P for each side D: from D's first node to its last along the two others)
        for (const sd of sides){ const D = sd[0], P = sd[1]; if (P[0] !== D[0]) sd[1] = P.slice().reverse(); }
        const [D, P] = sides.sort((p, q) => q[2] - p[2])[0]; if (new Set(P).size !== P.length || P[0] !== D[0] || P[P.length - 1] !== D[D.length - 1]) continue;
        const ws = canGo(D, P); if (ws){ remove(D, P, ws); near1(D[0]); near1(D[D.length - 1]); stat2.tri++; n++; done = true; } else if (noWays(D) && dropOn(D, P)){ near1(D[0]); stat2.tri++; n++; done = true; } } }
    n += hooks();   // (a fork left with two roads at a sharp turn, and any kink of the curving: cut straight)
    return n; }
  let rounds = 0; if (opt.clean !== false) for (; rounds < 12; rounds++){ const r = [crossings(), zip(), ends(), mergeClose(), hooks(), doubles()], c = r.reduce((x, y) => x + y, 0); if (process.env.ROADFIX_DEBUG) log('    round ' + rounds + ': ' + r.join(' ')); if (!c) break; }
  const verify = what => { { const bad = ways.filter(w => !wayOk(w)); if (bad.length) throw new Error(`roadfix: ${bad.length} ways off the graph after the ${what}`); }
    const thru = ws => ws.filter(w => w.n.some((v, k) => k > 0 && k < w.n.length - 1 && isCentre(v))).length;
    if (thru(ways) > thru0) throw new Error(`roadfix: ${thru(ways)} ways pass through a third province's centre (${thru0} before)`);
    for (const w of ways){ const c0 = (mi, p) => { const net = nets[mi], q = net.cOf(p); return nodeQ(net.X[q], net.Y[q]); }, mi = w.m < 0 ? 0 : w.m;
      if (w.n[0] !== c0(mi, Math.min(w.a, w.b)) || w.n[w.n.length - 1] !== c0(mi, Math.max(w.a, w.b))) throw new Error(`roadfix: way ${w.a}-${w.b} lost its centres`); } };
  verify('clean-up');
  // (then, with opt.curve (tools/roadcurve.js): the roads between their forks bent gently along the ground; the graph's forks, ends and centres stay)
  if (opt.curve){ opt.curve({L, R, Gs, vs, NM, NX, NY, alive, adj, nb, E, ek, getE, addE, delE, nodeQ, byKey, K, ways, WI, reway, isCentre, centre, pres, mx, my, ky, CW, RH, lake}, log); verify('curving'); }
  if (opt.round2){ let r2 = 0; for (; r2 < 6; r2++) if (!round2()) break; verify('round two');
    log(`  roadfix round two: ${r2} rounds; short stubs removed ${stat2.stub} (${stat2.stubLen.toFixed(0)} cells), road ends joined to the road they ran into ${stat2.touch}, out-and-back spurs made one branch ${stat2.spur}, two roads from a centre to one junction made one ${stat2.eye}, little triangles of forks opened ${stat2.tri}`); }
  // ---- the lines out: the shared lines (edges with s) and each map's own (edges with o[m]), as polylines through the nodes of two roads
  const linesOf = cf => { const es = [...E.values()].filter(e => cf(e) > 0), A = new Map(), add = (a, b) => { let s = A.get(a); if (!s) A.set(a, s = []); s.push(b); };
    for (const e of es){ add(e.a, e.b); add(e.b, e.a); } const cl = (a, b) => cf(getE(a, b)), used = new Set(), out = [];
    const brk = v => { const s = A.get(v); return s.length !== 2 || cl(v, s[0]) !== cl(v, s[1]); };
    const take = (a, b) => { const c = cl(a, b), pts = [a, b]; used.add(ek(a, b)); let p = a, q = b; while (!brk(q) && q !== a){ const s = A.get(q), r = s[0] === p ? s[1] : s[0]; if (used.has(ek(q, r))) break; used.add(ek(q, r)); pts.push(r); p = q; q = r; } out.push([c, pts]); };
    const keys = [...A.keys()].sort((p, q) => NX[p] - NX[q] || NY[p] - NY[q]);
    for (const v of keys) if (brk(v)) for (const w of A.get(v).slice().sort((p, q) => NX[p] - NX[q] || NY[p] - NY[q])) if (!used.has(ek(v, w))) take(v, w);
    for (const v of keys) for (const w of A.get(v)) if (!used.has(ek(v, w))) take(v, w);
    const enc = out.map(([c, pts]) => { const o = [c, NX[pts[0]], NY[pts[0]]]; for (let i = 1; i < pts.length; i++) o.push(NX[pts[i]] - NX[pts[i - 1]], NY[pts[i]] - NY[pts[i - 1]]); return o; });
    enc.sort((x, y) => x[1] - y[1] || x[2] - y[2] || x.length - y.length || x[0] - y[0]); let px = 0, py = 0; for (const r of enc){ const x = r[1], y = r[2]; r[1] -= px; r[2] -= py; px = x; py = y; } return enc; };
  const net = {...N0, v:2, ins:[], roads:linesOf(e => e.s), links:[], maps:{}}; if (opt.curve || (N0.cv && opt.clean === false)) net.cv = 1; else delete net.cv; if (opt.round2) net.r2 = 1; else delete net.r2;   // (cv: the roads are curved, tools/roadcurve.js)
  vs.forEach((v, mi) => { net.maps[v] = {...N0.maps[v], roads:linesOf(e => e.o[mi]), links:[]}; });
  const out = {...L, net};
  // ---- the ways as fork choices on the new graph (as tools/build-lines.js), checked by walking each one back
  const choices = (g, pts, A) => { const n = pts.map(i => g.id(NX[i], NY[i])); if (n.some(v => v === undefined)) throw new Error('roadfix: way off the new graph');
    let s = ''; for (let i = 0; i + 1 < n.length; i++){ const opts = i === 0 ? A[n[i]] : A[n[i]].filter(v => v !== n[i - 1]), j = opts.indexOf(n[i + 1]); if (j < 0) throw new Error('roadfix: way leaves the new graph');
      if (!(opts.length === 1 && i > 0)){ if (j > 35) throw new Error('roadfix: fork too wide'); s += j.toString(36); } } return s; };
  const gnet = mi => { const G = Gs[mi]; G.net = undefined; const g = R.netOf(G, out), id = new Map(); g.X.forEach((x, i) => id.set(x*8192 + g.Y[i], i)); g.id = (x, y) => id.get(x*8192 + y); return g; };
  const g0 = gnet(0); net.links = ways.filter(w => w.m < 0).map(w => [w.a, w.b, choices(g0, w.n, g0.A0)]);
  vs.forEach((v, mi) => { const g = mi ? gnet(mi) : g0; net.maps[v].links = ways.filter(w => w.m === mi).map(w => [w.a, w.b, choices(g, w.n, g.A)]); });
  vs.forEach((v, mi) => { const G = Gs[mi]; G.net = undefined; const g = R.netOf(G, out); let bad = 0;
    for (const w of ways){ if (w.m >= 0 && w.m !== mi) continue; const f = g.way(Math.min(w.a, w.b), Math.max(w.a, w.b)); if (!f || f.length !== w.n.length || f.some((x, k) => g.X[x] !== NX[w.n[k]] || g.Y[x] !== NY[w.n[k]])) bad++; }
    if (bad) throw new Error(`roadfix: map ${v}: ${bad} ways do not walk back`); G.net = undefined; });
  log(`  roadfix: ${rounds} rounds; crossings made junctions ${stat.cross}, nodes put on a road beside them ${stat.zip}, ends snapped ${stat.snap}, ends joined ${stat.link}, ends at a border joined across ${stat.linkB}, tails cut ${stat.tail}, dead-end stubs removed ${stat.stub} (${stat.stubLen.toFixed(0)} cells), junctions merged ${stat.merge}, kinks cut ${stat.hook}, forks along each other ${stat.fork}, double roads made one ${stat.dbl} (thin triangles ${stat.tri})`);
  return out; }
module.exports = roadfix; module.exports.TH = TH; module.exports.lakeAt = lakeAt;
if (require.main === module){ const fs = require('fs'), path = require('path'), Ld = require('./road-load.js')(), file = path.join(__dirname, '..', 'lines.js');
  // (--round2: lines.js already clean and curved gets round two alone; tools/build-lines.js runs all three on a fresh build)
  const N = Ld.LINES.net, two = process.argv.includes('--round2');
  if (N && N.cv && (!two || N.r2)){ console.log(`lines.js: the roads are already clean and curved (tools/roadcurve.js)${N.r2 ? ' and tidied (round two)' : ''}: nothing to do${two ? '' : ' (--round2: round two)'}`); process.exit(0); }
  const out = N && N.cv ? roadfix(Ld.LINES, Ld.R, console.log, {clean:false, round2:true}) : roadfix(Ld.LINES, Ld.R, console.log);
  fs.writeFileSync(file, '// Generated by tools/build-lines.js from Natural Earth rivers, roads and railroads (public domain).\nwindow.LINES = ' + JSON.stringify(out) + ';\n'); console.log('wrote ' + file); }
