# Owner notes, 10 December 2026 (verbatim)

## 01:41 (owner's time), everything open: map pick, the city look, Tripo in HD (verbatim)

> EVERYTHING OPEN, 10 DECEMBER 01:41: map pick, the city look, and Tripo in HD (pass part 3 to the Tripo session)
>
> If this session is close to its context limit, write the handoff first and put all of this in it, so the next session starts with it.
>
> 1. MAP PICK (Step 1b, now; Opus, high effort)
> - I pick the warmer game look (c), with the mountain add-on at the close zooms. Not plain (c), not the CoN-like cooler.
> - Build it into the game for the test areas. Then show me: in-game shots on desktop and phone, the file size, phone speed, and the before/after zoom clip, as you planned.
> - Check that my green, the enemy red, the borders and the units still stand out clearly on the warm land. If any of them get lost, adjust those colours, not the land, and show me.
>
> 2. THE CITY LOOK (Step 2, first item; start right after the warm game look is in the game and I've OK'd it, so the cities sit on the final ground)
> - Gemini draws whole buildings, at the same camera angle and lighting as the map and our level 1-5 building pictures, so they look 3D without being models. Not flat textures. No Tripo or Blender for cities.
> - One shared set for every city in the world. No regional styles. Only the headquarters keeps its own regional or doctrine look.
> - A hard 30 building styles, ordinary buildings only: houses, apartment blocks, towers, shops, offices, factories, warehouses and so on. No stadiums, and nothing that's already a game building (hospitals and the like).
> - Order: make 6 first and show them in-game on Ankara, on the new map. After I OK the style, list the 30 types for my OK, then make the other 24 in that style. About $2.10 of Gemini in all; tell me first if it will cost more.
> - Big cities mix in more of the tall buildings; small towns are mostly houses. Flip and tint them for more variety at no cost.
> - Damaged versions come later (the damaged cities item), after the set is approved.
> - Model: Opus, high effort for the city look and placement; Sonnet, medium for the picture batches.
>
> 3. TRIPO IN HD (Step 1c, now, in the Tripo session; Opus, high effort)
> - HD for every Tripo model from now on. There's a real difference in game, and it's the closest to the Gemini pictures.
> - Keep the HD fighter as our fighter.
> - I topped up $20 on Tripo's API side. Read the new balance back from Tripo before you start, and tell me the number.
> - Next batch, all HD, in this order:
>   1. The soldier (C), with Tripo's auto-rig: model, skeleton, walk and fire.
>   2. The transport (B).
>   3. The other four doctrines' tanks, each from its own doctrine's tank picture with its camouflage on top.
>   4. Remake the frigate in HD.
> - Never go past the balance. Tell me what each model really cost.
> - Keep matching each model's tone to its own picture, as you did with the fighter and the frigate.
> - Then show me this batch in game: the soldiers getting out of the transport and standing in front of it, the five different tanks, and the HD frigate, on phone and desktop.
> - Full roster: HD, later. Nothing beyond this batch until I've seen it in game.

How it was applied:
- Saved on shots as messages/2026-12-10/01-41-owner-everything-open-map-city-tripo-hd.md.
- Part 3 passed word for word to the Tripo session (session_01KVGBc1ap4jrvH7QKg7RrWZ), 10 Dec ~05:58 UTC.
- Part 1: the warm game look ('g' grade of way (c), tools/map-tex-grade.py) with the mountain add-on at the close zooms is being built into the game for the test areas (Ankara, the Amazon, the Caucasus), then in-game shots, file size, phone speed, the zoom clip, and the colour check of own green / enemy red / borders / units (adjust those colours, not the land).
- Part 2 (city look) waits for the owner's OK of the warm map in game. Then 6 buildings first on Ankara (Opus high for look/placement, Sonnet medium for batches; ~$2.10 in all, tell first if more).

## 03:29 (owner's time), map OK (verbatim)

> MAP OK, 10 DECEMBER 03:29 (Step 1b; Opus, high effort)
>
> - The warm game look in the game: OK. Keep it.
> - Yes: make other countries' grey tint lighter over the new ground, so jungles stay green and deserts stay warm. Show me.
> - My green and the enemy red stay solid up close, as they are now, with your stronger tint fix. No see-through.
> - Keep the mountain add-on (about 17 MB), since a phone only loads the pages in view.
> - Next: start the city look (Step 2) as written in my 01:41 block: 6 buildings first, on Ankara, on the new map. Then the full world texture.

How it was applied: see docs/QUEUE.md Step 1b / Step 2 lines of 2026-12-10 and docs/MAP-ZOOM-1209.md.

## 04:55 (owner's time), everything open: quality rule, map, Tripo, population and VP, city levels, damaged cities, rest of 1b (verbatim)

EVERYTHING OPEN, 10 DECEMBER 04:55: quality rule, map, Tripo, population and VP, city levels, damaged cities, and the rest of Step 1b (pass part 2 to the Tripo session)

ORDER: part 2 runs in the Tripo session now. In the main session: part 3's proposal and part 4's first two points now, then the rest in the order written. Nothing merges without my OK. Dev Build first.

0. STANDING RULE (add to docs/STANDING-RULES.md)
- Never cut game quality to save money: not Gemini, Tripo, Blender or file size. The only place to save is picking the right model and effort for each job. If a cheaper way looks worse, take the better one and tell me the cost.

1. MAP
- The lighter grey tint: good, keep it.

2. TRIPO (Tripo session; Opus, high effort)
- The HD batch looks good. Make the Europe tank in HD (40 credits), so all five tanks match.
- Full roster in HD: send me the plan first. List every model per doctrine, the credits for each and the total, and how many credits we're short of the 1,910 left. Nothing gets made until I OK it and top up.
- Every doctrine gets its own transport and its own vehicles from its own concept picture, with its camouflage on top. Soldiers stay one model, recoloured per doctrine.
- Any unit without a picture yet gets a Gemini concept first, and I OK it (standing rule).

3. POPULATION AND VICTORY POINTS, LIKE CON (proposal first, wait for my OK; Opus, high effort)
- Today every province is worth 1 VP, and population only feeds manpower. Change it to CoN's way: every city has a population level from 1 to 7 (con-administration-cities-tab.png: Ashgabat 6, Herat 6, Islamabad 5). A city is worth its population level in VP.
- Population still grows with high morale and drops with war damage and chemical, biological and nuclear strikes. Propose how the levels go up and down.
- Propose what non-city provinces are worth, the new VP limits, and how the AI should value cities.
- Show me the numbers before any code.

4. THE CITY LOOK AND CITY LEVELS 1 TO 7 (Opus, high effort; Sonnet, medium for the picture batches)
- Now: the style of the 6 buildings is OK. Make them fuller on their lots, so cities look as packed as before, and show me Ankara again.
- Now: today's buildings are too short for the big cities. List the 30 types for my OK, with enough tall buildings (towers, high-rises, office blocks) for levels 6 and 7. If 30 isn't enough for 7 clearly different levels, propose more.
- After part 3 and the list are OK'd: make the rest of the buildings in this style, and build the city levels together, so city placement is built once. Each population level gets its own look: bigger, denser and with more and taller towers as the level rises. Level 7 is a packed capital, level 1 a small town. A city's look changes live when its level goes up or down.
- Show me all 7 levels side by side, in game, on desktop and phone. Then put them on every town, then the full world texture.

5. DAMAGED CITIES (after the building set is approved; Opus, high effort)
- Every building gets two damage stages, damaged and ruined, in the same style, plus rubble, craters, smoke and fire.
- Every population level shows its damage from these, depending on how hard the city has been hit, so each level gets its own damaged look.
- Propose the best-looking way and show me a damaged level 2, 4 and 7 before doing all of it.

6. THE REST OF STEP 1b (after the full world texture; confirm they're all still in the plan)
- The city diamonds and dark province dots replaced by the resource bubbles (UNI-15 overridden).
- Small city names fading in as I zoom.
- The naval port anchors only appearing much closer in than now. They still show far too early.
- Realistic clouds that fade out sooner.
- The soft day/night edge.
- Every zoom level loaded ahead of time.
- Roads round two.

## 05:55 (owner's time), answers: city types, population and VP, the HD roster, hosting (verbatim)

ANSWERS, 10 DECEMBER 05:55: city types, population and VP, the HD roster, and hosting (pass part 2 to the Tripo session)

1. CITIES AND VP (main session; Opus, high effort; Sonnet, medium for the picture batches)
- The 36 building types: OK.
- Population and VP, OK as proposed: levels 1-7 from real metro population, capital one level up, a city worth its level, other provinces worth 1, the growth and damage rules, the AI valuing cities by level, old saves getting their levels on load. Winning by holding capitals stays.
- NOT OK: the win limits. They're far too easy (Turkey from 81 to 286 is only about 3.5x its start). Do it CoN's way instead:
  - One fixed solo limit for everyone, not one based on a nation's start. In my CoN screenshots the solo limit is 1,850, and I had 79 as Afghanistan on day 28.
  - Coalition limits scaled by members, like CoN: about 1.6x for 2 members and 3.2x for 5 (2,960 and 5,920 in my screenshots), in between for 3 and 4.
  - Set the numbers by testing: run AI-only games at full length and pick limits where a strong player or coalition only gets there around day 25-30. In my CoN game, the best coalition was only 43% of the way on day 28.
  - Show me the test results and the limits before they go in.
- Then: the other 30 buildings and the city levels together, as planned.

2. TRIPO (Tripo session; Opus, high effort)
- The full HD roster plan: OK, including Paratroopers and Marines as their own models.
- I'm topping up $32 (3,200 credits) on Tripo's API side. Read the balance back before you start, and never go past it.
- The 4 soldier pose pictures (about $0.40, 2 options each, weapon held clear of the body like soldier C): yes. Show me.
- Pictures I still have to decide on myself: the transport for NATO, East, China and Export, the Mobile Anti-Air Gun for all five, and the 8 on unit-art-3 (Jammer, Heavy Bomber, Maritime Patrol, AWACS, Stealth Bomber, Special Forces, Paratroopers, Marines). Put them on one sheet, mark the ones that copy a real aircraft or vehicle, with your redo suggestion for each, and send it to me.
- Start the roster with the units whose pictures are already OK'd. Units waiting on my picture decisions wait.

3. HOSTING (main session)
- Keep the roster at full quality. Propose the best way to host the unit sheets (a second host or the phone app): setup, cost, and load speed on phone. I decide before the roster goes into a Dev Build.

## Owner, after 05:55 (change to part 2, for the Tripo session)

CHANGE TO PART 2 (pass to the Tripo session): no top-up tonight. Use the current balance (about 1,870 credits). Read it back before you start, and never go past it. When it runs low, stop and tell me. I'll top up the $32 tomorrow.

## Owner, overnight rules (10 Dec, UTC ~11:05)

OVERNIGHT RULES (main session, pass the Tripo parts on). Don't stop working while I'm asleep. We're under the daily usage limit, so use it.

1. WHEN YOU'RE WAITING ON ME: don't stop. Put the question in one list for me, then move on to the next queued task that doesn't depend on the answer. Follow the order in docs/QUEUE.md, so the things other tasks depend on come first and nothing gets redone. That covers the step 1 quick fixes, the step 1b leftovers, the Gemini icon pass, the step 2 plane landing rule, and the Nuclear Submarine and globe proposals. Skip anything that needs one of my open decisions (the win limits, the picture sheet, hosting, gold packs).
2. CONTEXT: if your context fills tonight, keep going after it compacts. Don't wait for a new session. Keep docs/HANDOFF.md up to date at each clean stopping point, so I can switch in the morning.
3. MODELS: same rules as always, the right model and effort for each task. Opus, high for hard work; Sonnet, medium for simple fixes and picture batches. Quality comes first.
4. SAFETY: put the work on Dev Builds and job branches. Nothing merges to master without my OK. Don't make my decisions for me. List them instead.
5. TRIPO (pass to the Tripo session): no top-up tonight. Use the current balance (about 1,870 credits). Read it back before you start, and never go past it. Keep building the units whose pictures are OK'd. When credits run low, stop spending, tell me, and do any prep that costs nothing. I'll top up the $32 tomorrow.
6. In the morning, send me one reply listing what you finished, what's on which Dev Build, and every question waiting for me.

(Passed word for word to the Tripo session.)


## Owner 10 December 16:48 (verbatim; received 21:49 UTC)

> 10 DECEMBER 16:48: EVERYTHING IN ONE. Paste this same block into BOTH sessions. The main session does part A, the Tripo session does part B. Both follow the rule in part C.
> 
> A. MAIN SESSION
> 
> 1. FIRST, TELL ME (no model needed)
> - Why did you go quiet after about 10:00 this morning? A usage limit, waiting on me, or something else?
> - Then send the morning summary I asked for: what you finished, what's on which Dev Build, what's merged where, the VP test results, the hosting proposal, and every question waiting for me.
> - Also list every call you made yourself overnight without asking me, so I can check them.
> 
> 2. MERGE THE TRIPO UNITS (Opus, high effort): my OK.
> - Merge the Tripo units built so far (tripo-test) into master, and make them the units the game uses, with no ?tripo=1 needed.
> - Before the next Dev Build, check the unit files fit the Dev Build host (about 500 files and 256 MB a version; v85 used 453 files). If they don't fit, show me the hosting options first and don't publish a cut-down version.
> - Later Tripo batches merge the same way, after I've seen them.
> 
> 3. CITIES (Opus, high effort; Sonnet, medium for the Gemini texture batches)
> - The new cities are too big. They run into each other, and you can't tell where one city ends and the next begins. Each city must stay inside its own province, with a clear edge, and read as its own city.
> - The Gemini building pictures look like flat pictures pasted on the map. Go back to buildings built in code (3D shapes), with Gemini textures on them.
> - Keep the rest of the plan: the 36 building types, city levels 1-7 changing the look live, and the damaged stages. Just build them this new way.
> - Test first: Ankara and one crowded area (like Western Europe), at levels 1, 4 and 7, on desktop and phone, before and after. Show me before you do all of them. Hold the rest of the city work until I OK the test, so nothing gets made twice.
> 
> 4. PROVINCE BUBBLES (Sonnet, medium effort)
> - Right now every province has a bubble, even ones with no resource, which show manpower. That's far too many bubbles.
> - Bubbles only on provinces that produce a resource. No manpower-only bubbles.
> 
> 5. A BUG THE TRIPO SESSION FOUND (Sonnet, medium effort)
> - When a plane and a ground unit of the same side both stand still, the plane is drawn under the ground unit (index.html, the cluster sort near line 13760). Planes go on top.
> 
> Put the fixes on a Dev Build for me to check.
> 
> B. TRIPO SESSION (Opus, high effort)
> 
> 1. TOP-UP: I'm adding the $32 (3,200 credits). Read the balance back before you start and before every model, and never go past it. Start with the 25 OK'd models that are waiting (Cruiser, Aircraft Carrier, Recon UAV, Strike Drone, Swarm Drones).
> 
> 2. SOLDIER POSES: pose B (the low ready) for all four: Special Forces, Paratroopers, Marines and Contract Riflemen.
> - Special Forces B and Paratroopers B have the drawn outlines. Redo those two in the same pose without the outlines (about $0.10).
> - Animation: all I want is a little movement in the hands and the feet walking. Keep it simple. The gun has to move with the hands and never bend.
> - Build one soldier first, show me it walking in the game (desktop and phone), then do the other three after my OK.
> 
> 3. THE PICTURE SHEET: make new versions of all 39 red ones, with designs of our own, as you suggested under each row (about $2). Also:
> - The Europe AWACS: its radar dome floats out over the right wing. Put the dome on top of the body, centred, just behind the wings.
> - Any picture with a drawn black outline: a new version in the same design, without the outline.
> - Keep the old pictures. Show me each old one next to its new one (before and after), split into parts I can zoom into on my phone. I pick old or new for each one. I may keep some of the old ones.
> - Build NOTHING from these pictures until I've picked. The 10 green ones wait too, so every unit type is built in one go.
> 
> 4. THE 18 BUILT UNITS THAT LOOK LIKE REAL ONES: keep them as they are, unless one has a black outline. Check all 46 built models for drawn black outlines. Any that have one get a new picture without the outline. Show me before and after, and the credits, before you build a new model.
> 
> 5. ROCKET ARTILLERY AND MOBILE SAM LOOK TOO ALIKE: both have boxy launchers on the back, so on the map they read as the same unit. Make new pictures for two options and show me each next to today's:
> - Option 1: change the SAMs (a radar dish and long round missiles pointing up, so they read as air defence). The rocket artillery stays.
> - Option 2: change the rocket artillery instead. The SAMs stay.
> I pick. Build nothing for this until I do.
> 
> C. STANDING RULE FOR BOTH SESSIONS: DON'T DECIDE FOR ME
> - When you don't know what I want on anything I'd see or feel in the game (looks, sizes, what shows on the map, how something plays), don't pick it yourself. Put the question on my list, park that item, and keep going with other queued work that's already decided.
> - Never stop working because of a question, and never guess either.
> - Add this rule to the docs, so every new session follows it.
> - Nothing merges to master without my OK. The Tripo units in A2 have it.


## Owner 10 December 17:10 (verbatim; received about 22:00 UTC)

> NEW BLOCK, 10 DECEMBER 17:10 (main session)
> 
> 1. SIDE BUTTONS: the new side buttons on the right are OK. Keep them.
> 
> 2. THE MISSILE DROPDOWN (Opus, high effort): it looks early and blocky, not in the same style as the rest of the game. Redo it in the same polished style as the new side buttons and panels, like CoN's. Show me before and after on desktop and phone before it goes on a Dev Build.
> 
> 3. RESEARCH HEADER (Opus, high effort): the pale-to-colour fade is there, but it only reads a little. I want it to feel like a flag, like CoN's (shots/2026-12-09/owner-refs/con-research-header-gradient.png):
> - The band itself looks like a waving flag: cloth with ripples and light streaks running across it, not a flat gradient.
> - White on the left behind the title, sweeping into the doctrine's colour in strong streaks.
> - The doctrine badge sits on a solid block of the doctrine's colour at the right end.
> - The same feel, softer, on the Slot #1 / Slot #2 labels.
> - Show me before and after next to the CoN picture, on desktop and phone, for all five doctrines' colours, before it goes on a Dev Build.
> 
> 4. DUG-IN ICON (Sonnet, medium effort): it shows even when I'm zoomed far out, where it's useless and just adds clutter. Hide it when zoomed out, and show it only once you're close enough to see the units clearly. Show me the zoom where it starts appearing, on desktop and phone.
> 
> 5. DIPLOMACY PEACE ICON (Sonnet, medium effort; Gemini for the pictures): I don't like it. It doesn't read as "peace" at a glance. Make 3 new options that anyone would read as peace straight away, even small (for example a white dove with an olive branch, a handshake, a white flag), in the same polished style as the new side buttons. Show them on one sheet next to today's, in the Diplomacy screen, on desktop and phone. I pick. If the other icons in the same set would then look out of place next to it, show me those too.
> 
> 6. CARGO SHIPS (Opus, high effort): they're still hidden when a game starts. Show them on the map by default from the start, so players can see the trade routes and blockade or raid them. I can still turn them off in the setting.
> - Show me the map with them on (a busy sea area and a zoomed-out view, desktop and phone).
> - If it looks too busy, propose showing fewer ships, and say whether that changes the trade itself or only how many are drawn. I pick.
> 
> 7. EXPLOSIONS (Opus, high effort): we haven't started these yet. Start now.
> - First tell me where they stand: the November clips and FX-2 on fx-video (never merged), and the queued item "strike and blast effects per weapon and battle blasts".
> - Then show me a plan with examples: the missile strikes, each warhead looking clearly different (conventional, chemical, nuclear), on each missile type (cruise, ballistic, ICBM); battle blasts when units fight; hits on cities; and how they look on the globe view. Quality first.
> - Show me the examples in the game, on desktop and phone, before you build them all. I pick.
> 
> 8. CITIES, ADD TO THE REBUILD (part of the city job in my 16:48 block): buildings near the sea get cut off. Any building with the sea to its north loses its top (Istanbul shows it well): the building stands on land, but the part that rises over the water is cut away. Don't fix the old picture version, since it's being replaced. In the new code-built cities, a building on land draws whole, even where it rises over the sea, a province edge or a drawing tile. Add Istanbul and one more coastal city with the sea to the north to the city test, so I can check it.
> 
> 9. CLOUDS (Sonnet, medium effort): take the normal clouds off the map. They're too hard to get right. Keep clouds on the globe view, where they look nice. Drop the queued "realistic clouds" work for the map.
> - Exception: keep the snow clouds on the map, like the one I see over Russia. Those look cool.
> - Show me a sheet of which clouds stay and which go, before and after, on desktop and phone.
> - If the clouds show anything that matters in play (weather that changes fighting or movement), tell me before you remove them.
> 
> 10. BUILDING UNDER CONSTRUCTION (Opus, high effort):
> - Take out the yellow progress circle on buildings being built. The time left stays in the building's panel.
> - Then make the construction itself better animated, so it clearly reads as "being built" and feels alive: a crane, plus things like scaffolding rising with the progress, dust and a truck or two.
> - Show me the crane done two ways: from a Gemini picture, and built in code as a 3D shape (like the new code-built buildings). Short clips in the game, on desktop and phone, next to today's. I pick.
> - It must stay light on phone speed, and stop moving with Battery saver on.

## 11 Dec 01:10 UTC (owner 10 Dec 20:10 local): HOSTING, verbatim

> HOSTING, 10 DECEMBER 20:10 (main session; Opus, medium effort). DO THIS FIRST, then carry on with your queue.
> 
> 1. HOSTING: Cloudflare. Already done on my side: I made my free Cloudflare account and authorized Cloudflare on GitHub.
> 
> 2. WHAT I SEE IN CLOUDFLARE: Workers & Pages shows "Create application" with: From Git repository, Start with Hello World, Select template, Upload your static files. I don't see a Pages tab. Work with what's there (Workers with static assets if Pages is gone), and check the limits again for whichever you use (files, size per file, total).
> 
> 3. LOCKED: put the game behind a login (Cloudflare Access / Zero Trust, email one-time code, free up to 50 people). Only emails on my list get in. Start with just me. I'll type my email into the Access settings myself. Don't write my email anywhere in the repo or on shots.
> 
> 4. MY SIDE, KEPT SAFE AND SIMPLE:
> - I connect the GitHub repo myself in the Cloudflare dashboard, so no password or token goes through a chat or into the repo.
> - If you truly need a token, tell me exactly which minimal permissions it needs and where to put it safely. Never ask me to paste it in a chat.
> - Give me the steps one at a time, short, written for my phone, naming the exact buttons I'll see.
> 
> 5. YOUR SIDE:
> - Set up everything else: which branch builds, the build settings, the files' sizes against the per-file limit (the world texture and the mountain add-on included), and the login.
> - Check it fully: the Tripo units, the full world texture and v88's fixes all working, desktop and phone, load times on phone, no page errors.
> - From now on, Dev Builds go there. Tell me if the claude.ai Dev Build should stay for anything.
> - Send me the link once it's checked.

## 11 Dec 06:06 UTC (owner 01:06 local): CITIES DECISION (verbatim on shots messages/2026-12-11/06-06-owner-cities-decision.md)
Queued after hosting is live and locked: back to the v85 code-built city shapes; Gemini textures on those same buildings (cost first, balance ~$9);
rules (levels, VP by level, growth, AI by level) stay; list anything else tied to the picture cities and ask first; park picture cities and
rounds 3/4 on their branches; point 10 construction options (crane in code + Gemini picture) to match; three-way sheets
(v88 / v85 plain / v85 + Gemini) at Ankara, Istanbul, Brussels, desktop and phone; owner picks before the Dev Build.

## 11 Dec 07:02 UTC (owner 02:02 local): ANSWERS PART 2 (verbatim)

MAIN SESSION, 11 DECEMBER 02:02: MY ANSWERS FROM TONIGHT, PART 2. It includes my 01:34 explosions answers again, so it's all in one place (same answers). After the hosting and the cities, in your queue order.

1. EXPLOSIONS (Opus, high):
- Look: a mix. Code builds the shape and movement, with high-quality fire and smoke textures rendered in Blender on top. Run Blender in your cloud workspace if you can, otherwise tell me and we'll use my Mac's.
- Chemical: vivid yellow-green gas. Every chemical missile, cruise or ballistic, bursts in the air and scatters bomblets that release the gas.
- No extra arrival streaks: the missiles already look different in flight.
- Nuclear: a flash, a shockwave dome, the mushroom cloud, and fallout drifting with the wind.
- Battle blasts by unit kind (tanks cannon, infantry gunfire and dust that reads on the red tint, artillery shell bursts, ships naval fire).
- City hits: the harder the hit, the more buildings burn, starting on the side the attack comes from. A missile burns where it lands. Burning, then damage stage 1, stage 2 and rubble are ONE job, built right after I OK the restored v85 cities.
- Globe: ballistic missiles and ICBMs show, flying in their arcs and exploding where they land. No cruise missiles on the globe.
- Sounds: three booms (conventional, chemical, nuclear) from Sonniss's free GDC 2026 bundle (royalty-free, commercial use, no credit; no AI training on it, and don't republish the sounds unchanged). I'll download it on my Mac, so tell me which files to look for and how to get them to you.
- Close the fx-video branch.
- Tap a missile in flight like a unit: a card with its type, owner, warhead (enemy ones too), target, time to impact and HP.
- Show me examples in the game, desktop and phone, before you build them all.

2. MISSILES, CoN STYLE (Opus, high; a plan first, show me before building, it's a big rules change):
- Research and build three warheads: conventional, chemical, nuclear. Missiles themselves are not built.
- The launcher decides the missile: a cruise launcher fires a cruise missile, a ballistic launcher a ballistic one, and so on. Each shot uses up warheads, and ballistic uses more per shot than cruise. Match CoN's numbers.
- The missile panel shows only the three warhead counts plus the silos, in the new panel's style that I liked (on ui-polish-1210), with new Gemini warhead pictures.
- Naval mines come later: add them to LATER.md.
- Tell me what happens to missiles already built in old saves.

3. MAP MARKERS (Sonnet, medium):
- Planes on top: ALL planes, allies' too.
- Dug-in icon: keep it close-in only (where the 3D units appear).
- Resource bubbles: they appear closer than now, but a bit before the dug-in icon. Make them like CoN's (shots/2026-12-11/owner-refs/con-resource-pins-afghanistan.png, already on shots): a teardrop pin with the resource picture inside and a soft light glow, not a hard outline. The same neutral look on my land and enemy land.
- City names show the city's level in brackets, like CoN: "Kunduz(7)".
- Plane tags: one tag symbol per unit family. Fighters keep the new one they have now. All the heavies (heavy bombers, stealth bombers, AWACS, naval patrol) share one new symbol. Infantry share one, artillery share one, and so on for every family. Show me the options for the new ones.

How it was applied (branch markers-1211, 2026-12-12):
- Planes on top: every wing's aircraft (the player's, an ally's, an enemy's) is drawn first, then every wing's badge, so no plane ever lies under another wing's badge; the aircraft pass was already after all ground counters and markers.
- Dug-in icon: unchanged, it already shows only from DUG_HEX (hexPx 122, fading in over 14), where the 3D units come in (TM_F0).
- Resource bubbles: now a teardrop pin with the C14 picture, a soft light glow and a faint dark halo, no outline, the same on any land. Bands (BUB_BAND) end just before the dug-in icon: big cities fade in over DUG_HEX-46..-30, the countryside over DUG_HEX-28..-12. ?bubz=old brings back the old far bands.
- City names: "Name(level)" with no space (cityLbl), on every name drawn on the map. A capital that is not a city keeps its plain name.
- Tag symbols: today's look stays; ?tags=A|B|C (or ?tags=inf:A,armour:C,heavy:B) shows the new options for eight families (infantry, armour, artillery, air defence, electronic warfare, helicopters, heavies, drones). Fighters and rebels untouched, ships skipped. Sheet: node tools/markers-tags-sheet.js out.jpg. Nothing is picked.

4. CARGO SHIPS (Sonnet, medium):
- No setting anymore: cargo ships are always on.
- Zoomed out, spread the ships across the lanes, so the lanes don't look empty.
- Fully zoomed out: no ships and no lane lines.
- Lane lines stay hidden normally, and show only when I select a warship or fleet, or pick Blockade, Raid or Escort.
- The 3D cargo ship and tanker come from the Tripo session.

5. WORLD TEXTURE: keep the mountain add-on at full quality (60 MB is fine). Keep the snow-line fix. Try a smoother finish at the closest zoom on phones. The extra phone drawing time is accepted.

6. RESEARCH HEADER AND EMBLEMS:
- Keep TODAY's research header and slot labels (the "before"). No streaks.
- New doctrine emblems in the polished side-button style, a few options for each of the five doctrines, used everywhere the emblems appear (Gemini; Sonnet, medium). I pick.

7. DIPLOMACY ICONS: the dove for peace, plus a bolder version without the frame for the small list size. Redo the other five relation icons (war, ceasefire, non-aggression, right of way, shared intel) to match.

8. UNIT PICTURES: once all the Tripo models are done, redo the unit pictures from the 3D models everywhere: research tree, recruit menu and unit cards.

9. SIDE BUTTONS: keep them as they are, including the advisor portrait and the small symbols. No redo.

10. HIDE the Achievements screen and the Command Pass tab for now, and add both to LATER.md, to build after the store.

11. HOSPITAL GROWTH: match CoN's growth boost. I remember it as about 0.6; check what's known and propose the number.

12. PARKED until later: the logos and app icons (until I pick the name), the coalition flags (idea for later: a coalition's flag built from its founder's colours and an emblem the leader picks), and the gold-bar stamp.

13. CASUALTY COUNTING: turn it ON with the numbers in docs/CASUALTIES-PROPOSAL-1211.md.

14. BRANCHES: keep ui-polish-1210 (the panel style lives there). Check whether quick-fixes-1130 and qf-badges are really fully merged (they don't show as merged in the history), and tell me. xp-ranks is fully in master.

The store decisions and the proposals come later.

## 11 Dec 08:45 UTC (owner 03:45 local; written 01:25): ANSWERS PART 1 (verbatim)

MAIN SESSION, 11 DECEMBER 03:45: MY ANSWERS, PART 1. I wrote this at 01:25, but it never reached you. Part 2 (02:02) you already have. This answers your parked cloud question too. After the hosting and the cities, in your queue order.

1. CLOUDS AND WEATHER (Sonnet, medium):
- Remove rain storms from the game completely, rules and pictures.
- Blizzards become looks only: no grounding planes, no slowdown.
- Show the snow clouds over the whole far north (Greenland, northern Canada, the Arctic).
- The globe keeps its cloud cover.
2. WIN LIMITS (Opus, high): CoN's way, by proportion, not CoN's raw numbers (our world is about 4,780 VP).
- Work out how high the world's total VP can grow by day 25-30 with cities growing at full morale.
- Set the solo limit at 25% of that, with coalitions at 1.6x for 2 members and 3.2x for 5 (in between for 3 and 4, as in COAL_VP_F).
- Put it in and tell me the final numbers.
3. CITY GROWTH: 1% a day is OK.
4. HOSPITALS (Opus, high): build them now, from LATER.md, with the Gemini pictures already made (assets/art-src/ba-ab-hospital-*, ba-ab-field-hospital-*).
- Hospital in cities, 5 levels, like CoN's Military Hospital: mainly healing. Level 5 heals troops 6 HP a day, with the lower levels scaled like CoN's. Use the hospitalF(p) hook.
- Plus a small city-growth boost like CoN's (see part 2, point 11).
- Field Hospital, buildable near the front, heals slower than a city Hospital.
- Show me before it goes on a Dev Build.
5. TRIPO UNITS IN THE GAME:
- Every nation uses the 3D units: yes.
- Units without a 3D model yet keep their old look until their batch arrives: OK.
- Loading: start downloading all the 3D units in the background as soon as the game opens (menu, lobby, picking a nation), with a small progress bar. Units for the player's area come first. Keep them saved on the device, so it only happens once. Don't ask on mobile data, it's part of the game. If one still isn't ready in a match, fade it in softly instead of popping from the old look.

How it was applied (point 4, CARGO SHIPS, branch cargo-1211, 2026-12-12):
- No setting: the Shipping routes row is gone from Settings; an old saved value (on or off) is dropped at load. Ships are always on.
- Fully zoomed out (view.s at the minimum zoom, or the globe): no ships, trucks or dots, and no lane lines at all (also the blockade and detour lines and the warship's sea lanes). They fade in over the first 26% of zoom above the minimum (hex 4.7 on a 1600x900 desktop, 3.2 on the phone at the minimum).
- Spread: a frame aims for 36 ships close in, up to 110 zoomed out (trBudget, hex 18 down to 9), shared out over the lanes: each lane keeps its first ship, then an even share, evenly spaced along it (low-discrepancy order per lane), from last frame's count of ships and lanes, so ships do not jump while zooming. Before, the first lanes in the list took all 36 and the rest stayed empty (549 asked, 36 drawn over the Mediterranean on the desktop at hex 7). TRSHCAP (the hard ceiling in tradeShip) is 120.
- Lane lines are hidden by default. They show (as before, all trade lanes plus the warship's sea lanes) while a warship or fleet is selected (the Escort, Raid and Blockade buttons are on its army bar, so picking them is covered), also for a known foreign fleet you tapped. Blockaded routes keep showing without selection (red where cut, orange detours). ?lanes=on keeps the lines always showing (the old look).
- The Trade map mode does not exist in the game (the map styles are Political and Terrain), so nothing to keep or remove.
- Not touched: tradeShip and trKind (the 3D ship models come from the Tripo session); only the TRSH constant line above tradeShip changed (TRSHCAP, trBudget, the counters).
MAIN SESSION, 12 DECEMBER 01:46: MERGE EVERYTHING, PLUS MY CITY ANSWERS. This replaces my "don't merge anything" note. Opus, high for the merges and for judging the textures; Sonnet, medium is fine for the plain code jobs.

1. MERGE EVERYTHING NOW, with your recommended choices. Don't send me the ~70 look questions. Take the option you'd recommend for each one, and where there's no clear pick, go with the closest to Conflict of Nations. I'll check it all in the game and tell you what bugs me.
- Merge in your rehearsal order into master, and update the Dev Build: cities-v85, markers, cargo, win limits + hospitals, weather, quick fixes, the old-save fix, the emblems + diplomacy icons (wire in your recommended picks), the map texture smoothing, the explosions + memory fix, and the 3D unit preload.
- Explosions: turn them on in the real game, not only as examples, so I see them in play. Battle blasts follow the shooter's weapon.
- Missile warheads: build the plan with your recommended answers, CoN style: research conventional, chemical and nuclear warheads, show how many you have, and a ballistic missile uses more of them per shot.
- Tripo: merge tripo-test (all the models I OK'd tonight) using your merge notes. The Tripo session is still working on batches 2-3, the rocket artillery (option 3) and the swarm spacing. Merge those too when it reports them done.
- Sounds: when you're ready for the Sonniss sounds, send me the exact steps to do on my Mac.
- Run your usual checks before each merge (game results, Cloudflare build, phone speed). If something truly needs me, park it and keep going.

2. VIDEOS, NOT FRAME-BY-FRAME: from now on, show me anything that moves as a short video (MP4), not as frame-by-frame sheets. Start with the explosions: one short clip each for the ballistic missile (conventional, chemical, nuclear), the cruise missile, the ICBM and the battle blasts (tank, infantry, artillery, naval), desktop and phone, on the shots branch. Same for the construction animation and anything else that moves.

3. CITIES, C1 TO C5 (follow-up jobs after the merge; merge them too when your checks pass, no need to show me first):
- C5: textured v85 wins. Make the textures stronger: bolder, more detailed walls and roofs, clearer windows, roof tiles and regional colours, so they show at normal zoom, not only zoomed right in. This covers C3 and C4: redo every weak tile, and don't let them come out darker than plain v85. The Gemini cost is fine, don't stop to ask.
- C1: build the buildings next to the coast shorter in code, so their tops stay over land and nothing gets cut off (Istanbul, Tunis, everywhere).
- C2, construction: keep today's stages (dirt pad, then the concrete frame going up, with today's crane), but sharper, with more pixels. Take out the yellow ring. Drop options 1, 2, 3 and g.

4. WHEN IT'S ALL IN: send me one short list of every choice you made, grouped by feature, and the Dev Build link, so I know what to look for.

MAIN SESSION, ADD-ON TO MY 01:50 BLOCK: SMALL MOVEMENTS IN CODE (Opus, medium). Do this after the merges.

1. ARTILLERY RECOIL: when artillery fires, the unit gives a small recoil (a quick kick back, then settles), with a muzzle flash. Done in code on the existing 3D unit pictures, no new Tripo models or rigging.
2. Tell me what other small movements you can do the same way in code, without new Tripo credits. For example: tanks recoiling when they fire, the turret turning toward the target, rocket pods tilting up before a launch, SAM launchers raising. Say which ones need the 3D models split into parts in Blender, and which can be done on today's pictures.
3. Show me all of it as short videos (MP4), desktop and phone, next to today's look. Nothing from point 2 goes in until I OK it; the artillery recoil can go in when your checks pass.
