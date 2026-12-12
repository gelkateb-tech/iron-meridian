# The shop's new look (12 December)

The owner's brief of 12 December (verbatim in shots `messages/2026-12-12/07-55-owner-shop-look.md`): the shop must look modern, premium and polished, like a top mobile strategy game. Change only the look; what's sold and the prices stay. He OKs it before it merges; then the main session merges it.

## 1. What changed (look only)
- A taller banner with a gold "SHOP" title and a gold rule under it.
- Big tabs with icons (`.lb-stabs`). The active tab is lighter, with a gold top line.
- A red "Offers" bar with a star and an arrow, in place of the flat yellow bar.
- A framed header for "What gold buys in a game" and for the War Cabinet (bigger badge, gold name, status pill).
- Big framed cards: a steel bevel, a warm glow behind gold packs, a teal glow on the chosen card, the amount in gold lettering.
  - On desktop, all six gold packs sit in one row.
- Steel price tags. A "Best offer" ribbon with a star and folded tails. The +% and "Save" ribbons are pennants on the picture's corner.
- A big gold Pay bar with the chosen item's picture.
  - When payments are off it is greyed only a little, and the line under it still says why.
- The War Cabinet perks are cards with gold ticks.
- The deal card has a gold frame, gold title and big gold button.
- In a game:
  - War Cabinet notes show the badge (sharp 24 px and 48 px cuts);
  - the code-drawn padlock is redrawn in gold and navy;
  - locked buttons are framed in gold, not dashed.

No text, item, price or rule changed. The gold numbers are the 01:57 gold scale already on master.

## 2. Pictures
The owner's rule of 12 December 07:04: no new Gemini art. This branch:
- adds no Gemini art;
- puts none of the unused Gemini pictures into the game. The gold packs and the gold deal keep their code drawings, as on master.

The War Cabinet badge is today's picture, cut sharper from its own 1K source (`lb-sub-badge.webp` 512 px; `wc-emblem-24/48.webp` for the notes in a game). Every new picture the shop needs is a row in docs/MAC-BLENDER-QUEUE.md (10a-10d).

## 3. Checks (on master e0c98ae5 + this branch)
- `node tools/split-golden.js 10 12345`: GOLDEN same.
- `.test/lobby-screens.js`: ALL PASS.
- `node tools/build.js --cloudflare`: public build OK.
- `.test/public-smoke.js`: OK.

## 4. Picture specs for the Mac Blender session
### 4.1 War Cabinet emblem, 3 options (queue 10a)
All three keep the game's meridian globe, so the emblem is ours. Each is straight on, chunky, with clear gaps, readable at 20 px.
- **A, Meridian Shield:** a navy enamel heraldic shield in a thick gold rim, one big gold globe with three curved meridians and two parallels, and a small teal gem at the top. No laurels.
- **B, Star Seal:** a round medal with a notched platinum ring and a navy enamel disc, a gold globe, and a big faceted platinum star in front of it.
- **C, Cabinet Key:** a diamond-shaped (45°) navy badge in a gold frame, a gold globe, and a platinum key lying diagonally behind it, its bow and bit showing past the frame.

### 4.2 Padlock (10b), gold packs (10c), deal backgrounds (10d)
As in the queue rows. The packs must clearly grow from 1 to 6. No letters or numbers on them.
