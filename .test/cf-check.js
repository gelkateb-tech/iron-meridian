// The Cloudflare Dev Build checked over http, as a player gets it (no file:// test hooks): desktop 1600x900 and an iPhone (4x CPU slowdown for the
// load times). Opens the page, starts a game as Germany, times the lobby and the first game frame, then looks at play zoom and close in over
// Berlin and over the player's own forces; counts the world texture pages and the Tripo unit sheets fetched (and any that failed), and every
// page error. Run against `wrangler dev` (local, the same asset server Cloudflare runs) or the deployed address.
// node .test/cf-check.js <baseUrl> <outDir>
const pickNation = require('./pick-nation.js');
const { chromium, devices } = require('playwright'), fs = require('fs');
const BASE = process.argv[2] || 'http://127.0.0.1:8788/', OUT = process.argv[3] || __dirname + '/cf-check'; fs.mkdirSync(OUT, { recursive: true });
const DEVS = { desktop: { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 }, phone: { ...devices['iPhone 13'] } };
(async () => {
  const b = await chromium.launch(), report = {};
  for (const [tag, dev] of Object.entries(DEVS).filter(([t]) => !process.env.CF_ONLY || process.env.CF_ONLY === t)){
    const ctx = await b.newContext(dev), p = await ctx.newPage(), R = report[tag] = {errors:[], failed:[], maptex:{ok:0, bytes:0}, tri:{ok:0, bytes:0}, all:{n:0, bytes:0}};
    p.on('pageerror', e => R.errors.push('pageerror: ' + e.message));
    p.on('console', m => { if (m.type() === 'error') R.errors.push('console: ' + m.text().slice(0, 200)); });
    p.on('response', async r => { const u = r.url(), st = r.status(); if (st >= 400) R.failed.push(st + ' ' + u.replace(BASE, ''));
      let n = 0; try { n = Number(r.headers()['content-length'] || 0) || ((await r.request().sizes().catch(() => null)) || {}).responseBodySize || 0; } catch (e) {}   // (Cloudflare sends compressed files without a length)
      R.all.n++; R.all.bytes += n;
      if (/assets\/maptex\//.test(u) && st < 400){ R.maptex.ok++; R.maptex.bytes += n; }
      if (/assets\/units-tri\//.test(u) && st < 400){ R.tri.ok++; R.tri.bytes += n; } });
    p.on('requestfailed', r => R.failed.push('failed ' + r.url().replace(BASE, '') + ' ' + (r.failure() || {}).errorText));
    // three.js (the globe) comes from cdnjs on the real host; this container cannot reach it, so a local run serves the repo's copy of the same file
    if (process.env.CF_LOCAL_THREE) await p.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({ path: __dirname + '/../tools/vendor/three.min.js', contentType: 'application/javascript' }));
    const cdp = await ctx.newCDPSession(p); if (tag === 'phone') await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const t0 = Date.now(); await p.goto(BASE, { waitUntil: 'load', timeout: 120000 }); R.loadMs = Date.now() - t0;
    await pickNation.toPicker(p); R.lobbyMs = Date.now() - t0;
    await pickNation(p, 'Germany'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
    await p.waitForFunction(() => typeof S !== 'undefined' && S && S.started, null, { timeout: 120000 }); R.gameMs = Date.now() - t0;
    await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); const m = document.getElementById('modal'); if (m && !m.hidden){ const x = m.querySelector('[data-act="resume"], [data-act="close"]'); if (x) x.click(); } });
    await p.waitForTimeout(8000); await p.screenshot({ path: `${OUT}/${tag}-1-open.jpg`, quality: 80 });
    R.tripoOn = await p.evaluate(() => typeof TRIPO !== 'undefined' ? !!TRIPO : null);
    // zoom in with the map's own + button (the camera is inside the page's closure, out of reach over http), after a tap on the player's first
    // force in the Command panel's list (the camera goes to it); each step: wait for the ground pages and the unit sheets, then a shot
    const W = dev.viewport.width, H = dev.viewport.height;
    const row = p.locator('text=1st Infantry Division').first(); if (await row.isVisible().catch(() => false)){ await row.click().catch(() => {}); await p.waitForTimeout(2500); }
    else { const B = await p.evaluate(() => { const e = [...document.querySelectorAll('*')].find(n => n.children.length === 0 && n.textContent.trim() === 'Berlin'); if (!e) return null; const r = e.getBoundingClientRect(), x = r.x + r.width/2, y = r.y + r.height/2; return x > 10 && y > 60 && x < innerWidth - 10 && y < innerHeight - 80 ? [x, y] : null; }) || [W/2, H/2];
      if (B){ await cdp.send('Input.synthesizePinchGesture', { x: B[0], y: B[1], scaleFactor: 2.2, relativeSpeed: 600, gestureSourceType: 'touch' }); await p.waitForTimeout(1500); } }   // (a phone: pinch out on Berlin's name)
    for (const [i, presses] of [[2, 2], [3, 2], [4, 2], [5, 2]]){
      const m0 = R.maptex.ok, t0 = R.tri.ok; for (let k = 0; k < presses; k++){ if (await p.locator('#zin').isVisible().catch(() => false)) await p.click('#zin');   // (the + button; a phone has none: a two-finger pinch out)
        else await cdp.send('Input.synthesizePinchGesture', { x: W/2, y: H/2, scaleFactor: 1.8, relativeSpeed: 600, gestureSourceType: 'touch' }); await p.waitForTimeout(700); }
      await p.waitForTimeout(9000); await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove()));
      await p.screenshot({ path: `${OUT}/${tag}-${i}-zoom.jpg`, quality: 80 }); (R.zooms || (R.zooms = [])).push({step:i, newPages:R.maptex.ok - m0, newTri:R.tri.ok - t0}); }
    R.mb = +(R.all.bytes/1048576).toFixed(1); R.maptex.mb = +(R.maptex.bytes/1048576).toFixed(2); R.tri.mb = +(R.tri.bytes/1048576).toFixed(2); delete R.all.bytes; delete R.maptex.bytes; delete R.tri.bytes;
    await ctx.close(); }
  fs.writeFileSync(OUT + '/report.json', JSON.stringify(report, null, 1)); console.log(JSON.stringify(report, null, 1)); await b.close();
})().catch(e => { console.error('CF CHECK FAILED', e); process.exit(1); });
