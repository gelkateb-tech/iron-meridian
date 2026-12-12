Hosting: Cloudflare is ready on my side and checked. Your part is 4 short steps. Here's step 1.

STEP 1 of 4: connect the repo
1. Cloudflare → Workers & Pages → Create application → From Git repository.
2. Pick GitHub, then the repo iron-meridian.
3. Fill in:
   - Project name: iron-meridian (exactly this; it must match my settings)
   - Build command: node tools/build.js --cloudflare --quiet
   - Deploy command: npx wrangler deploy
   - Branch, if it asks: devbuild
   - "Builds for non-production branches", if you see it: turn it OFF
4. Tap Deploy. The first build takes a few minutes.

Tell me "step 1 done" (or send a screenshot if a screen looks different) and I'll send step 2. Step 2 is turning on the login, so the link stays locked; please do it right after this one. The game is public for those few minutes, at an address nobody knows yet.

What I set up and checked:
- Cloudflare's free limits: 20,000 files, 25 MB per file, no total limit. Ours: 4,555 files, largest 2.8 MB, 383 MB in all. Everything fits, Tripo units and the full world texture included.
- Cloudflare's file hosting can't send part of a file, so the world texture is split into one small file per page. A phone downloads only what's on screen, about 1 MB far out.
- Branch devbuild: the Tripo units (master) plus v88's fixes and the world texture, merged. From now on, pushing devbuild is a Dev Build.
- Checked on the same file server Cloudflare runs, desktop and phone: no page errors, no missing files, texture and Tripo units load, zoom works. Phone (slowed 4x): page in about 12 s, lobby at 15 s.
- I found and fixed a page crash that the explosion examples brought in tonight. It would have stopped the game on any real host. It never reached v88.

When the link is live and locked, you check it on your phone. This session can't get past your login.

claude.ai Dev Build: keep v88 there until you've checked the Cloudflare one, then let it go. It can't take the Tripo units anyway.

Your other questions are still open in docs/HANDOFF.md. That includes three new sets: logos, app icons, gold stamp and coalition flags (shots 2026-12-11/logos-flags/); the casualty numbers per unit; and the cities test, which is still running.
