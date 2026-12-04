# All buildings step 2: notes

Job cap: at most $1.95 (estimate for the whole job: 36 pictures, about $1.62).
Log before the first batch: 3,067 calls, about $66.09 (3,024 lines in assets/art-src/gen-art-log.jsonl).

Why four batches, not one: each city level is an edit of the level below it, so level 3 can only be sent after level 2 is back. One batch a level. The countryside levels are all edits of their level 1, so they all go with the first batch.

## Batch 1 (written before sending)
- Count: 15 pictures. City level 2 of Arms Industry, Recruiting Office, Bunker, Missile Silo, Hospital, Naval Yard, Naval Yard turned (7). Countryside: Province Bunker 2-5 (4), Field Hospital 2-3 (2), Local Industry 2-3 (2).
- Each with the Gemini check (flag only). One try each.
- Estimate: about $0.045 a picture with its check, so about $0.68. Job total after it: about $0.68 of the $1.95 cap.
- After batch 1: 15 pictures and 15 checks came back, nothing redone. Actual $0.53 (30 log rows). Vehicles kept the asked scale (measured: 0.89-0.98 of level 1 inside the picture, as asked).

## Batch 2 (written before sending)
- Count: 7 pictures, city level 3 (Arms Industry, Recruiting Office, Bunker, Missile Silo, Hospital, Naval Yard, Naval Yard turned), each an edit of its level 2, with the check.
- Estimate: about $0.045 each, about $0.32. Job total after it: about $0.85 of the $1.95 cap.
- After batch 2: 7 pictures and 7 checks, nothing redone. Actual $0.32 (14 rows). Job so far $0.86.

## Batch 3 (written before sending)
- Count: 7 pictures, city level 4 (the same 7 buildings), each an edit of its level 3, with the check.
- Estimate: about $0.045 each, about $0.32. Job total after it: about $1.18 of the $1.95 cap.
- After batch 3: 7 pictures and 7 checks, nothing redone. Actual $0.35 (14 rows). Job so far $1.21.

## Batch 4 (written before sending)
- Count: 7 pictures, city level 5 (the same 7 buildings), each an edit of its level 4, with the check.
- Estimate: about $0.05 each, about $0.35. Job total after it: about $1.56 of the $1.95 cap.
- After batch 4: 7 pictures and 7 checks, nothing redone. Actual $0.26 (14 rows).

## Spend for the whole job
- 36 pictures and 36 checks, 72 log rows: about $1.46 in all ($1.33 pictures, $0.14 checks). About $1.62 / at most $1.95 / actual $1.46.

## After the batches
- No picture was retried or redone. 16 of 36 were flagged by the check; see CHANGES.md.
- Committed and pushed as 48a0b39 on art-buildings-2.
