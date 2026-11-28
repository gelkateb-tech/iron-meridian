**Missiles plan 2 is built with your defaults for questions 1–4 and 6–8.** It has had an independent check and one repair. It's on its own branch, not merged and not in the Dev Build. The sheets show v74 on the left and the branch on the right.

Pictures: `shots/2026-11-28/missiles-plan2/` (the `sheet-*` files; the rest are the single before and after pictures)

**What's in**
- **Six missiles.** Old saves keep their chemical and nuclear missiles under the new names.
  - Cruise Missile and Ballistic Missile.
  - The new Chemical Cruise Missile: $110M, Silo I.
  - The Chemical Ballistic Missile, a little faster.
  - The new Nuclear Cruise Missile: $260M, Silo I, 1 a silo and 2 a nation.
  - The Nuclear Ballistic Missile, now Silo II.
  - It's six, not seven, because the ICBM waits for question 5.
- **Ranges in map km:** every cruise missile 2,880 km (3,600 with research), every ballistic one 4,680 km (5,760).
- **HP in flight:**
  - cruise 12, ballistic 16 (the ICBM's 24 is ready for later);
  - SAMs, Cruisers, Frigates, and Interceptors and Air Superiority Fighters on patrol shoot missiles down;
  - salvos share the defenders' shots, the most dangerous missile is shot at first, and the Shield research makes them tougher;
  - the missile shows its HP bar on the map and flashes when hit.
  - All the plan's worked examples match the dice. For example, a ballistic missile against 3 SAMs and 2 next door gets through 68%, 53%, 38% or 24% with no shield or Shield I, II or III, exactly as planned.
- **A launch card for every missile**, for example "HP 12 · gets through about 53% · you can see 3 SAMs there". Quick fire is a setting, off by default.
- **The computer:**
  - fires only at 35% odds or better, or in a salvo of 2–3;
  - keeps 2–4 SAMs at its capital and silo cities when threatened;
  - puts a wartime silo near its main enemy.

**What the check caught; the repair fixed all 7:**
1. **Tapping a missile:** on a phone it showed nothing, and on desktop the province's tooltip replaced the missile's tip. Now the tip shows reliably, with real touches and clicks.
2. **A slip in the computer's recruiting:** it had changed how a capital tops up its defence. It's back to exactly as before.
3. **SAMs at silo cities:** a threatened silo city that can't train SAMs now gets them sent from another of its cities. This is slow, about 8–16 days, and in one test game Iran's Arak still got none.
4. **The phone launch card:** the corner map button no longer covers it.
5. **The phone aiming hint:** it no longer sits under the launch card when the tutorial is open.
6. **Late landings:** 21 flight times, including 6 h, landed an hour late. This was an old rounding bug, also in v74. They now land on time.
7. **An out-of-date comment** in the code is corrected.

**Checks:** everything passes except the old plate-to-figure gap check, which fails the same way it always has. The missile tests pass 289 of 289, and saves from v74 load and play on.

**Good to know**
- **The 60-day test games:**
  - The computer fired more missiles in two of three games, but only 3 and 1 in the third. In a fourth game, 9 missiles were shot down.
  - No computer nation built a chemical or nuclear missile in any game, before or after.
  - The number of nations using missiles moves around from game to game, so it's not settled yet.
- **Phone in landscape:** the launch card is cramped. The buttons show, but the HP line scrolls under them.

**Question** (my default in brackets)
5. The USA, Japan, Australia and Brazil have almost no missile war until the ICBM, about day 44 at the earliest. Keep that, open the ICBM sooner (earliest about day 38), or plan cruise missiles fired from ships as a later job? (keep it for now; ships as a later job)

**Running now:**
1. the cities merge, then the Dev Build with the cities, then Naval Yards;
2. roads;
3. the scan look;
4. the patrol loop.

Missiles plan 2 waits for your OK to merge, after the merges already queued.

---
Pictures: `missiles-plan2/`
