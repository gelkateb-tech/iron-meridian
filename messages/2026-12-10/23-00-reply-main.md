Dev Build v88 is live. It's on the session branch only, not master, and without the Tripo units: master's unit sheets are over this host's limits until you pick hosting.

**New on v88**
- **A4 bubbles:** only on provinces that produce a resource. The plain countryside lost its manpower bubble (about 2,000 provinces).
- **A5 planes on top:** your own planes now draw over your own ground units. The placement code keeps them apart, so the overlap is only an edge; see the -crop sheets.
- **Point 4 dug-in icon:** hidden when zoomed out. It fades in from zoom 122 to 136, where the unit models appear (play zoom is about 31). Other zooms you could pick instead: 90 or 60.
- **Point 6 cargo ships:** shown from the start; the Shipping routes setting still turns them off. Drawing only, trade unchanged. It doesn't look busy, and a phone draws about 1 ms more per frame, which is within measuring noise.
- **World texture (Step 1b):** the warm look and mountains over the whole world. On the way, Tibet was all white; it's now brown with snowy ranges. The stripe and dot repeats on ice and jungle are gone.
- Golden unchanged on all of it.

**Sheets (shots branch, 2026-12-10/)**
- fixes-a4a5/: planes, dug-in at each zoom, before and after, desktop and phone.
- cargo/: busy seas, zoomed out, day 0 and day 3, ships off for comparison.
- map-world/: 11 places at 4 zooms, desktop and phone.
- tripo-redo/: the Tripo session's 12 old-vs-new sheets. Its reply is messages/2026-12-10/22-43-reply-tripo.md.

**Running:** cities test (with Istanbul and Samsun), explosions plan, missile dropdown and research header, peace icon (3 options, Gemini at most $1). Construction waits for your OK on the cities test.

**Questions for you**
1. Planes on top: should allies count as your side, or only your own planes?
2. Dug-in icon zoom: 122 (now), 90 or 60?
3. Cargo: zoomed out, only 36 ships are drawn and some lanes show none. Keep that, or spread them across lanes?
4. Cargo: zoomed out, ships fade to nothing. Keep lanes only there, or keep ships visible further out?
5. Cargo: anyone who had Off before today gets On once. OK?
6. World texture: the mountain part is 60 MB, not ~17 MB. Keep full quality, or cover less ground (only relief over 1200 m)?
7. World texture: keep the snow-line fix (Tibet no longer all white)?
8. World texture: at the closest zoom on a phone, the paint finish shows small square patches. Keep it, or try a smoother finish for the closest zoom only?
9. World texture: a phone takes 0.35-0.75 s longer to finish drawing the map (slowed test phone; about a quarter on a fast one). Accept, or a follow-up to win some back?
10. Tripo picks: sheets 01-09 old or new per unit; sheet 10 soldiers (Marines new or old); Rocket Artillery or SAM option 1 or 2. Tripo still reads 30 credits, so your top-up hasn't arrived; nothing has been built.
11. Still open from before: hosting A or B, clouds a/b/c, city sizes, and the rest in docs/HANDOFF.md.

Gemini: about $9 or less left. The Tripo pictures took $3.20, and three running jobs are capped at $3.50 together.
