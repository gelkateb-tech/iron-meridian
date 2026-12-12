The mercenary job finished its part. The $200M cushion still failed the money mark (Morocco had 2 money-out spells in one game). So, as you chose, the cushion is back at $100M and that mark is now accepted. The master merge stopped on real code conflicts.

Resolving them is merge work, not a design choice: your army-efficiency rule applies to every army, mercenaries included. I'm starting a merge workflow for it, with an independent review of every conflict.

---

**Mercenary numbers** (the same 3 test games; an independent checker reran them and got the same results):

| | $100M (kept) | $200M (tried) |
|---|---|---|
| Money-out spells while holding an outpost | 7, in 5 nations | 3, in 2 nations (Morocco 2 in one game) |
| Hires | 198 | 113 |
| Highest share when hiring (mark 15%) | 10% | 10% |

- The money mark is now marked "ACCEPTED (owner 2026-12-04)" in the test and the docs; no game rule changed. The test game is unchanged (GOLDEN same).
- **The merge:** the branch had never taken in master. Conflicts are in the air defence, speed and computer-army code (army efficiency against the mercenary rules).
- **How I'm resolving them:** mercenary units get the army-efficiency rule exactly like other units, and their own mercenary rules stay as they are. If any conflict turns out to need a real gameplay choice, the job stops and I'll ask you.
- Then the full checks, and then it merges into the Dev Build with today's pictures.
