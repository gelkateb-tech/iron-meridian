# Air landing rule (built 10 December 2026)

The owner's words (9 December, 12:32, part 7, verbatim):

> 7. STEP 2 ADDITION (with the job that parks aircraft on the Airbase, so landing logic is touched once)
> - Planes land on empty land. They must only land at an airbase, a city with an airfield, or a carrier, and go back to base after a patrol or a strike, like CoN.

## The rule as built

**Where aircraft may be.** A wing on the ground stands only at:
- an **Airbase** (level I or more) of its own nation or a friend's (an ally, or a nation that gives it right of passage). The game's
  "airfield" is the Airbase building, which can only be built in a city, so "a city with an airfield" means a city with an Airbase;
- **aboard a carrier** of its own nation;
- a wing made only of **swarm drones** may also stand in any own city (they fly from truck launchers; this was already the rule).

Nothing else: not open land, not a city without an Airbase, not the sea without a carrier.

**Missions.** Every mission takes off from the wing's base and flies back to it: strikes (the strike, one hour over the target, home),
patrols (12 hours on station, home), UAV watches, AWACS orbits and sea patrols. Return calls a wing home at any time. After landing it
rearms for 6 hours. This was already so; it is now also checked in a browser test.

**Rebase.** The Rebase button now arms its own order. With it armed, green rings mark every place in the wing's range where it may land.
A tap anywhere else is refused at once, with the reason as a message and in the wing's panel, for example "Nelidovo has no Airbase:
aircraft land only at an Airbase (yours or an ally's) or aboard your carrier." Other reasons: no carrier of yours there; not yours or an
ally's; enemy forces are there; it is already based there. A rebase in flight to an Airbase that is wrecked to nothing (or falls) on the
way turns back.

**When a base stops being one.**
- The base's city is captured, sold or lost, or the friendship with its holder ends: the wing moves to its nation's nearest own airbase,
  else its nearest own carrier; with neither it is lost on the ground (as before, but before it could also escape to any own city).
- Its carrier sinks: the same, to an airbase or another carrier, else lost (as before).
- The Airbase is wrecked to nothing (bombs, missiles, sabotage): the wing moves to its nation's nearest airbase or carrier, and its
  player is told. If the nation has no airbase and no carrier left anywhere, the wing waits on the ground in that city (its own city, never
  open land); it can then only rebase, and it moves on by itself as soon as an airbase or carrier of its nation exists again.
- A wing coming home to a base that has stopped being one lands at the nearest airbase or carrier instead (told), or in the same way waits
  in its own city.

**Old saves.** On load, any wing standing on open land, in a city without an Airbase or on the sea with no carrier moves to its nation's
nearest airbase or carrier (else waits in its nearest own city); the player gets one message ("N air wings moved to an airbase ...").
Old aircraft found outside a wing are put into a wing at a valid base the same way.

**The computer** follows the same rules: its orders go through the same checks, its forward moves and maintenance flights already went
only to airbases, and a wing of its whose base stops being one is moved the same way.

## Where it is

- `rules/air.js`: `airfieldOk`, `baseOk`, `nearestAirbase` (no more city fallback), `airHome`, `rehome`, `landWhy`, `landMigrate`;
  `airCheck` / `airMissionKind` (want `'rebase'`, the "can only rebase" refusal); `airTick` (idle check, rebase arrival, landing).
- `rules/economy.js` `wingsFlee`, `rules/territory.js` `terrMoveOut`, `rules/movement.js` `removeEmpty`: use `airHome`.
- `rules/state.js` `restore`: `landMigrate()` after `fixWings()`.
- `index.html`: the Rebase button (`cm-rebase`), its hint, the green rings, the refusal message, the map label, the wing panel's status
  and help text.
- Checks: `tools/headless.js` (`--invariants`: `wing-on-open-land`, `wing-off-airfield`; `--scenarios`: eight AIR LANDING checks),
  `.test/air-landing.js` (browser, desktop and phone).

## Open questions for the owner

1. Is "a city with an airfield" the Airbase building, or should some cities have a built-in airfield (for example capitals or big
   cities) without building an Airbase?
2. Swarm drones may still stand in any own city (truck launchers). Keep, or Airbase only?
3. A wing whose Airbase is wrecked moves at once to the nearest airbase, however far (as escapes already did). Should it instead need to
   be within its range, and otherwise be lost or stay grounded?
4. A wing with no airbase or carrier left anywhere: it now waits in its own city and can only rebase. Should it be lost instead?
5. When a base city is captured and the nation has no other airbase or carrier, the wing is lost (before, it escaped to any own city).
   Is that right?
6. Should an ally's Airbase still count as a base (it does now), and should a carrier have a limit on the wings it carries (it has none)?
