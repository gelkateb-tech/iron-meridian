// Casualty counting (owner 2026-12-09, H1, Step 1f; rules/casualties.js, docs/CASUALTIES-PROPOSAL-1211.md).
//   node .test/casualties.js            the rules in Node: scripted hits, then 10 days of the golden seed with the counting on and off
//   node .test/casualties.js --browser  also the same 10 days in the test page with the counting on, its saves (the record taken out)
//                                       against tools/golden-12345.txt (run tools/mkpage.sh first)
// Checks: a hit counts its share of the unit's men at once; a destroyed unit counts all its men; healing never lowers a total; research
// health changes nothing; the day buckets and the totals add up; the counting changes nothing in the game (the save without the record is the
// same, hour for hour, as a game played with it off); off, nothing is written; the record survives a save and load, an old save starts at 0.
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
globalThis.window = globalThis; require(path.join(ROOT, 'world.js')); require(path.join(ROOT, 'lines.js'));
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), FILES = [...html.matchAll(/<script\s[^>]*\bsrc\s*=\s*"(rules\/[^"]+\.js)"/g)].map(m => m[1]);
const SRC = "'use strict';\n" + FILES.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n') + '\nreturn {IM, get S(){ return S; }, G, CAS, CAS_MEN, UNITS, UT, RNODES, addArmy, setRel, hurt, hitBy, healW, effHP, count, tick, saveJSON, restore, useScenario, st, rGrant, removeEmpty, mcasNation, mcasAll, mcasWars, mcasSides, mcasGone, nationName};';
const checks = [], ok = (k, v, info) => { checks.push([k, !!v]); console.log((v ? 'PASS ' : 'FAIL ') + k + (v ? '' : '  ' + JSON.stringify(info ?? null))); };
const fresh = () => new Function(SRC)();
const hashOf = s => { let h1 = 0x811c9dc5, h2 = 0x1b873593; for (let i = 0; i < s.length; i++){ const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 + c, 0x85ebca6b) ^ (h2 >>> 13); } return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0'); };
const saveHash = R => { const o = JSON.parse(R.saveJSON()); delete o.savedAt; delete o.mcas; return hashOf(JSON.stringify(o)); };

// ---------------- 1. scripted hits on a quiet board ----------------
{ const R = fresh(); R.useScenario('world'); R.IM.api.newGame(77, 0, [0]); const S = R.S; S.started = true; R.CAS.on = true;
  const A = 1, B = 2, C = 3; R.setRel(A, B, 'war', null, A); R.setRel(C, B, 'war', null, C);
  const p = S.owner.findIndex(o => o === B);   // one of B's provinces
  const MEN = R.CAS_MEN, HP = t => R.UNITS[t].hp;
  const nat = n => R.mcasNation(n), raw = () => S.mcas;
  const hitOnce = (a, by, k) => R.hitBy(by, 'battle', () => R.hurt(a, {soft:k, armored:k, air:k, naval:k}, 1));
  // (a) a hit counts its share at once, the unit lives
  const a = R.addArmy(B, p, {inf:3}), e0 = R.effHP(a); hitOnce(a, A, 0.05); const lost = e0 - R.effHP(a);
  ok('a hit that kills nobody counts its share of the men at once', a.u.inf === 3 && lost > 0 && Math.abs(raw().nat[B].all - lost*MEN.inf/HP('inf')) < 1e-9 && nat(B).total === Math.round(lost*80), {u:a.u.inf, lost, n:nat(B)});
  ok('the hit is in the war of B with A, B\'s side, today and since the war began', (() => { const W = R.mcasWars(B, A); return W.length === 1 && W[0].on && W[0][B].total === nat(B).total && W[0][B].today === nat(B).today && W[0][A].total === 0; })(), R.mcasWars(B, A));
  ok('the kind of fire is kept (battle)', nat(B).how.battle === nat(B).total, nat(B).how);
  // (b) healing never lowers the total; a new hit after healing counts again
  const t0 = raw().nat[B].all; R.healW(a, 24); ok('healing restores the unit', a.w.inf === 0, a.w);
  ok('healing never lowers the total', raw().nat[B].all === t0, [raw().nat[B].all, t0]);
  hitOnce(a, A, 0.05); ok('a hit after healing adds again', raw().nat[B].all > t0, [raw().nat[B].all, t0]);
  // (c) a destroyed unit counts all its men: hit it to pieces in small steps (a fresh nation's count)
  const one = (t, n0 = 1) => { const x = R.addArmy(C, p, {[t]:n0}); let k = 0; while (count(x) && k++ < 500) hitOnce(x, B, 0.02); return {x, k}; }, count = R.count;
  for (const t of ['inf', 'tank', 'asf', 'frig', 'carr', 'drone']){ const b0 = (raw().nat[C] || {all:0}).all, r = one(t); const got = raw().nat[C] ? raw().nat[C].all - b0 : 0;
    ok(`a destroyed ${R.UNITS[t].name} counts all its men, ${MEN[t]} (${r.k} hits)`, !count(r.x) && Math.abs(got - MEN[t]) < 1e-6, {got, men:MEN[t], k:r.k}); }
  R.removeEmpty();
  // (d) a stack: 4 infantry destroyed in one big blow and a few small ones count 4 x 800
  { const b0 = raw().nat[C].all, x = R.addArmy(C, p, {inf:4}); hitOnce(x, B, 0.01); hitOnce(x, B, 0.5); while (count(x)) hitOnce(x, B, 0.3); ok('four infantry lost count 3,200', Math.abs(raw().nat[C].all - b0 - 4*MEN.inf) < 1e-6, raw().nat[C].all - b0); }
  // (e) research health (a newer generation) changes nothing: a full unit is still its men
  { const N = S.nations[C], hp0 = R.st(C, 'inf', 'hp'); for (const nd of R.RNODES) if (nd.u === 'inf') R.rGrant(N, nd.id, 9); const hp1 = R.st(C, 'inf', 'hp');
    const b0 = raw().nat[C].all, r = one('inf'); ok(`with research health (${hp0} -> ${hp1}) a destroyed infantry still counts 800`, hp1 > hp0 && Math.abs(raw().nat[C].all - b0 - MEN.inf) < 1e-6, {hp0, hp1, got:raw().nat[C].all - b0}); }
  // (f) shared fire: a Map of nation -> share splits the count between the wars
  { R.setRel(A, 4, 'war', null, 4); const x = R.addArmy(A, p, {tank:1}); const s0 = raw().nat[A] ? raw().nat[A].all : 0; while (count(x)) hitOnce(x, new Map([[B, 0.25], [4, 0.75]]), 0.2);
    const wb = R.mcasWars(A, B)[0], w4 = R.mcasWars(A, 4)[0]; ok('fire shared 1:3 splits a lost tank 30 : 90 between the two wars', wb[A].total === 30 && w4[A].total === 90 && Math.round(raw().nat[A].all - s0) === 120, {wb, w4}); }
  // (g) a coalition war: side [A, C] against [B], summed over its pair wars
  { const sd = R.mcasSides([A, C], [B]), wAB = R.mcasWars(A, B)[0], wCB = R.mcasWars(C, B)[0];
    ok('a coalition war sums its pair wars (both sides)', sd.wars.length === 2 && Math.abs(sd.A.total - (wAB[A].total + wCB[C].total)) <= 1 && Math.abs(sd.B.total - (wAB[B].total + wCB[B].total)) <= 1, {sd, wAB, wCB}); }
  // (h) a hit by nobody (attrition, a storm) counts for the nation only
  { const x = R.addArmy(B, p, {inf:2}), w0 = R.mcasWars(B, A)[0][B].total, n0 = raw().nat[B].all; R.hurt(x, {soft:0.05, armored:0, air:0, naval:0}, 1);
    ok('a hit with no enemy counts for the nation, in no war', raw().nat[B].all > n0 && R.mcasWars(B, A)[0][B].total === w0, null); }
  // (i) a force lost whole (surrender): its health left, against the takers
  { const x = R.addArmy(B, p, {inf:2}); hitOnce(x, A, 0.05); const n0 = raw().nat[B].all, left = R.effHP(x); R.mcasGone(x, A, 'surrender');
    ok('a surrendered force counts the men it had left', Math.abs(raw().nat[B].all - n0 - left*80) < 1e-6 && nat(B).how.surrender === Math.round(left*80), {d:raw().nat[B].all - n0, left}); for (const t of R.UT) x.u[t] = 0; R.removeEmpty(); }
  // (j) the days: today moves to yesterday at the day change, the total stays
  { const before = nat(B); S.hour += 24; const after = nat(B); ok('next day: today 0, yesterday = the day before\'s today, total the same', after.today === 0 && after.yesterday === before.today && after.total === before.total, {before, after});
    const x = R.addArmy(B, p, {inf:1}); hitOnce(x, A, 0.05); const n2 = nat(B); ok('a hit on the new day counts today and in the total', n2.today > 0 && n2.total === Math.round(raw().nat[B].all) && n2.yesterday === before.today, n2);
    S.hour += 48; const n3 = nat(B); ok('two quiet days later: today and yesterday 0, total kept', n3.today === 0 && n3.yesterday === 0 && n3.total === n2.total, n3); }
  // (k) the record survives a save and load; an old save (no record) loads and starts at 0
  { const tot = raw().nat[B].all, js = R.saveJSON(); const R2 = fresh(); R2.CAS.on = true; ok('a save with the record loads, totals kept', R2.restore(JSON.parse(js)) && Math.abs(R2.S.mcas.nat[B].all - tot) < 1e-6, null);
    const old = JSON.parse(js); delete old.mcas; const R3 = fresh(); R3.CAS.on = true; ok('an old save (no record) loads, counters at 0', R3.restore(old) && R3.mcasNation(B).total === 0 && R3.mcasAll().length === 0, null);
    const x = R3.addArmy(B, p, {tank:1}); while (R3.count(x)) R3.hitBy(A, 'battle', () => R3.hurt(x, {soft:0.3, armored:0.3, air:0.3, naval:0.3}, 1)); ok('then counts from 0 (a lost tank: 120)', R3.mcasNation(B).total === 120 && R3.mcasWars(B, A)[0][B].total === 120, R3.mcasNation(B)); }
  // (l) off: nothing counted, nothing written
  { const R4 = fresh(); R4.useScenario('world'); R4.IM.api.newGame(77, 0, [0]); R4.CAS.on = false; R4.setRel(1, 2, 'war', null, 1); const x = R4.addArmy(2, p, {inf:1}); while (R4.count(x)) R4.hitBy(1, 'battle', () => R4.hurt(x, {soft:0.3, armored:0, air:0, naval:0}, 1));
    ok('switched off: no record in the state', R4.S.mcas === undefined && !('mcas' in JSON.parse(R4.saveJSON())), null); }
}

// ---------------- 2. ten days of the golden seed: changes nothing, adds up, sane numbers ----------------
{ const DAYS = 10, SEED = 12345, play = on => { const R = fresh(); R.CAS.on = on; R.useScenario('world'); R.IM.api.newGame(SEED, 0, [0]); R.S.started = true; return R; };
  const Roff = play(false), Ron = play(true), S = () => Ron.S;
  const daySum = {}, warDay = {}; let same = true, firstDiff = null;
  for (let i = 0; i < DAYS*24; i++){ Roff.tick(); Ron.tick();
    if (saveHash(Roff) !== saveHash(Ron) && same){ same = false; firstDiff = S().hour; }
    if (i % 24 === 23 && S().mcas){ const d = Math.floor(S().hour/24), M = S().mcas;   // (the hour is the first of the next day: yesterday is the day just played)
      for (const n in M.nat){ const B = M.nat[n], y = B.d === d ? B.y : B.d === d - 1 ? B.t : 0; daySum[n] = (daySum[n] || 0) + y; }
      for (const k in M.war){ const W = M.war[k]; for (const s of ['A', 'B']){ const B = W[s], y = B.d === d ? B.y : B.d === d - 1 ? B.t : 0; warDay[k + s] = (warDay[k + s] || 0) + y; } } } }
  ok(`counting on changes nothing: the save (record taken out) is the same as a game with it off, every hour of ${DAYS} days`, same && Roff.S.rs === Ron.S.rs && Roff.S.armies.length === Ron.S.armies.length, {firstDiff});
  ok('counting off writes no record', Roff.S.mcas === undefined, null);
  const M = S().mcas || {nat:{}, war:{}}, d = Math.floor(S().hour/24);
  let addUp = true; for (const n in M.nat){ const B = M.nat[n], today = B.d === d ? B.t : 0; if (Math.abs((daySum[n] || 0) + today - B.all) > 1e-6) addUp = false; }
  ok('each nation: the days add up to its total', addUp && Object.keys(M.nat).length > 0, Object.keys(M.nat).length);
  let warUp = true; for (const k in M.war){ const W = M.war[k]; for (const s of ['A', 'B']){ const B = W[s], today = B.d === d ? B.t : 0; if (Math.abs((warDay[k + s] || 0) + today - B.all) > 1e-6) warUp = false; } }
  ok('each war: the days since the war began add up to its totals', warUp, null);
  let howUp = true, warLe = true; for (const n in M.nat){ const B = M.nat[n], h = Object.values(B.how).reduce((x, y) => x + y, 0); if (Math.abs(h - B.all) > 1e-6) howUp = false;
    let w = 0; for (const k in M.war){ const W = M.war[k]; if (String(W.a) === n) w += W.A.all; if (String(W.b) === n) w += W.B.all; } if (w > B.all + 1e-6) warLe = false; }
  ok('each nation: the kinds add up to its total, and its wars never more than it', howUp && warLe, null);
  // sane numbers: every loss is a whole number of men at most the men of the units it had
  const top = Ron.mcasAll().slice(0, 5);
  console.log(`\nAfter ${DAYS} days of seed ${SEED} (the golden game, classic world), the top 5 by men lost since the start (days as the game numbers them):`);
  for (const r of top){ const nm = r.n < 0 ? 'Independents and rebels' : Ron.nationName(r.n), how = Object.entries(r.how).filter(e => e[1] > 0).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${v.toLocaleString('en-US')}`).join(', ');
    console.log(`  ${nm.padEnd(26)} total ${r.total.toLocaleString('en-US').padStart(8)}   day ${d} ${r.yesterday.toLocaleString('en-US').padStart(6)}   day ${d + 1} so far ${String(r.today).padStart(4)}   (${how})`); }
  const wars = Object.values(M.war).map(W => ({W, s:W.A.all + W.B.all})).sort((x, y) => y.s - x.s).slice(0, 5);
  console.log('The five bloodiest wars (each side\'s men lost to the other since the war began):');
  for (const {W} of wars){ const nm = n => n < 0 ? 'Independents/rebels' : Ron.nationName(n); console.log(`  ${(nm(W.a) + ' ' + Math.round(W.A.all).toLocaleString('en-US')).padEnd(30)} / ${nm(W.b)} ${Math.round(W.B.all).toLocaleString('en-US')}   (since day ${Math.floor(W.h0/24) + 1})`); }
  const all = Ron.mcasAll(); ok('numbers look sane: some fighting counted, no total negative or NaN, no nation over 1 million men in 10 days', all.length > 0 && top[0].total > 0 && all.every(r => r.total >= 0 && isFinite(r.total) && r.total < 1e6), top);
}

// ---------------- 3. the browser (--browser): the test page, counting on, against the recorded golden ----------------
(async () => { if (process.argv.includes('--browser')){
  const { chromium } = require('playwright'), b = await chromium.launch(), pg = await b.newPage({viewport:{width:1300, height:820}}), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + path.join(ROOT, '.test', 'page.html')); await pg.waitForTimeout(800);
  if (await pg.locator('#lobby:not([hidden])').count()){ const sk = pg.locator('#lbTip:not([hidden]) [data-lb="tip-skip"]'); if (await sk.count()) await sk.click(); await pg.click('#lbFind'); await pg.click('#lbPlayNow'); await pg.waitForSelector('[data-act="pick"]'); }
  if (await pg.locator('[data-act="pick"]').count()){ await pg.click('[data-act="pick"][data-p="0"]'); await pg.click('[data-act="begin"]'); }
  await pg.click('[data-act="start"]'); await pg.waitForTimeout(300);
  const out = await pg.evaluate(() => { window.__im.cas.on = true; useScenario('world'); newGame(12345, 0, [0]); S.started = true; const sig = [];
    const hash = s => { let h1 = 0x811c9dc5, h2 = 0x1b873593; for (let i = 0; i < s.length; i++){ const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 + c, 0x85ebca6b) ^ (h2 >>> 13); } return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0'); };
    const raw = []; for (let i = 0; i < 240; i++){ tick(); if (i % 24 === 23){ const o = JSON.parse(saveJSON()); delete o.savedAt; const had = 'mcas' in o; raw.push(hash(JSON.stringify(o))); delete o.mcas; sig.push(`day ${String(S.hour/24).padStart(2)}  ${hash(JSON.stringify(o))}  rs ${S.rs}  forces ${S.armies.length}  log ${S.log.length}` + (had ? '' : ' (no record)')); } }
    return {sig, raw, top:window.__im.cas.all().slice(0, 5)}; });
  const G0 = fs.readFileSync(path.join(ROOT, 'tools', 'golden-12345.txt'), 'utf8').split('\n').filter(Boolean);
  ok('browser, counting on: the save without the record matches the golden line for line, 10 days', out.sig.every((l, i) => l === G0[i]), out.sig.map((l, i) => l === G0[i] ? 'same' : l + ' vs ' + G0[i]));
  ok('browser, counting on: with the record in, the hash differs (only because the record is saved)', out.raw.some((h, i) => !G0[i].includes(h)), null);
  console.log(`browser, the hash with the record in: day 1 ${out.raw[0]}, day 10 ${out.raw[9]} (golden: ${G0[0].split(/\s+/)[2]}, ${G0[9].split(/\s+/)[2]})`);
  console.log('browser top 5:', JSON.stringify(out.top.map(r => [r.n, r.total])));
  ok('browser: no page errors', !errs.length, errs.slice(0, 3)); await b.close(); }
  const bad = checks.filter(c => !c[1]); console.log(`\n${checks.length - bad.length}/${checks.length} checks passed`); process.exit(bad.length ? 1 : 0); })();
