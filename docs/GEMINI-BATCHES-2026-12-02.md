# Gemini batches for the owner's notes of 2 December 2026

**Nothing has been spent.** No picture is made until you say "go" with the batch names. You asked: "Gemini: tell me the cost of each batch before making it."

**Balance:** about **$14.98** (your figure). The log's own estimate, from `tools/gen-art.py` `cost_line()` on 3 December: 3,017 calls, about $64.97 in all, no new spending since your $15.23 of 29 November.

**Prices from our log** (estimates; the real bill is in Google AI Studio): about **$0.045 a picture** in a batch, **$0.06 to $0.09** for a single picture (style tests, first levels), **$0.003 to $0.01** for each check (the flag-only Gemini check; it never redoes a picture by itself).

**Limits:** stop and ask past **$12** spent in one job (ART-5); keep at least **$5** in the balance (your floor). Every batch below stays inside both, even at its maximum and all together.

## The batches, in the order they would run

| # | Batch | Asked by you? | Pictures | Checks | Redos allowed | About | At most | Running total (about / at most) | Balance left (about / at most) |
|---|---|---|---|---|---|---|---|---|---|
| a | **C14 resource and manpower icons**: 3 painted styles of the full set of 7 (money, oil, materials, iron, electronics, rare materials, manpower), for you to pick one | Yes (C14) | 21: 3 style tests made singly (one icon in each style), then the other 18 in one batch with the test as their reference | 21 | up to 8 | $1.40 | $1.80 | $1.40 / $1.80 | $13.58 / $13.18 |
| b | **Gold icon now**, in the style of the iron icon (`res-iron`) | Yes (C4) | 2 candidates, made singly, with `res-iron` as the reference | 2 | 1 | $0.15 | $0.30 | $1.55 / $2.10 | $13.43 / $12.88 |
| c | **Local Industry**, 3 levels: build-menu card and map picture each (`b-local-industry-1..3`, `bn-local-1..3`), plus a style test | Yes (C2) | 8: a style test of 2 singles, level I card and map picture, then levels II and III (4) in one batch as edits of level I | 8 | up to 3 | $0.55 | $0.90 | $2.10 / $3.00 | $12.88 / $11.98 |
| b2 | **Gold icon re-matched** to your C14 pick | Yes (C8) | 2 candidates, singly, with your picked style's icons as the reference | 2 | 1 | $0.15 | $0.30 | $2.25 / $3.30 | $12.73 / $11.68 |
| d | **Mercenary Outpost and mercenary units** (`docs/MERCENARIES.md`) | Yes (D2), **only after you OK the proposal** | 20: outpost style test of 2 singles; outpost level I card and map picture (2); levels II and III card and map picture (4); 4 units x 3 pictures (side view, card scene, top-down) = 12 | 20 | up to 5 | $1.10 | $1.60 | $3.35 / $4.90 | $11.63 / $10.08 |
| e | Research cut-outs for the missile nodes and Motorized Infantry (C16 B, "keep every picture inside its box") | **No, optional**: from my C16 note of 30 November | 8 to 15 | 8 to 15 | inside the 15 | $0.55 | $0.90 | $3.90 / $5.80 | $11.08 / $9.18 |

**Order and waits:**
1. **a**, **b** and **c** can run now, one after the other, once you say go.
2. **b2** waits for your C14 pick (from batch a's sheet).
3. **d** waits for your OK on the mercenary proposal, and on the numbers in it.
4. **e** only if you want it.

**If you run everything:** about **$3.90**, at most **$5.80**, leaving about **$11.08** (at least **$9.18**). With e left out: about $3.35, at most $4.90.

## Notes per batch

**a. C14 icons.** Your 30 November pick (C14 B) was drawn in code. Your 2 December note says "make them with Gemini, if you haven't". I haven't, so this batch paints them. The three styles, all original:
- **Style 1, product render:** the look of today's iron and electronics icons (glossy, realistic, three-quarter view).
- **Style 2, soft painted:** gentle gradients and soft edges, closest to your C14 B pick, painted instead of drawn.
- **Style 3, flat bold:** simple shapes, a strong outline, made to read at 16 px on a phone.

Each style is a full set of 7, shown side by side on the real top bar, desktop and phone. You pick one style (or one icon from another style). The manpower icon is new in every style. The status message of 2 December estimated "about 29 with tests and redos, $1.40, at most $1.80"; that is the same as here (21 pictures plus up to 8 redos).

**b and b2. Gold icon.** A stack of three thick gold coins with a plain raised globe-and-meridian pattern (not bars: the iron icon is bars, and CoN's gold is bars). `res-gold.webp` and `res-gold@2x.webp`. **Correction to the 2 December status message:** it said "at most $0.25" for each; a single picture can cost up to $0.09, so the honest maximum is **$0.30** each.

**c. Local Industry.** One look for every resource, the bubble on top shows the good (`docs/RESOURCE-PROVINCES.md`, "Owner's answer, 2 December"). Same style and camera as the other `bn-*` buildings, no ground of its own. You see the style test and level I before levels II and III are made only if the style test is flagged; otherwise the batch runs through and you see all three levels together.

**d. Mercenaries.** One look per unit for every nation (contractors, mixed kit), so 3 pictures per unit instead of 45. The counter glyph on the map is drawn in code ($0). If you also take the optional Contract Gunship (MERCENARIES question 9), add 3 pictures: about **+$0.15**, at most **+$0.25**.

**e. Research cut-outs.** Only if you want the missile nodes and Motorized Infantry to have their own cut-out pictures inside their boxes in the C16 B research screen. Without it, those nodes keep their current pictures, scaled to fit inside the box.

## After each batch

- The flag-only check runs on every picture. A flagged picture is shown to you, not redone by itself.
- The log line (`cost_line()`) with the new running total and balance is given in the message for each batch.
- Every new picture is shown on desktop and phone, saved to the shots branch.
