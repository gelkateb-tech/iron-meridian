# Victory and Defeat screens: no stats

Branch vd-screens, head fa5f24f (from master 4d39b32, Dev Build v79). Not merged.

## What changed
- Both screens now show only the picture, your flag, the title and the four buttons.
- Gone: the 8 number tiles, the score chart, the "Biggest battle" line, the first line with figures, and the date and time above the title.
- The small line above the title stays, without the date: "Iron Meridian: World War III". Your nation's name stays under VICTORY / DEFEAT (it names the flag).
- The picture is taller now (up to 400 px on desktop, was 268), so the screen still looks full.
- The button "Full statistics" is now "World statistics". It opens World statistics, as before.
- World statistics got what only the end screens had: Days of war, Biggest battle (units, place, day) and, once the game is over, the line on how it ended. Its 8 tiles show in two rows of four on desktop.
- The lobby's Archives (on the lobby branch, not merged, not touched here) keep the end-of-game stats.

## Checks
- Golden: GOLDEN same. No rules change. Lint: OK.
- fp-final (updated, 54 checks): passes. It now checks that neither screen has a tile, chart or any digit, that both fit with nothing to scroll at 1440x900, 1280x720, 390x844, 360x740, 844x390 and 740x360, and that World statistics opens from both screens with the numbers.
- fp-battle: passes.
- tools/checks.sh (once, on a machine busy with other jobs, load 15 to 42): 18 of 23 passed. Still failing: anchor (the known (G)). Load failures: uic (passed on rerun), fp-final (one old Paused-tab timing check; passed on rerun), patrol-loop and controls (still failing on reruns, but master's own copies fail the same way in the same hour, and neither touches these screens).

## Pictures (folder show/)
- victory-before-desktop.jpg, victory-after-desktop.jpg, victory-before-phone.jpg, victory-after-phone.jpg
- defeat-before-desktop.jpg, defeat-after-desktop.jpg, defeat-before-phone.jpg, defeat-after-phone.jpg
- victory-world-statistics-desktop.jpg, victory-world-statistics-phone.jpg, defeat-world-statistics-desktop.jpg, defeat-world-statistics-phone.jpg

## Open questions
1. The first line under the picture told you why you lost and gave a tip ("You had $819M unspent..."). It is now on World statistics only. Bring back one short line without figures (for example "Germany has lost its last city.")? Suggested: no, keep the screen as you asked.
2. On a 360 px phone the button "World statistics" wraps to two lines. Shorten it to "Statistics" there? Suggested: keep the full name; it reads fine.
