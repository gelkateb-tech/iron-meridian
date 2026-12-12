**Step 1a is done.** Your 11:09 notes are recorded. The gold table is ready for your OK.

**1. Step 1a: darker red (B8), tap again to deselect (B1), phone long-press fix**
- **Enemy red:** enemy land now has a deep wine red, like your CoN reference. It measures about rgb(80, 47, 43). CoN's is about rgb(70-88, 33-49, 25-40). The relief still shows. Before, it was a light salmon, about rgb(133, 80, 68).
  - The minimap and the globe use the same red.
  - Small markers and borders keep the bright red, so they still stand out on the dark land.
  - Colour-blind mode keeps its orange.
- **Deselect:** tapping a selected province, city or enemy force again now deselects it. Your own forces and aircraft already worked this way. A stack of your forces still cycles through each force, then deselects. A long press never deselects.
- **Phone fix:** a long press no longer selects the page or turns it blue. The callout and tap highlight are off too. Every text box still selects and types normally.
- **Checks:**
  - The golden is unchanged.
  - The new deselect check passes on desktop and phone. It's now part of the full check run.
  - controls (49), pinpoint-guard (202/202), waypoints (54) and air-tap all pass.
- **Pictures:** shots/2026-12-09/enemy-red-deselect/, before and after for desktop and phone at three zooms. phone-close.jpg also shows your CoN reference.
- **Branch:** claude/youthful-franklin-151xqj. Not merged; it waits for your OK.
- **One note for 1b:** the snow over northern Russia hides the red. It did before this change too. I'll handle it in the map texture job, and recheck the red on the new texture then.

**2. Gold price table (waits for your OK)**
- The file is docs/GOLD-PRICES-1209.md, with a copy in shots/2026-12-09/gold-table/. It lists 39 prices, each with its old number, CoN's number and the new one.
- **Old scale:** confirmed at about 120 gold per $1. The factor is 11.67.
- **CoN's rate rises with pack size.** Your CoN shop picture shows 18,000 gold for $12.99 (1,386 per $1) and 40,000 gold for $24.99 (1,601 per $1).
- **What could be confirmed:**
  - Confirmed from your pictures: 3 prices.
  - Partly confirmed: 2 prices.
  - Unconfirmed, so they use old x 11.67: 34 prices.
  - The web pages couldn't be opened from here, so the only outside figures are from search results. They are marked UNCONFIRMED.
- **Examples:**
  - A 12-hour speed-up goes from 75 to 950 gold (an unconfirmed CoN figure; old x 11.67 would be 875).
  - Daily gold goes from 100 to 1,150.
  - Articles: the 1st is free; the 2nd and 3rd cost 1,150 each; from the 4th on, 1,750 each.
- **Old saves:** no player holds any gold yet, so today nothing needs converting. The apply job will still add the conversion and its old-save check.
- **Questions for you (all 10 are in section 6 of the file). The main ones:**
  - 1. A flat 1,400 per $1, or CoN's rising curve? I used CoN's pack sizes for the packs and a flat 11.67 for everything else.
  - 2. Can you send a scrolled screenshot of CoN's gold packs? Two price tags are hidden in your picture, and the two cheapest packs aren't in it.
  - 3. Can you send a screenshot of CoN's speed-up confirm window? It would settle the speed-up price.
  - 4. Free gold and victory gold: old x 11.67, or less? CoN's amounts are unknown.
  - 5. Should articles cost 1,150 and 1,750 gold, or be cheaper or free?
  - (Remember to attach any CoN screenshots in Claude Code too; it can't see what you send in a Claude chat.)

**3. Tripo questions 7 and 8**
- Both answers are recorded, and they'll be sent to the Tripo session at Step 1c.
- The graphics setting is in LATER.md. That file is at the top of the repository, not in docs/.

**Models used**
- Step 1a: Opus, high effort.
- The phone fix: I did it in the same session, not on Haiku. It was 3 lines of style in the same job and the same test, so a separate job would have cost more than it saved.
- The gold table: Sonnet, high effort.
- The apply job after your OK: Sonnet, medium effort, as you set.

**Next:** Step 1b, the map texture and zoom, on Opus at high effort. The free part comes first: a zoom recording and the list of switch points.
