Step 1b, free part done: the zoom recording and every switch point. Plus Tripo started, and one question for you at the end.

Model: Opus, high effort (Rule 2: map texture and zoom). Tripo session: Opus, high.

YOUR TWO NEW MESSAGES
- Jungle: added. The Amazon around Manaus is tested beside Ankara at every zoom, desktop and phone.
- Tripo (Step 1c): running now beside 1b, in a fresh session (the old one had grown so long that every message cost far more; its report and tools are on the tripo-test branch, so nothing is lost). Aircraft and ship first (60 credits). The new soldier and the transport need new source pictures, so by your 12:32 rule they get Gemini concept pictures first (about $0.15), you OK them, then Tripo (105 credits). About 165 of the 335 credits; hard stop at 335, no top-up.

WHY THE MAP CHANGES AS YOU ZOOM (today's v85; 4 films attached here and 5 pictures, also on shots/2026-12-09/map-zoom/; real time on a cloud machine without a graphics card, so tiles arrive a bit later than on a good phone)
1. Globe <-> flat map: two different pictures. The globe shows an old photo-style earth; the flat map shows our generated ground.
2. Zoom 1.35-2.5: a second ground texture (the close "detail") fades in over the far one. It is generated separately, so the land changes pattern instead of just getting sharper.
3. Zoom 2.35, 4.7 and 9.4: the detail is remade at a new size each time. The first jump is the strongest on both devices (that size uses a 3x coarser pattern). When you arrive, the new size isn't ready: the old one is stretched and blurry, then the new tiles pop in one by one. This is your "Google Earth" effect.
4. Every zoom: the map draws a scaled copy, then a quick half-sharp render, then fades in the full one, then the tiles arrive. That's the "reload" you see. Nothing for the next zoom level is made ahead.
5. Smaller ones: the sea's depth shading fades in around zoom 0.6-0.9; coast and border detail switch at fixed points; names and markers rearrange (part 3 fixes those); storm clouds only dim to 55% close in, never vanish.
Why close-in looks flat (your snow): the whole world's ground is one 5221-pixel picture (about 7.7 km a pixel), stretched up to 32x at the closest zoom. Mountains are guessed from each hex's terrain type, not real heights, so ridges and snow fields have no real shape.
The jungle today (Amazon at noon, picture attached): one flat dark-green mass with no canopy, and brown "mountain" patches in the middle of the basin, which is really flat. The new texture fixes both.
Also found: at the widest views a "city refresh" flag never clears in my test browser, so the paused map redraws every ~1.5 s. I'll check whether phones do it too (battery).

THE FIX ALL THREE WAYS SHARE (free)
One texture made from one source: each zoom level is a shrunk copy of the closer one, so zooming in only adds detail and never swaps it. The globe uses the same source. The levels next to yours are made ahead and kept in memory, tuned once on the final texture.

THREE WAYS TO MAKE THE NEW TEXTURE
- (a) Blender from public-domain data: NOAA's ETOPO 2022 elevation (about 450 m detail) for real mountains and valleys lit from the top left, and Natural Earth's painted land colours. Real snow on real ridges, real jungle canopy. Blender runs in my cloud (version 5.3, tested), so your Mac isn't needed. Cost: free.
- (b) Painted by Gemini, tile by tile. About $0.80 for the test. I expect seams and a different look between zoom levels, the very thing we're fixing; I'll test it as you asked.
- (c) Mix (my pick): (a)'s base, plus about 10 seamless ground patterns painted by Gemini in our style (forest, jungle canopy, farmland, steppe, desert, rock, snow, tundra, marsh) blended in for the close zooms. About $0.80 for the test.
Each is tested on Ankara and the Amazon at every zoom, desktop and phone, with file size and phone speed. The build has room for about 47 more files, so the texture ships as about 16 large pages and a phone loads only the ones in view.

COST FIRST
- Gemini: about $1.60 for (b) and (c) together (balance about $16.7 -> $15.1).
- Blender and the data: free.
- Your OK needed in an approval prompt: my cloud can't reach the two public-domain data sites (www.ngdc.noaa.gov for the elevation, naciscdn.org for Natural Earth). I'm proposing a new "iron-meridian" cloud setup with those two sites plus the Tripo sites. It keeps your Default setup unchanged. If you approve, I'll also need your Gemini key entered once in a secure form for that setup (I never see it).

Reply "OK $1.60" and approve the prompt, and I'll run all three, then send the before/after zoom clip and wait for your pick.

---
Pictures: `shots/2026-12-09/map-zoom/`
