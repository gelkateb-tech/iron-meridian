# All buildings step 1: the three redos (branch art-buildings-1)

Your answers 2 and 3 of 4 December. Step 2 is a separate job after this one.

**Short version:**
- Both Hospitals now have green crosses, and no red is left on them.
- The Airbase redo did **not** work: the new jet still looks like a real plane. This time it looks like an F-15. Please decide on point 1 under "Open questions" before this branch is merged.

## What was done

- **One try each, all in one batch.** Each picture is an edit of its step 1 picture, so the building, its size and its place in the picture stay exactly the same. Only the asked change was made.
- **Airbase I (bn-air-1):** the jet was swapped out and everything else kept.
  - The new Airbase is in the game in place of the step 1 one, on the map and on the build card.
  - Its cut-out is the same size (256 x 220), and the truck is unchanged. So the size rule from step 1 still gives 0.95, and the size stays 0.95.
  - How I tried to keep the jet made-up:
    - The prompt asked for a mix no real fighter has: twin engines and two upright tail fins, but one air intake under the cockpit and none on the sides. It also asked for a plain straight-edged wing, no canards and no weapons.
    - It also named the planes the jet must not look like: F-16, F-15, F/A-18, F-22, F-35, Su-27, MiG-29, J-20 and Rafale.
  - **The result ignored most of that.** It has a pointed nose and side intakes, and it looks like an F-15. The Gemini check flagged this too.
- **Hospital I (bn-hospital-1) and Field Hospital I (bn-fhosp-1):** the crosses are now green.
  - The big roof cross is green on the same white square.
  - The small crosses on the ambulances are green too.
  - No red cross and no other emblem is left.
  - Both stay files only, as in step 1.
  - One small change on the Field Hospital: its ambulance now has two small green crosses on the roof, where step 1 had one.
- **Cut-outs:** made the same way as step 1, with step 1's hand marks.
  - The Field Hospital cut-out had see-through patches in the white square behind the cross and in the ambulance. This was already there in step 1.
  - I added two hand marks to fix it, and it is clean now. You can see it on the contact sheet.
  - The faint pale edge in the shadow beside the small tent is left alone, as you asked.
- **Your new rule, "no red cross on white anywhere":**
  - **docs/ART-BIBLE.md:** the Hospital line, the province exception (line 76) and the Field Hospital row (line 89) now say "green cross, never red", with your reason in your words.
  - **tools/gen-art.py:** every prompt that asked for a red cross now asks for a green one and says "never red". That covers the old Hospital 1, 3 and 4, the newer Hospital 1, and the step 1 Hospital and Field Hospital. So no later picture gets a red cross.
  - The tool also has a new option (--redo) for this kind of one-off edit.

## Gemini spend

| | |
|---|---|
| Estimate (written before the batch) | about $0.14 |
| Cap | at most $0.25 |
| Actual | **$0.09** (3 pictures $0.078, 3 checks $0.013; one batch, one try each, nothing redone) |
| Tool log total after | 3,067 calls, about $66.09 |

## Flags from the Gemini check (shown as they are, not redone)

1. **Airbase I: FLAG.** "The jet lacks the asked design (pointed nose and side intakes instead of a blunt nose and chin intake)" and "the jet closely resembles a real F-15". I agree by eye.
2. **Hospital I: FLAG**, only for the small soldiers by the door. They were in step 1's picture and were kept as part of "same design otherwise".
3. **Field Hospital I: PASS.**

## Pictures that still show a red cross (none redone; you decide)

Found by name, by eye, and by a colour scan of every picture in assets/art, assets/art-src and assets/units.

| Picture | What it is | Used in the game? |
|---|---|---|
| assets/art/bn-hospital-2 to 5 | Hospital levels 2 to 5 on the map, cut from the older set below. Red crosses on the roofs, and red marks on the ambulances. | No. They are only listed in the picture table. There is no Hospital building in the game yet. |
| assets/art-src/ba-v2-hospital-1 to 5 | The older Hospital set (white clinic growing to a hospital with a helipad). Red roof crosses. | No (source files). Levels 2 to 5 are the source of bn-hospital-2 to 5. |
| assets/art-src/ba-hospital-1 to 5 | The oldest Hospital set (concrete clinic growing to a walled compound). Red roof crosses. | No (source files, not cut any more). |
| assets/art/flags.webp: Georgia and Tonga | National flags. Georgia's flag is red crosses on white. Tonga's has a red cross on a white corner. | Yes, as those nations' flags. These are national flags, not the medical emblem. |

- Already green: bn-hospital-1, bn-fhosp-1, their sources, and ba-v2-hospital-1.green.webp.
- No red cross is drawn by the game's code.
- docs/QUEUE.md (line 99) and docs/PROVINCE-HOSPITALS-PROPOSAL.md still describe the Field Hospital as "a tent with a red cross". docs/QUEUE.md line 94 says "use the 5 hospital pictures we already have". I left the queue and the proposal untouched, because they are planning notes, not prompts.

## Check results

- **Golden check:** GOLDEN same.
- **Building size and zoom (bld-zoom):** passed (5 pictures, 152 frames).
- **Buildings on land, yards on water (bld-land):** passed, 349 Naval Yards on the water.
- **Building placement (bldangled):** fails, as it did in step 1, with the same kinds of failure.
  - The kinds are: building points shifting between zoom steps, the HQ not exactly on Berlin's point, and the 4 Naval Yards off the water this test wants (Kolkata, Hamburg, Mumbai, Istanbul).
  - Counts on this busy machine:
    - This branch: 75 and 78 (two runs).
    - Step 1's own build, run the same way here: 65.
    - Step 1's report said 55.
  - These "point moved" counts change from run to run. The Airbase share went from 4 to 5 lines; the rest are yards, offices and HQs this job did not touch.
- **Full checks (tools/checks.sh), run once:** 18 of 23 passed. The machine was very busy (other jobs running, load about 15 to 23).
  - **anchor:** fails. This is the known failure.
  - **controls:** failed, then passed on a rerun.
  - **waypoints:** failed twice. Step 1's own build fails the same phone tap checks on this machine, so it is load, not this change.
  - **patrol-loop:** failed twice, on air-patrol timing. Step 1's build fails it here too. Nothing in this job touches aircraft units.
  - **pinpoint:** failed 3 times out of 3. Step 1's build passed it once here.
    - The failing check is a force's dot after a move at one zoom. Its position is right, but its dot was still sliding into place when the test looked: 505, 510 and 518 px in the three runs, against 548 wanted. That points to slow frames under load.
    - This job changed only three building pictures, and only one of them (the Airbase) is in the game. The Airbase keeps the same size and almost the same ground point.
    - **This is the one result I cannot fully clear.** Please rerun pinpoint on a quiet machine before the merge.
  - The old save loads (natold passed). Build, balance, economy and golden all passed.
- No fix rounds were needed: nothing this job changed broke a check.

## Open questions (with my suggested answers)

1. **The Airbase jet still looks like a real plane (an F-15 now, an F-16 before).** The edit kept to the old jet's family. Options:
   - (a) One more try (about $0.04). Attach the game's own jet picture from the research cards as the model, for example the made-up export fighter. Those jets were made to the family-look rule and checked not to copy real planes.
   - (b) Keep the new picture.
   - (c) Go back to step 1's picture.
   - *Suggest (a).* Until you decide, the redo is in the game on this branch.
2. **Merge into the Dev Build.** You said to merge after the redos pass my checks. The Hospitals pass. The Airbase does not pass the "made-up jet" check, and pinpoint needs a quiet rerun. *Suggest: wait for your answer to 1 before the merge.* The Hospitals are ready.
3. **Old red-cross pictures** (the table above). *Suggest: leave them as files for now.* Step 2 replaces Hospital levels 2 to 5 with pictures grown from the green level 1, so bn-hospital-2 to 5 go away then. The older source sets (ba-hospital-*, ba-v2-hospital-*) could be deleted after that, at no cost.
4. **Georgia and Tonga flags.** *Suggest: keep.* They are real national flags, not the medical emblem.
5. **Planning notes that still say red cross** (docs/QUEUE.md lines 94 and 99, the province hospitals proposal). *Suggest: update them in the next queue update*, so no job reads "red cross" there.
6. **Field Hospital ambulance:** it has two small green crosses on the roof, where step 1 had one. *Suggest: keep.* It is tiny on the map.

## Files in this folder (pictures at 2x)

- **contact-sheet-redos.jpg:** each of the three pictures shown three ways: step 1, the redo, and the redo's cut-out on a green and a dark map ground. The check result is under each.
- **after-ankara-{desk,phone}-{close,play}-{day,night}.jpg:** the new Airbase at Ankara on a 1440 x 900 desktop and a 390 x 844 phone, at close and play zoom. The Airbase is the round hangar below the city.
- **before-ankara-...jpg:** the same views with step 1's Airbase. "Before" here is step 1, not master, so only the jet differs.
- **pair-ankara-phone-...jpg:** the phone before and after side by side.
- **NOTES.md:** the count and cost written before the batch, and the results after it.

Branch art-buildings-1, commit ed38e79, pushed. Not merged.
