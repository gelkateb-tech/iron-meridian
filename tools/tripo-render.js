#!/usr/bin/env node
// Tripo test: renders the Tripo models frame by frame with the game's map camera and light (tools/tripo-render.html, three.js r128 like the game).
//   THREE_DIR=<folder of npm three@0.128.0> node tools/tripo-render.js <workdir> [job ...]
// Each job writes <workdir>/<job>/f000.png ... and meta.json {Z, ox, oy, ppm, dirs, frames, groups}; tools/tripo-pack.py builds the strips,
// sheets and the in-game atlases from them. Frames are rendered once at the master size (ppm px per metre) and scaled down later.
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const serve = require('./tripo-serve.js');
const WORK = process.argv[2], ONLY = process.argv.slice(3);
const COL = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tripo-out/show/doctrine-colors.json'), 'utf8'));
const DOCS = ['china', 'east', 'europe', 'export', 'nato'];
// the doctrine colours as sampled are close to each other (the source pictures are muted); pushed apart from their average by 1.8x so
// the five read as different at map size (the sampled values are kept in doctrine-colors.json)
const AVG = [0, 1, 2].map(k => DOCS.map(d => COL[d].tones[k]).map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))).reduce((a, c) => a.map((v, i) => v + c[i] / 5), [0, 0, 0]));
const boost = (d, k) => { const c = [1, 3, 5].map(i => parseInt(COL[d].tones[k].slice(i, i + 2), 16)); return '#' + c.map((v, i) => Math.max(0, Math.min(255, Math.round(AVG[k][i] + 1.8 * (v - AVG[k][i])))).toString(16).padStart(2, '0')).join(''); };
const TONES = Object.fromEntries(DOCS.map(d => [d, [0, 1, 2].map(k => boost(d, k))]));
const SQUAD = [{ x: 0.05, z: 0.55, phase: 0, turn: 0.06, k: 1 }, { x: -0.8, z: -0.3, phase: 0.37, turn: -0.1, k: 0.97 }, { x: 0.75, z: -0.5, phase: 0.71, turn: 0.04, k: 1.03 }];
const SOL = { size: 1.8, axis: 'y', yaw: Math.PI, look: 0.85, ppm: 64, half: 2.6 };
const TANK = { size: 9.8, axis: 'xz', yaw: Math.PI, look: 0.9, ppm: 30, half: 7.6, flashSize: 2.6, tint: 0.62 };   // (tint: the model's grey darkened to the source picture's mid grey under the map's bright sun)
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// the soldiers' atlas: 8 directions x (8 walking + 6 firing); the tank's: 16 directions x (2 driving + 4 firing)
const solFrames = range(8, d => [...range(8, f => ({ d, dirs: 8, t: f / 8, anim: 'walk' })), ...range(6, f => ({ d, dirs: 8, t: f / 6, anim: 'fire' }))]).flat();
const tankDrive = f => ({ bob: [0, 0.035, 0, -0.025][f % 4], pitch: [0, 0.006, 0, -0.005][f % 4] });
const tankFire = f => ({ recoil: [0, 0.32, 0.22, 0.12, 0.05, 0][f], flash: [0, 1, 0.55, 0.15, 0, 0][f], pitch: [0, -0.018, -0.012, -0.006, -0.002, 0][f] });
const tankFrames = range(16, d => [...range(2, f => ({ d, dirs: 16, ...tankDrive(f * 2) })), ...range(4, f => ({ d, dirs: 16, ...tankFire(f + 1) }))]).flat();
const JOBS = {};
for (const doc of DOCS) JOBS['sol-' + doc] = { kind: 'squad', ...SOL, tones: TONES[doc], srcTones: COL.europe.tones, members: SQUAD, split: true, frames: solFrames, groups: { walk: [0, 8], fire: [8, 6] }, dirs: 8 };
JOBS.tank = { kind: 'tank', glb: '/tripo-out/glb/tank-model.glb', ...TANK, frames: tankFrames, groups: { drive: [0, 2], fire: [2, 4] }, dirs: 16 };
// the strips for the owner, one heading (south-east, the angle of the card pictures) and all 16 headings for the turn
JOBS['tank-strips'] = { kind: 'tank', glb: '/tripo-out/glb/tank-model.glb', ...TANK, frames: [...range(8, f => ({ d: 14, dirs: 16, ...tankDrive(f) })), ...range(16, d => ({ d, dirs: 16 })), ...range(8, f => ({ d: 14, dirs: 16, ...tankFire(Math.min(5, f)) }))], groups: { drive: [0, 8], turn: [8, 16], fire: [24, 8] }, dirs: 1 };

(async () => {
  const s = await serve(process.env.THREE_DIR), b = await chromium.launch(), p = await b.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(s.url + '/tools/tripo-render.html'); await p.waitForFunction(() => window.ready, null, { timeout: 60000 });
  for (const [name, job] of Object.entries(JOBS)) {
    if (ONLY.length && !ONLY.includes(name)) continue;
    if (job.kind === 'tank' && !fs.existsSync(path.join(__dirname, '..', 'tripo-out/glb/tank-model.glb'))) { console.log('no tank model yet: skip', name); continue; }
    const dir = path.join(WORK, name); fs.mkdirSync(dir, { recursive: true }); const t0 = Date.now();
    if (job.kind === 'tank' && !job.muzzle) job.muzzle = (await p.evaluate(j => window.probe(j), job)).muzzle;
    let i = 0, meta = null;
    // the squad: walking frames from the walk clip, firing frames from the fire clip (each its own GLB, the same skeleton and mesh)
    const parts = job.split ? [['walk', '/tripo-out/glb/soldier-walk.glb'], ['fire', '/tripo-out/glb/soldier-fire.glb']] : [[null, null]];
    for (const [anim, glb] of parts) {
      const fr = job.frames.filter(f => !anim || f.anim === anim), idx = job.frames.map((f, k) => (!anim || f.anim === anim) ? k : -1).filter(k => k >= 0);
      const j2 = { ...job, frames: fr }; if (glb) { j2.glb = glb; j2.glbAnim = glb; }
      if (anim === 'fire') { j2.clipWin = [0.3, 0.95]; j2.squadFlash = 0.45; }   // (the clip stands up first: only its kneeling, aiming part loops)
      for (let c = 0; c < fr.length; c += 16) {   // (in batches: a page call returns at most 16 frames)
        const r = await p.evaluate(j => window.render(j), { ...j2, frames: fr.slice(c, c + 16) });
        r.frames.forEach((d, k) => fs.writeFileSync(path.join(dir, 'f' + String(idx[c + k]).padStart(3, '0') + '.png'), Buffer.from(d.split(',')[1], 'base64')));
        meta = { Z: r.Z, ox: r.ox, oy: r.oy, ppm: job.ppm, dirs: job.dirs, frames: job.frames.length / job.dirs, groups: job.groups, n: job.frames.length }; i += r.frames.length; } }
    if (job.tones) meta.tones = job.tones;
    fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta));
    console.log(name, i, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  }
  await b.close(); s.close();
})().catch(e => { console.error(e); process.exit(1); });
