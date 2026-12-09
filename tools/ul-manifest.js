// The unit look atlas table (see tools/ulatlas.py): assets/art-src/ul-atlas/<unit>.json says where every picture of a unit sits in its atlas files
// (assets/art/ula-<unit>-pic.webp and ula-<unit>-scene.webp). This reads those tables and gives the page's UL_MAN text (JSON, no spaces), leaving out a unit's atlas
// whose file is not in assets/art, so the page never asks for a file that is not there. tools/build.js uses it; `node tools/ul-manifest.js <page.html>` writes the table into a page
// in place of the '/*ul-atlas*/' placeholder (tools/mkpage.sh); the same for the research icon sheets and '/*ri-atlas*/'.
const fs = require('fs'), path = require('path');
const GONE = new Set(['int']);   // units that left the game (the Interceptor, anti-air job 2): their atlases stay in the repository but out of the table
function manifest(root){
  const dir = path.join(root, 'assets', 'art-src', 'ul-atlas'), art = path.join(root, 'assets', 'art'), out = {};
  if (!fs.existsSync(dir)) return '{}';
  for (const f of fs.readdirSync(dir).filter(f => /^[a-z0-9]+\.json$/.test(f)).sort()){
    const u = f.slice(0, -5); if (GONE.has(u)) continue; const M = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), O = {};
    for (const k of ['pic', 'scene']) if (M[k] && fs.existsSync(path.join(art, `ula-${u}-${k}.webp`))) O[k] = M[k];
    if (Object.keys(O).length) out[u] = O; }
  return JSON.stringify(out); }
// the research icon sheets (tools/riatlas.py; assets/art-src/ri-atlas.json: {sheet: [W, H, {key: [x, y]}]}): the page's RI_MAN, again leaving out a sheet whose file is not in assets/art
function riManifest(root){ const f = path.join(root, 'assets', 'art-src', 'ri-atlas.json'), out = {}; if (!fs.existsSync(f)) return '{}';
  for (const [n, M] of Object.entries(JSON.parse(fs.readFileSync(f, 'utf8')))) if (fs.existsSync(path.join(root, 'assets', 'art', n + '.webp'))) out[n] = M;
  return JSON.stringify(out); }
const inject = (src, root) => src.replace("'/*ul-atlas*/'", () => `'${manifest(root)}'`).replace("'/*ri-atlas*/'", () => `'${riManifest(root)}'`);
module.exports = {manifest, riManifest, inject};
if (require.main === module){ const f = process.argv[2], root = path.join(__dirname, '..'); fs.writeFileSync(f, inject(fs.readFileSync(f, 'utf8'), root)); }
