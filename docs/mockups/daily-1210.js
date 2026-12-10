// Mockup source for proposal f (daily login): drawn into the lobby test page by a Playwright script.
// Daily login reward mockup (proposal f, E5). Injected into the real lobby page (im-main/.test/page.html) by dailyshot.js,
// so the main menu behind it is the game's own. Style copied from the store mockup: steel frames, teal inner line, our gold pictures.
// window.drMock(state, phone): state = 'menu' | 'open' | 'claimed' | 'missed'
(function(){
const ART = '../../assets/art/';
const CSS = `
.dr-strip{position:relative;margin:8px var(--lbpad) 6px;border-radius:10px;padding:2px;background:linear-gradient(160deg,#9fb2c4 0%,#56697d 18%,#2c3a4a 55%,#4b5f73 100%);box-shadow:0 3px 10px rgba(0,0,0,.5)}
.dr-strip .in{display:flex;align-items:center;gap:10px;height:54px;padding:0 8px 0 8px;border-radius:8px;background:radial-gradient(ellipse at 12% 50%,rgba(243,198,74,.16),rgba(0,0,0,0) 45%),linear-gradient(180deg,#1f3140,#12202a 70%,#0e1820);box-shadow:inset 0 0 0 1.5px rgba(79,208,222,.55),inset 0 0 0 3px rgba(10,18,24,.9)}
.dr-ic{position:relative;flex:none;width:40px;height:40px;border-radius:8px;display:grid;place-items:center;background:linear-gradient(180deg,#3a2f12,#21190a);box-shadow:inset 0 0 0 1.5px #c9962a}
.dr-ic img{width:30px} .dr-dot{position:absolute;top:-4px;right:-4px;width:12px;height:12px;border-radius:50%;background:#e0453a;box-shadow:0 0 0 2px #0e1820,0 0 8px #e0453a}
.dr-tx{flex:1;min-width:0;line-height:1.1} .dr-tx b{display:block;font:800 16px/1 var(--display);letter-spacing:.08em;text-transform:uppercase;color:#fff}
.dr-tx small{display:block;margin-top:4px;font:600 11.5px/1 var(--body);color:#b9c8cd;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} .dr-tx small em{font-style:normal;color:#ffd96b}
.dr-pips{display:flex;gap:4px;align-items:center;flex:none} .dr-pips i{width:11px;height:11px;border-radius:2px;background:#22313a;box-shadow:inset 0 0 0 1px #4b5f6d}
.dr-pips i.d{background:linear-gradient(180deg,#9ff0f7,#3fb3c2);box-shadow:none} .dr-pips i.t{background:linear-gradient(180deg,#ffe592,#e3ad35);box-shadow:0 0 7px rgba(255,210,90,.8)}
.dr-pips i.s{width:15px;height:15px;box-shadow:inset 0 0 0 1.5px #d6a43a}
.dr-go,#lobby .dr-go{flex:none;height:38px;padding:0 14px;border:0;border-radius:7px;font:800 16px/1 var(--display);letter-spacing:.08em;color:#2b2310;background:linear-gradient(180deg,#ffe592,#e3ad35 55%,#c48e22);box-shadow:inset 0 1px 0 #fff7d6,0 2px 6px rgba(0,0,0,.5)}
.dr-nx{flex:none;font:600 12px/1.15 var(--body);color:#9fb3ba;text-align:right} .dr-nx b{display:block;font:700 14px/1 var(--body);color:#dfe8eb;font-variant-numeric:tabular-nums}
.dr-tag{position:fixed;z-index:99999;font:600 10px/1 var(--body);color:#ffcf6b;background:rgba(0,0,0,.7);padding:4px 7px;border-radius:4px;letter-spacing:.06em}
.dr-hl{outline:2px dashed #ffcf6b;outline-offset:3px}
/* the pop-up */
.dr-dim{position:fixed;inset:0;z-index:9000;background:rgba(3,6,8,.72);display:grid;place-items:center;padding:12px}
.dr-card{position:relative;width:780px;max-width:100%;border-radius:14px;padding:3px;background:linear-gradient(160deg,#9fb2c4 0%,#56697d 18%,#2c3a4a 55%,#4b5f73 100%);box-shadow:0 10px 40px rgba(0,0,0,.7)}
.dr-card>.in{border-radius:11px;overflow:hidden;background:radial-gradient(ellipse at 50% 55%,rgba(79,208,222,.12),rgba(79,208,222,0) 60%),linear-gradient(180deg,#1b2a34,#0f1a21);box-shadow:inset 0 0 0 1.5px rgba(79,208,222,.55),inset 0 0 0 3px rgba(10,18,24,.9)}
.dr-head{position:relative;height:84px;background:url(${ART}lb-menu-banner.webp) center 40%/cover}
.dr-head:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,13,17,.95) 0,rgba(8,13,17,.7) 45%,rgba(8,13,17,.35) 100%),linear-gradient(0deg,#16242d 0,rgba(22,36,45,0) 40%)}
.dr-head h2{position:absolute;z-index:1;left:22px;top:18px;margin:0;font:800 32px/1 var(--display);letter-spacing:.08em;color:#fff}
.dr-head p{position:absolute;z-index:1;left:23px;top:54px;margin:0;font:600 13.5px/1 var(--body);color:#b9c8cd} .dr-head p b{color:#9ff0f7}
.dr-x{position:absolute;z-index:2;top:12px;right:12px;width:32px;height:32px;border-radius:50%;background:rgba(0,0,0,.55);box-shadow:inset 0 0 0 1px rgba(255,255,255,.3);display:grid;place-items:center;font:600 19px/1 var(--body);color:#fff}
.dr-miss{display:flex;gap:10px;align-items:center;margin:12px 18px 0;padding:9px 12px;border-radius:8px;background:linear-gradient(90deg,rgba(233,162,59,.22),rgba(233,162,59,.08));box-shadow:inset 0 0 0 1px rgba(233,162,59,.55);font:500 13.5px/1.3 var(--body);color:#f3e2c2}
.dr-miss i{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:#e9a23b;color:#1c1306;font:800 16px/1 var(--display);font-style:normal} .dr-miss b{color:#ffd28a}
.dr-grid{display:grid;grid-template-columns:repeat(6,1fr) 1.45fr;gap:9px;padding:16px 18px 6px}
.dr-t{position:relative;border-radius:10px;padding:2px;background:linear-gradient(160deg,#7d93a8,#3a4b5e 40%,#56697d)}
.dr-t .ti{height:154px;border-radius:8px;display:flex;flex-direction:column;align-items:center;padding:15px 4px 8px;background:linear-gradient(180deg,#1f3140,#12202a 70%,#0e1820);box-shadow:inset 0 0 0 1px rgba(79,208,222,.35)}
.dr-t .dl{font:700 11.5px/1 var(--body);letter-spacing:.14em;color:#9fb3ba}
.dr-t .pc{flex:1;min-height:0;width:100%;display:grid;place-items:center} .dr-t .pc img{max-width:84%;max-height:66px;object-fit:contain;filter:drop-shadow(0 6px 8px rgba(0,0,0,.55))}
.dr-t .am{font:800 21px/1 var(--display);letter-spacing:.03em;color:#ffd96b;text-shadow:0 2px 0 rgba(0,0,0,.6)}
.dr-t.done .ti{background:linear-gradient(180deg,#16232c,#0e171d)} .dr-t.done .pc,.dr-t.done .am,.dr-t.done .dl{opacity:.42}
.dr-ok{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(180deg,#9ff0f7,#2f9fae);box-shadow:0 0 0 3px rgba(10,20,26,.9),0 0 14px rgba(79,208,222,.6)}
.dr-t.today{background:linear-gradient(160deg,#fff1b8,#e3ad35 35%,#8a6418 70%,#f3c64a);box-shadow:0 0 18px rgba(255,205,90,.55)}
.dr-t.today .ti{background:radial-gradient(ellipse at 50% 45%,rgba(255,205,90,.28),rgba(0,0,0,0) 65%),linear-gradient(180deg,#2b2a1c,#171b16);box-shadow:inset 0 0 0 1.5px rgba(255,230,150,.7)} .dr-t.today .dl{color:#ffe9a6}
.dr-t.d7{background:linear-gradient(160deg,#ffe9a6,#b8861f 30%,#4a3a12 60%,#d6a43a)} .dr-t.d7 .ti{background:radial-gradient(ellipse at 50% 45%,rgba(255,205,90,.2),rgba(0,0,0,0) 60%),linear-gradient(180deg,#26241a,#141713)}
.dr-t.d7 .pc img{max-height:86px} .dr-t.d7 .am{font-size:27px}
.dr-bonus{position:absolute;top:-9px;left:50%;transform:translateX(-50%);z-index:2;white-space:nowrap;font:800 11.5px/1 var(--display);letter-spacing:.12em;color:#1c1306;padding:4px 10px;border-radius:5px;background:linear-gradient(180deg,#ffe9a6,#e3ad35);box-shadow:inset 0 1px 0 #fff7d6,0 2px 5px rgba(0,0,0,.6)}
.dr-now{position:absolute;top:-9px;left:50%;transform:translateX(-50%);z-index:2;white-space:nowrap;font:800 11.5px/1 var(--display);letter-spacing:.12em;color:#0b2a30;padding:4px 9px;border-radius:5px;background:linear-gradient(180deg,#c9f6fb,#4fd0de);box-shadow:0 2px 5px rgba(0,0,0,.6)}
.dr-plus{position:absolute;right:6px;top:6px;font:800 14px/1 var(--display);color:#9ff0f7}
.dr-info{display:flex;justify-content:space-between;gap:16px;padding:6px 20px 2px;font:500 12.5px/1.35 var(--body);color:#9fb3ba} .dr-info b{color:#dfe8eb;font-weight:600}
.dr-btns{display:flex;flex-direction:column;align-items:center;padding:12px 18px 16px}
.dr-claim{display:flex;align-items:center;justify-content:center;gap:10px;width:380px;max-width:100%;height:52px;border:0;border-radius:9px;font:800 23px/1 var(--display);letter-spacing:.08em;color:#2b2310;background:linear-gradient(180deg,#ffe592,#e3ad35 55%,#c48e22);box-shadow:inset 0 1px 0 #fff7d6,0 3px 10px rgba(0,0,0,.55),0 0 22px rgba(255,205,90,.35)}
.dr-claim img{width:34px}
.dr-claim.off{color:#c9d6da;background:linear-gradient(180deg,#3b5563,#273b46);box-shadow:inset 0 0 0 1.5px #6f879a;font-size:19px}
.dr-btns small{margin-top:7px;font:500 12px/1.2 var(--body);color:#8fa4ab} .dr-btns small b{color:#ffd96b}
.dr-fly{position:fixed;z-index:9100;font:800 22px/1 var(--display);color:#ffe08a;text-shadow:0 2px 0 #000,0 0 12px rgba(255,200,90,.8)}
/* phone */
.dr-ph .dr-card{width:366px} .dr-ph .dr-head{height:72px} .dr-ph .dr-head h2{font-size:26px;left:16px;top:15px} .dr-ph .dr-head p{left:17px;top:46px;font-size:12.5px}
.dr-ph .dr-grid{grid-template-columns:repeat(4,1fr);gap:8px 7px;padding:14px 12px 4px} .dr-ph .dr-t.d7{grid-column:span 2}
.dr-ph .dr-t .ti{height:116px;padding:14px 2px 7px} .dr-ph .dr-t .pc img{max-height:44px} .dr-ph .dr-t .am{font-size:17px} .dr-ph .dr-t.d7 .am{font-size:22px} .dr-ph .dr-t.d7 .pc img{max-height:56px}
.dr-ph .dr-t .dl{font-size:10px;letter-spacing:.1em} .dr-ph .dr-ok{width:30px;height:30px}
.dr-ph .dr-info{flex-direction:column;gap:3px;padding:6px 14px 0;font-size:11.5px} .dr-ph .dr-miss{margin:10px 12px 0;font-size:12px}
.dr-ph .dr-claim{height:48px;font-size:20px} .dr-ph .dr-btns{padding:10px 12px 14px}
.dr-ph .dr-strip .in{gap:8px;padding:0 6px} .dr-ph .dr-tx b{font-size:14.5px} .dr-ph .dr-go{padding:0 11px;font-size:15px} .dr-ph .dr-pips{gap:3px} .dr-ph .dr-pips i{width:8px;height:8px} .dr-ph .dr-pips i.s{width:11px;height:11px} .dr-ph .dr-tx small{font-size:11px}
`;
const DAYS = [500, 500, 750, 750, 1000, 1000, 2500], PIC = [1, 1, 2, 2, 3, 3, 4];
const fmt = n => n.toLocaleString('en-US');
const check = '<svg width="20" height="20" viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9" fill="none" stroke="#06262b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function tiles(done, today, claimedToday){
  return DAYS.map((g, i) => { const d = i + 1, isDone = d <= done || (claimedToday && d === today), isToday = d === today && !claimedToday;
    const cls = ['dr-t', d === 7 ? 'd7' : '', isDone ? 'done' : '', isToday ? 'today' : ''].join(' ');
    return `<div class="${cls}">${d === 7 && !isToday ? '<span class="dr-bonus">BONUS</span>' : ''}${isToday ? '<span class="dr-now">TODAY</span>' : ''}<div class="ti"><div class="dl">DAY ${d}</div><div class="pc"><img src="${ART}lb-gold-${PIC[i]}.webp"></div><div class="am">${fmt(g)}</div></div>${isDone ? `<span class="dr-ok">${check}</span>` : ''}</div>`; }).join(''); }
function strip(state){
  const S = {menu:[2, 3, false], open:[2, 3, false], claimed:[3, 4, true], after:[3, 4, true], missed:[4, 5, false]}[state];
  const [done, today, claimed] = S, pips = DAYS.map((g, i) => `<i class="${i + 1 <= done ? 'd' : i + 1 === today && !claimed ? 't' : ''} ${i === 6 ? 's' : ''}"></i>`).join('');
  return `<section class="dr-strip" id="drStrip"><div class="in"><span class="dr-ic"><img src="${ART}res-gold-x.g2.webp">${claimed ? '' : '<i class="dr-dot"></i>'}</span>
    <div class="dr-tx"><b>Daily reward</b><small>${claimed ? 'Day 3 claimed · day 4 tomorrow' : `Day ${today} of 7 · <em>${fmt(DAYS[today - 1])} gold</em>`}</small></div>
    <span class="dr-pips">${pips}</span>${claimed ? '<span class="dr-nx">Next in<b>7h 12m</b></span>' : '<button class="dr-go">CLAIM</button>'}</div></section>`; }
function popup(state){
  const missed = state === 'missed', claimed = state === 'claimed';
  const today = missed ? 5 : 3, done = missed ? 4 : 2, g = DAYS[today - 1];
  const sub = missed ? 'Day <b>5</b> of 7 · log in each day for more' : claimed ? 'Day <b>3</b> of 7 claimed · come back tomorrow for day 4' : 'Day <b>3</b> of 7 · log in each day for more';
  const btn = claimed ? `<button class="dr-claim off">CLAIMED · NEXT IN 7h 12m</button><small>750 gold added: your gold is now <b>4,200</b></small>`
    : `<button class="dr-claim"><img src="${ART}res-gold-x.g2.webp">CLAIM ${fmt(g)} GOLD</button><small>Goes to your gold: <b>3,450 → ${fmt(3450 + g)}</b></small>`;
  return `<div class="dr-dim" id="drDim"><div class="dr-card"><div class="in"><div class="dr-head"><h2>DAILY REWARD</h2><p>${sub}</p><span class="dr-x">×</span></div>
    ${missed ? '<div class="dr-miss"><i>!</i><span>You missed yesterday, so your streak went back <b>one day</b>: today is <b>day 5 again</b>, not day 6. Missing a day never sends you back to day 1.</span></div>' : ''}
    <div class="dr-grid">${tiles(done, today, claimed)}</div>
    <div class="dr-info"><span>New day in <b>7h 12m</b> (at midnight, your time)</span><span>Day 7 then starts a new week at day 1.</span></div>
    <div class="dr-btns">${btn}</div></div></div></div>`; }
window.drMock = function(state, phone){
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  if (phone) document.documentElement.classList.add('dr-ph');
  const feat = document.querySelector('#lobby .lb-feat'); if (feat) feat.insertAdjacentHTML('afterend', strip(state));
  if (state === 'claimed' || state === 'after'){ const b = document.querySelector('#lobby .lb-gold b'); if (b) b.textContent = '4,200'; }
  if (state !== 'menu' && state !== 'after') document.body.insertAdjacentHTML('beforeend', popup(state));
  else { const s = document.getElementById('drStrip'); if (s) s.classList.add('dr-hl'); }
  const gb = document.querySelector('#lobby .lb-gold');
  if (gb && (state === 'claimed' || state === 'after')){ const r = gb.getBoundingClientRect();
    if (state === 'claimed') document.body.insertAdjacentHTML('beforeend', `<span style="position:fixed;z-index:9050;left:${r.left - 3}px;top:${r.top - 3}px;width:${r.width + 6}px;height:${r.height + 6}px;border-radius:5px;box-shadow:0 0 0 2px #ffe08a,0 0 24px rgba(255,210,90,.9);background:rgba(255,216,96,.18)"></span>`);
    document.body.insertAdjacentHTML('beforeend', `<span class="dr-fly" style="left:${r.left - (phone ? 58 : 74)}px;top:${r.top + r.height/2 - 11}px">+750</span>`); }
  const lbl = {menu:'MOCKUP · main menu: the streak strip (dashed line = new)', open:'MOCKUP · daily reward pop-up, day 3 ready to claim', claimed:'MOCKUP · after Claim: gold added, next in 7h 12m', missed:'MOCKUP · missed one day: back one step, not to day 1', after:'MOCKUP · main menu after the claim: next reward in 7h 12m'}[state];
  document.body.insertAdjacentHTML('beforeend', `<span class="dr-tag" style="${phone ? 'left:8px;bottom:64px' : 'left:170px;bottom:66px'}">${lbl} · gold amounts not decided</span>`);
};
})();
