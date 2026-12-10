# Population levels and victory points like CoN: the proposal (owner 04:55 part 3), 10 December

Numbers from the world game (68 nations, 3,073 land provinces, 714 cities). No code yet: waiting for the owner's OK.

## 1. A city's level (1 to 7)

From the city's real metro population (Natural Earth populated places, public domain, matched by name to the game's 714 cities;
the game's own province population mixes the city with its countryside: it put London at 4 and Islamabad at 7):

| Level | Real population | Cities | Examples |
|---|---|---|---|
| 1 | under 100,000 | 88 | Kars |
| 2 | 100,000-300,000 | 157 | |
| 3 | 300,000-750,000 | 160 | Herat, Eskişehir |
| 4 | 750,000-2 million | 142 | Canberra (capital) |
| 5 | 2-5 million | 93 | Izmir, Islamabad (capital), Stockholm (capital) |
| 6 | 5-10 million | 41 | Ankara (capital), Berlin (capital), Kabul (capital), Lahore |
| 7 | 10 million and over | 33 | Istanbul, Tokyo, London, Paris, Moscow, New York, Beijing, Cairo |

A capital is one level up (at most 7). Turkey's 12 cities: Istanbul 7, Ankara 6, Izmir 5, Bursa 4, ... Kars 1.

## 2. Victory points

- A city: its level (1-7). A province without a city: 1. The world: 2,359 + 2,392 = 4,751 VP (cities about half).
- The +10 for each starting capital goes (the capital's extra level stands in for it); winning by holding starting capitals stays as it is.
- Win: the same rule as today in VP instead of provinces: 6% of the world's VP (286), or the start plus half of it (at least +139 VP, the VP
  of today's +90 provinces), whichever is more.

| Nation | Start | Win today | Win new |
|---|---|---|---|
| Russia | 287 provinces / 327 VP | 431 provinces (14% of land) | 491 VP (10.3%) |
| China | 248 / 304 | 372 (12.1%) | 456 (9.6%) |
| United States | 230 / 290 | 345 (11.2%) | 435 (9.2%) |
| India | 127 / 186 | 217 (7.1%) | 325 (6.8%) |
| Turkey, France, Japan, UK and every smaller nation | | 185 (6%) | 286 (6%) |

Big empty countries (Russia, Canada) count for less than their land; crowded ones (India, Pakistan, Bangladesh) for more. The top bar
shows VP (Turkey: 81/286 instead of 49/185).

## 3. How a level goes up and down

The game keeps each city's population as today (manpower unchanged); a city's population for its level is its real population times
its game population over its start. The level follows the bands above, with a 10% margin so it does not flicker (it drops below 90% of
its band's floor, and comes back once it is over the floor again).

- Up: morale over 70 grows a city 1% a day, as today. New: up to one level above its starting level (today +25%), and 3% a day while it
  is below its start (rebuilding after a war). Izmir (2.6 million, level 5) would reach 6 after about 66 days of high morale.
- Down: war damage as today (heavy fighting for a few weeks takes a level). Chemical, biological and nuclear strikes cut harder than
  today, so a strike reads on the map: a big nuclear strike -60% of the city (about one level, two with the fighting after it), a small
  one -45%, a big chemical or biological strike -20%, a small one -10% (today 18%, 11%, 9%, 5%). A Bunker still shields as today.
- The city's look (part 4) follows its level live.

## 4. The computer nations

- A province's worth to the computer is its VP: a city its level instead of today's flat 3 (a level 7 city is worth 7, a level 1 town
  about a village), the capital +3 as today. So it goes for big cities first and guards them harder (its garrisons weighed by level).
- Its strength at the start (rules/state.js) stays as it is.

## 5. Old saves

The levels come from a table in the game data (each city's real population), so old saves load and get levels at once.
