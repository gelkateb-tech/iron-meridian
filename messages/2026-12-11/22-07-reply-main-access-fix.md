Found it: my outside test confirms the site answered with no login (Access wasn't applied). Likely because the site was "files only", which Cloudflare serves before Access. Fix deploying now (about 10 min):
- A tiny script now runs first on every request, so Access has to handle it.
- Safety net: any request without a valid login token gets "Locked" instead of the game. So from now on nobody gets in without the login, even if Access misbehaves.
Cost note: this uses the free plan's 100,000 script requests a day; one game load is about 150-250 requests, so about 400+ loads a day. Plenty for a Dev Build.
When it's done I'll tell you, then: open the link in a private window -> you should see Cloudflare's email login.
