# Shop art, 12 December: the pictures to make with Gemini

For the owner's shop redesign (store session). Owner, 12 December: "write the exact prompts and sizes for every picture you need ... and hand them to the main session to make with its key". The Gemini cost is approved; he topped up $20 (about $25.96), and the $5 floor stays.

## How to make them (one command)

On this branch (`shop-art-1212`), where the prompts and references are already in `tools/gen-art.py` (the SH2 block before `def prep_lobby`):

```bash
python3 -I tools/gen-art.py --batch --review sh2-wc-a sh2-wc-b sh2-wc-c sh2-lock sh2-gold-1 sh2-gold-2 sh2-gold-3 sh2-gold-4 sh2-gold-5 sh2-gold-6
```

- Every picture is made at **1K, square (1:1)**, on flat light grey #D9D9D9. gen-art.py saves `assets/art-src/<name>.grey.png`, the transparent cut-out `assets/art-src/<name>.png` and `<name>.grey.review.txt`.
- Redo a clearly broken picture once with `--force` and that name only (wrong subject, text in it, cut off, or not straight on for the emblems and padlock). Never loop.
- Estimated cost: about $0.55.

## Sizes kept (sharp shrink)

Run `python3 -I tools/rk-shrink.py assets/art-src/<name>.png <scratch dir> <name>` for each picture. Copy only these into `assets/art-src/sh2/` (nothing into `assets/art/`; the store session wires them in):

| Picture | Sizes kept (px, lossless webp) | Where it goes in the game |
|---|---|---|
| sh2-wc-a, sh2-wc-b, sh2-wc-c (War Cabinet emblem options A, B, C; the owner picks one) | 512, 96, 48, 24 | shop cards, deal card, shop header, main menu tile (512); shop tab and menu icon (96); War Cabinet notes and locks in a game (24, 48 for 2x screens) |
| sh2-lock (padlock) | 96, 48, 24 | locked War Cabinet controls in a game (fire modes, Extras) |
| sh2-gold-1 … sh2-gold-6 (gold packs, growing with the amount) | 512, 96 | gold pack cards and the pay bar (512); Gold tab icon (sh2-gold-3 at 96) |

## References sent with each picture

- Emblems and padlock: `assets/art-src/sh2-ref-rk2-14.webp` and `assets/art-src/sh2-ref-rk2-30.webp`. These are two of the new rank insignia (branch xp-insignia) on the art grey, used for their finish only.
- Gold pack N: first the old pack `assets/art-src/lb-gold-N.grey.png` (its idea and layout), then the same two finish references.

## The exact prompts (as `--print` shows them)

### sh2-wc-a

```
The emblem of the War Cabinet, a premium membership in a strategy game. Option A, the Meridian Shield: an upright heraldic shield (a flat top with two small notched corners, curved sides meeting in a point at the bottom) of deep navy-blue glossy enamel inside a thick polished yellow-gold rim. On the shield, one big polished gold globe drawn as a circle with exactly three curved meridian lines and two straight parallel lines, filling most of the shield. One small cut teal gem set in the rim at the top centre. Nothing else: no laurels, no wreath, no ribbon, no wings.

Camera and finish: the emblem is seen EXACTLY STRAIGHT ON, lying flat and facing the viewer like a badge scanned on a flatbed: perfectly upright and centred, its left and right halves mirror images, no tilt, no rotation, no perspective, no three-quarter view, no visible side or thickness except a thin bevel along the edges. The finish of the attached insignia (copy only their finish and quality, not their shapes): glossy enamel and polished metal, a bright soft shine on the upper left of each part, a deeper tone toward the lower right, a thin bright light rim just inside a crisp, even, dark navy outline around every part. Crisp, hard, clean edges everywhere: no blur, no soft focus, no glow, no bloom, no sparkle stars, no light streaks outside the emblem. Bold, chunky shapes with clear gaps between them, so it reads at 20 pixels. The emblem fills about 85 percent of the frame, centred, with a small even margin, nothing cut off. Background: a plain, flat, uniform light grey (#D9D9D9) everywhere, with no cast shadow, no shadow plate, no ground, no gradient. No text, no letters, no numbers, no flags, no national emblems, no logos, no watermark. Square 1:1 image.
```

### sh2-wc-b

```
The emblem of the War Cabinet, a premium membership in a strategy game. Option B, the Star Seal: a round medal. A thick polished platinum ring with a finely notched coin edge surrounds a deep navy-blue glossy enamel disc. On the disc, a polished gold globe drawn as a circle with exactly three curved meridian lines and two straight parallel lines, and in front of the globe's centre one big faceted platinum five-pointed star whose points reach the globe's edge. Nothing else: no laurels, no wreath, no ribbon.

Camera and finish: the emblem is seen EXACTLY STRAIGHT ON, lying flat and facing the viewer like a badge scanned on a flatbed: perfectly upright and centred, its left and right halves mirror images, no tilt, no rotation, no perspective, no three-quarter view, no visible side or thickness except a thin bevel along the edges. The finish of the attached insignia (copy only their finish and quality, not their shapes): glossy enamel and polished metal, a bright soft shine on the upper left of each part, a deeper tone toward the lower right, a thin bright light rim just inside a crisp, even, dark navy outline around every part. Crisp, hard, clean edges everywhere: no blur, no soft focus, no glow, no bloom, no sparkle stars, no light streaks outside the emblem. Bold, chunky shapes with clear gaps between them, so it reads at 20 pixels. The emblem fills about 85 percent of the frame, centred, with a small even margin, nothing cut off. Background: a plain, flat, uniform light grey (#D9D9D9) everywhere, with no cast shadow, no shadow plate, no ground, no gradient. No text, no letters, no numbers, no flags, no national emblems, no logos, no watermark. Square 1:1 image.
```

### sh2-wc-c

```
The emblem of the War Cabinet, a premium membership in a strategy game. Option C, the Cabinet Key: an upright square badge turned 45 degrees (a diamond, a rhombus standing on one point) with softly rounded corners: a thick polished gold frame around a deep navy-blue glossy enamel field. In the middle, a polished gold globe drawn as a circle with exactly three curved meridian lines and two straight parallel lines. Behind the globe, one big polished platinum key lies diagonally across the whole badge, its round open bow sticking out past the upper right edge of the frame and its toothed bit sticking out past the lower left edge. Nothing else.

Camera and finish: the emblem is seen EXACTLY STRAIGHT ON, lying flat and facing the viewer like a badge scanned on a flatbed: perfectly upright and centred, its left and right halves mirror images, no tilt, no rotation, no perspective, no three-quarter view, no visible side or thickness except a thin bevel along the edges. The finish of the attached insignia (copy only their finish and quality, not their shapes): glossy enamel and polished metal, a bright soft shine on the upper left of each part, a deeper tone toward the lower right, a thin bright light rim just inside a crisp, even, dark navy outline around every part. Crisp, hard, clean edges everywhere: no blur, no soft focus, no glow, no bloom, no sparkle stars, no light streaks outside the emblem. Bold, chunky shapes with clear gaps between them, so it reads at 20 pixels. The emblem fills about 85 percent of the frame, centred, with a small even margin, nothing cut off. Background: a plain, flat, uniform light grey (#D9D9D9) everywhere, with no cast shadow, no shadow plate, no ground, no gradient. No text, no letters, no numbers, no flags, no national emblems, no logos, no watermark. Square 1:1 image.
```

### sh2-lock

```
A small closed padlock icon for a locked premium feature in a strategy game: a thick rounded polished yellow-gold shackle above a chunky rounded-rectangle body of deep navy-blue glossy enamel with a polished gold rim, and one small simple gold keyhole in the middle of the body.

Camera and finish: the padlock is seen EXACTLY STRAIGHT ON, lying flat and facing the viewer like a badge scanned on a flatbed: perfectly upright and centred, its left and right halves mirror images, no tilt, no rotation, no perspective, no three-quarter view, no visible side or thickness except a thin bevel along the edges. The finish of the attached insignia (copy only their finish and quality, not their shapes): glossy enamel and polished metal, a bright soft shine on the upper left of each part, a deeper tone toward the lower right, a thin bright light rim just inside a crisp, even, dark navy outline around every part. Crisp, hard, clean edges everywhere: no blur, no soft focus, no glow, no bloom, no sparkle stars, no light streaks outside the padlock. Bold, chunky shapes with clear gaps between them, so it reads at 20 pixels. The emblem fills about 85 percent of the frame, centred, with a small even margin, nothing cut off. Background: a plain, flat, uniform light grey (#D9D9D9) everywhere, with no cast shadow, no shadow plate, no ground, no gradient. No text, no letters, no numbers, no flags, no national emblems, no logos, no watermark. Square 1:1 image.
```

### sh2-gold-1

```
Shop gold pack 1 of 6 (the pictures grow with the amount): one single gold bar lying at a slight angle.

Style: a premium, polished 3D game-shop render, sharper and more detailed than the first attached picture (an older version of this same pack: keep its idea, its number of bars and its layout, but make it richer and crisper). Finish like the other attached pictures (copy only their finish and quality): glossy polished metal with a bright soft shine on the upper left, a deeper warm tone toward the lower right, a thin bright light rim just inside a crisp, even, dark navy outline around every bar and object. The bars are polished yellow gold with smooth bevelled edges and a small blank recessed panel on top (no mark, no text, no numbers, no symbol). Three-quarter view from slightly above, soft studio light from the upper left. Crisp, hard, clean edges: no blur, no glow, no bloom, no sparkle stars or star-shaped glints, no light streaks. One group, centred, filling about 85 percent of the frame with a small even margin, nothing cut off. Background: a plain, flat, uniform light grey (#D9D9D9) with no cast shadow, no shadow plate, no ground. No text, no letters, no numbers, no flags, no emblems, no logos, no watermark. Square 1:1 image.
```

### sh2-gold-2

```
Shop gold pack 2 of 6: two gold bars, one leaning on the other.

Style: a premium, polished 3D game-shop render, sharper and more detailed than the first attached picture (an older version of this same pack: keep its idea, its number of bars and its layout, but make it richer and crisper). Finish like the other attached pictures (copy only their finish and quality): glossy polished metal with a bright soft shine on the upper left, a deeper warm tone toward the lower right, a thin bright light rim just inside a crisp, even, dark navy outline around every bar and object. The bars are polished yellow gold with smooth bevelled edges and a small blank recessed panel on top (no mark, no text, no numbers, no symbol). Three-quarter view from slightly above, soft studio light from the upper left. Crisp, hard, clean edges: no blur, no glow, no bloom, no sparkle stars or star-shaped glints, no light streaks. One group, centred, filling about 85 percent of the frame with a small even margin, nothing cut off. Background: a plain, flat, uniform light grey (#D9D9D9) with no cast shadow, no shadow plate, no ground. No text, no letters, no numbers, no flags, no emblems, no logos, no watermark. Square 1:1 image.
```

### sh2-gold-3

```
Shop gold pack 3 of 6: a small stack of gold bars: four bars in a 2x2 layer with two more on top, all parallel.

Style: a premium, polished 3D game-shop render, sharper and more detailed than the first attached picture (an older version of this same pack: keep its idea, its number of bars and its layout, but make it richer and crisper). Finish like the other attached pictures (copy only their finish and quality): glossy polished metal with a bright soft shine on the upper left, a deeper warm tone toward the lower right, a thin bright light rim just inside a crisp, even, dark navy outline around every bar and object. The bars are polished yellow gold with smooth bevelled edges and a small blank recessed panel on top (no mark, no text, no numbers, no symbol). Three-quarter view from slightly above, soft studio light from the upper left. Crisp, hard, clean edges: no blur, no glow, no bloom, no sparkle stars or star-shaped glints, no light streaks. One group, centred, filling about 85 percent of the frame with a small even margin, nothing cut off. Background: a plain, flat, uniform light grey (#D9D9D9) with no cast shadow, no shadow plate, no ground. No text, no letters, no numbers, no flags, no emblems, no logos, no watermark. Square 1:1 image.
```

### sh2-gold-4

```
Shop gold pack 4 of 6: a big stack of gold bars: a stepped pyramid of about ten parallel bars in three layers.

Style: a premium, polished 3D game-shop render, sharper and more detailed than the first attached picture (an older version of this same pack: keep its idea, its number of bars and its layout, but make it richer and crisper). Finish like the other attached pictures (copy only their finish and quality): glossy polished metal with a bright soft shine on the upper left, a deeper warm tone toward the lower right, a thin bright light rim just inside a crisp, even, dark navy outline around every bar and object. The bars are polished yellow gold with smooth bevelled edges and a small blank recessed panel on top (no mark, no text, no numbers, no symbol). Three-quarter view from slightly above, soft studio light from the upper left. Crisp, hard, clean edges: no blur, no glow, no bloom, no sparkle stars or star-shaped glints, no light streaks. One group, centred, filling about 85 percent of the frame with a small even margin, nothing cut off. Background: a plain, flat, uniform light grey (#D9D9D9) with no cast shadow, no shadow plate, no ground. No text, no letters, no numbers, no flags, no emblems, no logos, no watermark. Square 1:1 image.
```

### sh2-gold-5

```
Shop gold pack 5 of 6: an open dark olive-green steel ammunition crate with chunky handles and riveted corners, its lid raised, packed full of neatly stacked gold bars.

Style: a premium, polished 3D game-shop render, sharper and more detailed than the first attached picture (an older version of this same pack: keep its idea, its number of bars and its layout, but make it richer and crisper). Finish like the other attached pictures (copy only their finish and quality): glossy polished metal with a bright soft shine on the upper left, a deeper warm tone toward the lower right, a thin bright light rim just inside a crisp, even, dark navy outline around every bar and object. The bars are polished yellow gold with smooth bevelled edges and a small blank recessed panel on top (no mark, no text, no numbers, no symbol). Three-quarter view from slightly above, soft studio light from the upper left. Crisp, hard, clean edges: no blur, no glow, no bloom, no sparkle stars or star-shaped glints, no light streaks. One group, centred, filling about 85 percent of the frame with a small even margin, nothing cut off. Background: a plain, flat, uniform light grey (#D9D9D9) with no cast shadow, no shadow plate, no ground. No text, no letters, no numbers, no flags, no emblems, no logos, no watermark. Square 1:1 image.
```

### sh2-gold-6

```
Shop gold pack 6 of 6, the biggest: two open dark olive-green steel ammunition crates side by side, overflowing with stacked gold bars, a few loose gold bars lying in front of them.

Style: a premium, polished 3D game-shop render, sharper and more detailed than the first attached picture (an older version of this same pack: keep its idea, its number of bars and its layout, but make it richer and crisper). Finish like the other attached pictures (copy only their finish and quality): glossy polished metal with a bright soft shine on the upper left, a deeper warm tone toward the lower right, a thin bright light rim just inside a crisp, even, dark navy outline around every bar and object. The bars are polished yellow gold with smooth bevelled edges and a small blank recessed panel on top (no mark, no text, no numbers, no symbol). Three-quarter view from slightly above, soft studio light from the upper left. Crisp, hard, clean edges: no blur, no glow, no bloom, no sparkle stars or star-shaped glints, no light streaks. One group, centred, filling about 85 percent of the frame with a small even margin, nothing cut off. Background: a plain, flat, uniform light grey (#D9D9D9) with no cast shadow, no shadow plate, no ground. No text, no letters, no numbers, no flags, no emblems, no logos, no watermark. Square 1:1 image.
```
