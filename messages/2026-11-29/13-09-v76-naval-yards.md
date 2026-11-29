**Missiles plan 2 is merged and in the Dev Build as Version 76. Naval Yards round 1 is done and waiting for your OK.** Nothing went to public. Both jobs only finished the step they were on; the polish job keeps running.

Dev Build: https://claude.ai/artifact/EKDR7pckn3hPkoJVuxoe7R

Pictures:
- `shots/2026-11-29/mp2-merge/`
- `shots/2026-11-29/naval-yards/`

**Version 76: missiles plan 2, on top of the cities**
- **Missiles:** all six are in. Missiles in flight have health, so SAMs can wear them down: cruise 12, ballistic 16. You see "HP 4/16" on the marker.
- **Launch card:** a strike now asks first. The card shows the target, the missile's health, how many get through and the SAMs you can see, with Launch and Cancel. Quick fire is off by default in Settings.
- **No ICBM change:** your question 5 is still open.
- **The merge:** it went in with no conflicts and passed an independent check. Golden is unchanged, and all checks pass except the old plate-to-figure item. The missiles test passed 289 of 289, and a v74 save plays on. Berlin at closest zoom looks the same as in v75.

**Naval Yards round 1 (branch `naval-yards`, not merged)**
- **The cause:** the yard pictures have their piers pointing down to the left, but the code placed them as if they pointed down to the right. So in 341 of 349 towns the docks pointed away from the water.
- **The fix:**
  - Each yard is mirrored if that faces its water better, then slid and sized inside its own waterfront lot.
  - The land part stays on the coast and the docks go out over the water.
  - No lot moved, and every other lot, the HQ square and the city blocks are unchanged.
- **Turning tested, not used:** at 90, 180 and 270 degrees the halls and cranes lie on their sides or hang upside down, with shadows falling the wrong way (yard-turn-test.jpg). So only the mirror is used.
- **The check script covers all 349 coastal cities:**

| | Before | After |
|---|---|---|
| Yards that look right | 0 | 242 |
| Facing more than 45° from the water | 341 | 80 |
| Fully on land | 116 | 34 |
| Fully at sea | 0 | 0 |

- **What the independent check caught:**
  - Kobe's yard had jumped inland, next to Okayama.
  - Four yards (Kobe, Barcelona in Spain, Angeles and Alor Setar) had gone fully onto land.
  - All four are fixed: each sits across its shore with its docks in the water. The fix sheets show them.
- **Size:** many yards are drawn a bit smaller now (on average 0.82 of the lot instead of 0.90), because that's often the only way to keep the land part on land and the docks on water.

**Still wrong: 107 of 349 yards**
1. **79 coasts where the water is up the map,** like Port Hedland, Algiers, Alexandria, Helsinki and Buenos Aires. Neither way round can face it, so the closer one is kept.
   - **A new picture:** one with the docks pointing up would cover all of them, since its mirror covers the other diagonal.
   - **Cost:** about $0.05 for one picture, or about $0.25 for all 5 levels ($0.75 with retries).
   - Not made: it needs your OK.
2. **14 lots that would have to move to reach water.** Not moved, as you asked:
   - **No water near the lot:** Lulea, Umea, Oujda, Tobruk, Tabuk, Awjilah, Hafar al Batin.
   - **Docks can't reach water from the lot:** Ahvaz, Shiraz, Rostov, Barcelona (Spain), Kobe, Angeles, Alor Setar.
3. **About 14 that overlap the town's blocks a little,** like Milan, Seoul and Kuala Lumpur, and **one over its own name:** Santiago de Cuba.

**Questions** (my default in brackets)
1. Merge Naval Yards round 1? (yes, after the polish job, since queued jobs wait)
2. Make the docks-up yard picture for the 79 north-facing coasts, all 5 levels at about $0.25? (yes, after the polish job)
3. Move the 14 lots that can't reach water? (no: leave them inland as they are)

---
Pictures: `shots/2026-11-29/mp2-merge/`, `shots/2026-11-29/naval-yards/`
