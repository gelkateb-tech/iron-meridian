# Morning reply, 11 December (DRAFT: filled in through the night; sent once, in the morning)

Owner's overnight rule 6: "In the morning, send me one reply listing what you finished, what's on which Dev Build, and every question waiting for me."

Lines marked TODO are filled in before sending. Saved word for word to the shots branch when sent, with the Tripo session's list merged in.

## What I finished overnight

1. **Step 1 quick fixes**: the crosshair cursor shows only while you pick a target; the "Rare materials drive research" box is gone; the research header and Slot labels fade from pale into our blue, with the waving banner end; a bottom-left button holds the last unit you tapped (tap it to jump back and select it).
2. **Plane landing rule** (AIR-7): planes land only at an Airbase or a carrier (docs/AIR-LANDING-1210.md). 6 questions below.
3. **Nuclear Submarine and globe proposals** (docs only): docs/NUCLEAR-SUB-PROPOSAL-1210.md, docs/GLOBE-PROPOSAL-1210.md. 9 + 7 decisions below.
4. **City look on every town**, the 36 building types and the 7 levels (desktop + phone sheets: shots/2026-12-10/city-look/). Istanbul was drawing smaller than Ankara; fixed (sea inside a town's circle now grows its land). Phone speed: about the same as the old boxes (docs/CITY-LOOK-1210.md).
5. **City levels, VP by level, growth, AI by level** in the rules (your 05:55 OK). The win stays the land rule until you pick the limits.
6. **Win-limit tests** (docs/WIN-LIMITS-TESTS-1210.md). The computer can't stand in for a strong player, so the tests can't set the limits yet. 3 options below. Nothing went in.
7. **Hosting proposal** for the full-quality roster (docs/HOSTING-PROPOSAL-1210.md): Cloudflare Pages, free, with measured phone load times.
8. **Gemini icon pass**: the plane in the unit marker, the 4 side buttons as shields with advisor portraits, the dug-in shield, the profile hologram (a real 360° turn), placeholder shop tabs hidden. TODO spend. 7 questions below.
9. **Bubbles, names and anchors** (your part 3): one glossy bubble on every city and countryside province (the diamonds and dark markers are gone), names declutter when zoomed out, port anchors only close in. Sheets: shots/2026-12-10/bubbles/. 8 questions below.
10. **Day/night line**: the dark line in your Atlantic photo was a seam where two copies of the sky-light picture met at the sun's own meridian. Now it's one seamless fill. The sunrise and sunset glow is unchanged. Please check it on the Dev Build: it never showed on my test renderer.
11. **Roads round two** (merged): at play / closest zoom, roads ending in a dot 1313 / 586 → 0 / 0; stubs going nowhere 406 / 424 → 1 / 0; crossings with no junction 50 / 123 → 2 / 2; the spur triangles to a province point 88 / 347 → 1 / 4. Movement and the road speed bonus are exactly the same (checked). Phones are slightly faster. Sheets: shots/2026-12-10/roads2/.
12. **Full world texture**: TODO status (warm look (c) with the mountain add-on; built at full quality: world about 60 MB, add-on about 45-50 MB).
13. **Tripo** (the Tripo session's list, word for word on shots: messages/2026-12-10/15-24-reply-tripo.md): 46 new HD models from the pictures you OK'd. That's the IFV, Mobile Artillery, Rocket Artillery and Mobile SAM for all five doctrines; the remaining Strike Fighters, the Air Superiority Fighters and the Attack Helicopters; the remaining Frigates and the Submarines; and the 3 contract vehicles. All are rendered in 16 directions, driving and firing. Helicopters get a spinning rotor disc, and gun flashes come from the barrel. They're in the game behind ?tripo=1 only, on the tripo-test branch, not merged and not on a Dev Build. Pictures: shots/2026-12-10/tripo/ (tripo-r7-roster-46.jpg, tripo-r7-in-game.jpg). Credits: 1,870 at the start, 1,840 spent, 30 left; spending stopped. Speed, rerun on an idle machine (16:28 follow-up, on shots as messages/2026-12-10/16-28-reply-tripo.md): as fast as today's units or faster; the contract vehicles on desktop are 2.4 ms a frame slower, inside the run-to-run spread. It also noticed that planes parked on the ground draw under ground units of the same side (that's in today's game too).

## Dev Build

**Dev Build v86** (https://claude.ai/artifact/EKDR7pckn3hPkoJVuxoe7R), published 10 Dec 14:00 UTC with items 1-10. TODO: a later version if roads / world texture land before morning. Not merged to master: waiting for your OK.

## Questions waiting for you

**Win limits** (docs/WIN-LIMITS-TESTS-1210.md)
1. Pick one: (1) a scripted strong-player bot for the tests, about a day of work; (2) a share of the world's VP, e.g. 25% gives solo about 1,200, with your 1.6x-3.2x coalition factors; or (3) your own number.

**Hosting** (docs/HOSTING-PROPOSAL-1210.md)
2. A: Cloudflare Pages (free; recommended) or B: Netlify ($9 a month at our size)?
3. Lock it behind a login (Cloudflare Access, free up to 50 people), or an open link?

**City look**
4. Istanbul has fewer high-rises than Ankara on desktop: its land is a narrow strip, and tall towers must stand on land. Is that OK, or should a level-7 city always get a high-rise core?
5. Growth: built at 1% a day, as in the proposal (the old rate was 0.04% a day). OK?
6. City art: the supertall (tower 70) looks too much like a famous real tower, so I held it back. Redo it? Also: the courtyard block is U-shaped, the mall looks small, and the car park has no ramp. Redo any of them (about $0.03 each)?

**World texture**
7. TODO (sizes; byte-range loading on the Dev Build host).

**Icons** (docs/ICONS-1210.md)
8. Should the new plane replace the bomber, patrol plane and AWACS tag icons too?
9. Hide Achievements, and the bottom-bar Command Pass tab and page?
10. Is the advisor portrait right?
11. The home, clipboard and disc look small in their shields. Redo them (about $0.03 each)?
12. A bolder dug-in shield (about $0.03)?
13. Should the main-menu globe get the same hologram look?
14. Anything else to hide? (Note: the hologram's far side is plainer than the painted front.)

**Bubbles** (sheets shots/2026-12-10/bubbles/)
15. At play zoom every province has a bubble, as you asked; it's busy in dense areas. Keep, or fewer countryside bubbles?
16. Neutral rim, or a rim in the owner's colour (weu-rim-neutral-vs-side.jpg)?
17. Manpower icon for provinces with no deposit: OK?
18. Bubbles on held points (today they have none)?
19. Port anchors from hex 40-55: OK?
20. Name fade bands (level 3-4 over hex 14-22, level 1-2 over 20-28): OK?
21. Bubble sizes 15 / 18 / 24 px: OK?
22. OK to refresh the units-in-cities test fixtures to the new names and anchors?

**Plane landing** (docs/AIR-LANDING-1210.md)
23-28. The 6 questions in the doc (built-in airfields? swarm drones in any city? wrecked Airbase range, no base left, captured base, ally bases and carrier limit).

**Nuclear Submarine** (docs/NUCLEAR-SUB-PROPOSAL-1210.md section 11)
29. Decisions 1-9 (my default for each is in brackets). A "yes to all defaults" is enough.

**Globe** (docs/GLOBE-PROPOSAL-1210.md section 10)
30. Decisions 1-7 (my defaults in brackets).

**Roads**
31. Towns lay their buildings along the roads, so where a road inside a town changed, the town is laid out again. Ankara's centre looks a little different (same density; ankara-close-desk-sheet.jpg). OK, or keep the roads inside towns as they were?
32. A dot still shows where two or more roads really meet at a province point. Keep those, or no dots at all?

**Tripo** (from the Tripo session; nothing starts until you answer)
33. Top-up: your $32 brings the balance to 3,230. The 25 OK'd models waiting (Cruiser, Aircraft Carrier, Recon UAV, Strike Drone, Swarm Drones) need 1,000; the about 38 waiting on your picture decisions need about 1,520; about 710 would be left.
34. Soldier poses: take Paratroopers a and redo the other three a's like soldier C (about $0.15), or take all four a's as they are?
35. The picture sheet: keep or redo each row (about $0.05 a picture, about $2 for all 39 marked red)?
36. Look-alikes: the Tripo session judges by eye that 18 OK'd pictures and models are close to real ones. That's the Strike Fighters (F-16, A-7, Q-5/MiG-21, MiG-17), the Air Superiority Fighters (F-15, MiG-29, Su-27/30), the Attack Helicopters (AH-1 Cobra, Mi-24), the NATO IFV (Bradley), the East and Export IFVs (BMP-1), NATO artillery (M109), the NATO rocket launcher (M270) and the Export SAM (SA-2). Keep them, or redo some or all (about $0.05 plus 40 credits each; all 18 need about 720 credits, 10 more than the 710 left)?

**Map units**
37. A plane standing still over a ground force of the same side is drawn under it (it's like that in today's game too, found by the Tripo session). Should planes draw on top? I'd say yes; it's a one-line change.

**Still open from before**
38. The gold price table (docs/GOLD-PRICES-1209.md).
