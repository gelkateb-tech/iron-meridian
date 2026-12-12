NEW SESSION TIME

**Dev Build v84 is published:** https://claude.ai/artifact/EKDR7pckn3hPkoJVuxoe7R

The host takes at most 255 files per publish, so it went up in two parts. The host's version 83 was the half-done first part for a few seconds; **version 84 is the full build**. It includes everything that was finished.

**What changed since v82 (what to test):**
- **Map and controls (art picks, quick fixes B2-B8):**
  - Market prices move in steps of 0.1, with the Glass look.
  - Province names show only for the province you tap; country names show when zoomed out.
  - Unit badges are CoN-sized, flags have real shapes, and forces zoomed out show as a white diamond.
  - The 3D tank turns smoothly. Jets fly with a shadow and roll.
  - New aircraft and artillery icons; bottom bar B, right rail C, research screen B.
  - No capital markers, and a "Province outlines" switch in Settings.
- **Resource icons (C14):** glossy resource and manpower icons everywhere.
- **Lobby:**
  - Every start opens the main menu: Profile, Games, Shop, Command Pass, More.
  - Old saves are in My Games, finished games in Archives.
  - War Cabinet subscription: the buy buttons are greyed, and the test switch is in More.
  - Fire modes (Default and Hold Fire are free), and queues of 4 with the War Cabinet.
  - 31 lobby pictures.
- **XP and ranks:**
  - XP per game and 30 ranks with code-drawn insignia (the painted ones stay off until your OK).
  - Solo and Coalition wins in Profile and Archives.
  - A reward panel on Victory and Defeat.
- **Replays:** every finished game keeps one, with a Replay button in Archives (Play/Pause, 1x/2x/4x).
- **Buildings:**
  - New level 1-5 pictures for every building except the Airbase, which stays as before, as you asked.
  - The Naval Yard turns to reach the water.
- **Anti-air:**
  - The Interceptor is replaced by the Air Superiority Fighter (old saves convert).
  - New Mobile Anti-Air Gun at Army Base II, with a stand-in picture for now.
- **Mercenaries:** the Mercenary Outpost and four contract units.
- **Research screen:** it looks the same, but its pictures now come in 4 sheets so the build fits the host's file limit. A pixel check found no differences inside any research picture.

**Old branches, one line each:**
- art-picks-1202: merged.
- c14-g2: merged.
- lobby: merged.
- xp-build: merged.
- replays: merged.
- art-buildings-1 and art-buildings-2: merged together.
- aa-job2: merged; the golden was re-recorded for the approved anti-air rules and the 0.1 price step.
- merc-build: merged.
- art-gold-g2: the icons are in. Its tool settings and 6 spending-log lines (~$0.14) need a small follow-up merge.
- proposals-1202: 3 docs (gold, resource provinces, victory points) need a small follow-up merge; docs only.
- aa-job3 (Missile Defence): no work of its own yet; it's in Step 2.
- xp-insignia: 1 sample; it's in Step 2.
- xp-celeb-a/b/c: not started; Step 2.
- tripo-test: waiting for your answers to reach the Tripo session (first thing in Step 1c).
- Can be closed, as everything is already in master: xp-ranks, polish-final, art-gemini-1203, quick-fixes-1130, qf-badges.

**Checks:**
- The golden is the same.
- Full checks: 35 of 37 pass. The 2 failures are the known anchor and patrol-loop, and patrol-loop passes when run alone.
- The old failing tests are unchanged and listed under "any time".

**Open questions for you:**
- What is gold worth in real dollars? All gold prices are placeholders.
- Tripo question 7: fewer frames, and load only the doctrines in the game?
- Tripo question 8: an aircraft and a ship in the next test?
- The War Cabinet Extras button at the Mercenary Outpost is untested, so I left it out.

**Models used:**
- The merge workflow ran on Opus, because it started before your rules.
- I did the docs, the build and the publish in this main session.
- The icon-packing helper ran on Sonnet at high effort. It needed a careful pixel check, so I didn't use a lower setting.

**Why a new session now:** this is a quiet moment. v84 is out, nothing is running, and this session is very long.
- docs/HANDOFF.md is pushed. It covers every job and branch, your decisions, the open questions, the rules, the balances (Gemini about $16.3-16.7, Tripo 335 credits) and the exact next steps, starting with Step 1a (darker red and tap to deselect).
- For the new session, medium effort for the main session should be enough. It mostly orders work and briefs helpers, and the quality-critical jobs (map, Tripo, casualty rules) run on Opus at high effort as helpers.

Paste this into the new session:

Read docs/HANDOFF.md and the standing rules in docs/STANDING-RULES.md, then carry on from there, starting with Step 1.
