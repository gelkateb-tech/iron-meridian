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

const API = 'https://api.tripo3d.ai/v2/openapi';
const OUT = path.join(__dirname, '..', 'tripo-out');
const LOG = path.join(OUT, 'tripo-log.json');
const KEY = process.env.TRIPO_API_KEY;
if (!KEY) { console.error('TRIPO_API_KEY is not set: stopping.'); process.exit(2); }
const H = { Authorization: 'Bearer ' + KEY };

// Expected credit cost per task, from Tripo's public API price list (estimates; check
// the price page before a real run). The script refuses to start unless the balance covers the sum.
const PLAN = [
  { id: 'tank-model',    type: 'image_to_model',     input: 'inputs/tank-c9-input.webp', cost: 30, note: 'image to 3D, textured' },
  { id: 'soldier-model', type: 'image_to_model',     input: 'inputs/soldier-input.webp', cost: 30, note: 'image to 3D, textured' },
  { id: 'soldier-check', type: 'animate_prerigcheck', from: 'soldier-model',              cost: 0,  note: 'can it be rigged?' },
  { id: 'soldier-rig',   type: 'animate_rig',         from: 'soldier-model',              cost: 25, note: 'biped skeleton' },
  { id: 'soldier-walk',  type: 'animate_retarget',    from: 'soldier-rig', anim: 'preset:walk',  cost: 10, note: 'walk loop' },
  { id: 'soldier-fire',  type: 'animate_retarget',    from: 'soldier-rig', anim: 'preset:shoot', cost: 10, note: 'fire loop' },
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
  const buf = fs.readFileSync(path.join(OUT, rel));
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

async function runStep(s) {
  let body = { type: s.type };
  if (s.type === 'image_to_model') body = { ...body, file: { type: 'webp', file_token: await upload(s.input) }, texture: true, pbr: true };
  else body.original_model_task_id = log.tasks[s.from].task_id;
  if (s.type === 'animate_rig') Object.assign(body, { out_format: 'glb', rig_type: 'biped' });
  if (s.type === 'animate_retarget') Object.assign(body, { out_format: 'glb', animation: s.anim });
  const { task_id } = await api('POST', '/task', body);
  const d = await waitTask(task_id);
  const url = d.output && (d.output.pbr_model || d.output.model);
  const rec = { task_id, expected_cost: s.cost, status: d.status };
  if (url) {
    const r = await fetch(url);  // signed download URL, no key needed
    const file = s.id + '.glb';
    fs.writeFileSync(path.join(OUT, file), Buffer.from(await r.arrayBuffer()));
    rec.file = file;
  }
  return rec;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const start = await balance();
  const todo = PLAN.filter(s => !(log.tasks[s.id] && log.tasks[s.id].status === 'success'));
  const need = todo.reduce((a, s) => a + s.cost, 0);
  console.log(`Balance now: ${start} credits. Steps left: ${todo.length}. Expected cost: ${need} credits.`);
  for (const s of todo) console.log(`  ${s.id.padEnd(14)} ${s.type.padEnd(20)} ~${s.cost} credits  ${s.note}`);
  log.balance_checks = (log.balance_checks || []).concat([{ at: new Date().toISOString(), balance: start }]);
  save();
  if (!process.argv.includes('--go')) { console.log('Dry run: nothing spent. Add --go to run.'); return; }
  if (start < need) { console.log(`STOP: balance ${start} is below the expected ${need}. Nothing spent.`); process.exit(3); }
  for (const s of todo) {
    let rec;
    try { rec = await runStep(s); }
    catch (e) { console.log(`${s.id} failed (${e.message}); one retry.`); rec = await runStep(s); }
    const now = await balance();
    rec.balance_after = now;
    log.tasks[s.id] = rec; save();
    console.log(`${s.id}: ${rec.status}, file ${rec.file || '-'}, balance ${now}`);
  }
})().catch(e => { console.error('Error:', e.message); process.exit(1); });
