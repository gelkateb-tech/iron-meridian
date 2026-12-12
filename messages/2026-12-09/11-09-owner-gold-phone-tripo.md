OWNER NOTES, 9 DECEMBER (after v83): gold value, the phone selection fix, and the last two Tripo answers

1. Gold value is decided: match Conflict of Nations exactly
- Rate: about 1,400 gold per $1, like CoN. Drop the old plan of about 120.
- Price everything that costs gold the way CoN does.
- Record it in docs/DECISIONS.md and docs/GOLD.md, and take gold value off the waiting-on-owner list.
- This unblocks gold packs, victory gold, daily gold (100 was a placeholder) and article prices (2nd and 3rd at 100, then 150). They were all set on the old scale.
- First a price table only, no code. List every gold price in the game and in the docs (speed-ups, packs, victory gold, daily gold, articles, anything else) with its old number, CoN's number and the new number. Mark any CoN price you couldn't confirm. Send me the table and wait for my OK.
- After my OK, apply the new prices in one job, before any other gold feature is built, so nothing gets priced twice.
- Old saves: multiply the gold players already hold by the same factor as the prices (about 11.7 if the old scale really is 120), so nobody loses value. Add that to the old-save checks.
- Model: Sonnet, high effort for the table. Sonnet, medium effort to apply it.

2. Phone fix: the whole screen turns blue
- On my phone, a long press selects the whole page and everything turns blue.
- On the game screen, turn off text selection, the long-press callout and the tap highlight. Selecting and typing must still work in every text box (chat, search, coalition name and description, articles).
- It's small, so do it in Step 1 with the darker red.
- Model: Haiku, medium effort.

3. Tripo, answers to your questions 7 and 8 (Tripo itself still waits for step 1c)
- Q7: no to both parts. Keep every animation frame, and keep loading every doctrine. Bot countries use doctrines too, so loading only the ones in the match would barely save anything.
- Keep the full-quality originals of every Tripo model and render, so lower-quality versions can be made later without redoing any art.
- Add to docs/LATER.md: a graphics setting (Low, Medium, High, Very High) covering animation frames, picture sharpness, waves, effects, shadows and clouds, and frame rate. Full quality stays the default. Not now.
- Q8: yes, put one aircraft and one ship in the next test, within the 335 credits left. No top-up until I've seen the test and given my OK.
- Model: no extra job. Record these answers in the same docs push as part 1.

All of this goes into the next Dev Build. Nothing merges without my OK.
