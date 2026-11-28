**The scan look and the patrol loop have both started**, each on its own branch. Each does one round, then waits for your OK. Nothing is merged.

**Scan look:** a proposal first, then a test build.
- **Proposal:** `docs/SCAN-LOOK.md` will list every unit it goes on, taken from the game's unit and sight rules, with each unit's look (radar sweep or sonar ping), when it shows, and its range. Any other unit that scans gets flagged with a default.
- **Test build:**
  - drawn in code;
  - on by default on its branch, and `?scan=0` turns it off for side-by-side pictures;
  - a test checks that what you can see is exactly the same with it on and off. There are no blips.
- **Recon vehicle:** it isn't merged yet, so its sweep is shown on a test copy that includes it. The sweep then turns on by itself when the recon vehicle merges.
- **Phones:** frame rate is measured with it on and off.
- **Pictures and clips:** play zoom and closest zoom, desktop and phone, selected and unselected, plus a crowded scene. They'll go in `shots/2026-11-28/scan-look/`.

**Patrol loop:** fighter round 2 already merged in Version 73, so this is the small follow-up.
- The Air Superiority Fighter patrol, the Strike Fighter patrol and the AWACS orbit get a small, slow loop close to the centre.
- The range rings stay the same size.
- A test checks that a tap at any moment hits the plane on a phone.
- The other on-station flights (UAV watching, patrol plane sea hunt) are checked too, and you'll hear what was done with each.
- Before and after pictures and clips will go in `shots/2026-11-28/patrol-loop/`.

**Running now (5 jobs, the maximum):**
1. the cities merge;
2. missiles plan 2;
3. roads;
4. the scan look;
5. the patrol loop.

---
Pictures: `scan-look/`, `patrol-loop/`
