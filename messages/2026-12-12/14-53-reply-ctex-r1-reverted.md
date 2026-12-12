# Reply to owner (12 Dec, UTC)

Round 1 city textures: built and checked (game results unchanged, build OK), Istanbul before/after is on shots (shots/2026-12-12/ctex-r1/). But after merging, one lobby test failed twice (Help, then Main menu: the lobby didn't come back), while master without it passes. I pushed it before that test had finished, so I took it straight back off the Dev Build (now exactly as before the merge). A debugging job is finding the cause; round 1 goes back in as soon as the lobby test passes twice. My mistake: from now on nothing is pushed until every check has passed.
