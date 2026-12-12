**Step 1b map texture tests are ready (Opus, high effort). The plane badge fix for today's planes is done (Sonnet, low effort). Tripo part 2 was passed to the Tripo session word for word.**

**The texture tests:** pictures in shots/2026-12-10/map-texture/. There is one sheet each for Ankara, the Amazon and the Caucasus (snow), with today's map beside each way at four zooms. Every square is the same frame as a real game shot.
- **(a) Blender + public data (free).** It uses NOAA's real elevation and Natural Earth's land cover. Real mountains with shadows, snow on the real ridges, real deserts, steppe and jungle, all in natural colours. It is sharp at far and mid zoom. At the two closest zooms the data we can ship is about 1.8 km a pixel, so it gets soft there.
- **(b) Painted by Gemini (12 pictures).** Far and mid look beautiful, but:
  - Two neighbouring close tiles don't meet: the Caucasus snow line jumps at the join.
  - It invents geography: Amazon rivers that aren't ours, and a whole painted city around Ankara, where the game draws its own.
  - Each zoom is painted separately, which is the very jump we're fixing.
  Not recommended.
- **(c) Mix (recommended).** (a), plus 10 Gemini ground pictures (forest, jungle canopy, farmland, steppe, desert, rock, snow, tundra, marsh, town edge). These are laid over the land by type as fine detail. It adds what the data can't at the closest zooms: the jungle canopy, fields and scree.

**File size:** today's ground picture is 0.9 MB. The world at the data we can ship is about 7 MB in 16 pages, plus about 2 MB for (c)'s ground pictures. A phone loads only the pages in view. Optional mountain add-on: sharper close-zoom mountains, as in the last column of each sheet, for about 10 MB more. Phone speed can only be measured once the texture is in the game, so it comes right after your pick, with the in-game shots and the before/after zoom clip.

**Not in these pictures:** the game's own rivers, borders, names, cities and your green country tint. These stay on top. In the game, the coast comes from the game's own map, so the texture always meets the sea the game draws.

**Cost:** about $1.70 of Gemini against your $1.60. Each picture cost about $0.07, not my $0.034 estimate, and one reply ($0.03) was lost to a bug in my script. Balance about $15.07.

**The cloud setup:** "iron-meridian" was created (NOAA, Natural Earth and Tripo's two sites). This running session couldn't move onto it, because the current setup has settings the approval card can't show. So a helper session on the new setup downloaded the data. Gemini stayed here, where your key already works, so the secure key form was not needed this time. Your next session can start on "iron-meridian". It will ask for the Gemini key then.

**Plane badge fix:** the badge now sits above the plane's real drawn outline, not on it, with no outline added. Before/after on phone and desktop: shots/2026-12-10/plane-badge/. The game's rules check is unchanged. One thing to check: below hex 14 px, today's planes switch to a flat icon that has its own thin dark edge. I left it alone.

**Your answers:**
1. Which way: (a), (b) or (c)? I recommend (c).
2. The mountain add-on (about 10 MB more): yes or no?
3. The flat far plane icon's thin dark edge: keep it, or take it out too?

---
Pictures: none
