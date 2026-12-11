# Win limits by proportion (job winlimits-1211)

Branch `winlimits-1211`, built on `hospitals-1211` (the Hospital changes city growth). This is an owner-approved rules change. It is not merged.

The owner's words, 11 December 2026 01:25, verbatim:

> 2. WIN LIMITS (Opus, high): CoN's way, by proportion, not CoN's raw numbers (our world is about 4,780 VP).
> - Work out how high the world's total VP can grow by day 25-30 with cities growing at full morale.
> - Set the solo limit at 25% of that, with coalitions at 1.6x for 2 members and 3.2x for 5 (in between for 3 and 4, as in COAL_VP_F).
> - Put it in and tell me the final numbers.

> 3. CITY GROWTH: 1% a day is OK.

## The final numbers

| | Limit | How |
|---|---|---|
| World VP, day 25 / day 30, every city at full morale | 4,880 / 4,917 | worked out city by city, and the same in test games (below) |
| The figure used | **4,900** | the middle of day 25-30 (4,898.5), to the nearest 100 |
| **Solo** | **1,225 VP** | 25% of 4,900 |
| Coalition of 2 | **1,960 VP** | 1,225 × 1.6 |
| Coalition of 3 | **2,610 VP** | 1,225 × 2.13, rounded up |
| Coalition of 4 | **3,271 VP** | 1,225 × 2.67, rounded up |
| Coalition of 5 or more | **3,920 VP** | 1,225 × 3.2 |

- Only the nations world (World War III) uses it. The classic 15-power world keeps its land rule.
- Winning by holding starting capitals stays (11 in the nations world; a coalition 17), as the owner decided on 10 December.
- In the rules: `rules/state.js`, `WIN_VP = 1225` (it was `null`) and `COAL_VP_F = [1, 1, 1.6, 2.13, 2.67, 3.2]` (unchanged). A coalition's limit is `Math.ceil(WIN_VP × factor)`.

## How high the world's VP can grow by day 25-30

**What counts.** A city is worth its level (1-7), any other land province 1. The world's VP is every land province, independents included. That is how the owner's "about 4,780" was counted. Today's map gives 4,732 on day 0: 714 cities and 2,359 other provinces.

**How cities grow** (rules/tick.js, rules/economy.js):
- A city whose morale is over 70 grows 1% a day, or 3% a day while it is under its starting size.
- It stops at its cap: the floor of its next level, and at least 25% over its start. A level-7 city only grows 25%.
- So a city can gain at most one level, once it reaches the next level's floor.
- A starting capital is one level up, never over 7.
- Countryside provinces grow too, but they stay at 1 VP.

**"At full morale"** means every city grows every day from day 1. In a real game morale starts at 70, so growth starts a day or so later, and wars and damage hold some cities back. This is the most the world can grow without Hospitals.

**Worked out, city by city.** I followed each of the 714 cities day by day, with its own population, cap and level bands:

| Day | 0 | 10 | 20 | 25 | 28 | 30 | 40 | 60 |
|---|---|---|---|---|---|---|---|---|
| World VP, no Hospitals | 4,732 | 4,782 | 4,847 | **4,880** | 4,894 | **4,917** | 4,990 | 5,130 |
| Every city with a Hospital V from day 1 | 4,732 | 4,817 | 4,932 | 4,988 | 5,028 | 5,045 | 5,157 | 5,361 |

- By day 60, 398 cities have gained their level; 316 cannot gain any more in 60 days.
- A city's days to its next level: a quarter of them within 18 days, the median 32, the slowest 60 or more.

**In test games** (the world game in Node, the computer on every nation, 30 days, seeds 1001-1003; my scratch tool, not kept):

| How the game was played | Day 25 | Day 30 |
|---|---|---|
| Morale forced to 100 every hour, no wars | 4,878-4,880 | 4,915-4,916 |
| Morale forced to 100, 4 wars provoked every 5 days | 4,877-4,878 | 4,911-4,913 |
| Every city with a Hospital V, morale 100, no wars | 4,984-4,985 | 5,041-5,042 |
| A normal game (morale as it comes), 4 wars every 5 days | 4,856-4,859 | 4,890-4,891 |

The games agree with the city-by-city figures to within 3 VP. A normal game with wars stays about 25 VP below the ceiling.

**Hospitals.** With every city on a Hospital V from day 1, the ceiling is 4,988 / 5,045, about 5,016 in the middle. 25% of that is 1,254, about 1,250. I used the figure **without** Hospitals: they are optional builds, and the computer builds only a few (docs/HOSPITALS-1211.md). The two differ by 2.4%. This is question W1.

## How long a player takes to reach it: the test games

`node tools/win-limits.js` (computer-only games of the nations world, no win, 60 days, 4 games a setting) and `tools/win-limits-report.js`. Three settings:
- **K8:** 8 random wars started every 5 days.
- **Smart hawks:** 8 nations (Russia, China, the United States, India, Brazil, Turkey, Germany, Iran) each declare war on their weakest neighbour, one war at a time, only on a neighbour under 1/1.5 of their strength. 4 random wars every 5 days as well.
- **Set coalitions:** Russia+China, the United States+Canada+Mexico, Germany+France+Poland+Italy, and Brazil+Argentina+Colombia+Peru+Chile, allied from the start, each member a smart hawk.

Medians over 4 games. A limit "reached" means the first day any nation or coalition got there; "never" means not in 60 days.

| Setting | Solo 1,225 reached | Coalition limit reached | Best nation, day 28 / 60 | Biggest gain of any nation in 60 days | Best coalition, day 28, against its own limit |
|---|---|---|---|---|---|
| K8 | never | never | 314 / 310 (26% / 25%) | +55 (at most +58) | 8-9% (e.g. France+Italy 181 of 1,960) |
| Smart hawks | never | never | 318 / 323 (26%) | +65 (at most +73) | up to 29-30% (Russia+China, allied by the game, 573 of 1,960) |
| Set coalitions | never | never | 313 / 297 (26% / 24%) | +54 (at most +65) | Russia+China 30% (581-614 of 1,960); US+Canada+Mexico 21% (557 of 2,610); Germany+France+Poland+Italy 9% (289 of 3,271); the South American five 10% (406 of 3,920) |

The set coalitions over the whole game (median VP on day 0 / 15 / 30 / 45 / 60):
- Russia+China: 632 / 617 / 591 / 562 / 513 (limit 1,960)
- United States+Canada+Mexico: 535 / 552 / 557 / 570 / 565 (limit 2,610)
- Germany+France+Poland+Italy: 234 / 276 / 289 / 302 / 331 (limit 3,271)
- Brazil+Argentina+Colombia+Peru+Chile: 381 / 415 / 406 / 409 / 434 (limit 3,920)

The hawks mostly lose VP. Russia goes 328 to 296 and China 304 to 243 by day 60; the United States gains a little, 290 to 323.

For comparison, in the owner's CoN game the best coalition was 43% of the way on day 28. Here the computer's best is about 30%, and that is the two biggest nations allied from the start, already at 32% on day 0.

**What it shows.** The computer never gets near the limits: no nation and no coalition reached any of them in 60 days. The 10 December tests found the same at any limit over about 400 (docs/WIN-LIMITS-TESTS-1210.md). The computer plays carefully and loses ground at war, so it cannot stand in for a strong player.

**Nothing ends absurdly early.**
- The biggest nation starts at 27% of the solo limit: Russia 328, China 304, the United States 290.
- The median nation starts at 42 VP, 3.4% of the limit. In the owner's CoN game, Afghanistan had 79 of 1,850 (4.3%) on day 28.
- The five biggest nations together start at 1,284. A solo win means holding about as much as Russia, China, the United States, India and Brazil together.
- No coalition can start over its limit. The two biggest nations together hold 632 of 1,960.

**What a strong player needs.** Germany starts at 56 VP and needs +1,169.
- For scale: Germany plus the whole of its 10 nearest nations comes to 449 VP.
- Across all 68 nations, a nation plus its 10 nearest neighbours holds 379-977 VP (median 623). Not one reaches 1,225.
- **So a strong solo player will usually win by capitals first.** Holding 11 starting capitals (its own and 10 more) comes long before 1,225 VP. This is question W3.

## On the screen

The win now reads in victory points wherever it shows in the nations world:
- **Score bar:** "402/1225 VP", as before showing whichever of VP and capitals is further along. At the start that is the capitals for most nations ("1/11 capitals"), because 1/11 is 9% and a typical nation's VP is 3-5% of 1,225. This is question W2.
- **The score bar's tooltip:** how VP are counted, the solo and coalition limits, and what you hold.
- **The side list:** each nation's progress to its target.
- **Diplomacy, Coalitions:** the coalition's VP, its limit for its size, and every size's limit.
- **The nation picker's line, the briefing tip and the field manual:** "1,225 victory points or 11 starting capitals".
- **World statistics after a win:** "Germany holds 1,230 victory points (1,225 to win) and 1 capital."
- **My Games and Archives** (the lobby): VP now counts victory points in the nations world, from the save's city levels.

Two small fixes came with it:
- **"1 capitals"** now reads "1 capital".
- **The DEV chip** in the test build sits small under the middle of the top bar on phones 400 px wide or less, so a four-digit "1100/1225" stays clear of the speed buttons. Without the chip, as in the public build, it already fits.

Pictures: `shots-winlimits-1211/` (not committed), desktop 1600×900 and phone (iPhone 13), made by `node .test/winlimits-shots.js`:
- 1: the picker
- 2: the briefing
- 3: the top bar at the start
- 3b: the top bar at 400 VP
- 3c: the top bar at 1,100 VP
- 4: the score bar's tooltip
- 5: Coalitions
- 6: the field manual
- 7: Victory
- 8: World statistics

## Checks

- `bash tools/mkpage.sh && node tools/split-golden.js 10 12345`: **GOLDEN same**. The golden game is the classic world, which keeps the land rule.
- `node tools/headless.js --days 10 --nations`: state hash 1133b77bee0f6ce7, the same as before. Nobody comes near the limit in 10 days.
- `node tools/split-lint.js`: OK.
- `node tools/build.js --cloudflare --quiet`: OK; dist/ deleted.
- `node .test/lobby-layer.js`: all pass.
- `node .test/winlimits-shots.js`: OK, no page errors.

## Questions for the owner (built with the default in brackets)

- **W1. Hospitals in the figure?** Without them the world grows to about 4,900 by day 25-30, so the solo limit is 1,225. With every city on a Hospital V it would be about 5,016, and 1,250. [Without: Hospitals are optional builds.]
- **W2. The score bar** shows whichever of VP and capitals is further along, as it always has. With the VP limit this high, most nations see "1/11 capitals" until their VP passes about 9% of 1,225 (111 VP). [As before.] The other choice: always show VP there, with capitals in the tooltip.
- **W3. The capitals win now comes first.** Holding 11 starting capitals is far easier than 1,225 VP. A nation plus all of its 10 nearest neighbours holds 379-977 VP. As far as I know, CoN has no capitals win. Should the capitals win stay, need more capitals, or go? [Stays, as decided on 10 December.]
- **W4. The computer never reaches these limits.** It is careful and loses ground at war. Computer-only games end by capitals or not at all. The scripted strong player from 10 December (option 1) would show how fast a good human gets there. [Not built; not asked for.]
