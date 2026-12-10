# Owner notes 2026-12-09 (verbatim)

## 04:45 UTC, the owner list of 9 December

> OWNER LIST, 9 DECEMBER (everything in one block; this replaces every earlier block from tonight)
>
> A. MERGE EVERYTHING FIRST. I've been testing an old build for four days and can't critique it. Before any new work, get every finished job into the Dev Build.
> 1. Merge into master in this order, then publish ONE new Dev Build:
> - art-picks-1202 (with quick fixes B2-B8), then c14-g2 (glossy icons)
> - lobby (War Cabinet), with its two small picture fixes and the phone Archives overlap fix if they're done
> - xp-build (XP, ranks, Solo/Coalition win stats; code-drawn insignia until I OK the new set). The current reward panel can go in for now; the new celebration replaces it when I pick a style.
> - replays
> - art-buildings-1 and art-buildings-2, levels 1-5. If the Airbase isn't OK yet, keep the old Airbase pictures for now so it doesn't hold the rest.
> - aa-job2 (Air Superiority Fighter, Mobile Anti-Air Gun)
> - merc-build: finish the conflict merge you started (army efficiency applies to mercenaries too), then merge it.
> 2. Merge rules for today: don't hold a merge for the known busy-machine failures (anchor, patrol-loop, pinpoint timing, phone speed under load). Hold only for a real failure and tell me which. If a conflict needs a gameplay choice, skip that branch, merge the rest, and ask me. Don't wait for a quiet machine.
> 3. Don't merge: tripo-test (stays behind ?tripo=1), xp-insignia (waits for my OK), aa-job3 (not finished). For the old branches (xp-ranks, polish-final, art-gold-g2, art-gemini-1203, proposals-1202, quick-fixes-1130, qf-badges), tell me in one line each whether anything still needs merging or whether it can be closed.
> 4. When it's published, send me the version number and a short list of everything that changed since v82, so I know what to test.
>
> B. FIXES (build after the merges, show me before/after):
> 1. Deselect: tapping a selected province, city or unit again deselects it. Same for every kind of unit.
> 2. Unit movement doesn't feel smooth. Find out why (frame rate, steps between ticks, turning, easing) and fix it. Show me a before/after clip on desktop and phone.
> 3. Grounded aircraft look like they're parked on bare ground, with no airport. When air units are grounded in a city, show them parked on the Airbase (runway/apron); if the city has no Airbase, draw a small airstrip under them.
> 4. Remove all aircraft and ships from the base pictures (Airbase and Naval Yard, every level), so only our real units appear there. This also ends the real-plane problem on the Airbase. Gemini edits; tell me the cost first.
> 5. Loading screen: the globe must be a real turning globe, not a picture.
> 6. Cargo ships: show them on the map by default (not hidden behind a mode). Send me screenshots.
> 7. Rank insignia (xp-insignia, your colour plan): yes to the colour ladder; officers get a little more blue enamel; make the Staff Sergeant sample, then all 23. They must look sharper and crisper than the samples. Commander-in-Chief looks especially underwhelming: make it clearly the most impressive badge of all (richer, bigger presence, more shine). Show me the full sheet before switching them on.
> 8. Enemy red: make it darker, like CoN's.
>
> C. INFANTRY WITH ITS VEHICLE: when I said 3 soldiers, I didn't mean to remove the vehicle that carries them. Infantry rides IN its transport vehicle while moving. When it stops or fights, the 3 soldiers get out, and the vehicle stays parked behind them. Do this for today's units, and plan it for the Tripo version too.
>
> D. TRIPO: I haven't looked at the test results yet; I'll answer your 6 questions after I do. Hold the full roster until then. You may add the infantry transport vehicle to the test (one model, within the 335 credits left), and show it with the 3 soldiers getting in and out.
>
> E. PROPOSALS (docs plus mockups or clips; build nothing until I OK each one):
> 1. Globe view (zoomed-out map):
> - Show ICBMs, regular ballistic missiles and satellites there, so the globe has a real use. Explosions must look really good in globe view.
> - Satellites are controlled from the globe, if that's possible. Their range of view must not be huge, so it must be easy to point a satellite at the spot I want to watch. Propose how.
> 2. Satellites, our first paid unit:
> - Sold in the shop too.
> - Needs a level 5 Airbase and at least a level 2 Missile Silo.
> - Make it worth it: it shows the exact units, their level and their HP, with a nice radar range.
> - Propose the price in gold, how long it lasts, and the rules.
> 3. Elite paid units: give me ideas, with how each stays fair (not pay-to-win).
> 4. Stealth units: work them out. Propose at which levels SAMs and radar detect stealth units, and what each side sees.
> 5. Daily login rewards, using the lobby we built: a 7-day streak with a calendar, plus free daily gold (100 a day for now, like CoN). All gold amounts are placeholders until I set gold's value.
> 6. Building screen like CoN's Administration screen. My reference is on the shots branch: shots/2026-12-08/owner-refs/con-administration-cities-tab.png. I want the same feel, especially:
> - the Cities tab: one card per city with its population, what it produces, a morale bar, its buildings with level badges, and Mobilize and Build buttons that show what's being built and the time left;
> - the Build Queue tab;
> - the sort drop-down (name, morale, population, production, and so on).
> Mock it up in our style first.
> 7. Damaged cities: a city's look follows how badly it's hurt, in 3 stages:
> - light: a few smoke plumes and small fires;
> - heavy: charred, darker buildings, craters and rubble, fewer lights at night;
> - wrecked: black smoke columns, burning blocks, broken roofs; mostly dark at night, with fires glowing.
> The damage fades as the city recovers. Make it work with the city textures test. Clips first.
>
> F. ANTI-CHEAT: did we do everything we planned? Remind me in plain words what we did, and what's still only planned (docs/ONLINE-SERVER.md on the lobby branch and anywhere else). One short list.
>
> G. NAME AND LOGO: the final name is "Iron Meridian". Make 3 logo options and 3 app icon options, plus an emblem we can stamp on our gold bars. Gemini; tell me the cost first, then show me the sheet.
>
> H. IDEAS FROM CoN (my screenshots will go to shots/2026-12-08/owner-refs/; until they're there, propose from my descriptions, and match their layout once they arrive; copy the ideas, never their art or wording):
> 1. A DAILY WAR NEWSPAPER:
> - Stories: wars declared; "Deceitful act of war" when someone invades without declaring war; big battles; cities "fallen" or "liberated"; insurgencies (rebels fighting a country); coalition changes; the top players.
> - CASUALTIES ARE THE MOST IMPORTANT PART. Every war story shows each side's casualties next to its flag: that day's and the running total since the war began (for example "Russia 12,480 / Ukraine 9,310"). How to count them:
>   - Each unit type stands for a realistic number of soldiers or crew (for example an infantry unit about 800 men, a tank unit about 120). Propose the number for every unit type.
>   - Casualties count the wounded as well as the killed: every hit adds its share of the unit's men straight away, even if the unit survives. When a unit is destroyed, the rest of its men are added.
>   - The total never goes down, even after a unit heals.
> - Each nation shows its coalition flag next to its own flag. City names highlighted in green.
> - Arrows to flip between days, plus search and a filter.
> - At the end of each day's paper, three rankings:
>   - Trending cities: the most fought-over or talked-about cities that day, ranked.
>   - Largest economies, ranked.
>   - Most notorious nations, top 5, over the past 4 days: wars started (count double), plus wars they're in, plus how much morale they knocked out of cities by bombarding or taking them.
> 2. PLAYERS PUBLISH ARTICLES in the paper:
> - Prices: the 1st each day is free, the 2nd and 3rd cost 100 gold each, the 4th and every one after cost 150 each (placeholders until gold's value is set).
> - Limits: a title of up to 30 characters, a text of up to 500. An Edit button on your own posts.
> - A bad-word filter and a report button.
> 3. A Contact Support button.
> 4. Search: type the name of an army, province or city, with an Enter button, and the map jumps to it.
> 5. A SOCIAL tab under More: friends, friend requests, a global search to find players, friend activity (see when a friend joins a game) with a button to join their game, a Messages tab, and a block list. Friends are real account friends that carry across games, not just in one game. Build it now; it works once the game is online.
> 6. RANKINGS IN TWO PLACES:
> - Newspaper: an Index of Nations, a daily snapshot that updates once a day, not live. Coalitions ranked by victory points, each with its name, win percentage and points against the target, with each member's points listed underneath. Solo nations sit in the same list, with "Show more" for the rest.
> - Diplomacy: the LIVE list. Every nation with its flag, player name, live points and number of cities, its coalition flag (badge picture) and name, and two stance icons (their stance toward me and mine toward them: peace or war). A sort drop-down with: Country, Name (player), Points, Cities, Coalition/Team, Their relation, Your relation. Plus a search box.
> 7. COALITION SCREENS in Diplomacy (upgrade what we have to match):
> - Coalitions tab: a list of every coalition with its flag, name, total points, number of provinces and members out of 5 (for example 5/5), with a Create Coalition button underneath.
> - Create Coalition: pick the coalition's flag from a set of flags, a name of 3 to 20 characters, a description of up to 250, and a Create button.
> - COALITION FLAGS: I don't like the coalition flags we have now. Make a new set with Gemini (about 20, in our style, clear at small size, no real-world emblems). Tell me the cost first and show me the sheet.
> - Tap a coalition to open its page: its flag, 5 slots that turn green as members fill them, and each member with their country, player name and role (Leader or Member). Each member has an add-friend button (a real account friend, same as Social), and tapping their picture opens a message to them straight away.
> - An Apply button at the bottom sends a request to join; the leader accepts or declines it. Apply is greyed out when the coalition is full (5/5).
> 8. Intel: check whether we already have an Intel screen like CoN's, and tell me what's missing.

## 06:25 UTC, add-on to the list

> Add-on to my 9 December list (this replaces every add-on I sent tonight):
>
> 0. FIRST: finish the merges you're doing now. Don't interrupt them for this message. Publish the new Dev Build and send me the version number and the change list. Only then follow the order below.
>
> 1. STANDING RULE, from now on: always order the work so nothing gets redone and usage is saved. Do the things other work depends on first, and never build or polish something a later job will replace. If my list is in a wasteful order, reorder it and tell me why. Save this rule in docs/ so every job follows it.
>
> 2. NEW ITEM, MAP TEXTURE UPGRADE AND ZOOM (one job, so the zoom isn't fixed on a texture we then replace):
> - The problem: every time I zoom a little, the map's ground texture changes, like I'm on Google Earth. I want ONE consistent map style at every zoom level, with detail fading in smoothly as I zoom, never a different texture popping in.
> - The upgrade: I also want the map's ground texture to look better than today, in our game's style, lit from the top left like the buildings.
> - First, record a slow zoom from the globe all the way to close-up on desktop and phone, list every point where the look switches, and find out why.
> - Then propose 2-3 ways to make the new texture, for example:
>   - (a) rendered in Blender from public-domain elevation and land data (no licensed map data), in a painted game style;
>   - (b) painted with Gemini;
>   - (c) a mix of both.
>   Say whether Blender can run in your cloud or my Mac's Blender has to do it.
> - Test each one on the region around Ankara at every zoom, on desktop and phone, with the file size and phone speed. Tell me the cost first, then show me a before/after zoom clip and wait for my pick.
>
> 3. THE ORDER for my 9 December list, after the merges:
> Step 1, foundations (other work builds on these):
> - a. Quick, independent fixes that every later screenshot shows: darker enemy red (B8) and tap-again to deselect (B1).
> - b. Map texture upgrade and zoom (item 2 above). Everything else sits on the map, so it comes first.
> - c. TRIPO (part D), with these answers to your 6 questions:
>   - 1. Use Tripo for vehicles: yes.
>   - 2. Remake the soldier from a picture with the rifle held away from his body: yes (about 75 credits).
>   - 3. One clear base colour per doctrine: yes.
>   - 4. Normal quality, not HD; HD only for big ships or bombers if they look soft.
>   - 5. Tank camouflage per doctrine, painted on our side: yes.
>   - 6. Accept fixed turrets; draw the helicopter rotor blur ourselves: yes.
>   - Add the infantry transport vehicle to the test: the 3 soldiers ride in it while moving, get out when stopped or fighting, and the vehicle stays parked behind them.
>   - Show me the updated test, then the full-roster plan and cost, and wait for my OK.
> - d. Name and logo (part G), because the gold emblem and app icon show up in the shop, the celebration and the loading screen.
> - e. Coalition flags (part H7), because Diplomacy, the coalition screens and the newspaper all show them.
> - f. Casualty counting (part H1 rules), because the newspaper is built on it.
> Step 2, built on step 1:
> - Smooth unit movement (B2), on the Tripo units.
> - Infantry with its vehicle (part C), only in the Tripo version, not for today's units.
> - Remove aircraft and ships from the base pictures (B4), then park grounded aircraft on the Airbase (B3).
> - Rank insignia (B7), then the 3 celebration styles (they use the badges and the gold emblem).
> - City textures test (Ankara A, on the new map), then damaged cities (E7) on top of it.
> - Cargo ships shown by default (B6), with the Tripo ships.
> Step 3, screens (they use the new red, flags, logo and casualties):
> - Diplomacy live list and coalition screens (H6, H7), then the newspaper and articles (H1, H2), then Social (H5), search (H4), Contact Support (H3), the Administration building screen (E6).
> Step 4, proposals only (docs and mockups, build nothing until I OK):
> - Globe view and the turning loading globe (E1, B5), satellites (E2, needs the globe), stealth (E4), elite units (E3), daily login rewards (E5).
> Any time (cheap, no redo risk): the anti-cheat recap (F) and the Intel check (H8).
> Waiting on me: gold's real-dollar value. Until I set it, every gold price stays a placeholder.

## 06:37 UTC, standing rules 1-3

Verbatim in docs/STANDING-RULES.md (they replace the 06:25 rule and the 06:28 rule 2).

## 06:51 UTC, Step 3 references

> SCREENSHOTS FOR STEP 3: 15 CoN reference pictures, already on shots
>
> Model: Haiku, low effort. This only checks files and notes them. Don't start any screen work now: these are for Step 3.
>
> Claude chat pushed them to shots/2026-12-08/owner-refs/ in commit 654014e, next to con-administration-cities-tab.png:
> 1. con-more-menu.png – map with the More menu open (Contact Support, Game Settings, Chat, Newspaper, Search, Intel, Social)
> 2. con-contact-support.png – Support help centre: search box, article tabs, popular articles, "Chat with us"
> 3. con-social-friend-activity.png – Social, Friend Activity tab ("is playing ... Join now")
> 4. con-social-requests.png – Social, Requests tab: incoming with accept/decline, outgoing. Ignore the phone notification banner over the header.
> 5. con-social-friends.png – Social, Friends tab: search friends, chat button, friends/blocked toggle
> 6. con-newspaper-overview.png – Newspaper, Overview: Index of Nations (VP), coalitions with their members, Show more
> 7. con-newspaper-articles-1.png – Articles, day 28: day arrows, search, ALL filter, unit casualty reports, "has fallen" with casualties since the start of the conflict
> 8. con-newspaper-articles-2.png – Articles continued: countries at war, cities occupied, building damaged
> 9. con-newspaper-articles-3.png – Articles continued: surprise attack ("Deceitful act of war"), cruise missile strikes
> 10. con-newspaper-trending.png – Articles: "Most popular trending nations" ranking
> 11. con-map-enemy-red-zoom.png – map zoomed on South Asia: CoN's enemy red and borders. Also use it for the darker red (Step 1) and the map texture job.
> 12. con-diplomacy-information.png – Diplomacy, Information list: sort, search, points, cities, coalition flag, their/your relation
> 13. con-coalition-create.png – Create Coalition: flag picker, name 3-20 characters, description 250
> 14. con-coalitions-list.png – Coalitions list: flag, points, cities, members x/5, Create Coalition button
> 15. con-coalition-full.png – coalition detail at 5/5: members with roles, add-friend buttons, Apply greyed out
>
> Then:
> - Fetch shots with an explicit refspec, check that all 15 open, and reply with the list.
> - In docs/QUEUE.md, list them under Step 3 as the references for those screens. Do it in the same push as the new build's notes, since docs can't change during the merge.
> - Use them for layout and features only. Don't copy CoN's art, names or text.

## How it was applied

- **A (merges):** all eight merged in the owner's order, with no branch skipped: art-picks-1202, c14-g2, lobby, xp-build, replays, art-buildings-1 and -2, aa-job2 and merc-build.
  - The Airbase keeps master's pictures.
  - The code-drawn insignia stay the default.
  - Published as Dev Build v84 (see RELEASES.md; the host's version 83 was the first half of the same two-part publish).
  - Not merged: tripo-test, xp-insignia, aa-job3.
- **The old branches (audit):**
  - Can be closed: xp-ranks, polish-final, art-gemini-1203, quick-fixes-1130 and qf-badges.
  - art-gold-g2 still holds the Style 2 icon tool settings and 6 spending-log lines.
  - proposals-1202 still holds docs/GOLD.md, RESOURCE-PROVINCES.md and VICTORY-POINTS.md.
  - Both are docs and tools only, for a small follow-up merge.
- **Gemini:** the owner's $10 top-up of 4 December ("I've just added $10, so the balance is about $17") is now in the tools/gen-art.py guard. The estimated balance is about $16.7 from the log, or about $16.3 after the insignia samples still on xp-insignia.
- **Add-on order:** recorded in docs/QUEUE.md (Steps 1-4). No step was found wasteful. Four notes went to the owner (06:27):
  - recheck the red on the new map;
  - movement fixed on the Tripo test units without waiting for the full roster;
  - where the older queued jobs fit;
  - Tripo questions 7 and 8 are still open.
- **Rules 1-3:** in docs/STANDING-RULES.md. Rule 3 is first used after v84: docs/HANDOFF.md, then a message that starts with NEW SESSION TIME.
- **Step 3 references:** all 15 checked, plus con-newspaper-largest-economies.png and con-newspaper-publish.png. They're listed in docs/QUEUE.md under Step 3.
- **Open question, from the merc-build merge:** the War Cabinet "Extras" button shows in cities only. Building one at a Mercenary Outpost is untested, so it was left out there.

## 11:09 UTC, gold value, the phone selection fix and Tripo questions 7-8

> OWNER NOTES, 9 DECEMBER (after v83): gold value, the phone selection fix, and the last two Tripo answers
>
> 1. Gold value is decided: match Conflict of Nations exactly
> - Rate: about 1,400 gold per $1, like CoN. Drop the old plan of about 120.
> - Price everything that costs gold the way CoN does.
> - Record it in docs/DECISIONS.md and docs/GOLD.md, and take gold value off the waiting-on-owner list.
> - This unblocks gold packs, victory gold, daily gold (100 was a placeholder) and article prices (2nd and 3rd at 100, then 150). They were all set on the old scale.
> - First a price table only, no code. List every gold price in the game and in the docs (speed-ups, packs, victory gold, daily gold, articles, anything else) with its old number, CoN's number and the new number. Mark any CoN price you couldn't confirm. Send me the table and wait for my OK.
> - After my OK, apply the new prices in one job, before any other gold feature is built, so nothing gets priced twice.
> - Old saves: multiply the gold players already hold by the same factor as the prices (about 11.7 if the old scale really is 120), so nobody loses value. Add that to the old-save checks.
> - Model: Sonnet, high effort for the table. Sonnet, medium effort to apply it.
>
> 2. Phone fix: the whole screen turns blue
> - On my phone, a long press selects the whole page and everything turns blue.
> - On the game screen, turn off text selection, the long-press callout and the tap highlight. Selecting and typing must still work in every text box (chat, search, coalition name and description, articles).
> - It's small, so do it in Step 1 with the darker red.
> - Model: Haiku, medium effort.
>
> 3. Tripo, answers to your questions 7 and 8 (Tripo itself still waits for step 1c)
> - Q7: no to both parts. Keep every animation frame, and keep loading every doctrine. Bot countries use doctrines too, so loading only the ones in the match would barely save anything.
> - Keep the full-quality originals of every Tripo model and render, so lower-quality versions can be made later without redoing any art.
> - Add to docs/LATER.md: a graphics setting (Low, Medium, High, Very High) covering animation frames, picture sharpness, waves, effects, shadows and clouds, and frame rate. Full quality stays the default. Not now.
> - Q8: yes, put one aircraft and one ship in the next test, within the 335 credits left. No top-up until I've seen the test and given my OK.
> - Model: no extra job. Record these answers in the same docs push as part 1.
>
> All of this goes into the next Dev Build. Nothing merges without my OK.

How it was applied:
- It cancels nothing: Step 1a (darker red, deselect) was running and carries on.
- Part 1: ECO-18 in docs/DECISIONS.md. docs/GOLD.md (from proposals-1202) now opens with the decision. Gold value is off the waiting list in docs/QUEUE.md. The price table job started (Sonnet, high effort): table only, docs/GOLD-PRICES-1209.md, then wait.
- Part 2: added to Step 1a, on the same branch and in the same before/after.
- Part 3: Q7 and Q8 recorded in docs/QUEUE.md under Step 1c, to send to the Tripo session at Step 1c. The graphics setting is in LATER.md (it lives at the repository root, not in docs/).
- Same docs push for parts 1 and 3.

## 12:16 UTC, enemy red

> Enemy red: go back to the OLD red, the one I picked when you showed me the before and after. Undo the darker red, including the "darker red" item in the Step 1 phone fix. Small change: Haiku, low effort.

How it was applied:
- The darker red code is removed: the deep wine coat on enemy land, and the darker red on the minimap and globe. The old red (the "before" pictures of 11:36) is back.
- Kept: tap again to deselect (B1) and the phone long-press fix. Only the "darker red" item left Step 1a in docs/QUEUE.md.
- B8 is closed. The red is not rechecked on the new map texture.
- Done by a helper agent on Haiku, low effort; checked by the main session.

## 12:32 UTC, part 2: merges, the v84 review, a new standing rule, later items

> OWNER NOTES, 9 DECEMBER, PART 2: merges, my v84 review, a new standing rule, and later items
>
> Photos are on shots (fetch with an explicit refspec): shots/2026-12-09/owner-refs/ (our v83/v84 photos and con-research-header-gradient.png). Older CoN references: shots/2026-11-30/owner-notes/ (picture 2 Kabul close, 3 Afghanistan zoomed out) and shots/2026-12-08/owner-refs/ (con-more-menu.png, con-map-enemy-red-zoom.png).
>
> ORDER: (1) the merges in part 1, (2) fold part 3 into Step 1b now, before the map job goes further, so the map and zoom only get reworked once, (3) the rest where each part says. Dev Build first.
>
> 1. MERGES: OK. Merge everything that's waiting, so I can judge the new version instead of the old one (Sonnet, medium effort; pushes on Haiku)
> - Step 1a (claude/youthful-franklin-151xqj): tap again to deselect, the phone long-press fix, and the old enemy red.
> - The small follow-up merges you listed: art-gold-g2 (tool settings and spending-log lines) and proposals-1202 (the 3 docs).
> - Close the branches you said are already in master: xp-ranks, polish-final, art-gemini-1203, quick-fixes-1130, qf-badges.
> - Not tripo-test, xp-insignia or aa-job3: they aren't ready.
> - Publish the next Dev Build with these in, and send me the version number and change list.
> - The gold table: I'll answer its questions separately. Don't apply it yet.
>
> 2. NEW STANDING RULE (add to docs/STANDING-RULES.md)
> - Every new unit gets a Gemini concept picture first, in its doctrine's style. I OK it. Then Tripo makes the 3D model from it.
>
> 3. ADD TO STEP 1b, THE MAP TEXTURE AND ZOOM JOB (Opus, high effort, as planned)
> - City diamonds: remove them. This overrides decision UNI-15 (30 November), where they were kept.
> - One kind of bubble for the whole map: every city and every countryside province gets a small bubble with the glossy icon of what it mainly produces (the C14 glossy resource icons, so no new art). It replaces the city diamonds and the dark circle province markers, and the zoomed-out city bubbles of 30 November (note 19) become this same bubble. Bubbles fade in as you zoom closer. References: CoN pictures 2 and 3 of 30 November; our photo v83-province-marker-road-loop.jpg.
> - Declutter when zoomed out (photo v83-zoomed-out-clutter.jpg): only capitals and big cities show names. Small city names fade in as you zoom closer.
> - Naval port anchors: they show far too early. Make them appear much closer in than now.
> - Clouds: make them realistic, like satellite photos, in the same style as the new ground, and make them work on the globe view too, so they don't have to be redone for satellites and missiles later. Zoomed in they look bad: they already fade, but too late. Fade them out sooner, fully gone before they'd look blurry. They stay on the globe view.
> - Day/night: a hard dark vertical line sweeps across the map (photo v83-day-night-line-atlantic.jpg). Make it a soft fade. Keep the purple-to-yellow sunrise and sunset glow, I like it.
> - Map reloading: the map visibly reloads every time I zoom in or out. Order: the new texture first. Then load each zoom level ahead of time and keep it in memory, so it's ready before I zoom. Tune that once, on the final texture.
> - Snow: Russia's snow looks flat and too smooth. The new texture should give it detail too (you already noted the snow for this job).
> - Roads, round two (after the 28 November roads job; photos v83-roads-dead-ends.jpg and v83-province-marker-road-loop.jpg): some roads stop dead in a little dot, some short stubs go nowhere, some roads cross with no junction, and a spur loops out to the province marker and back in a sharp triangle.
>
> 4. STEP 1 QUICK FIXES (one small job; Sonnet, medium effort)
> - Cursor: the crosshair shows on the map even when no order is active. It should only show while I'm picking a target for an order. Otherwise, the normal pointer.
> - Research screen: remove the "Rare materials drive research" text box (photo v84-research-rare-materials-box.jpg). Players work that out themselves, and each card shows its cost.
> - Research header bar and the Slot #1 / Slot #2 labels (photo v84-research-blue-header.jpg): keep their style and shape and keep our blue, but it's too hard as a solid block. Do it like CoN's header (con-research-header-gradient.png): pale, almost white, on the left behind the title, fading into our blue toward the right, ending in a flag-like waving banner with the doctrine badge on it. Keep the doctrine badge as it is. The Slot labels get the same softer treatment.
> - New button, bottom left, like CoN's (the tank picture with a number at the bottom left of con-more-menu.png and con-map-enemy-red-zoom.png): it shows a small picture of the last unit I tapped, and tapping it jumps back to that unit and selects it. It stays while I scroll or zoom the map. It goes away when I tap a province or open a screen like Market or Diplomacy.
>
> 5. ONE GEMINI ART PASS, glossy style, so they all match (tell me the Gemini cost first and show me the sheet; Sonnet, medium effort for the prompts and wiring)
> - The airplane icon in the unit marker: redo it. The 30 November one (note 11) was meant to use CoN pictures 2 and 3; match them more closely. The plane flying on the map waits for Tripo.
> - The four side buttons (home, clipboard, soldier, half-moon; photo v83-side-buttons.jpg): they look cheap. Redesign them like CoN's (con-more-menu.png): shield-shaped frames and a painted advisor portrait.
> - The "dug in" icon: you can't tell what it is. Redo it at full resolution.
> - Profile: remove the realistic spinning globe that was added on top. Animate the hologram globe that's already in the profile picture itself, as a seamless loop in the same hologram style. Nothing new on top.
> - After the new gold prices only: the 23-hour deal popup gets Gemini art in this style, with no shapes drawn in code, only a simple shine. Its greyed-out buy button ("Payments not connected yet") is fine for now, but tapping the deal should at least open the shop. Then the shop gets its art in the same pass.
> - Shop: hide the placeholder sections (Command Pass; looks, flags, frames and badges; achievements) until they're actually built. They look like a checklist from notes.
>
> 6. WITH TRIPO (Step 1c)
> - Zoomed out, the patrolling plane must read as a plane and must not sit tangled with its marker (photo v83-plane-blob-diamonds-anchors-new-york.jpg: a pale blob under the marker near New York).
>
> 7. STEP 2 ADDITION (with the job that parks aircraft on the Airbase, so landing logic is touched once)
> - Planes land on empty land. They must only land at an airbase, a city with an airfield, or a carrier, and go back to base after a patrol or a strike, like CoN.
>
> 8. NEW UNIT PROPOSAL: NUCLEAR SUBMARINE (proposal first, wait for my OK; after the Step 2 Missile Defence rules; Opus, high effort)
> - The regular submarine stays torpedoes only.
> - The Nuclear Submarine can launch any ballistic missile, nuclear ones included. One missile every 24 hours, reloading at sea. It gets its own research line.
> - Propose its stats, cost and research. Then Gemini concept picture, my OK, Tripo (it joins the roster with the other ships).
>
> 9. ADD TO THE STEP 4 GLOBE PROPOSAL
> - The globe already colours countries by owner. Keep that: my empire in bright green, enemies in their red. Add satellites orbiting it and missiles flying across it in arcs, and let me spin it freely with my finger. Keep it simple: that's enough.
>
> 10. ADD TO LATER.md (not now)
> - Waves: today they only move when the map redraws (when I zoom). Later, realistic waves rendered in Blender as a seamless loop that plays continuously over the sea, still with Battery saver on, for the higher graphics settings. The current waves stay as the Low setting. (Already in my Blender to-do doc.)
> - Research icons: render them from the Tripo models once those exist. Before redoing the research trees and icons, ask me for a screenshot of each research tree in CoN.
> - SPACE FORCE (after the globe work and radar stations; proposal with numbers first; combine it with the paid satellite unit already in your Step 4 list: level 5 Airbase, level 2 missile silo, shown in the shop with its level, HP and radar range):
>   - Satellites build on the satellites already in the code (the Space section). They are the easier part. Anti-satellite missiles are the hard part: late-game, hard to research, expensive.
>   - Satellites are hidden. Only radar stations can spot them.
>   - Jamming: radar stations get it at level 4 of 5, which is an expensive one-time upgrade. AWACS get it with a late research upgrade. Same flow as launching a missile: tap the unit, a Jam button shows on the right, pick a target.
>   - Targets: satellites, enemy radar stations, enemy AWACS, and enemy anti-air (which misses more often while jammed). A jam lasts 2 hours, with a 12-hour cooldown per jammer.
>   - Whoever jams first wins: a jammed radar or AWACS can't jam back until its 2 hours are up. Several jammers can take turns.
>   - Each jam costs a medium amount of resources (propose which). Each extra radar station costs more than the last, and so does each extra AWACS, so nobody can build a wall of jammers.
>   - Not in: no spaceport, no orbital strike, no separate jamming unit, no other space extras.

How it was applied:
- Order as the owner set: merges and the Dev Build first, then part 3 folded into Step 1b before the map job goes further, then the rest where each part says (docs/QUEUE.md).
- Part 2: in docs/STANDING-RULES.md.
- Part 3: Step 1b's scope in docs/QUEUE.md. UNI-15 is marked overridden in docs/DECISIONS.md.
- Parts 4-9: placed in docs/QUEUE.md (Step 1 quick fixes, the Gemini art pass, Tripo, Step 2, the Nuclear Submarine proposal, the Step 4 globe proposal).
- Part 10: in LATER.md.

## 20:36 UTC, two messages during Step 1b (verbatim)

> Add a jungle area, like the Amazon or Congo, to the texture test, so we can check jungles look realistic too.

> Run the Step 1c Tripo test alongside Step 1b, since it doesn't touch the map files. Stay within the 335 credits, and don't top up without my OK.

How it was applied:
- Jungle: the Step 1b texture test covers the Amazon (around Manaus, 3.1 S 60.0 W) next to Ankara, at every zoom, desktop and phone (docs/QUEUE.md Step 1b; tools/zoom-probe.js --at).
- Tripo: Step 1c runs now in a fresh cloud session (session_01KVGBc1ap4jrvH7QKg7RrWZ, Opus, high effort, branch tripo-test) instead of the old one (its context had grown to about 495k tokens, so every message there cost far more; everything it knew is in tripo-out/show/REPORT.md, tripo-out/tripo-log.json and tools/tripo*). Brief: the owner's answers 1-6, Q7/Q8, 12:32 part 6 and the concept-picture rule, quoted verbatim; about 165 of the 335 credits planned (aircraft 30 + ship 30 now; soldier 75 + transport 30 after the owner OKs their Gemini concept pictures, about $0.15); hard stop at 335, no top-up; full-quality originals pushed to a separate branch tripo-originals; map files hands off.

## 22:25 UTC, answers for Step 1b and Step 1c (verbatim)

> ANSWERS, 9 DECEMBER 22:25: Step 1b map and Step 1c Tripo (pass part 2 to the Tripo session)
>
> 1. MAP (Step 1b; Opus, high effort, as planned)
> - Yes: spend about $1.60 of Gemini to test options (b) and (c). Show me the test pictures, Ankara, the Amazon and the snow, before building the full texture.
> - Yes: ask again for the new "iron-meridian" cloud setup, with NOAA's, Natural Earth's and Tripo's sites. I'll approve it and type my Gemini key into the secure form when it asks.
>
> 2. TRIPO (Step 1c; Opus, high effort)
> - QUALITY FIRST. I don't like the Tripo fighter's quality: on the phone at far zoom (tripo-r2-fighter.jpg) it's blurry, with hardly any detail. Settle this before any more Tripo models are made, so nothing is made twice:
>   - Take out the black outline around the plane. I don't like it. The plane should read as a plane through a sharper render, not an outline.
>   - Re-render the same fighter sharper for phone pixel density (free) and show me.
>   - Tell me the credit cost of one HD fighter. After my OK, make it and show me normal-sharp vs HD side by side, at far and play zoom, on phone and desktop. Then I pick the quality for everything.
> - Plane badge fix for today's planes: yes, now (a few lines; Sonnet, low effort). Badge above the plane, no outline. It's the same fix the Tripo planes use, so nothing gets redone.
> - Concept pictures can go ahead now, since quality doesn't change them:
>   - Transport: B, the 6-wheel one. A looks like a scout car and could be mixed up with our recon vehicle. B reads as a troop carrier and fits the 3 soldiers climbing out of the back.
>   - Soldier: retry the picture without today's soldier attached, with his kit described in words (about $0.10). Show me.
> - Every doctrine keeps its own tank shape, like today. Never one tank repainted for all five. Build each doctrine's Tripo model from that doctrine's own tank picture, and put its camouflage on top. The same goes for every vehicle, aircraft and ship in the roster. Soldiers stay one model, recoloured per doctrine, as decided. If a doctrine has no tank picture of its own, make a Gemini concept first and show me (standing rule).
> - After I pick the quality: the transport (30 credits at normal), the soldier (75), and the other four doctrines' tanks (about 120), at the chosen quality, so I can see five different tanks before the roster. Tell me the total first if it's HD. Hard stop at the 275 credits left; no top-up without my OK.
> - Full roster: not yet. You may make the roster's concept pictures (about $1) and show me the sheets. No top-up until I've seen the soldier, the transport and the five tanks, and I've checked Tripo's current price.

How it was applied:
- Part 1 (map): the $1.60 Gemini test of ways (b) and (c) was run (about $1.70 in the end); the test pictures of Ankara, the Amazon and the Caucasus snow were sent before any full texture was built (docs/MAP-ZOOM-1209.md). The iron-meridian environment was asked for again and created; the running session could not move onto it, so a helper session on it fetched the public-domain data (no Gemini key needed there: Gemini stayed in this session, where the key already works).
- Part 2 (Tripo): passed word for word to the Tripo session (session_01KVGBc1ap4jrvH7QKg7RrWZ). The plane badge fix for today's planes was done here (Sonnet, low effort): the badge is placed above the plane's real drawn box; no outline added (the flat far icon's own dark casing, used below hex 14 px, is unchanged and is flagged to the owner).

## 23:45 UTC, answers on the texture tests and Tripo round 3 (verbatim)

> ANSWERS, 9 DECEMBER 23:45: map texture tests and Tripo round 3 (pass part 2 to the Tripo session)
>
> 1. MAP (Step 1b; Opus, high effort)
> - Base: way (c), the real data plus the Gemini ground pictures. Not (b).
> - I don't want it so realistic that it stops looking like a game. Make a game-look version of (c): same real mountains and coastlines, but colours graded warmer, a bit more saturated and softer, slightly painted, like CoN's map (con-map-enemy-red-zoom.png, con-more-menu.png). Show me it next to plain (c) at all four zooms, for Ankara, the Amazon and the Caucasus, both with the mountain add-on at the close zooms. Then I pick. Colour work only, no Gemini.
> - The flat far plane icon (below hex 14 px): take its thin dark edge out too, to match.
>
> 2. TRIPO (Step 1c; Opus, high effort)
> - The sharp re-render is better than round 2. Keep that render method for every model. But the original Gemini picture of the fighter still looks better than the 3D model. That's the bar: the models should look as detailed as their Gemini pictures.
> - Yes: make one HD fighter (about 60 credits, 215 left). Show me three side by side: the original Gemini picture, normal-sharp, and HD, at far and play zoom, on phone and desktop. Then I pick the quality for everything. If I pick HD, a top-up is fine for quality, but tell me the total first and wait for my OK before buying.
> - The frigate is approved: it looks way better than today's. Give it the same sharp re-render as the fighter (free). If I pick HD, it gets remade in HD too.
> - Soldier: C, the rifle held level in both hands.
> - Concept redos (about $0.05 each, about $0.20 in all):
>   - China's transport: make it clearly different from East's, not the same vehicle in another green.
>   - NATO's transport: no open rear door.
>   - NATO's and Europe's Mobile Anti-Air Guns: they read as tanks. Make them clearly anti-air guns.
> - After I pick the quality: the transport (B), the soldier (C), and the other four doctrines' tanks, each from its own doctrine's tank picture with its camouflage on top. Tell me the total first.

How it was applied:
- Part 1: way (c) is the base. The game look is a colour grade of (c) (tools/map-tex-grade.py: painted, softer, warmer, +15% saturation), shown next to plain (c) at four zooms for the three areas, with the mountain add-on at the close zooms; one extra column shows a CoN-like cooler grade, because the owner's CoN pictures are cool teal-green while the brief says warmer. No Gemini. The flat far plane icon's dark edge is out (index.html casedIconC; golden same).
- Part 2: passed word for word to the Tripo session.

