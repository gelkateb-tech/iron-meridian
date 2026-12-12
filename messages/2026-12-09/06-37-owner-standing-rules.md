STANDING RULES (this replaces every rule message I sent tonight; save all of it in docs/ so every job and every new session follows it):

RULE 1, WORK ORDER: always order the work so nothing gets redone and usage is saved. Do the things other work depends on first (merges, then art or model decisions like Tripo), and never build or polish something a later job will replace. If my list is in a wasteful order, reorder it and tell me why.

RULE 2, MODEL AND EFFORT. I'm explicitly asking you to manage both yourself, on every job and every helper agent.
- QUALITY COMES FIRST. Never lower the model or effort if it would make the result worse. Only go lower where the stronger setting is clearly overspending, meaning the job is simple enough that the cheaper setting gives the same quality.
- As a guide:
  - Haiku, low effort: purely mechanical steps (reruns, copying files, pushing shots and replies, simple renames).
  - Sonnet, low or medium effort: merges with clear answers, small fixes, docs, reports, mockups that follow a reference.
  - Opus, high effort: anything where quality could suffer (game feel, visuals, smooth movement, the map texture and zoom, the Tripo-to-Blender pipeline, new game rules like casualties, tricky merge conflicts).
- If you're unsure, use the stronger setting. If a lower setting gives a worse result, redo that step a level higher and tell me.
- Don't fan out to many agents for small jobs. Use several agents at once only when a big job splits cleanly into independent parts, and say so first.
- In each report, say which model and effort you used. If your main session's own effort could be lower for the work coming up without losing quality, tell me and I'll change it.

RULE 3, FRESH SESSIONS: a long session costs more with every message, so we start fresh sessions regularly.
- Tell me when it's time: after each big milestone (for example, the merges published, or Tripo done), or whenever this session is getting long. Pick a quiet moment, when no job is halfway through a step.
- Start that message with "NEW SESSION TIME" as its very first line, in capitals, so it stands out in my notifications, and save it to the shots branch like every reply.
- Before I switch, write docs/HANDOFF.md and push it. It must cover:
  - every job that's running or queued, with its branch and status;
  - my latest decisions and open questions;
  - these standing rules (plus saving every reply word for word to the shots branch);
  - where the Gemini and Tripo balances stand;
  - the exact next steps.
- Then send me the one line to paste into the new session, for example: "Read docs/HANDOFF.md and the standing rules in docs/, then carry on from there."
- Running jobs must not be lost: either let them finish first, or write in the handoff exactly how the new session picks each one up.
