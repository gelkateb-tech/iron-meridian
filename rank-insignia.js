/* Iron Meridian: player ranks and their insignia (docs/XP-RANKS-PROPOSAL.md, approved 2026-12-04; the XP itself: xp.js).
   The page and the lobby's data layer read it; the rules never do.
   1. The rank table: the owner's 30 ranks copied exactly (name, first and last level, minimum XP), and the XP of every one of the 220 levels,
      spread evenly between a rank's minimum and the next rank's minimum (rounded to whole XP). The last rank has no next rank: its step
      (LAST_STEP) is a proposal and an open question for the owner.
   2. The insignia: one picture per rank, drawn in code as SVG (free, sharp at every size), in the glossy "Style 2" look of the resource
      icons (ART-8): a thick navy outline, a bright metal or enamel fill that runs light to dark from the top, a white shine on the upper half,
      a light rim and a soft drop shadow. Our own design: chevrons and rockers for the enlisted ranks, a navy shield for the specialists, a crimson
      shield for the senior sergeants, an enamel tab for the warrant officers, bars, leaves and wings for the officers, 1-5 stars on a navy
      board for the generals, and a starred laurel medal for the Commander-in-Chief.
   3. The painted insignia (assets/art/rk-01 .. rk-30.webp, made with tools/gen-art.py from these drawings): behind a switch that is OFF
      (ART below). They are left out of the builds (tools/build.js SKIP_FILES: the artifact host holds at most 511 files), so nothing turns it on now: the Dev Build's
      switch says "Not in this build". The code-drawn ones are the insignia, and the fallback if a picture fails.
   Use: RankInsignia.RANKS, .levelXP(level), .levelOf(xp), .rankOfLevel(level), .svg(rankIndex), .url(rankIndex), .img(rankIndex, px, cls, title), .setArt(on) */
(function(){ 'use strict';
// [name, first level, last level, minimum XP] (the owner, 2026-12-03, verbatim)
const RANKS = [
  ['Recruit', 1, 1, 0], ['Private', 2, 3, 50], ['Private 2nd Class', 4, 6, 200], ['Private 1st Class', 7, 9, 600],
  ['Specialist', 10, 12, 1250], ['Specialist 2nd Class', 13, 15, 2750], ['Specialist 1st Class', 16, 19, 4250], ['Lance Corporal', 20, 24, 6250],
  ['Corporal', 25, 29, 10000], ['Sergeant', 30, 34, 13750], ['Staff Sergeant', 35, 39, 18750], ['Gunnery Sergeant', 40, 44, 23750],
  ['Sergeant 1st Class', 45, 49, 30000], ['Master Sergeant', 50, 59, 36250], ['First Sergeant', 60, 69, 51250], ['Sergeant Major', 70, 79, 71250],
  ['Warrant Officer', 80, 89, 96250], ['Chief Warrant Officer', 90, 99, 126250], ['Second Lieutenant', 100, 109, 161250], ['First Lieutenant', 110, 119, 201250],
  ['Captain', 120, 129, 246250], ['Major', 130, 139, 296250], ['Lieutenant Colonel', 140, 149, 351250], ['Colonel', 150, 159, 411250],
  ['Brigadier General', 160, 169, 481250], ['Major General', 170, 179, 561250], ['Lieutenant General', 180, 189, 651250], ['General', 190, 199, 751250],
  ['General of the Army', 200, 209, 861250], ['Commander-in-Chief', 210, 220, 981250],
].map(([name, lo, hi, xp], i) => ({i, name, lo, hi, xp}));
const MAX_LEVEL = 220;
// the last rank has no next rank to spread towards: PROPOSED, 13,000 XP a level (the bands above Colonel grow by 10,000 XP a rank:
// 80k, 90k, 100k, 110k, 120k; the next would be 130,000 over 10 levels). Level 220 then needs 1,111,250 XP. An open question for the owner
const LAST_STEP = 13000;
// the XP every level needs (index = level; LV[0] unused)
const LV = [0];
for (const R of RANKS){ const N = RANKS[R.i + 1], n = R.hi - R.lo + 1;
  for (let L = R.lo; L <= R.hi; L++) LV[L] = N ? Math.round(R.xp + (N.xp - R.xp)*(L - R.lo)/n) : R.xp + LAST_STEP*(L - R.lo); }
const levelXP = L => LV[Math.max(1, Math.min(MAX_LEVEL, L | 0))];
function levelOf(xp){ let L = 1; while (L < MAX_LEVEL && LV[L + 1] <= xp) L++; return L; }
const rankOfLevel = L => RANKS.find(R => L >= R.lo && L <= R.hi) || RANKS[0];

// ---------------------------------------------------------------- the insignia (SVG, a 64 x 64 box)
const NAVY = '#14213b';   // the outline of every part (the resource icons' thin navy line, thicker here so it reads at 16 px)
const MAT = {   // fills, light to dark from the top (the icons' light from the upper left)
  olive:  ['#e3ec9c', '#a9bd52', '#6f8a2c', '#46591b'],
  gold:   ['#fff4b0', '#f8cf4a', '#dc9d22', '#a3620d'],
  silver: ['#ffffff', '#e3eaf2', '#aab8c9', '#6f7f96'],
  navy:   ['#7aa6ee', '#3463bd', '#1d3d84', '#0f2253'],
  crimson:['#ff9c86', '#e2453a', '#b02327', '#6f1016'],
  teal:   ['#9ff0e6', '#36b9b0', '#1c7f86', '#0e4a55'],
};
const f1 = v => Math.round(v*100)/100;
const P = pts => 'M' + pts.map(p => f1(p[0]) + ',' + f1(p[1])).join('L') + 'Z';
// a chevron pointing up: apex at (cx, y), arms down to (cx +- w/2, y + h), band t thick
const chevron = (cx, y, w, h, t) => P([[cx - w/2, y + h], [cx, y], [cx + w/2, y + h], [cx + w/2, y + h + t], [cx, y + t], [cx - w/2, y + h + t]]);
// a rocker: a band that sags in the middle (below the chevrons)
const rocker = (cx, y, w, k, t) => { const a = cx - w/2, b = cx + w/2; return `M${f1(a)},${f1(y)}Q${f1(cx)},${f1(y + 2*k)} ${f1(b)},${f1(y)}L${f1(b)},${f1(y + t)}Q${f1(cx)},${f1(y + 2*k + t)} ${f1(a)},${f1(y + t)}Z`; };
// a five-point star (R outer, fat inner radius so it stays a star at 16 px)
const star = (cx, cy, R, r = 0.47) => P([...Array(10)].map((_, i) => { const a = -Math.PI/2 + i*Math.PI/5, q = i % 2 ? R*r : R; return [cx + q*Math.cos(a), cy + q*Math.sin(a)]; }));
const rrect = (x, y, w, h, r) => `M${f1(x + r)},${f1(y)}H${f1(x + w - r)}Q${f1(x + w)},${f1(y)} ${f1(x + w)},${f1(y + r)}V${f1(y + h - r)}Q${f1(x + w)},${f1(y + h)} ${f1(x + w - r)},${f1(y + h)}H${f1(x + r)}Q${f1(x)},${f1(y + h)} ${f1(x)},${f1(y + h - r)}V${f1(y + r)}Q${f1(x)},${f1(y)} ${f1(x + r)},${f1(y)}Z`;
const diamond = (cx, cy, rx, ry) => P([[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]]);
const disc = (cx, cy, r) => `M${f1(cx - r)},${f1(cy)}A${f1(r)},${f1(r)} 0 1 0 ${f1(cx + r)},${f1(cy)}A${f1(r)},${f1(r)} 0 1 0 ${f1(cx - r)},${f1(cy)}Z`;
// a heraldic shield: flat top with rounded corners, sides that run down into a point
const shield = (x, y, w, h) => { const r = 6, b = y + h, m = x + w/2;
  return `M${f1(x + r)},${f1(y)}H${f1(x + w - r)}Q${f1(x + w)},${f1(y)} ${f1(x + w)},${f1(y + r)}V${f1(y + h*0.52)}Q${f1(x + w)},${f1(y + h*0.82)} ${f1(m)},${f1(b)}Q${f1(x)},${f1(y + h*0.82)} ${f1(x)},${f1(y + h*0.52)}V${f1(y + r)}Q${f1(x)},${f1(y)} ${f1(x + r)},${f1(y)}Z`; };
// a pointed leaf (Major, Lieutenant Colonel): an almond with three notches a side and a midrib
function leaf(cx, cy, w, h){ const top = cy - h/2, bot = cy + h/2, pts = [];
  for (let i = 0; i <= 16; i++){ const u = i/16, y = top + u*h, s = Math.sin(Math.PI*Math.pow(u, 0.9)), notch = i > 1 && i < 15 && i % 4 === 2 ? 0.8 : 1; pts.push([cx + w/2*s*notch, y]); }
  for (let i = 16; i >= 0; i--){ const u = i/16, y = top + u*h, s = Math.sin(Math.PI*Math.pow(u, 0.9)), notch = i > 1 && i < 15 && i % 4 === 2 ? 0.8 : 1; pts.push([cx - w/2*s*notch, y]); }
  pts.push([cx - 2.2, bot]); pts.push([cx - 2.2, bot + 6]); pts.push([cx + 2.2, bot + 6]); pts.push([cx + 2.2, bot]);   // (the stem)
  return P(pts); }
// a laurel branch: almond leaves along an arc from the bottom up one side (dir -1 the left branch, 1 the right), tilted outward
function laurel(cx, cy, R, dir, n = 6, lh = 9.5, lw = 3.8){ const out = [];
  for (let i = 0; i < n; i++){ const th = Math.PI/2 - dir*(Math.PI/180)*(14 + 118*i/(n - 1)), x = cx + R*Math.cos(th), y = cy + R*Math.sin(th);
    const tx = dir*Math.sin(th), ty = -dir*Math.cos(th), ox = Math.cos(th), oy = Math.sin(th), k = 0.42, ax = tx*(1 - k) + ox*k, ay = ty*(1 - k) + oy*k, al = Math.hypot(ax, ay), ux = ax/al, uy = ay/al, vx = -uy, vy = ux;
    const b = [x - ux*lh/2, y - uy*lh/2], t = [x + ux*lh/2, y + uy*lh/2], s1 = [x + vx*lw, y + vy*lw], s2 = [x - vx*lw, y - vy*lw];
    out.push(`M${f1(b[0])},${f1(b[1])}Q${f1(s1[0] + ux*0.5)},${f1(s1[1] + uy*0.5)} ${f1(t[0])},${f1(t[1])}Q${f1(s2[0] + ux*0.5)},${f1(s2[1] + uy*0.5)} ${f1(b[0])},${f1(b[1])}Z`); }
  return out; }
// spread wings (Colonel): two swept wings, four feathers each, the tips raised
function wings(cx, cy, s){ const one = dir => { const q = (x, y) => [cx + dir*x*s, cy + y*s];
    return P([q(2, -4), q(9, -12), q(19, -17), q(30, -19), q(26, -13), q(31, -11), q(26, -6), q(30, -3), q(24, 1), q(26, 5), q(17, 6), q(8, 8), q(2, 9)]); };
  return [one(-1), one(1)]; }
// a glossy part: shadow, outline (outside the fill), the fill, the white shine over its upper half and a light rim
const part = (d, mat, o = {}) => ({d, mat, ...o});
function render(parts, label){
  const used = [...new Set(parts.map(p => p.mat))];
  const defs = used.map(m => `<linearGradient id="g${m}" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stop-color="${MAT[m][0]}"/><stop offset=".38" stop-color="${MAT[m][1]}"/><stop offset=".74" stop-color="${MAT[m][2]}"/><stop offset="1" stop-color="${MAT[m][3]}"/></linearGradient>`).join('') +
    '<linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".78"/><stop offset=".34" stop-color="#fff" stop-opacity=".26"/><stop offset=".46" stop-color="#fff" stop-opacity="0"/></linearGradient>';
  const sw = 4.2;
  const shadow = parts.filter(p => !p.flat).map(p => `<path d="${p.d}" transform="translate(1.4 2.4)"/>`).join('');
  const body = parts.map(p => `<path d="${p.d}" fill="url(#g${p.mat})" stroke="${NAVY}" stroke-width="${p.sw || sw}" stroke-linejoin="round" paint-order="stroke"/>` +
    (p.noShine ? '' : `<path d="${p.d}" fill="url(#sh)"/>`) + `<path d="${p.d}" fill="none" stroke="#fff" stroke-opacity="${p.rim ?? 0.42}" stroke-width="1.1" stroke-linejoin="round"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"${label ? ` aria-label="${label}"` : ''}><defs>${defs}</defs>` +
    `<g fill="${NAVY}" opacity=".42">${shadow}</g>${body}</svg>`; }

// a stack of chevrons (nC), a device (star / diamond, or none) and rockers (nR), fitted into the box from y0 to y1.
// o.gR: the gap between rockers (wider than between chevrons, so 1 and 2 rockers stay apart at 16 px); o.ds, o.dm: the device's size and material
function stripes(mat, nC, nR, dev, y0 = 7, y1 = 58, w = 48, o = {}){ const out = [];
  const gap = nC + nR > 4 ? 2.6 : 3.4, gR = Math.max(gap, o.gR || gap), ds = o.ds || 1, units = nC*1 + nR*0.9 + (dev ? 1.3*ds : 0),
    gaps = (nC + nR - 1)*gap + Math.max(0, nR - 1)*(gR - gap) + (dev ? gap : 0),
    t0 = (y1 - y0 - gaps)/(units + 1.6), t = Math.min(nC + nR === 1 ? 14 : 11, t0), h = Math.min(nC + nR === 1 ? 20 : 15, t*1.55);
  let y = y0 + (y1 - y0 - (nC*t + h + nR*(t*0.9) + (dev ? t*1.3*ds : 0) + gaps))/2;
  for (let i = 0; i < nC; i++){ out.push(part(chevron(32, y, w, h, t), mat)); y += t + gap; }
  y += h - t*0.15;
  if (dev){ const r = t*0.95*ds, m = o.dm || mat; out.push(dev === 'star' ? part(star(32, y + r*0.55, r*1.05), m, {sw:3.4}) : part(diamond(32, y + r*0.55, r*0.8, r*1.05), m, {sw:3.4})); y += t*1.3*ds + gap; }
  for (let i = 0; i < nR; i++){ out.push(part(rocker(32, y - t*0.35, w, t*0.55, t*0.9), mat)); y += t*0.9 + gR; }
  return out; }

// one design per rank (index 0..29)
const DESIGN = [
  // privates: olive chevrons (the soldier's helmet green)
  () => [part(rrect(9, 21, 46, 22, 8), 'olive')],                             // Recruit: one olive stripe, no chevron yet
  () => stripes('olive', 1, 0, null, 9, 55),                                   // Private
  () => stripes('olive', 2, 0, null, 10, 54),                                  // Private 2nd Class
  () => stripes('olive', 3, 0, null),                                          // Private 1st Class
  // specialists: a navy enamel shield with gold chevrons
  () => [part(shield(9, 4, 46, 56), 'navy'), ...stripes('gold', 1, 0, null, 18, 42, 30)],
  () => [part(shield(9, 4, 46, 56), 'navy'), ...stripes('gold', 2, 0, null, 13, 46, 30)],
  () => [part(shield(6, 2, 52, 61), 'gold'), part(shield(12, 8, 40, 48), 'navy', {sw:2.6, rim:0.3}), ...stripes('gold', 3, 0, null, 13, 47, 28)],   // 1st Class: a gold frame
  // corporals and sergeants: gold chevrons, then rockers under them
  () => stripes('gold', 2, 0, null, 10, 54),                                   // Lance Corporal
  () => stripes('gold', 3, 0, null),                                           // Corporal
  () => stripes('gold', 3, 1, null, 4, 61),                                    // Sergeant
  () => stripes('gold', 3, 2, null, 3, 62, 48, {gR:7}),                        // Staff Sergeant: the two rockers well apart
  () => stripes('gold', 3, 2, 'star', 1, 63, 48, {gR:5, ds:1.35, dm:'silver'}), // Gunnery Sergeant: a silver star between
  () => stripes('gold', 3, 3, null, 1, 63, 48, {gR:5}),                        // Sergeant 1st Class
  // senior sergeants: a crimson shield with gold chevrons and rockers
  () => [part(shield(5, 2, 54, 60), 'crimson'), ...stripes('gold', 3, 2, null, 9, 54, 36, {gR:5})],         // Master Sergeant
  () => [part(shield(5, 2, 54, 60), 'crimson'), ...stripes('gold', 3, 2, 'diamond', 6, 57, 36, {gR:4, ds:2.0, dm:'silver'})],   // First Sergeant: a big silver diamond
  () => [...laurel(32, 34, 27, -1, 4, 13, 8).map(d => part(d, 'gold', {sw:3, noShine:true})), ...laurel(32, 34, 27, 1, 4, 13, 8).map(d => part(d, 'gold', {sw:3, noShine:true})),
         part(shield(10, 3, 44, 54), 'crimson'), ...stripes('gold', 3, 2, 'star', 7, 53, 30, {gR:4, ds:1.5, dm:'silver'})],   // Sergeant Major: a silver star and a laurel
  // warrant officers: a teal enamel tab with gold squares
  () => [part(rrect(6, 19, 52, 26, 8), 'teal'), part(diamond(32, 32, 9, 9), 'gold', {sw:3.2})],
  () => [part(rrect(2, 18, 60, 28, 8), 'teal'), part(diamond(20, 32, 8.5, 8.5), 'gold', {sw:3.2}), part(diamond(44, 32, 8.5, 8.5), 'gold', {sw:3.2})],
  // officers: bars, leaves, wings
  () => [part(rrect(23, 6, 18, 52, 5), 'gold')],                               // Second Lieutenant: one gold bar
  () => [part(rrect(23, 6, 18, 52, 5), 'silver')],                             // First Lieutenant: one silver bar
  () => [part(rrect(12, 6, 16, 52, 5), 'silver'), part(rrect(36, 6, 16, 52, 5), 'silver')],                 // Captain: two silver bars
  () => [part(leaf(32, 28, 36, 46), 'gold')],                                  // Major: a gold leaf
  () => [part(leaf(32, 28, 36, 46), 'silver')],                                // Lieutenant Colonel: a silver leaf
  () => [...wings(32, 34, 1.0).map(d => part(d, 'silver')), part(shield(22, 20, 20, 26), 'silver'), part(star(32, 31, 7), 'gold', {sw:2.6})],   // Colonel: silver wings
  // generals: gold stars on a navy board
  () => [part(rrect(3, 9, 58, 46, 11), 'navy', {rim:0.3}), part(star(32, 32, 17), 'gold', {sw:3.6})],
  () => [part(rrect(3, 9, 58, 46, 11), 'navy', {rim:0.3}), part(star(19.5, 32, 12.5), 'gold', {sw:3.4}), part(star(44.5, 32, 12.5), 'gold', {sw:3.4})],
  () => [part(rrect(3, 9, 58, 46, 11), 'navy', {rim:0.3}), part(star(32, 22.5, 11.2), 'gold', {sw:3.2}), part(star(19, 41, 11.2), 'gold', {sw:3.2}), part(star(45, 41, 11.2), 'gold', {sw:3.2})],
  () => [part(rrect(3, 7, 58, 50, 11), 'navy', {rim:0.3}), ...[[19.5, 21], [44.5, 21], [19.5, 43], [44.5, 43]].map(([x, y]) => part(star(x, y, 10.6), 'gold', {sw:3.1}))],
  () => [part(disc(32, 32, 29.5), 'navy', {rim:0.3}), ...[0, 1, 2, 3, 4].map(k => { const a = -Math.PI/2 + k*2*Math.PI/5; return part(star(32 + 16.5*Math.cos(a), 33 + 16.5*Math.sin(a), 9.6), 'gold', {sw:3}); })],
  // Commander-in-Chief: a crimson medal in a gold laurel, one big gold star
  () => [...laurel(32, 33, 26.5, -1, 5, 13, 8).map(d => part(d, 'gold', {sw:3, noShine:true})), ...laurel(32, 33, 26.5, 1, 5, 13, 8).map(d => part(d, 'gold', {sw:3, noShine:true})),
         part(disc(32, 31, 20), 'crimson'), part(star(32, 31.5, 16.5), 'gold', {sw:3.4})],
];
const SVG = [], URL = [];
const svg = i => SVG[i] || (SVG[i] = render(DESIGN[Math.max(0, Math.min(29, i | 0))](), RANKS[i | 0].name));
const url = i => URL[i] || (URL[i] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(i)));
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
// the painted set: OFF until the owner OKs it (owner, 2026-12-04: "keep the code-drawn ones as the fallback until I OK them")
let ART = false;
const artFile = (i, big) => `assets/art/rk-${String((i | 0) + 1).padStart(2, '0')}${big ? '@2x' : ''}.webp`;
const img = (i, px = 24, cls = 'rk-ins', title) => { i = Math.max(0, Math.min(29, i | 0)); const a = `class="${cls}" width="${px}" height="${px}" alt="${esc(RANKS[i].name)}" title="${esc(title || RANKS[i].name)}" draggable="false"`;
  return ART ? `<img ${a} src="${artFile(i, px > 64)}"${px > 64 ? '' : ` srcset="${artFile(i, true)} 2x"`} onerror="this.onerror=null;this.removeAttribute('srcset');this.src='${url(i)}'">` : `<img ${a} src="${url(i)}">`; };
const setArt = on => { ART = !!on; };

window.RankInsignia = {RANKS, MAX_LEVEL, LAST_STEP, LV, levelXP, levelOf, rankOfLevel, svg, url, img, setArt, artFile, get art(){ return ART; }};
})();
