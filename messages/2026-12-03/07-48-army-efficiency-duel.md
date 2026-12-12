# Army Efficiency: the November army-size tests rerun (3 December 2026)

Owner, 3 December: "Rerun the November army-size tests, including 2 armies of 10 attacking 1 of 20 in a city, and show me the results."

**Method.** tools/stack-duel.js (all 12 cases: one big army against the same units in armies of at most 10, open ground and a city), seeds 4242, 1, 7, 99, 2026 and 31337, on today's master (6d6fbd4) and three test copies of the rules (not committed):
- **Today:** damage 1 − 0.56 × ln(size ÷ 10), at least 25%; speed 1 − 0.15 × ln(size ÷ 10), at least 50%.
- **Addendum (A1):** damage 1 − over, at least 15%; speed 1 − over ÷ 2, at least 50% (over = (size − 10) ÷ 10).
- **Attack only:** damage × 10 ÷ size, no floor; speed as the addendum.
- **New (owner's rule):** damage dealt × 10 ÷ size and damage taken × size ÷ 10 (in hurt(), rules/combat.js, so battles, ranged fire and air strikes alike), no floor; speed as the addendum.

Each cell: how many of the 6 seeds the split side won, what share of its health the split side kept, and how long the battle lasted (average).

| Case | Place | Today | Addendum (A1) | Attack only | **New** |
|---|---|---|---|---|---|
| 128 attacks 13 armies | open | 6/6, 94%, 56 h | 6/6, 96%, 56 h | 6/6, 98%, 56 h | **6/6, 99%, 17 h** |
| 13 armies attack 128, one side | open | 6/6, 91%, 60 h | 6/6, 95%, 60 h | 6/6, 97%, 60 h | **6/6, 99%, 20 h** |
| 13 armies attack 128, three sides | open | 6/6, 93%, 51 h | 6/6, 96%, 51 h | 6/6, 97%, 51 h | **6/6, 99%, 14 h** |
| 20 attacks 2 × 10 | open | 6/6, 66%, 38 h | 6/6, 80%, 38 h | 6/6, 70%, 38 h | **6/6, 77%, 30 h** |
| 2 × 10 attack 20, one side | open | 6/6, 52%, 44 h | 6/6, 74%, 43 h | 6/6, 58%, 44 h | **6/6, 66%, 35 h** |
| 2 × 10 attack 20, two sides | open | 6/6, 61%, 36 h | 6/6, 77%, 34 h | 6/6, 66%, 35 h | **6/6, 74%, 27 h** |
| 128 attacks 13 armies | city | 6/6, 96%, 55 h | 6/6, 98%, 55 h | 6/6, 99%, 55 h | **6/6, 100%, 16 h** |
| 13 armies attack 128, one side | city | **0/6**, 72 h | 6/6, 94%, 72 h | 6/6, 96%, 72 h | **6/6, 98%, 27 h** |
| 13 armies attack 128, three sides | city | 6/6, 91%, 64 h | 6/6, 95%, 64 h | 6/6, 97%, 64 h | **6/6, 99%, 19 h** |
| 20 attacks 2 × 10 | city | 6/6, 77%, 37 h | 6/6, 86%, 37 h | 6/6, 80%, 38 h | **6/6, 84%, 30 h** |
| **2 × 10 attack 20, one side** | **city** | **0/6**, 47 h | 6/6, 67%, 57 h | **0/6**, 51 h | **6/6, 53%, 48 h** |
| 2 × 10 attack 20, two sides | city | **0/6**, 47 h | 6/6, 68%, 46 h | 6/6, 53%, 48 h | **6/6, 63%, 38 h** |
| **Cases won on every seed** | | 9 of 12 | 12 of 12 | 11 of 12 | **12 of 12** |

- With the new rule the split side wins all 12 cases on all 6 seeds, so all 12 can become required again (today three city cases are only "informational").
- Big armies no longer soak up damage: a 128-unit army now loses in 14-20 hours instead of 51-60.
- The addendum's numbers match what was measured in November (67% / 57 h and 68% / 46 h), which checks that the test copies are right.
- Only land was tested here (the November tests are land only). The build adds the planned sea and air cases (a convoy of 8 against two of 4, a fleet of 7 against 5 + 2, an air wing of 7 against 5 + 2).

---
Pictures: none
