# House rule: thin air and rotor flight, and the tandem rotor

A rotor lifts by pushing air down. Where there is little air, a VTOL cannot fly. The canon
rules already slow rotor craft in thin air. This house rule adds a floor below which a VTOL
cannot take off. It also adds a fan-made tandem rotor that loses less speed in thin air.
The rule applies in Classic BattleTech and in Alpha Strike.
It covers VTOLs, the VTOL mode of a VTOLAM and the VTOL mode of a rotor-wing vehicle.

Companion pages: the Barbican BRB-1 and the Tandem-rotor VTOL class on the Fan TROs page
(`packages/family-battletech/src/data/fan-tro.ts`), and the VTOLAM and rotor-wing rules in
`docs/fan-tro-transformables.md`.

## 1. What the canon rules already say

- **Alpha Strike: Commander's Edition** (atmosphere rules): in vacuum and trace atmosphere,
  VTOL, WiGE, hover and airship units cannot operate. A unit of those types caught in such
  an atmosphere is destroyed. In thin atmosphere, VTOL, WiGE and hover units take -4" Move.
  Thick atmosphere gives them +2".
- **Tactical Operations: Advanced Rules**, Atmospheric Pressure (Density), p. 52 onwards:
  trace atmosphere follows the vacuum rules. In thin atmosphere, WiGE, VTOL and hovercraft
  lose 2 Cruising MP. Their Flanking MP is the new Cruising MP x 1.5, rounded down. A WiGE
  needs 7 MP to take off. In high-pressure atmosphere they gain 1 Cruising MP.

The canon rules slow a VTOL in thin air but never ground it, so a 3-MP VTOL still flies at
1 MP. Real rotor craft do not work that way: below a certain margin of power they cannot
hover at all.

## 2. What real rotor craft can do

Air density falls with height. In the International Standard Atmosphere, density relative
to sea level is:

| Height | Density ratio | What flies there |
| --- | --- | --- |
| Sea level | 1.00 | Everything, at full load |
| 3,000 m | about 0.74 | Most helicopters, with reduced payload |
| 6,000 m | about 0.54 | Light, powerful single-engine helicopters lightly loaded; heavy lifters are near their ceiling |
| 8,848 m (the summit of Everest) | about 0.38 | A stripped light helicopter has landed there, but only with no load |
| 12,442 m | about 0.24 | The absolute height record for a helicopter: an SA 315B Lama, flown empty on 21 June 1972. Its engine flamed out at the top |

The figure that matters is hover out of ground effect at full load. Each aircraft has its
own chart for it, and transport helicopters at full weight often stop hovering somewhere
between 2,000 and 4,000 m. Light aircraft flown empty can go much higher, but they carry nothing.

### 2.1 One rotor or two?

The team asked for research into whether two rotors lift more than one. Findings:

- The largest lifter ever built in series is a single-rotor helicopter: the Mil Mi-26, about
  56 tonnes at maximum take-off weight, with about 20 tonnes of payload.
- Tandem and intermeshing designs (CH-47 Chinook, K-MAX) reach about 54 to 57% useful load
  (fuel, crew and payload as a share of take-off weight). Single-rotor heavy lifters reach
  about 50%.
- A tail rotor takes roughly 10 to 15% of engine power (sources differ). On a tandem craft
  the two rotors interfere with each other, which gives back much of that saving. A coaxial
  pair needs, in theory, about 41% more induced power than one rotor of the same total disc.
- The Mil V-12, with its two side-by-side rotors, lifted a world-record load but was
  structurally heavy. It never entered production.
- Verdict: two rotors are not clearly better than one at the very top end. For a heavy
  VTOL, though, a tandem or tiltrotor layout fits well. Expect about 40% payload and 50%
  useful load.

Sources: Wikipedia articles on the Mil Mi-26, Mil Mi-6, CH-53K, CH-53E, CH-47 Chinook,
Mil V-12, Kaman K-MAX, V-22 Osprey, Helicopter rotor and Aérospatiale SA 315B Lama; the
Guinness World Records entry for the highest helicopter flight; the U.S. Army CH-47
operator's manual TM 1-1520-240-10 (performance charts); a NASA report on coaxial rotor
performance; a University of Strathclyde paper on coaxial rotor aerodynamics; and a PPRuNe
forum thread on tail-rotor power. These are the team's own summaries, not quoted text.

## 3. The house rule: thin air

The team's rule keeps the canon penalties and adds one floor:

1. **Vacuum or trace atmosphere:** no VTOL flies (canon). A VTOLAM stays in 'Mech mode
   and cannot change to VTOL mode.
2. **Thin atmosphere:** a VTOL loses 2 Cruising MP. Its Flanking MP is the new Cruising MP
   x 1.5, rounded down (canon). In Alpha Strike it takes -4" Move (canon).
3. **The floor (team rule):** if fewer than 3 Cruising MP are left after the thin-air
   penalty (6" of Move in Alpha Strike), the VTOL cannot take off. A VTOL already in the
   air must land at once: in its next movement it descends and lands, and it moves no
   further than it needs to. A VTOLAM cannot change to VTOL mode while this applies.
4. **Elevation, when the map does not set the atmosphere:** on a world with standard air
   at sea level, ground up to about 3,000 m is standard. About 3,000 to 8,000 m is thin.
   Above about 8,000 m counts as trace for rotor flight. A scenario may set its own
   atmosphere instead.

In practice, a VTOL needs 5 Cruising MP at sea-level rating to fly in thin air (4 with a
tandem rotor). All the team's rotor craft clear the floor: the Ravelin and the Bartizan
(VTOL cruise 8) keep 6, the Glacis (7) keeps 5, and the Barbican (6, tandem) keeps 5.

WiGE and hover units keep the canon rules only. A WiGE still needs 7 MP to take off in
thin atmosphere, which is already a floor.

## 4. The tandem rotor (fan-made equipment)

- **What it is:** a second rotor head and a sync shaft. The rotor becomes a fore-and-aft
  pair turning opposite ways, with no tail rotor.
- **Weight and space:** 2.5% of the vehicle's mass, rounded up to the half ton, on top of
  the 10% rotor every VTOL carries. One critical slot in the body. VTOLs only; the builder
  rejects it on any other motive type.
- **Damage:** the rotor is still one location with one armour value. Rotor hits apply as
  usual.
- **Thin air:** a tandem-rotor VTOL loses 1 Cruising MP in thin atmosphere instead of 2
  (-2" Move instead of -4" in Alpha Strike). The floor in section 3 still applies.
- **Rules level and Battle Value:** Fan-made, available from 3150. As an item it adds 0
  Battle Value; its effect shows only in thin air.

The weight is set from the research: the tail rotor's share of power (about a tenth) is about
the 2.5% extra mass the second head and shaft weigh. What the tandem rotor buys is one MP
in thin air, nothing more.

- **Price:** 10,000 C-bills for each ton of the item, before the vehicle's multipliers: the
  rate Tactical Operations: Advanced Units and Equipment (p. 223) charges for a 'Mech turret,
  another heavy mechanical assembly. No book prints a tandem rotor; the rate is the team's.

## 5. In the app

Both games enforce the rule. The numbers live in one place,
`packages/family-battletech/src/rules/atmosphere.ts`, so both games rule alike.

- **Classic map board:** the optional rule "Atmosphere" (`maps/options/atmosphere.ts`) is
  offered in the current editions as a Fan-made house rule, never OFFICIAL. Choose thin,
  trace, vacuum or high pressure; leave it off for standard air. The board then sets the
  Cruising and Flanking MP of every VTOL, WiGE and hovercraft. A unit the air grounds cannot
  move, and the board says why. A WiGE's 7 MP to take off in thin air, and the destruction of
  a unit caught in vacuum, are not played: the board does not track flight elevation.
- **Alpha Strike table and Aces games:** an Atmosphere choice on the table page and on the
  new-game page. It is copied onto every unit's play state, so Move, Immobile and the target's
  TMM follow it. A grounded unit is tagged with the reason. Being grounded by the air does
  not count as crippling.
- **Tandem rotor:** the Alpha Strike conversion writes our own ability TNDM on the card of a
  VTOL that mounts one, so Alpha Strike play can find it. The Classic board reads the item
  from the record.
- **Notes:** the record sheet notes of the team's VTOLs and VTOLAMs carry the rule, and so do
  their Alpha Strike card notes. The Tandem Rotor is offered in the Classic vehicle builder at
  the Fan-made level, in the current editions.
