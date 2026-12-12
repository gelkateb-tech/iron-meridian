10 DECEMBER 16:48: EVERYTHING IN ONE. Paste this same block into BOTH sessions. The main session does part A, the Tripo session does part B. Both follow the rule in part C.

A. MAIN SESSION

1. FIRST, TELL ME (no model needed)
- Why did you go quiet after about 10:00 this morning? A usage limit, waiting on me, or something else?
- Then send the morning summary I asked for: what you finished, what's on which Dev Build, what's merged where, the VP test results, the hosting proposal, and every question waiting for me.
- Also list every call you made yourself overnight without asking me, so I can check them.

2. MERGE THE TRIPO UNITS (Opus, high effort): my OK.
- Merge the Tripo units built so far (tripo-test) into master, and make them the units the game uses, with no ?tripo=1 needed.
- Before the next Dev Build, check the unit files fit the Dev Build host (about 500 files and 256 MB a version; v85 used 453 files). If they don't fit, show me the hosting options first and don't publish a cut-down version.
- Later Tripo batches merge the same way, after I've seen them.

3. CITIES (Opus, high effort; Sonnet, medium for the Gemini texture batches)
- The new cities are too big. They run into each other, and you can't tell where one city ends and the next begins. Each city must stay inside its own province, with a clear edge, and read as its own city.
- The Gemini building pictures look like flat pictures pasted on the map. Go back to buildings built in code (3D shapes), with Gemini textures on them.
- Keep the rest of the plan: the 36 building types, city levels 1-7 changing the look live, and the damaged stages. Just build them this new way.
- Test first: Ankara and one crowded area (like Western Europe), at levels 1, 4 and 7, on desktop and phone, before and after. Show me before you do all of them. Hold the rest of the city work until I OK the test, so nothing gets made twice.

4. PROVINCE BUBBLES (Sonnet, medium effort)
- Right now every province has a bubble, even ones with no resource, which show manpower. That's far too many bubbles.
- Bubbles only on provinces that produce a resource. No manpower-only bubbles.

5. A BUG THE TRIPO SESSION FOUND (Sonnet, medium effort)
- When a plane and a ground unit of the same side both stand still, the plane is drawn under the ground unit (index.html, the cluster sort near line 13760). Planes go on top.

Put the fixes on a Dev Build for me to check.

B. TRIPO SESSION (Opus, high effort)

1. TOP-UP: I'm adding the $32 (3,200 credits). Read the balance back before you start and before every model, and never go past it. Start with the 25 OK'd models that are waiting (Cruiser, Aircraft Carrier, Recon UAV, Strike Drone, Swarm Drones).

2. SOLDIER POSES: pose B (the low ready) for all four: Special Forces, Paratroopers, Marines and Contract Riflemen.
- Special Forces B and Paratroopers B have the drawn outlines. Redo those two in the same pose without the outlines (about $0.10).
- Animation: all I want is a little movement in the hands and the feet walking. Keep it simple. The gun has to move with the hands and never bend.
- Build one soldier first, show me it walking in the game (desktop and phone), then do the other three after my OK.

3. THE PICTURE SHEET: make new versions of all 39 red ones, with designs of our own, as you suggested under each row (about $2). Also:
- The Europe AWACS: its radar dome floats out over the right wing. Put the dome on top of the body, centred, just behind the wings.
- Any picture with a drawn black outline: a new version in the same design, without the outline.
- Keep the old pictures. Show me each old one next to its new one (before and after), split into parts I can zoom into on my phone. I pick old or new for each one. I may keep some of the old ones.
- Build NOTHING from these pictures until I've picked. The 10 green ones wait too, so every unit type is built in one go.

4. THE 18 BUILT UNITS THAT LOOK LIKE REAL ONES: keep them as they are, unless one has a black outline. Check all 46 built models for drawn black outlines. Any that have one get a new picture without the outline. Show me before and after, and the credits, before you build a new model.

5. ROCKET ARTILLERY AND MOBILE SAM LOOK TOO ALIKE: both have boxy launchers on the back, so on the map they read as the same unit. Make new pictures for two options and show me each next to today's:
- Option 1: change the SAMs (a radar dish and long round missiles pointing up, so they read as air defence). The rocket artillery stays.
- Option 2: change the rocket artillery instead. The SAMs stay.
I pick. Build nothing for this until I do.

C. STANDING RULE FOR BOTH SESSIONS: DON'T DECIDE FOR ME
- When you don't know what I want on anything I'd see or feel in the game (looks, sizes, what shows on the map, how something plays), don't pick it yourself. Put the question on my list, park that item, and keep going with other queued work that's already decided.
- Never stop working because of a question, and never guess either.
- Add this rule to the docs, so every new session follows it.
- Nothing merges to master without my OK. The Tripo units in A2 have it.
