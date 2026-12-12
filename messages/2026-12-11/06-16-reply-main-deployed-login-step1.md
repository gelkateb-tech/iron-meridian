Deployed and checked. Lock it now (step 1 of 3 below).
- GitHub Actions deploy works: push to devbuild = new Dev Build (~9.5 min incl. the check). Repo is public, so Actions minutes are free (no monthly limit on GitHub's standard runners).
- Live check, desktop + phone: no page errors, no missing files, world texture loads, Tripo units load (tank and jet models at Berlin). Desktop game ready in 10 s; phone (slowed 4x) lobby 12 s, game 25 s. Shots on shots branch cf-checks/2026-12-11-474d2925/.
- The site's address is hidden in the public logs; you'll find it in Cloudflare (step 1).
- Manual "Run workflow" button: GitHub shows it only when the file is also on master. Want me to put just this workflow file on master? (Your OK needed; pushing devbuild works without it.)

LOGIN, STEP 1 of 3
1. Cloudflare -> Workers & Pages -> click iron-meridian.
2. Settings tab -> Domains & Routes.
3. On the workers.dev row, click the "..." (or Edit) -> Enable Cloudflare Access.
4. If any screen asks for a card or a paid plan, stop and tell me.
Then tell me "login step 1 done" (or send a screenshot if it looks different).
