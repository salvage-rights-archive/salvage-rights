# Ten Thousand Fleets — tabletop game plan set

Status: **ruleset built, 2026-11-30**. The implemented rules are in
`packages/family-ten-thousand-fleets/RULES.md` and `src/rules/`: weapon rating against defensive
rating, and kilometre range bands. The repository wrapper is Apache-2.0 © Chris Fells and the Salvage
Rights Archive Team; this package and folder are proprietary and all rights reserved. David Niemitz owns
the setting, and Chris Fells leads the team that authored the rules and code.
This folder keeps the design record and the earlier buy-in questions; where the two differ, the built
ruleset and its tests are the authority.

## Why this shape

The source material is fiction-first. David designed 'Mechs and weapons to read well on the page, not
to fit an existing game, and the story already contains a miniatures game — _Tacticalis_ — that
cadets play with painted figures, force lists, and named rules such as Deep Strike (ch. 103 and 107).
That gives us a strong frame: build **Tacticalis as the tabletop game of Ten Thousand Fleets**, with
two play scales that share one core engine:

- **Ground**: 'Mechs, infantry, vehicles, VTOLs, and air support on a hex map.
- **Space**: zero-G 'Mechs, small craft, and warships, from dogfights to fleet actions.

One construction system covers every unit class the request names: 'Mechs (ground and zero-G),
infantry, ground vehicles, air vehicles, warships, and other spacecraft.

## The four decisions we need from David

1. **Permission and credit.** May we publish a derivative tabletop game and app under the Ten
   Thousand Fleets name, and how should he be credited? The working title is _Tacticalis_; that name
   is his to keep or change.
2. **Canon numbers.** We can derive a playable AP/AV and range model from his notes, but we need his
   sign-off on the weapon and armor tables before they become "official."
3. **Missing classes.** The workbook covers 15 'Mech variants. Infantry, ground vehicles, VTOLs,
   small craft, and warships have story evidence but no stat tables. Does he want to supply those,
   review our drafts, or leave them to us?
4. **Scope of the first release.** A skirmish box (a lance per side) is the fastest path to a
   playable game. A combined-arms or fleet box is more faithful to the fiction but roughly doubles
   the first release.

## Reading order

| File                                                       | What it decides                                                                                                                                                                             |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`01-game-design.md`](01-game-design.md)                   | Core dice engine, ground and space play, damage, force organisation, scenarios                                                                                                              |
| [`02-unit-construction.md`](02-unit-construction.md)       | Mass-based construction for 'Mechs, infantry, vehicles, air, and spacecraft; validation; points                                                                                             |
| [`03-delivery-plan.md`](03-delivery-plan.md)               | Phases, app integration, data model, playtest plan, risks, and the full question list for David                                                                                             |
| [`04-terrain-and-maps.md`](04-terrain-and-maps.md)         | Map tiles: terrain, cover, scale, and star lighting                                                                                                                                         |
| [`05-pilots-and-crew.md`](05-pilots-and-crew.md)           | Pilot records: races, psychics, cybernetics, optional RPG                                                                                                                                   |
| [`species/`](species/)                                     | One reference note per people — human, Torean, Alu'kan, LeShaii: body, language, society, faith, craft, and table hooks. Provenance and licence in [`species/README.md`](species/README.md) |
| [`06-threats.md`](06-threats.md)                           | Enemies: the Na'xir swarm and hive ships, death root, the entity, the Singularity, the Black Raptor Fleet, and their proposed rules                                                         |
| [`07-equipment.md`](07-equipment.md)                       | Equipment found in the story: personnel, mech, ship, body work and drugs, the record each one now has, and the optional module that can switch it off (§12)                                 |
| [`08-rpg.md`](08-rpg.md)                                   | The roleplaying game: human baseline, racial modifiers, derived figures, skills, backgrounds, campaign, combat, bestiary and codex, and what is not built yet                               |
| [`09-manufacturers.md`](09-manufacturers.md)               | The houses: Broadleaf Arms, Centauran Optics, IMT, Thermic Labs, Kotetsu Sonics, Astra Labs, RSiNC, and the Singularity megacorps                                                           |
| [`10-commentary.md`](10-commentary.md)                     | Reader commentary and David's rulings across 6,414 Royal Road comments, and what they imply for scenarios, technology and the cast                                                          |
| [`11-setting-reference.md`](11-setting-reference.md)       | Worlds, polities, houses, honours, fleets and AI: the pick-list for scenario tables and RPG backgrounds, with chapter citations                                                             |
| [`12-units-and-formations.md`](12-units-and-formations.md) | The order of battle: the ch. 103 squad/platoon/wing chart, fleets, named 'Mech squads, imperial and house guards, and named ships                                                           |
| [`13-flora-and-fauna.md`](13-flora-and-fauna.md)           | The bestiary's twelve entries with their chapters and our numbers, the five d6 encounter tables, the city's people, and how the entries were built                                          |
| [`14-reaction-and-morale.md`](14-reaction-and-morale.md)   | The shared reaction table, the morale check and its states, creature modifiers, and where both show in the app                                                                              |
| [`15-videogame-plan.md`](15-videogame-plan.md)             | The separate Tacticalis simulation: first-person cockpit and optional over-shoulder camera, engine gate, milestones, content, and the link back to the tabletop app                        |
| [`16-first-person.md`](16-first-person.md)                 | The first-person layer: infantry, cockpit, boarding, corridor and convoy, the damage conversion, the kit budget and the phased build order                                                |
| [`17-atlas.md`](17-atlas.md)                               | The atlas: the systems on the real stars David names, the galaxy map, the per-system and per-body charts, and the `strategic` contract the naval layer will read                            |
| [`19-ai-in-the-story.md`](19-ai-in-the-story.md)           | Neural lace and AI as the serial has them: what is installed, when, what it costs (nothing stated), what an AI can and cannot do, named AIs, and the gaps David alone can close — all with chapter citations |
| [`20-simulations-and-play.md`](20-simulations-and-play.md) | The academy simulator scenes, what a simulation can and cannot do, Tacticalis as canon, and a feature-by-feature comparison with what `PlayPage` actually does |
| [`21-canon-audit.md`](21-canon-audit.md)                   | The 1 December audit: what the app gets right, what was wrong and is fixed, what is still open, what is missing, and every inference marked provisional pending David's approval |
| [`21a-canon-audit-sections-1-90.md`](21a-canon-audit-sections-1-90.md) | The archive half of the audit: sections 1–90, with the method note and the first eighty chapter checks, kept apart from the live half so a sweep edits half the file |
| [`22-cast.md`](22-cast.md)                                 | Who is who: every named character in the capture, grouped by faculty, cadets, Imperium, Singularity and Vidako, with the chapters that name them |
| [`23-chapter-log.md`](23-chapter-log.md)                   | The chapter-by-chapter reading: what each chapter states, what already matched, what was missing, and what was changed |
| [`24-chapter-index.md`](24-chapter-index.md) | Where each chapter went: a generated reverse index of the log's routing tables, chapter by chapter, with the documents counted by use |
| [`25-timeline.md`](25-timeline.md) | The dated spine: every date the capture states, with the chapter that states it, and where the dates are thin |
| [`26-numbers.md`](26-numbers.md) | The figures ledger: the tonnages, ranges, merits and fleet sizes the documents build on, with alternatives and citations |
| [`18-fleet-combat.md`](18-fleet-combat.md)                 | The fleet layer: the capital rules in code, the section board, the point-defence judgement, and what is deliberately absent                                                                |
| [`HANDOFF.md`](HANDOFF.md)                                 | Session handoff: state, file map, verification, licensing, and the next cloud-session steps                                                                                                 |

## What is canon, what is proposal

Every number marked **proposal** is ours and awaits playtest. Statements about the setting are drawn
from the archive: the 'Mech workbook, David's design notes, the story, and the reader design thread.
No prose, art, or table from the archive is reproduced here or will ship in the app. The rules are
written in our own words and figures; the setting and its names remain David's.

`packages/family-ten-thousand-fleets/LICENSE` and `content/NOTICE.md` record that the package is
proprietary and all rights reserved, not Apache-2.0; the root `LICENSE` covers only the wrapper. That notice stays in force for everything in this
folder until David Niemitz agrees otherwise in writing.
