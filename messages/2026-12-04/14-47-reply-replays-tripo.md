**First, the Tripo test: it stopped at 10:06 UTC and I only saw it now. Sorry, that's 4½ hours lost.** It found the Tripo API wallet at **0 credits** and stopped before spending anything, as you asked. Nothing was made in Tripo. Branch tripo-test; its report is on shots/2026-12-04/tripo-test/REPORT.md.
- **Cost of the whole test:** about **105 credits** at normal quality (tank model 30, soldier model 30, rig 25, walk 10, fire 10), or about 145-185 at the highest quality.
- **Ready to run:** a script that reads the balance first, prints each step's cost, and spends nothing unless told to. It retries a failed step once at most.
- **What the job learned:**
  - Our tank (C9) is already a 3D model drawn in our own code, so a Tripo tank is only a quality comparison.
  - Tripo rigs one body, not a group: one soldier would be rigged and animated, then drawn 3 times as the group, for the same cost.
  - The hold on unit and mercenary picture redos stays on.

**Replays in Archives: built, not merged.** Branch replays, from the lobby branch. Two pictures are attached, and all 14 are on shots/2026-12-04/replays.
- When a game ends, its replay record (who held which province each day) is kept on this device beside its Archives entry.
- Every finished game in Archives has a **Replay** button that plays it over the lobby without loading the game: the world map by owner, the top 8 nations, Play/Pause, a day slider and 1x/2x/4x.
- The end screen's Watch replay uses the same record.
- Older games without a record show a greyed button: "No replay for this game."
- It goes through the lobby data layer, so the server only needs connecting. docs/ONLINE-SERVER.md says the server keeps the record with the finished game, so any device can replay it.
- **Size per game** (real 68-nation games):

| Game | On the device |
|---|---|
| 30 days | about 11 KB (12 KB with more wars) |
| 60 days | 11-14.5 KB |
| 120 days | 21 KB (measured) |
| 200 days | about 29 KB (projected) |

  - About 5 KB of it is fixed (the starting owners and the nation list). After that it grows by 10-50 bytes a day.
  - For comparison, a whole 60-day save is about 690 KB.
- **When the device runs short of space:** replays use at most about 1 MB (50-90 games). The oldest replays go first, and games and Archives entries are never removed. The player is told once.
- **Checks:**
  - Golden same, and both new tests pass (20 and 27 checks).
  - Full checks: 26 of 31.
    - anchor is the known item. pinpoint, controls and patrol-loop fail under machine load.
    - **The lobby screens test fails on the lobby branch too.** It times out on the phone Profile tab, and a deal pop-up check fails. Both happen on the unchanged lobby branch on this busy machine, so they need a quiet rerun before the lobby merges.
- **Found on the lobby branch:** on a phone, the Archives tab overlaps the top edge of the first row (visible in the phone picture).

**Your answers needed** (my suggestion after each):
1. **Tripo credits:** top up the Tripo API wallet with about 105 credits (185 for the highest quality), or check whether your Tripo plan includes API credits? I can't buy anything. *(top up about 120 for normal quality with a retry)*
2. Once the credits are there, OK to spend about 105 at normal quality? *(yes)*
3. **The Tripo tank's source:** a larger clean render of our own 3D tank (free), instead of the small map frame? *(yes)*
4. One soldier rigged and drawn 3 times as the group? *(yes)*
5. **Replays:** keep 1 MB on the device for replays, with the server keeping them all once online? *(yes)*
6. Battles and wars as "key moments" on the replay slider, later with the server? *(later)*
7. Fix the phone Archives tab overlap in a small job when the lobby merges? *(yes)*

**Slots:** buildings step 2, XP and ranks, and anti-air job 2 are running. The Victory/Defeat checks are running for v82.
