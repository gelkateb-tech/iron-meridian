# Hosting the HD unit roster: proposal (10 December 2026)

Owner, 10 December 05:55: "Keep the roster at full quality. Propose the best way to host the unit sheets (a second host or the phone app):
setup, cost, and load speed on phone. I decide before the roster goes into a Dev Build."

## The short answer

**Recommended: a second Dev Build home on Cloudflare Pages, carrying the whole game with the full roster (the phone app as a web app
you can add to the home screen). Free, no size problem, and fast on phones. The claude.ai Dev Build stays as it is, with today's units.**

The roster cannot go into the claude.ai Dev Build, and a claude.ai Dev Build cannot borrow the sheets from a second host either (below).
So whichever host takes the roster has to serve the game too.

## Why the claude.ai Dev Build can't take the roster

- **Size:** one version holds at most 256 MB. The full roster is about 450 MB (every frame, every size, every doctrine: about
  3.7-4.2 MB a vehicle model, measured on the Tripo session's sheets).
- **No second host:** a claude.ai page runs under a strict security policy. It loads pictures only from its own files (and data:/blob:
  pictures made inside the page), and it may not fetch from any other site. A picture on R2, a CDN or anywhere else simply does
  not load, with no error. Splitting the roster over several Dev Build versions doesn't work either: a page reads only its own files.
- The only way round would be to smuggle the pictures inside script files on a public code CDN (the one kind of outside file the
  policy allows). That is a misuse of that CDN and would put all the art in public. Not proposed.

## The options

| | A. Cloudflare Pages (recommended) | B. Netlify (the phone-app job already queued) | C. claude.ai Dev Build + second host (R2 etc.) |
|---|---|---|---|
| Works with the full roster | yes | yes | **no** (the page can't load outside pictures) |
| Cost | **$0**: static files and bandwidth are unlimited on the free plan | $0 up to 300 credits a month; bandwidth is 20 credits a GB, so about 15 GB a month in all, then the site pauses until the next month, or $9 a month for 1,000 credits (about 50 GB) | storage would be about $0.01 a month on R2 (free under 10 GB), but it can't be used |
| Limits that matter | 20,000 files a site, 25 MiB a file (the biggest sheet is 2.3 MB; the roster is about 1,000 files) | none that bite at our size | n/a |
| Phone speed | Cloudflare's CDN, HTTP/2, files cached by name for a year, plus an offline cache in the page | Netlify's CDN, the same caching | n/a |
| Private | the link is unlisted; to lock it, Cloudflare Access in front (free for up to 50 people, login by email code) | the link is unlisted; a password is a paid feature | n/a |
| Setup for you | a free Cloudflare account and one API token (5 minutes, steps below) | a Netlify account and a token | n/a |

Prices: [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/), [Pages pricing](https://developers.cloudflare.com/pages/functions/pricing/)
(static requests free and unlimited), [R2 pricing](https://developers.cloudflare.com/r2/pricing/),
[Netlify credit plans](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/),
[Netlify April 2026 rates](https://www.netlify.com/changelog/2026-04-14-pricing-updates-april-2026/). Checked 10 December 2026; prices change, so
check again before you sign up. Cloudflare's terms bar using Pages mainly to serve big files (like a video host): a game whose pictures
are part of the page is normal use.

## Load speed on a phone (measured)

The same 10 unit types a busy screen might show (tanks, IFVs, artillery, soldiers, a jet, a frigate; two doctrines mixed), sharp phone
sheets (-hi), served by a local web server to an emulated iPhone 14 Pro with the phone's network and a 4x slower processor. Time =
download and unpack of all 10 together. Sizes: -d smallest (far zoom) to -a biggest (close in).

| Network | far (-d), 1.5 MB | -c, 2.3 MB | -b, 9.5 MB | close (-a), 13.9 MB | the single biggest sheet |
|---|---|---|---|---|---|
| slow 4G (1.6 Mbps, 150 ms) | 7.9 s | 12.4 s | 50 s | 73 s | 11.8 s |
| fast 4G (9 Mbps, 60 ms) | 1.5 s | 2.3 s | 9.1 s | 13.3 s | 2.5 s |
| good 4G/5G (50 Mbps, 30 ms) | 0.3 s | 0.5 s | 1.8 s | 2.7 s | 0.7 s |

What this means in play, with the loading rules I'd build in (the same on either host):

- **Only what's on screen, smallest first.** The game loads a unit's sheet for the zoom it's shown at, when it first comes on screen,
  and the far sizes first. Until a sheet arrives the unit shows today's picture (no blank units, no waiting screen).
- **Fetched ahead.** While you play, the sizes one zoom step in and out are fetched quietly in the background.
- **Kept on the phone.** Every sheet is kept in the page's offline cache after its first download, so the second game, and every
  game after it, starts with no waiting at all. A new Dev Build only downloads the sheets that changed.
- **Close-in sheets are big** (about 1.4 MB a unit type). On a slow connection, zooming right in on a new unit type for the first time
  takes a few seconds before its sharp picture replaces the stand-in. On normal 4G it's about a second.
- The phone keeps only the sheets in view unpacked, so memory stays as the Tripo session measured.

(These numbers were measured on this cloud machine while it was also rendering, so the phone emulation is if anything a little slow.
Real-network latency to a CDN is usually lower than the 60-150 ms used here.)

## Setup if you pick A (Cloudflare Pages)

1. Make a free account at dash.cloudflare.com (any email).
2. My Profile, API Tokens, Create Token, "Edit Cloudflare Workers" template (it covers Pages), or a custom token with
   Account, Cloudflare Pages, Edit. Copy the token and the Account ID (on the account's home page).
3. Give them to me through the secure form I'll open in this session (the token is never pasted in chat; it is stored on the
   environment and added to requests to api.cloudflare.com only).
4. I make the project, publish the Dev Build there with Cloudflare's own command-line tool, and send you the link
   (iron-meridian-dev.pages.dev or similar). Each Dev Build also gets its own fixed link, so older ones stay openable.
5. Optional: Cloudflare Access in front, so only the emails you list can open it.

Nothing merges to master for this; it's a second place the Dev Build is published. Your decisions: **A, B or something else**, and
whether to lock it with a login (Access) or keep it as an unlisted link.
