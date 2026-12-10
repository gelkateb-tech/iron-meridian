# Win limits: the test games and what they show (10 December 2026)

Owner, 10 December 05:55 (verbatim in docs/OWNER-NOTES-2026-12-10.md): one fixed solo limit for everyone; coalition limits about 1.6x for
2 members and 3.2x for 5, in between for 3 and 4; "Set the numbers by testing: run AI-only games at full length and pick limits where a
strong player or coalition only gets there around day 25-30 ... Show me the test results and the limits before they go in."

**Nothing is in the game yet.** The helpers are built (rules/state.js: WIN_VP, COAL_VP_F = 1, 1, 1.6, 2.13, 2.67, 3.2 for 0-5 members), but
WIN_VP stays null, so today's rule (holding capitals) still decides. The numbers wait for you.

## How the tests were run

tools/win-limits.js plays AI-only games in Node with the new VP rules (a city worth its level 1-7, any other land province 1) and no
win, so every game runs its full length; tools/win-limits-report.js summarises them. 4 games a setting, 40-60 days each. The world has
about 4,780 VP; the biggest nations start at Russia 328, China 304, the United States 290 (Turkey 81).

The computer only fights wars it is drawn into (it never starts one itself), so the tests add war on purpose:

| Setting | What it does | What happened |
|---|---|---|
| K4 / K8 | 4 or 8 random wars started every 5 days | the biggest single gain in 45 days was about +66 VP (Thailand, Spain, Vietnam, Mexico); Russia stays at 312-331. With 8, coalitions like Russia+China reach 424-590 |
| Hawks | 8 chosen nations (Turkey, Germany, Brazil, India, Iran, Nigeria, China, the US) declare war on their weakest neighbour every morning, up to 2 wars each | every hawk **loses** VP: Turkey 81 to about 40, Germany 56 to 0-37, the US 290 to about 200-265 by day 40-60 |
| Smart hawks | the same, but only 1 war at a time and only on a neighbour under 1/1.5 of their strength | small gains: Turkey 81 to 106, Nigeria 72 to 96 by day 45 |
| Set coalitions | fixed blocs (e.g. Brazil+Argentina+Colombia+Peru+Chile, Turkey+Iran) | the 5-member South American bloc grows 381 to 492-548 by day 60; Turkey+Iran falls 160 to 76 |

In no game did any nation reach 400 VP on its own. Raw reports: the scratch runs wl-k4, wl-k8, wl-hawk, wl-smart, wl-coal (kept with
the session's notes; the tool reruns them in about 5 minutes a setting).

## What this means

**The computer players can't stand in for a strong player.** At war they lose ground, even when they pick weak targets, so "the day a
strong player gets there" can't be read off AI-only games: with the AI as it is, any limit above about 400 is simply never reached,
and any limit below Russia's 328 start is won by Russia on day 1. The tests can't place the number between those two.

## Options (your choice; I haven't picked)

1. **A scripted strong player for the tests** (my suggestion if you want the numbers from testing): a test-only bot that plays one
   nation the way a good human does (builds up first, then focused wars on one front, holds what it takes, makes peace to reset) and
   a 2-5 member coalition of them. Then the limits are set where they arrive around day 25-30, as you asked. About a day's work,
   Opus, high; no game rules change.
2. **CoN's proportions, scaled to our world:** set the solo limit as a share of the world's VP and keep your 1.6x / 3.2x coalition factors.
   Examples only: 25% of 4,780 gives solo about 1,200, 2 members 1,900, 5 members 3,800; 20% gives 960 / 1,530 / 3,060. Your CoN game
   (best coalition 43% of the way on day 28) suggests the high end.
3. **Your own number**, with the coalition factors as above, and adjusted after play.

Either way, before anything goes in, I'd show you a table of solo and coalition limits with the day each test nation or bloc reaches them.
