// SCAN LOOK screenshots and clips (docs/SCAN-LOOK.md). Browser, after bash tools/mkpage.sh in the tree whose page is shot:
//   node .test/scan-shots.js <outdir> [desk|phone|both] [clip]
// The scene of .test/scan-scene.js (France at war with Germany, every scanner on its mission, enemy forces in range), the same seeded game in
// every page. Each shot is taken twice, in a page opened with ?scan=0 (before: the look off) and in one without (after: the look on), at a
// fixed point of the animation (window.__im.scan.tq), so the pairs line up:
//   <dev>-play-<off|on>.png          play zoom (desktop hexPx 44, phone 34) over France: AWACS orbit, Recon UAV, MPA hunt, the three
//                                     patrols, the SAM, the fleet and the lone submarine
//   <dev>-play-sel-awacs.png          the same with the AWACS selected (stronger)
//   <dev>-play-sel-fleet.png          the fleet selected (its ping stronger, the sea zones its sonar covers outlined)
//   <dev>-close-<k>-<off|on|sel>.png  closest zoom (hexPx 240) on the SAM, the fleet, the ASF patrol, the AWACS, and the Recon Vehicle where
//                                     the build has it
// clip: <dev>-clip.webm, the game running at 1x: 3.2 s at play zoom, then 2.4 s at closest zoom on the SAM and 2.4 s on the ASF patrol;
//   <dev>-clip-marks.json gives each part's start and length in the video (seconds), for cutting it to an MP4 with ffmpeg
const { chromium, devices } = require('playwright'); const path = require('path'), fs = require('fs');
const scene = require('./scan-scene.js');
const OUT = path.resolve(process.argv[2] || '.shots'), MODE = process.argv[3] || 'both', CLIP = process.argv.includes('clip');
const PAGE = 'file://' + path.join(__dirname, 'page.html');
fs.mkdirSync(OUT, { recursive: true });
const SEED = 12345, seedJs = sd => { let a = sd >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; };
const frame = p => p.evaluate(() => new Promise(r => { window.__im.redraw(0); requestAnimationFrame(() => requestAnimationFrame(r)); }));
async function open(b, phone, on, video){
  const opt = phone ? { ...devices['iPhone 14 Pro'] } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };
  if (video) opt.recordVideo = { dir: OUT, size: { ...opt.viewport } };   // (the page's own size: a phone's viewport is shorter than its screen)
  const ctx = await b.newContext(opt); await ctx.addInitScript(seedJs, SEED); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  const sc = await scene.open(p, PAGE + '?start=nations' + (on ? '' : '&scan=0'));
  await p.evaluate(() => { const k = document.querySelector('[data-act="tip-skip"]'); if (k) k.click(); document.querySelectorAll('.toast').forEach(t => t.remove()); });
  return { ctx, p, sc, errs }; }
async function shots(b, phone){
  const dev = phone ? 'phone' : 'desk', H = phone ? 34 : 44, log = [];
  for (const on of [false, true]){
    const { ctx, p, sc, errs } = await open(b, phone, on), tag = on ? 'on' : 'off';
    const snap = async (n, tq) => { if (on) await p.evaluate(tq => { window.__im.scan.tq = tq; }, tq); await frame(p); await p.waitForTimeout(250);
      await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove())); await p.screenshot({ path: path.join(OUT, `${dev}-${n}.png`) });
      if (on) log.push(n + ' ' + JSON.stringify(await p.evaluate(() => window.__im.scan.drawn.map(q => [q.t, Math.round(q.r), q.anim ? 1 : 0, q.sel ? 1 : 0])))); };
    // play zoom: the whole of France (on the phone, a little north-east of it so the patrols and the AWACS fill the narrow screen)
    const C = phone ? await p.evaluate(() => window.__im.wx.at(3.6, 48.4)) : sc.centre;
    await scene.cam(p, C[0], C[1], H); await snap(`play-${tag}`, 1500);
    if (on){ await p.evaluate(id => window.__im.selectArmy(id), sc.ids.awacs); await p.waitForTimeout(900); await snap('play-sel-awacs', 1500);
      await p.evaluate(id => window.__im.selectArmy(id), sc.ids.fleet); await p.waitForTimeout(900); await snap('play-sel-fleet', 1500); await p.evaluate(() => window.__im.clearSel()); }
    // closest zoom (a force: on its position dot as drawn)
    for (const k of ['sam', 'fleet', 'asf', 'awacs', ...(sc.rcn ? ['rcn'] : [])]){ const q = await p.evaluate(({ id, d }) => window.__im.uc.dot(id) || d, { id: sc.ids[k], d: sc.pts[k] }); await scene.cam(p, q[0], q[1], 240); await snap(`close-${k}-${tag}`, k === 'fleet' ? 900 : 1500);
      if (on){ await p.evaluate(id => window.__im.selectArmy(id), sc.ids[k]); await p.waitForTimeout(900); await snap(`close-${k}-sel`, k === 'fleet' ? 900 : 1500); await p.evaluate(() => window.__im.clearSel()); } }
    if (errs.length) log.push('page errors: ' + errs.slice(0, 3).join(' | '));
    await ctx.close(); }
  fs.writeFileSync(path.join(OUT, `${dev}-drawn.txt`), log.join('\n') + '\n'); }
async function clip(b, phone){
  const dev = phone ? 'phone' : 'desk', H = phone ? 34 : 44, tc = Date.now(), { ctx, p, sc } = await open(b, phone, true, true), marks = [];
  const C = phone ? await p.evaluate(() => window.__im.wx.at(3.6, 48.4)) : sc.centre, at = k => p.evaluate(({ x, y, h }) => { window.__im.v3c.centerOn(x, y, h/12); window.__im.redraw(0); }, k);
  const sam = await p.evaluate(({ id, d }) => window.__im.uc.dot(id) || d, { id: sc.ids.sam, d: sc.pts.sam }), A = sc.pts.asf;
  for (const q of [[sam, 240], [A, 240], [C, H]]) await scene.cam(p, q[0][0], q[0][1], q[1]);   // (the views visited once first: their detail is ready when the clip cuts to them)
  await p.evaluate(() => { window.__im.S.speed = 1; });
  const seg = async (q, h, ms) => { await at({ x: q[0], y: q[1], h }); await p.waitForTimeout(500); marks.push([(Date.now() - tc)/1000, ms/1000]); await p.waitForTimeout(ms); };
  await seg(C, H, 3200); await seg(sam, 240, 2400); await seg(A, 240, 2400);
  const v = p.video(); await ctx.close(); const f = await v.path(); fs.renameSync(f, path.join(OUT, `${dev}-clip.webm`));
  fs.writeFileSync(path.join(OUT, `${dev}-clip-marks.json`), JSON.stringify(marks)); console.log(dev, 'clip marks', JSON.stringify(marks)); }
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  for (const phone of MODE === 'both' ? [false, true] : [MODE === 'phone']){ await shots(b, phone); if (CLIP) await clip(b, phone); console.log(phone ? 'phone' : 'desk', 'done'); }
  await b.close(); })().catch(e => { console.error(e); process.exit(1); });
