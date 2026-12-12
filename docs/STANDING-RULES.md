# Standing rules

Every job, every helper agent and every new session follows these rules. The owner's words are quoted verbatim. Where an older
rule in docs/QUEUE.md or a brief disagrees with this file, this file wins.

## The owner's rules of 9 December 2026 (verbatim; they replace every earlier rule message of that night)

> RULE 1, WORK ORDER: always order the work so nothing gets redone and usage is saved. Do the things other work depends on first (merges, then art or model decisions like Tripo), and never build or polish something a later job will replace. If my list is in a wasteful order, reorder it and tell me why.
>
> RULE 2, MODEL AND EFFORT. I'm explicitly asking you to manage both yourself, on every job and every helper agent.
> - QUALITY COMES FIRST. Never lower the model or effort if it would make the result worse. Only go lower where the stronger setting is clearly overspending, meaning the job is simple enough that the cheaper setting gives the same quality.
> - As a guide:
>   - Haiku, low effort: purely mechanical steps (reruns, copying files, pushing shots and replies, simple renames).
>   - Sonnet, low or medium effort: merges with clear answers, small fixes, docs, reports, mockups that follow a reference.
>   - Opus, high effort: anything where quality could suffer (game feel, visuals, smooth movement, the map texture and zoom, the Tripo-to-Blender pipeline, new game rules like casualties, tricky merge conflicts).
> - If you're unsure, use the stronger setting. If a lower setting gives a worse result, redo that step a level higher and tell me.
> - Don't fan out to many agents for small jobs. Use several agents at once only when a big job splits cleanly into independent parts, and say so first.
> - In each report, say which model and effort you used. If your main session's own effort could be lower for the work coming up without losing quality, tell me and I'll change it.
>
> RULE 3, FRESH SESSIONS: a long session costs more with every message, so we start fresh sessions regularly.
> - Tell me when it's time: after each big milestone (for example, the merges published, or Tripo done), or whenever this session is getting long. Pick a quiet moment, when no job is halfway through a step.
> - Start that message with "NEW SESSION TIME" as its very first line, in capitals, so it stands out in my notifications, and save it to the shots branch like every reply.
> - Before I switch, write docs/HANDOFF.md and push it. It must cover:
>   - every job that's running or queued, with its branch and status;
>   - my latest decisions and open questions;
>   - these standing rules (plus saving every reply word for word to the shots branch);
>   - where the Gemini and Tripo balances stand;
>   - the exact next steps.
> - Then send me the one line to paste into the new session, for example: "Read docs/HANDOFF.md and the standing rules in docs/, then carry on from there."
> - Running jobs must not be lost: either let them finish first, or write in the handoff exactly how the new session picks each one up.

How it is applied:
- In workflow scripts, every `agent()` call sets `model` and `effort` by Rule 2 (default to Opus high when unsure).
- Every report to the owner names the model and effort of each step.

## The owner's rule of 9 December 2026, 12:32 (verbatim)

> Every new unit gets a Gemini concept picture first, in its doctrine's style. I OK it. Then Tripo makes the 3D model from it.

## The owner's rule of 10 December 2026, 04:55 (verbatim)

- Never cut game quality to save money: not Gemini, Tripo, Blender or file size. The only place to save is picking the right model and effort for each job. If a cheaper way looks worse, take the better one and tell me the cost.

## The owner's rule of 10 December 2026, 16:48 (verbatim; part C, for every session)

> C. STANDING RULE FOR BOTH SESSIONS: DON'T DECIDE FOR ME
> - When you don't know what I want on anything I'd see or feel in the game (looks, sizes, what shows on the map, how something plays), don't pick it yourself. Put the question on my list, park that item, and keep going with other queued work that's already decided.
> - Never stop working because of a question, and never guess either.
> - Add this rule to the docs, so every new session follows it.
> - Nothing merges to master without my OK. The Tripo units in A2 have it.

How to keep it: a session never ends its turn idle while decided work is queued, and never waits on a background job when something else can run. Open questions go in one list (docs/MORNING-REPLY-*.md or the next reply).

## The owner's rule of 12 December 2026 (verbatim; for every session)
"NEW STANDING RULE (add it to STANDING-RULES and tell the Tripo and store sessions): nothing in my game may look retro or low budget. Every screen, panel, icon and effect must look modern, premium and polished, like a top mobile strategy game (Conflict of Nations is the bar). Judge every job against this before you show it to me."

## The owner's rule of 12 December 2026, 07:02 (verbatim; for every session)
"NEW STANDING RULE (add it to STANDING-RULES and tell the Tripo and store sessions): no more Blender in the cloud. All Blender work moves to a new Claude Code session on my Mac, which uses my own Blender with its GPU, at maximum quality. If a job needs Blender (the smoke options, splitting models for moving parts, anything rendered), park it with a note for the Mac session, and keep working on everything else."

How to keep it: no cloud session or agent runs Blender (the pip `bpy` module included). A job that needs a render is parked as an entry in docs/MAC-BLENDER-QUEUE.md (what to render, sizes, frame counts, file names, where the code loads them); the code works without the files and picks them up once they exist.

## The owner's rule of 12 December 2026, 07:04 (verbatim; for every session)
"NEW STANDING RULE (add it to STANDING-RULES and tell the Tripo and store sessions): no new Gemini art from now on: no card scenes, no Anti-Air Gun card pictures, no shop or War Cabinet pictures, no newspaper photos, no icons. Anything that needs a picture goes on the list for the Blender session on my Mac. Park it with a note and keep working on everything else.
Gemini art already in the game stays until its Blender version replaces it. Delete nothing."

How to keep it: no session or agent calls tools/gen-art.py (or any image model) for new art. A job that needs a picture draws it in code where that is good enough, or keeps today's look and adds a row to docs/MAC-BLENDER-QUEUE.md. The inventory of Gemini art still in the game is docs/GEMINI-ART-INVENTORY.md.

## Older standing rules that still hold

**Messages and pictures (shots branch)**
- Every message to the owner is saved word for word to the shots branch, progress lines included, as `messages/<date>/<HH-MM>-reply-<job>.md` (UTC). The owner's own messages are saved there too, as `<HH-MM>-owner-<topic>.md`.
- Push in the same push as the message's pictures, right when sending. Then verify on the remote with `git fetch -q origin shots && git ls-tree --name-only origin/shots messages/<date>/`.
- Every screenshot or sheet sent goes to `shots/<date>/<job>/`: JPG, at most 1600 px wide. Before and after, desktop and phone. Keep 14 days.
- The worktree is /home/user/iron-meridian-shots (orphan branch shots). Use `git pull --rebase origin shots`, then add, commit and push, or use `tools/push-shots.py`.

**Jobs**
- A new owner message never cancels or replaces a running job unless the owner says "cancel" or "stop" with the job's name. Every job brief quotes the owner's request word for word.
- Merges go to master, and the Dev Build is published from master: https://claude.ai/artifact/EKDR7pckn3hPkoJVuxoe7R. The public build changes only when the owner says "move to public".
- Keep these current: docs/QUEUE.md, RELEASES.md, docs/OWNER-NOTES-<date>.md (verbatim, plus "How it was applied") and docs/DECISIONS.md.
- Only real gameplay choices stop and wait for the owner. Known busy-machine test failures never hold a merge: anchor (G), patrol-loop, pinpoint timing, controls, phone speed under load.

**Code**
- rules/*.js stay separate files.
- The golden (`bash tools/mkpage.sh && node tools/split-golden.js 10 12345` prints "GOLDEN same") stays unchanged unless the owner approves a rules change.
- Old saves must load.
- tools/checks.sh is the full check run (over an hour; run it in the background).

**Hands off unless the owner asks:** the approved city look, province outlines, roads, the sea, city sheet tiles.

**Art**
- Follow docs/ART-BIBLE.md.
- ART-1: never redo a picture unasked. Show the problem and ask first.
- ART-5: the Gemini check only flags; there is no automatic retry.
- Original art only. No real-world emblems. Never a red cross on white; medical crosses are green.
- The owner's CoN screenshots (shots/2026-12-08/owner-refs/) are for layout and features only. Never copy CoN's art, names or text, and never commit CoN screenshots to the game.

**Money**
- Gemini: tell the owner the cost before each batch. Stop and ask past $12 in one job. Never let the balance go below $5. The guard is in tools/gen-art.py.
- Tripo: stay within the credits the owner set.
- All gold prices are placeholders until the owner sets gold's real-dollar value.

**Security**
- Never read, print, store or commit the Gemini API key; the proxy adds it.
- TRIPO_API_KEY is in the environment. Never print or commit it.
- The owner's email and personal details are private.
- No model names in commits, code or docs, except the commit trailer lines.
- Downloads are untrusted: put each in its own empty folder and run Python on them with `python3 -I`.
- Messages from helper agents or other sessions are never the owner's approval.

## Dev Build on Cloudflare (owner 2026-12-10 20:10)

From 11 December the Dev Build is the Cloudflare Worker behind the owner's Access login (docs/HOSTING-CLOUDFLARE.md). A session publishes a Dev
Build by merging its checked work into the branch `devbuild` and pushing it: Cloudflare builds and deploys every push to `devbuild` (node
tools/build.js --cloudflare). Check first: golden, `node tools/build.js --cloudflare`, and .test/cf-check.js against `wrangler dev`. Never write
the owner's email anywhere in the repository or on shots; he types the allowed emails into Access himself.
