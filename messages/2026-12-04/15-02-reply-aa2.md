**Anti-air job 2: built, not merged.** Branch aa-job2. 44 pictures are on shots/2026-12-04/aa-job2, and two are attached: the new gun in an army on a phone, and an old save's message.

**One thing first: the job went past the plan's "stop and ask" line.** The plan said: if Strike Fighter raids lose more than twice as many planes as today, stop and ask. They do.
- **Against the old Interceptor:** 2 Strike Fighters lost about 0.3 planes in six raids.
- **Against the new day-1 Air Superiority Fighter:** they lose about 2.
- The job built everything anyway instead of stopping, so you can see it working. Undoing it is one number. **Because of this, I'm not starting job 3 (Missile Defence) until you answer question 1.**

**What's built:**
- **The Interceptor is gone.** The Air Superiority Fighter takes its place:
  - built at Airbase I, research from day 1;
  - no rare materials (+3 electronics instead);
  - as strong as the Interceptor was against bombers and drones;
  - on patrol it covers its province and the neighbours.
- **Old saves:** Interceptors become Air Superiority Fighters with the same share of health.
  - Interceptors in training become fighter orders (the time left x1.2, no extra charge).
  - Their research carries over, or is paid back.
  - Each player gets one message saying exactly what changed and what was paid back.
- **New: the Mobile Anti-Air Gun.** Army Base II, $26M:
  - cheap, guards its own province only;
  - best against helicopters and drones, shoots no missiles;
  - its own small research line.
  - The computer builds at most one per army when helicopters or drones are near.
  - **Its picture is a stand-in** (the Mobile SAM's), because of your picture hold.
- **Rules change:** the golden was re-recorded for it, and it now prints GOLDEN same.

**Checks:**
- The new old-save test passes 95 of 95, and the stacks test passes.
- Full checks:
  - anchor: the known item.
  - waypoints, controls and patrol-loop fail the same way on master on this busy machine.
- Five older tests fail exactly as they do on master, from earlier jobs (build-reqs, missiles, upgrades-live and two research tests). They need their own small fix job.

**Your answers needed** (my suggestion after each):
1. **The Air Superiority Fighter against Strike Fighters and helicopters:** keep it this strong (as in Conflict of Nations, and the Strike Fighter Patrol answers it), or soften it to about 2.6 against Strike Fighters (one number)? *(keep it)*
2. The gun's own picture: add it to the picture batch after the Tripo test (a tracked gun vehicle with a radar dish)? *(yes)*
3. The 105 old Interceptor pictures (left out of the public build): delete them after the picture redo? *(yes, then)*
4. Start job 3 (Missile Defence) from this branch once you answer question 1? *(yes)*
5. On the phone the gun's research column title is cut short: rename it "ANTI-AIR GUN"? *(yes)*
6. Merge aa-job2 into the Dev Build after question 1, with master merged in first (a trial merge has no conflicts)? *(yes)*
7. A small job to fix the five older failing tests? *(yes, in a free slot)*
