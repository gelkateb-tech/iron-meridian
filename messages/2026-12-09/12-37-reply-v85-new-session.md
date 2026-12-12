NEW SESSION TIME

**Dev Build v85 is published:** https://claude.ai/artifact/EKDR7pckn3hPkoJVuxoe7R

**What changed since v84 (what to test):**
- **Deselect:** tapping a selected province, city or enemy force again deselects it. A long press never deselects.
- **Phone:** a long press no longer selects the page or turns it blue. Text boxes still work as before.
- **Enemy red:** the old red, unchanged.
- **Tools and docs only, nothing you'll see in play:**
  - from art-gold-g2: the gold and glossy-icon picture settings, and 4 spending-log lines (the Gemini balance is still about $16.7);
  - from proposals-1202: the Resource Provinces and Victory Points docs;
  - the gold price table, which waits for your answers and is not applied.
- **Checks:** the golden is unchanged. Deselect, controls, pinpoint, waypoints and air-tap all pass.

**Merges:**
- **art-gold-g2:** the full branch would have clashed with newer pictures and code, so I brought over only what was still missing: the tool settings and the spending-log lines. I kept the branch, because it holds the gold Styles 1 and 3.
- **proposals-1202:** merged. Its older copies of GOLD.md and MERCENARIES.md kept master's newer text.
- **The five old branches are NOT closed yet.** This session's permission guard refused to delete them. You can delete them on GitHub: xp-ranks, polish-final, art-gemini-1203, quick-fixes-1130 and qf-badges.
  - Note: polish-final (5 commits) and art-gemini-1203 (4 commits) hold work that isn't in master. You told me earlier it was superseded, but deleting them throws that work away for good.

**Your part 2 notes are recorded:**
- The new standing rule is in docs/STANDING-RULES.md.
- Part 3 is now part of Step 1b's scope, so the map and zoom only get reworked once. UNI-15 is marked overridden.
- Parts 4-9 are placed in docs/QUEUE.md: Step 1 quick fixes, the Gemini art pass, Tripo, Step 2, the Nuclear Submarine proposal and the Step 4 globe proposal.
- Part 10 is in LATER.md.

**Models:**
- The merges: I did them in this session on Opus, not Sonnet. art-gold-g2's conflicts needed judgement about which side to keep (your rule 2: tricky merge conflicts get Opus).
- The publish: done here; it was a single file.
- The earlier red undo: Haiku, low effort.

**Next:** Step 1b, the map texture and zoom (Opus, high effort), with all of part 3.

The handoff is written and pushed (docs/HANDOFF.md). Paste this into the new session:
"Read docs/HANDOFF.md and the standing rules in docs/STANDING-RULES.md, then carry on from there, starting with Step 1b."
