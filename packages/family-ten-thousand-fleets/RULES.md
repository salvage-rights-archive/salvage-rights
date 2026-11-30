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

| Roll | Effect |
| --- | --- |
| 2–3 | Weapon destroyed |
| 4–5 | Mobility hit |
| 6–7 | Sensors |
| 8 | Power |
| 9–10 | Crew |
| 11–12 | Catastrophic: the facing is destroyed |

## 4. Construction

A unit is a mass budget in tonnes. The parts may use less; they may never use more.

- **Chassis.** A mech spends 50–85% of its mass on frame, myomer, cockpit, and walking engine; a
  zero-G frame spends 34%. Vehicles spend 40–75%, air craft 30–60%, spacecraft 35%, infantry 10%.
  Faster chassis cost more mass.
- **Armour.** Each point of DR costs mass by type: light 0.15 t, medium 0.2 t, heavy or ablative
  0.25 t, warship 500 t. Ratings are bought separately for front, side, and rear.
- **Weapons.** Each mounted weapon costs its catalogue mass, times the number mounted. A weapon's
  ammunition is separate; the catalogue gives rounds or missiles per tonne.
- **Batteries.** A mech carries one battery bank per ten tonnes of chassis, rounded; each bank holds
  100 charge and masses about a tonne. Energy weapons spend charge per shot.
- **Fuel.** Spacecraft and zero-G mechs buy thruster fuel by the tonne; one tonne gives four thrust
  points.
- **Support.** Cockpit, sensors, life support, and fittings are 5% of the mass budget.
- **Validation.** The engine reports over-budget mass, unknown weapons or armour, a rating above the
  armour type's maximum, missing crew, missing speed or thrust, and negative transport or batteries.
  A record with findings is still readable and saveable.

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
- `SAMPLE_UNITS` — one worked unit per class, all passing validation.
- `WEAPONS`, `ARMOUR_TYPES` — the starting catalogue.

Not yet in code (table procedures, not rules maths): initiative, hex movement and terrain, scenario
objectives, ammunition and battery tracking during play, and boarding. The fields for transport,
fuel, batteries, and speed/thrust exist on the record so those procedures can be added without
changing the data shape.

## Licence and credits

Ten Thousand Fleets is created by **David Niemitz**; the setting, names, designs, artwork, and story are his. The
original tabletop rules in this file are by the **Salvage Rights Archive Team**, led by **Chris Fells**.

Copyright © 2026 David Niemitz (setting and related material).
Copyright © 2026 Salvage Rights Archive Team (this rules text). All rights reserved. This is not an open-source
licence. No copying, modification, distribution, sublicensing, or commercial use without prior written permission.
David Niemitz may commercialise the game or later release it under an open licence in writing.
