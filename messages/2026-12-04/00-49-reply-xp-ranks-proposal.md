The **XP and ranks proposal** is ready for your decisions. Nothing is merged and no game rule changed. The full write-up is docs/XP-RANKS-PROPOSAL.md on the `xp-ranks` branch, and all 29 sheets are on shots/2026-12-04/xp-ranks. I've attached the main ones.

**Battle won / Force lost**
- The map banner and its two sounds go away.
- The report lines that replace them read like "Battle won in Szczecin after 6 h" and "Force lost in Gdańsk: 2nd Armoured Group (4 units)".
- This isn't built yet. It waits for your OK, so there is no before/after of it.

**XP, as in CoN.** Your XP is military XP from enemy units you defeat plus economic XP from building levels you finish.
- A unit's XP comes from its price, its tier, and its upgrade level (+15% a level).
- A building gives XP once per level, per province, per game.

| Example | XP |
|---|---|
| Motorized Infantry | 1 (level 1) to 3 (level 8) |
| Main Battle Tank | 6 to 12 |
| Frigate | 7 to 14 |
| Aircraft Carrier | 25 to 51 |
| Stealth Bomber (the most) | 56 to 114 |
| Army Base I–V | 1, 5, 8, 16, 25 |
| Missile Silo V | 82 |

- One battle's kills make one line: "+30 XP for defeating enemy Motorized Infantry ×6, Main Battle Tank ×2, Mobile Artillery in Berlin".
- Reaching a new level gets its own line, and so does a promotion, in gold with the new insignia.

**How long the ranks take.** A 30-day game gives about 800 XP. The XP per kill was measured in test games, but how many kills a person makes is a guess.

| Rank | Games to reach it |
|---|---|
| Specialist | about 2 |
| Corporal | about 13 |
| Captain | about 310 |
| General | about 940 |

The first promotions come fast, then it's a long climb, as in CoN. If that's too slow, one number doubles all XP.

**Ranks:** your 30 ranks are copied exactly, and all 220 levels are spread evenly inside each rank. Commander-in-Chief has no next rank, so I suggest 13,000 XP a level, which puts level 220 at 1,111,250 XP.

**Storing the rank until there are accounts**
- A player profile in the browser holds your name, XP and level. It's separate from saves, so deleting saves doesn't touch it.
- Each game gets an ID, so reloading an old save can't count the same battle twice.
- Export and Import buttons in Settings move it to another device. It moves to your account once at first sign-in.
- Someone who edits their browser data can cheat. That's fine while only you see your rank, but online rankings must come only from games the server ran.

**Insignia:** all 30 are drawn in code in our glossy Style 2 look:
- olive chevrons, then a blue shield, then gold chevrons;
- red shields, then teal warrant tabs;
- bars, leaves and wings for officers, 1 to 5 stars for generals, and a laurel medal for Commander-in-Chief.

The checker found them clear at 24 px. At 16 px the busiest gold sergeant ones only just read, so tell me if any need simplifying. I recommend keeping them in code: it's free and they stay sharp. Gemini would cost about $1.20, at most $1.75, and image models miscount stripes and stars. No Gemini money was spent.

**Try it:** add `?xpdemo=1` to the game's address to see the sample notifications and the insignia in Diplomacy and on your profile. Without it, the game is unchanged.

**Checks:** both independent checks (numbers, and look) passed. Your rank table matches letter for letter, the XP table was recomputed from the game's prices with every number matching, and golden is the same.

**Your answers needed.** The doc has 14 questions, each with a suggested answer. The main ones:
1. Last rank step: 13,000 XP a level?
2. Pace: keep it at about 800 XP a game, or double it?
3. Insignia in code or with Gemini?
4. **Ranks that look like a step down:** Specialist 1st Class (a shield) is followed by Lance Corporal (plain chevrons), and Sergeant Major (a laurel shield) by Warrant Officer (a small teal tab). I suggest larger gold-framed warrant tabs and plainer specialist shields.
5. XP against computer nations: yes, as in CoN?
6. Rebels at half XP; no daily XP cap for now?

Say "XP OK as suggested" to take all the defaults, or name the ones to change. Then I'll build it.

**Waiting on you:**
- the Army Base levels, and levels 3 and 5;
- the moving sea's next step;
- this XP proposal.

The lobby and shop job is running.

---
Pictures: none
