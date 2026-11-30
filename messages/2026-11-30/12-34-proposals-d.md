**The four proposals (D17–D20) are ready, with numbers, and an independent review has been folded in. Nothing in the game has changed.** The full documents are on branch `proposals-1130`: `docs/VICTORY-POINTS.md`, `docs/GOLD.md` and `docs/RESOURCE-PROVINCES.md`.

Pictures: `shots/2026-11-30/proposals-d/`

One limit first: the Conflict of Nations wiki and forum are blocked from this session. So the CoN facts come from search-engine summaries and your screenshots. Each one is cited and marked with how sure I am.

**D20 Victory points**
- **How CoN counts them** (from summaries): a province is 1 VP and a city 5–6 VP by its population. There is one fixed solo target per map, 1,850 in your game. The coalition target grows with each member. I found no "hold N capitals" win.
- **The problem, measured:** today's start shares run from 4% to 67% (Brazil 57%). In test games with wars forced in, today's rule ended games on day 194 and 195. In both, taking a nation's last city handed over all its land at once, +176 and +122 provinces in a single day. That's the "win before anyone can step in" you saw.
- **Proposal:**
  - VP: a province is 1 VP. A city is 4, 5 or 6 VP by its people (under 1.5 million, 1.5–8 million, 8 million or more). A starting capital is +5. The whole world is worth 6,164 VP.
  - Targets: one solo target of 1,800 for everyone. Coalitions need 2,900 / 3,700 / 4,300 for 2 / 3 / 4 members. The 11-capitals win goes.
  - Start shares: the median nation starts with 3.6% of the target. Brazil 183 (10%), Afghanistan 66 (3.7%; CoN's was 73), Russia 343 (19%).
- **The honest risk:** the computer gains only about 2 VP a day, so at 1,800 nobody might ever win.
  - My default: build it at 1,800, then a 30-day playtest sets the final target.
  - At 20 VP a day or more it stays 1,800. At 12–20 it becomes 1,500, under 12 it becomes 1,200, and under 8 I also propose a faster server speed.

**D17 Gold**
- **Buys:** speed-ups for research, training and building (stopwatch buttons as in CoN), one small supply pack a day, a 30-day Command Pass and cosmetic looks. It never buys Annex City, missiles, healing or movement, and there are no random boxes.
- **Speed-up price:** 1 h costs 10 gold, 4 h 30, 8 h 55 and 12 h 75 (the most one tap can skip). One tap per job per day, and 24 skipped hours per game day in total.
- **Getting gold:**
  - for free, about 400 a week (login streak and daily missions);
  - 100 for finishing a game, plus 5 per day played; a solo win gives +1,000;
  - packs from $0.99 (100 gold) to $99.99 (14,000).
- **A payer's edge at the daily cap:** about +25–40% in all. Most of it comes from the Command Pass letting a city train 2 units at a time. It costs about $1.25–1.75 a game day.
- **Where it shows:** a gold block on the top row next to the VP, stopwatch buttons on research, training and building, a confirm sheet, and a four-tab shop. The mockups are above.
- **Other:** there's an optional "no-gold game" for fair play. The computer never uses gold, so the game rules don't change. Real purchases need a server, but a test-build version could be built now.

**D18 Resource provinces + Local Industry**
- **Which provinces:** 275 countryside provinces get a resource (12%): oil 87, materials 57, iron 55, rare 41, electronics 35.
  - 151 sit on real deposits, from about 110 named regions. The rest follow the country's needs, and electronics come only as industrial parks.
  - Most nations get at least 3. Russia and China get 16, the USA 14, Brazil 8, Germany 3.
- **Output:** with nothing built, a province gives 10% of the average city of that resource in its country (oil: 860 a day). Local Industry I / II / III gives 50 / 100 / 200%.
- **Prices:** the reviewer found my first prices made Local Industry 3–9 times better value than the Arms Industry, so nobody would build that any more. New prices: I $58M, II $245M, III $830M. They pay back in 5 / 18 / 30 days, in step with the Arms Industry. Health per level is 20 / 30 / 40.
- **Day 1:** oil-rich nations would start with less (Russia −30%), so my default makes it up at the capital.
- **Headless test, 60 days, 2 seeds:**
  - the computer builds its first ones on day 3–7 and has 98 levels by day 60;
  - world goods rise 6% and prices fall 2–7%;
  - incomes rise 2–11%.
- **Look:** drawn in code, plainer than city buildings, inside the planned "province buildings and hospitals" job. No Gemini cost.

**D19 City bubbles** (pictures above)
- **What a bubble shows:** a pin with the city's resource icon and a rim in its side's colour. Capitals get a gold rim and a star.
- **Which cities, by zoom:** they appear when you zoom out. At the world view only capitals, your own cities and cities over 8 million show, about 70 on a desktop.
- **Resource bubbles:** they show nearer in, from the middle zooms to play zoom, with a gold level badge for Local Industry.
- **City markers:** these bring back a kind of city marker that your settled list removed (MAP-6). I'll record that your request overrides it.

**The four answers that decide the most** (my default in brackets). Everything else follows the defaults in the documents unless you say otherwise.
1. **VP:** province 1, city 4/5/6 by people, capital +5, solo target 1,800 set finally by a 30-day playtest, coalitions 2,900/3,700/4,300, the 11-capitals win retired? (yes)
2. **Gold:** the price curve above, one tap per job per day, 1 small pack a day, the 900-gold Command Pass, about 400 free gold a week, and a test-build version built now as its own job? (yes)
3. **Resource provinces:** 275 provinces, Local Industry at the new prices ($58M / $245M / $830M), the day-1 loss made up at the capital, nations world only so the classic world and old saves stay as they are? (yes)
4. **City bubbles:** resource icon and side colour, capitals with a gold star, from world view to the middle zooms; should the city's VP show after its name, e.g. "Kabul (6)"? (yes, once D20 is built)

---
Pictures: `proposals-d/`
