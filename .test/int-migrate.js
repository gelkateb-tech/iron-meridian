// ANTI-AIR JOB 2 (docs/ANTIAIR-SPEEDS-STACKS-PROPOSAL.md sections 1, 2, 5): the Interceptor leaves, the Air Superiority Fighter takes its job
// from day 1, the Mobile Anti-Air gun (maa) comes in. In plain Node, plus one page check:   node .test/int-migrate.js   (exit 0 when every check holds)
// 1. the numbers of the plan, read from the rules: the ASF (price, counters, research days) and the Mobile Anti-Air gun (price, base, stats,
//    counters, speed, drone gauntlet, paradrop loss, research); no Interceptor anywhere (unit, research nodes, ranges); UT_ROLL still on
// 2. a new game is marked S.noInt; the Mobile Anti-Air gun trains only from Army Base II, with no research
// 3. an old save made by master (.test/fixtures/int-oldsave.json, made by .test/int-oldsave-make.js): Interceptors in wings (wounded), on patrol
//    and waiting to join a wing become ASFs; queued ones become ASF orders (time left x 72/60); repeat orders, a computer's saving, an old Mark and
//    a Mark upgrade become the ASF's; research carries over (the higher level kept) or is refunded at its old price; Interceptor research in
//    progress is refunded and its slot freed; the ASF's unlock running in a nation that now has it is refunded, in a nation without the
//    Interceptor it runs on; each seat is told once ("Interceptors are now Air Superiority Fighters."); two days of play; saved and loaded again
//    nothing changes twice
// 4. broken old saves: odd counts and wounds, an Interceptor wing aboard a carrier and flying a strike, an old project id in the queue
// 5. the air duel (tools/air-duel.js): one ASF on patrol against raids of 2 Strike Fighters and of 2 Attack Helicopters, against the
//    Interceptor's numbers recorded on master (the plan's stop-and-ask line: Strike Fighter raids must not lose more than ~2.3x as many planes)
// 6. the page: an old battle report that lists Interceptors lost still shows them (their old name, the ASF's picture); the old save's message
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.resolve(process.env.IM_ROOT || path.join(__dirname, '..'));
globalThis.window = globalThis; require(path.join(ROOT, 'world.js')); require(path.join(ROOT, 'nations.js')); require(path.join(ROOT, 'lines.js'));
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const FILES = [...html.matchAll(/<script\s[^>]*\bsrc\s*=\s*"(rules\/[^"]+\.js)"/g)].map(m => m[1]);
const SRC = "'use strict';\n" + FILES.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n')
  + '\nreturn {IM, UNITS, UT, UT_ROLL, RN, RNODES, RNODES_U, R_LEGACY, R_LINES, AIR_RANGE, AD_PK, AD_CAP, MOVE_T, INT_OLD, UNIT_LEGACY, BASE_LV, RES_K, multU, isFighterWing, reqsOf, canMobilize, desk, seats, rLevel, rCost, count, effHP, stackEffs, aiMaaOk, get S(){ return S; }, get G(){ return G; }};';
const load = () => new Function(SRC)();
let bad = 0, n = 0; const ok = (c, msg, info) => { n++; if (!c){ bad++; console.log('FAIL  ' + msg + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 500) : '')); } };
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
const FIX = path.join(__dirname, 'fixtures', 'int-oldsave.json'), OLD = fs.readFileSync(FIX, 'utf8');

// ---- 1. the numbers
{ const R = load(), U = R.UNITS, A = U.asf, M = U.maa, K = R.RES_K;
  ok(!U.int && !R.UT.includes('int') && !R.AIR_RANGE.int, 'no Interceptor unit, type or range');
  ok(!R.RNODES.some(d => d.u === 'int' || /^(u_int|int_)/.test(d.id)), 'no Interceptor research node', R.RNODES.filter(d => d.u === 'int').map(d => d.id));
  ok(R.UT_ROLL === true, 'the unrolled unit loops still match the unit list (UT_ROLL)');
  ok(R.R_LEGACY.air1.join() === 'u_jet,u_asf' && R.R_LEGACY.air2.join() === 'jet_pgm,asf_msl', 'old-tree Jet Engines gives the Strike Fighter and the ASF; Precision Munitions the ASF\'s missiles', [R.R_LEGACY.air1, R.R_LEGACY.air2]);
  ok(R.UNIT_LEGACY.int === 'Interceptor', 'the old name is kept for old reports');
  // the ASF (section 2)
  ok(A.cost === 78 && A.oil === 11*K && A.metal === 12*K && A.elec === 15*K && A.rare === 0 && A.mp === 5 && A.build === 72 && A.atk === 9 && A.def === 5 && A.hp === 10 && A.spd === 22, 'ASF: $78M, oil 11, materials 12, elec 15, rare 0, manpower 5, 72 h; 9 / 5 / 10, speed 22', A);
  ok(R.reqsOf('asf').length === 1 && R.reqsOf('asf')[0].b === 'air' && R.reqsOf('asf')[0].l === 1 && !R.BASE_LV.air.int, 'ASF: Airbase I; the Airbase no longer lists the Interceptor', R.reqsOf('asf'));
  const V = {bomb:4.0, sdrone:3.5, drone:3.2, swarm:2.4, awacs:3.0, mpa:3.0}; for (const t in V) ok(R.multU('asf', t) === V[t], `ASF vs ${t}: ${V[t]}`, R.multU('asf', t));
  ok(R.multU('asf', 'jet') === 3.0 && R.multU('asf', 'heli') === 3.0, 'ASF vs other aircraft: 3.0 (9 x 3 = 27)');
  const lv = (id, i = 0) => R.RN[id] && R.RN[id].lv[i];
  ok(lv('u_asf').day === 1 && !R.R_LINES.find(L => L.u === 'asf').fam, 'ASF research opens on day 1, no family line from the Interceptor');
  ok(lv('asf_msl').day === 5 && lv('asf_msl').fx.atk === 2 && R.RN.asf_msl.name === 'Radar-Guided Missiles', 'Radar-Guided Missiles: day 5, attack +2');
  ok(lv('asf_rng').day === 7 && lv('asf_rng', 1).day === 13 && lv('asf_radar').day === 10 && lv('asf_g2').day === 14, 'Drop Tanks days 7 and 13, Look-Down Radar day 10, Fifth-Generation day 14',
    [lv('asf_rng').day, lv('asf_rng', 1).day, lv('asf_radar').day, lv('asf_g2').day]);
  ok((A.atk + 2 + 1 + 2)*R.multU('asf', 'bomb') === 56, 'top strength against bombers 56 (the Interceptor\'s was 54)');
  { const w = {u:{asf:1}}, j = {u:{jet:1}}; ok(R.isFighterWing(w) && !R.isFighterWing(j), 'isFighterWing: the ASF only'); }
  // the Mobile Anti-Air gun (section 1)
  ok(M && M.cost === 26 && M.oil === 2*K && M.metal === 4*K && M.iron === 4*K && M.elec === 3*K && (M.rare || 0) === 0 && M.mp === 8, 'maa: $26M, oil 2, materials 4, iron 4, elec 3, manpower 8', M);
  ok(M.build === 30 && M.upk === 1.5 && M.fuel === 0.5*K && M.atk === 4 && M.def === 3 && M.hp === 9 && M.spd === 3 && R.MOVE_T.maa === 'track', 'maa: 30 h, upkeep 1.5 (fuel 0.5); 4 / 3 / 9; speed 3, tracked', M);
  ok(!M.tech && R.reqsOf('maa')[0].b === 'fac' && R.reqsOf('maa')[0].l === 2 && R.BASE_LV.fac.maa === 2, 'maa: Army Base II, no research', R.reqsOf('maa'));
  const MV = {jet:2.0, bomb:2.0, heli:3.0, sdrone:2.2, swarm:2.0, drone:1.5, inf:0.5, tank:0.3};
  for (const t in MV) ok(near(R.multU('maa', t), MV[t]), `maa vs ${t}: x${MV[t]} (${M.atk*MV[t]})`, R.multU('maa', t));
  ok(R.AD_PK.maa.swarm === 0.35 && R.AD_PK.maa.uav === 0.12 && R.AD_PK.maa.sdrone === 0.2 && R.AD_CAP.maa === 2, 'maa in the drone gauntlet: 0.35 / 0.12 / 0.2, 2 a pass');
  ok(near(R.multU('maa', 'stealth'), 0.35*R.multU('maa', 'bomb')), 'maa hits a Stealth Bomber 35% as often as a Heavy Bomber, like the SAM (it does not spot it)');
  const RL = (R.RNODES_U.maa || []).map(d => d.id).sort().join();
  ok(RL === 'maa_fp,maa_g2,maa_pr,maa_radar,u_maa' && lv('maa_radar').day === 3 && lv('maa_radar').fx.atk === 1 && lv('maa_radar', 1).day === 8 && lv('maa_g2').day === 10 && lv('maa_g2').fx.atk === 2 && lv('maa_g2').fx.hp === 2,
    'maa research: Firepower, Protection, Radar Fire Control (day 3, +1; day 8, +1 more), Gun-Missile System (day 10, +2 / +2)', RL);
  ok(lv('sam_spd').fx.spd === 0.5 && lv('sam_spd').fx.def === 1, 'Shoot-and-Scoot: speed +0.5, defence +1');
  ok(!U.mdef, 'Missile Defence is not built here (job 3)'); }

// ---- 2. a new game; the Mobile Anti-Air gun only from Army Base II
{ const R = load(), api = R.IM.api; api.useScenario('world64'); api.newGame(12345, 0, [0]); const S = R.S, G = R.G;
  ok(S.noInt === 1, 'a new game is marked S.noInt');
  const city = G.P.find(P => S.owner[P.id] === 0 && P.city).id, B = S.bld[city]; S.nations[0].cash = 9000;
  B.fac = 0; ok(/Army Base/.test(R.canMobilize(0, city, 'maa')), 'no Army Base: no gun', R.canMobilize(0, city, 'maa'));
  B.fac = 1; ok(R.canMobilize(0, city, 'maa') === 'Needs Army Base II', 'Army Base I: "Needs Army Base II"', R.canMobilize(0, city, 'maa'));
  B.fac = 2; ok(R.canMobilize(0, city, 'maa') === '', 'Army Base II: it trains, with no research', R.canMobilize(0, city, 'maa'));
  B.fac = 5; ok(R.canMobilize(0, city, 'maa') === '', 'and at every level above');
  // the computer: at most one per force, never with tanks or IFVs
  ok(R.aiMaaOk({u:{inf:6, art:2}}, {u:{maa:1}}) && !R.aiMaaOk({u:{inf:6, maa:1}}, {u:{maa:1}}) && !R.aiMaaOk({u:{tank:4}}, {u:{maa:1}}) && !R.aiMaaOk({u:{maa:1}}, {u:{ifv:2}}) && R.aiMaaOk({u:{tank:4}}, {u:{inf:1}}),
    'the computer: one gun a force at most, never with tanks or IFVs'); }

// ---- 3. the old save
const O = JSON.parse(OLD), FR = O.nations.findIndex(N => N.name === 'France'), UK = O.nations.findIndex(N => N.name === 'United Kingdom');
const deskO = (o, me) => (O.nations.find(N => !N.ai).id === me ? o : o.desks[me]);
{ const NF = O.nations[FR], intU = o => o.armies.reduce((s0, a) => s0 + ((a.u && a.u.int) || 0), 0);
  ok(!O.noInt && intU(O) >= 6 && NF.tech.u_int === 1 && NF.tech.int_g2 === 1 && NF.research.id === 'int_rng' && NF.research2.id === 'u_asf' && O.nations[UK].research.id === 'u_asf' && !O.nations[UK].tech.u_int
    && deskO(O, FR).reports[0].s[FR].lost.int === 2 && deskO(O, FR).repeat[NF.capital] === 'int', 'the fixture is an old save with Interceptors in forces, queues, research (held, running, queued by the computer) and a report', {int:intU(O)}); }
let SAVED = null;
{ const R = load(), api = R.IM.api; ok(api.restore(JSON.parse(OLD)) !== false, 'the old save loads'); const S = R.S, NF = S.nations[FR], NU = S.nations[UK], cap = NF.capital;
  ok(S.noInt === 1, 'it is marked as converted');
  ok(S.armies.every(a => !('int' in a.u) && !('int' in a.w) && !(a.air && a.air.pend && 'int' in a.air.pend)), 'no force holds an Interceptor, none is waiting to join');
  const asfU = o => o.armies.reduce((s0, a) => s0 + ((a.u && a.u.asf) || 0), 0), intU = o => o.armies.reduce((s0, a) => s0 + ((a.u && a.u.int) || 0), 0);
  ok(asfU(S) === asfU(O) + intU(O), 'every Interceptor became an ASF', [asfU(S), asfU(O), intU(O)]);
  { let worst = 0; for (const o of O.armies.filter(a => a.u && a.u.int)){ const a = S.armies.find(x => x.id === o.id); if (!a){ worst = 99; continue; }
      const want = ((o.w && o.w.asf) || 0) + ((o.w && o.w.int) || 0)*10/9; worst = Math.max(worst, Math.abs(a.w.asf - Math.min(a.u.asf*10, want))); }
    ok(worst < 1e-6, 'each wing keeps its share of health (wounds x 10/9)', worst); }
  const W1 = S.armies.find(a => a.id === 1221), W2 = S.armies.find(a => a.id === 1222), W3 = S.armies.find(a => a.id === 1241);
  ok(W1 && W1.u.asf === 3 && near(W1.w.asf, 8.406*10/9, 1e-6), 'the wounded wing: 3 ASFs, wounds 8.406 x 10/9', W1 && [W1.u, W1.w]);
  ok(W2 && W2.u.asf === 2 && W2.fly && W2.fly.kind === 'patrol' && W2.fly.tgt === cap, 'the patrol flies on as ASFs over the same province', W2 && [W2.u, W2.fly]);
  ok(W3 && W3.u.asf === 1 && W3.air.pend && W3.air.pend.asf === 2, 'the two waiting to join the wing join it as ASFs', W3 && W3.air);
  { const Q0 = O.queue[cap].filter(it => it.t === 'int'), Q = S.queue[cap];
    ok(Q.length === O.queue[cap].length && Q.every(it => it.t !== 'int') && Q0.every((it, i) => { const q = Q.filter(x => x.t === 'asf')[i]; return q && q.h === Math.round(it.h*1.2) && q.h0 === Math.round(it.h0*1.2); }),
      'the queued Interceptors are ASF orders, time left and total x 72/60', Q); }
  ok(R.desk(FR).repeat[cap] === 'asf', 'the repeat order repeats ASFs');
  ok(S.nations.every(N => !(N.uSave && N.uSave.t === 'int')) && S.nations[0].uSave && S.nations[0].uSave.t === 'asf', 'a computer saving for an Interceptor saves for an ASF', S.nations[0].uSave);
  ok(S.nations.every(N => !N.rPick || !/^(u_int|int_)/.test(N.rPick.id)), 'no computer research pick names an Interceptor node');
  ok(NF.mk && NF.mk.asf === 3 && !('int' in NF.mk) && NF.eng && NF.eng.t === 'asf' && NF.eng.m === 3, 'the old Mark and the Mark upgrade are the ASF\'s now', [NF.mk, NF.eng]);
  // research
  const T = NF.tech; ok(Object.keys(T).every(id => !/^(u_int|int_)/.test(id)), 'no Interceptor node held', T);
  ok(R.rLevel(FR, 'u_asf') === 1 && R.rLevel(FR, 'asf_fp') === 2 && R.rLevel(FR, 'asf_pr') === 1 && R.rLevel(FR, 'asf_msl') === 1 && R.rLevel(FR, 'asf_rng') === 1 && R.rLevel(FR, 'asf_g2') === 0,
    'research carries over: unlock, Firepower 2 (higher than the ASF\'s 1), Protection 1, Radar-Guided Missiles, Drop Tanks 1; no generation 2',
    ['u_asf', 'asf_fp', 'asf_pr', 'asf_msl', 'asf_rng', 'asf_g2'].map(id => R.rLevel(FR, id)));
  ok(!NF.research && !NF.research2, 'both of France\'s slots are free: Drop Tanks 2 of the Interceptor and the ASF\'s unlock (it has it now) refunded', [NF.research, NF.research2]);
  ok(NU.research && NU.research.id === 'u_asf' && NU.research.h === O.nations[UK].research.h, 'the United Kingdom (no Interceptor) keeps researching the ASF', NU.research);
  for (const N of S.nations) if (O.nations[N.id].tech && O.nations[N.id].tech.u_int && N.id !== FR) ok(R.rLevel(N.id, 'u_asf') === 1, `${N.name}: had the Interceptor, has the ASF`);
  { const c = R.rCost(R.RN.u_asf, 1), K = R.RES_K, want = 196 + 99 + c.cash, got = NF.cash - O.nations[FR].cash;
    ok(got >= want - 1e-6 && got < want + 400, `France gets back $${want}M (Fourth-Generation Interceptor $196M, Drop Tanks 2 $99M, the ASF unlock $${c.cash}M) and goods (or money for those that do not fit)`, {got, want});
    const goods = ['metal', 'elec', 'rare'].map(k => NF[k] - O.nations[FR][k]); ok(goods.every(v => v >= 0), 'no goods taken', goods); }
  // the message, once a seat
  for (const me of [FR, UK]){ const L = R.desk(me).log.filter(l => /^Interceptors are now Air Superiority Fighters\./.test(l.text)); ok(L.length === 1, `${S.nations[me].name}: told once`, L.length); }
  { const t = R.desk(FR).log.find(l => /^Interceptors are now/.test(l.text)).text;
    ok(/8 Interceptors are now Air Superiority Fighters/.test(t) && /2 Interceptors in training/.test(t) && /repeat order/.test(t) && /Firepower 2 carries over/.test(t) && /refunded: .*Fourth-Generation Interceptor/.test(t) && /Drop Tanks 2 \(in progress\)/.test(t) && /You got back \$/.test(t), 'France\'s message says what changed', t);
    const u = R.desk(UK).log.find(l => /^Interceptors are now/.test(l.text)).text; ok(/carries on/.test(u), 'the United Kingdom\'s says its ASF research carries on', u); }
  // the report is untouched (the page shows it: section 6)
  ok(R.desk(FR).reports[0].s[FR].lost.int === 2, 'the old battle report keeps its Interceptors lost');
  // two days of play
  let err = null; try { for (let h = 0; h < 48; h++) api.tick(); } catch (e) { err = e.stack; } ok(!err, 'it plays two days', err);
  ok(S.armies.every(a => !a.u.int), 'no Interceptor comes back (spawned from a queue, a repeat order, a computer pick)');
  SAVED = api.saveJSON(); }
{ const R = load(), api = R.IM.api, d = JSON.parse(SAVED); const before = JSON.stringify(d.nations.map(N => [N.tech, N.cash, N.research, N.research2]));
  ok(api.restore(d) !== false, 'saved and loaded again');
  const S = R.S; ok(JSON.stringify(S.nations.map(N => [N.tech, N.cash, N.research, N.research2])) === before, 'nothing is converted twice (research, money, slots)');
  for (const me of [FR, UK]) ok(R.desk(me).log.filter(l => /^Interceptors are now/.test(l.text)).length <= 1, 'no second message'); }

// ---- 4. broken old saves
{ const d = JSON.parse(OLD), cap = d.nations[FR].capital;
  const A = d.armies.find(a => a.id === 1221); A.u.int = '2'; A.w.int = 99;   // a count as text, more wounds than health
  const B = d.armies.find(a => a.id === 1222); B.u.int = 0; B.w.int = 3;         // none left but wounds
  const C = JSON.parse(JSON.stringify(d.armies.find(a => a.id === 1241))); C.id = 99001; C.u = {int:2}; C.w = {int:1}; C.air = {base:cap, cd:0}; C.fly = {kind:'strike', ph:'out', tgt:cap, t:0.2, hrs:0}; d.armies.push(C);
  d.queue[cap].push({t:'int', h:'x', h0:null});                                    // a broken queue item
  d.nations[FR].rqueue = 'int_g2'; d.nations[FR].tech.int_fp = 9;                  // a queued Interceptor project, a level past the end
  const R = load(), api = R.IM.api; let err = null; try { api.restore(d); for (let h = 0; h < 24; h++) api.tick(); } catch (e) { err = e.stack; }
  const S = R.S; ok(!err, 'a broken old save loads and plays a day', err);
  if (!err){ const a = S.armies.find(x => x.id === 1221), c = S.armies.find(x => x.id === 99001);
    ok(a && a.u.asf === 2 && a.w.asf <= 20 + 1e-9, 'a count as text is read, wounds capped at the wing\'s health', a && [a.u, a.w]);
    ok(!c || (c.u.asf === 2 && Number.isFinite(c.w.asf)), 'a wing out on a strike converts', c && [c.u, c.w]);
    ok(S.armies.every(x => Object.values(x.u).every(Number.isFinite) && Object.values(x.w).every(Number.isFinite)), 'no NaN in any force');
    ok(!S.nations[FR].rqueue || !/^int/.test(S.nations[FR].rqueue), 'a queued Interceptor project is dropped', S.nations[FR].rqueue);
    ok(R.rLevel(FR, 'asf_fp') === 3, 'a level past the end is cut to the ASF\'s top level', R.rLevel(FR, 'asf_fp'));
    ok(S.queue[cap].every(it => it.t !== 'int' && Number.isFinite(+it.h)), 'every queue item is an ASF with a number of hours', S.queue[cap]); } }

// ---- 5. the air duel (tools/air-duel.js, 200 trials; the Interceptor's numbers: the same tool on master cf9edb9 with 'int', 400 trials)
{ const { execFileSync } = require('child_process'), out = path.join(require('os').tmpdir(), 'im-air-duel-' + process.pid + '.json');
  execFileSync('node', [path.join(ROOT, 'tools', 'air-duel.js'), ROOT, 'asf', '200', out], {stdio:'ignore', timeout:600000});
  const D = JSON.parse(fs.readFileSync(out, 'utf8')); fs.unlinkSync(out);
  const g = (K, T, day) => D.find(r => r.K === K && r.T === T && r.day === day);
  const INT = {jet1:3.1, jet10:3.3, heli1:2.7, heli10:4.3};   // attackers' HP lost in one raid against one patrolling Interceptor (master)
  for (const [T, day] of [['jet', 1], ['jet', 10], ['heli', 1], ['heli', 10]]){ const r = g(1, T, day), x = r.ah/INT[T + day];
    ok(x > 1.4 && x < 3.2, `one raid, 2 ${T === 'jet' ? 'Strike Fighters' : 'Attack Helicopters'} on day ${day}: they lose ${r.ah.toFixed(1)} HP to one patrolling ASF, ${x.toFixed(2)}x what the Interceptor took (plan: about 27 against 12 damage a hit)`, r); }
  const j1 = g(1, 'jet', 1); ok(j1.ah/INT.jet1 <= 2.6, 'Strike Fighter raids on day 1 lose at most ~2.3x as much as against the Interceptor (the stop-and-ask line: the owner decides; open question 1 of CHANGES)', j1); }

// ---- 6. the page: the old report and the message
(async () => {
  let chromium = null; try { ({ chromium } = require('playwright')); } catch (e) {}
  const page = path.join(ROOT, '.test', 'page.html');
  if (!chromium || !fs.existsSync(page)) console.log('(page checks skipped: no playwright or no .test/page.html; run tools/mkpage.sh)');
  else { const b = await chromium.launch(), p = await b.newPage({viewport:{width:1440, height:900}}), errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.goto('file://' + page); await p.waitForTimeout(600);
    const r = await p.evaluate(({save, fr}) => { const im = window.__im, ok = im.restore(JSON.parse(save)) !== false; const D = im.rep.desk(fr), R0 = D.reports[0];
      const h = im.rep.html(R0), box = document.createElement('div'); box.innerHTML = h; document.body.appendChild(box);
      const imgs = box.querySelectorAll('.rep-lost img, .rep-lost svg, .rep-lost i, .rep-lost canvas').length, txt = box.innerText; box.remove();
      return {ok, txt, imgs, msg:(D.log.find(l => /^Interceptors are now/.test(l.text)) || {}).text || ''}; }, {save:OLD, fr:FR});
    ok(r.ok && /Interceptor ×2/.test(r.txt) && /Motorized Infantry ×1|×1/.test(r.txt), 'page: the old battle report lists the Interceptors lost by their old name', r.txt.slice(0, 400));
    ok(r.imgs >= 2, 'page: with a picture each (the ASF\'s for the Interceptor)', r.imgs);
    ok(/^Interceptors are now Air Superiority Fighters\./.test(r.msg), 'page: the message is in the seat\'s dispatches', r.msg.slice(0, 120));
    ok(!errs.length, 'page: no errors', errs.slice(0, 5));
    await b.close(); }
  console.log(`${n - bad} of ${n} checks hold${bad ? `; ${bad} FAILED` : ''}`); process.exit(bad ? 1 : 0);
})();
