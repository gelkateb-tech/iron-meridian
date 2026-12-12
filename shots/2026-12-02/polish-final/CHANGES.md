# Iron Meridian: every change in the polish

The comparison is Dev Build v76 (before any polish) against the polish branch as it will merge. The rules of play have not changed. Phones run no slower, and Battery saver is respected. Items marked *(subtle)* are real changes, but you may have to look for them.

## Your three changes for the last step
- **Battle glow on phones at night is clearly weaker.** The glow gives about half the light, the gunfire lights the ground about a third as much, the hit flash is capped at half, and the glow is smaller. By day and on desktop it is the same as before.
- **War declared shows the old warning again**, exactly as it was in Dev Build v77: the same look, text, list and three buttons. The war room picture is gone. The red pulse at the edges of the map, with its two drum hits, stays.
- **The Defeat screen is gone.** When you lose, one line appears in the usual note style ("Germany has fallen. You can keep watching the map.") and stays for 12 seconds. Nothing covers the map, and the camera, zoom and clock keep working. A saved game that was already lost loads the same way. Victory keeps its screen, and FORCE LOST and BATTLE WON still show on the map. No other screen looked like the "lost" screen you meant, so nothing else was removed.

## Look of the screens
- One dark console style on every screen. The screens that still looked different now match: the Cities screen has lost its white banner header, and Settings and the other small screens have the same dark header, small cyan label and thin cyan line. (Market and Diplomacy were already in this style.)
- Start screen: a header strip like the one in the game ("NEW CAMPAIGN", "AI REGULAR · NO TIME LIMIT"), a cyan line along the top edge, and one wide green "Lead Germany" button.
- The briefing before a game has the same dark header.
- Screens open with a slightly longer rise and fade, and close faster. *(subtle: the whole movement takes about a quarter of a second)*

## Feedback
- Buttons press in when held, with a shadow under the top edge, and the edge lights up briefly when you let go. *(subtle)*
- Giving an order: the mark where you send a force starts larger, its chevrons stay for about 1.5 seconds, and a bright dash runs along the first stretch of the route.
- Taking a province: it fills pale green, a green ring spreads out, and its name stays on screen for 2.5 seconds.
- Losing a province: a bright outline flashes, the province pulses red twice, and a red line stays for 2.5 seconds.
- Starting a building: amber "work started" rings appear on the city once the Build panel has closed, and each busy city shows a thin amber arc that fills as the work goes.
- Research and Cities light up teal in the bottom bar while a research slot is free or a city has nothing to do.

## Light
- Late day turns the land a warm gold instead of a brown wash.
- At sunset there is a short rose and violet moment, then the dark sweeps across the map. From far away, the line between day and night has a warm band and a violet edge. The light stays steady as you zoom.
- Golden hour up close: a warmer, softer green-gold over fields and forest. *(subtle)*
- Deep night looks almost the same as before. It was kept that way on purpose, because it is cheap on phones and matches the night sea you approved (MAP-11). *(barely visible, so it is not shown in the film)*
- Fix: at dawn, dusk and night the sea stays blue and only gets darker (in round 2 it had turned purple). The sea itself is untouched (look B).

## Battles
- Every battle glows like an ember, with gunfire flashes, a slow ring and smoke, so you can spot the fighting at play zoom. Phones use a calmer version with no smoke.
- At night the flashes light the ground around them (weaker on phones, see above).
- First contact: a white flash and a ring with four ticks snap outward as your force meets the enemy.
- Battle won: green-white rings close in, a green glow holds and the words BATTLE WON appear. Force lost: a red ring collapses and the words FORCE LOST appear. (There are sounds for these too; the film has no sound.)
- A battle that starts off screen shows one clean double arrow at the edge of the map, pointing at it. It is about 28 px, pulses twice, and stays clear of the buttons and notes.

## Big moments
- War declared: the edges of the map pulse red, with two drum hits. The warning itself is the old one.
- Victory: a war room picture at dawn, your flag, VICTORY in white fading to gold, and the numbers shown as eight tiles. The "Victor" achievement now shows as earned, first in the list, with a gold shine.
- On a narrow phone, the line above VICTORY fits on one row and the number tiles sit three to a row, so all eight fit above the buttons.

## Panels
- Command tab: a big flag and name, First steps as a checklist card, Research and Intelligence as cards, and forces as rows with coloured chips (red with a red edge while fighting).
- More menu: a "MENU" header strip with the cyan line, icons on small plates, and the map behind it darker while it is open.
- Settings: the same dark header with a cyan line.
- Paused: on desktop, a small tab under the speed buttons replaces the grey note at the bottom, and its "press 1x to resume" words fold away after 3 seconds. On phones it sits bottom-left, just above the bar. It hides while a first-time tip is open.

## Taken out
- **Round 1's sea** (its waves and colours) was taken out, as you decided. The sea is still look B. Moving waves are a separate job.
- **The war room picture and the defeat picture** (from round 2) were removed with your three changes. Their files are deleted, but their lines stay in the art cost log, because the cost total is added up from that log.

## Dropped after the visibility check (you could not have seen them)
- The ring when you tap the map. The tick sound stays.
- The amber line along the top of the Build panel.
- The darker map corners from dusk on.
- Two planned items needed no code change, so they are not listed as changes.

## Gemini pictures
- Spent on the whole job: about **$0.25**, for three pictures (war room, victory, defeat) and their checks. Only the Victory picture is still used.
- Balance afterwards: about **$14.98** (from $15.23). Nothing else was spent.

## Open questions for you
- **(a) The sea at dusk, up close on desktop.** It is now plain dark blue. In Dev Build v76 it picked up the land's faint orange tint. *Default: keep it plain blue.*
- **(b) After you lose.** The clock keeps running. If another nation won while your country still stands, you can still give orders. *Default: keep it this way.*
