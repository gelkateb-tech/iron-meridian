// The rank insignia colour-plan sheets for the owner (pictures only; nothing here is in the game).
// usage: node tools/rk-sheet.js <new dir> <out dir> <rank> [<rank> ...]
//   <new dir>: the sharp-shrunk new insignia (tools/rk-shrink.py: rk2-NN-<px>.webp and @2x); <rank>: the sampled ranks (1-30)
// writes into <out dir>:
//   colour-plan-ladder.jpg        the ladder: all 30 ranks with their material, in the proposed look (drawn by tools/rk-plan.js)
//   colour-plan-samples-1.jpg ..  each sample at 256, 64, 48, 32 and 24 px on dark and light, beside today's Gemini one and the code-drawn one
//   sergeants-24px.jpg            Staff Sergeant, Sergeant 1st Class, Master Sergeant at 24 px: today and proposed (shown 2x)
//   sergeants-24px-true-size.jpg  the same at true size (1x), the way a 24 px icon really looks on a normal screen
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.dirname(__dirname);
const plan = require('./rk-plan.js');
const ctx = {window: {}}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(ROOT, 'rank-insignia.js'), 'utf8'), ctx);
const RI = ctx.window.RankInsignia;
const [newDir, outDir, ...rs] = process.argv.slice(2); const ranks = rs.map(Number);
if (!newDir || !outDir || !ranks.length){ console.log('usage: node tools/rk-sheet.js <new dir> <out dir> <rank> ...'); process.exit(1); }
fs.mkdirSync(outDir, {recursive: true});
const nn = r => String(r).padStart(2, '0');
const MIME = {'.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg'};
const fileUrl = p => `data:${MIME[path.extname(p)]};base64,` + fs.readFileSync(p).toString('base64');   // (inline: a page made with setContent cannot load file:// pictures)
const planUrl = r => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(plan.svg(r));
const DARK = '#161d2e', LIGHT = '#e8ecf1';
// one icon cell: the new one from its shrunk files (@2x for a 2x screen), today's Gemini as the game shows it (128 px file, @2x for 2x), code-drawn as SVG
const imgNew = (r, px) => !fs.existsSync(path.join(newDir, `rk2-${nn(r)}-24.webp`)) ? `<span title="no sample" style="display:inline-block;width:${px}px;height:${px}px;border:1px dashed #8fa0bb;border-radius:4px"></span>` : px >= 256 ? `<img width="${px}" height="${px}" src="${fileUrl(path.join(newDir, `rk2-${nn(r)}-512.webp`))}">`
  : `<img width="${px}" height="${px}" src="${fileUrl(path.join(newDir, `rk2-${nn(r)}-${px}.webp`))}" srcset="${fileUrl(path.join(newDir, `rk2-${nn(r)}-${px}@2x.webp`))} 2x">`;
const imgOld = (r, px) => `<img width="${px}" height="${px}" src="${fileUrl(path.join(ROOT, 'assets/art', `rk-${nn(r)}${px > 64 ? '@2x' : ''}.webp`))}"${px > 64 ? '' : ` srcset="${fileUrl(path.join(ROOT, 'assets/art', `rk-${nn(r)}@2x.webp`))} 2x"`}>`;
const imgCode = (r, px) => `<img width="${px}" height="${px}" src="${RI.url(r - 1)}">`;
const imgPlan = (r, px) => `<img width="${px}" height="${px}" src="${planUrl(r)}">`;
const CSS = `*{box-sizing:border-box}body{margin:0;background:#0f1422;color:#eef2f8;font:15px/1.35 system-ui,Segoe UI,Roboto,sans-serif;padding:24px;width:1440px}
h1{font-size:26px;margin:0 0 6px}h2{font-size:19px;margin:18px 0 8px}.sub{color:#aab4c5;margin:0 0 14px}
.tier{display:inline-block;vertical-align:top;width:190px;margin:0 6px 10px 0;background:#1a2236;border-radius:10px;padding:10px}
.sw{height:14px;border-radius:7px;margin:4px 0 8px;border:1px solid #0008}.tn{font-weight:700;font-size:15px}.why{color:#aab4c5;font-size:12px;margin-bottom:6px;min-height:46px}
.rk{display:flex;align-items:center;gap:8px;margin:3px 0;font-size:13px}.rk b{color:#8fa0bb;width:20px;text-align:right;font-weight:600}
.row{display:flex;align-items:stretch;gap:10px;background:#1a2236;border-radius:10px;padding:10px;margin:0 0 10px}
.lab{width:150px;flex:none}.lab .n{font-weight:700;font-size:16px}.lab .t{color:#aab4c5;font-size:13px}
.set{display:flex;flex-direction:column;gap:4px}.set .h{font-size:12px;color:#aab4c5}.pair{display:flex;gap:4px}
.bg{display:flex;align-items:center;gap:10px;padding:8px;border-radius:8px}.bg.d{background:${DARK}}.bg.l{background:${LIGHT}}
.big{display:flex;gap:4px}.big .bg{padding:6px}.cap{font-size:11px;color:#8fa0bb;text-align:center}
.g{display:grid;grid-template-columns:repeat(4,auto);gap:0 18px;align-items:center}.ser{display:flex;gap:14px;align-items:center}
.ser .bg{gap:14px;padding:10px 14px}.ser .col{display:flex;flex-direction:column;align-items:center;gap:4px}`;
const MATS = {bronze: ['#ffe0b8', '#e09a5c', '#a95f2e', '#5f3015'], silver: ['#ffffff', '#e2e7ed', '#a8b2be', '#626d7b'], gold: ['#fff4b0', '#f8cf4a', '#dc9d22', '#a3620d'],
  ruby: ['#f8cf4a', '#e2453a', '#b02327', '#6f1016'], platinum: ['#ffffff', '#cfd7e8', '#3177ea', '#0a1d63'], diamond: ['#ffffff', '#bfe6fb', '#28324d', '#070a15'], apex: ['#fff4b0', '#e2453a', '#ffffff', '#dc9d22']};
const sw = k => `<div class="sw" style="background:linear-gradient(90deg,${MATS[k].join(',')})"></div>`;

function ladderHTML(){
  return `<h1>Rank insignia: the colour ladder (proposal)</h1><p class="sub">Each tier is one material, and the material climbs with the rank. The shapes stay the army's: chevrons, rockers, bars, leaves, the eagle, stars. Drawn here by code from the plan (the layout guide Gemini gets); the samples below are Gemini.</p>` +
    plan.TIERS.map(([k, name, a, b, why]) => `<div class="tier"><div class="tn">${name}</div>${sw(k)}<div class="why">${why}</div>` +
      Array.from({length: b - a + 1}, (_, i) => a + i).map(r => `<div class="rk"><b>${r}</b>${imgPlan(r, 32)}<span>${plan.NAMES[r - 1]}</span></div>`).join('') + '</div>').join(''); }
function sampleRow(r){ const t = plan.tierOf(r);
  const sizes = [64, 48, 32, 24], strip = (f, cls) => `<div class="bg ${cls}">${sizes.map(px => f(r, px)).join('')}</div>`;
  const set = (title, f) => `<div class="set"><div class="h">${title}</div>${strip(f, 'd')}${strip(f, 'l')}</div>`;
  return `<div class="row"><div class="lab"><div class="n">${r}. ${plan.NAMES[r - 1]}</div><div class="t">${t[1]}</div></div>` +
    `<div class="set"><div class="h">NEW (Gemini sample), 256 px</div><div class="big"><div class="bg d">${imgNew(r, 256)}</div><div class="bg l">${imgNew(r, 256)}</div></div></div>` +
    set('NEW: 64, 48, 32, 24 px', imgNew) + set('Today, Gemini (rk-' + nn(r) + ')', imgOld) + set('Today, drawn in code', imgCode) + '</div>'; }
function sergeantsHTML(){ const trio = [11, 13, 14], cols = [['Today, code', imgCode], ['Today, Gemini', imgOld], ['Proposed, plan', imgPlan], ['Proposed, Gemini', imgNew]];
  const blk = cls => `<div class="bg ${cls}">` + cols.map(([h, f]) => `<div class="col"><div class="cap">${h}</div><div style="display:flex;gap:8px">${trio.map(r => f(r, 24)).join('')}</div></div>`).join('') + '</div>';
  return `<div><h2 style="margin-top:0">Staff Sergeant, Sergeant 1st Class, Master Sergeant at 24 px (left to right in each group)</h2>` +
    `<p class="sub">Proposed: Staff Sergeant keeps open gold stripes with two thick rockers set far apart; Sergeant 1st Class sits on a solid navy oval with a gold rim; Master Sergeant moves up to the red (ruby) shield. (Staff Sergeant has no Gemini sample yet: an empty box.)</p><div class="ser">${blk('d')}</div><div class="ser" style="margin-top:8px">${blk('l')}</div></div>`; }

(async () => {
  const {chromium} = require('playwright'); const b = await chromium.launch();
  async function shot(html, file, dsf, w){ const pg = await b.newPage({deviceScaleFactor: dsf, viewport: {width: w || 1488, height: 900}});
    await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body${w ? ` style="width:${w - 48}px"` : ''}>${html}</body></html>`, {waitUntil: 'load'});
    await pg.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))));
    const body = await pg.$('body'); await body.screenshot({path: file, type: 'jpeg', quality: 85}); await pg.close();
    console.log(path.relative(process.cwd(), file), (fs.statSync(file).size/1024|0) + ' KB'); }
  await shot(ladderHTML(), path.join(outDir, 'colour-plan-ladder.jpg'), 2);
  for (let i = 0; i < ranks.length; i += 4)
    await shot(`<h1>Samples ${i + 1}-${Math.min(ranks.length, i + 4)} of ${ranks.length}: one per tier</h1><p class="sub">Each on dark and light. The new ones are front-on and shrunk sharp (tools/rk-shrink.py); today's are as the game shows them.</p>` + ranks.slice(i, i + 4).map(sampleRow).join(''),
      path.join(outDir, `colour-plan-samples-${i/4 + 1}.jpg`), 2);
  await shot(sergeantsHTML(), path.join(outDir, 'sergeants-24px.jpg'), 2, 1000);
  await shot(sergeantsHTML(), path.join(outDir, 'sergeants-24px-true-size.jpg'), 1, 1000);
  await b.close();
})();
