**The scan look and the patrol loop are both done, each on its own branch.** Nothing is merged, and both wait for your OK. The sheets and clips are above.

Pictures and clips: `shots/2026-11-28/scan-look/` and `shots/2026-11-28/patrol-loop/`

## Scan look (test build)
- **How it looks:**
  - Radar units get a thin pale line turning around the unit, with a soft trail 60° behind it and a faint cyan range ring.
  - Ships, submarines and the Maritime Patrol Aircraft get soft sonar rings spreading out to their range.
  - It's drawn in code and a bit stronger when selected.
  - `?scan=0` turns it off, and a "Scan animation" switch in Settings leaves only the faint rings.
- **It goes on:**
  - **AWACS:** sweep on its orbit, 500 km.
  - **Recon UAV:** sweep on station, 250–500 km.
  - **Maritime Patrol Aircraft:** sonar on a sea hunt, 400 km.
  - **Air Superiority Fighter, Strike Fighter and Interceptor:** sweep on patrol only, 200 km. You didn't name the Interceptor; it was in by the proposal's default.
  - **Mobile SAM:** sweep, 50 km.
  - **Recon Vehicle:** sweep, 70 km. It's shown on a test copy and turns on by itself when the recon vehicle merges.
  - **Frigate, Cruiser, Carrier and Attack Submarine at sea:** sonar, 50 km. A force of only submarines gets a fainter, slower ping. Ships in port get nothing.
  - The coming Corvette, Destroyer and missile submarine get the ping by themselves.
- **No blips:** a test compares everything the map shows with the look on and off, at 20 sweep angles. It's identical every time. Enemy scanners are never drawn, so nothing hidden leaks.
- **What the check caught:** on a phone at play zoom, SAMs and fleets showed nothing, because their 50 km ring is smaller than the counter. The repair gives them a small "compact" sweep or ping around their counter.
- **Strength:** the first levels were almost invisible on the bright map, so they were raised. In a crowded scene the map reads as subtle but noticeable. At most 16 sweeps animate at once on desktop and 8 on a phone; the rest keep a faint ring. The trails pause while you pan or zoom.
- **Phones:** it costs about 1 ms a frame on a phone slowed 4x. Frame-rate changes were within this machine's noise. It has no GPU, so a check on a real phone would be worth doing.
- **Checks:** all pass except the old plate-to-figure gap check. The scan test passes 29 of 29.

**Scan look questions** (my default in brackets; the full list is in `docs/SCAN-LOOK.md`)
1. Show a sweep on enemy scanners you have identified? (no: only yours, and allies' in a softer tint)
2. Recon UAV sweep on its way out and back too? (no: on station only)
3. Sweeps on Strike and Swarm Drones, Special Forces and the Mobile Jammer? (no; the Interceptor on patrol yes)
4. SAM ring at its 50 km sight, or an approximate 200–300 km circle for its province-wide radar? (50 km)
5. Ships: a 50 km ping, plus a faint outline of the sea zones their sonar covers while selected? (yes)
6. Phased-Array AWACS inner identify ring: only when selected? (yes)
7. SAMs and fleets at phone play zoom: keep the compact sweep and ping, or show them only when zoomed in? (keep compact)
8. Submarines: a fainter, slower ping? (yes)
9. Stands still while paused? (yes)
10. Settings switch, on by default? (yes)
11. A range label on the selected scanner's ring? (no)
12. Clip the patrol plane's sonar rings to the sea? (no: full faint rings)
13. Is it subtle enough at play zoom, or should it be fainter or stronger? (as built)
14. A ship's 50 km sonar ring sits inside its 80 and 150 km fire-range rings when selected, in a similar colour. Give sonar a different tint? (yes, a small fix when you OK it)

## Patrol loop
- **The loop:** each plane now flies a small, slow loop around the patrol point; the range ring is unchanged.
  - At play zoom it stays about 8 px from the point on a phone and 10 px on desktop. Before, it was 35–48 px.
  - At closest zoom it's about 55 px, against about 250 before.
  - One lap takes 18 seconds.
- **Which flights:** the Air Superiority Fighter and Strike Fighter patrols and the AWACS orbit. The Maritime Patrol Aircraft's sea hunt and the Recon UAV's watch had the same chase problem, so they got it too. The hour over a strike target keeps the old loop.
- **Tapping:** on a phone, taps at random moments hit the plane 20 of 20 for each type. A plane circling over its own city is chosen over the city's garrison shield when you tap it.
- **Smooth:** joining and leaving the loop is smooth. Several wings over one province circle side by side, not on top of each other.
- **Unchanged:** the rules, ranges and combat. All checks pass except the old plate-to-figure gap check. The independent check passed with no repair.
- **Notes:**
  - The plane now circles on the province point, so at play zoom it covers the province name for most of its loop.
  - With three wings over one province, a tap on the point itself sometimes picks a neighbouring wing (3 of 20). A tap on a plane always picks the right one.
  - Pressing Return while the game is paused can still make a sharp turn on the way home. This is old, also in v74, and a one-line fix.

**Patrol loop questions** (my default in brackets)
1. Keep the small loop for the patrol plane's sea hunt and the Recon UAV's watch too? (yes)
2. Fix the sharp turn when Return is pressed while paused? (yes, one line, before it merges)
3. Merge it after missiles plan 2? (yes)

**Running now:** the cities merge (in its last step), then Dev Build v75 with the cities, then the missiles plan 2 merge and v76. Roads is also running.

---
Pictures: `scan-look/`, `patrol-loop/`
