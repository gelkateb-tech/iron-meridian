// The rank insignia colour plan (owner, 2026-12-04 22:51: "redo all 30 ... BRONZE for ranks 1-4 ... then a clean climb through silver,
// gold, and so on up to the star ranks. Propose the colour ladder ... Make Staff Sergeant, Sergeant 1st Class and Master Sergeant easy to
// tell apart at 24 px ... First show me a small colour plan").
// A PROPOSAL, not game code: the game still draws rank-insignia.js (the code-drawn set stays the default until the owner OKs the new one).
// This draws the proposed ladder as flat, front-on, glossy diagrams (same drawing helpers as rank-insignia.js, new materials):
//   - the layout guide sent to Gemini with each new insignia (rk2-NN, tools/gen-art.py): assets/art-src/rk2-ref-NN.jpg, 1024 px on the art grey
//   - small transparent pictures of the proposed look for the colour-plan sheet
// usage: node tools/rk-plan.js refs [NN ...]            the 1024 px layout guides (default: all 30)
//        node tools/rk-plan.js png <dir> <px> [<px> ...]  rk2-plan-NN-<px>.png, transparent, for every rank
//        node tools/rk-plan.js json                        the ladder (tier of every rank) as JSON
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.dirname(__dirname);

// ---------------------------------------------------------------- the ladder
// tier: [key, name, first rank, last rank (1-based), why]
const TIERS = [
  ['bronze',   'Bronze',              1,  4, 'the privates: the first metal, warm and plain'],
  ['silver',   'Silver',              5,  9, 'specialists and corporals: the first leaders'],
  ['gold',     'Gold',               10, 13, 'the sergeants'],
  ['ruby',     'Gold on ruby',       14, 16, 'the senior sergeants: gold on a deep red enamel shield, the top of the enlisted ranks'],
  ['platinum', 'Platinum and sapphire', 17, 24, 'warrant officers and officers up to Colonel: white platinum with blue sapphire enamel, clearly above gold'],
  ['diamond',  'Diamond',            25, 29, 'the generals: diamond stars on a black-navy board with a platinum rim'],
  ['apex',     'Diamond, ruby and gold laurel', 30, 30, 'Commander-in-Chief: every material at once, the only gold laurel above the sergeants'],
];
const tierOf = r => TIERS.find(t => r >= t[2] && r <= t[3]);

// ---------------------------------------------------------------- drawing (a 64 x 64 box, as rank-insignia.js)
const NAVY = '#14213b';
const MAT = {   // fills, light to dark from the top
  bronze:   ['#ffe0b8', '#e09a5c', '#a95f2e', '#5f3015'],
  silver:   ['#ffffff', '#e2e7ed', '#a8b2be', '#626d7b'],
  gold:     ['#fff4b0', '#f8cf4a', '#dc9d22', '#a3620d'],
  crimson:  ['#ff9c86', '#e2453a', '#b02327', '#6f1016'],
  navy:     ['#7aa6ee', '#3463bd', '#1d3d84', '#0f2253'],
  platinum: ['#ffffff', '#f3f6fc', '#cfd7e8', '#97a2bf'],
  sapphire: ['#a9ccff', '#3177ea', '#1546b4', '#0a1d63'],
  diamond:  ['#ffffff', '#effaff', '#bfe6fb', '#78b6e0'],
  onyx:     ['#5d6886', '#28324d', '#151c31', '#070a15'],
};
const f1 = v => Math.round(v*100)/100;
const P = pts => 'M' + pts.map(p => f1(p[0]) + ',' + f1(p[1])).join('L') + 'Z';
const chevron = (cx, y, w, h, t) => P([[cx - w/2, y + h], [cx, y], [cx + w/2, y + h], [cx + w/2, y + h + t], [cx, y + t], [cx - w/2, y + h + t]]);
const rocker = (cx, y, w, k, t) => { const a = cx - w/2, b = cx + w/2; return `M${f1(a)},${f1(y)}Q${f1(cx)},${f1(y + 2*k)} ${f1(b)},${f1(y)}L${f1(b)},${f1(y + t)}Q${f1(cx)},${f1(y + 2*k + t)} ${f1(a)},${f1(y + t)}Z`; };
const starPts = (cx, cy, R, r = 0.47) => [...Array(10)].map((_, i) => { const a = -Math.PI/2 + i*Math.PI/5, q = i % 2 ? R*r : R; return [cx + q*Math.cos(a), cy + q*Math.sin(a)]; });
const star = (cx, cy, R, r) => P(starPts(cx, cy, R, r));
const rrect = (x, y, w, h, r) => `M${f1(x + r)},${f1(y)}H${f1(x + w - r)}Q${f1(x + w)},${f1(y)} ${f1(x + w)},${f1(y + r)}V${f1(y + h - r)}Q${f1(x + w)},${f1(y + h)} ${f1(x + w - r)},${f1(y + h)}H${f1(x + r)}Q${f1(x)},${f1(y + h)} ${f1(x)},${f1(y + h - r)}V${f1(y + r)}Q${f1(x)},${f1(y)} ${f1(x + r)},${f1(y)}Z`;
const diamond = (cx, cy, rx, ry) => P([[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]]);
const ellipse = (cx, cy, rx, ry) => `M${f1(cx - rx)},${f1(cy)}A${f1(rx)},${f1(ry)} 0 1 0 ${f1(cx + rx)},${f1(cy)}A${f1(rx)},${f1(ry)} 0 1 0 ${f1(cx - rx)},${f1(cy)}Z`;
const disc = (cx, cy, r) => ellipse(cx, cy, r, r);
const shield = (x, y, w, h) => { const r = 6, b = y + h, m = x + w/2;
  return `M${f1(x + r)},${f1(y)}H${f1(x + w - r)}Q${f1(x + w)},${f1(y)} ${f1(x + w)},${f1(y + r)}V${f1(y + h*0.52)}Q${f1(x + w)},${f1(y + h*0.82)} ${f1(m)},${f1(b)}Q${f1(x)},${f1(y + h*0.82)} ${f1(x)},${f1(y + h*0.52)}V${f1(y + r)}Q${f1(x)},${f1(y)} ${f1(x + r)},${f1(y)}Z`; };
function leafPts(cx, cy, w, h, stem = true){ const top = cy - h/2, bot = cy + h/2, pts = [];
  for (let i = 0; i <= 16; i++){ const u = i/16, y = top + u*h, s = Math.sin(Math.PI*Math.pow(u, 0.9)), n = i > 1 && i < 15 && i % 4 === 2 ? 0.8 : 1; pts.push([cx + w/2*s*n, y]); }
  for (let i = 16; i >= 0; i--){ const u = i/16, y = top + u*h, s = Math.sin(Math.PI*Math.pow(u, 0.9)), n = i > 1 && i < 15 && i % 4 === 2 ? 0.8 : 1; pts.push([cx - w/2*s*n, y]); }
  if (stem){ pts.push([cx - 2.2, bot]); pts.push([cx - 2.2, bot + 6]); pts.push([cx + 2.2, bot + 6]); pts.push([cx + 2.2, bot]); }
  return pts; }
const leaf = (cx, cy, w, h, stem) => P(leafPts(cx, cy, w, h, stem));
function laurel(cx, cy, R, dir, n = 6, lh = 9.5, lw = 3.8){ const out = [];
  for (let i = 0; i < n; i++){ const th = Math.PI/2 - dir*(Math.PI/180)*(14 + 118*i/(n - 1)), x = cx + R*Math.cos(th), y = cy + R*Math.sin(th);
    const tx = dir*Math.sin(th), ty = -dir*Math.cos(th), ox = Math.cos(th), oy = Math.sin(th), k = 0.42, ax = tx*(1 - k) + ox*k, ay = ty*(1 - k) + oy*k, al = Math.hypot(ax, ay), ux = ax/al, uy = ay/al, vx = -uy, vy = ux;
    const b = [x - ux*lh/2, y - uy*lh/2], t = [x + ux*lh/2, y + uy*lh/2], s1 = [x + vx*lw, y + vy*lw], s2 = [x - vx*lw, y - vy*lw];
    out.push(`M${f1(b[0])},${f1(b[1])}Q${f1(s1[0] + ux*0.5)},${f1(s1[1] + uy*0.5)} ${f1(t[0])},${f1(t[1])}Q${f1(s2[0] + ux*0.5)},${f1(s2[1] + uy*0.5)} ${f1(b[0])},${f1(b[1])}Z`); }
  return out; }
function wings(cx, cy, s){ const one = dir => { const q = (x, y) => [cx + dir*x*s, cy + y*s];
    return P([q(2, -4), q(9, -12), q(19, -17), q(30, -19), q(26, -13), q(31, -11), q(26, -6), q(30, -3), q(24, 1), q(26, 5), q(17, 6), q(8, 8), q(2, 9)]); };
  return [one(-1), one(1)]; }
const part = (d, mat, o = {}) => ({d, mat, ...o});
// a faceted diamond star: the star, then light and dark facets from its centre (alternating)
function gemStar(cx, cy, R, o = {}){ const p = starPts(cx, cy, R, 0.47), out = [part(P(p), 'diamond', {sw: o.sw || 3.2})];
  for (let i = 0; i < 10; i++){ const a = p[i], b = p[(i + 1) % 10]; out.push(part(P([[cx, cy], a, b]), 'diamond', {facet: i % 2 ? 'dark' : 'light'})); }
  return out; }
function render(parts, label){
  const used = [...new Set(parts.map(p => p.mat))];
  const defs = used.map(m => `<linearGradient id="g${m}" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stop-color="${MAT[m][0]}"/><stop offset=".38" stop-color="${MAT[m][1]}"/><stop offset=".74" stop-color="${MAT[m][2]}"/><stop offset="1" stop-color="${MAT[m][3]}"/></linearGradient>`).join('') +
    '<linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".78"/><stop offset=".34" stop-color="#fff" stop-opacity=".26"/><stop offset=".46" stop-color="#fff" stop-opacity="0"/></linearGradient>';
  const sw = 4.2;
  const shadow = parts.filter(p => !p.flat && !p.facet).map(p => `<path d="${p.d}" transform="translate(1.2 2.0)"/>`).join('');
  const body = parts.map(p => p.facet ? `<path d="${p.d}" fill="${p.facet === 'light' ? '#fff' : '#3a6f9e'}" fill-opacity="${p.facet === 'light' ? 0.45 : 0.22}"/>` :
    `<path d="${p.d}" fill="url(#g${p.mat})" stroke="${NAVY}" stroke-width="${p.sw || sw}" stroke-linejoin="round" paint-order="stroke"/>` +
    (p.noShine ? '' : `<path d="${p.d}" fill="url(#sh)"/>`) + `<path d="${p.d}" fill="none" stroke="#fff" stroke-opacity="${p.rim ?? 0.42}" stroke-width="1.1" stroke-linejoin="round"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"${label ? ` aria-label="${label}"` : ''}><defs>${defs}</defs>` +
    `<g fill="${NAVY}" opacity=".38">${shadow}</g>${body}</svg>`; }

// chevrons (nC), a device and rockers (nR) fitted from y0 to y1 (as rank-insignia.js; o.gR the gap between rockers, o.tR the rockers' thickness factor)
function stripes(mat, nC, nR, dev, y0 = 7, y1 = 58, w = 48, o = {}){ const out = [];
  const gap = nC + nR > 4 ? 2.6 : 3.4, gR = Math.max(gap, o.gR || gap), ds = o.ds || 1, tR = o.tR || 0.9, units = nC + nR*tR + (dev ? 1.3*ds : 0),
    gaps = (nC + nR - 1)*gap + Math.max(0, nR - 1)*(gR - gap) + (dev ? gap : 0) + (o.gCR || 0),
    t0 = (y1 - y0 - gaps)/(units + 1.6), t = Math.min(nC + nR === 1 ? 14 : 11, t0), h = Math.min(nC + nR === 1 ? 20 : 15, t*1.55);
  let y = y0 + (y1 - y0 - (nC*t + h + nR*(t*tR) + (dev ? t*1.3*ds : 0) + gaps))/2;
  for (let i = 0; i < nC; i++){ out.push(part(chevron(32, y, w, h, t), mat)); y += t + gap; }
  y += h - t*0.15 + (o.gCR || 0);
  if (dev){ const r = t*0.95*ds, m = o.dm || mat;
    if (dev === 'star') out.push(part(star(32, y + r*0.55, r*1.05), m, {sw:3.4})); else out.push(part(diamond(32, y + r*0.55, r*0.8, r*1.05), m, {sw:3.4}));
    y += t*1.3*ds + gap; }
  for (let i = 0; i < nR; i++){ out.push(part(rocker(32, y - t*0.35, w, t*0.55, t*tR), mat)); y += t*tR + gR; }
  return out; }
// an inlaid piece of the platinum tier: a platinum frame with an enamel centre (gold for the army's gold rank of a pair, sapphire for its silver one)
const inlayBar = (x, y, w, h, inl) => [part(rrect(x, y, w, h, 5), 'platinum'), part(rrect(x + 4.2, y + 5, w - 8.4, h - 10, 2.6), inl, {sw: 1.6, rim: 0.3})];
const inlayLeaf = (cx, cy, w, h, inl) => [part(leaf(cx, cy, w, h), 'platinum'), part(leaf(cx, cy + 0.6, w*0.66, h*0.7, false), inl, {sw: 1.6, rim: 0.3})];

const DESIGN = [
  // 1-4 BRONZE: the privates
  () => [part(rrect(9, 21, 46, 22, 8), 'bronze')],                                       // Recruit: one plain bar
  () => stripes('bronze', 1, 0, null, 9, 55),                                           // Private: 1 chevron
  () => stripes('bronze', 2, 0, null, 10, 54),                                          // Private 2nd Class: 2
  () => stripes('bronze', 3, 0, null),                                                  // Private 1st Class: 3
  // 5-9 SILVER: specialists (a navy enamel shield with a silver rim) and corporals
  () => [part(shield(9, 4, 46, 56), 'navy'), ...stripes('silver', 1, 0, null, 18, 42, 30)],
  () => [part(shield(9, 4, 46, 56), 'navy'), ...stripes('silver', 2, 0, null, 13, 46, 30)],
  () => [part(shield(6, 2, 52, 61), 'silver'), part(shield(12, 8, 40, 48), 'navy', {sw:2.6, rim:0.3}), ...stripes('silver', 3, 0, null, 13, 47, 28)],
  () => stripes('silver', 2, 0, null, 10, 54),                                          // Lance Corporal
  () => stripes('silver', 3, 0, null),                                                  // Corporal
  // 10-13 GOLD: the sergeants. The trio fix (owner: Staff Sergeant, Sergeant 1st Class, Master Sergeant apart at 24 px):
  // Staff Sergeant = open gold stripes, 2 THICK rockers far apart; Sergeant 1st Class = the same stripes plus a 3rd rocker, set on a
  // navy enamel oval with a gold rim (a solid dark badge, not open stripes); Master Sergeant = the red shield of the ruby tier
  () => stripes('gold', 3, 1, null, 4, 61),                                             // Sergeant
  () => stripes('gold', 3, 2, null, 2, 63, 50, {gR: 8, tR: 1.15, gCR: 3}),              // Staff Sergeant
  () => stripes('gold', 3, 2, 'star', 1, 63, 48, {gR:5, ds:1.35, dm:'platinum'}),        // Gunnery Sergeant: a platinum star
  () => [part(ellipse(32, 32, 30, 31), 'gold'), part(ellipse(32, 32, 25.5, 26.5), 'navy', {sw: 2.4, rim: 0.3}), ...stripes('gold', 3, 3, null, 9, 56, 34, {gR: 3})],   // Sergeant 1st Class
  // 14-16 RUBY: a crimson enamel shield with a gold rim, gold stripes
  () => [part(shield(4, 1, 56, 62), 'gold'), part(shield(9, 6, 46, 51), 'crimson', {sw: 2.4, rim: 0.3}), ...stripes('gold', 3, 2, null, 11, 52, 32, {gR: 4})],   // Master Sergeant
  () => [part(shield(4, 1, 56, 62), 'gold'), part(shield(9, 6, 46, 51), 'crimson', {sw: 2.4, rim: 0.3}), ...stripes('gold', 3, 2, 'diamond', 9, 54, 30, {gR: 3.5, ds: 1.9, dm: 'platinum'})],   // First Sergeant
  () => [...laurel(32, 34, 27, -1, 4, 13, 8).map(d => part(d, 'gold', {sw:3, noShine:true})), ...laurel(32, 34, 27, 1, 4, 13, 8).map(d => part(d, 'gold', {sw:3, noShine:true})),
         part(shield(9, 2, 46, 56), 'gold'), part(shield(13, 6, 38, 47), 'crimson', {sw: 2.2, rim: 0.3}), ...stripes('gold', 3, 2, 'star', 9, 50, 26, {gR: 3.5, ds: 1.5, dm: 'platinum'})],   // Sergeant Major
  // 17-24 PLATINUM AND SAPPHIRE: warrant officers and officers
  () => [part(rrect(6, 18, 52, 28, 9), 'platinum'), part(rrect(11, 23, 42, 18, 5), 'sapphire', {sw: 1.8, rim: 0.3}), part(diamond(32, 32, 8, 8), 'platinum', {sw: 3})],
  () => [part(rrect(2, 17, 60, 30, 9), 'platinum'), part(rrect(7, 22, 50, 20, 5), 'sapphire', {sw: 1.8, rim: 0.3}), part(diamond(21, 32, 7.5, 7.5), 'platinum', {sw: 3}), part(diamond(43, 32, 7.5, 7.5), 'platinum', {sw: 3})],
  () => inlayBar(22, 5, 20, 54, 'gold'),                                                // Second Lieutenant: gold inlay (the army's gold bar)
  () => inlayBar(22, 5, 20, 54, 'sapphire'),                                            // First Lieutenant: sapphire inlay (the army's silver bar)
  () => [...inlayBar(10, 5, 19, 54, 'sapphire'), ...inlayBar(35, 5, 19, 54, 'sapphire')],   // Captain: two
  () => inlayLeaf(32, 28, 40, 48, 'gold'),                                              // Major: gold inlay (the army's gold leaf)
  () => inlayLeaf(32, 28, 40, 48, 'sapphire'),                                          // Lieutenant Colonel: sapphire inlay (silver leaf)
  () => [...wings(32, 33, 1.0).map(d => part(d, 'platinum')), part(shield(21, 18, 22, 29), 'sapphire'), part(star(32, 30.5, 7.5), 'platinum', {sw: 2.6})],   // Colonel: the spread-wing eagle
  // 25-29 DIAMOND: generals, diamond stars on a black-navy board with a platinum rim
  () => [part(rrect(2, 8, 60, 48, 12), 'platinum'), part(rrect(6, 12, 52, 40, 9), 'onyx', {sw: 2, rim: 0.25}), ...gemStar(32, 32.5, 16.5)],
  () => [part(rrect(2, 8, 60, 48, 12), 'platinum'), part(rrect(6, 12, 52, 40, 9), 'onyx', {sw: 2, rim: 0.25}), ...gemStar(19.5, 32.5, 12), ...gemStar(44.5, 32.5, 12)],
  () => [part(rrect(2, 6, 60, 52, 12), 'platinum'), part(rrect(6, 10, 52, 44, 9), 'onyx', {sw: 2, rim: 0.25}), ...gemStar(32, 23, 10.5, {sw: 3}), ...gemStar(19.5, 41, 10.5, {sw: 3}), ...gemStar(44.5, 41, 10.5, {sw: 3})],
  () => [part(rrect(2, 4, 60, 56, 12), 'platinum'), part(rrect(6, 8, 52, 48, 9), 'onyx', {sw: 2, rim: 0.25}), ...[[20, 21], [44, 21], [20, 43], [44, 43]].flatMap(([x, y]) => gemStar(x, y, 10, {sw: 3}))],
  () => [part(disc(32, 32, 30.5), 'platinum'), part(disc(32, 32, 26.5), 'onyx', {sw: 2, rim: 0.25}), ...[0, 1, 2, 3, 4].flatMap(k => { const a = -Math.PI/2 + k*2*Math.PI/5; return gemStar(32 + 15.5*Math.cos(a), 33 + 15.5*Math.sin(a), 9, {sw: 2.8}); })],
  // 30 APEX: a big diamond star on a ruby medal with a platinum ring, in a gold laurel
  () => [...laurel(32, 33, 26.5, -1, 5, 13, 8).map(d => part(d, 'gold', {sw:3, noShine:true})), ...laurel(32, 33, 26.5, 1, 5, 13, 8).map(d => part(d, 'gold', {sw:3, noShine:true})),
         part(disc(32, 31, 21.5), 'platinum'), part(disc(32, 31, 17.5), 'crimson', {sw: 2, rim: 0.3}), ...gemStar(32, 31.5, 16, {sw: 3.2})],
];
const NAMES = ['Recruit', 'Private', 'Private 2nd Class', 'Private 1st Class', 'Specialist', 'Specialist 2nd Class', 'Specialist 1st Class', 'Lance Corporal',
  'Corporal', 'Sergeant', 'Staff Sergeant', 'Gunnery Sergeant', 'Sergeant 1st Class', 'Master Sergeant', 'First Sergeant', 'Sergeant Major', 'Warrant Officer',
  'Chief Warrant Officer', 'Second Lieutenant', 'First Lieutenant', 'Captain', 'Major', 'Lieutenant Colonel', 'Colonel', 'Brigadier General', 'Major General',
  'Lieutenant General', 'General', 'General of the Army', 'Commander-in-Chief'];
const svg = r => render(DESIGN[r - 1](), NAMES[r - 1]);   // r: 1..30
module.exports = {TIERS, tierOf, NAMES, svg};

async function shoot(jobs){   // jobs: [{svg, px, bg|null, file}]
  const {chromium} = require('playwright'); const b = await chromium.launch(); const pg = await b.newPage({deviceScaleFactor: 1});
  for (const j of jobs){
    await pg.setViewportSize({width: j.px, height: j.px});
    await pg.setContent(`<html><body style="margin:0;background:${j.bg || 'transparent'}"><img style="display:block;width:${j.px}px;height:${j.px}px" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(j.svg)}"></body></html>`);
    await pg.screenshot({path: j.file, clip: {x: 0, y: 0, width: j.px, height: j.px}, ...(j.file.endsWith('.jpg') ? {type: 'jpeg', quality: 92} : {omitBackground: !j.bg})});
  }
  await b.close(); }

if (require.main === module) (async () => {
  const [cmd, ...a] = process.argv.slice(2);
  if (cmd === 'json'){ console.log(JSON.stringify(NAMES.map((n, i) => ({rank: i + 1, name: n, tier: tierOf(i + 1)[0]})), null, 1)); return; }
  if (cmd === 'refs'){ const rs = a.length ? a.map(Number) : NAMES.map((_, i) => i + 1);
    // the layout guide: 1024 px on the art grey (#D9D9D9), the insignia filling about 80 percent of the frame
    const pad = s => s.replace('viewBox="0 0 64 64"', 'viewBox="-8 -8 80 80"');
    await shoot(rs.map(r => ({svg: pad(svg(r)), px: 1024, bg: '#d9d9d9', file: path.join(ROOT, 'assets', 'art-src', `rk2-ref-${String(r).padStart(2, '0')}.jpg`)})));
    rs.forEach(r => console.log(`assets/art-src/rk2-ref-${String(r).padStart(2, '0')}.jpg`)); return; }
  if (cmd === 'png'){ const dir = a[0], sizes = a.slice(1).map(Number); fs.mkdirSync(dir, {recursive: true});
    await shoot(NAMES.flatMap((_, i) => sizes.map(px => ({svg: svg(i + 1), px, bg: null, file: path.join(dir, `rk2-plan-${String(i + 1).padStart(2, '0')}-${px}.png`)})))); return; }
  console.log('usage: node tools/rk-plan.js refs [NN ...] | png <dir> <px> ... | json');
})();
