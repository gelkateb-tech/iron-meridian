The sea-speed job finished, but it did not pass its checks, so I'm not merging it. I'm starting the lobby job in the freed slot first, then I'll write up the sea result.

The lobby and shop job has started on its own branch, in the slot the sea job freed.

**The cheaper moving sea did not pass its checks, so I have not merged it.** Your OK was "Merge it once the speed round passes its checks", and three check rounds still found it slower and heavier than today's still sea on phones.

The sea still looks and moves the same as before. The round made it lighter: its working pictures now cover only the part of the map on screen, and spare copies are freed straight away. Here is what is still costlier than master on an iPhone:

| | Today (still sea) | Moving sea |
|---|---|---|
| Battery saver on, open sea (CPU busy, ms a second) | about 130 | about 216 |
| Battery saver off, the opening view | — | about 18% busier, same frame rate |
| Memory | — | about 11–14 MB more for the sea |
| Frames right after you stop panning | — | slightly longer |

One fix removed the battery-saver-off cost, but it made the sea darker by less than 1 shade out of 255. The job dropped it because your brief said the look must not change. I doubt anyone could see a difference that small, but it's your call.

What would you like?
1. **Another round, with that tiny darkening allowed (my pick).** I'd show you a before/after sheet so you can judge the shade yourself. It should clear the saver-off cost, and the round would keep working on the battery-saver-on cost and the memory.
2. **Merge it now and accept the cost on phones.**
3. **Keep the sea still on phones and moving on desktop.** This goes against your "let the waves move on phones too", so I'd only do it if you say so.

**Jobs running now:** XP and ranks proposal, lobby and shop, art picks, Mercenary Outpost and anti-air job 1.

---
Pictures: none
