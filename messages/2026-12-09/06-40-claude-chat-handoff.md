# Iron Meridian: handoff for a fresh Claude chat (9 December 2026, 01:40 New York)

I'm Ghali. I'm building "Iron Meridian" (working subtitle dropped), a browser and phone strategy game modelled on Conflict of Nations (CoN). Claude Code builds it in cloud sessions. Your job in this chat:
- review the repo and the shots branch;
- sum up Claude Code's messages;
- turn my notes into paste-ready Claude Code blocks;
- answer design questions;
- keep my usage low.

## How I work with you
- Short answers. Share better options without being asked.
- Blocks: always ONE complete block that covers every line of my notes. Send it with SendUserMessage, with nothing before the code fence. If I add something before pasting, resend the whole block. If I've already pasted, I'll ask for a small separate add-on.
- "update" = fetch the shots branch, read Claude Code's newest replies (messages/<date>/<HH-MM>-reply-<job>.md) and pictures (shots/<date>/<job>/), and sum them up. Check first for a reply starting "NEW SESSION TIME".
- Fetch with an explicit refspec, or you'll read a stale copy: `git fetch origin '+refs/heads/shots:refs/remotes/origin/shots'`.
- I can upload pictures to the shots branch for Claude Code (shots/<date>/owner-refs/), then verify on the remote. Commit trailer: Co-Authored-By plus the Claude-Session line from the system reminder.
- Remind me to attach screenshots in Claude Code if a block needs pictures I haven't uploaded.
- Dev Build first; nothing merges without my OK; "move to public" only when I say.
- Standing rules for both you and Claude Code:
  - order work so nothing gets redone;
  - pick the model and effort per job, quality first, lower only where it's clearly overspending;
  - fresh sessions with a handoff.

## Repo
- gelkateb-tech/iron-meridian.
  - master: the game.
  - shots: an orphan branch for pictures and messages; never merged.
  - Job branches per task.
- Dev Build artifact: https://claude.ai/artifact/EKDR7pckn3hPkoJVuxoe7R. Last published v82 (4 December). v83 is coming from the merges.
- docs/QUEUE.md (status), docs/OWNER-NOTES-<date>.md, docs/DECISIONS.md, docs/GOLD.md (proposals-1202), docs/ONLINE-SERVER.md (lobby branch).

## What's happening right now
1. Merges started 9 December, 04:49 UTC, in one new Dev Build, in this order:
   - art-picks (with quick fixes B2-B8), then c14-g2 glossy icons;
   - lobby (War Cabinet);
   - xp-build;
   - replays;
   - art-buildings-1 and -2 (levels 1-5);
   - aa-job2 (Air Superiority Fighter, Mobile AA Gun);
   - merc-build.
   Not merged: tripo-test, xp-insignia, aa-job3.
2. Pasted in Claude Code, in this order:
   - the big "OWNER LIST, 9 DECEMBER" block (parts A-H), saved verbatim on shots as messages/2026-12-09/04-47-*;
   - the add-on with the ranked work order;
   - the STANDING RULES block.
3. The work order after the merges:
   - Step 1: darker enemy red and tap-again to deselect; the map texture upgrade and zoom (one job, 2-3 options: Blender, Gemini or a mix, tested around Ankara); Tripo; name and logo; coalition flags; casualty counting.
   - Step 2: smooth movement; infantry in its vehicle (Tripo only); the bases with aircraft and ships removed, then aircraft parked on the Airbase; rank insignia, then the 3 celebration styles; city textures (Ankara A), then damaged cities; cargo ships shown by default.
   - Step 3: screens (Diplomacy live list, coalition screens, newspaper and articles, Social, search, Contact Support, Administration building screen).
   - Step 4: proposals only (globe view and turning loading globe, satellites as a paid unit, stealth, elite units, daily login rewards).
   - Any time: the anti-cheat recap, and the Intel check.

## Key decisions
- Name: "Iron Meridian". A quick search found no game, app or trademark with that name. "World War III" is too close to CoN's subtitle. Do a proper USPTO and app store check before launch.
- Tripo answers:
  - Tripo for vehicles.
  - Remake the soldier with his rifle away from his body.
  - One clear colour per doctrine.
  - Normal quality, not HD.
  - Free camouflage per doctrine.
  - Fixed turrets, with a rotor blur we draw.
  - Soldiers: one model, recoloured per doctrine. Vehicles: one model per doctrine.
  - Infantry: 3 soldiers who ride in a transport while moving and get out to stand or fight, with the vehicle parked behind them.
  - Full roster estimate: about $36 normal, $72 HD. Wait for my OK.
- XP:
  - About 800 XP per 30-day game, using CoN's 30-rank table.
  - +100 XP to each coalition winner, +300 for a solo win.
  - Building XP is kept (about 11%).
  - Insignia: bronze for ranks 1-4, then silver, gold, gold on ruby, platinum with more blue, diamond, and the apex. Make them sharper. Commander-in-Chief must be the most impressive.
- Victory screen: full-screen celebration that's "addictive like a slot machine but not looking like one":
  - a steel ammo-counter gold roll;
  - an XP burst;
  - a rank reveal from an opening case;
  - DECISIVE or TOTAL VICTORY banners.
  - Amounts are fixed, never random. 3 styles to pick from.
- War Cabinet (subscription): $7.99 / $11.99 / $23.99 / $39.99.
  - Free: Default and Hold fire.
  - Paid: Aggressive (only enemies already at war), Offensive, Return Fire, and "Shoot on Sight" (can start wars).
- Newspaper:
  - Casualties are the key part: men per unit, wounded count, the total never drops.
  - Rankings: trending cities, largest economies, most notorious (last 4 days: wars started x2 + wars in + morale damage).
  - Player articles: the 1st free, the 2nd and 3rd at 100 gold, then 150.
- Daily free gold 100 (placeholder).
- Diplomacy:
  - The live list, with 7 sorts.
  - The coalition screens, with new Gemini coalition flags.
  - Apply greys out at 5/5.
- Sea: waves stay still with Battery saver on.

## Waiting on me
- Gold's real-dollar value. CoN is about 1,400 gold per $1; our old plan was about 120. This blocks gold packs, victory gold, daily gold and article prices.
- My 15 CoN screenshots (newspaper, rankings, Diplomacy, coalitions, Social, search, Contact Support) only reached the voice call. Attach them in chat so they can go to shots/2026-12-08/owner-refs/.
- Merge OKs as reports come in.

## Balances
- Gemini: about $16.68 before the queued jobs.
- Tripo API: 335 credits left.

## Other
- Blender (5.3 plus the MCP add-on) runs on my Mac and is used from a separate "blender" chat. Blender to-do doc: https://claude.ai/artifact/HSoyTjt9QTZQFhP6iUDYw7
- The /watch skill works in the "Improving Iron Meridian visuals" chat.
- I turned Ultra code off in Claude Code to save usage. Turn it on only for big jobs that split cleanly.
