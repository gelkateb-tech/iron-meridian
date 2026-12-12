# C14: Style 2 icons in the game (branch c14-g2)

Your words: "c14 go with style 2 (glossy)".

## What changed

- The seven Style 2 (glossy) icons are now the game's money, oil, materials, iron, electronics, rare materials and manpower icons.
- They show everywhere the old ones did: the top bar, the city panel, the Cities list, the Build and Mobilize menus, every price, the Market, deals, trade routes, tooltips and help.
- There is no test switch. This is simply the look now.
- Sizes and layout are the same as before. Money, iron and electronics are still drawn wider than the others.
- On phones and other sharp screens the game loads the sharp (double-size) pictures. I checked this in every picture.
- The gold stack you picked (2x2 bars) is in the game files, ready for when gold is in the rules. Nothing shows it yet.
- The old C14 test switch (`?opt14=`, the icons drawn in code and the "option p" stand-in) is removed. Nothing used it after your pick.
- No new pictures were made. Nothing was spent.
- No game rules changed.

## Checks

- Golden check: GOLDEN same. Game rules unchanged.
- Lint: OK.
- Full checks (tools/checks.sh), run once: 16 of 20 passed. Lint, page build, golden, headless, the browser tests (units in cities, pinpoint, pinpoint guard, controls, rebels, D10, dealings), balance, nations balance, economy, stack duel and the build (public build verified) all passed.
- Four failed the first time. I ran each again once:
  - natold (old save loads): passed on the rerun.
  - anchor: still fails, but only the known (G) item. The first run also had a one-off "model jump" item; it was gone on the rerun.
  - patrol-loop: still fails. Its failures were different each time (plane timing and taps). It is on the list of tests that fail when the machine is busy. Other jobs were using the same machine at the time (about four times more work than it has processors).
  - waypoints: still fails (one phone tap of three is lost). It fails the same way on art-picks-1202 itself, without this change. So it is not caused by the icons.
- This change only swaps pictures and removes a test switch. None of the failing tests looks at resource icons.
- My own picture check: every icon loads, only the sharp @2x files load on 2x screens, nothing sticks out of the screen on the phone, no page errors.

## Anything different, and why

- Electronics is a little narrower than before (148 instead of 163 on a 128-high picture). That is the shape of the new picture. It is still a wide icon.
- Manpower is now a soldier's head and shoulders, not just a helmet. That is how Style 2 drew it.
- The missiles crate (the first button in the top bar) keeps its old picture. It is not a resource, and you did not ask for it.
- I took only the Style 2 pictures, their source pictures and their check notes from art-gemini-1203, and only the gold stack from art-gold-g2. Styles 1 and 3, the other gold candidates and the Local Industry pictures are not on this branch. Local Industry still waits for you.
- The art tool changes that made these icons (the style settings in gen-art.py and the cut-out settings in prep-res.py) stay on art-gemini-1203. I did not take them because this job was "pictures only". The pictures do not need them to work.
- Today's old icon files stay on file, unused.
- This branch sits on art-picks-1202 (and its quick-fixes-1130 under it). So it must be merged after art-picks-1202, with your OK.

## Open questions (with my suggested answers)

1. Delete the old icon files (14 files, about 60 KB) now that nothing uses them? Suggested: yes, in a later tidy-up, after this is merged and you are happy with the new look.
2. Bring the art tool settings for Style 2 over from art-gemini-1203, so the icons can be remade later? Suggested: yes, in a small follow-up, together with the Local Industry decision.
3. Should the missiles crate get a Style 2 picture too, so the top bar matches? Suggested: not now. It reads fine next to the new icons. Ask again if it bothers you.
4. Materials (green crate) and electronics (green chip) are both green. At the smallest size (price lines) they are told apart by shape. That was also true of the old icons. Suggested: keep as drawn.
5. art-gemini-1203 should not be merged as a whole for these icons: its page code has its own test switch for the three styles, which this branch replaces. Suggested: merge this branch for the icons; take only Local Industry from art-gemini-1203 once you decide on it.

## Pictures

In this folder; NOTES.md has one line per picture. Before = art-picks-1202, after = c14-g2.
icons-sheet.jpg shows every Style 2 icon at every size the game uses, with the old icon under each one, and the gold stack next to iron.
