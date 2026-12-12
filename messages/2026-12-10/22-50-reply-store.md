STEP 4 PROPOSALS DONE (store session, branch store-1210)

All seven proposals are written, with mockups on desktop and phone. They're docs only: no game code changed, nothing merged, and no Gemini or Tripo spent. Your balance is unchanged at about $15.

WHERE

Docs (branch store-1210, commit 3ddcc99b):
- a. Globe: docs/GLOBE-MOCKUPS-1210.md. Your GLOBE-PROPOSAL-1210.md is not changed.
- b. Space Force and jamming: docs/SPACE-FORCE-PROPOSAL-1210.md
- c. Watch Satellite: docs/SATELLITE-PROPOSAL-1210.md
- d. Stealth: docs/STEALTH-PROPOSAL-1210.md
- e. Elite units: docs/ELITE-UNITS-PROPOSAL-1210.md
- f. Daily login: docs/DAILY-LOGIN-PROPOSAL-1210.md
- g. Anti-cheat recap: docs/ANTI-CHEAT-RECAP-1210.md
- The store list from 22:40 is still docs/STORE-1210.md. Since then, its mockup has a Units tab.
- Mockup sources are in docs/mockups/.

Pictures (shots/2026-12-10/store/, 36 new, each on desktop and phone, drawn over real game shots):
- globe: war, loading, impacts
- sat: point, shop-units
- space: jamming, radar-station
- stealth: own-wing-seen, enemy-wing, army-info
- elite: shop-units, mobilize, mobilize-before
- daily: menu, open, claimed, after, missed

THINGS TO KNOW FIRST

1. The Watch Satellite breaks two lines of GOLD.md's never-sold list: units, and vision or intel. That's what your E2 asks for, so it's your call (satellite decision 2). It stays fair because anyone can build the same one, you can have one at a time, and it can be spotted, jammed and shot down.
2. Two proposals sell units in different ways. The satellite is sold one at a time and used up. The elite units are earned at a rank or unlocked for good. See satellite 14 and elite 1.
3. Daily gold: "100 a day like CoN" may already be on CoN's own scale. If so, it means 100 on the new scale too, not 1,150. My 7,000 a week is about $21 a month, more than the $12.99 pack. See daily 1 and store 11.
4. Clouds: your 17:10 note already answers most of globe decision 7.
5. Pointing a satellite: on the whole globe, a 250 km ring is only about 25 pixels wide. So you point it zoomed in (see the sat-point pictures), or from the flat map.
6. Found while checking:
   - A future online server would leak hidden stealth wings. The fix is part of the stealth job.
   - The recruit-stealth branch is already on master in a later form, so it can be closed.
7. Golden run: it only changes if computer nations build radar stations (Space Force 12), or with a new stealth or elite unit. Each needs your OK first.

EVERY DECISION WAITING (my recommendation after the arrow; the full text is in each doc)

STORE (docs/STORE-1210.md)
1. Gold packs: curve or flat → curve ($1.99 2,750 … $119.99 225,000)
2. Two hidden CoN prices → OK $59.99 / $119.99, or send a scrolled CoN shop picture
3. Bonus ribbons → drop them
4. Pack pictures → use the six already made
5. Starter $2.99 = 5,850 gold + 7 days of War Cabinet → yes
6. Deal +30% on one pack, once a week → yes
7. Speed-ups 130 × hours^0.8 (12 h = 950) → yes
8. Healing 12 gold per $1M per 10% → yes
9. State Supplier 60/45/45/80/115 → yes
10. Prices first → yes
11. Daily gold: one stream, 7,000 a week → yes (see daily 1)
12. Victory gold → B, like CoN (by final VP)
13. No gold for levels or achievements → stay at none
14. Articles 1,150 / 1,750 → yes
15. Shop look → as in the mockups
16. Offers strip → yes
17. Deal pop-up art from Gemini (about $0.10, at most $0.30) → yes
18. "See all packs" button → yes
19. Gold tile at the end of the in-game resource row → yes
20. Lobby gold block (the War Cabinet chip stays) → yes
21. Units tab → yes, with satellite 3 and elite 15
22. Bring the main branch into store-1210 before building → yes
23. Build in 3 steps, each shown to you → yes
24. Old-save guard → yes
25. $100-a-day store limit → yes

GLOBE (docs/GLOBE-MOCKUPS-1210.md)
1. Colours at 75%, allies blue → yes
2. Loading globe in the realistic look → yes
3. Long flicks, north stays up → yes
4. Code-drawn impacts, bigger for nuclear → yes
5. Battery saver at 10 fps → yes
6. Point satellites from the globe → yes
7. Real storms on the globe as well as the cloud cover → yes
8. Small legend (a box on desktop, a strip on the phone) → yes

SPACE FORCE (docs/SPACE-FORCE-PROPOSAL-1210.md)
1. Radar ranges 300 to 500 km → yes
2. Radar costs: $60M + goods, ×1.6 a level, level IV doubled ($492M, 6 days) → yes
3. Locates air, missiles, ships and satellites; never identifies → yes
4. Each extra radar station ×1.3 → yes
5. Each extra AWACS ×1.2 → yes
6. Satellites hidden unless in your radar's range; "Spotted" tag → yes
7. Anti-Satellite Missile: day 24, hard research, 80% hit, at war only → yes
8. A jam costs $25M + 3,000 electronics → yes
9. "Airborne Jamming" research on day 20, any AWACS → yes
10. Jammed anti-air hits 50% less → yes
11. No re-jamming a jammed target; a running jam carries on → yes
12. Computer nations build radar stations but don't jam (golden run changes once) → yes
13. Five Radar Station pictures (about $0.25) → yes

WATCH SATELLITE (docs/SATELLITE-PROPOSAL-1210.md)
1. A new staring satellite; today's sweeping ones stay → yes
2. First unit and first intel gold buys → yes
3. Units tab → yes
4. 9,000 gold → yes (or 6,000 / 12,000)
5. In-match cost $300M + goods, 96 h → yes
6. View radius 200/250/300 km, HP 10/12/14; shows units, level, HP, buildings, bunkers → yes
7. Lasts 7 days, one at a time → yes
8. Shot down = gone → yes
9. Off in ranked games later → yes
10. Computer nations don't use it at first → yes
11. One shared concept picture (about $0.05) → yes
12. Moves at 1,500 km/h, blind while moving → yes
13. Name "Watch Satellite" → yes
14. Sold one at a time, not on the elite model → yes

STEALTH (docs/STEALTH-PROPOSAL-1210.md)
1. Three grades: stealth, low-observable, submerged → yes
2. Hide the Low-Observable Strike Drone in flight → yes
3. Stealth fighter → none now
4. Stealth drone → not needed
5. Stealth ship → not now
6. SAM and jammer 150 km, Long-Range SAM 200 km → yes
7. Warships 100 km; the Mobile Anti-Air gun sees drones only → yes
8. Phased-Array AWACS identifies within 125 km → yes
9. Radar Station: faint contact from level III, full range at V, never identifies → yes
10. Faint contact drawn faint and named stealth → yes
11. The owner's warning names the kind of sensor, not the place → yes
12. Shown for 1 hour after it bombs → yes
13. Dispatches, once per state → yes
14. "Cued fire" (identified stealth wings are hit harder) → yes
15. Submarines: sonar only → yes
16. Jamming blinds stealth sight → yes
17. Build with the Radar Station, about 1.5 to 2 days → yes
18. Close recruit-stealth → yes

ELITE UNITS (docs/ELITE-UNITS-PROPOSAL-1210.md)
1. Unlock model → earn free at a rank, or unlock for good for gold
2. Sidegrades only → yes
3. Six units: Halberd, Pathfinder Team, Nightjar Gunship, Warden Frigate, Farstrike Battery, Shade Drone → all six
4. The word "Elite" → use it for these units
5. 14,000 gold each (about $10) → yes
6. Ranks for the free path (about 5 to 30 games) → yes
7. At most 3 alive per kind → yes
8. Computer nations never get them → yes
9. No-gold games → open to everyone
10. Competitive mode → allowed
11. Enemies see the crest → yes
12. Their small new rules → yes, with the balance run
13. Looks: one per group (about $1.50 Gemini, about 1,200 Tripo credits) → yes, costs told again first
14. Gold crest → yes
15. Units tab between Gold and War Cabinet → yes
16. Not tradable → yes
17. Work order → yes

DAILY LOGIN (docs/DAILY-LOGIN-PROPOSAL-1210.md)
1. How much → B, 7,000 a week (or B halved)
2. One stream → yes
3. A day = the player's own midnight → yes
4. One step back per missed day → yes
5. A new week after day 7 → yes
6. Tap to claim, no back-claiming → yes
7. The pop-up on the first menu visit of the day → yes
8. One pop-up a visit (the deal waits) → yes
9. Tips first for new players → yes
10. The streak strip under the tiles → yes
11. Name "Daily reward" → yes
12. Reuse the pack pictures → yes
13. No War Cabinet extra → yes
14. Daily missions later, no gold → yes
15. Login-only looks later → yes
16. Dev Build only until the server → yes
17. Test gold never carries over → yes
18. Runs in no-gold games too → yes
19. Build after prices and the dev wallet → yes
20. A CoN daily-reward picture → only if you have one

ANTI-CHEAT (docs/ANTI-CHEAT-RECAP-1210.md)
In short: almost nothing is built, because cheating can only be stopped on a server. The groundwork is in place.
1. The first online release has the server-held game, fog on the wire, nation from the seat, an order whitelist, the server clock, and old-client refusal → yes
2. No real sale before receipts, ledger, refunds and the $100 limit → yes
3. Rate limits in the first release; multi-account flags before gold goes live → yes
4. A report button and a named reviewer before the first public game → yes
5. A player who rage-quits gets no victory gold and no XP → yes
6. XP cap only if farming shows up; log it from day one → yes
7. Offline XP doesn't count online → yes
8. $100 limit → yes
9. Keep ended-game saves for 30 days → yes
10. A publish check that the public build has no developer switches → yes

HOW THIS WAS DONE
- Lead session: Opus 5.5, high effort.
- Stealth, elite and daily: helpers on Opus, high effort.
- Anti-cheat recap (a summary of existing docs): a Sonnet helper, checked by me. I fixed one mistake: it said the lobby branch was gone, but it's merged.

WHAT YOU CAN SEND ME
- If you have them, attach screenshots in Claude Code: CoN's daily reward, a scrolled CoN shop (store decision 2), and the CoN speed-up price (store decision 7).
- Once you answer the store list, I start building the store on store-1210 (store decision 23). I'll show it in the game, on desktop and phone, before anything merges.
