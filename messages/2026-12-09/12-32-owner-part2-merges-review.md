OWNER NOTES, 9 DECEMBER, PART 2: merges, my v84 review, a new standing rule, and later items

Photos are on shots (fetch with an explicit refspec): shots/2026-12-09/owner-refs/ (our v83/v84 photos and con-research-header-gradient.png). Older CoN references: shots/2026-11-30/owner-notes/ (picture 2 Kabul close, 3 Afghanistan zoomed out) and shots/2026-12-08/owner-refs/ (con-more-menu.png, con-map-enemy-red-zoom.png).

ORDER: (1) the merges in part 1, (2) fold part 3 into Step 1b now, before the map job goes further, so the map and zoom only get reworked once, (3) the rest where each part says. Dev Build first.

1. MERGES: OK. Merge everything that's waiting, so I can judge the new version instead of the old one (Sonnet, medium effort; pushes on Haiku)
- Step 1a (claude/youthful-franklin-151xqj): tap again to deselect, the phone long-press fix, and the old enemy red.
- The small follow-up merges you listed: art-gold-g2 (tool settings and spending-log lines) and proposals-1202 (the 3 docs).
- Close the branches you said are already in master: xp-ranks, polish-final, art-gemini-1203, quick-fixes-1130, qf-badges.
- Not tripo-test, xp-insignia or aa-job3: they aren't ready.
- Publish the next Dev Build with these in, and send me the version number and change list.
- The gold table: I'll answer its questions separately. Don't apply it yet.

2. NEW STANDING RULE (add to docs/STANDING-RULES.md)
- Every new unit gets a Gemini concept picture first, in its doctrine's style. I OK it. Then Tripo makes the 3D model from it.

3. ADD TO STEP 1b, THE MAP TEXTURE AND ZOOM JOB (Opus, high effort, as planned)
- City diamonds: remove them. This overrides decision UNI-15 (30 November), where they were kept.
- One kind of bubble for the whole map: every city and every countryside province gets a small bubble with the glossy icon of what it mainly produces (the C14 glossy resource icons, so no new art). It replaces the city diamonds and the dark circle province markers, and the zoomed-out city bubbles of 30 November (note 19) become this same bubble. Bubbles fade in as you zoom closer. References: CoN pictures 2 and 3 of 30 November; our photo v83-province-marker-road-loop.jpg.
- Declutter when zoomed out (photo v83-zoomed-out-clutter.jpg): only capitals and big cities show names. Small city names fade in as you zoom closer.
- Naval port anchors: they show far too early. Make them appear much closer in than now.
- Clouds: make them realistic, like satellite photos, in the same style as the new ground, and make them work on the globe view too, so they don't have to be redone for satellites and missiles later. Zoomed in they look bad: they already fade, but too late. Fade them out sooner, fully gone before they'd look blurry. They stay on the globe view.
- Day/night: a hard dark vertical line sweeps across the map (photo v83-day-night-line-atlantic.jpg). Make it a soft fade. Keep the purple-to-yellow sunrise and sunset glow, I like it.
- Map reloading: the map visibly reloads every time I zoom in or out. Order: the new texture first. Then load each zoom level ahead of time and keep it in memory, so it's ready before I zoom. Tune that once, on the final texture.
- Snow: Russia's snow looks flat and too smooth. The new texture should give it detail too (you already noted the snow for this job).
- Roads, round two (after the 28 November roads job; photos v83-roads-dead-ends.jpg and v83-province-marker-road-loop.jpg): some roads stop dead in a little dot, some short stubs go nowhere, some roads cross with no junction, and a spur loops out to the province marker and back in a sharp triangle.

4. STEP 1 QUICK FIXES (one small job; Sonnet, medium effort)
- Cursor: the crosshair shows on the map even when no order is active. It should only show while I'm picking a target for an order. Otherwise, the normal pointer.
- Research screen: remove the "Rare materials drive research" text box (photo v84-research-rare-materials-box.jpg). Players work that out themselves, and each card shows its cost.
- Research header bar and the Slot #1 / Slot #2 labels (photo v84-research-blue-header.jpg): keep their style and shape and keep our blue, but it's too hard as a solid block. Do it like CoN's header (con-research-header-gradient.png): pale, almost white, on the left behind the title, fading into our blue toward the right, ending in a flag-like waving banner with the doctrine badge on it. Keep the doctrine badge as it is. The Slot labels get the same softer treatment.
- New button, bottom left, like CoN's (the tank picture with a number at the bottom left of con-more-menu.png and con-map-enemy-red-zoom.png): it shows a small picture of the last unit I tapped, and tapping it jumps back to that unit and selects it. It stays while I scroll or zoom the map. It goes away when I tap a province or open a screen like Market or Diplomacy.

5. ONE GEMINI ART PASS, glossy style, so they all match (tell me the Gemini cost first and show me the sheet; Sonnet, medium effort for the prompts and wiring)
- The airplane icon in the unit marker: redo it. The 30 November one (note 11) was meant to use CoN pictures 2 and 3; match them more closely. The plane flying on the map waits for Tripo.
- The four side buttons (home, clipboard, soldier, half-moon; photo v83-side-buttons.jpg): they look cheap. Redesign them like CoN's (con-more-menu.png): shield-shaped frames and a painted advisor portrait.
- The "dug in" icon: you can't tell what it is. Redo it at full resolution.
- Profile: remove the realistic spinning globe that was added on top. Animate the hologram globe that's already in the profile picture itself, as a seamless loop in the same hologram style. Nothing new on top.
- After the new gold prices only: the 23-hour deal popup gets Gemini art in this style, with no shapes drawn in code, only a simple shine. Its greyed-out buy button ("Payments not connected yet") is fine for now, but tapping the deal should at least open the shop. Then the shop gets its art in the same pass.
- Shop: hide the placeholder sections (Command Pass; looks, flags, frames and badges; achievements) until they're actually built. They look like a checklist from notes.

6. WITH TRIPO (Step 1c)
- Zoomed out, the patrolling plane must read as a plane and must not sit tangled with its marker (photo v83-plane-blob-diamonds-anchors-new-york.jpg: a pale blob under the marker near New York).

7. STEP 2 ADDITION (with the job that parks aircraft on the Airbase, so landing logic is touched once)
- Planes land on empty land. They must only land at an airbase, a city with an airfield, or a carrier, and go back to base after a patrol or a strike, like CoN.

8. NEW UNIT PROPOSAL: NUCLEAR SUBMARINE (proposal first, wait for my OK; after the Step 2 Missile Defence rules; Opus, high effort)
- The regular submarine stays torpedoes only.
- The Nuclear Submarine can launch any ballistic missile, nuclear ones included. One missile every 24 hours, reloading at sea. It gets its own research line.
- Propose its stats, cost and research. Then Gemini concept picture, my OK, Tripo (it joins the roster with the other ships).

9. ADD TO THE STEP 4 GLOBE PROPOSAL
- The globe already colours countries by owner. Keep that: my empire in bright green, enemies in their red. Add satellites orbiting it and missiles flying across it in arcs, and let me spin it freely with my finger. Keep it simple: that's enough.

10. ADD TO LATER.md (not now)
- Waves: today they only move when the map redraws (when I zoom). Later, realistic waves rendered in Blender as a seamless loop that plays continuously over the sea, still with Battery saver on, for the higher graphics settings. The current waves stay as the Low setting. (Already in my Blender to-do doc.)
- Research icons: render them from the Tripo models once those exist. Before redoing the research trees and icons, ask me for a screenshot of each research tree in CoN.
- SPACE FORCE (after the globe work and radar stations; proposal with numbers first; combine it with the paid satellite unit already in your Step 4 list: level 5 Airbase, level 2 missile silo, shown in the shop with its level, HP and radar range):
  - Satellites build on the satellites already in the code (the Space section). They are the easier part. Anti-satellite missiles are the hard part: late-game, hard to research, expensive.
  - Satellites are hidden. Only radar stations can spot them.
  - Jamming: radar stations get it at level 4 of 5, which is an expensive one-time upgrade. AWACS get it with a late research upgrade. Same flow as launching a missile: tap the unit, a Jam button shows on the right, pick a target.
  - Targets: satellites, enemy radar stations, enemy AWACS, and enemy anti-air (which misses more often while jammed). A jam lasts 2 hours, with a 12-hour cooldown per jammer.
  - Whoever jams first wins: a jammed radar or AWACS can't jam back until its 2 hours are up. Several jammers can take turns.
  - Each jam costs a medium amount of resources (propose which). Each extra radar station costs more than the last, and so does each extra AWACS, so nobody can build a wall of jammers.
  - Not in: no spaceport, no orbital strike, no separate jamming unit, no other space extras.
