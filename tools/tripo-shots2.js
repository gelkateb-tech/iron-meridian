#!/usr/bin/env node
// Tripo test, round 2 (Step 1c, 2026-12-09): the game with ?tripo=1 at Ankara, the Tripo units next to today's units, desktop (1440 x 900)
// and phone (390 x 844, device scale 3), desktop at device scale 2. bash tools/mkpage.sh first. Pictures to tripo-out/show/shots2/, clips (mp4) to tripo-out/show/clips2/.
//   node tools/tripo-shots2.js [ground|air|sea ...]
// Scenes (Turkey; every force of the player removed first; fog off; the clock at local noon):
//   ground: Eskisehir today's tank, Ankara the Tripo tank in Turkey's own doctrine camouflage (NATO), Bolu today's rifle squad, Karabuk the
//           Tripo squad (NATO base colour); the other 4 doctrines' tanks at Kastamonu (Europe), Kirikkale (China), Aksaray (East), Konya (Export)
//   air:    two Strike Fighter wings from Ankara's airbase on Patrol: the Tripo fighter over Bolu, today's over Kirikkale; shot at the far
//           zoom (the owner's photo: hexPx 34 phone, 44 desktop), the play zoom and close in
//   sea:    the Tripo Frigate in the sea zone off Karabuk (Mediterranean Sea VI, the Black Sea coast), today's Frigate in the Black Sea zone off Samsun; each shot on its own
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'tripo-out/show'), SH = path.join(OUT, process.env.SHOTS_DIR || 'shots2'), CL = path.join(OUT, process.env.CLIPS_DIR || 'clips2'), TMP = path.join(ROOT, '.test/tripo-video2');
const pickNation = require(path.join(ROOT, '.test/pick-nation.js'));
for (const d of [SH, CL, TMP]) fs.mkdirSync(d, { recursive: true });
// (the Tripo sheets are in assets/units-tri, which tools/mkpage.sh copies to .test/ with the rest of assets/)
const ONLY = process.argv.slice(2), want = k => !ONLY.length || ONLY.includes(k);
const SEA = 3303;
const GROUND = [
  { at: 1160, u: { tank: 1 }, tri: false, label: "Today's tank" },
  { at: 1110, u: { tank: 1 }, tri: true, doc: 'nato', label: 'Tripo tank (NATO)' },
  { at: 1109, u: { inf: 1 }, tri: false, label: "Today's squad" },
  { at: 1078, u: { inf: 1 }, tri: true, doc: 'nato', label: 'Tripo squad (NATO)' },
  { at: 1048, u: { tank: 1 }, tri: true, doc: 'europe', label: 'Europe' },
  { at: 1161, u: { tank: 1 }, tri: true, doc: 'china', label: 'China' },
  { at: 1215, u: { tank: 1 }, tri: true, doc: 'east', label: 'East' },
  { at: 1213, u: { tank: 1 }, tri: true, doc: 'export', label: 'Export' }];
// (round 7, ROSTER=<type>, e.g. art: the ground scene with that type instead, today's at Eskisehir and each doctrine's Tripo model where the tanks
// were: NATO Ankara, Europe Kastamonu, China Kirikkale, East Aksaray, Export Konya)
const RT = process.env.ROSTER, RNAME = { ifv: 'IFV', art: 'artillery', mlrs: 'rocket launcher', sam: 'SAM' }[RT] || RT;
// (ROSTER=merc: the three contract vehicles, the same for every nation: each Tripo one next to today's)
if (RT === 'merc') GROUND.splice(0, GROUND.length, { at: 1110, u: { mgrd: 1 }, tri: true, label: 'Contract Guards' }, { at: 1160, u: { mgrd: 1 }, tri: false, label: "Today's Guards" },
  { at: 1161, u: { mmad: 1 }, tri: true, label: 'Contract Air Defence' }, { at: 1215, u: { mmad: 1 }, tri: false, label: "Today's Air Defence" },
  { at: 1048, u: { mdrn: 1 }, tri: true, label: 'Contract Drone Team' }, { at: 1213, u: { mdrn: 1 }, tri: false, label: "Today's Drone Team" });
// (ROSTER=mrif, part B2: the first pose-B soldier, the Contract Riflemen (the same for every nation), next to today's, walking and firing)
else if (RT === 'mrif') GROUND.splice(0, GROUND.length, { at: 1110, u: { mrif: 1 }, tri: true, label: 'Contract Riflemen' }, { at: 1160, u: { mrif: 1 }, tri: false, label: "Today's Contract Riflemen" },
  { at: 1161, u: { mrif: 1 }, tri: true, label: 'Contract Riflemen' });
else if (RT) GROUND.splice(0, GROUND.length, { at: 1160, u: { [RT]: 1 }, tri: false, label: `Today's ${RNAME}` },
  ...[[1110, 'nato', 'NATO'], [1048, 'europe', 'Europe'], [1161, 'china', 'China'], [1215, 'east', 'East'], [1213, 'export', 'Export']].map(([at, doc, l]) => ({ at, u: { [RT]: 1 }, tri: true, doc, label: `${l} ${RNAME}` })));
// (AIR3=1: the owner's three-way of 2026-12-10: the Gemini picture, normal-sharp and HD)
const AIR3 = !!process.env.AIR3; let JETS = AIR3 ? [[1213, 'gem'], [1109, 'tripo'], [1161, 'hd']] : [[1109, 'tripo'], [1161, 'today']];
// (round 7, AIRR=<type> (jet, asf, heli): five wings of that type, one per doctrine, each drawn with its doctrine's own Tripo sheet; files air-<type>-...)
const AIRT = process.env.AIRR || 'jet', AP = process.env.AIRR ? 'air-' + AIRT : 'air';
if (process.env.AIRR) JETS = [[1109, 'nato'], [1161, 'china'], [1213, 'export'], [1215, 'east'], [1048, 'europe'], ...(process.env.AIRTODAY ? [[1131, 'today']] : [])];   // (AIRTODAY=1, part C: a sixth wing in today's look, for old next to new)
if (process.env.PERFORCE && !process.env.AIRR) JETS = [];   // (the per-force ground shots: no patrol wings, one passed over the China force and hid it)
const SHIPS = [{ at: SEA, u: { frig: 1 }, tri: true, label: 'Tripo frigate' }, { at: 3450, u: { frig: 1 }, tri: false, label: "Today's frigate" }];   // (two zones: two frigates in one zone show as one counter)
// (round 7, SEAR=<type> (frig, sub): that type for each doctrine in its own sea zone near Turkey, today's in a sixth; each shot in turn; files sea-<type>-...)
const ST = process.env.SEAR, SNAME = { frig: 'frigate', sub: 'submarine', crui: 'cruiser', carr: 'carrier' }[ST] || ST;
if (ST) SHIPS.splice(0, SHIPS.length, ...[[3303, 'nato', 'NATO'], [3325, 'east', 'East'], [3450, 'china', 'China'], [3158, 'europe', 'Europe'], [3294, 'export', 'Export']].map(([at, doc, l]) => ({ at, u: { [ST]: 1 }, tri: true, doc, label: `${l} ${SNAME}` })),
  { at: 3382, u: { [ST]: 1 }, tri: false, label: `Today's ${SNAME}` });
const DEV = { desk: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, isMobile: false, hasTouch: false },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: +(process.env.PHONE_DPR || 3), isMobile: true, hasTouch: true } };   // (3: a modern phone's pixel density; round 2's first shots used 2)
const errors = [];
async function open(b, dk, video) {
  const ctx = await b.newContext({ ...DEV[dk], ...(video ? { recordVideo: { dir: TMP, size: DEV[dk].viewport } } : {}) }), t0 = Date.now(), p = await ctx.newPage();
  p.on('pageerror', e => errors.push(dk + ': ' + e.message));
  await p.goto('file://' + path.join(ROOT, '.test/page.html') + '?tripo=1'); await p.waitForTimeout(800);
  await pickNation(p, 'Turkey'); await p.click('[data-act="begin"]'); await p.waitForTimeout(800);
  if (await p.locator('[data-act="start"]').count()) await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 90000 }); await p.waitForTimeout(1200);
  await p.click('[data-act="tip-skip"]', { timeout: 1500 }).catch(() => {});
  await p.waitForFunction(() => window.TRIPO_META && ['tri-tank-nato', 'tri-jet', 'tri-frig'].every(t => window.U3D.mapMeta(t) && (t === 'tri-frig' ? window.U3D.map(t, 1) : window.U3D.map(t)))   /* (part C: a ship's top rung is full size only) */, null, { timeout: 90000 });
  const ids = await p.evaluate(([F, SHIPS, SEA, JETS, AIR3, AIRT]) => { document.querySelectorAll('.toast').forEach(t => t.remove()); const im = window.__im, S = im.S, G = im.G; S.speed = 0; im.SET.tipsOff = true; im.SET.saver = false; DEV.reveal = true; S.sunOff = 0;
    S.hour = 227*24 + Math.round(((12 - 32.86/15) + 48) % 24);   // (local noon at Ankara)
    for (let i = S.armies.length - 1; i >= 0; i--) if (S.armies[i].owner === 0) S.armies.splice(i, 1);
    window.TRIPO_IDS = new Set(); window.TRIPO_DOC = {}; window.TRIPO_FORCE = {}; window.TRIPO_ANG = {}; const out = { ground: [], ships: [], jets: [] };
    if (!AIR3) for (const f of F) { const a = im.addArmy(0, f.at, f.u); out.ground.push(a.id); if (f.tri) TRIPO_IDS.add(a.id); if (f.doc) TRIPO_DOC[a.id] = f.doc; }
    if (!AIR3) for (const f of SHIPS) { const a = im.addArmy(0, f.at, f.u); out.ships.push(a.id); if (f.tri) TRIPO_IDS.add(a.id); if (f.doc) TRIPO_DOC[a.id] = f.doc; }
    // two Strike Fighter wings from Ankara's airbase on Patrol (as .test/patrol-loop-shots.js sets one up): the Tripo one over Bolu, today's over Kirikkale
    // the wings (JETS): [patrol target, kind]; kind 'tripo' (the normal-sharp Tripo fighter), 'hd' (the HD one), 'gem' (the Europe fighter's Gemini
    // picture, as the game draws a picture), 'today' (today's fighter of the player's own doctrine)
    for (const [tgt, kind] of JETS) { const a = im.addArmy(0, 1110, { [AIRT]: 2 }); a.air = { base: 1110, cd: 0 }; a.m = 80; a.fly = { tgt, kind: 'patrol', ph: 'out', t: 0, hrs: 0 }; out.jets.push(a.id);
      if (kind !== 'today') TRIPO_IDS.add(a.id); if (kind === 'hd') (window.TRIPO_JET = window.TRIPO_JET || {})[a.id] = 'tri-jet-hd'; if (kind === 'gem') (window.TRIPO_GEM = window.TRIPO_GEM || {})[a.id] = 'europe'; if (['nato', 'east', 'china', 'europe', 'export'].includes(kind)) TRIPO_DOC[a.id] = kind; }
    const W = out.jets.map(id => S.armies.find(a => a.id === id));
    for (let i = 0; i < 16 && W.some(a => a.fly && a.fly.ph === 'out'); i++) im.tick();
    for (const a of W) { if (a.fly) a.fly.hrs = 12; im.VW.delete(a.id); }
    im.air.visibleSet(); im.redraw(); return out; }, [GROUND, SHIPS, SEA, JETS, !!process.env.AIR3, AIRT]);
  return { ctx, p, t0, ids };
}
const keep = (p, ids) => p.evaluate(ids => { const S = window.__im.S; S.hour = 227*24 + Math.round(((12 - 32.86/15) + 48) % 24); for (const id of ids) { const a = S.armies.find(q => q.id === id); if (a && a.fly) a.fly.hrs = 12; } }, ids.jets);   // (the patrol kept going, the clock held at noon: the game runs for the planes to fly)
const settle = async p => { for (let i = 0, ok = 0; i < 200 && ok < 3; i++) { await p.waitForTimeout(150); ok = await p.evaluate(() => { window.__im.redraw(); return !window.__im.mapBusy(); }) ? ok + 1 : 0; } };
// the camera: world point (x, y) at view scale s, at the share cx of the map's width and cy of its height
const cam = (p, x, y, s, cx = 0.5, cy = 0.5) => p.evaluate(([x, y, s, cx, cy]) => { const im = window.__im, v = im.view, r = document.getElementById('map').getBoundingClientRect(); v.s = s; v.x = r.width * cx - x * s; v.y = r.height * cy - y * s; im.redraw(); }, [x, y, s, cx, cy]);
const labels = (p, list, ids, s) => p.evaluate(([F, ids, s]) => { const im = window.__im, r = document.getElementById('map').getBoundingClientRect(); document.querySelectorAll('.trilab').forEach(e => e.remove()); window.__labs = []; if (s < 4) return;
  // (under the force's drawn picture, from the page's test hook __im.TM.dbg (one entry per figure drawn, with its box); else under its rules position)
  im.redraw(); const drawn = (im.TM && im.TM.dbg ? im.TM.dbg : []).slice();
  F.forEach((f, i) => { const a = im.S.armies.find(a => a.id === ids[i]); if (!a) return; const e = drawn.find(q => q.ids.includes(ids[i])), wp = im.armyPos(a);
    let [x, y] = im.toScreen(wp[0] ?? wp.x, wp[1] ?? wp.y), dy = Math.max(14, 26 * s / 20); if (e) { x = (e.box[0] + e.box[2]) / 2; y = e.box[3]; dy = 4; }
    const d = document.createElement('div'); d.className = 'trilab'; d.textContent = f.label;
    d.style.cssText = `position:fixed;left:${r.left + x}px;top:${r.top + y + dy}px;transform:translateX(-50%);z-index:99999;pointer-events:none;font:600 ${s >= 12 ? 13 : 11}px system-ui,sans-serif;color:#fff;background:${f.tri ? 'rgba(170,60,20,.85)' : 'rgba(20,40,70,.85)'};padding:2px 6px;border-radius:3px;white-space:nowrap`;
    document.body.appendChild(d); (window.__labs = window.__labs || []).push({ l: f.label, x: r.left + x, y: r.top + y }); }); }, [list, ids, s]);
const nolab = p => p.evaluate(() => document.querySelectorAll('.trilab').forEach(e => e.remove()));
const mode = (p, ids, m) => p.evaluate(([ids, m]) => { ids.forEach(id => { const a = window.__im.S.armies.find(q => q.id === id); TRIPO_FORCE[id] = m ? (m === 'move' ? (a.u.inf ? 'walk' : 'drive') : 'fire') : undefined; }); window.__im.redraw(); }, [ids, m]);
const pos = (p, id) => p.evaluate(id => { const im = window.__im, a = im.S.armies.find(q => q.id === id), v = im.VW.get(id); if (v) return [v.x, v.y]; const w = im.armyPos(a); return [w[0] ?? w.x, w[1] ?? w.y]; }, id);
const P = (p, id) => p.evaluate(id => { const q = window.__im.G.P[id]; return [q.x, q.y]; }, id);
const shot = async (p, n, list) => { await p.screenshot({ path: path.join(SH, n), type: 'jpeg', quality: 88 }); list.push(n); console.log(n); };

(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), list = [], log = {};
  for (const dk of (process.env.DEVICE ? [process.env.DEVICE] : ['desk', 'phone'])) {
    const { ctx, p, ids } = await open(b, dk, false), cxG = dk === 'phone' ? 0.5 : 0.45, far = (dk === 'phone' ? 34 : 44) / 12;
    if (want('ground') && !process.env.SPEED_ONLY) { const [ax, ay] = await P(p, 1110);
      for (const [zn, s] of [['play', 5], ['near', 12], ['close', 20]]) for (const m of zn === 'play' ? [null] : [null, 'move', 'fire']) {
        await cam(p, ax - 4, ay - (s >= 20 ? 10 : 3), s, cxG); await settle(p); await mode(p, ids.ground, m); await labels(p, GROUND, ids.ground, s); await p.waitForTimeout(300);
        const sn = `${RT || 'ground'}-${dk}-${zn}${m ? '-' + m : ''}.jpg`; await shot(p, sn, list);
        { const L = await p.evaluate(() => { const v = window.__labs || []; window.__labs = []; return v; }), fj = path.join(SH, 'labels.json'), J = fs.existsSync(fj) ? JSON.parse(fs.readFileSync(fj, 'utf8')) : {}; J[sn] = L; fs.writeFileSync(fj, JSON.stringify(J)); } }   // (where each force's label was drawn, css px: for cropping round it)
      await mode(p, ids.ground, null); await nolab(p); }
    // (PERFORCE=1, part C: each force in turn, centred, at hexPx 192, standing, moving and firing: <type>-<device>-f<i>[-move|-fire].jpg, i as in GROUND)
    if (want('ground') && process.env.PERFORCE && !process.env.SPEED_ONLY) { for (let i = 0; i < GROUND.length; i++) { const [fx, fy] = await P(p, GROUND[i].at);   // (the force's province: it stands at its centre)
        // (then onto the force as drawn: in a city the forces stand round its centre; the page's test hook __im.TM.dbg has each figure's box)
        await cam(p, fx, fy, 16, cxG, 0.55); await settle(p);
        const [gx, gy] = await p.evaluate(([id, fx, fy, cx]) => { const im = window.__im, v = im.view, r = document.getElementById('map').getBoundingClientRect(); im.redraw(); const e = (im.TM && im.TM.dbg ? im.TM.dbg : []).find(q => q.ids.includes(id));
          return e ? [fx + ((e.box[0] + e.box[2])/2 - r.width*cx)/v.s, fy + ((e.box[1] + e.box[3])/2 - r.height*0.55)/v.s] : [fx, fy]; }, [ids.ground[i], fx, fy, cxG]);
        for (const m of [null, 'move', 'fire']) { await cam(p, gx, gy, 16, cxG, 0.55); await settle(p); await mode(p, ids.ground, m); await labels(p, GROUND, ids.ground, 16); await p.waitForTimeout(300);
          await shot(p, `${RT || 'ground'}-${dk}-f${i}${m ? '-' + m : ''}.jpg`, list); } }
      await mode(p, ids.ground, null); await nolab(p); }
    // THE TRANSPORT (owner 2026-12-09: "the 3 soldiers ride in it while moving, get out when stopped or fighting, and the vehicle stays parked behind
    // them"): the Tripo squad at Karabuk, close in: riding (inside), getting out, out and standing, firing
    if (want('mount')) { const sq = ids.ground[3], [qx, qy] = await pos(p, sq);
      for (const [n, fo, wait] of [['riding', 'drive', 2400], ['getting-out', null, 800], ['out', null, 2200], ['firing', 'fire', 800]]) {
        await cam(p, qx, qy, 20); await settle(p); await p.evaluate(([id, fo]) => { if (fo) TRIPO_FORCE[id] = fo; else delete TRIPO_FORCE[id]; window.__im.redraw(); }, [sq, fo]);
        if (n === 'getting-out') await p.evaluate(id => { TRIPO_FORCE[id] = 'drive'; window.__im.redraw(); }, sq), await p.waitForTimeout(400), await p.evaluate(id => { delete TRIPO_FORCE[id]; }, sq);
        const t0 = Date.now(); while (Date.now() - t0 < wait) { await p.evaluate(() => window.__im.redraw()); await p.waitForTimeout(50); }
        await shot(p, `mount-${dk}-${n}.jpg`, list); }
      await p.evaluate(id => { delete TRIPO_FORCE[id]; }, sq); }
    if (want('sea')) for (const [i, w] of (ST ? SHIPS.map((f, i) => [i, f.doc || 'today']) : [[0, 'tripo'], [1, 'today']])) { const [sx, sy] = await pos(p, ids.ships[i]);
      for (const [zn, s] of [['play', 5], ['near', 12], ['close', 20]]) for (const m of zn === 'play' || w === 'today' ? [null] : [null, 'fire']) {
        await cam(p, sx, sy, s); await settle(p); await mode(p, ids.ships, m); await labels(p, SHIPS, ids.ships, s); await p.waitForTimeout(300);
        await shot(p, `sea${ST ? '-' + ST : ''}-${dk}-${w}-${zn}${m ? '-' + m : ''}.jpg`, list); }
      await mode(p, ids.ships, null); await nolab(p); }
    if (want('air')) { await p.evaluate(() => { window.__im.S.speed = 1; });
      const PT = await Promise.all(JETS.map(j => P(p, j[0]))), mx = PT.reduce((a, q) => a + q[0], 0) / PT.length, my = PT.reduce((a, q) => a + q[1], 0) / PT.length;
      for (const [zn, s] of [['far', far], ['play', 5]]) { await keep(p, ids); await cam(p, mx, my, s); await settle(p); await p.waitForTimeout(2500); await cam(p, mx, my, s);
        await shot(p, `${AP}-${dk}-${zn}.jpg`, list);
        // the same moment, cropped round each wing at 3x (the owner's complaint is about this size)
        for (const [i, w] of JETS.map((j, i) => [i, j[1]])) { const [x, y0] = await p.evaluate(id => { const b = window.__wingBadge && window.__wingBadge[id], r = document.getElementById('map').getBoundingClientRect(); return b ? [r.left + b.px, r.top + b.py] : [0, 0]; }, ids.jets[i]), y = y0 - (AIR3 ? 0 : 14);   // (the hook is in map coordinates: the page's are offset by the map's place)   // (the plane as drawn, from the page's test hook; a little up, so its badge is in the crop)
          const vp = DEV[dk].viewport, cw = AIR3 ? 170 : 140, ch = AIR3 ? 170 : 140, cx = Math.max(0, Math.min(vp.width - cw, x - cw / 2)), cy = Math.max(0, Math.min(vp.height - ch, y - ch * 0.6));
          await p.screenshot({ path: path.join(SH, `${AP}-${dk}-${zn}-${w}-crop.png`), clip: { x: cx, y: cy, width: cw, height: ch } }); list.push(`${AP}-${dk}-${zn}-${w}-crop.png`); } }
      // close in: the camera on each wing in turn
      for (const [i, w] of JETS.map((j, i) => [i, j[1]])) for (const [zn, s] of [['near', 12], ['close', 20]]) { await keep(p, ids); const [x, y] = await pos(p, ids.jets[i]); await cam(p, x, y, s); await settle(p);
        const [x2, y2] = await pos(p, ids.jets[i]); await cam(p, x2, y2, s); await p.waitForTimeout(200); await shot(p, `${AP}-${dk}-${zn}-${w}.jpg`, list); }
      // where the badge stands from the plane (the test hook window.__wingBadge): the gap between the plane's drawn top and the badge's bottom
      log[dk] = await p.evaluate(ids => ids.map(id => window.__wingBadge && window.__wingBadge[id]), ids.jets);
      await p.evaluate(() => { window.__im.S.speed = 0; }); }
    // speed: the time to draw a frame at the close zoom on the ground scene, Tripo sheets on and off
    if (want('ground')) { const [ax, ay] = await P(p, 1110); await cam(p, ax - 4, ay - 10, 20, cxG); await settle(p); await mode(p, ids.ground, 'move');
      const perf = await p.evaluate(async () => { const run = async () => { let n = 0; const t0 = performance.now(); await new Promise(res => { const f = () => { window.__im.redraw(); n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); }); return +((performance.now() - t0) / n).toFixed(1); };
        // (five turns, Tripo on then off each turn, and the middle value of each: one 3-second run swings with whatever else the machine is doing)
        const ON = [], OFF = [], med = a => a.slice().sort((x, y) => x - y)[a.length >> 1], keep = window.TRIPO_IDS;
        for (let k = 0; k < 5; k++) { ON.push(await run()); window.TRIPO_IDS = new Set(); OFF.push(await run()); window.TRIPO_IDS = keep; }
        return { ms_per_frame_tripo: med(ON), ms_per_frame_today: med(OFF), runs_tripo: ON, runs_today: OFF, note: 'headless, software graphics, this machine; a phone is slower; middle of 5 runs' }; });
      fs.writeFileSync(path.join(SH, `speed-${RT ? RT + '-' : ''}${dk}.json`), JSON.stringify(perf)); console.log(dk, perf); }
    await ctx.close();
    // the clips: ground (move with the tank turning once round, then fire), air (the far zoom, then following the Tripo fighter close in), sea (turn, then fire)
    for (const sc of ['ground', 'air', 'sea', 'mount']) { if (!want(sc)) continue;
      const v = await open(b, dk, true), q = v.p;
      if (sc === 'ground') { const [ax, ay] = await P(q, 1110); await cam(q, ax - 4, ay - 10, 20, cxG); await settle(q); }
      if (sc === 'sea') { const [sx, sy] = await pos(q, v.ids.ships[0]); await cam(q, sx, sy, 20); await settle(q); }
      if (sc === 'mount') { const [qx, qy] = await pos(q, v.ids.ground[3]); await cam(q, qx, qy, 20); await settle(q); }
      if (sc === 'air') { await q.evaluate(() => { window.__im.S.speed = 1; }); const [bx, by] = await P(q, 1109), [kx, ky] = await P(q, 1161); await cam(q, (bx + kx) / 2, (by + ky) / 2, far); await settle(q); }
      const ss = (Date.now() - v.t0) / 1000;
      if (sc === 'mount') { const id = v.ids.ground[3], step = async (fo, ms) => { await q.evaluate(([id, fo]) => { if (fo) TRIPO_FORCE[id] = fo; else delete TRIPO_FORCE[id]; }, [id, fo]); await q.waitForTimeout(ms); };
        await step('drive', 3000); await step(null, 4000); await step('fire', 3000); await step('drive', 4000); }   // (riding, getting out and standing, firing, getting back in)
      else if (sc === 'air') { await keep(q, v.ids); await q.waitForTimeout(5000); for (let i = 0; i < 50; i++) { if (i % 10 === 0) await keep(q, v.ids); const [x, y] = await pos(q, v.ids.jets[0]); await cam(q, x, y, i < 25 ? 12 : 20); await q.waitForTimeout(100); } }
      else { const L = sc === 'ground' ? v.ids.ground : v.ids.ships, id = L[1 - (sc === 'sea' ? 1 : 0)] ?? L[0], turn = sc === 'sea' ? v.ids.ships[0] : v.ids.ground[1];
        await mode(q, L, 'move'); for (let i = 0; i <= 40; i++) { await q.evaluate(([id, a]) => { TRIPO_ANG[id] = a; window.__im.redraw(); }, [turn, i / 40 * Math.PI * 2]); await q.waitForTimeout(100); }
        await q.evaluate(id => { delete TRIPO_ANG[id]; }, turn); await mode(q, L, 'fire'); await q.waitForTimeout(3500); }
      const vp = await q.video().path(); await v.ctx.close();
      const mp4 = path.join(CL, `${sc === 'ground' && RT ? RT : sc === 'air' ? AP : sc === 'sea' && ST ? 'sea-' + ST : sc}-${dk}.mp4`);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', ss.toFixed(2), '-i', vp, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-movflags', '+faststart', mp4]);
      console.log(mp4, fs.statSync(mp4).size); }
  }
  await b.close();
  fs.writeFileSync(path.join(SH, 'list.json'), JSON.stringify(list)); fs.writeFileSync(path.join(SH, 'wing-badges.json'), JSON.stringify(log));
  if (errors.length) { console.log('page errors:', errors.slice(0, 8)); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
