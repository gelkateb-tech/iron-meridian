# The Dev Build on Cloudflare (owner 2026-12-10 20:10)

The owner chose Cloudflare, behind a Cloudflare Access login (email one-time code; only emails on the owner's list get in). The owner made the
account, authorised Cloudflare on GitHub, connects the repository in the dashboard and types the allowed emails into Access himself: no token,
password or email goes through a chat, the repository or the shots branch.

## What runs

- **A Worker with static assets only** (Workers & Pages > Create application > From Git repository; the dashboard has no separate Pages tab
  any more). No script runs: Cloudflare serves the files of `dist/test`, the test build (developer mode and the test hooks, as the claude.ai
  Dev Build had). Config: `wrangler.jsonc` at the repository root.
- **Workers Builds** (the Git connection) runs, on every push to the production branch:
  - build command `node tools/build.js --cloudflare --quiet`
  - deploy command `npx wrangler deploy`
  - root directory: the repository root (blank)
- **Production branch: `devbuild`.** Each session merges its finished, checked work into `devbuild` and pushes it; that push is the Dev Build.
  Builds for other branches stay off, and so do preview URLs (`preview_urls: false`): each would be another address to lock.
- **Access** on the workers.dev address: Worker > Settings > Domains & Routes > workers.dev > Enable Cloudflare Access; Manage Cloudflare
  Access > the allowed emails.

## Limits (Cloudflare docs, Workers Free, checked 2026-12-11)

| | Limit | This build (11 Dec) |
|---|---|---|
| Files per version | 20,000 | 4,555 |
| One file | 25 MiB | largest 2.8 MB (index.html); texture pages are 1 file each |
| Total size | none stated | 383 MB |
| Build minutes | 3,000 a month, 20 minutes a build, 1 at a time | about 1-3 minutes a build (copying and cutting) plus the upload |
| Requests to static files | free, unlimited | |

Sources: developers.cloudflare.com/workers/platform/limits, /workers/static-assets/billing-and-limitations, /workers/ci-cd/builds/limits-and-pricing,
/changelog/post/2025-12-03-reusable-access-policies (one-click Access for workers.dev).

## Why the world texture is cut into pages there

Workers static assets answer a byte-range request with the whole file (200, no 206), as Cloudflare documents and as `wrangler dev` showed here.
The world texture packs (up to 14.7 MB each) are read by range on claude.ai, so on Cloudflare a phone would download whole packs. So
`build.js --cloudflare` cuts every pack into one file per page (`assets/maptex/<pack>/<offset>.webp`, 3,615 pages, a few KB to a few hundred
KB each) and sets `MTX_SPLIT` in the page, and the loader asks for one page file at a time. Same pictures, same bytes.

## Other differences from claude.ai

- `index.html` is a whole document there (claude.ai adds the document skeleton itself).
- three.js (the globe) still comes from cdnjs.cloudflare.com.
- Nothing else in the page depends on claude.ai (saves are in localStorage, as before; a new address means a fresh localStorage).

## Checks (before each Dev Build)

- `bash tools/mkpage.sh && node tools/split-golden.js 10 12345`: GOLDEN same.
- `node tools/build.js --cloudflare`: under 20,000 files, no file over 25 MiB.
- `npx wrangler dev` (the same asset server, locally) and `node .test/cf-check.js http://127.0.0.1:8788/ <out>` with `CF_LOCAL_THREE=1` in this
  container (cdnjs is not reachable here): desktop and phone, page errors, failed files, texture pages and Tripo sheets fetched, load times.
- The deployed address sits behind Access, which this container can't pass: the owner checks it on his phone.

## Deploy from GitHub Actions (11 Dec; replaces the dashboard's Git link)

Cloudflare's own GitHub link didn't work for this repo (its GitHub login is another account), so
`.github/workflows/devbuild-deploy.yml` deploys instead: on a push to `devbuild` (and from the "Run workflow"
button, once the file is also on the default branch) it builds with `node tools/build.js --cloudflare --quiet`
and runs `wrangler deploy`, using the repository secrets CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID
(set by the owner; never in the repo or a chat). The repo is public, so its Actions logs are public: the site's
address and any email are masked. After the deploy it checks the live site (cf-check.js, desktop and phone):
numbers as annotations on the run, screenshots on branch shots in cf-checks/<date>-<commit>/. Once Cloudflare
Access locks the site, the check sees the login and skips. Public repo: Actions minutes on GitHub's standard
runners are free.

## Access fix (11 Dec 12:20 UTC)
With Access turned on for workers.dev, the assets-only Worker still answered 200 with no login (seen from the owner's private window and from
the workflow's probe). Fix: `tools/cf-worker.js` runs first on every request (`assets.run_worker_first`), so Access applies; it also refuses
(403 "Locked") any request without Access's login token header. After the deploy the probe gets 302 to the Access login. Each request now
counts against the Workers Free 100,000 requests a day (a game load is about 150-250 requests).
Owner's finding (11 Dec): the Access application's scope was "Previews only"; switching it to "All traffic" made the login apply. The owner
kept the rule "Cloudflare account" (members of his Cloudflare account). Login confirmed by the owner in a fresh private window.
