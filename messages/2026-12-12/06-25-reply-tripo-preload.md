# Reply 06:25 UTC: 3D unit preload done

The 3D unit preload is done (branch tripo-preload-1211, not merged). Shots: shots/2026-12-11/tripo-preload/.

- Downloads start in the background 3 s after the page opens, during the menu, lobby and nation pick. No prompt, also on mobile data.
- Order: your doctrine first, then contract vehicles, your region, then the nations you actually border.
- Only the sizes your device draws: desktop 45 MB, retina 125 MB, phone 125 MB (Battery saver on, the default) or 196 MB (saver off). About 50 s on good 4G, once.
- Kept on the device: the second visit downloaded nothing.
- Units cross-fade to 3D in 400 ms when their model arrives.
- Checks: game results unchanged; Cloudflare build OK; load and lobby no slower. It also fits with all the other branches.
- Note: Safari can clear the stored files if the game isn't opened for about 7 days; then it just downloads again in the background.

All decided work in the queue is now done. One small extra job is running: cutting the explosion examples' memory use (no look change).

Questions for when you're back (parked):
P1. The progress bar: a small dark "3D UNITS" pill with a teal bar, bottom-left in a match. OK? On a phone's nation picker it slightly overlaps the sheet edge.
P2. Fade 400 ms: keep, or 300-500?
