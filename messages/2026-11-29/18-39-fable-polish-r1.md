**Fable polish, round 1 of 5, is done.** The film above is 2 min 37 s at 30 fps, with before on the left and after on the right. It has 24 captioned sections, at play zoom and closest zoom, on desktop and phone, by day and by night. Nothing is merged; it's all on the `fable-polish` branch.

Pictures and films: `shots/2026-11-29/fable-polish-r1/` (the full film, all 24 sections as separate clips, and 4 still sheets).

**Gemini:** $0.00 spent this round. The balance is still about $15.23, and the floor guard is set to $1. This round needed no new pictures.

**I can't see your weekly usage,** so I'll stop after 5 rounds, as you asked.

**What this round changed (the three things that hurt the overall feel most)**
1. **One look for every screen.**
   - **Before:** the game had five different looks: teal panels, a grey start screen, white headers on the city sheet and Cities list, navy-and-white Diplomacy, and four button styles.
   - **Now:** everything uses the same dark slate console look as the top bar. Each header has a white title, a thin cyan line and one red close box.
   - **Buttons:** green for the main action, slate for ordinary ones, teal for "you can do this now", and cyan for switched-on choices.
   - **Screens:** every screen opens on the same short fade and rise.
   - **The start screen:** it is now a see-through console over the war room, with a bigger logo.
2. **A sea that moves.** Before, the waves were too faint to see, and the sea was black at night.
   - **Open water:** there's now a slow swell travelling two ways, with soft glints.
   - **Coasts:** white surf washes in, spreads and fades, at different times along the coast.
   - **Night:** a cold moonlit sheen.
   - **After a pan:** the waves fade back in when you stop.
   - The colours are the sea look you picked.
3. **Feedback you can feel.**
   - **Buttons:** they press in and tick.
   - **Map taps:** a tap leaves a quick ring.
   - **Move or attack orders:** a ring closes on the target, chevrons appear (green for a move, red for an attack), and a short radio "acknowledged" plays.
   - **Capturing a province:** a green flash, a glint on the border, a spreading ring, a bigger name, and a drum with a little brass.
   - **Losing one:** a slow red flash.
   - **Building:** amber rings when you start, and a rising ring and chime when it finishes.
   - **Sounds:** the thin beeps are now low, muted console sounds.

**What the independent check caught, now fixed**
- I had changed the research screen's teal RESEARCH banner and unit card, which you'd settled. Both are back exactly as they were, pixel for pixel.
- The city sheet's sky-blue building tiles are back, next to the building pictures you haven't decided on.
- From play zoom outward, the sea looked busy and scratchy. It's now calmer: fewer, softer glints and half the swell. Close in, it stays strong.
- The moving sea kept a desktop busy. It now refreshes less often and costs far less, although just after a pan it's still a little more than before.

**Checks:** golden unchanged, no rules file touched, and full checks pass except the old plate-to-figure item. Phone frame rate is the same as before on the iPhone 14 Pro test device: pan and zoom, play and closest zoom, day and night, with the Battery saver on and off.

**Things to know**
- **On a phone with the Battery saver on (the default), the sea still holds still.** I couldn't prove that moving it there costs nothing, so I kept your saver rule. The still sea is richer, though. The film shows phone motion with the saver off, and its captions say so. Whether the phone sea should move slowly with the saver on is your call; I haven't changed it.
- **Smaller points:**
  - At closest zoom the glints still look a bit like short dashes.
  - The "work started" build rings are thin and short.
  - The new sounds were checked by measurement only. Please listen once on a phone.
- **Master is now in the polish branch:** I merged master (Missiles plan 2, v76) into the polish branch between rounds, with no conflicts and golden unchanged, so the next films compare against today's game.

**Running now:** round 2. The art director's list for it, biggest first:
- snow and tundra that look like flat grey plastic, and land that goes soft at middle zoom;
- a flat night with no dusk band or moonlight on land;
- too many equal city names at far zoom;
- a plain side panel and More menu;
- debug-looking notes over the map.

---
Pictures: `shots/2026-11-29/fable-polish-r1/`
