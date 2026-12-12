OWNER LIST, 9 DECEMBER (everything in one block; this replaces every earlier block from tonight)

A. MERGE EVERYTHING FIRST. I've been testing an old build for four days and can't critique it. Before any new work, get every finished job into the Dev Build.
1. Merge into master in this order, then publish ONE new Dev Build:
- art-picks-1202 (with quick fixes B2-B8), then c14-g2 (glossy icons)
- lobby (War Cabinet), with its two small picture fixes and the phone Archives overlap fix if they're done
- xp-build (XP, ranks, Solo/Coalition win stats; code-drawn insignia until I OK the new set). The current reward panel can go in for now; the new celebration replaces it when I pick a style.
- replays
- art-buildings-1 and art-buildings-2, levels 1-5. If the Airbase isn't OK yet, keep the old Airbase pictures for now so it doesn't hold the rest.
- aa-job2 (Air Superiority Fighter, Mobile Anti-Air Gun)
- merc-build: finish the conflict merge you started (army efficiency applies to mercenaries too), then merge it.
2. Merge rules for today: don't hold a merge for the known busy-machine failures (anchor, patrol-loop, pinpoint timing, phone speed under load). Hold only for a real failure and tell me which. If a conflict needs a gameplay choice, skip that branch, merge the rest, and ask me. Don't wait for a quiet machine.
3. Don't merge: tripo-test (stays behind ?tripo=1), xp-insignia (waits for my OK), aa-job3 (not finished). For the old branches (xp-ranks, polish-final, art-gold-g2, art-gemini-1203, proposals-1202, quick-fixes-1130, qf-badges), tell me in one line each whether anything still needs merging or whether it can be closed.
4. When it's published, send me the version number and a short list of everything that changed since v82, so I know what to test.

B. FIXES (build after the merges, show me before/after):
1. Deselect: tapping a selected province, city or unit again deselects it. Same for every kind of unit.
2. Unit movement doesn't feel smooth. Find out why (frame rate, steps between ticks, turning, easing) and fix it. Show me a before/after clip on desktop and phone.
3. Grounded aircraft look like they're parked on bare ground, with no airport. When air units are grounded in a city, show them parked on the Airbase (runway/apron); if the city has no Airbase, draw a small airstrip under them.
4. Remove all aircraft and ships from the base pictures (Airbase and Naval Yard, every level), so only our real units appear there. This also ends the real-plane problem on the Airbase. Gemini edits; tell me the cost first.
5. Loading screen: the globe must be a real turning globe, not a picture.
6. Cargo ships: show them on the map by default (not hidden behind a mode). Send me screenshots.
7. Rank insignia (xp-insignia, your colour plan): yes to the colour ladder; officers get a little more blue enamel; make the Staff Sergeant sample, then all 23. They must look sharper and crisper than the samples. Commander-in-Chief looks especially underwhelming: make it clearly the most impressive badge of all (richer, bigger presence, more shine). Show me the full sheet before switching them on.
8. Enemy red: make it darker, like CoN's.

C. INFANTRY WITH ITS VEHICLE: when I said 3 soldiers, I didn't mean to remove the vehicle that carries them. Infantry rides IN its transport vehicle while moving. When it stops or fights, the 3 soldiers get out, and the vehicle stays parked behind them. Do this for today's units, and plan it for the Tripo version too.

D. TRIPO: I haven't looked at the test results yet; I'll answer your 6 questions after I do. Hold the full roster until then. You may add the infantry transport vehicle to the test (one model, within the 335 credits left), and show it with the 3 soldiers getting in and out.

E. PROPOSALS (docs plus mockups or clips; build nothing until I OK each one):
1. Globe view (zoomed-out map):
- Show ICBMs, regular ballistic missiles and satellites there, so the globe has a real use. Explosions must look really good in globe view.
- Satellites are controlled from the globe, if that's possible. Their range of view must not be huge, so it must be easy to point a satellite at the spot I want to watch. Propose how.
2. Satellites, our first paid unit:
- Sold in the shop too.
- Needs a level 5 Airbase and at least a level 2 Missile Silo.
- Make it worth it: it shows the exact units, their level and their HP, with a nice radar range.
- Propose the price in gold, how long it lasts, and the rules.
3. Elite paid units: give me ideas, with how each stays fair (not pay-to-win).
4. Stealth units: work them out. Propose at which levels SAMs and radar detect stealth units, and what each side sees.
5. Daily login rewards, using the lobby we built: a 7-day streak with a calendar, plus free daily gold (100 a day for now, like CoN). All gold amounts are placeholders until I set gold's value.
6. Building screen like CoN's Administration screen. My reference is on the shots branch: shots/2026-12-08/owner-refs/con-administration-cities-tab.png. I want the same feel, especially:
- the Cities tab: one card per city with its population, what it produces, a morale bar, its buildings with level badges, and Mobilize and Build buttons that show what's being built and the time left;
- the Build Queue tab;
- the sort drop-down (name, morale, population, production, and so on).
Mock it up in our style first.
7. Damaged cities: a city's look follows how badly it's hurt, in 3 stages:
- light: a few smoke plumes and small fires;
- heavy: charred, darker buildings, craters and rubble, fewer lights at night;
- wrecked: black smoke columns, burning blocks, broken roofs; mostly dark at night, with fires glowing.
The damage fades as the city recovers. Make it work with the city textures test. Clips first.

F. ANTI-CHEAT: did we do everything we planned? Remind me in plain words what we did, and what's still only planned (docs/ONLINE-SERVER.md on the lobby branch and anywhere else). One short list.

G. NAME AND LOGO: the final name is "Iron Meridian". Make 3 logo options and 3 app icon options, plus an emblem we can stamp on our gold bars. Gemini; tell me the cost first, then show me the sheet.

H. IDEAS FROM CoN (my screenshots will go to shots/2026-12-08/owner-refs/; until they're there, propose from my descriptions, and match their layout once they arrive; copy the ideas, never their art or wording):
1. A DAILY WAR NEWSPAPER:
- Stories: wars declared; "Deceitful act of war" when someone invades without declaring war; big battles; cities "fallen" or "liberated"; insurgencies (rebels fighting a country); coalition changes; the top players.
- CASUALTIES ARE THE MOST IMPORTANT PART. Every war story shows each side's casualties next to its flag: that day's and the running total since the war began (for example "Russia 12,480 / Ukraine 9,310"). How to count them:
  - Each unit type stands for a realistic number of soldiers or crew (for example an infantry unit about 800 men, a tank unit about 120). Propose the number for every unit type.
  - Casualties count the wounded as well as the killed: every hit adds its share of the unit's men straight away, even if the unit survives. When a unit is destroyed, the rest of its men are added.
  - The total never goes down, even after a unit heals.
- Each nation shows its coalition flag next to its own flag. City names highlighted in green.
- Arrows to flip between days, plus search and a filter.
- At the end of each day's paper, three rankings:
  - Trending cities: the most fought-over or talked-about cities that day, ranked.
  - Largest economies, ranked.
  - Most notorious nations, top 5, over the past 4 days: wars started (count double), plus wars they're in, plus how much morale they knocked out of cities by bombarding or taking them.
2. PLAYERS PUBLISH ARTICLES in the paper:
- Prices: the 1st each day is free, the 2nd and 3rd cost 100 gold each, the 4th and every one after cost 150 each (placeholders until gold's value is set).
- Limits: a title of up to 30 characters, a text of up to 500. An Edit button on your own posts.
- A bad-word filter and a report button.
3. A Contact Support button.
4. Search: type the name of an army, province or city, with an Enter button, and the map jumps to it.
5. A SOCIAL tab under More: friends, friend requests, a global search to find players, friend activity (see when a friend joins a game) with a button to join their game, a Messages tab, and a block list. Friends are real account friends that carry across games, not just in one game. Build it now; it works once the game is online.
6. RANKINGS IN TWO PLACES:
- Newspaper: an Index of Nations, a daily snapshot that updates once a day, not live. Coalitions ranked by victory points, each with its name, win percentage and points against the target, with each member's points listed underneath. Solo nations sit in the same list, with "Show more" for the rest.
- Diplomacy: the LIVE list. Every nation with its flag, player name, live points and number of cities, its coalition flag (badge picture) and name, and two stance icons (their stance toward me and mine toward them: peace or war). A sort drop-down with: Country, Name (player), Points, Cities, Coalition/Team, Their relation, Your relation. Plus a search box.
7. COALITION SCREENS in Diplomacy (upgrade what we have to match):
- Coalitions tab: a list of every coalition with its flag, name, total points, number of provinces and members out of 5 (for example 5/5), with a Create Coalition button underneath.
- Create Coalition: pick the coalition's flag from a set of flags, a name of 3 to 20 characters, a description of up to 250, and a Create button.
- COALITION FLAGS: I don't like the coalition flags we have now. Make a new set with Gemini (about 20, in our style, clear at small size, no real-world emblems). Tell me the cost first and show me the sheet.
- Tap a coalition to open its page: its flag, 5 slots that turn green as members fill them, and each member with their country, player name and role (Leader or Member). Each member has an add-friend button (a real account friend, same as Social), and tapping their picture opens a message to them straight away.
- An Apply button at the bottom sends a request to join; the leader accepts or declines it. Apply is greyed out when the coalition is full (5/5).
8. Intel: check whether we already have an Intel screen like CoN's, and tell me what's missing.
