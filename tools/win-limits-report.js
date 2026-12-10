// Iron Meridian: reads tools/win-limits.js outputs (--json files) and finds, for candidate win limits, the day each game would have ended.
//   node tools/win-limits-report.js a.json b.json ... [--solo 400,450,500] [--f 1.6,2.13,2.67,3.2]
// Solo: the first day any nation's VP reaches the limit. Coalition of k members (2-5; more counts as 5): the first day its VP together reaches
// the limit times f[k]. A game that never reaches it: "-". Also prints the median curve of the best nation, the best hawk and the best coalition.
'use strict';
const fs = require('fs');
const A = process.argv.slice(2), opt = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const files = A.filter((a, i) => a.endsWith('.json') && !(i > 0 && A[i - 1].startsWith('--')));
const SOLO = (opt('solo') || '350,400,450,500,550,600,700').split(',').map(Number), F = [1, 1, ...(opt('f') || '1.6,2.13,2.67,3.2').split(',').map(Number)];
const med = L => { const s = L.slice().sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1)/2)] : null; };
for (const f of files){ const R = JSON.parse(fs.readFileSync(f, 'utf8')), G = R.out;
  console.log(`\n=== ${f}: ${G.length} games, ${R.days} days, ${R.provoke} wars provoked every ${R.every} days${R.hawks && R.hawks.length ? ', hawks ' + R.hawks.join(', ') : ''}${R.coal && R.coal.length ? ', coalitions ' + R.coal.map(c => c.join('+')).join(', ') : ''}`);
  const day1 = (g, test) => { for (const D of g.days) if (D.d > 0 && test(D)) return D.d; return null; };
  console.log('solo limit: the day the first nation reaches it, per game (who)');
  for (const L of SOLO){ const r = G.map(g => { const d = day1(g, D => D.vp.some(v => v >= L)); if (d == null) return '-'; const D = g.days[d], i = D.vp.findIndex(v => v >= L); return `${d} (${g.names[i]})`; });
    console.log(`  ${String(L).padStart(4)}: ${r.join(', ')}`); }
  console.log('coalition limit (solo limit x f[members]): the day the first coalition reaches it, per game (members)');
  for (const L of SOLO){ const r = G.map(g => { for (const D of g.days){ if (!D.d) continue; const b = D.bl.find(B => B.vp >= L*F[Math.min(5, B.m.length)]); if (b) return `${D.d} (${b.m.length}: ${b.m.map(i => g.names[i]).join('+')})`; } return '-'; });
    console.log(`  ${String(L).padStart(4)}: ${r.join(', ')}`); }
  const hw = g => [...new Set(g.hawks || [])];
  console.log('median over games, every 5 days: best nation VP | best hawk VP (+gain) | best coalition VP (members) | best coalition / its limit at 500');
  for (let d = 0; d <= R.days; d += 5){ const row = G.map(g => g.days[d]).filter(Boolean); if (!row.length) continue;
    const bn = med(row.map(D => Math.max(...D.vp))), bh = G[0].hawks && G[0].hawks.length ? med(G.map(g => Math.max(...hw(g).map(n => g.days[d].vp[n])))) : null,
      bg = G[0].hawks && G[0].hawks.length ? med(G.map(g => Math.max(...hw(g).map(n => g.days[d].vp[n] - g.days[0].vp[n])))) : null,
      bc = med(row.map(D => D.bl.length ? Math.max(...D.bl.map(B => B.vp)) : 0)), bcr = med(row.map(D => D.bl.length ? Math.max(...D.bl.map(B => B.vp/(500*F[Math.min(5, B.m.length)]))) : 0));
    console.log(`  day ${String(d).padStart(2)}: ${bn} | ${bh == null ? '-' : `${bh} (+${bg})`} | ${bc} | ${(bcr*100).toFixed(0)}%`); }
  if (G[0].hawks && G[0].hawks.length){ console.log('each hawk, VP on day 0 / 15 / 30 / 45 / last (median over games)');
    for (const n of hw(G[0])){ const at = d => med(G.map(g => (g.days[Math.min(d, g.days.length - 1)] || g.days[g.days.length - 1]).vp[n]));
      console.log(`  ${G[0].names[n].padEnd(16)} ${[0, 15, 30, 45, R.days].map(at).join(' / ')}`); }
    if (G[0].coals && G[0].coals.length) for (const c of G[0].coals){ const at = d => med(G.map(g => c.reduce((s0, m) => s0 + (g.days[Math.min(d, g.days.length - 1)]).vp[m], 0)));
      console.log(`  coalition ${c.map(m => G[0].names[m]).join('+').padEnd(40)} ${[0, 15, 30, 45, R.days].map(at).join(' / ')}`); } } }
