// Picks a nation card on the start screen by its name (not by its index): node tests do `const pickNation = require('./pick-nation.js');`
// then `await pickNation(p, 'Germany')`. Works on both worlds of the start screen: the classic 15 powers (test pages open on it) show every card;
// the nations world (the players' start screen, page.html?start=nations, the public build) shows one A-Z list of all nations with a search box; the card is clicked in the list (or found by typing its name in the search box). The 15 classic powers have the same index in both worlds, but a name does not depend on that.
// The lobby (docs/LOBBY.md): every start lands on the main menu. pickNation first goes main menu > Find New Games > Play now (toPicker) when
// the nation picker is not showing yet, so the tests that start a game keep working unchanged. toPicker(p) alone does only that step.
async function toPicker(p){
  await p.waitForFunction(() => document.querySelector('[data-act="pick"]') || (document.getElementById('lobby') && !document.getElementById('lobby').hidden && document.getElementById('lbFrame') && document.getElementById('lbFrame').children.length) || document.querySelector('[data-act="continue"],[data-act="start"]'), null, { timeout: 60000 });
  if (await p.locator('[data-act="pick"]').count()) return;
  if (!(await p.locator('#lobby:not([hidden])').count())) return;   // (an older page with no lobby)
  const skip = p.locator('#lbTip:not([hidden]) [data-lb="tip-skip"]'); if (await skip.count()) await skip.click();
  if (!(await p.locator('#lbPlayNow').count())) await p.click('#lbFind');
  await p.click('#lbPlayNow'); await p.waitForSelector('[data-act="pick"]', { timeout: 30000 });
}
module.exports = async function pickNation(p, name){
  await toPicker(p);
  const card = () => p.locator('[data-act="pick"]').filter({ has: p.locator('b', { hasText: new RegExp('^' + name + '$') }) });
  if (!await card().count()) throw new Error('pickNation: no card for ' + name + ' on the start screen');
  if (!await card().first().isVisible()){ await p.fill('#pickq', name); }   // (a search left in the box hides other nations: search for this one)
  await card().first().click(); };
module.exports.toPicker = toPicker;
// The game on this device (the old Continue button of the start screen): main menu > the game card's Play. Waits until the game runs.
async function playCard(p){
  await p.waitForFunction(() => document.querySelector('#lbCard [data-lb="enter"]') || document.querySelector('[data-act="continue"]'), null, { timeout: 60000 });
  if (await p.locator('[data-act="continue"]').count()){ await p.click('[data-act="continue"]'); return; }   // (an older page with no lobby)
  const skip = p.locator('#lbTip:not([hidden]) [data-lb="tip-skip"]'); if (await skip.count()) await skip.click();
  await p.click('#lbCard [data-lb="enter"]'); await p.waitForFunction(() => document.getElementById('lobby').hidden && typeof S !== 'undefined' && S && S.started, null, { timeout: 30000 });
}
module.exports.playCard = playCard;
