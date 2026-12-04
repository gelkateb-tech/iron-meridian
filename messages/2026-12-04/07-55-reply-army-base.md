**The Army Base redo is ready for your OK.** Nothing is merged. Both sheets (desktop and phone) and the play-zoom sheets are on shots/2026-12-04/army-base-levels. The levels sheet draws every level at its real size on the map, so the tank sizes compare directly.

**What was found and done:**
- **On the map, only levels 4 and 5 had shrinking vehicles.** Measured against the level 1 tank, they were:

  | Level | Before | Now |
  |---|---|---|
  | 2 | 1.03 | 1.03 |
  | 3 | 1.04 | 1.04 |
  | 4 | 0.75 | 1.05 |
  | 5 | 0.67 | 1.05 |

  The small tanks you saw in levels 2 and 3 were in the full-size source pictures. The game draws those smaller, so on the map they already match level 1.
- **Levels 2 and 3 were not redrawn** for that reason. Level 3 keeps its four storeys and three tanks.
- **Level 4:** the same building, with bigger tanks and troop carrier.
- **Level 5:** made from the new level 4, on the same footprint:
  - no extra wings
  - low concrete barriers close to the walls (no tall rows in front)
  - a big plain flag on a taller pole, plus a radar dome and a roof helipad
- **The building still grows at every level.** Width against level 1: 1.00, 1.05, 1.12, 1.20, 1.29.
- **Gemini:** $0.145 (about $0.20, at most $0.30).
- **Checks:**
  - The test game is the same (golden same), and the building placement tests pass.
  - One building-angle test fails the same way on the old commit (HQ, Naval Yard and Recruiting Office spots), not on the Army Base.
- **The Gemini check flagged two pictures in the game** (nothing was redone because of it):
  - Level 4's middle tank is parked at the entrance, with its gun under the canopy.
  - Level 5's flag is on the roof, which is the plain flag you asked for.

**Your answers needed** (my suggestion after each):
1. Keep levels 2 and 3 as they are, since their tanks already match on the map? *(yes; redrawing them is about $0.06)*
2. Level 5's low barriers run along the sides and corners; the tanks and sandbags fill the front. Close enough? *(yes; a full ring along the front is about $0.05)*
3. Keep level 4's tank parked under the entrance canopy? *(yes; it's hard to see at map size)*
4. Is the level 5 flag the right size? *(keep; smaller is about $0.05)*
5. Merge the Army Base levels into the game after your OK? *(yes)*

**A question before I gate it (your lobby answer):** **Hold fire is free in the game today.** Guns, rocket artillery and other ranged units have two buttons, "Fire at will" (that's Default) and "Hold fire". Should Hold fire go behind War Cabinet? Until you answer, the lobby job builds it behind one switch and leaves it free. The stances (Hold, Defend, Preserve) are free too. They are standing orders, not fire modes, so I'm leaving them free and unchanged.

**Other news:**
- The lobby perks and pictures job has started in the freed slot. It covers War Cabinet, fire modes including Shoot on Sight, the other perks, and 31 Gemini pictures (about $1.37, at most $2.29).
- Army limit job 1: its full checks are still running. Then it merges into the Dev Build.
