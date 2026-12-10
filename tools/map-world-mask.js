// Full world texture (Step 1b): the game's own land, as a mask in world units, so the texture pages are made only where the game shows land.
// Starts a game (as tools/zoom-probe.js), fills every coast ring the game clips its ground to (all detail levels, as a union), 4 px a map unit.
//   node tools/map-world-mask.js      (bash tools/mkpage.sh first)      Out: .shots-zoom/world/landmask.png and landmask.json (size, scale)
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, '.shots-zoom', 'world'); fs.mkdirSync(OUT, {recursive:true});
const pickNation = require(path.join(ROOT, '.test/pick-nation.js')), K = 4;
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await (await b.newContext({viewport:{width:1440, height:900}})).newPage();
  await p.goto('file://' + path.join(ROOT, '.test/page.html')); await p.waitForTimeout(800);
  await pickNation.toPicker(p); await p.click('[data-act="pickscn"][data-k="world64"]'); await pickNation(p, 'Turkey'); await p.click('[data-act="begin"]'); await p.waitForTimeout(800);
  if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 120000 }); await p.waitForTimeout(1500);
  const r = await p.evaluate(K => { const CS = {sets:Object.values(window.__im.coastSets())}, WORLD_W = HS*SQ3*(W + 0.5) + 16, WORLD_H = HS*1.5*(H - 1) + 2*HS + 16;   /* (rules/data.js) */ const cv = document.createElement('canvas'); cv.width = Math.ceil(WORLD_W*K); cv.height = Math.ceil(WORLD_H*K); const c = cv.getContext('2d');
    c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height); c.setTransform(K, 0, 0, K, 0, 0); c.fillStyle = '#fff'; let n = 0, bx = [1e9, 1e9, -1e9, -1e9];
    for (const RS of CS.sets) for (const R of RS){ const q = R.r; if (!q || q.length < 6) continue; const P = new Path2D(); P.moveTo(q[0], q[1]); for (let j = 2; j < q.length; j += 2) P.lineTo(q[j], q[j + 1]); P.closePath(); c.fill(P); n++;
      bx = [Math.min(bx[0], R.b[0]), Math.min(bx[1], R.b[1]), Math.max(bx[2], R.b[2]), Math.max(bx[3], R.b[3])]; }
    return {url:cv.toDataURL('image/png'), W:WORLD_W, H:WORLD_H, n, bx, sets:CS.sets.map(x => x.length)}; }, K);
  fs.writeFileSync(path.join(OUT, 'landmask.png'), Buffer.from(r.url.split(',')[1], 'base64')); delete r.url; r.K = K;
  fs.writeFileSync(path.join(OUT, 'landmask.json'), JSON.stringify(r)); console.log(JSON.stringify(r)); await b.close(); })().catch(e => { console.error(e); process.exit(1); });
