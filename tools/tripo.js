#!/usr/bin/env node
// Tripo test pipeline (owner request 2026-12-04). Turns the C9 tank picture and one
// infantry soldier into 3D models, rigs the soldier and adds walk + fire animations.
//
//   node tools/tripo.js            dry run: reads the balance, prints the plan and costs, spends nothing
//   node tools/tripo.js --go       runs the plan, but only if the balance covers ALL of it
//
// The key comes only from the TRIPO_API_KEY environment variable and is sent only as a
// Bearer header. It is never printed, logged or written to a file.
// Every output (task ids, credits, GLBs) goes to tripo-out/. A failed task is retried once at most.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const API = 'https://api.tripo3d.ai/v2/openapi';
const OUT = path.join(__dirname, '..', 'tripo-out');
const LOG = path.join(OUT, 'tripo-log.json');
const GLB = path.join(OUT, 'glb');           // downloads only (untrusted)
const CAP = 170;                               // owner cap for the whole test (150 on 2026-12-04 22:51; 170 at 23:23 because the first tank could not be recovered)
const KEY = process.env.TRIPO_API_KEY;
if (!KEY) { console.error('TRIPO_API_KEY is not set: stopping.'); process.exit(2); }
const H = { Authorization: 'Bearer ' + KEY };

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
  fd.append('file', new Blob([buf], { type: 'image/webp' }), path.basename(rel));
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
    if (s.type === 'image_to_model') body = { ...body, file: { type: 'webp', file_token: await upload(s.input) }, texture: true, pbr: true };
    else body.original_model_task_id = log.tasks[s.from].task_id;
    if (s.type === 'animate_rig') Object.assign(body, { out_format: 'glb', rig_type: 'biped' });
    if (s.type === 'animate_retarget') Object.assign(body, { out_format: 'glb', animation: s.anim });
    const { task_id } = await api('POST', '/task', body);
    rec = log.tasks[s.id] = { task_id, expected_cost: s.cost, status: 'running', created: new Date().toISOString() }; save();
  }
  let d;
  try { d = await waitTask(rec.task_id); }
  catch (e) { if (/ (failed|cancelled|banned|expired|unknown)$/.test(e.message)) { rec.status = 'failed'; save(); } throw e; }
  rec.status = 'success'; rec.output_keys = Object.keys(d.output || {}); save();
  if (d.output && d.output.riggable !== undefined) rec.riggable = d.output.riggable;
  const url = d.output && (d.output.pbr_model || d.output.model);
  if (url) {
    const file = s.id + '.glb'; fs.mkdirSync(GLB, { recursive: true });
    rec.download_host = new URL(url).host; save();
    // curl goes through the session proxy; the signed URL needs no key
    execFileSync('curl', ['-sS', '--fail', '--retry', '3', '-o', path.join(GLB, file), url], { stdio: ['ignore', 'ignore', 'inherit'] });
    rec.file = 'glb/' + file;
  }
  save();
  return rec;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const start = await balance();
  const todo = PLAN.filter(s => !(log.tasks[s.id] && log.tasks[s.id].file || (log.tasks[s.id] && log.tasks[s.id].status === 'success' && s.type === 'animate_prerigcheck')));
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
