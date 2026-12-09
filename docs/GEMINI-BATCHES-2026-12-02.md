# Gemini batches for the owner's notes of 2 December 2026

**Nothing has been spent yet.** No picture is made until you say "go" with the batch names. You asked: "Gemini: tell me the cost of each batch before making it."

**Your answer of 3 December (message 04-35):** go for **a**, **b** and **c**, each inside the cap you approved: **$1.80** for a, **$0.25** for b, **$0.90** for c. They run as their own job. The caps are hard limits, so the table below keeps each batch inside them (fewer redos for a and b, below). **Still waiting for you:** b2 (after your C14 pick), d (after your OK on mercenaries) and e (optional).

**Balance:** about **$14.98**. This is our own estimate, not a figure from you: your **$15.23** of 29 November, minus about **$0.25** that the polish job spent on its three pictures (its message of 2 December). The Gemini log on master does not include those $0.25 yet (they are logged on the polish branch), so `tools/gen-art.py` `cost_line()` on master still says: "3017 calls, about $64.97 in the log ... New spending since the owner's $15.23 (2026-11-29): 0 calls, about $0.00; estimated balance left about $15.23 (stop below $1.00)".

**Before the first batch:** the batch job first sets the tool's balance guard to today's numbers: `BASELINE_BALANCE` 14.98 (with the log totals at that moment) and `BALANCE_FLOOR` **5.00** (your floor). Today it still has 15.23 and 1.00 from the earlier polish job, so the tool itself would not stop at $5. After the change it refuses any run that could take the estimated balance below $5.

**How the prices are counted** (the tool's own cautious estimate, the same for every batch): **$0.045 a picture** in a batch, **$0.09** a single picture (style tests, first levels, and anything that needs its own reference), **$0.01** for each check (the flag-only Gemini check; it never redoes a picture by itself). "About" = every picture and its check, no redo. "At most" = that plus **every allowed redo made as a single picture with its check ($0.10 each)**. The real bill is in Google AI Studio.

**Limits:** stop and ask past **$12** spent in one job (ART-5); keep at least **$5** in the balance (your floor). Every batch below stays inside both, even at its maximum and all together.

## The batches, in the order they would run

| # | Batch | Asked by you? | Pictures | Redos allowed | About | At most | Running total (about / at most) | Balance left (about / at most) |
|---|---|---|---|---|---|---|---|---|
| a | **C14 resource and manpower icons**: 3 painted styles of the full set of 7 (money, oil, materials, iron, electronics, rare materials, manpower), for you to pick one | Yes (C14). **Go given 3 December, cap $1.80** | 21: 3 style tests made singly (one icon in each style), then the other 18 in one batch with the tests as their reference | up to 5 (your cap) | $1.29 | $1.80 (cap) | $1.29 / $1.80 | $13.69 / $13.18 |
| b | **Gold icon now**, in the style of the iron icon (`res-iron`) | Yes (C4). **Go given 3 December, cap $0.25** | 2 candidates, made singly, with `res-iron` as the reference | none inside the cap: if both candidates are flagged, it stops and asks you | $0.20 | $0.25 (cap) | $1.49 / $2.05 | $13.49 / $12.93 |
| c | **Local Industry**, 3 levels | Yes (C2). **Go given 3 December, cap $0.90** | 5: a style test of 2 singles, level I singly, then levels II and III in one batch as edits of level I. **One picture per level** gives both the build-menu card `b-local-industry-1..3` (a resized copy) and the map picture `bn-local-1..3` (cut out with `tools/cutout-angled.py`), both at no cost, as for the Field Hospital | up to 3 | $0.41 | $0.71 | $1.90 / $2.76 | $13.08 / $12.22 |
| b2 | **Gold icon re-matched** to your C14 pick | Yes (C8) | 2 candidates, singly, with your picked style's icons as the reference | 1 | $0.20 | $0.30 | $2.10 / $3.06 | $12.88 / $11.92 |
| d | **Mercenary Outpost and mercenary units** (`docs/MERCENARIES.md`) | Yes (D2), **only after you OK the proposal**. **Run 3 December on `merc-build`: about $1.21, 4 redos (docs/MERCENARIES.md, Built F)** | 17: outpost style test of 2 singles; outpost level I singly; levels II and III in one batch (one picture per level, card and map picture made from it); 4 unit side views in one batch; then their 8 card scenes and top-downs in a second batch | up to 5 | $1.07 | $1.75 | $3.17 / $4.81 | $11.81 / $10.17 |
| e | Research cut-outs for the missile nodes and Motorized Infantry (C16 B, "keep every picture inside its box") | **No, optional**: from my C16 note of 30 November | 8 in one batch | up to 7 | $0.44 | $1.14 | $3.61 / $5.95 | $11.37 / $9.03 |

**How each sum is made:**

| # | About | At most |
|---|---|---|
| a | 3 singles $0.27 + 18 in a batch $0.81 + 21 checks $0.21 = $1.29 | + 5 redos x $0.10 = $1.79, inside your $1.80 cap (8 redos would have been $2.09) |
| b | 2 singles $0.18 + 2 checks $0.02 = $0.20 | a redo would make $0.30, over your $0.25 cap, so none |
| b2 | 2 singles $0.18 + 2 checks $0.02 = $0.20 | + 1 redo = $0.30 |
| c | 3 singles $0.27 + 2 in a batch $0.09 + 5 checks $0.05 = $0.41 | + 3 redos = $0.71 |
| d | 3 singles $0.27 + 14 in batches (2 + 4 + 8) $0.63 + 17 checks $0.17 = $1.07 | + the 4 side views made singly instead (+$0.18) + 5 redos ($0.50) = $1.75 |
| e | 8 in a batch $0.36 + 8 checks $0.08 = $0.44 | + 7 redos = $1.14 |

**Order and waits:**
1. **a**, **b** and **c**: go given on 3 December; they run as their own job, inside your caps.
2. **b2** waits for your C14 pick (from batch a's sheet).
3. **d** waits for your OK on the mercenary proposal, and on the numbers in it.
4. **e** only if you want it.

**If you run everything:** about **$3.61**, at most **$5.95**, leaving about **$11.37** (at least **$9.03**: above your $5 floor, and under the $12 stop). With e left out: about $3.17, at most $4.81.

## Notes per batch

**a. C14 icons.** Your 30 November pick (C14 B) was drawn in code. Your 2 December note says "make them with Gemini, if you haven't". I haven't, so this batch paints them. The three styles, all original:
- **Style 1, product render:** the look of today's iron and electronics icons (glossy, realistic, three-quarter view).
- **Style 2, soft painted:** gentle gradients and soft edges, closest to your C14 B pick, painted instead of drawn.
- **Style 3, flat bold:** simple shapes, a strong outline, made to read at 16 px on a phone.

Each style is a full set of 7, shown side by side on the real top bar, desktop and phone. You pick one style (or one icon from another style). The manpower icon is new in every style. **Correction to the status message of 3 December:** it said "about $1.40, at most $1.80". Counted the same way as every other batch, it is about $1.29; with all 8 redos as single pictures it could have reached $2.09. Your $1.80 cap holds, so it allows 5 redos, not 8.

**b and b2. Gold icon.** A stack of three thick gold coins with a plain raised globe-and-meridian pattern (not bars: the iron icon is bars, and CoN's gold is bars). `res-gold.webp` and `res-gold@2x.webp`. **Correction to the status message of 3 December:** it said "about $0.15, at most $0.25" for each. Two single pictures and their checks are $0.20; a redo would make $0.30. For b your $0.25 cap holds, so there is no redo: if both candidates are flagged, the job stops and asks you. For b2 I ask for $0.30.

**c. Local Industry.** One look for every resource, the bubble on top shows the good (`docs/RESOURCE-PROVINCES.md`, "Owner's answer, 2 December"). Same style and camera as the other `bn-*` buildings, no ground of its own. **Correction to the status message of 3 December** ("about 11 pictures, $0.55, at most $0.90"): one Gemini picture per level, not two, so 5 pictures, about $0.41, at most $0.71. You see the style test and level I before levels II and III are made only if the style test is flagged; otherwise the batch runs through and you see all three levels together.

**d. Mercenaries.** One look per unit for every nation (contractors, mixed kit), so 3 pictures per unit instead of 45. The outpost follows the province picture rule by default (MERCENARIES question 14). The counter glyph on the map is drawn in code ($0). If you also take the optional Contract Gunship (MERCENARIES question 9), add 3 pictures: about **+$0.17**, at most **+$0.35**.

**e. Research cut-outs.** Only if you want the missile nodes and Motorized Infantry to have their own cut-out pictures inside their boxes in the C16 B research screen. Without it, those nodes keep their current pictures, scaled to fit inside the box.

## After each batch

- The flag-only check runs on every picture. A flagged picture is shown to you, not redone by itself.
- The log line (`cost_line()`) with the new running total and balance is given in the message for each batch.
- Every new picture is shown on desktop and phone, saved to the shots branch.

---

## Review (3 December 2026)

An independent review of this table. What changed after it:

- **Balance line:** $14.98 is our own estimate ($15.23 minus the polish job's $0.25), not your figure; the old line wrongly said there was no new spending since 29 November. The tool's balance guard still has $15.23 and a $1.00 floor, so the batch job resets it to $14.98 and **$5.00** first.
- **One method for every "At most":** every redo is counted as a single picture with its check ($0.10). Batch a would have reached $2.09 and b $0.30; your caps of 3 December ($1.80 and $0.25) hold, so a allows 5 redos and b none. Batch d rises to at most $1.75 (was $1.60).
- **Building pictures:** one Gemini picture per level gives both the build-menu card and the map picture, as for the Field Hospital. Batch c drops from 8 pictures to 5 (about $0.41, at most $0.71); batch d from 20 to 17.
- **Totals:** everything together is about $3.61, at most $5.95, leaving at least $9.03: above your $5 floor and under the $12 stop.
