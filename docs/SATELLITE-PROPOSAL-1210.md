# Satellites, the first paid unit (Step 4 proposal c, E2, 10 December 2026)

Proposal only. No game code changed, nothing spent. Waiting for the owner's OK. Built on docs/SPACE-FORCE-PROPOSAL-1210.md (radar stations, hidden satellites, jamming, the Anti-Satellite Missile) and docs/GLOBE-PROPOSAL-1210.md (satellites drawn on the globe, section 6).

**The owner's words (9 December, verbatim):**
> 1. Globe view (zoomed-out map): ... Satellites are controlled from the globe, if that's possible. Their range of view must not be huge, so it must be easy to point a satellite at the spot I want to watch. Propose how.
> 2. Satellites, our first paid unit:
> - Sold in the shop too.
> - Needs a level 5 Airbase and at least a level 2 Missile Silo.
> - Make it worth it: it shows the exact units, their level and their HP, with a nice radar range.
> - Propose the price in gold, how long it lasts, and the rules.

And 10 December: "Its card shows the unit, level, HP and radar range. Also how satellites are controlled in the globe view without a huge range, tied to b."

Pictures: shots/2026-12-10/store/ (sat-desk/phone-point: pointing it on the globe; sat-desk/phone-shop-units: the shop's Units tab; source docs/mockups/space-1210.html and store-1210.html). Gold scale: about 1,400 gold per $1 (ECO-18).

## 1. How CoN does it

CoN has no satellite unit and sells no units for gold that we could find; its gold buys speed-ups, resources and similar (help page, from search text: bytro.helpshift.com, "what is gold currency"). Its intel comes from radar, recon units and spies. So the unit is ours. From CoN we take only the shop card's layout (picture, name, numbers, price).

## 2. Two kinds of satellite (keeps today's working)

| | Reconnaissance Satellite (today) | **Watch Satellite (new, the paid unit)** |
|---|---|---|
| Job | sweeps the whole world once a game day | **stares at one spot you choose** |
| What it sees | identifies everything in a strip 150 km either side of its track this hour | **everything inside a circle, in full detail** (section 4) |
| Control | none, it flies its track | **you point it** (section 5) |
| How many | 3 to 5 (research) | **one at a time per nation** |
| Lasts | for ever | **7 game days** |
| Get it | research, then $220M + goods | build it, **or buy it in the shop** |

Why a second kind and not a change to the first: the sweeping satellites are the free, automatic intel every nation gets from research. The owner's "easy to point at the spot I want to watch" and "show the exact units, their level and their HP" fit a new satellite that stares. Making the sweeping ones pointable would change today's working for everyone (decision 1).

## 3. Getting a Watch Satellite

**Needs** (both ways, built or bought):
- a **level V Airbase** and a **Missile Silo of level II or more**, both in the city it launches from;
- the research **Reconnaissance Satellites I** (day 5, cheap; it is the satellite tech);
- no other Watch Satellite of yours in orbit.

**Built in a match:** in that city's missile queue, **$300M, 10k oil, 20k materials, 40k electronics, 25k rare, 96 hours**. For comparison: a Ballistic Missile is $140M and 72 h, a Nuclear Ballistic Missile $400M and 120 h.

**Bought in the shop:** **9,000 gold** (about $6.40 on the 18,000-for-$12.99 pack). It goes into your wallet as "1 Watch Satellite" and can be launched in any match where you meet the needs above: launched at once, no resources, no build time. The needs still apply, so gold never skips the Airbase, the Silo or the research.

What 9,000 gold stands for: about $6.40, for a unit that costs about $700M at base Market prices (money plus goods) and 96 hours to build. For scale: fully healing one unit is 8,000 gold (your healing price, 11 December). Options: 6,000 or 12,000 (decision 4).

## 4. What it shows (the card the owner asked for)

| | Level I | Level II | Level III |
|---|---|---|---|
| Level comes from | your Reconnaissance Satellites research (I, II, III) | | |
| View radius | **200 km** | **250 km** | **300 km** |
| HP | 10 | 12 | 14 |

- **Inside the circle, every force is identified** and shown in full: each unit type and count, **each unit's level** (generation and upgrades) and **its HP** (as a bar and a number). Buildings and their levels too.
- **Not seen:** submarines under water, and stealth aircraft in flight only as the stealth proposal sets. Bunkers: seen (decision 6).
- **The radius is not huge, on purpose:** 200 km is about one big province and its neighbours. A Reconnaissance Satellite's strip is 300 km wide but only for an hour a day over any spot; an AWACS locates within 500 km but never shows HP or levels.
- **The shop card** (mockup): the picture, "WATCH SATELLITE", Level I-III, HP, view radius, lasts 7 days, the needs (Airbase V, Silo II), and the price. In a match its unit card shows the same plus the time left and where it is looking.

## 5. Pointing it (globe and flat map)

1. **Tap your Watch Satellite** (on the globe it orbits like the others; on the flat map it sits over its spot). Its card opens: level, HP, radius, time left, and a **Point** button.
2. **Tap Point, then tap the spot** to watch, on the globe or the flat map. A ring of its real radius follows your finger, so you see exactly what it will cover. A dashed line shows the move and the time it takes.
3. **Confirm.** It moves at 1,500 km/h over the ground (Ankara to Moscow, 1,800 km, about 1 h 10 min game time) and sees nothing while it moves. On arrival it stares until you point it again.
- No cooldown on pointing: easy to use, as the owner asked. Moving blinds it, which is the cost.
- The first point is chosen at launch.
- Allies see what it sees (as with today's satellites).

## 6. Counters (so it is not pay-to-win)

- **The same satellite for everyone:** a free player builds exactly the same one with in-game resources. Gold only skips the cost and the 96 hours.
- **One at a time** per nation, bought or built, and the same needs (Airbase V and Silo II take a long time and a lot of money to reach).
- **Spotted by radar:** an enemy Radar Station whose range covers the satellite's spot sees it, and its owner is warned. Enemy forces can move out of the circle.
- **Jammed:** blind for 2 hours (Space Force).
- **Shot down:** an Anti-Satellite Missile does 12 damage at 80%: a level I or II Watch Satellite falls to one hit, a level III to two. **A bought satellite that is shot down is gone**, no refund (decision 8).
- **Ranked or competitive games** (when they exist): the shop version can be switched off by the game's setting, like the no-gold game (decision 9).
- Computer nations never buy it. Whether they build it: decision 10.

## 7. The "never buys units" rule

Today's shop text says gold never buys units (lobby-data.js `goldText.note`; docs/SHOP-SUBSCRIPTION-PROPOSAL.md 1.1), and docs/GOLD.md's never-sold list (its section on what gold never buys) names both **units** and **vision or intel**. The owner's own E2 makes the Watch Satellite the first exception to both: it is a unit, and what it sells is intel. What keeps it fair is section 6: anyone can build the same one, one at a time, and it can be spotted, jammed and shot down. If OK'd: DECISIONS gets a new line, the shop's "?" text says "Gold buys one unit, the Watch Satellite, which anyone can also build", and the never-sold list keeps everything else (decision 2).

## 8. The shop: a Units tab

A **Units** tab with the Watch Satellite card (mockup; it sits last there, the elite proposal puts the tab between Gold and War Cabinet: its decision 15). Elite units (docs/ELITE-UNITS-PROPOSAL-1210.md) would join it if OK'd; they are unlocked for good, while a Watch Satellite is used up (one bought, one launched). Buying uses gold from the wallet (the pay bar shows "9,000 gold" instead of dollars). Decision 3.

## 9. Picture

A new unit, so the 12:32 rule applies: a **Gemini concept picture first**, in each doctrine's style if you want one each (5 pictures) or one shared (1 picture), then your OK, then Tripo for the 3D model. About $0.05 a picture, $0.25 for five (decision 11). The mockups use a satellite drawn in code as a stand-in.

## 10. Order and effort

After the globe work and Space Force's radar stations and hidden satellites (the Watch Satellite is hidden and jammed by the same rules). About 2 days, strongest model at high effort: the unit, the stare, pointing on both views, the card, the Units tab, checks (needs, one at a time, 7 days, pointing, what it shows, old saves). Rules: a new entry beside `S.sats` with a `kind`, added only when used, so old saves and the golden run are unchanged while no computer nation uses it.

## 11. Decisions for the owner (my recommendation in brackets)

1. A second kind, the **Watch Satellite** that stares where you point it, and today's Reconnaissance Satellites stay as they are? [yes; option: make today's ones pointable instead]
2. The Watch Satellite is the first thing gold buys that is a unit and that gives intel, both on GOLD.md's never-sold list; the list and the shop text say so? [yes, it is your E2]
3. A **Units** tab in the shop for it? [yes]
4. Shop price **9,000 gold** (about $6.40)? [yes; options 6,000 or 12,000]
5. Built in a match: $300M, 10k oil, 20k materials, 40k electronics, 25k rare, 96 h, in a city with Airbase V and Silo II, after Reconnaissance Satellites I? [yes]
6. View radius 200 / 250 / 300 km and HP 10 / 12 / 14 by your satellite research level; shows every unit, its level and HP, buildings, and Bunkers too? [yes]
7. Lasts **7 game days**, one at a time per nation? [yes; options 5 or 10 days]
8. Shot down = gone, no refund of the gold? [yes: that's what keeps it fair]
9. A game setting to turn off bought units in ranked games, later? [yes]
10. Computer nations: never buy it; do they build it? [no at first, so the golden run stays the same]
11. Concept picture: one shared satellite or one per doctrine (about $0.05 each)? [one shared: a satellite looks the same whoever built it]
12. Moving at 1,500 km/h and blind while moving, no pointing cooldown? [yes]
13. Name: "Watch Satellite"? [yes, or your own name]
14. Sold one at a time (9,000 gold each, used up at launch), or the elite units' model (docs/ELITE-UNITS-PROPOSAL-1210.md decision 1: earned free at a rank or unlocked for good with gold)? [one at a time: it is used up and can be shot down, an elite is kept]
