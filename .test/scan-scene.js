// SCAN LOOK scene (docs/SCAN-LOOK.md), shared by .test/scan-look.js (the checks) and .test/scan-shots.js (screenshots and the clip).
// France plays, at war with Germany. Every scanning unit of the proposal is put on its mission over or near France (rules state set
// directly, as other tests do; the game is paused): an AWACS orbit over Burgundy, a Recon UAV watching over Hesse, a Maritime Patrol
// Aircraft hunting in the Bay of Biscay, an Air Superiority Fighter patrol over the Ardennes, a Strike Fighter patrol over Alsace, an
// Interceptor patrol over Provence, a Mobile SAM by Paris, a fleet (2 frigates, a cruiser, an attack submarine) in the Channel, a lone
// submarine in the Gulf of Lion, and a Recon Vehicle force by Lille where the build has the unit (branch recon-vehicle). Enemy (German)
// forces stand inside the ranges, and an enemy fleet sails in the North Sea.
//   const scene = require('./scan-scene.js'); const sc = await scene.open(p, url); ... sc.ids.sam etc.
const pickNation = require('./pick-nation.js');
async function open(p, url){
  await p.goto(url); await p.waitForSelector('[data-act="pick"]', { timeout: 90000 }); await p.waitForTimeout(600);
  await pickNation(p, 'France'); await p.click('[data-act="begin"]'); await p.click('[data-act="start"]');
  await p.waitForFunction(() => window.__im && window.__im.S && !window.__im.camFly, null, { timeout: 90000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => { const k = document.querySelector('[data-act="tip-skip"]'); if (k) k.click(); document.querySelectorAll('.toast').forEach(t => t.remove()); });
  return p.evaluate(() => { const im = window.__im, S = im.S, G = im.G, me = 0;   // (the player is nation 0)
    S.speed = 0; const E = S.nations.findIndex(N => N.name === 'Germany'); if (!im.fix.atWar(me, E)) im.fix.declareWar(me, E);
    const prov = (lon, lat, sea) => { const [x, y] = im.wx.at(lon, lat); let best = -1, bd = 1e9; for (const P of G.P){ if (!!P.sea !== !!sea) continue; const d = Math.hypot(P.x - x, P.y - y); if (d < bd){ bd = d; best = P.id; } } return best; };
    const cap = S.nations[me].capital, ids = {}, put = (k, p, u, fly) => { const a = im.addArmy(me, p, u); a.tag = 'scan'; if (fly){ a.air = { base: cap, cd: 0 }; a.fly = Object.assign({ t: 0, hrs: 9999 }, fly); } ids[k] = a.id; return a; };
    put('awacs', cap, { awacs: 1 }, { tgt: prov(4.6, 47.2), kind: 'orbit', ph: 'over' });
    put('drone', cap, { drone: 2 }, { tgt: prov(9.0, 50.6), kind: 'recon', ph: 'over', salvo: 0, h0: 12 });
    put('mpa', cap, { mpa: 1 }, { tgt: prov(-5.5, 46.0, true), kind: 'hunt', ph: 'over', nx: 0 });
    put('asf', cap, { asf: 3 }, { tgt: prov(5.2, 49.9), kind: 'patrol', ph: 'patrol' });
    put('jet', cap, { jet: 3 }, { tgt: prov(7.4, 48.3), kind: 'patrol', ph: 'patrol' });
    put('int', cap, { int: 2 }, { tgt: prov(5.6, 43.7), kind: 'patrol', ph: 'patrol' });
    put('sam', prov(2.9, 48.6), { sam: 2, inf: 2 });
    put('fleet', prov(-1.2, 50.2, true), { frig: 2, crui: 1, sub: 1 });
    put('sub', prov(4.4, 42.4, true), { sub: 2 });
    if (UNITS.rcn) put('rcn', prov(3.1, 50.4), { rcn: 2, inf: 1 });
    // a plain force (no scanner) and a fleet in port: nothing is drawn for them
    put('plain', prov(1.0, 47.4), { inf: 3 });
    const port = G.P.find(P => !P.sea && S.owner[P.id] === me && P.city && P.nbs.some(q => G.P[q].sea)); if (port) put('port', port.id, { frig: 1 });
    // enemies inside the ranges (German forces by the border, under the UAV and the AWACS, a fleet in the North Sea, one in the Channel)
    const foe = (p, u) => { const a = im.addArmy(E, p, u); a.tag = 'scanfoe'; return a.id; };
    ids.foes = [foe(prov(8.2, 49.6), { inf: 3, tank: 1 }), foe(prov(9.4, 50.3), { inf: 2 }), foe(prov(6.9, 49.3), { tank: 2 }), foe(prov(3.5, 53.8, true), { frig: 2 }), foe(prov(0.2, 50.6, true), { sub: 1 }), foe(prov(8.4, 48.0), { sam: 1 })];
    // an enemy scanner (a German SAM in Baden, a German AWACS orbiting): never drawn
    { const ea = im.addArmy(E, S.nations[E].capital, { awacs: 1 }); ea.tag = 'scanfoe'; ea.air = { base: S.nations[E].capital, cd: 0 }; ea.fly = { tgt: prov(8.8, 49.2), kind: 'orbit', ph: 'over', t: 0, hrs: 9999 }; ids.foeAwacs = ea.id; }
    visCache = null; im.clearSel && im.clearSel(); im.redraw && im.redraw(0);
    const at = k => { const a = S.armies.find(q => q.id === ids[k]); if (!a) return null; const T = a.fly ? G.P[a.fly.tgt] : null; const [x, y] = T ? [T.x, T.y] : im.armyPos(a); return [x, y]; };
    const pts = {}; for (const k of Object.keys(ids)) if (k !== 'foes') pts[k] = at(k);
    return { me, E, cap, ids, pts, rcn: !!UNITS.rcn, centre: im.wx.at(2.6, 47.6) }; }); }
// the camera: centre on world point (x, y) at hexPx h (play zoom: 44 desktop, 34 phone; closest 240), and wait for the map to settle
async function cam(p, x, y, h){ await p.evaluate(({ x, y, h }) => { window.__im.v3c.centerOn(x, y, h/12); window.__im.redraw(0); }, { x, y, h });
  await p.waitForTimeout(300); await p.waitForFunction(() => !window.__im.mapBusy || !window.__im.mapBusy(), null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(400); }
module.exports = { open, cam };
