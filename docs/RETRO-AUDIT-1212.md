# Retro and low-budget audit, 12 December 2026 (job retro-audit-1212)

The owner's standing rule (docs/STANDING-RULES.md, 12 December): "nothing in my game may look retro or low budget. Every screen, panel,
icon and effect must look modern, premium and polished, like a top mobile strategy game (Conflict of Nations is the bar)."

The owner's order: "AUDIT the whole game after the merges, desktop and phone, skipping the shop: worst first, with screenshots and a one-line
fix each. Then fix them worst first, showing today vs new before each merge."

This file is the audit only. Nothing was changed in the game.

## How it was done

- Base: master 0c5bc128, the test page from `tools/mkpage.sh`, driven with Playwright on a desktop (1440 x 900) and a phone
  (iPhone 14 Pro: 393 x 852, 3x, touch). Games as the United States and Poland, with dev hooks (`__im`) to reach war, battles, missiles,
  the tutorial, Victory and Defeat. About 190 screenshots were taken. The annotated ones are in `shots-retro-audit-1212/` (not committed):
  one JPG per finding (`R01-...jpg` to `R28-...jpg`, red boxes on the problem), and `00-contact-sheet-top15.jpg`.
- Covered: the lobby and all its tabs (Profile, Games: My Games / Find New Games / Archives, More and every sheet under it), the nation
  picker and the briefing, the start of a match, the HUD (top bar, resources, speed, VP bar, right rail, dock, minimap, zoom), the city,
  province and unit panels, the command bar, Army Info, Split, the build and recruit menus, Research, Production, Cities, Armies, the
  Market, Intelligence, World statistics, Diplomacy (list, nation page, coalitions, messages), Dispatches, the newspaper, the battle
  report, the missile stocks, silo panel and aiming, Settings, Help, the air guide, the tutorial, first-time tips, toasts, the hover card,
  the war warning, the globe, the replay, Victory and Defeat, and the empty and error states met on the way.
- Loading screen: there is none. The page opens straight on the lobby (even its first frame), and Start goes straight to the map with
  the camera glide. A turning-globe loading screen is a queued Step 4 proposal (docs/QUEUE.md, E1); nothing to flag until then.
- Already decided by the owner (docs/DECISIONS.md, sections 17, 19, 23 and 24 included) and not flagged: the city level in brackets on
  map names ("Name(level)", owner 10 Dec), the enemy red (the darker red was undone at his word), the market's glass style (UI-16), the
  bottom bar and right rail (UI-14, UI-15), the resource icons (ART-8), the unit badge sizes and tags (UNI-13, PK-1), the resource pins
  (MAP-18), the Victory and Defeat layout (UI-9, UI-12), the cargo ships always on, the diplomacy relation icons (PK-11). Two decided
  items still look cheap and are listed, marked **owner-decided**: R08 (snow clouds, PK-4) and R28 (war warning, UI-8).
- Audited later (other jobs are changing them now): **the shop and store**; **explosions and battle effects** (fx-live-1212);
  **city building textures** (ctex2-1212).

Severity: 1 = worst (seen all the time, or the first thing a new player sees), 4 = minor.
Fix effort: "top tier, high" = the strongest model at high effort; "mid tier, medium" and "mid tier, low"; nothing here is mechanical
enough for the light tier. Gemini cost at about $0.05 a picture.

## Findings, worst first

| # | Sev | Screen | Where | What looks retro or cheap | One-line fix | Art | Fix effort | Shot |
|---|---|---|---|---|---|---|---|---|
| R01 | 1 | Mobilize Unit (recruit menu), the city side panel's recruit list, the Production queue chip | desktop + phone | Every unit card is a flat white clip-art glyph on a black square, next to research banners that use real art. Mobile SAM and Mobile Anti-Air Gun share one glyph. Locked units are grey glyphs. | Put the unit's own card-scene picture (the `ula-<unit>-scene` atlases already exist) as the card's picture, glyph as a small corner tag; locked units desaturated, not glyphs. | Code only (art exists) | top tier, high | R01 |
| R02 | 1 | Lobby main menu (Profile) | desktop + phone | No game logo anywhere. The hero picture is cut to a thin strip at the top. On desktop everything sits in the top half of a narrow column and the lower half is an empty dark frame; on the phone about 40% is empty below Find New Games. | A real title header (logo over a taller hero), and lay the menu out to fill the screen (game card, news and feature tiles spread; on desktop a wider two-column layout). | Needs the logo (round 2 sent, not picked) | top tier, high | R02 |
| R03 | 1 | Daily newspaper (opens every morning by default) | desktop + phone | The system Georgia / Times serif, a bulleted list of raw dispatch lines, no photo, no columns; "The Germany trade route" wording; the day-1 state is a one-line grey box with a green button. | Newspaper layout: masthead, one lead photo per story type, two columns, a headline font; a styled "first edition tomorrow" card. | Gemini: about 12 story photos, about $0.60 | top tier, high | R03 |
| R04 | 2 | Production, Armies, World statistics | desktop + phone | Plain admin-style tables: grey rows, tiny text, native dropdowns for the stance, default toggles; on the phone the Armies table squeezes each force name onto four lines. | Card rows with the unit or city picture, coloured status chips and custom dropdowns; a list layout on phones. | Code only | top tier, high | R04 |
| R05 | 2 | Tutorial card | desktop + phone | A plain box with no advisor, words like UNITED STATES and WASHINGTON set inline in the big display font (a ransom-note look), and on desktop the card butts against the zoom buttons. | Advisor portrait in the card (the rail's advisor art), one bold weight for emphasis, and keep the card clear of the zoom stack. | Code only | mid tier, medium | R05 |
| R06 | 2 | Buttons everywhere | desktop + phone | Four unrelated primary styles: flat lime green (Lead nation, Play with the tutorial, Back to the map, Done, New game, Open research tree), teal (Play now, Start a game, Train agent), red (Find New Games), grey. The lime green is flat and clashes with the steel and teal palette. | One primary and one secondary button style for the whole game (gradient, inner highlight, pressed state), used on every screen. | Code only | top tier, high | R06 |
| R07 | 2 | Rank insignia: lobby header, Profile, Stats, Victory and Defeat XP panel | desktop + phone | Recruit shows a plain green pill: the painted insignia (`rk-*.webp`) are left out of the build for the file limit, so code-drawn ones show. | Ship the painted insignia packed into one atlas (stays under the file limit). | Code only (art exists; the insignia job is redoing it) | mid tier, medium | R07 |
| R08 | 2 | Map, Arctic and north Atlantic (**owner-decided**, PK-4) | desktop + phone | The snow clouds are beige, cotton-ball sprites stamped in an obvious repeat; zoomed out they read as dirt stains over Canada, Greenland and the sea. | Neutral white-grey, varied and rotated sprites, softer edges, and fade them out at the world zoom. | Code only | top tier, high | R08 |
| R09 | 2 | Terrain map mode legend | desktop + phone | The terrain icons sit on top of the terrain names (Plains, Forest, Urban, Marsh...); on desktop the legend also covers the Paused tab. | Give the icon its own column and move the legend clear of the Paused tab. | CSS only | mid tier, low | R09 |
| R10 | 2 | Build menu cards; the city side panel (desktop) | desktop + phone | Each building card holds a spreadsheet of levels in tiny text; the side panel under a city is a long wall of small grey text and tables, repeating the city card. | Short card text with the key number large, the level table behind a "Levels" toggle; trim the side panel to what the city card does not show. | Code only | top tier, high | R10 |
| R11 | 3 | Map labels | desktop + phone | A selected force's range label ("Artillery 80 km") sits under its own badge and over the city name; the missile range label sits on top of city names. | Put range labels on the ring's edge and run them through the label collision pass with names and badges. | Code only | top tier, high | R11 |
| R12 | 3 | Empty states: Archives, My Games (phone), Coalitions, Dispatches, Intelligence with no missions | desktop + phone | A single grey text line on a faint strip; Coalitions shows a half-empty panel. | One shared empty-state block: picture or icon, a title, one help line, the main action. | Code; optional Gemini pictures (about 5, about $0.25) | mid tier, medium | R12 |
| R13 | 3 | Campaign replay | desktop + phone | When the replay cannot be shown: a big black box, a tiny "This replay cannot be shown.", a live Pause button, and the day slider is an unstyled browser slider (default blue thumb). | A proper error card (icon, reason, Close only); style the slider like the volume slider. | Code only | mid tier, medium | R13 |
| R14 | 3 | Battle report | desktop + phone | The chart is two bare lines on a black box: no axes, no legend, no side colours or flags; units are a line of small text. | Styled chart (side colours, flag legend, hour ticks) and unit pictures with their losses. | Code only | mid tier, medium | R14 |
| R15 | 3 | Intelligence | desktop + phone | A text-only list of operations; agents are grey squares. | Operation cards with a picture each and agent tokens with a portrait. | Gemini: about 5 pictures, about $0.25 | mid tier, medium | R15 |
| R16 | 3 | Settings (lobby and in game) | desktop | The Battery saver On/Off control breaks onto two lines, On above Off, out of line with every other row. | Keep the segmented control on one line (no wrap, fixed width). | CSS only | mid tier, low | R16 |
| R17 | 3 | Province hover card | desktop | The hover card is drawn under the city card, cut off. | Raise the hover card above the panels, or place it clear of them. | CSS only | mid tier, low | R17 |
| R18 | 3 | Lobby sheets: Stats, News post, Credits, Privacy, Your name | desktop + phone | Flat grey boxes with a tiny 12 px close cross, no header art, little depth; they do not match the in-game panels (red close button, header band). | One sheet style shared with the in-game panels: header band, the big red close, a darker scrim. | Code only | mid tier, medium | R18 |
| R19 | 3 | Lobby gold chip | desktop + phone | The gold-bars icon is tiny and pale on a flat yellow block, nearly invisible. | The glossy gold icon (ART-10) at full size on a dark chip with a gold rim. | Code only (art exists) | mid tier, low | R19 |
| R20 | 3 | How to play (Help) | desktop + phone | A dense two-column wall of text; opened from the lobby it shows a stale header ("Brazil, win with 763 land provinces or 5 starting capitals", the classic world, with no game running). | Section cards with a picture or icon each; in the lobby, no nation header. | Code only | mid tier, medium | R20 |
| R21 | 3 | Archives with a finished game | desktop | The game row and its Replay button take half the width and float left; the rest is empty. | Full-width row card with a result banner (won / lost) and Replay on the right. | CSS only | mid tier, low | R21 |
| R22 | 3 | Button tooltips | desktop | About 330 buttons use the browser's own title tooltip: an unthemed system box after a delay (headless capture does not draw it, so no shot). | Route title text into the themed hover card (#tip) the map already uses. | Code only | mid tier, medium | none |
| R23 | 4 | Small text icons | desktop + phone | System emoji and dingbats in UI text: lock (coalition tag, resale lock), wrench (needs maintenance), ship and truck (trade route kind), warning sign. On an iPhone they turn into colour cartoon emoji. | Replace them with small inline icons from the game's own set. | Code only | mid tier, low | none |
| R24 | 4 | Lobby: XP counter, news dates, build line | desktop + phone | A typewriter monospace font ("0 / 50 XP", "4 Dec 2026"). | The body font with tabular figures. | CSS only | mid tier, low | R24 |
| R25 | 4 | Dock | phone (desktop too) | Cities and Research both show the "open" underline when they only want attention, so two tabs look selected. | Underline only the open tab; attention is the badge or a soft pulse. | CSS only | mid tier, low | R25 |
| R26 | 4 | Missile stocks strip | desktop + phone | Small flat white glyphs in grey circles with yellow hazard stickers; cramped on the phone. | Missile pictures in the cells (or polished icons in the rail's shield style). | Gemini: 6 pictures, about $0.30 | mid tier, medium | R26 |
| R27 | 4 | Find New Games, sample games | desktop + phone | Four identical "WORLD WAR III" rows with the same grey placeholder globe. | A map thumbnail per game and a distinct name. | Code only (until multiplayer) | mid tier, low | R27 |
| R28 | 4 | War warning (**owner-decided**, UI-8) | desktop + phone | A plain text box with three buttons, no art; the rest of the game's big moments have pictures. | Only if the owner wants it changed: a header band and the side's flag, same text and buttons. | Code only | mid tier, medium | R28 |

Total: 28 findings (2 owner-decided). Shots: 26 annotated JPGs plus the contact sheet (R22 and R23 have none).

## Questions for the owner (park the item until answered)

1. R02: which logo (round 2 is with him: "A Forged Stack" recommended) and whether the main menu gets a big title header.
2. R06: one primary button colour for the whole game: today's lime green, the teal, or a gold or steel style closer to CoN's look.
3. R08: may the snow clouds change (PK-4 kept them as built)?
4. R03: the newspaper photos cost about $0.60 of Gemini; and the newspaper redesign belongs in Step 3 (H1, H2): do it there or now.
5. R28: leave the war warning exactly as it is (UI-8), or give it a header band and a flag.
6. R10: may the desktop side panel stop repeating what the city card already shows?

## Suggested fix order (batches that do not touch the same code)

Order follows Rule 1: the shared styles first (later screens are built on them), then the big screens, then the small fixes. Each batch
shows today vs new, desktop and phone, before its merge.

| Batch | Findings | Why here | Waits on | Effort | Gemini |
|---|---|---|---|---|---|
| A. Shared styles | R06 buttons, R18 sheets, R22 tooltips, R24 monospace, R23 emoji | Every later batch uses these; doing them later means restyling twice | Q2 (button colour) | top tier, high | none |
| B. Unit art in the recruit cards | R01 | Worst finding, art already exists, no question open | nothing | top tier, high | none |
| C. List screens | R04, R14, R15 | Same table/list components; after A | A | top tier, high | about $0.25 (R15) |
| D. Lobby | R02, R12, R19, R20, R21, R27, R07 wiring | All in the lobby code; after A; the insignia wiring after the running insignia job delivers | Q1 (logo), insignia job | top tier, high | optional about $0.25 (R12) |
| E. Small CSS fixes | R09, R16, R17, R25, R13 | Independent one-liners; can run any time beside B or C | nothing | mid tier, low (R13 mid tier, medium) | none |
| F. Tutorial | R05 | Its own code; after A (buttons) | A | mid tier, medium | none |
| G. Map | R11 labels, R08 snow clouds | Map drawing; run after fx-live-1212 and ctex2-1212 merge, or rebase on them | Q3 for R08 | top tier, high | none |
| H. Build menu and side panel | R10 | After A and C (same card style) | Q6 | top tier, high | none |
| I. Newspaper | R03 | Fold into Step 3 (newspaper and articles, H1, H2) so it is built once | Q4 | top tier, high | about $0.60 |
| J. Missiles strip | R26 | Small; any time after A | nothing | mid tier, medium | about $0.30 |
| (owner-decided) | R28 | Only if the owner asks | Q5 | mid tier, medium | none |

Gemini total if every picture is made: about $1.40 (R03, R12, R15, R26).

Overlaps with queued work: the insignia job (R07), the logo round (R02), Step 3 newspaper and coalition screens (R03, the Coalitions
part of R12), the Intel check H8 (R15), and the map jobs fx-live-1212 and ctex2-1212 (batch G rebases on them).
