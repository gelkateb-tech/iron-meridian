#!/usr/bin/env node
// Tripo test pipeline. Round 1 (owner request 2026-12-04): the Europe tank picture and one infantry soldier made into 3D models, the soldier
// rigged with walk + fire animations. Round 2 (Step 1c, 2026-12-09): one aircraft (the fighter, 'jet') and one ship (the Frigate) from our approved
// Europe unit pictures; then, only after the owner's OK of the Gemini concept pictures, the soldier again (rifle held away from the body) and the
// infantry transport (armoured personnel carrier).
//
//   node tools/tripo.js                       dry run: reads the balance, prints the plan and costs, spends nothing
//   node tools/tripo.js --go --only a,b       runs only the named steps, and only if the balance covers ALL of them
//   node tools/tripo.js --originals           (free) downloads the full-quality outputs of every logged task again, by its id, into
//                                             tripo-out/orig/ (untrusted downloads: their own folder; never run anything from it)
//
// The key comes only from the TRIPO_API_KEY environment variable and is sent only as a Bearer header. It is never printed, logged or
// written to a file. Every output (task ids, credits, GLBs) goes to tripo-out/. A failed task is retried once at most.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const API = 'https://api.tripo3d.ai/v2/openapi';
const OUT = path.join(__dirname, '..', 'tripo-out');
const LOG = path.join(OUT, 'tripo-log.json');
const GLB = path.join(OUT, 'glb');           // downloads only (untrusted)
const CAP = 1e9;   // (2026-12-10: the owner topped up and said "Never go past the balance": the per-step balance check below is the guard)
const CAP_OLD = 500;   // round 1: 500 at start, 165 spent (owner caps 150, then 170). Round 2 (owner 2026-12-09): "Stay within the 335 credits, and don't top up without my OK": the
                  // whole budget is 500 spent in all, so the balance can never be taken below 0 and no step starts unless the balance covers it
const KEY = process.env.TRIPO_API_KEY;
if (!KEY) { console.error('TRIPO_API_KEY is not set: stopping.'); process.exit(2); }
const H = { Authorization: 'Bearer ' + KEY };

// round 7: <type>-<doctrine>-hd from ul-<type>-<doctrine>-1-side (the five doctrines; already-made ones left out), and the three contract
// vehicles, the same for every nation, from ul-<type>-merc-1-side. Batches run by type with --only (R7_BATCH below names them).
const R7_DOCS = ['nato', 'east', 'china', 'europe', 'export'];
const R7_TYPES = { ifv: 'Infantry Fighting Vehicle', art: 'Mobile Artillery', mlrs: 'Rocket Artillery', sam: 'Mobile SAM',
  jet: 'Strike Fighter', asf: 'Air Superiority Fighter', heli: 'Attack Helicopter', drone: 'Recon UAV', sdrone: 'Strike Drone', swarm: 'Swarm Drones',
  frig: 'Frigate', sub: 'Attack Submarine', crui: 'Cruiser', carr: 'Aircraft Carrier' };
const R7_DONE = new Set(['jet-europe', 'frig-europe']);   // made in rounds 4 and 5 (jet-hd, frig-hd)
const R7_MERC = { mgrd: 'Contract Guards', mmad: 'Contract Air Defence', mdrn: 'Contract Drone Team' };
function R7() {
  const out = [];
  for (const [t, nm] of Object.entries(R7_TYPES)) for (const g of R7_DOCS) if (!R7_DONE.has(t + '-' + g))
    out.push({ id: `${t}-${g}-hd`, type: 'image_to_model', input: `../assets/art-src/ul-${t}-${g}-1-side.webp`, cost: 40, note: `${nm}, ${g}, HD`, hd: true });
  for (const [t, nm] of Object.entries(R7_MERC))
    out.push({ id: `${t}-merc-hd`, type: 'image_to_model', input: `../assets/art-src/ul-${t}-merc-1-side.webp`, cost: 40, note: `${nm}, HD`, hd: true });
  return out;
}

// part C: the other three pose-B soldiers (model, rig check, skeleton, walk: 75 each), from their no-outline pictures
const SOLB_C = { spec: 'Special Forces', para: 'Paratroopers', mar: 'Marines' };
function SOLB() {
  const out = [];
  for (const [s, nm] of Object.entries(SOLB_C)) out.push(
    { id: `solb-${s}-model`, type: 'image_to_model', input: `../assets/art-src/tc-${s}-b3.webp`, cost: 40, note: `${nm}, pose B, HD`, hd: true },
    { id: `solb-${s}-check`, type: 'animate_prerigcheck', from: `solb-${s}-model`, cost: 0, note: 'can it be rigged?' },
    { id: `solb-${s}-rig`, type: 'animate_rig', from: `solb-${s}-model`, cost: 25, note: 'biped skeleton' },
    { id: `solb-${s}-walk`, type: 'animate_retarget', from: `solb-${s}-rig`, anim: 'preset:walk', cost: 10, note: 'walk loop' });
  return out;
}
// part C: the four civil ships of sheet 13, for the trade lanes
const CIVIL_C = { 'cargo-a': 'Cargo Ship A, container ship', 'cargo-b': 'Cargo Ship B, general cargo', 'tanker-a': 'Tanker A, oil tanker', 'tanker-b': 'Tanker B, gas tanker' };
const CIVIL = () => Object.entries(CIVIL_C).map(([k, nm]) => ({ id: `${k}-hd`, type: 'image_to_model', input: `../assets/art-src/tc-${k}.webp`, cost: 40, note: `${nm}, HD`, hd: true }));
// part C: the 34 vehicles and aircraft of redo sheets 01-09 (the soldiers' card pictures there get no model). Red: the new picture (the second
// try, rd2-, where one was made); green: the picture as it was. Europe's transport is apc-hd (round 5).
const RC_RED = { apc: ['east'], maa: R7_DOCS, jam: R7_DOCS, bomb: R7_DOCS, mpa: R7_DOCS, awacs: ['nato', 'east', 'china', 'europe'], stealth: ['nato', 'europe', 'export'] };
const RC_GREEN = { 'apc-nato': 'tc-apc-nato-b2', 'apc-china': 'tc-apc-china-b2', 'apc-export': 'tc-apc-export-b', 'awacs-export': 'ul-awacs-export-1-side',
  'stealth-east': 'ul-stealth-east-1-side', 'stealth-china': 'ul-stealth-china-1-side' };
const RC_NAME = { apc: 'Transport', maa: 'Mobile Anti-Air Gun', jam: 'Mobile Jammer', bomb: 'Heavy Bomber', mpa: 'Maritime Patrol Aircraft', awacs: 'AWACS', stealth: 'Stealth Bomber' };
function RC() {
  const pic = {};
  for (const [t, gs] of Object.entries(RC_RED)) for (const g of gs)
    pic[`${t}-${g}`] = fs.existsSync(path.join(OUT, `../assets/art-src/rd2-${t}-${g}.webp`)) ? `rd2-${t}-${g}` : `rd-${t}-${g}`;
  Object.assign(pic, RC_GREEN);
  return Object.keys(RC_NAME).flatMap(t => R7_DOCS.filter(g => pic[`${t}-${g}`]).map(g => ({ id: `${t}-${g}-hd`, type: 'image_to_model',
    input: `../assets/art-src/${pic[`${t}-${g}`]}.webp`, cost: 40, note: `${RC_NAME[t]}, ${g}, HD`, hd: true })));
}

// Soldier first (the real test), the tank last.
// Expected credit cost per task, from Tripo's public API price list (estimates; check
// the price page before a real run). The script refuses to start unless the balance covers the sum.
const PLAN = [
  { id: 'soldier-model', type: 'image_to_model',     input: '../assets/art-src/ul-inf-europe-1-side.webp', cost: 30, note: 'image to 3D, textured' },
  { id: 'soldier-check', type: 'animate_prerigcheck', from: 'soldier-model',              cost: 0,  note: 'can it be rigged?' },
  { id: 'soldier-rig',   type: 'animate_rig',         from: 'soldier-model',              cost: 25, note: 'biped skeleton' },
  { id: 'soldier-walk',  type: 'animate_retarget',    from: 'soldier-rig', anim: 'preset:walk',  cost: 10, note: 'walk loop' },
  { id: 'soldier-fire',  type: 'animate_retarget',    from: 'soldier-rig', anim: 'preset:shoot', cost: 10, note: 'fire loop' },
  { id: 'tank-model',    type: 'image_to_model',     input: '../assets/art-src/ul-tank-europe-1-side.webp', cost: 30, note: 'image to 3D, textured' },
  // round 2 (2026-12-09), normal quality (owner answer 4: "Normal quality, not HD")
  { id: 'jet-model',      type: 'image_to_model',     input: '../assets/art-src/ul-jet-europe-1-side.webp',  cost: 30, note: 'fighter, image to 3D' },
  { id: 'frig-model',     type: 'image_to_model',     input: '../assets/art-src/ul-frig-europe-1-side.webp', cost: 30, note: 'frigate, image to 3D' },
  // round 5 (owner 2026-12-10 01:41: "HD for every Tripo model from now on"; "Next batch, all HD, in this order: 1. The soldier (C), with Tripo's
  // auto-rig: model, skeleton, walk and fire. 2. The transport (B). 3. The other four doctrines' tanks, each from its own doctrine's tank picture
  // ... 4. Remake the frigate in HD.")
  { id: 'soldier2-model', type: 'image_to_model',     input: '../assets/art-src/tc-inf-europe-c.webp',       cost: 40, note: 'soldier C, HD', hd: true },
  { id: 'soldier2-check', type: 'animate_prerigcheck', from: 'soldier2-model',             cost: 0,  note: 'can it be rigged?' },
  { id: 'soldier2-rig',   type: 'animate_rig',         from: 'soldier2-model',             cost: 25, note: 'biped skeleton' },
  { id: 'soldier2-walk',  type: 'animate_retarget',    from: 'soldier2-rig', anim: 'preset:walk',  cost: 10, note: 'walk loop' },
  { id: 'soldier2-fire',  type: 'animate_retarget',    from: 'soldier2-rig', anim: 'preset:shoot', cost: 10, note: 'fire loop' },
  { id: 'apc-hd',         type: 'image_to_model',     input: '../assets/art-src/tc-apc-europe-b.webp',       cost: 40, note: 'transport B, HD', hd: true },
  { id: 'tank-nato-hd',   type: 'image_to_model',     input: '../assets/art-src/ul-tank-nato-1-side.webp',   cost: 40, note: 'NATO tank, HD', hd: true },
  { id: 'tank-east-hd',   type: 'image_to_model',     input: '../assets/art-src/ul-tank-east-1-side.webp',   cost: 40, note: 'East tank, HD', hd: true },
  { id: 'tank-china-hd',  type: 'image_to_model',     input: '../assets/art-src/ul-tank-china-1-side.webp',  cost: 40, note: 'China tank, HD', hd: true },
  { id: 'tank-export-hd', type: 'image_to_model',     input: '../assets/art-src/ul-tank-export-1-side.webp', cost: 40, note: 'Export tank, HD', hd: true },
  { id: 'frig-hd',        type: 'image_to_model',     input: '../assets/art-src/ul-frig-europe-1-side.webp', cost: 40, note: 'frigate, HD', hd: true },
  // (owner 2026-12-10 04:55: "Make the Europe tank in HD (40 credits), so all five tanks match.")
  { id: 'tank-europe-hd', type: 'image_to_model',     input: '../assets/art-src/ul-tank-europe-1-side.webp', cost: 40, note: 'Europe tank, HD', hd: true },
  // round 7, the full roster in HD (owner 2026-12-10 05:55: "The full HD roster plan: OK"; "Start the roster with the units whose pictures are
  // already OK'd. Units waiting on my picture decisions wait."): every type whose look-1 picture is on master, each doctrine from its own picture.
  // (The transports, anti-air guns, the unit-art-3 types and the four soldiers wait for the owner's picture decisions.)
  ...R7(),
  // part B (owner 2026-12-10 16:48): "SOLDIER POSES: pose B (the low ready) for all four"; "Animation: all I want is a little movement in the hands
  // and the feet walking. Keep it simple. The gun has to move with the hands and never bend."; "Build one soldier first, show me it walking in the game
  // (desktop and phone), then do the other three after my OK." First: the Contract Riflemen (their pose B picture needs no redo). Walk only: the
  // firing pose is the renderer's own (a recoil kick of the upper body and the flash), so no shoot clip bends the arms.
  { id: 'solb-mrif-model', type: 'image_to_model',     input: '../assets/art-src/tc-mrif-b.webp', cost: 40, note: 'Contract Riflemen, pose B, HD', hd: true },
  { id: 'solb-mrif-check', type: 'animate_prerigcheck', from: 'solb-mrif-model', cost: 0,  note: 'can it be rigged?' },
  { id: 'solb-mrif-rig',   type: 'animate_rig',         from: 'solb-mrif-model', cost: 25, note: 'biped skeleton' },
  { id: 'solb-mrif-walk',  type: 'animate_retarget',    from: 'solb-mrif-rig', anim: 'preset:walk', cost: 10, note: 'walk loop' },
  // part C (owner 2026-12-11 16:48): "THE OTHER THREE SOLDIERS, pose B: Special Forces and Paratroopers from their new no-outline pictures, and
  // Marines from the NEW picture, without the lines. Build all three now."; "build ALL FOUR from sheet 13, HD"; "REDO SHEETS 01-09: the NEW
  // picture for all 39 redrawn units ... The 10 green ones as they are. Build them all."; "SAMs: keep today's ... except Export: use its NEW SAM".
  ...SOLB(), ...CIVIL(), { id: 'sam2-export-hd', type: 'image_to_model', input: '../assets/art-src/opt1-sam-export.webp', cost: 40, note: 'Mobile SAM, export, new picture, HD', hd: true },
  ...RC(),
  // part C, the owner's picks (2026-12-12 01:02): "ROCKET ARTILLERY: option 3 (armoured 6-wheeler, two honeycomb pods) for all five doctrines.
  // Build all five, HD."
  ...R7_DOCS.map(g => ({ id: `mlrs3-${g}-hd`, type: 'image_to_model', input: `../assets/art-src/ra3-mlrs-${g}.webp`, cost: 40, note: `Rocket Artillery, ${g}, option 3, HD`, hd: true })),
];


const log = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, 'utf8')) : { tasks: {} };
const save = () => fs.writeFileSync(LOG, JSON.stringify(log, null, 2));

async function api(method, p, body, isForm) {
  const opt = { method, headers: { ...H } };
  if (body && isForm) opt.body = body;
  else if (body) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
  const r = await fetch(API + p, opt);
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.code !== 0) throw new Error(`${method} ${p}: HTTP ${r.status} code ${j.code} ${j.message || ''}`);
  return j.data;
}
const balance = async () => (await api('GET', '/user/balance')).balance;

async function upload(rel) {
  const buf = fs.readFileSync(path.join(OUT, rel));  // our own pictures
  const fd = new FormData();
  fd.append('file', new Blob([buf], { type: 'image/webp' }), path.basename(rel));   // (all our sources are webp)
  return (await api('POST', '/upload', fd, true)).image_token;
}

async function waitTask(id) {
  for (let i = 0; i < 240; i++) {
    const d = await api('GET', '/task/' + id);
    if (d.status === 'success') return d;
    if (['failed', 'cancelled', 'unknown', 'banned', 'expired'].includes(d.status)) throw new Error('task ' + id + ' ' + d.status);
    await new Promise(r => setTimeout(r, 5000));
  }
  throw new Error('task ' + id + ' timed out');
}

// A step is one Tripo task. Its id is written to the log the moment Tripo gives it, so a later
// error (polling, download) never makes us pay for the same task twice: a rerun resumes that task.
async function runStep(s) {
  let rec = log.tasks[s.id];
  if (!rec || !rec.task_id || rec.status === 'failed') {
    let body = { type: s.type };
    if (s.type === 'image_to_model' && /PICK/.test(s.input)) throw new Error(s.id + ': no concept picked (the owner OKs one first)');
    if (s.type === 'image_to_model') body = { ...body, file: { type: 'webp', file_token: await upload(s.input) }, texture: true, pbr: true, ...(s.hd ? { texture_quality: 'detailed', geometry_quality: 'detailed' } : {}) };
    else body.original_model_task_id = log.tasks[s.from].task_id;
    if (s.type === 'animate_rig') Object.assign(body, { out_format: 'glb', rig_type: 'biped' });
    if (s.type === 'animate_retarget') Object.assign(body, { out_format: 'glb', animation: s.anim });
    const { task_id } = await api('POST', '/task', body);
    rec = log.tasks[s.id] = { task_id, expected_cost: s.cost, status: 'running', created: new Date().toISOString() }; save();
  }
  let d;
  try { d = await waitTask(rec.task_id); }
  catch (e) { if (/ (failed|cancelled|banned|expired|unknown)$/.test(e.message)) { rec.status = 'failed'; save(); } throw e; }
  if (d.consumed_credit != null) rec.consumed_credit = d.consumed_credit;
  rec.status = 'success'; rec.output_keys = Object.keys(d.output || {}); if (d.consumed_credit != null) rec.consumed_credit = d.consumed_credit; save();
  if (d.output && d.output.riggable !== undefined) rec.riggable = d.output.riggable;
  const url = d.output && (d.output.pbr_model || d.output.model);
  if (url) {
    const file = s.id + '.glb'; fs.mkdirSync(GLB, { recursive: true });
    rec.download_host = new URL(url).host; save();
    // curl goes through the session proxy; the signed URL needs no key
    execFileSync('curl', ['-sS', '--fail', '--retry', '3', '-o', path.join(GLB, file), url], { stdio: ['ignore', 'ignore', 'inherit'] });
    rec.file = 'glb/' + file;
  }
  const img = d.output && d.output.rendered_image;
  if (img) { execFileSync('curl', ['-sS', '--fail', '--retry', '3', '-o', path.join(GLB, s.id + '-render.img'), img], { stdio: ['ignore', 'ignore', 'inherit'] }); rec.render = 'glb/' + s.id + '-render.img'; }
  save();
  return rec;
}

async function originals() {   // free: every logged task read again by its id, each output URL downloaded in full
  const dir = path.join(OUT, 'orig'); fs.mkdirSync(dir, { recursive: true }); const got = [];
  for (const [id, rec] of Object.entries(log.tasks)) {
    if (!rec.task_id || rec.status !== 'success') continue;
    const d = await api('GET', '/task/' + rec.task_id);
    for (const [k, u] of Object.entries(d.output || {})) {
      if (typeof u !== 'string' || !/^https:\/\//.test(u)) continue;
      const ext = (new URL(u).pathname.match(/\.(glb|fbx|webp|png|jpg|jpeg|usdz|obj|zip)$/i) || [, 'bin'])[1].toLowerCase(), f = `${id}--${k}.${ext}`;
      if (!fs.existsSync(path.join(dir, f))) execFileSync('curl', ['-sS', '--fail', '--retry', '3', '-o', path.join(dir, f), u], { stdio: ['ignore', 'ignore', 'inherit'] });
      got.push(f + '  ' + fs.statSync(path.join(dir, f)).size + ' bytes');
    }
  }
  console.log(got.join('\n'));
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  if (process.argv.includes('--originals')) return originals();
  const start = await balance();
  const oi = process.argv.indexOf('--only'), only = oi > 0 ? process.argv[oi + 1].split(',') : null;
  if (only) for (const o of only) if (!PLAN.some(s => s.id === o)) { console.error('unknown step ' + o); process.exit(2); }
  const todo = PLAN.filter(s => (!only || only.includes(s.id)) && !(log.tasks[s.id] && log.tasks[s.id].file || (log.tasks[s.id] && log.tasks[s.id].status === 'success' && s.type === 'animate_prerigcheck')));
  const need = todo.reduce((a, s) => a + s.cost, 0);
  console.log(`Balance now: ${start} credits. Steps left: ${todo.length}. Expected cost: ${need} credits.`);
  for (const s of todo) console.log(`  ${s.id.padEnd(14)} ${s.type.padEnd(20)} ~${s.cost} credits  ${s.note}`);
  log.balance_checks = (log.balance_checks || []).concat([{ at: new Date().toISOString(), balance: start }]);
  save();
  if (!process.argv.includes('--go')) { console.log('Dry run: nothing spent. Add --go to run.'); return; }
  if (start < need) { console.log(`STOP: balance ${start} is below the expected ${need}. Nothing spent.`); process.exit(3); }
  if (log.first_balance == null) { log.first_balance = start; save(); }
  const until = process.argv.includes('--until') ? process.argv[process.argv.indexOf('--until') + 1] : null;   // stop after this step
  for (const s of todo) {
    const b = await api('GET', '/user/balance'), spent = log.first_balance - b.balance;   // (balance already excludes credits held by a running task)
    if (spent + s.cost > CAP) { console.log(`STOP before ${s.id}: spent ${spent}, next ~${s.cost}, cap ${CAP}.`); process.exit(4); }
    if (b.balance < s.cost) { console.log(`STOP before ${s.id}: balance ${b.balance} is below its ~${s.cost} credits. Never past the balance (owner).`); process.exit(4); }
    let rec;
    try { rec = await runStep(s); }
    catch (e) {
      log.failures = (log.failures || []).concat([{ step: s.id, error: e.message, at: new Date().toISOString() }]); save();
      if (!(log.tasks[s.id] && log.tasks[s.id].status === 'failed') || (log.retried || []).includes(s.id)) { console.log(`${s.id}: ${e.message}. Stopping (no new task made).`); process.exit(5); }
      log.retried = (log.retried || []).concat([s.id]); save();
      console.log(`${s.id}: Tripo task failed; one retry.`); rec = await runStep(s);
    }
    const now = await balance();
    rec.balance_after = now; save();
    console.log(`${s.id}: ${rec.status}, file ${rec.file || '-'}, balance ${now}`);
    if (s.id === until) break;
  }
})().catch(e => { console.error('Error:', e.message); process.exit(1); });
