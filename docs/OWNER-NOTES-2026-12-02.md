# Owner answers and notes, 2026-12-02 (verbatim)

> OWNER ANSWERS AND NOTES 2026-12-02 (Opus). Everything from me today, in one message.
>
> A. MOVING SEA: I OK the look in the film. Merge it once the speed round passes its checks.
>
> B. FABLE POLISH: OK to merge, with these changes first:
> 1. Battle glow: clearly weaker on phones at night.
> 2. War declared: put back the old war warning exactly as it was. The red edge pulse can stay.
> 3. Victory and Defeat: keep the Defeat screen (round 2 version), but remove the achievements from both the Victory and the Defeat screens.
> 4. Unit shake: on each damage tick the units shake with a retro feel. Remove it for all units.
> 5. "FORCE LOST" and "BATTLE WON" stay. Fix the three small open issues too (Paused plate, VICTORY line wrapping on phones).
> Then merge, with the usual checks.
>
> C. MY PICKS ON THE ART OPTIONS AND PROPOSALS
> 1. Aircraft and artillery icons: option B.
> 2. Local Industry: one look for every resource. The bubble on top shows which resource it produces. I didn't like any of the designs: make one building as good as any other building in the game, with Gemini, for all 3 levels.
> 3. Take out the capital markers.
> 4. Gold: a Gemini icon similar in style to the iron icon.
> 5. Gold uses (check what we already have): speed things up, buy resources without the market, and heal units in 10% steps.
> 6. Bottom bar icons: option B.
> 7. Right rail (C13): option C, centred better (a bit higher).
> 8. Resource and manpower icons (C14): make them with Gemini, if you haven't. After I pick one, match the gold icon to the new style.
> 9. Market style (C15): option B.
> 10. Research screen (C16): option B, but the planes sticking out of their boxes isn't what my CoN reference looks like. Keep every picture inside its box.
> Still open from the proposals: city bubbles and victory points. Send those again for my answer.
>
> D. NEW NOTES
> 1. Province outlines: add a switch in Options/Settings to show or hide them. On by default.
> 2. Mercenary units (proposal with numbers first, then wait for my OK):
> - A new building, the Mercenary Outpost. Mercenary units can only be made once you've built one.
> - Mercenaries cost manpower, and the outpost is expensive to build in cash and manpower.
> - Propose the mercenary units, their stats and costs, where the outpost can be built (city or province), its levels, and how the computer uses it.
> - It needs a Gemini design for the outpost and the units.
>
> Gemini: tell me the cost of each batch before making it. Screenshots on desktop and phone for everything, saved to the shots branch. Nothing else merges without my OK.

## How the jobs read it (2026-12-03)

- A: sea-motion merges after the speed round's checks pass (owner OK given).
- B: polish-final gets changes 3-5 (Defeat screen back from round 2, no achievements on Victory or Defeat, no unit shake on damage, verify the Paused plate and the VICTORY line), then merges with full checks (owner OK given). The camera shake for big blasts is a separate setting and is not touched.
- C picks in code (art-picks-1202, from quick-fixes-1130): C11 aircraft and artillery B, C12 B, C13 C higher, C15 B (font unchanged until the owner picks one), C16 B with every picture inside its box, capital markers removed, province outline switch (D1). C9 tanks and C10 jets were not picked: asked again.
- Gemini work waits for the owner's OK on each batch cost: C14 icons, the gold icon, Local Industry, the mercenary designs.
- D17 gold and D18 resource provinces are accepted with the changes above; D19 city bubbles and D20 victory points are re-sent; the mercenary proposal comes with numbers first.

## Owner answers, 2026-12-03 (verbatim)

> Answers:
> 1. Gemini: go on all three batches now (C14 resource and manpower icons, gold in the iron style, Local Industry 3 levels). The gold match to my C14 pick comes later.
> 2. Tanks (C9) and jets in flight (C10): build option C for both.
> 3. Market font: send me 3 font options side by side in a picture, on the market and top bar, so I can pick.
> 4. Interceptor: it's being removed in the anti-air plan, so don't make an icon for it. If that job hasn't run yet, tell me where it stands.

How it was applied: the art-picks job was re-briefed (C9 C and C10 C added from art-opt-mapart; no Interceptor icon and no Interceptor contrail; a font sheet with fonts 2, 3 and 4 on the market and top bar). The Gemini batches run as one job (gemini-batches-1203, branch art-gemini-1203) inside the approved caps: gold $0.25, C14 $1.80, Local Industry $0.90. The anti-air plan (docs/ANTIAIR-SPEEDS-STACKS-PROPOSAL.md, questions 1-10, and docs/ANTIAIR-ADDENDUM.md, questions A1-A7) is a proposal waiting for the owner since 2026-11-28; nothing of it is built, so the Interceptor is still in the game.

## Owner answers, 2026-12-03, second message (verbatim)

> Answers to the 2 December proposals and the anti-air plan:
>
> PROPOSALS (your defaults, plus one change):
> 1. Mercenaries as proposed: yes. Also add a daily manpower upkeep for the outpost, so manpower still matters after day 20. Propose the number. And yes, the regular Mobile Anti-Air is still planned.
> 2. Gold healing: 3 taps a nation a day.
> 3. Command Pass and looks not bought with gold: right.
> 4. City bubbles: every city the same, no capital marker, victory points in the name: yes.
> 5. Victory points as proposed, with my 30-day playtest setting the final target: yes.
> 6. Gemini: yes to the mercenary pictures once the proposal is OK'd (at most $1.75). Send me one example of the optional research pictures before I decide on those.
>
> ANTI-AIR, SPEEDS AND STACKS (docs/ANTIAIR-SPEEDS-STACKS-PROPOSAL.md and docs/ANTIAIR-ADDENDUM.md): defaults on everything, with one change:
> - Don't refuse joining armies past 10. Allow it, with the Army Efficiency penalty from the addendum (A1), so going over 10 is possible but costly, as I asked. Show me in a table what 12, 15 and 20 units lose in damage and speed.
> Then queue the build. Interceptors become Air Superiority Fighters in old saves.

How it was applied:
- Mercenaries (docs/MERCENARIES.md on proposals-1202): questions 1-11 and 13-14 on their defaults; question 13 means Contract Air Defence's helicopter bonus drops from x4.0 to x3.0 once the regular Mobile Anti-Air exists. Question 12 becomes lever (a): an outpost manpower upkeep, proposed as 5k / 10k / 15k a day at level I / II / III (waiting for the owner's OK on the number). The mercenary build and its pictures (batch d, at most $1.75) start after that OK.
- Gold (docs/GOLD.md): healing 3 taps a nation a day; no Command Pass or looks for gold. D17 is accepted as proposed.
- D19 city bubbles and D20 victory points: accepted as proposed; the final victory-point target comes from the owner's 30-day playtest.
- Batch e (research cut-outs): one example picture first (about $0.05, at most $0.10), shown on the C16 B research screen, desktop and phone; the rest waits for the owner.
- Anti-air, speeds and stacks: main questions 1-8 and 10 and addendum questions A1-A7 on their defaults. Main question 9 (refuse a drag-join past 10) is replaced by the addendum's answer A1: no hard cap for players, the Army Efficiency penalty is the limit, the Merge button still packs into 10s, and the computer never goes over a limit. Old saves: every Interceptor becomes an Air Superiority Fighter. The build is queued (three jobs: stacks and speeds, Interceptor removal and Mobile Anti-Air, Missile Defence).

## Owner answers, 2026-12-03, third message (verbatim)

> 1. Mercenary upkeep 5k / 10k / 15k a day: OK. Start the mercenary build and its pictures.
> 2. Army Efficiency: too harsh. With these numbers, an army of 15 hits like 7.5 units and 20 hits like 3, so adding units makes an army weaker than 10. Change it so an army over the limit never hits harder than 10 units would (extra units add nothing), but never drops below that either: damage × 10/units (12 = −17%, 15 = −33%, 20 = −50%). Keep the speed loss as proposed. Same rule for ships and aircraft over 5. Send me the new table.

How it was applied:
- Mercenaries: the outpost manpower upkeep is 5k / 10k / 15k a day at level I / II / III. The mercenary build (docs/MERCENARIES.md defaults, question 12 = this upkeep, question 13 default) and Gemini batch d (at most $1.75, cost told before it runs) start in the next free job slot, after the running Gemini job, so the spending log stays in one place.
- Army Efficiency (replaces the addendum's damage curve and its 15% floor): damage factor = limit ÷ size for any army over its limit (land 10; ships, aircraft and troops at sea 5), with no floor, so an army over the limit always hits exactly like a full army of the limit. Speed stays as proposed: 1 − (size − limit) ÷ limit ÷ 2, at least 50%. Everything else in the addendum and the main proposal stays (no hard cap for players, the Merge button packs into 10s, the computer never goes over a limit, old saves split, Interceptor to ASF).

## Owner answers, 2026-12-03, fourth message (verbatim)

> Army Efficiency: good, but fix the side effect. A big army can't become a damage sponge. Apply the same efficiency to its defence too (like Conflict of Nations, where efficiency cuts both attack and defence), so an army over the limit also takes more damage: incoming damage × units/10 (or units/5 for ships, aircraft and troops at sea). That way an army of 20 both hits and survives like 10, and extra units add nothing at all. Rerun the November army-size tests, including 2 armies of 10 attacking 1 of 20 in a city, and show me the results.

How it was applied: Army Efficiency now cuts both ways. Over its limit a force deals damage × limit/size and takes damage × size/limit (per domain: land 10; ships, aircraft and troops at sea 5), in every place damage is taken (battles, ranged fire, air strikes all go through hurt() in rules/combat.js). Speed as before. The November stack-duel (tools/stack-duel.js, all 12 cases, seeds 4242, 1, 7, 99, 2026, 31337) was rerun on today's rules, the addendum curve, the attack-only rule and this rule; results sent to the owner.

## Owner answer, 2026-12-03 09:15 UTC (verbatim)

> c14 go with style 2 (glossy)

How it was applied:
- DECISIONS ART-8: the glossy `g2` icon set (money, iron, oil, materials, rare materials, electronics, manpower) becomes the default top-bar look.
- Queued as **C14 STYLE 2 INTO THE GAME**. The art-picks job (still running) rewrites the same icon code for the C12 bar B, so this job starts from the art-picks branch when that job ends and takes only the `g2` pictures from art-gemini-1203 (no gold, no Local Industry: those still wait for the owner).
- No new Gemini pictures. The gold icon re-match in Style 2 (batch b2, about $0.20, at most $0.30) still needs the gold pick (coins or ingot) and a go.

## Owner answers, 2026-12-03 09:48 UTC (verbatim)

> make a new gold icon matching my decision and show me

(09:17 UTC.) Applied: the coins and the ingot redrawn in Style 2 on art-gold-g2 (about $0.07); sheets on shots/2026-12-03/gold-g2.

> army base use B , gold ingot

How it was applied:
- DECISIONS ART-9: Army Base variation B is level 1; levels 2-5 are made from it next (job ARMY BASE LEVELS 2-5, about $0.19, at most $0.30), each grown from the level before, then shown on the Ankara map. Nothing merges without the owner's OK.
- The shadow direction (B is lit from the right, the city from the left) was not answered: B is kept as it is; mirroring all five levels stays a free option at cut-out time.
- DECISIONS ART-10: the Style 2 ingot is the gold icon; it goes in with the C14 Style 2 switch once gold is in the rules (D17). My note that the ingot shares the iron bar's shape at phone size was sent with the sheets.

## Owner answers, 2026-12-03 09:54 UTC (verbatim)

> Two changes:
> 1. Shadows: mirror B now, before levels 2 to 5 are built from it, so its light comes from the same side as the city buildings (top left). Every level then matches the city. If the job has already started, mirror all five at the end.
> 2. Gold icon: it can't be told from iron by colour alone. Keep the style, but give it its own shape at phone size, like a small stack of gold bars or bars with a stamped face and a soft shine. Show me it next to the iron icon at phone size.
> After I OK the Army Base levels, go on to the other buildings as in my all-buildings plan.

How it was applied:
1. The levels job had already started: level 2 was being drawn from the unmirrored B when the message came. So, as the owner allowed, all five levels are mirrored at the end (sources and cut-outs), then the sheets are made again.
2. Three Style 2 gold shapes on art-gold-g2 8f734dc (about $0.14): an upright bar with a stamped face (my pick), a 2x2 stack (flagged: asked for criss-cross, drawn parallel) and a stamped slab. Sheet: shots/2026-12-03/gold-shape/gold-shape-phone.jpg. ART-10 (the ingot) waits for the owner's new pick.
3. Other buildings after the Army Base OK: no "all-buildings plan" was found in the repo, the shots branch or this session's notes; the owner was asked to point to it or paste it.

## Owner answer, 2026-12-03 10:02 UTC (verbatim)

> b

How it was applied: the gold icon is shape B, the 2x2 stack of gold bars (res-gold-x.g2, ?opt14=g2&gold=4), as drawn. DECISIONS ART-10 updated. It goes in with C14 STYLE 2 INTO THE GAME, shown once gold is in the rules (D17).

