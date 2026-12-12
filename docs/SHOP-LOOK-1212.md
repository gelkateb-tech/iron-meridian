# The shop's new look (12 December)

The owner's brief of 12 December (verbatim in shots `messages/2026-12-12/07-55-owner-shop-look.md`): the shop must look modern, premium and polished, like a top mobile strategy game. Change only the look; what's sold and the prices stay. He OKs it before it merges; then the main session merges it.

**Owner's OK, 12 December** (verbatim in shots `messages/2026-12-12/12-20-owner-shop-look-ok-desktop-3-per-row.md`): phone approved as shown; desktop changed to bigger boxes, 3 per row; today's pictures stay for now (not the sh2 ones); a neutral War Cabinet placeholder until the Blender emblem; then merge.

## 1. What changed (look only)
- A taller banner with a gold "SHOP" title and a gold rule under it.
- Big tabs with icons (`.lb-stabs`). The active tab is lighter, with a gold top line.
- A red "Offers" bar with a star and an arrow, in place of the flat yellow bar.
- A framed header for "What gold buys in a game" and for the War Cabinet (bigger badge, gold name, status pill).
- Big framed cards: a steel bevel, a warm glow behind gold packs, a teal glow on the chosen card, the amount in gold lettering.
  - On desktop, bigger boxes, 3 per row: the six gold packs in 2 rows of 3, the four War Cabinet lengths the same size (3, then the fourth centred).
- Steel price tags. A "Best offer" ribbon with a star and folded tails. The +% and "Save" ribbons are pennants on the picture's corner.
- A big gold Pay bar with the chosen item's picture.
  - When payments are off it is greyed only a little, and the line under it still says why.
- The War Cabinet perks are cards with gold ticks.
- The deal card has a gold frame, gold title and big gold button.
- The War Cabinet emblem is a neutral code-drawn placeholder everywhere (`wcPhSVG`: a straight-on navy shield in a gold rim with a gold star; no globe, no laurels), because today's picture is too close to CoN's. The Blender emblem (queue 10a) replaces it.
- In a game:
  - War Cabinet notes show the placeholder emblem;
  - the code-drawn padlock is redrawn in gold and navy;
  - locked buttons are framed in gold, not dashed.

No text, item, price or rule changed. The gold numbers are the 01:57 gold scale already on master.

## 2. Pictures
The owner's rule of 12 December 07:04: no new Gemini art. This branch:
- adds no Gemini art;
- puts none of the unused Gemini pictures into the game. The gold packs and the gold deal keep their code drawings, as on master.

Today's War Cabinet picture (`lb-sub-badge.webp`, `lb-ic-sub*.webp`) is no longer shown (owner: too close to CoN's) but stays in the repo, unchanged. Every new picture the shop needs is a row in docs/MAC-BLENDER-QUEUE.md (10a-10d).

## 3. Checks (on master 1ff32176 + this branch, after the owner's OK changes)
- `node tools/split-golden.js 10 12345`: GOLDEN same.
- `.test/lobby-screens.js`: ALL PASS (219).
- `node tools/build.js --cloudflare`: public build OK.
- `.test/public-smoke.js`: OK.

## 4. Picture specs for the Mac Blender session
### 4.1 War Cabinet emblem, 3 options (queue 10a)
The owner's direction (12 December): keep the feel of today's, a rich shield with gold laurels, but straight on, with our own symbol in the centre instead of the globe, so it's clearly not CoN's Security Council emblem. Each is chunky, with clear gaps, readable at 20 px. No globe, no letters or numbers.
- **A, Star:** a big faceted platinum five-point star on the navy enamel shield.
- **B, Crossed swords:** two crossed steel sabres, gold hilts, behind a small gold boss.
- **C, Iron Meridian mark:** the game's own mark (from the logo work on the Mac, once picked), in gold relief.

### 4.2 Padlock (10b), gold packs (10c), deal backgrounds (10d)
As in the queue rows. The packs overflow like the owner asked: real gold bars and coins piled with Blender physics, spilling over the edges, each clearly bigger than the one before, pack 6 a mountain spilling out of open crates onto the floor. No letters or numbers on them.
