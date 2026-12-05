# Tacticalis: the videogame plan

Status: **proposal, 2026-11-30.** Superseded in part by `16-first-person.md` (2026-12-01), which takes the engine
and scope decision; the rules mapping, camera notes and content list below still stand. This is a separate effort with its own app. Nothing here is built, and
nothing here changes the tabletop app. The tabletop tracker remains the way to play Tacticalis now: the
videogame is a later product that links back to this one rather than replacing it.

## 1. What the game is

A first-person 'Mech simulation of a Tacticalis skirmish, with an optional third-person over-the-shoulder
camera. The player sits in a cockpit, fights a lance-scale engagement on one map, and the armour arcs,
weapon ratings, heat, ammunition and nerve resolve exactly as the tabletop rules do.

- **Primary camera: first person.** Eye point inside the cockpit, head-look, working MFDs, hands and
  controls in view at the edge of the frame. The cockpit is the interface; the HUD is diegetic where it can
  be.
- **Optional camera: third person over the shoulder.** A spring arm behind and slightly above the right
  shoulder, collision-aware, with the cockpit frame fading out. One key toggles it; both cameras share the
  same aim point and weapon convergence, so the choice is comfort and framing, not a different game.
- **Scale of the first release:** one map, two lances (four 'Mechs a side), one chassis per side, one
  scenario with a clear objective. A skirmish, not a campaign.

Why first person: the fiction is about being inside the machine — heat, cramped cockpit, a pilot's limited
view, damage that takes out a sensor rather than a health bar. Third person is there for players who cannot
read a first-person cockpit comfortably, and for showing off the model.

## 2. Relationship to the tabletop app

Two products, one rules core.

| Concern | Tabletop app (today) | Videogame (planned) |
| --- | --- | --- |
| Form | React pages on the archive site | Standalone desktop build (Steam first) |
| Play | Turn tracker, dice on the table | Real-time or phased simulation |
| Rules | `packages/family-ten-thousand-fleets/src/rules` | Same package, consumed headless |
| Data | Units, forces, play state in the device store | Imports an exported force file |
| Linking | A **Simulation** link and an export button | Reads the export; links back to the archive |

The rules must not be forked. The first engineering task is to lift the pure rules and data out of the
React package into a headless `tacticalis-core` package with no DOM, no storage, and no React. The tabletop
app keeps importing it; the game imports the same version. If a rule changes, both change.

Handoff is a JSON file, not an account: `{ version, force: { name, units: [UnitDesign…] }, scenario? }`.
The tabletop app already has every field. The game validates the file against the same schema and refuses a
version it does not know. A deep link (`tacticalis://force/<id>`) is a later convenience, not the first
mechanism.

## 3. Engine decision

The choice is deliberately left open until a two-week prototype answers one question: can the team get a
cockpit, a walking 'Mech and a hit that strips an arc right in the engine it can staff?

| Option | Fit | Cost | Risk |
| --- | --- | --- | --- |
| **Unreal 5** | Best out-of-box for large terrain, cockpit lighting, VFX and console/Steam delivery | C++/Blueprint team; heavy build; art budget | Small team may drown in the asset pipeline |
| **Godot 4** | Good enough visuals, small builds, C#/GDScript, easy modding | Weaker large-world and high-end lighting tooling | Fewer mech-sim references, more custom work |
| **Three.js / WebGPU + Rapier** | Reuses TypeScript and the rules package directly; ships in a browser and an Electron/Tauri shell | Visual ceiling and physics tuning are ours; large maps need streaming work | Perceived as a web game; controller support is extra |

Recommendation: prototype the cockpit and one walking 'Mech in **Unreal 5** and in **Three.js/WebGPU** for
two weeks each, then pick on measured results — frame time on the target machine, time to a convincing
cockpit, and how much of the rules package each consumes unchanged. Do not commit to an engine before that
gate. A web-first prototype is the cheaper way to prove the rules, but it is not automatically the shipping
engine.

## 4. Camera and controls

### First person

- Eye point at the pilot's seat; cockpit geometry per chassis class (light, medium, heavy, assault).
- Head-look ±100° yaw, ±60° pitch, recentring on release; a held freelook key for full look.
- Weapon convergence at the reticle; the reticle is the aim point for both cameras.
- Cockpit shake from footsteps, impacts and heat; toggle for comfort.
- MFDs: armour by arc, heat, battery, ammunition, target readout, lance status. Values come from the same
  counters the tabletop tracker uses.
- Damage is visible: cracked canopy, sparking panel, a dead MFD, a stuck leg. A sensor critical blanks the
  radar rather than subtracting hit points.

### Third person over the shoulder

- Spring arm 3.5–5 m behind, 0.6 m to the right, 1.4 m above the cockpit pivot.
- Collision probe pulls the camera in; never clip through terrain or another 'Mech.
- Cockpit interior fades out; the 'Mech model and its arc diagram stay readable.
- Toggle key (default `C`), also a setting: first person only, over-shoulder only, or toggle.
- Both cameras use the same FOV range (70–95°), same aim point, same input. No gameplay advantage either
  way.

Comfort options from day one: FOV slider, head-bob off, camera shake off, motion blur off, crosshair
options. First-person 'Mech games are a motion-sickness risk and the settings are not polish.

### Input

- Mouse and keyboard first; gamepad at the first playable; HOTAS as a stretch goal.
- Movement: walk/run, torso twist, jump jets, crouch, reverse. No third-person strafing camera tricks.
- Fire groups per arm and torso, chain fire, weapon convergence toggle.

## 5. Systems mapped to the rules

| Tabletop rule | In the game |
| --- | --- |
| Weapon rating vs facing AV | A hit that does not reach the facing's AV wears it by 0.1; a penetrating hit takes integrity and can crit |
| To-hit chart | The same band × Gunnery target numbers drive the reticle's hit chance and the shot resolution |
| Cluster hits | A missile hit rolls the cluster chart; the warheads that land are separate impacts and separate damage |
| Range bands in km | Sensor range and weapon range in metres on the map; band modifier applied at the actual distance |
| Heat and battery | Heat builds per weapon and movement; battery banks drain per shot; both on the MFD |
| Ammunition | Bins from `data/counters.ts`; one tonne per mount |
| Criticals | The same table: weapon, mobility, sensors, power, crew, catastrophic |
| Reaction | The opposing lance's opening behaviour, rolled before contact and shown to the player as intel |
| Morale | An enemy unit that breaks withdraws or surrenders; the player's lance can break too |
| Terrain | Cover, movement cost, line of sight, star lighting at night |
| Construction | The same mass budget and validation; imported units keep their tonnage and points |

### Missiles in the simulation

A missile lock shows the salvo's full damage, not a guaranteed number. On a hit the game rolls the same
cluster chart as the table: some warheads land, some miss, and the HUD reports "4 of 6 clusters" before the
damage number. The flight is rendered as visible sub-munitions so the player can see why a salvo underperformed;
the impacts are grouped by cluster, with the first cluster's sparks and the last cluster's smoke. Third person
shows the pattern around the target; first person shows the cockpit's cluster readout and the damage report.
The videogame must not roll its own separate damage: it calls the shared `rollCluster` and `toHitNumber`.

Real-time or phased is a design choice for the prototype, not a rule change. A phased mode (command,
movement, attack, end) is closer to the tabletop and easier to make legible; a real-time mode with pause is
more marketable. Prototype both in greybox before choosing.

## 6. Content the game needs

- **Cockpits:** four interiors (light to assault), with damage states.
- **'Mech exteriors:** at least four chassis with walk, run, torso twist, jump, hit reactions and a
  destroyed state. Modular parts are the only way a small team affords variants.
- **Maps:** one 2 × 2 km map at first: ridge country, a station yard, or the Snarl's edge. Terrain from the
  tabletop's terrain data; the art is new.
- **Arena set:** the environment list ch. 144 gives the Interstellar Dueling Federation — fights "across nine
  different arenas and dueling grounds, each a different environment" — as the second map family and the versus
  mode's content. One arena per map, one 'Mech each, and the tabletop's terrain and gravity rules decide the
  difference between them.
- **Weapons and VFX:** lasers, autocannon, missiles, PPC-equivalent, machine guns; muzzle, impact, smoke,
  sparks, cockpit hits.
- **Audio:** cockpit hum, footfalls by tonnage, weapon reports, alarms, comms chatter, a short score. No
  licensed music.
- **UI:** main menu, scenario brief, lance select, settings, pause, debrief, force import.
- **Animation:** walk cycles are the long pole; buy or contract them rather than hand-keying four chassis.

Everything is new art. Nothing from BattleTech, and nothing from the 10KF reference captures, ships in the
game. Art contracts must grant the archive the licence the tabletop `NOTICE.md` records.

## 7. Milestones

| Milestone | Scope | Exit criteria | Rough effort |
| --- | --- | --- | --- |
| M0 Rules core | Headless `tacticalis-core`, shared schema, force import | A Node script resolves a full skirmish with the same results as the tabletop tests | 2–3 weeks |
| M1 Greybox | One map, one 'Mech, walk/run/twist, both cameras, one weapon | 60 fps on the target machine; cockpit readable; third-person collision clean | 4–6 weeks |
| M2 Vertical slice | Four 'Mechs, armour arcs, heat, ammo, crits, one scenario, win/lose | A full skirmish is playable start to finish; rules match the tabletop on a scripted replay | 8–12 weeks |
| M3 Alpha | Enemy AI, lance commands, three scenarios, save/load, settings | A player who has not read the rules can finish a scenario | 12–16 weeks |
| M4 Beta | Content complete, performance, controller, accessibility, localisation | No blocker bugs; stable frame time; cockpit comfort options | 8–12 weeks |
| M5 Release | Store page, build pipeline, support plan | Signed build, known-issues list, archive link live | 4–6 weeks |

These are person-weeks for a small team, not a promise. The honest total for a four-chassis, three-scenario
first release is 9–15 months with two to four people and contracted art.

## 8. Multiplayer and later

Not in the first release. If co-op comes, it is server-authoritative with the rules core running on the
server; the client sends input, not results. A versus mode is a separate design and a separate balance
pass. Ch. 144 gives that mode its canon shape — a ranked, one-on-one circuit across nine environments, with a
purse and fourth-generation prizes — which is a content and rules question rather than a networking one, and
the second thing to prototype after the engine gate. VR is a later experiment, not a launch requirement: the
cockpit suits it, but comfort and performance budgets are different.

## 9. What "linked to this one" means

- A **Simulation** link on the Tacticalis home and Play pages, labelled honestly as in development.
- **Export force**: the tabletop app writes the JSON described in §2; the game imports it.
- **Back to the archive**: the game's debrief links to the unit sheet and the after-action record on the
  site, so a table can carry the result back.
- No shared account, no cloud save, no telemetry in the first release. The archive stays a static site.

## 10. Risks and decisions

1. **Engine and staffing.** The two-week prototype is the gate; do not start art production before it.
2. **Scope.** Four chassis, one map and three scenarios is already a large first release. Resist a campaign.
3. **Art cost.** Cockpits and walk cycles are the two biggest line items. Budget them first.
4. **Rules drift.** One shared package and a replay test that compares the game's results with the
   tabletop's are the guard. A second implementation of the damage rules is the failure mode.
5. **Licensing.** The 10KF package is proprietary; the game inherits that. No BattleTech assets, names or
   stats, and no shipping of internal reference docs.
6. **Comfort.** First-person cockpit play needs the comfort settings at M1, not at beta.
7. **Camera parity.** Third person must not become the competitive view; same aim, same information.

The first decision to take is the engine gate. Everything else waits on it.
