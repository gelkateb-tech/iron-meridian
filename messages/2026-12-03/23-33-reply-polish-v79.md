The Paused-tab fix passed its independent check, so I'm merging Polish v79 into master and publishing Dev Build v79 now. The XP proposal then takes the freed slot.

Publishing Dev Build v79: the gallery wants me to confirm the live fx.js before I replace it. Checking that now.

The Fable polish is merged and published as **Dev Build v79**: https://claude.ai/artifact/EKDR7pckn3hPkoJVuxoe7R (Version 79). The before/after sheets are attached.

**What's in v79:**
- **Victory and Defeat screens:** no achievements on either. Round 2's Defeat screen is back, with its picture.
- **War warning:** the old warning is back, and the red pulse around the map edges stays.
- **Hits:** a hit unit flashes red but no longer shakes.
- **Night battles on phones:** the glow is weaker.
- **Small Android phones:** the line above VICTORY and DEFEAT fits on one row.
- **Paused tab:** sideways on an iPhone 14 Pro it was half under the side panel. It now sits wholly inside the map, and it rises above the command sheet when you raise the sheet on a phone.

**Checks:**
- An independent checker measured the Paused tab on 8 screen sizes and found nothing covering it.
- The game rules are unchanged.
- Old v78 saves load and keep playing, both from a save slot and from Continue.
- The full test run hit its 2-hour limit partway through under heavy machine load. The five checks it hadn't reached were run separately and all pass. The failures it showed were all known load-related ones, and each passed when run again.

**One small leftover, your call:** on an Android phone held sideways, one city name can touch the bottom edge of the Paused tab, by less than a pixel. The release notes say the tab "keeps clear of map names", which isn't quite true there. v79 didn't cause it: the build before the fix does the same.

**BATTLE WON and FORCE LOST** are still drawn on the map in v79. Your new message asks to move them into the reports only. That is part of the XP and ranks proposal, which I've started in the slot v79 freed. The lobby and shop job takes the next free slot.

---
Pictures: none
