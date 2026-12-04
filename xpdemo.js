/* XP AND RANKS PROTOTYPE (docs/XP-RANKS-PROPOSAL.md). Loaded only with ?xpdemo=1 (index.html, next to the ?bake switch); off by default.
   It shows the LOOK only: sample lines at the top of the Dispatches feed, the same lines as toasts once at the start, the rank insignia next to
   the player's name in Diplomacy (the list, the nation page, the profile, with a rank card there) and a sheet of all 30 insignia.
   It reads the game (S, G) and the page's DOM and never writes the game: nothing is saved, no rule runs differently, no XP is counted.
   The real build would make these lines with tell() in the rules and draw them in renderSide; here they are added to the drawn feed after the page
   draws it (a MutationObserver), so the page's own code is untouched. */
(function(){ 'use strict';
const RI = window.RankInsignia; if (!RI) return;
// the demo player: just promoted to Corporal, level 25 (a sample; a real profile would come from localStorage, see the proposal, section h)
const ME = {xp:10480, mil:7120, eco:3360};
ME.level = RI.levelOf(ME.xp); ME.rank = RI.rankOfLevel(ME.level);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const fmt = n => Math.round(n).toLocaleString('en-US');

const css = `
.log .ev.xp{border-left-color:#e8b93a} .toast.xp::before{background:#e8b93a; box-shadow:0 0 8px rgba(232,185,58,.6)}
.log .ev.promo{border-left-color:#e8b93a; background:linear-gradient(90deg, rgba(232,185,58,.16), rgba(232,185,58,0) 70%)}
.toast.promo{background:linear-gradient(90deg, rgba(232,185,58,.22), rgba(232,185,58,0) 75%), var(--pnl, #3d4245)} .toast.promo::before{background:#e8b93a; box-shadow:0 0 10px rgba(232,185,58,.75)}
.xpt{display:inline-flex; align-items:center; justify-content:center; min-width:22px; height:15px; margin:0 6px 0 0; padding:0 4px; border-radius:4px; vertical-align:-2px;
  font:800 9.5px/1 var(--body, system-ui); letter-spacing:.02em; color:#2b1d03; background:linear-gradient(180deg, #fff1a6, #f3c241 45%, #c98a19); box-shadow:0 0 0 1.2px #14213b, inset 0 1px 0 rgba(255,255,255,.7)}
.log .ev .rk-ins, .toast .rk-ins{width:18px; height:18px; margin:-2px 6px -4px 0; vertical-align:-3px}
.log .ev.promo .rk-ins, .toast.promo .rk-ins{width:24px; height:24px; margin:-5px 7px -7px 0}
.log .ev.promo b, .toast.promo b{color:#ffe08a}
.xpd-open{grid-template-columns:auto 1fr!important} .xpd-open span{color:var(--accent, #4fd0de)}
.rk-nm{width:16px; height:16px; vertical-align:-3px; margin:0 4px 0 2px; flex:0 0 auto}
.dp-pn .rk-nm, .dp-prof .rk-nm{width:22px; height:22px; vertical-align:-5px; margin-right:6px}
.xpd-card{display:grid; grid-template-columns:auto 1fr; gap:4px 12px; align-items:center}
.xpd-card img{grid-row:span 3}
.xpd-card .bar{height:7px; border-radius:4px; background:rgba(255,255,255,.12); overflow:hidden} .xpd-card .bar i{display:block; height:100%; background:linear-gradient(90deg, #f3c241, #ffe08a)}
.xpd-card small{opacity:.75}
#xpd-sheet{position:fixed; inset:0; z-index:9999; background:rgba(8,12,16,.72); display:flex; align-items:center; justify-content:center; padding:12px}
#xpd-sheet .box{background:#2f363b; color:#e7edf0; border-radius:10px; box-shadow:0 20px 60px rgba(0,0,0,.6); max-width:1180px; width:100%; max-height:100%; overflow:auto; padding:14px 16px 16px; font:13px/1.35 var(--body, system-ui)}
#xpd-sheet h2{margin:0 0 2px; font-size:17px} #xpd-sheet p{margin:0 0 10px; opacity:.75; font-size:12px}
#xpd-sheet .x{float:right; background:none; border:0; color:#fff; font-size:22px; cursor:pointer; line-height:1}
#xpd-sheet .g{display:grid; grid-template-columns:repeat(auto-fill, minmax(230px, 1fr)); gap:8px; min-width:0}
#xpd-sheet .c{display:flex; align-items:center; gap:7px; background:#3a4247; border-radius:7px; padding:6px 10px 6px 8px} #xpd-sheet .c span{min-width:0; flex:1 1 auto}
#xpd-sheet .c.me{box-shadow:0 0 0 2px #e8b93a}
#xpd-sheet .c b{display:block; font-size:12px} #xpd-sheet .c small{opacity:.7; font-size:11px}
#xpd-sheet .lt{background:#e8ecef; color:#1d262c}
/* phones: the toast column runs the full map width (index.html, max-width 480px) and its right end would sit under the map rail (home, reports,
   army and theme buttons, the red badge), hiding words. The demo's toasts stop short of the rail; the real build needs the same for every toast */
@media (max-width: 480px){ .toast.xpd{margin-right:var(--xpd-rail, 54px)} }
@media (max-width: 520px){ #xpd-sheet{padding:6px} #xpd-sheet .g{grid-template-columns:repeat(3, minmax(0, 1fr)); gap:5px} #xpd-sheet .c{flex-wrap:wrap; justify-content:center; text-align:center; gap:4px; padding:6px 3px} #xpd-sheet .c img:nth-of-type(1){width:40px; height:40px} #xpd-sheet .c span{width:100%} #xpd-sheet .c b{font-size:11px} #xpd-sheet .c small{font-size:10px} #xpd-sheet .box{padding:10px 8px} }
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

// names from the game in progress: the player's capital, a neighbour's province and city (so the lines read like the real ones)
function places(){ const out = {home:'Warsaw', front:'Lodz', near:'Poznan', foe:'Poland', day:12};
  try { if (!S || !G || !S.nations) return out; const me = S.nations.find(N => !N.ai) || S.nations[0], n = me.id, cap = G.P[me.capital];
    out.home = cap.cityName || cap.name; out.day = Math.floor((S.hour || 0)/24) + 1;
    const mine = G.P.filter(P => !P.sea && S.owner[P.id] === n), edge = mine.find(P => P.nbs.some(v => S.owner[v] >= 0 && S.owner[v] !== n && !G.P[v].sea));
    if (edge){ const foes = edge.nbs.filter(q => S.owner[q] >= 0 && S.owner[q] !== n && !G.P[q].sea), v = foes[0], o = S.owner[v];
      out.front = G.P[v].cityName || G.P[v].name; out.foe = S.nations[o].name;
      const w = G.P.find(P => !P.sea && S.owner[P.id] === o && P.id !== v && P.nbs.includes(v)); out.near = w ? w.cityName || w.name : out.front; }
  } catch (e) {} return out; }

const XP = () => '<span class="xpt">XP</span>';
function lines(){ const P = places(), d = Math.max(2, P.day), lv = ME.level, rk = ME.rank;
  return [   // newest first, as the feed runs
    {k:'promo', d, html:`${RI.img(rk.i, 24)}<b>Promoted to ${esc(rk.name)}</b>`, text:`Promoted to ${rk.name}`},
    {k:'xp', d, html:`${RI.img(rk.i, 18)}Level ${lv} reached`, text:`Level ${lv} reached`},
    {k:'xp', d, html:`${XP()}+30 XP for defeating enemy Motorized Infantry ×6, Main Battle Tank ×2, Mobile Artillery in ${esc(P.front)}`, text:`+30 XP for defeating enemy Motorized Infantry ×6, Main Battle Tank ×2, Mobile Artillery in ${P.front}`},
    {k:'good', d, html:`<b>Battle won in ${esc(P.front)}</b> after 6 h: you lost 2 units, they lost 9. Tap for the report.`, text:`Battle won in ${P.front} after 6 h: you lost 2 units, they lost 9.`},
    {k:'xp', d, html:`${XP()}+14 XP for defeating enemy Attack Helicopter, Frigate near ${esc(P.near)} (air strikes)`, text:`+14 XP for defeating enemy Attack Helicopter, Frigate near ${P.near}`},
    {k:'bad', d, html:`<b>Force lost in ${esc(P.near)}</b>: 2nd Armoured Group (4 units).`, text:`Force lost in ${P.near}: 2nd Armoured Group (4 units).`},
    {k:'xp', d:d - 1, html:`${XP()}+5 XP for building Army Base II in ${esc(P.home)}`, text:`+5 XP for building Army Base II in ${P.home}`},
  ]; }
const evHTML = L => `<div class="ev ${L.k === 'promo' ? 'xp promo' : L.k} xpd"><time>D${L.d}</time><span>${L.html}</span></div>`;

// the feed: our lines go right after the Meridian Herald card, with one more line that opens the insignia sheet
function feed(){ const log = document.getElementById('log'); if (!log || log.querySelector('.xpd')) return;
  const html = `<button class="ev info xpd xpd-open" data-xpd="sheet"><time>XP</time><span>XP demo: open the 30 rank insignia</span></button>` + lines().map(evHTML).join('');
  const herald = log.querySelector('[data-act="paper-open"]'); if (herald) herald.insertAdjacentHTML('afterend', html); else log.insertAdjacentHTML('afterbegin', html); }

// the toasts: the same lines, one after another, once (as they would pop during play)
let toasted = false;
function toastOne(l){ const box = document.getElementById('toasts'); if (!box) return; const el = document.createElement('button');
  el.className = 'toast ' + (l.k === 'promo' ? 'xp promo' : l.k) + ' xpd'; el.innerHTML = '<span>' + l.html + '</span>'; box.prepend(el);
  [...box.children].filter(c => !c.classList.contains('out')).slice(2).forEach(out); setTimeout(() => out(el), 4500); }
function toasts(){ if (toasted) return; toasted = true; lines().reverse().forEach((l, i) => setTimeout(() => toastOne(l), 1200 + i*1700)); }
function out(el){ if (!el.isConnected || el.classList.contains('out')) return; el.classList.add('out'); setTimeout(() => el.remove(), 230); }

// Diplomacy: the insignia before the person's name (your row, your nation page, your profile) and a rank card on your profile
function diplo(){ const sh = document.getElementById('sheet'); if (!sh) return;
  for (const nm of sh.querySelectorAll('.dp-row.you .dp-nt')) if (!nm.previousElementSibling || !nm.previousElementSibling.classList.contains('rk-nm')) nm.insertAdjacentHTML('beforebegin', RI.img(ME.rank.i, 16, 'rk-nm', `${ME.rank.name} · level ${ME.level}`));
  // (other people's rows: the same insignia from their profile; in a single-player game every other row is a computer leader, who has no rank)
  const prof = sh.querySelector('.dp-prof'); const own = sh.querySelector('#dp-me-name');
  if (prof && own){ const b = prof.querySelector('b'); if (b && !b.querySelector('.rk-nm')) b.insertAdjacentHTML('afterbegin', RI.img(ME.rank.i, 22, 'rk-nm'));
    if (!sh.querySelector('.xpd-card')){ const a = RI.levelXP(ME.level), z = RI.levelXP(ME.level + 1), pc = Math.max(0, Math.min(100, (ME.xp - a)/(z - a)*100)), nx = RI.rankOfLevel(ME.rank.hi + 1);
      prof.insertAdjacentHTML('afterend', `<div class="dp-card xpd-card">${RI.img(ME.rank.i, 56, 'rk-big')}<div><b>${esc(ME.rank.name)}</b> · level ${ME.level} · ${fmt(ME.xp)} XP</div>
        <div class="bar"><i style="width:${pc.toFixed(1)}%"></i></div><small>${fmt(z - ME.xp)} XP to level ${ME.level + 1} · ${nx.name} at ${fmt(nx.xp)} XP · military ${fmt(ME.mil)}, economic ${fmt(ME.eco)} · kept across games</small></div>`); } }
  // (another person's nation page shows their insignia the same way, before the name in its header; your own row opens your profile, and a
  // computer nation's page shows its leader, who has no rank)
}

// the sheet of all 30 insignia (64, 24 and 16 px; on a light card too)
function sheet(){ if (document.getElementById('xpd-sheet')) return; const d = document.createElement('div'); d.id = 'xpd-sheet';
  d.innerHTML = `<div class="box"><button class="x" data-xpd="close" aria-label="Close">×</button><h2>Rank insignia (proposal)</h2><p>All 30 ranks at 48, 24 and 16 px, drawn in code. Your demo rank is outlined. The last card shows a few on a light background.</p><div class="g">` +
    RI.RANKS.map(r => `<div class="c${r.i === ME.rank.i ? ' me' : ''}">${RI.img(r.i, 48)}${RI.img(r.i, 24)}${RI.img(r.i, 16)}<span><b>${r.i + 1}. ${esc(r.name)}</b><small>Lv ${r.lo === r.hi ? r.lo : r.lo + '-' + r.hi} · ${fmt(r.xp)} XP</small></span></div>`).join('') +
    `<div class="c lt">${[0, 8, 13, 16, 20, 23, 27, 29].map(i => RI.img(i, 16)).join('')}</div></div></div>`;
  d.addEventListener('click', e => { if (e.target === d || (e.target.closest && e.target.closest('[data-xpd="close"]'))) d.remove(); });
  document.body.appendChild(d); }
// (no data-act on the demo's buttons: the page's own click handler does not see them)
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-xpd="sheet"]'); if (b){ e.stopPropagation(); sheet(); } }, true);

// (the start screen plays a game of its own behind it: wait for the player's game, the start screen gone)
function sync(){ try { if (!S || !S.started || [...document.querySelectorAll('[data-act="pick"], [data-act="start"]')].some(e => e.offsetParent)) return; feed(); diplo(); toasts(); } catch (e) {} }
function start(){ const mo = new MutationObserver(() => { if (start.q) return; start.q = requestAnimationFrame(() => { start.q = 0; sync(); }); });
  mo.observe(document.body, {childList:true, subtree:true});
  if (/[?&]xpsheet=1\b/.test(location.search)) sheet(); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
window.XpDemo = {ME, lines, sheet, toast:i => toastOne(lines()[i])};
})();
