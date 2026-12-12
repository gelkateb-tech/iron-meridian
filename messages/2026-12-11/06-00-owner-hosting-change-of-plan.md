```
HOSTING, CHANGE OF PLAN, 11 DECEMBER 01:00 (main session; Opus, medium effort)

1. CLOUDFLARE'S GITHUB LINK DIDN'T WORK. "Connect GitHub" kept looping, because Cloudflare stayed tied to my other GitHub account, which doesn't own the repo. Skip it: no Cloudflare Git integration and no Pages project. Your step 1 isn't happening that way.

2. WHAT I DID INSTEAD (done):
- Made a Cloudflare API token from the "Edit Cloudflare Workers" template.
- Saved two repository secrets in GitHub (Settings > Secrets and variables > Actions): CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID.
- The token never went in a chat. Never print it or put it in the repo.

3. YOUR JOB: deploy from GitHub Actions instead.
- Add a workflow that runs on a push to devbuild (plus a manual "Run workflow" button): build with node tools/build.js --cloudflare --quiet, then deploy with wrangler, using the two secrets.
- If your proxy won't let you push a file under .github/workflows, give me the exact file, and tell me where to paste it on GitHub's website, step by step.
- Run the first deploy, check it works on desktop and phone (Tripo units, full world texture, v88's fixes, no page errors), and send me the link.
- If the repo is private, tell me how many GitHub Actions minutes a deploy uses against the free monthly amount.

4. THEN THE LOGIN (your step 2), right after the first deploy: lock the link with Cloudflare Access (email one-time code, free up to 50 people), with only my email allowed. I type my email in myself. Give me the steps one at a time, naming the exact buttons. I'm on my computer now. If Zero Trust asks for a card even on the free plan, tell me before I go further.
```
