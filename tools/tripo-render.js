#!/usr/bin/env node
// Tripo test: renders the Tripo models frame by frame with the game's map camera and light (tools/tripo-render.html, three.js r128 like the game).
//   THREE_DIR=<folder of npm three@0.128.0> node tools/tripo-render.js <workdir> [job ...]
// Each job writes <workdir>/<job>/f000.png ... and meta.json {Z, ox, oy, ppm, dirs, frames, groups}; tools/tripo-pack.py builds the strips,
// sheets and the in-game atlases from them. Frames are rendered once at the master size (ppm px per metre) and scaled down later.
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const serve = require('./tripo-serve.js');
const WORK = process.argv[2], ONLY = process.argv.slice(3);
const COL = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tripo-out/show/doctrine-colors.json'), 'utf8'));   // (the uniform tones sampled from our 5 soldier pictures: the source)
const PAINT = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tripo-out/show/doctrine-paint.json'), 'utf8'));
const DOCS = ['china', 'east', 'europe', 'export', 'nato'];
// one clear base colour per doctrine (owner 2026-12-09, answer 3): the uniform's own light/dark pattern kept, its three tones made from the base colour
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), toH = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const TONES = Object.fromEntries(DOCS.map(d => { const b = hx(PAINT[d].base); return [d, [toH(b.map(v => v * 0.55)), PAINT[d].base, toH(b.map(v => v * 1.32 + 12))]]; }));
const SQUAD = [{ x: 0.05, z: 0.55, phase: 0, turn: 0.06, k: 1 }, { x: -0.8, z: -0.3, phase: 0.37, turn: -0.1, k: 0.97 }, { x: 0.75, z: -0.5, phase: 0.71, turn: 0.04, k: 1.03 }];
const SOL = { size: 1.8, axis: 'y', yaw: 0, look: 0.85, ppm: 64, half: 2.6, ss: 3 };   /* (yaw 0: the round-5 soldier faces the other way from round 1's, which needed PI) */   // (round 5: the HD soldier C, the sharp method)
const SOLGLB = { walk: '/tripo-out/glb/soldier2-walk.glb', fire: '/tripo-out/glb/soldier2-fire.glb' };
const TANK = { size: 9.8, axis: 'xz', yaw: Math.PI, look: 0.9, ppm: 30, half: 7.6, flashSize: 2.6, tint: 0.62 };   // (tint: the model's grey darkened to the source picture's mid grey under the map's bright sun)
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// the soldiers' atlas: 8 directions x (8 walking + 6 firing); the tank's: 16 directions x (2 driving + 4 firing)
const solFrames = range(8, d => [...range(8, f => ({ d, dirs: 8, t: f / 8, anim: 'walk' })), ...range(6, f => ({ d, dirs: 8, t: f / 6, anim: 'fire' }))]).flat();
const tankDrive = f => ({ bob: [0, 0.035, 0, -0.025][f % 4], pitch: [0, 0.006, 0, -0.005][f % 4] });
const tankFire = f => ({ recoil: [0, 0.32, 0.22, 0.12, 0.05, 0][f], flash: [0, 1, 0.55, 0.15, 0, 0][f], pitch: [0, -0.018, -0.012, -0.006, -0.002, 0][f] });
const tankFrames = range(16, d => [...range(2, f => ({ d, dirs: 16, ...tankDrive(f * 2) })), ...range(4, f => ({ d, dirs: 16, ...tankFire(f + 1) }))]).flat();
const JOBS = {};
JOBS['sol-peek'] = { kind: 'squad', ...SOL, tones: TONES.nato, srcTones: COL.europe.tones, members: SQUAD, split: true, frames: [...range(4, f => ({ d: 1, dirs: 8, t: f / 4, anim: 'walk' })), ...range(3, f => ({ d: 1, dirs: 8, t: f / 3, anim: 'fire' }))], groups: { walk: [0, 4], fire: [4, 3] }, dirs: 1 };
for (const doc of DOCS) JOBS['sol-' + doc] = { kind: 'squad', ...SOL, tones: TONES[doc], srcTones: COL.europe.tones, members: SQUAD, split: true, frames: solFrames, groups: { walk: [0, 8], fire: [8, 6] }, dirs: 8 };
// the tank: one atlas per doctrine, each in its own camouflage (owner answer 5)
// (owner 2026-12-09 22:25: "Every doctrine keeps its own tank shape ... Never one tank repainted for all five": each its own model, its camouflage on top)
const TANKGLB = d => `/tripo-out/glb/tank-${d}-hd.glb`;   // (all five HD since 2026-12-10: the owner had the Europe tank remade so all five match)
const TANKYAW = { nato: 1.5 * Math.PI, east: 1.5 * Math.PI, china: 1.5 * Math.PI, europe: 1.5 * Math.PI };   // (Tripo laid these three models along another axis: turned a quarter so the gun leads)
for (const doc of DOCS) JOBS['tank-' + doc] = { kind: 'tank', glb: TANKGLB(doc), ...TANK, yaw: TANKYAW[doc] ?? TANK.yaw, ss: 3, tint: 0, camo: PAINT[doc].camo, frames: tankFrames, groups: { drive: [0, 2], fire: [2, 4] }, dirs: 16 };
// the strips for the owner, one heading (south-east, the angle of the card pictures) and all 16 headings for the turn
for (const doc of DOCS) JOBS['tank-strips-' + doc] = { kind: 'tank', glb: TANKGLB(doc), ...TANK, yaw: TANKYAW[doc] ?? TANK.yaw, ss: 3, tint: 0, camo: PAINT[doc].camo, frames: [...range(8, f => ({ d: 14, dirs: 16, ...tankDrive(f) })), ...range(16, d => ({ d, dirs: 16 })), ...range(8, f => ({ d: 14, dirs: 16, ...tankFire(Math.min(5, f)) }))], groups: { drive: [0, 8], turn: [8, 16], fire: [24, 8] }, dirs: 1 };
// THE FIGHTER (Europe, 2026-12-09) in flight: 32 headings (it turns all the time on patrol) x 3 attitudes (level, banking left, banking right);
// sized like the game's parked jet (16.5 m model length, TMG.jet), no shadow under it (the game draws it on the ground below, offset by height)
// (2026-12-10, owner: "Re-render the same fighter sharper for phone pixel density": rendered at 22 px a metre (a 3x phone's closest zoom), 3x
// supersampled with sharp texture filtering; tripo-pack.py makes a ladder of smaller sizes from it so the game never shrinks a sheet below 70%)
const JET = { kind: 'air', glb: '/tripo-out/glb/jet-hd.glb',   // (round 5: the HD fighter is our fighter; the normal one was jet-model.glb)
  size: 16.5, axis: 'xz', yaw: Math.PI, look: 1.2, ppm: 22, half: 10.5, ss: 3, tint: 0.5 };   // (tint 0.5: the approved picture's tone; the model came out about 40% paler under the map's sun)
JOBS.jet = { ...JET, frames: range(32, d => [0, -0.42, 0.42].map(bank => ({ d, dirs: 32, bank }))).flat(), groups: { level: [0, 1], left: [1, 1], right: [2, 1] }, dirs: 32 };
JOBS['jet-hd'] = { ...JOBS.jet, glb: '/tripo-out/glb/jet-hd.glb' };   // (the HD fighter, 2026-12-10: the same jobs, its own model)
// a studio view at the unit pictures' angle (about 30 degrees down, nose to the lower right), for the owner's side-by-side with the Gemini picture
for (const [n, g] of [['studio-jet', '/tripo-out/glb/jet-model.glb'], ['studio-jet-hd', '/tripo-out/glb/jet-hd.glb']])
  JOBS[n] = { ...JET, tint: +(process.env.TINT || JET.tint || 0), kind: 'tank', glb: g, el: 0.52, ppm: 40, half: 11, ss: 3, frames: [{ d: 3, dirs: 20 }], groups: { all: [0, 1] }, dirs: 1 };
JOBS['jet-strips'] = { ...JET, frames: [...range(32, d => ({ d, dirs: 32 })), ...range(12, f => ({ d: 28, dirs: 32, bank: 0.42 * Math.sin(f / 12 * Math.PI * 2) }))], groups: { turn: [0, 32], bank: [32, 12] }, dirs: 1 };
// THE FRIGATE (Europe): 16 headings x (2 under way: a slow pitch, 4 firing: the bow gun's flash and a little heel); sized like the game's frigate
// (7.4 m model length, TMG.frig, ppm as its sheet); the hull below the waterline cut away (sink: the share of its height under water)
const FRIG = { kind: 'ship', glb: '/tripo-out/glb/frig-hd.glb',   // (round 5: HD; tint matched again below)
  size: 7.4, axis: 'xz', yaw: 1.5 * Math.PI, look: 0.5, ppm: 54.4 * 1.5, half: 4.6,   // (ppm x1.5, part C (owner 2026-12-11 16:48: "Render the ships' in-game pictures at a higher resolution, so they stay sharp at the closest zoom"): every ship derives from it)
  sink: 0.14, flashSize: 1.1, tint: 2.4, ss: 3 };   // (ss 3: the sharp method, owner 2026-12-10 "Give it the same sharp re-render as the fighter")   // (tint: the model came out darker than its approved picture's medium blue-grey; lifted to match)
const frigSail = f => ({ pitch: [0, 0.012][f % 2] }), frigFire = f => ({ flash: [1, 0.55, 0.15, 0][f], pitch: [-0.01, -0.006, -0.002, 0][f] });
JOBS.frig = { ...FRIG, frames: range(16, d => [...range(2, f => ({ d, dirs: 16, ...frigSail(f) })), ...range(4, f => ({ d, dirs: 16, ...frigFire(f) }))]).flat(), groups: { drive: [0, 2], fire: [2, 4] }, dirs: 16 };
JOBS['frig-strips'] = { ...FRIG, frames: [...range(16, d => ({ d, dirs: 16 })), ...range(8, f => ({ d: 14, dirs: 16, ...frigFire(Math.min(3, f)) }))], groups: { turn: [0, 16], fire: [16, 8] }, dirs: 1 };
for (const doc of DOCS) JOBS['camo-peek-' + doc] = { kind: 'tank', glb: '/tripo-out/glb/tank-model.glb', ...TANK, tint: 0, camo: PAINT[doc].camo, frames: [{ d: 14, dirs: 16 }], groups: { all: [0, 1] }, dirs: 1 };
JOBS['frig-peek'] = { ...FRIG, tint: +(process.env.TINT || FRIG.tint), frames: [{ d: 0, dirs: 16 }, { d: 4, dirs: 16 }], groups: { all: [0, 1] }, dirs: 1 };
const APC = { kind: 'tank', glb: '/tripo-out/glb/apc-hd.glb', size: 6.2, axis: 'xz', yaw: Math.PI, look: 0.8, ppm: 45, half: 4.4, ss: 3, tint: +(process.env.APC_TINT || 0.5) };   /* (0.5: its picture's tone) */
JOBS['apc-europe'] = { ...APC, frames: range(16, d => range(2, f => ({ d, dirs: 16, ...tankDrive(f * 2) }))).flat(), groups: { drive: [0, 2] }, dirs: 16 };
JOBS['apc-peek'] = { ...APC, frames: [{ d: 14, dirs: 16 }], groups: { all: [0, 1] }, dirs: 1 };
for (const doc of DOCS) JOBS['tank-peek-' + doc] = { kind: 'tank', glb: TANKGLB(doc), ...TANK, yaw: TANKYAW[doc] ?? TANK.yaw, ss: 3, tint: 0, camo: PAINT[doc].camo, frames: [{ d: 14, dirs: 16 }, { d: 0, dirs: 16 }], groups: { all: [0, 2] }, dirs: 1 };
// ROUND 7, THE ROSTER IN HD (owner 2026-12-10 05:55): every ground vehicle as the tank, 16 directions x (2 driving + 4 firing), each doctrine its own
// model with its own camouflage. Sized from the game's TMG table [length m, share of a tank's length]: drawn at the tank's px a metre x share x 9.8 / length,
// so every type's top rung is as sharp on screen as the tank's. The rocket launcher and the SAM fire from their launch rails, not the front, so their
// firing frames are a small rock with no muzzle flash (the game draws the rockets and missiles itself, fx.js).
const R7G = { ifv: [8, 0.86, true, 'bow'], art: [10, 1, true, 0.45], mlrs: [8, 0.86, false], sam: [9.6, 0.92, false] };   // (4th: where the muzzle is looked for: the IFV's short cannon sits on its turret above the bow and ends behind it, 'bow'; else a share of the height)
// each model's fit, set from its quick look (tripo-out/r7-fit.json, {model id: {yaw, tint}}): yaw where Tripo laid the model along another axis;
// tint (aircraft, ships, contract vehicles: they keep their picture's own paint) so the render under the map's sun has its picture's tone
const R7FIT = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tripo-out/r7-fit.json'), 'utf8')); } catch (e) { return {}; } })();
const fit = (id, k, dflt) => (R7FIT[id] && R7FIT[id][k] != null ? R7FIT[id][k] : dflt);
const r7ppm = (L, sh) => +(TANK.ppm * sh * TANK.size / L).toFixed(2);
const r7Rock = f => ({ pitch: [-0.014, -0.009, -0.004, 0][f], bob: [0.01, 0.005, 0, 0][f] });
const peekOf = (base, ppm) => ({ ...base, ppm, frames: [{ d: 14, dirs: 16 }, { d: 2, dirs: 16 }], groups: { all: [0, 2] }, dirs: 1 });
const r7Ground = (id, glb, L, sh, gun, camo, gunHigh = 0.45) => {
  const base = { kind: 'tank', glb, ...TANK, size: L, ppm: r7ppm(L, sh), half: TANK.half * L / TANK.size,
    flashSize: TANK.flashSize * L / TANK.size, yaw: fit(id, 'yaw', TANK.yaw), ss: 3, tint: camo ? 0 : fit(id, 'tint', 0), camo, gunHigh: fit(id, 'gunHigh', gunHigh), gunAbove: fit(id, 'gunAbove', gunHigh === 'bow' ? 'bow' : null) };
  const fire = gun ? f => tankFire(f + 1) : r7Rock;
  JOBS[id] = { ...base, frames: range(16, d => [...range(2, f => ({ d, dirs: 16, ...tankDrive(f * 2) })), ...range(4, f => ({ d, dirs: 16, ...fire(f) }))]).flat(), groups: { drive: [0, 2], fire: [2, 4] }, dirs: 16 };
  JOBS[id + '-peek'] = peekOf(base, 26);
  if (gun) JOBS[id + '-gun'] = { ...base, ppm: 40, frames: [{ d: 14, dirs: 16, ...tankFire(1) }, { d: 6, dirs: 16, ...tankFire(1) }], groups: { all: [0, 2] }, dirs: 1 };   // (the flash check)
};
for (const [t, [L, sh, gun, gh]] of Object.entries(R7G)) for (const doc of DOCS) r7Ground(`${t}-${doc}`, `/tripo-out/glb/${t === 'sam' && doc === 'export' ? 'sam2' : t === 'mlrs' ? 'mlrs3' : t}-${doc}-hd.glb`, L, sh, gun, PAINT[doc].camo, gh);   // (part C: the Export SAM from its new picture, owner 2026-12-11 16:48; the rocket artillery option 3, owner 2026-12-12 01:02)
// part C (owner 2026-12-11 16:48, redo sheets 01-09): the transports of the other four doctrines (at the Europe transport's top 45 px a metre), the anti-air
// guns (drawn by the game at the SAM's size) and the jammers (at the 4x4's, as today); each in its doctrine's camouflage. No muzzle flash (a small rock:
// the game draws the shot), as the SAM
const RCG = { apc: [6.2, 0.95], maa: [9.6, 0.92], jam: [5.2, 0.62] };
for (const [t, [L, sh]] of Object.entries(RCG)) for (const doc of DOCS) if (!(t === 'apc' && doc === 'europe')) r7Ground(`${t}-${doc}`, `/tripo-out/glb/${t}-${doc}-hd.glb`, L, sh, false, PAINT[doc].camo);
// the three contract vehicles (the same for every nation, their picture's own paint: no doctrine camouflage), sized as the game's 'hmv' (5.2 m, 0.62)
for (const t of ['mgrd', 'mmad', 'mdrn']) r7Ground(`${t}-merc`, `/tripo-out/glb/${t}-merc-hd.glb`, 5.2, 0.62, false, null);   // (no muzzle flash: the Guards' roof gun points sideways in its model, so a flash could not sit at its muzzle; a small rock, the game draws the shot)
// AIRCRAFT as the fighter (32 headings x level / banking left / banking right), each sized from TMG at the fighter's sharpness (the helicopter banks
// less). The helicopter's still blades are replaced by a spinning-rotor disc (tripo-render.html addRotorDisc; rotorCut in r7-fit.json if 'auto' misjudges).
const R7A = { jet: [16.5, 0.86], asf: [19.5, 0.98], heli: [17, 0.82], drone: [10.6, 0.66], sdrone: [10, 0.68], swarm: [8, 0.62],
  bomb: [46, 1.45], awacs: [46, 1.4], mpa: [36, 1.2], stealth: [21, 0.62] };   // (part C: the heavies, sizes from TMG)   // (part B1, 2026-12-11: the three drones, sizes from the game's TMG)
const R7BANK = { heli: 0.4, drone: 0.7, sdrone: 0.7, swarm: 0.7, bomb: 0.5, awacs: 0.5, mpa: 0.6, stealth: 0.6 };   // (a bank's share of the fighter's: the helicopter and the drones lean less)
const airPpm = (L, sh) => +(JET.ppm * sh * JET.size / (0.86 * L)).toFixed(2);
for (const [t, [L, sh]] of Object.entries(R7A)) for (const doc of DOCS) {
  if (t === 'jet' && doc === 'europe') continue;   // (the Europe fighter: round 5, JOBS.jet)
  const id = `${t}-${doc}`, base = { ...JET, glb: `/tripo-out/glb/${id}-hd.glb`, size: L, ppm: airPpm(L, sh), half: JET.half * L / JET.size, yaw: fit(id, 'yaw', JET.yaw), tint: fit(id, 'tint', 0),
    ...(t === 'heli' ? { rotor: { cut: fit(id, 'rotorCut', 'auto') } } : {}) };
  JOBS[id] = { ...base, frames: range(32, d => [0, -0.42, 0.42].map(bank => ({ d, dirs: 32, bank: bank * (R7BANK[t] || 1) }))).flat(), groups: { level: [0, 1], left: [1, 1], right: [2, 1] }, dirs: 32 };
  JOBS[id + '-peek'] = { ...peekOf(base, 12), kind: 'tank' };   // (on the ground, so the shadow shows which way is up and forward)
}
// SHIPS as the frigate (16 headings x 2 under way + 4 firing), the hull under the waterline cut away; the surfaced submarine rides deeper
const R7S = { frig: [7.4, 1.25, 0.14], sub: [8.6, 1.15, 0.4], crui: [8.8, 1.4, 0.14], carr: [11, 1.7, 0.14] };   // (part B1: the cruiser and the carrier, sizes from TMG)
for (const [t, [L, sh, sink]] of Object.entries(R7S)) for (const doc of DOCS) {
  if (t === 'frig' && doc === 'europe') continue;   // (the Europe frigate: round 5, JOBS.frig)
  const id = `${t}-${doc}`, base = { ...FRIG, glb: `/tripo-out/glb/${id}-hd.glb`, size: L, ppm: +(FRIG.ppm * sh * FRIG.size / (1.25 * L)).toFixed(2), half: FRIG.half * L / FRIG.size,
    flashSize: FRIG.flashSize * L / FRIG.size, sink: fit(id, 'sink', sink), yaw: fit(id, 'yaw', FRIG.yaw), tint: fit(id, 'tint', 0) };
  JOBS[id] = { ...base, frames: range(16, d => [...range(2, f => ({ d, dirs: 16, ...frigSail(f) })), ...range(4, f => ({ d, dirs: 16, ...(t === 'sub' || t === 'carr' ? { pitch: [-0.006, -0.003, 0, 0][f] } : frigFire(f)) }))]).flat(), groups: { drive: [0, 2], fire: [2, 4] }, dirs: 16 };
  JOBS[id + '-peek'] = peekOf(base, 20);
}

// THE CIVIL SHIPS (owner 2026-12-11 16:48: "build ALL FOUR from sheet 13, HD ... Mix them on the trade lanes"): as the warships, 16 headings x 2 under
// way, no firing; one size each (the map draws them at the trade convoys' own length); 42 px a metre on top: about 1.1x what the biggest trade ship
// needs at the closest zoom on a phone (110 css px x the ships' close-zoom boost 1.35 x 3 device px, over a 12 m model)
const CIV = { 'cargo-a': [12, 0.14], 'cargo-b': [12, 0.14], 'tanker-a': [12, 0.14], 'tanker-b': [12, 0.14] };
for (const [id, [L, sink]] of Object.entries(CIV)) {
  const base = { ...FRIG, glb: `/tripo-out/glb/${id}-hd.glb`, size: L, ppm: 42, half: FRIG.half * L / FRIG.size, flashSize: 0, sink: fit(id, 'sink', sink), yaw: fit(id, 'yaw', FRIG.yaw), tint: fit(id, 'tint', 0) };
  JOBS[id] = { ...base, frames: range(16, d => range(2, f => ({ d, dirs: 16, ...frigSail(f) }))).flat(), groups: { drive: [0, 2] }, dirs: 16 };
  JOBS[id + '-peek'] = peekOf(base, 20);
}

// THE POSE-B SOLDIERS (owner 2026-12-10 16:48 B2: "a little movement in the hands and the feet walking ... The gun has to move with the hands and never
// bend"): walking frames from the walk clip with the rigid gun (tripo-render.html rigidGun); firing frames from the rig's own standing pose (the low
// ready) with the flash at the muzzle. One sheet for every nation for the Contract Riflemen (the game's 'mcr'). (yaw 1.5 pi: this rig faces a quarter
// turn from soldier C's, checked round all 8 directions)
const SOLB = { 'mcr-merc': 'mrif' };
for (const [job, k] of Object.entries(SOLB)) JOBS[job] = { kind: 'squad', ...SOL, yaw: 1.5 * Math.PI, members: SQUAD, rigidGun: {}, glb: `/tripo-out/glb/solb-${k}-walk.glb`,
  parts: [['walk', `/tripo-out/glb/solb-${k}-walk.glb`], ['fire', `/tripo-out/glb/solb-${k}-rig.glb`]], frames: solFrames, groups: { walk: [0, 8], fire: [8, 6] }, dirs: 8 };
// part C (owner 2026-12-11 16:48: "THE OTHER THREE SOLDIERS, pose B ... Build all three now."): Special Forces, Paratroopers and Marines as the
// Contract Riflemen (rigid gun, the same yaw, but the Marines' rig an eighth of a turn round from it: each checked round all 8 directions), each in the five doctrines' colours as soldier C (their pictures' own
// uniform tones are within a few levels of the Europe ones soldier C is recoloured from: COL.europe)
// (the Paratroopers' darker kit: their gun found at the darkest tones only (dark 24 of 255; at the usual 32 the search ran into the kit and the flash
// sat at a helmet); its muzzle then lies along the rifle as the others')
for (const k of ['spec', 'para', 'mar']) for (const doc of DOCS) JOBS[`${k}-${doc}`] = { kind: 'squad', ...SOL, yaw: k === 'mar' ? 1.25 * Math.PI : 1.5 * Math.PI, members: SQUAD, rigidGun: k === 'para' ? { dark: 24 } : {},
  tones: TONES[doc], srcTones: COL.europe.tones, glb: `/tripo-out/glb/solb-${k}-walk.glb`, parts: [['walk', `/tripo-out/glb/solb-${k}-walk.glb`], ['fire', `/tripo-out/glb/solb-${k}-rig.glb`]],
  frames: solFrames, groups: { walk: [0, 8], fire: [8, 6] }, dirs: 8 };
// the rigid-gun walk (owner 2026-12-10 16:48 B2), tried on a rigged walk clip: one soldier, 8 walking frames, side-on (d 2 of 8) and three-quarter (d 1)
for (const [nm, rg] of [['solrig-test', {}], ['solrig-base', null]]) JOBS[nm] = { kind: 'squad', ...SOL, ppm: 110, half: 1.6, glb: process.env.SOLRIG || SOLGLB.walk, glbAnim: process.env.SOLRIG || SOLGLB.walk,
  yaw: +(process.env.SOLYAW || 0), members: [{ x: 0, z: 0, phase: 0, turn: 0, k: 1 }], rigidGun: rg && (process.env.SOLDARK ? { dark: +process.env.SOLDARK } : rg),
  frames: process.env.SOLAROUND ? range(8, d => ({ d, dirs: 8, t: 0 })) : [...range(8, f => ({ d: 2, dirs: 8, t: f / 8 })), ...range(8, f => ({ d: 1, dirs: 8, t: f / 8 }))], groups: { side: [0, 8], tq: [8, 8] }, dirs: 1 };
// a quick look at a model (orientation, waterline): 4 headings, big
JOBS.peek = { kind: 'tank', glb: process.env.PEEK || '/tripo-out/glb/jet-model.glb', size: 10, axis: 'xz', yaw: 0, look: 0.8, ppm: 40, half: 6.5, frames: range(4, d => ({ d, dirs: 4 })), groups: { all: [0, 4] }, dirs: 1, sink: +(process.env.SINK || 0) };

(async () => {
  const s = await serve(process.env.THREE_DIR), b = await chromium.launch(), p = await b.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(s.url + '/tools/tripo-render.html'); await p.waitForFunction(() => window.ready, null, { timeout: 180000 }); p.setDefaultTimeout(600000);
  for (const [name, job] of Object.entries(JOBS)) {
    if (ONLY.length && !ONLY.includes(name)) continue;
    if (job.glb && !fs.existsSync(path.join(__dirname, '..', job.glb))) { console.log('no model yet: skip', name); continue; }
    const dir = path.join(WORK, name); fs.mkdirSync(dir, { recursive: true }); const t0 = Date.now();
    if ((job.kind === 'tank' || job.kind === 'ship') && !job.muzzle) { const pr = await p.evaluate(j => window.probe(j), job); job.muzzle = pr.muzzle;
      if (job.kind === 'ship') { const [b0, b1] = pr.box, L = b1[2] - b0[2]; job.muzzle = [0, (b1[1] - b0[1]) * 0.3, b1[2] - 0.2 * L]; } }   // (a ship: its bow gun, a fifth of its length back from the bow, at deck height)
    let i = 0, meta = null;
    // the squad: walking frames from the walk clip, firing frames from the fire clip (each its own GLB, the same skeleton and mesh)
    const parts = job.parts || (job.split ? [['walk', SOLGLB.walk], ['fire', SOLGLB.fire]] : [[null, null]]);
    for (const [anim, glb] of parts) {
      const fr = job.frames.filter(f => !anim || f.anim === anim), idx = job.frames.map((f, k) => (!anim || f.anim === anim) ? k : -1).filter(k => k >= 0);
      const j2 = { ...job, frames: fr }; if (glb) { j2.glb = glb; j2.glbAnim = glb; }
      if (anim === 'fire') { j2.clipWin = [0.3, 0.95]; j2.squadFlash = 0.45; }   // (the clip stands up first: only its kneeling, aiming part loops)
      for (let c = 0; c < fr.length; c += 16) {   // (in batches: a page call returns at most 16 frames)
        const r = await p.evaluate(j => window.render(j), { ...j2, frames: fr.slice(c, c + 16) });
        if (r.rigid) console.log(name, 'rigid gun', JSON.stringify(r.rigid));
        r.frames.forEach((d, k) => fs.writeFileSync(path.join(dir, 'f' + String(idx[c + k]).padStart(3, '0') + '.png'), Buffer.from(d.split(',')[1], 'base64')));
        meta = { Z: r.Z, ox: r.ox, oy: r.oy, ppm: job.ppm, dirs: job.dirs, frames: job.frames.length / job.dirs, groups: job.groups, n: job.frames.length }; i += r.frames.length; } }
    if (job.tones) meta.tones = job.tones;
    fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta));
    console.log(name, i, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  }
  await b.close(); s.close();
})().catch(e => { console.error(e); process.exit(1); });
