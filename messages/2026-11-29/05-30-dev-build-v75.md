**The cities are merged and in the Dev Build as Version 75, so you can now see city lots round 3 and decide on the buildings.** Nothing went to public. Building pictures are unchanged: option B isn't merged and option A is skipped, as you asked.

Dev Build: https://claude.ai/artifact/EKDR7pckn3hPkoJVuxoe7R
Pictures: `shots/2026-11-29/cities-v75/` (sheets above, v74 left and v75 right), `shots/2026-11-28/cities-merge/` (single pictures and the name-spot crops) and `shots/2026-11-28/cities-verify/` (the independent check)

**What's in v75**
- **City lots round 3:** building pictures stand on their own lots round each town, with ring roads and the HQ on its square.
- **Your capital first:** its lots are laid out before the rest, so the HQ no longer hops at game start. The test measured 0 px on desktop and phone.
- **Night:** building pictures darken with their town, about 28% darker, and no longer stand out blue-grey.
- **No frames:** the dashed site line, the basin rim and the town square's grey box are gone. The town square is now soft paving.
- **Names and anchors:**
  - **The test that stopped the merge** turned out to be real. With pictures on their lots, a few names and naval anchors near the coast moved or vanished. For example, "Brighton" sat in the sea, and London lost its anchor.
  - **The fix:** a picture now blocks a name or anchor only where it actually paints, not across its see-through edges.
  - **The independent check** then found three more cases of the same kind: Carlisle, Lille and Adapazari's anchor. They're fixed the same way.
  - Across 96 views on phone and desktop, no names are lost now.

**Checks:** all pass except the old plate-to-figure gap check, which fails the same way it always has. The 10-day test game plays out exactly as before.

**Good to know**
- **Kolkata at closest zoom is now dense with buildings.** Its Naval Yard is small and partly crowded by town blocks there.
- **White walls at night:** buildings with white walls are still a bit lighter than the blocks around them at night, though much less so than in v74.
- **Phone at night:** while zooming in at night, the cities take a bit more of each frame on a phone. The frame rate measured about the same, but the machine was busy, so a phone test would settle it.
- **One old test failure:** an older test ("models off their counters" over Washington) fails the same way before this merge. It isn't from the cities.

**Running now:**
1. **The missiles plan 2 merge,** on top of the cities, then Dev Build v76.
2. **Naval Yards round 1,** on its own branch, as you specified:
   - docks turned or mirrored to face the nearest water;
   - placed across the shoreline;
   - only the yard's own lot changes;
   - a script checks all 349 coastal cities;
   - before and after pictures of 6 coast directions;
   - no new pictures. Coasts no turned or mirrored picture can face get a count and a price for you first.

**Your decision now:** building pictures. Keep today's, option B (code-drawn), or option A? Have a look at the cities in v75 first.

---
Pictures: `cities-v75/`, `cities-merge/`, `cities-verify/`
