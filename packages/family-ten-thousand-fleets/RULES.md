# Ten Thousand Fleets — core ruleset

Status: built. The rules live in `src/rules/`; this file is the player-facing reference. They are our own
rules, written from scratch and only loosely shaped by BattleTech: the dice are 2D6, but ranges are
kilometres rather than a few hundred metres, and armour is a **defensive rating** compared with a
weapon's **rating**, not a pool of points to subtract.

## 1. The check

Every attack, piloting action, and opposed test uses 2D6.

- **Attack target number** = `8 + range modifier + target movement + cover − attacker's Gunnery`,
  clamped to 2–12.
- Roll 2D6. Equal or higher hits. A natural 2 always fails; a natural 12 always hits.
- Gunnery runs 1 (green) to 6 (elite). The default pilot is 4.

A failed attack still costs the shot: battery charge or ammunition is spent.

## 2. Range

Range is measured in kilometres. The band is set by the distance, and the weapon must also be inside
its own effective range. This is what keeps a 3 km autocannon and a 300,000 km naval laser on the
same table without a football field of hexes.

### Ground

| Band | Distance | Modifier |
| --- | --- | --- |
| Knife | up to 100 m | 0 |
| Close | up to 500 m | +1 |
| Short | up to 1.5 km | +2 |
| Medium | up to 4 km | +3 |
| Long | up to 10 km | +4 |
| Extreme | up to 40 km | +6 |
| Strategic | beyond 40 km | +8 |

### Space

| Band | Distance | Modifier |
| --- | --- | --- |
| Knife | up to 100 km | 0 |
| Close | up to 1,000 km | +1 |
| Short | up to 10,000 km | +2 |
| Medium | up to 100,000 km | +3 |
| Long | up to 300,000 km (one light-second) | +4 |
| Extreme | up to 3,000,000 km | +6 |
| Strategic | beyond that | +8 |

A weapon listed for one environment cannot fire in the other. Mech-scale energy weapons carry a short
space range so a zero-G machine can fight in the knife band; capital guns carry only space ranges.

## 3. Damage: weapon rating against defensive rating

Each facing has a **defensive rating (DR)** and an **integrity** track. Each weapon has a **weapon
rating (WR)** and a damage value.

1. Roll to hit.
2. Compare `WR` with the facing's current `DR`.
3. **WR is equal to or higher:** the damage gets through. Reduce that facing's integrity by the
   weapon's damage. At zero integrity the facing — and usually the unit — is destroyed.
4. **WR is lower:** the hit does not get through, but it stresses the armour. Reduce that facing's
   `DR` by 1. Repeated hits strip a heavy plate until a lighter gun can pen it.
5. A penetrating hit whose damage is 2 or more, or whose margin of success is 5 or more, also rolls
   a critical.

A `DR` of 0 means every hit gets through. A target with a high front rating can still be flanked: side
and rear ratings are lower, and the attacker chooses the facing it strikes.

### Critical table (2D6)

| Roll | Effect | What it does |
| --- | --- | --- |
| 2–3 | Weapon destroyed | One working mount is disabled for the rest of the game |
| 4–5 | Mobility hit | The unit loses 1 MP for the rest of the game |
| 6–7 | Sensors | The unit loses 1 Gunnery for the rest of the game |
| 8 | Power | One battery bank is knocked out |
| 9–10 | Crew | The crew is hurt: +1 pressure on every morale check |
| 11–12 | Catastrophic | The facing is destroyed, and the unit with it |

## 3a. Indirect fire, barrages and suppression

Mortars and guns fire at a hex rather than a facing. The procedure is in `src/rules/support.ts`.

1. **Indirect.** The target number is 8 + the range band's modifier + 2 for firing blind, less 1 per spotter and 1
   per ranging shot, each capped at 2. A blind shot at medium range is 10; a spotted, ranged-in shot is 6.
2. **Minimum range.** Every indirect weapon has one. Inside it the weapon cannot fire, spotter or not.
3. **Barrage.** One 2D6 check per firing unit. On a success every unit in the hex takes the weapon's damage, applied
   to its own facing. On a failure the barrage scatters 1D6 hexes on a 1D6 compass sector and hits nothing.
4. **Area and suppression.** An area weapon hits every stand in the hex. A suppression weapon forces a morale check
   at 8 + its damage, whether or not the hit penetrated.
5. **Ion and mines.** An ion hit drains one battery charge from the target. A mine weapon is never fired: it is laid
   as a hex marker with a strength. When a unit enters the hex, one mine triggers automatically, with no attack roll.
   Compare its WR with the facing's current DR exactly as in §3: lower strips one DR; equal or higher does the mine's
   damage and rolls a critical if the damage is 2 or more. One mine is consumed and the field is revealed. Resolve
   each stand or unit in an area-mine hex separately. Ground mines (`ground-mine`, and Crow's Foot rockets) are laid
   on ground maps; space mines (`space-mine`) on space maps. A field at zero strength is spent.
6. **Battery budget.** A scenario gives each side a number of off-table barrages, called at the start of a turn and
   landing at its end. That is the whole counter-battery rule for now.

## 3b. Reaction and morale

Both rolls are 2D6. The code is `src/rules/morale.ts`; the play tracker and the RPG encounter use it.

**Reaction.** Before the first shot, 2D6 + modifiers: quality (green −1, regular 0, veteran +1, elite +2),
−2 if outnumbered, −1 if already hurt, +2 for a parley.

| Total | The other side |
| --- | --- |
| 2–3 | Hostile: they mean to fight |
| 4–5 | Closes, but does not strike this turn |
| 6–8 | Watches |
| 9–10 | Withdraws |
| 11–12 | Ignores |

A watching, withdrawing or ignoring force is provoked by the first shot. A withdrawing group can be let go; the
RPG settles the scene on its success outcome when it is.

**Morale.** 2D6 + quality against 8 + pressure: suppression uses the weapon's damage, a first casualty 0, half
the group down +2, a bad turn +1. A success steadies a shaken unit; a failure by 1–2 shakes it (one less on
attacks, may not advance); a failure by 3 or more breaks it, and it quits the field for the rest of the game.
The Na'xir and the Singularity's remote frames never check, and neither does a rooted colony.

## 3c. To-hit and cluster charts

The to-hit chart is the target number for 2D6, from 8 + band + movement + cover − Gunnery, clamped to 2–12.
Ground and space use the same modifiers; only the distances differ (see §2).

| Band | Mod | Gunnery 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| knife | +0 | 7 | 6 | 5 | 4 | 3 | 2 |
| close | +1 | 8 | 7 | 6 | 5 | 4 | 3 |
| short | +2 | 9 | 8 | 7 | 6 | 5 | 4 |
| medium | +3 | 10 | 9 | 8 | 7 | 6 | 5 |
| long | +4 | 11 | 10 | 9 | 8 | 7 | 6 |
| extreme | +6 | 12 | 12 | 11 | 10 | 9 | 8 |
| strategic | +8 | 12 | 12 | 12 | 12 | 11 | 10 |

Movement and cover are added before the clamp. A natural 2 fails and a natural 12 hits whatever the number.

**Cluster hits.** A missile salvo is several warheads. After a penetrating hit, roll 2D6 and read how many
cluster groups land; the weapon's listed damage is the full salvo, split across them, rounded up, and a hit
does at least one point. A hit that only stresses the armour does not roll clusters. One critical is rolled
per attack, from the damage the clusters did.

| 2D6 | 2 clusters | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- |
| 2–3 | 1 | 1 | 2 | 2 | 2 |
| 4–5 | 1 | 2 | 2 | 3 | 3 |
| 6–8 | 2 | 2 | 3 | 4 | 4 |
| 9–10 | 2 | 3 | 4 | 5 | 5 |
| 11–12 | 2 | 3 | 4 | 5 | 6 |

| Weapon | Full salvo | Clusters | One cluster |
| --- | --- | --- | --- |
| Short-Range Missiles | 2 | 2 | 1 |
| Long-Range Missiles | 3 | 3 | 1 |
| Man-Portable Missile | 2 | 2 | 1 |
| Capital Missile | 6 | 3 | 2 |
| Bladestorm Missile | 6 | 3 | 2 |
| Rocket Artillery | 4 | 4 | 1 |

Rocket artillery and other barrages deliver their listed damage to every unit in the hex; the cluster chart is
for direct fire. The code is `src/rules/cluster.ts` and `src/rules/hit-charts.ts`, so the rules page and the
resolver read the same tables.

## 3d. Battle sequence, initiative and movement

The Play page runs one battle at a time. A scenario supplies the map, deployment zones, objectives and turn limit;
five starters are built in (`Academy Duel`, `Convoy Raid`, `Hold the Line`, `Hive Breach`, `Fleet Action`); `Hive Breach` seeds its Na'xir stands from the threat catalogue.

1. **Initiative.** Each side rolls 2D6 and adds its best unit's quality (green −1, regular 0, veteran +1, elite
   +2). The higher total acts first; a tie keeps the side that already had it. The first side finishes its
   activations, then passes the initiative to the other side.
2. **Activation.** A unit may move and fire before it is marked done. A side can activate its units in any order.
   Every unit's MP and activation reset when the turn ends.
3. **Movement.** A ground unit has `MP = max(1, ceil(speedKph / 18))`; a spacecraft spends thrust. Entering a hex
   costs that terrain's MP: clear 1, rough or woods 2, mountain 3. A unit pays only for the hex it enters. Deep water
   is impassable to ground units; air and spacecraft ignore it.
4. **Map scale.** One hex is the scenario's stated distance: 1 km in the ground starters, 100 km in `Fleet Action`.
   Range is measured centre to centre and converted to kilometres before the band is read.
5. **Attack.** Choose the target and facing, pay ammunition or battery, and resolve the shot. The Play page applies
   the DR/integrity result, critical, suppression check and cluster damage. A unit that reaches zero integrity or a
   catastrophic critical is destroyed.
6. **End.** Check the objectives and the turn limit. A scenario ends when its objectives are met, one side is
   destroyed or broken, or the turn limit is reached; the table calls the winner from the objective cards.

Weapon traits now change the shot: anti-personnel adds 1 WR against infantry, suppression forces a morale check even
on a stress hit, ion hits drain a battery, and area weapons are marked for every unit in the hex. Anti-air and
anti-missile remain scenario/table calls until a dedicated interception step is added.

## 3e. Sight lines, arcs and altitude

The printed game leaves the arc and the sight line to the table. The Play page now proposes both, and the table may
always overrule it.

- **Sight.** The line is the hex supercover between the two centres, so it cannot slip between two blocking hexes.
  The ends never block themselves: a unit in woods can see out. A blocked shot is refused with the blocking hex
  named, unless the table ticks "Ignore line of sight".
- **Cover from the line.** The target's own hex cover, plus one if the line crosses any covered hex, to a maximum
  of 6. One point, not one per hex: a long shot through seven woods should still be possible.
- **Presented arc.** Each unit carries a heading, one of six hex directions, set by the direction of its last move.
  An attack within 45 degrees of the nose strikes the front (fore in space), within 135 degrees the side (starboard
  when the attacker is on the right, port on the left), and anything behind that the rear (aft). In space, an
  attacker two or more altitude bands above or below strikes dorsal or ventral instead.
- **Altitude.** Space units carry a band from 0 to 6, one band being half a hex of height, and climbing or diving
  costs one thrust per band. Range in space is `sqrt((hexes x hexKm)^2 + (bands x hexKm / 2)^2)`, so a dive shortens
  the range and changes the arc.

## 4. Construction

A unit is a mass budget in tonnes. The parts may use less; they may never use more.

- **Chassis.** A ground 'Mech spends **22% plus one point per km/h of walking speed**, capped at 62%; a
  zero-G frame spends 34%. Vehicles spend 35% + speed/200 (40–75%), aircraft 30% + speed/500 (30–60%),
  spacecraft 35%, infantry 10%. Faster chassis cost more mass.
- **Armour.** Each point of DR costs mass by type: light 0.15 t, medium 0.2 t, heavy or ablative
  0.25 t, warship 500 t. Ratings are bought separately for front, side, and rear.
- **Weapons.** Each mounted weapon costs its catalogue mass, times the number mounted. A weapon's
  ammunition is separate; the catalogue gives rounds or missiles per tonne.
- **Batteries.** A mech carries one battery bank per ten tonnes of chassis, rounded; each bank holds
  100 charge and masses about a tonne. Energy weapons spend charge per shot.
- **Spare tonnage.** Unspent budget is a lighter machine: +1 battery charge per spare tonne to a cap of
  six ('Mechs), +5% top speed per 10% of budget spare (cap +20%), and +1 to Piloting at 10% spare or
  more. Movement uses `effectiveSpeedKph`, so the speed bonus is real. Past a quarter of the budget the
  engine prints an advisory that missing kit is the likelier explanation. The trade is armour and guns
  not bought.
- **Balance.** A mount may declare `left`, `right` or `centre`; undeclared is centre. One side carrying
  more than a tonne and more than 10% of the side-mounted mass is a finding, and the machine loses the
  handling bonus until trimmed.
- **Fuel.** Spacecraft and zero-G mechs buy thruster fuel by the tonne; one tonne gives four thrust
  points.
- **Support.** Cockpit, sensors, life support, and fittings are 5% of the mass budget.
- **Validation.** The engine reports over-budget mass, unknown weapons or armour, a rating above the
  armour type's maximum, missing crew, missing speed or thrust, negative transport or batteries, and a
  lopsided left/right load. A record with findings is still readable and saveable.

### Requisition

Ground and air units: `mass × 0.5 + weapon mass × 8 + total DR × 2`, multiplied by quality (green
0.8, regular 1.0, veteran 1.2, elite 1.5). Spacecraft use a fleet scale: `mass × 0.02 + weapon mass ×
0.5 + total DR × 5`.

## 5. Unit classes

The same budget builds every class; the class changes the chassis fraction and what the unit can do.

| Class | Built from | Notes |
| --- | --- | --- |
| Mech | chassis, armour, hardpoints, batteries | Ground or zero-G; zero-G buys thrust and fuel instead of legs |
| Infantry | stands, weapons, body armour | One stand is three troopers; a squad is three stands (nine) or four cells (twelve) |
| Vehicle | chassis, facings, turret | Wheeled, tracked, skidded, or grav; carries troops or cargo |
| Air | light frame, rotor/jet/grav | VTOL, conventional, or grav; altitude bands on the table |
| Spacecraft | hull, sections, thrust, fuel | Shuttles, assault craft, carriers, warships; capital weapons |

### Worked units

| Unit | Class | Mass | DR front/side/rear | Main weapons |
| --- | --- | --- | --- | --- |
| T-3 Tyro | Mech | 35 t | 5 / 4 / 3 | 2 light autocannon, 2 light lasers |
| A-3 Culverin | Mech | 70 t | 9 / 7 / 5 | Railgun, short-range missiles, anti-missile |
| FS-3 Kestrel | Zero-G mech | 80 t | 7 / 6 / 4 | 2 heavy lasers, missiles, anti-missile |
| Pronghorn | Vehicle | 20 t | 3 / 2 / 2 | Light autocannon; carries 12 |
| Saker | VTOL | 8 t | 2 / 1 / 1 | Light laser; carries 6 |
| Marine squad | Infantry | 6 t | 2 / 2 / 1 | 3 infantry rifles |
| Assault shuttle | Spacecraft | 100 t | 6 / 4 / 3 | Light laser, point defence; carries 12 |
| ISS carrier | Spacecraft | 100,000 t | 16 / 12 / 8 | 2 naval lasers, 4 capital missiles, 8 point defence |

These are examples, not a fixed army list. The construction rules are the authority.

## 6. Space play

Space uses the same check and the same WR/DR comparison. What changes:

- **Thrust.** A unit has thrust points; each point changes its velocity by one hex per turn. One tonne
  of fuel gives four thrust points. A Kestrel's eight tonnes give 32.
- **Facing.** A warship has fore, aft, port, starboard, dorsal, and ventral arcs. Damage strikes the
  arc facing the attacker; the three ratings above are the simplified table version.
- **Capital weapons.** Naval lasers reach one light-second, spinal cannons hit hardest, capital
  missiles reach Medium, and point defence fires in the knife band against missiles.
- **Boarding and deployment.** A carrier or assault shuttle launches marines and zero-G mechs in the
  knife band. Boarding is an opposed Piloting test followed by infantry combat on a deck map.

## 7. What the engine implements

`src/rules/` exports:

- `resolveAttack` — hit roll, range band, WR vs DR, damage, critical, destroyed.
- `bandFor`, `rangeModifier`, `inRange` — the long-range tables.
- `check`, `roll2D6` — deterministic 2D6 with an injectable RNG.
- `buildUnit`, `massOf`, `validateUnit`, `requisitionValue` — construction, findings, points.
- `spareCapacity`, `effectiveSpeedKph`, `loadBalance` — lightness bonuses and left/right balance.
- `SAMPLE_UNITS` — one worked unit per class, all passing validation.
- `THREATS`, `asUnitDesign`, `hiveGrowth` — the enemy catalogue and its helpers.
- `WEAPONS`, `ARMOUR_TYPES` — the starting catalogue.
- `arcsFor`, `defenceOf`, `totalRating` — the three simplified facings or a warship's six arcs.
- `hitsToOpen`, `hitsToDestroy`, `hitsToKill`, `stressTable` — armour-stress calibration for tuning.
- `layMinefield`, `triggerMinefield`, `mineWeapons` — laid hex markers, automatic triggers and one-mine consumption.
- `hexDistance`, `reachableHexes`, `baseMp` — the battle map's distance and movement search.
- `lineOfSight`, `hexLine`, `presentArc`, `sightCover` — the sight line, the presented arc and cover from the line.
- `spaceDistanceKm`, `climbCost`, `altitudeLabel` — altitude bands and three-dimensional range.
- `initiativeFor` — side initiative with quality and tie handling.
- `applyCritical` — persistent weapon, mobility, sensor, power and crew damage.
- `SCENARIOS` — four starter maps, objectives and sample forces.

The app layer adds the table procedures around the maths: a builder, a force roster formed in fours with a Blue/Red
split, a record sheet with batteries and ammunition marked off, a scenario board with initiative, MP movement,
facing, an attack console, persistent criticals, minefields, objectives and a battle log. Backups are plain JSON
and include the Tacticalis library and RPG runs. Not yet in code: boarding and online multiplayer. The first-person contact layer, including boarding and the
tactical hand-off, is designed in `docs/ten-thousand-fleets/16-first-person.md`.

## 8. Pilots

Every pilot has base Gunnery and Piloting (1-6; default 4). A pilot flies only the classes its people fly. The
four peoples named at the academy in the serial are Human, Torean, Alu'kan and LeShaii; the class lists are the
table's reading of their roles, and the LeShaii fly psionic-interface mechs only.

**Racial traits (proposal).** Each people carries one or two traits, printed on the record sheet. They are ours and
await playtest; the class lists stay the authority on what a pilot may fly.

| People | Trait | Effect |
| --- | --- | --- |
| Human | Improviser | Once per game, ignore one point of cover or target-movement modifier on an attack. |
| Human | Cross-trained | Flies every class, and may crew a captured unit of another people without a re-qualification check. |
| Torean | Light Frame | +1 hex of movement when jumping, flying, or changing altitude. |
| Torean | Water-shy | -1 Piloting in deep water or flooded terrain; may not enter deep water unless the scenario allows it. |
| Alu'kan | Amphibious | No movement or Piloting penalty in water, and can stay submerged for a whole scenario. |
| Alu'kan | Bulk | Cannot use a cockpit or vehicle built for a human without a refit; +1 on melee and grapple checks. |
| LeShaii | Mindlink | May share a sensor lock with one allied unit without a comms check, if the two have fought together. |
| LeShaii | Psionic Interface | Cannot take cybernetics or use neural lace; flies psionic-interface mechs only. |

A psychic has one power per game and cannot take cybernetics; a cybernetic adds to a base skill. **The Navigator is
the exception** (proposal): a rare human Guild psychic who bridges a fleet jump is a bridge officer, not a mech
pilot. A Navigator keeps one power, takes no implants, and cannot take a unit's seat. The optional role-playing layer
adds named skills and edges without replacing the base figures.

**Telepathy at the table (proposal).** A LeShaii may link with a unit it has fought beside: no comms check, same
map, and the link ends if either side is shaken. Reading an unwilling mind needs permission or a scenario rule, and
the senate is still writing the law that would govern it. A telepathic attack is a morale attack, not damage.

See `docs/ten-thousand-fleets/05-pilots-and-crew.md` and the species notes in `docs/ten-thousand-fleets/species/`.

## 9. Terrain and light

Terrain adds its cover to the attacker's target number and sets what a hex costs to enter; deep water is a
boundary, not a lane. Space terrain does the same for a fleet action. Maps carry a star class, and the
default is a red dwarf: most suns are not yellow. See `docs/ten-thousand-fleets/04-terrain-and-maps.md`.

## 10. Threats

Four kinds of enemy, in `src/rules/threats.ts`, all proposal. A threat that can be attacked carries facings like a
unit, and `asUnitDesign` turns it into a target for `resolveAttack`; a threat that cannot be shot is a scenario
piece instead.

| Threat | Kind | Profile | Rule that matters |
| --- | --- | --- | --- |
| Na'xir warrior | Swarm | Infantry, DR 3/2/1 | No morale; chitin counts one DR higher against ballistic fire |
| Na'xir flier | Swarm | Air, DR 2/1/1 | Deploys from a pod even if the pod is destroyed |
| Na'xir heavy | Swarm | 'Mech, 30 t, DR 10/8/6 | Ignores the first critical; stinger at WR 12 |
| Na'xir hive ship | Swarm | Spacecraft, 300,000 t, DR 18/14/10 | Spinal mount; 5,000 warriors per chamber every 43 days |
| Death root colony | Xenoflora | Immobile, DR 8/8/8 | Half damage from any single hit; one hex of tendrils |
| The entity | Psychic | No facings | Attacks morale; needs a psycher to find |
| Black Raptor Fleet | Faction | Fleet scale | Enters from any edge; never resupplies |
| Singularity F-1 Myrmidon | Faction | 'Mech, 60 t, DR 11/9/7 | Remote pilot; loses 1 WR when its control ship dies |
| Singularity DF-4 Erinyes | Faction | 'Mech, 55 t, DR 14/12/10 | Ion rifle, Bladestorm MIRV; ablative coat |
| Singularity control ship | Faction | Spacecraft, 5,000 t, DR 12/10/8 | Fields up to four remote mechs |
| Singularity security division | Faction | Infantry, DR 4/3/2 | Corporate legion; one stand may carry a missile |
| Pirate raider | Faction | Spacecraft, 15,000 t, DR 9/7/5 | Converted destroyer; carries one mech; takes prizes |
| Pirate boarding crew | Faction | Infantry, DR 3/2/1 | Scavenged kit; no resupply; press-ganged morale |
| YF-4 Megaera | Faction | 'Mech, 50 t, DR 13/11/8 | Prototype; +2 hexes; re-rolls one Piloting check |

`hiveGrowth(threat, days, chambers)` returns the warriors a hive has added; a threat without an incubation chamber
returns zero. The scenario frames — hive assault, Snarl extraction, the fourth mind, ringworld defence, the empty
fleet — are in `docs/ten-thousand-fleets/06-threats.md`.

## Licence and credits

Ten Thousand Fleets is created by **David Niemitz**; the setting, names, designs, artwork, and story are his. The
original tabletop rules in this file are by the **Salvage Rights Archive Team**, led by **Chris Fells**.

Copyright © 2026 David Niemitz (setting and related material).
Copyright © 2026 Salvage Rights Archive Team (this rules text). All rights reserved. This is not an open-source
licence. No copying, modification, distribution, sublicensing, or commercial use without prior written permission.
David Niemitz may commercialise the game or later release it under an open licence in writing.
