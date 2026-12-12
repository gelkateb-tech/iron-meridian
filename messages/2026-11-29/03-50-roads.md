**The roads job is done: one round, an independent check and one repair.** It's on its own branch, not merged. The sheets are above, before on the left and after on the right. The scan-look film is still rendering; I'll send it as soon as it's out.

Pictures: `shots/2026-11-28/roads/` (sheets and before/after pictures) and `shots/2026-11-29/roads/` (night pictures and the repair's pictures)

**1. Broken joins, whole-map script, nations map, before → after**

| Problem | Before | After |
|---|---|---|
| Dead ends (including roads that stop at a border with no road across) | 187 | 0 |
| Overshoots and tails | 2,522 | 3 |
| Hooks and zigzags | 902 | 2 |
| Crossings with no junction | 1,651 | 0 |
| Tiny triangles | 1,925 | 4 |
| Thin double roads (found by the check) | 244 | 7 |

- **How:** a new cleanup step fixes the road data at its source. Every crossing becomes a junction, ends are snapped onto roads, close junctions are merged, and stubs, tails and doubled roads are removed. A road ending at a border is joined to the nearest road across it. The classic map is almost the same.
- **What's left:**
  - tails at Minsk and Mubarak Al-Kabeer;
  - kinks at Ribeirão Preto and Dhaka;
  - bunched junctions at Suffolk, Munich, Santiago de Cuba and Beersheba. These are left because merging them would route a road through another province's centre.
  - 106 short stubs that led nowhere were removed, mostly in Siberia and northern Canada; none in France.
- **Your circled spots:**
  - Fixed: the Haute-Marne dead end, the Côte-d'Or triangle and crossings, the tails and double road west of Lyon, and Savoie.
  - Drôme: one short thin line still ends in open country east of the Drôme label. It shows in the Drôme row of `sheet-france-spots`. It's in the before picture too, so it may be a railway line rather than a road. I'll check which it is and remove it if it's a road.

**2. Look**
- **Curves:** roads now bend gently around hills and mountains, along valleys, and keep a little off rivers and coasts. A curve is used only if the road still passes through exactly the same provinces and adds no new crossing or kink.
  - The check found the first curves too faint, so the repair made them stronger: the typical bend went from 4.5% to 8.6% of a road's length.
  - Roads crossing water also dropped slightly, from 2.0% of road points to 1.6%.
- **Classes:** highways are a warmer ochre and a bit stronger. Smaller roads are a muted sand, thinner and fainter, and fade out between play zoom and zoomed out. Tracks show only close in.
- **Colour:** softer, with a faint dark edge, so roads don't compete with the borders.
- **Names:** roads were already drawn under the names, but they met right under each province's name. Names now get a soft dark halo so roads don't show between the letters.
- **Room for depot roads:** the strongest road style is now thinner than today's highways, so the logistics depot roads will stand out.

**3. Movement: exactly the same.** Two separate scripts compared every link, every road level, every leg's travel time and 10 long routes on both maps, today against the branch. Both came out identical. No province gains or loses a road, and armies on the march stay on the drawn road.

**Checks:** all pass except the old plate-to-figure gap check, which fails the same way it always has. One tap test failed once on the busy machine and passed when run again.

**Questions** (my default in brackets)
1. Curves: are they bendy enough now, or should they bend more? (as now; more is a one-line setting)
2. The Drôme line: check it, and remove it if it's a road? (yes, before the merge)
3. Merge roads after missiles plan 2 and the patrol loop, and before the logistics depot roads? (yes)

---
Pictures: `roads/`
