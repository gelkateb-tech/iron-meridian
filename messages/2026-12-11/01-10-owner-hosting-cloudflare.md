HOSTING, 10 DECEMBER 20:10 (main session; Opus, medium effort). DO THIS FIRST, then carry on with your queue.

1. HOSTING: Cloudflare. Already done on my side: I made my free Cloudflare account and authorized Cloudflare on GitHub.

2. WHAT I SEE IN CLOUDFLARE: Workers & Pages shows "Create application" with: From Git repository, Start with Hello World, Select template, Upload your static files. I don't see a Pages tab. Work with what's there (Workers with static assets if Pages is gone), and check the limits again for whichever you use (files, size per file, total).

3. LOCKED: put the game behind a login (Cloudflare Access / Zero Trust, email one-time code, free up to 50 people). Only emails on my list get in. Start with just me. I'll type my email into the Access settings myself. Don't write my email anywhere in the repo or on shots.

4. MY SIDE, KEPT SAFE AND SIMPLE:
- I connect the GitHub repo myself in the Cloudflare dashboard, so no password or token goes through a chat or into the repo.
- If you truly need a token, tell me exactly which minimal permissions it needs and where to put it safely. Never ask me to paste it in a chat.
- Give me the steps one at a time, short, written for my phone, naming the exact buttons I'll see.

5. YOUR SIDE:
- Set up everything else: which branch builds, the build settings, the files' sizes against the per-file limit (the world texture and the mountain add-on included), and the login.
- Check it fully: the Tripo units, the full world texture and v88's fixes all working, desktop and phone, load times on phone, no page errors.
- From now on, Dev Builds go there. Tell me if the claude.ai Dev Build should stay for anything.
- Send me the link once it's checked.
