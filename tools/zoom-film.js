// The zoom film (Step 1b): a real-time recording of a slow zoom from the globe in to the closest zoom over one place, as a player does it:
// desktop with the mouse wheel (one notch a second), phone with real two-finger pinches (CDP synthesizePinchGesture). Real time, so tiles
// that are late on this machine are late in the film (a 4-core cloud machine without a graphics card: slower than a good phone or computer).
//   node tools/zoom-film.js <tag> [--at lat,lon] [--noon] [--only desk|phone] [--secs 34]      (bash tools/mkpage.sh first)
// Out (not kept in git): .shots-zoom/<tag>/film-<dev>.mp4 (H.264), and the raw .webm beside it.
'use strict';
const { chromium, devices } = require('playwright'), path = require('path'), fs = require('fs'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), TAG = A[0] || 'film', arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const [LAT, LON] = (arg('at') || '39.93,32.86').split(',').map(Number), ONLY = arg('only'), NOON = A.includes('--noon'), SECS = +(arg('secs') || 40);
const OUT = path.join(ROOT, '.shots-zoom', TAG); fs.mkdirSync(OUT, {recursive:true});
const pickNation = require(path.join(ROOT, '.test/pick-nation.js'));
const DEV = {desk:{viewport:{width:1440, height:900}, deviceScaleFactor:2}, phone:devices['iPhone 14 Pro']};
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  for (const [dk, o] of Object.entries(DEV)){ if (ONLY && ONLY !== dk) continue;
    const vd = path.join(OUT, 'vid-' + dk); fs.rmSync(vd, {recursive:true, force:true});
    const ctx = await b.newContext(Object.assign({}, o, {recordVideo:{dir:vd, size:o.viewport}})), p = await ctx.newPage(), t0 = Date.now();
    await p.goto('file://' + path.join(ROOT, '.test/page.html')); await p.waitForTimeout(800);
    await pickNation.toPicker(p); await p.click('[data-act="pickscn"][data-k="world64"]'); await pickNation(p, 'Turkey'); await p.click('[data-act="begin"]'); await p.waitForTimeout(800);
    if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
    await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 120000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im; im.S.speed = 0; im.SET.tipsOff = true; im.SET.saver = false; im.redraw(); });
    if (NOON) await p.evaluate(lon => { const S = window.__im.S; S.sunOff = 0; S.hour = Math.floor(S.hour/24)*24 + 24 + Math.round(((12 - lon/15) + 48) % 24); window.__im.redraw(); }, LON);
    const MAP = await p.evaluate(() => { const r = document.getElementById('map').getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height}; });
    // the place at the middle of the map, at the widest flat zoom
    const [vx, vy] = await p.evaluate(([lat, lon, mw, mh]) => { const x = OX + ((lon - WORLD.lon0)/360*W - 0.5)*HS*SQ3, y = OY + (YMAX - miller(lat))/(YMAX - YMIN)*(H - 1)*HS*1.5, v = window.__im.view, s = window.__im.zoomState().minS*1.6;   /* (a little in from the widest view, so the place can sit in the middle and the globe faces it) */
      v.s = s; v.x = mw/2 - x*s; v.y = mh/2 - y*s; window.__im.clampView(); window.__im.redraw(); return [v.x + x*s, v.y + y*s]; }, [LAT, LON, MAP.w, MAP.h]);   /* (the place's own spot: at the widest zoom the view is clamped, so it is not always the middle) */
    await p.waitForTimeout(4000);
    let cx = MAP.x + vx, cy = MAP.y + vy; const cdp = dk === 'phone' ? await ctx.newCDPSession(p) : null;
    const zoom = async k => { if (cdp) await cdp.send('Input.synthesizePinchGesture', {x:cx, y:cy, scaleFactor:k, relativeSpeed:400, gestureSourceType:'touch'}); else { await p.mouse.move(cx, cy); await p.mouse.wheel(0, k > 1 ? -100 : 300); } };
    // out to the globe, wait there, then in one step a second
    if (await p.locator('#zglobe:visible').count()) await p.click('#zglobe'); else for (let i = 0; i < 4; i++){ await zoom(0.6); await p.waitForTimeout(400); }
    if (!cdp) await p.mouse.move(cx, cy);
    await p.waitForTimeout(3000); const tz = Date.now();
    cx = MAP.x + MAP.w/2; cy = MAP.y + MAP.h/2; if (!cdp) await p.mouse.move(cx, cy);   /* (the globe faces the place: zoom on the middle all the way in) */
    const n = SECS + (cdp ? 0 : 8);
    for (let i = 0; i < n; i++){ const t = tz + i*1000; await zoom(cdp ? 1.12 : 1.16); const w = t + 1000 - Date.now(); if (w > 0) await p.waitForTimeout(w); }
    await p.waitForTimeout(3000); const st = await p.evaluate(() => window.__im.zoomState());
    console.log(dk, 'end view scale', st.s.toFixed(2), 'hex', st.hexPx.toFixed(0), 'startup', ((tz - t0)/1000).toFixed(0), 's');
    const v = p.video(); await ctx.close(); const src = await v.path(), mp4 = path.join(OUT, `film-${dk}.mp4`), skip = Math.max(0, (tz - t0)/1000 - 9);
    cp.execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(skip), '-i', src, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-movflags', '+faststart', mp4]);
    console.log(mp4); }
  await b.close(); })().catch(e => { console.error(e); process.exit(1); });
