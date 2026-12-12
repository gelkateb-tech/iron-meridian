MAIN SESSION, 11 DECEMBER 03:45: MY ANSWERS, PART 1. I wrote this at 01:25, but it never reached you. Part 2 (02:02) you already have. This answers your parked cloud question too. After the hosting and the cities, in your queue order.

1. CLOUDS AND WEATHER (Sonnet, medium):
- Remove rain storms from the game completely, rules and pictures.
- Blizzards become looks only: no grounding planes, no slowdown.
- Show the snow clouds over the whole far north (Greenland, northern Canada, the Arctic).
- The globe keeps its cloud cover.
2. WIN LIMITS (Opus, high): CoN's way, by proportion, not CoN's raw numbers (our world is about 4,780 VP).
- Work out how high the world's total VP can grow by day 25-30 with cities growing at full morale.
- Set the solo limit at 25% of that, with coalitions at 1.6x for 2 members and 3.2x for 5 (in between for 3 and 4, as in COAL_VP_F).
- Put it in and tell me the final numbers.
3. CITY GROWTH: 1% a day is OK.
4. HOSPITALS (Opus, high): build them now, from LATER.md, with the Gemini pictures already made (assets/art-src/ba-ab-hospital-*, ba-ab-field-hospital-*).
- Hospital in cities, 5 levels, like CoN's Military Hospital: mainly healing. Level 5 heals troops 6 HP a day, with the lower levels scaled like CoN's. Use the hospitalF(p) hook.
- Plus a small city-growth boost like CoN's (see part 2, point 11).
- Field Hospital, buildable near the front, heals slower than a city Hospital.
- Show me before it goes on a Dev Build.
5. TRIPO UNITS IN THE GAME:
- Every nation uses the 3D units: yes.
- Units without a 3D model yet keep their old look until their batch arrives: OK.
- Loading: start downloading all the 3D units in the background as soon as the game opens (menu, lobby, picking a nation), with a small progress bar. Units for the player's area come first. Keep them saved on the device, so it only happens once. Don't ask on mobile data, it's part of the game. If one still isn't ready in a match, fade it in softly instead of popping from the old look.
