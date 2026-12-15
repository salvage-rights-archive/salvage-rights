# Fan TROs: transformable unit samples

The first entries for the **Salvage Rights Archive Team** section of the Fan TROs page. This
file is the design work behind them: the unit types that can be made to change shape, the
samples we are starting, and the rules still to write.

The lockdown artillery rule is in `docs/house-rule-lockdown-artillery.md`. Its first unit,
the Gabion GBN-2S, shares the Fan TROs page with these samples.

## 1. What already changes shape in BattleTech

| Class | Modes | Mass | Where it comes from |
| --- | --- | --- | --- |
| Land-Air 'Mech (LAM) | 'Mech, AirMech, fighter | 55 t maximum | Star League; bimodal LAM 15% conversion gear, standard LAM 10% |
| QuadVee | quad 'Mech, tracked or wheeled vehicle | 30 to 70 t | Clan Hell's Horses, in production from 3136 |
| Emplacement Vehicle (EV) | mobile gun, locked gun | 20 to 100 t | Our house rule; the Gabion GBN-2S |

Both canon classes are rare, costly and fragile. A new transformable class should carry the
same drawbacks: conversion gear costs mass, and a critical hit can lock the mode.

## 2. Every pairing worth trying

The question is which unit types share a mass band and a job. That is where a conversion
earns its gear weight.

| Pairing | Working class name | Mass band | Verdict |
| --- | --- | --- | --- |
| VTOL vehicle to biped 'Mech | VTOLAM | 20 to 30 t | **Strong.** Fills a gap below the 55-ton LAM. Sample: Ravelin RVL-1. |
| Small Craft (assault shuttle) to superheavy 'Mech | Shuttle LAM | 100 to 200 t | **Strong.** The only aerospace type that shares a mass band with superheavy 'Mechs. Sample: Redoubt RDT-1. |
| Hover vehicle to WiGE | Motive-shift vehicle | 20 to 50 t | **Strong.** Same hull, same gun, different terrain. Sample: Palisade PLS-1. |
| Tracked or wheeled vehicle to biped 'Mech | Walker vehicle | 20 to 55 t | Possible, but close to the QuadVee and the LAM. Wait. |
| VTOL vehicle to WiGE | Rotor-wing vehicle (RWV) | 10 to 30 t | **Strong.** Approved and designed. Sample: Bartizan BTZ-1. |
| Tripod BattleMech to tracked vehicle | Tripod vehicle (TV) | 55 to 100 t | **Strong.** Approved and designed. Sample: Buttress BTS-1. |
| IndustrialMech to support vehicle | SupportMech | 20 to 100 t | Possible. A work machine that folds into a truck is a civilian niche, not a war unit. |
| Battle armor to ProtoMech | ProtoSuit | 2 to 5 t | Weak. The pilot interfaces do not match. Skip unless a story needs it. |
| Conventional fighter to 'Mech | AirMech | 20 to 50 t | No. The LAM already does this and gains space flight too. |
| Small Craft to DropShip | DropShuttle | any | No. Both are aerospace units, so nothing about the role changes. |
| DropShip to 'Mech | DropMech | 200 t and up | No. Far heavier than any superheavy 'Mech. |
| Infantry or battle armor to anything | none | under 2 t | No. Too light for conversion gear. |

"Go nuts" ideas kept for later: a **torpedo bomber** that beaches and becomes a wheeled
tank. The **VTOL that becomes a WiGE** (now the Bartizan) and the **tripod support 'Mech
that folds into a tracked recovery vehicle** (now the Buttress) are approved and designed
below.

## 3. The samples

Each sample is a short Technical Readout entry on the Fan TROs page (data in
`packages/family-battletech/src/data/fan-tro.ts`). The figures are a first sketch. None has
a record sheet or a settled rules set yet.

The names were checked on 15 December 2026 against Sarna, mech.guide and Mordel.Net (all
public designs, canon and custom). No canon unit uses Ravelin, Redoubt, Palisade, Bartizan
or Buttress.

### 3.1 Ravelin RVL-1 (VTOLAM)

- **Type:** VTOL vehicle to biped 'Mech.
- **Mass:** 30 tons in both modes.
- **VTOL mode:** cruise 8, flank 12.
- **'Mech mode:** walk 4, run 6, jump 4.
- **Conversion gear:** 4.5 tons (15%), one critical slot in the body.
- **Armament:** 2 medium lasers, 1 SRM-4, 1 machine gun; 1 ton SRM-4, 0.5 ton machine gun.
- **Armour:** 6 tons standard.
- **Idea:** the rotor mast folds across the back and feeds the jump jets. In flight it is a
  scout VTOL. On the ground it is a light 'Mech.
- **Rules to settle:** does a rotor hit in VTOL mode carry over to 'Mech mode? How many
  jump MP does the folded rotor give? What happens when the unit is forced to land?
- **Name:** checked; no canon unit uses it. It is not the VTOLAM posted by Bishop Steiner or
  by any other maker.

### 3.2 Redoubt RDT-1 (Shuttle LAM)

- **Type:** Small Craft assault shuttle to superheavy 'Mech.
- **Mass:** 150 tons in both modes.
- **Shuttle mode:** thrust 3/5, crew 3, a 5-ton troop bay or cargo.
- **'Mech mode:** walk 2, run 3, superheavy chassis.
- **Conversion gear:** 22.5 tons (15%).
- **Armament:** 1 Sniper artillery piece in a turret, 2 medium lasers; 2 tons Sniper.
- **Armour:** 18 tons standard.
- **Idea:** an assault shuttle that lands, folds its wings and stands up as a superheavy
  'Mech. The Sniper ties it to the Gabion: short charge on the move, full artillery when it
  stands still.
- **Rules to settle:** which superheavy construction rules apply; how the LAM's 55-ton
  limit is raised for this class; crew and cockpit mass in both modes; how the turret works
  while the unit is a shuttle.
- **Name:** checked; no canon unit uses it. Canon uses "Redoubt" for fortified sites (such as
  Redoubt Sydney) and has a DropShip named Redoubtable, but no unit is called Redoubt.

### 3.3 Palisade PLS-1 (motive-shift vehicle)

- **Type:** combat vehicle, hover to WiGE.
- **Mass:** 50 tons.
- **Hover mode:** cruise 8, flank 12.
- **WiGE mode:** cruise 6, flank 9.
- **Conversion gear:** 2.5 tons (5%), one critical slot in the body.
- **Armament:** 1 large laser, 2 medium lasers, 1 SRM-4; 1 ton SRM-4.
- **Armour:** 9 tons standard.
- **Idea:** the skirts lift and stub wings unfold, and the hover tank rides the ground
  effect as a WiGE.
- **Rules to settle:** the engine rating must fit both motive types; the change takes one
  turn with no fire; a hit on the gear locks the mode.
- **Name:** checked; no canon unit uses it.

### 3.4 Bartizan BTZ-1 (rotor-wing vehicle)

- **Type:** VTOL vehicle to WiGE.
- **Mass:** 30 tons in both modes. The class tops out at 30 tons because its VTOL mode
  cannot be heavier; a WiGE may weigh up to 80 tons.
- **VTOL mode:** cruise 8, flank 12; rotor.
- **WiGE mode:** cruise 6, flank 9; stub wing.
- **Engine:** 100 standard fusion, 4.5 tons. A 30-ton VTOL has suspension factor 140 and
  a 30-ton WiGE has 80, so the one engine gives both speeds.
- **Rotor and wing:** 3 tons (10% of mass), one assembly. The mast folds flat and the
  blades lock side by side as a stub wing.
- **Conversion gear:** 1.5 tons (5%), one critical slot in the body.
- **Armament:** 2 medium lasers, 1 SRM-6, 1 TAG, 1 Beagle active probe; 1 ton SRM-6
  (15 shots).
- **Armour:** 8 tons standard, 128 points.
- **Mass:** 3 structure + 1.5 controls + 4.5 engine + 3 rotor and wing + 1.5 gear + 2 medium
  lasers + 3 SRM-6 + 1 SRM ammo + 1 TAG + 1.5 probe + 8 armour = 30 tons.
- **Idea:** in VTOL mode it flies, hovers and spots. On the ground the rotor folds flat
  into a stub wing, and it skims the ground effect as a WiGE. The WiGE mode cannot hover
  or pass through woods and hills, but it has no exposed rotor. The 10% rotor and lift
  assembly is the same in both modes, so the conversion gear costs only 5% more.
- **Rules to settle:** rotor hits in VTOL mode (the rotor is part of the wing assembly);
  the change needs the unit on the ground and takes one turn with no move or fire; a
  critical hit on the gear or wing assembly locks the mode.
- **Name:** checked; no canon unit uses it.

### 3.5 Buttress BTS-1 (tripod vehicle)

- **Type:** tripod support BattleMech to tracked recovery vehicle.
- **Mass:** 80 tons in both modes.
- **'Mech mode:** tripod; walk 4, run 6; 360-degree torso twist; two arms.
- **Vehicle mode:** tracked; cruise 4, flank 6; no turret.
- **Engine:** 320 standard fusion, 22.5 tons. It gives walk 4 in 'Mech mode and cruise 4
  in tracked mode.
- **Chassis:** 9 tons tripod structure (8 tons plus 10%, rounded up to the half ton),
  4-ton tripod cockpit (two crew), 4-ton gyro.
- **Conversion gear:** 8 tons (10%), one critical slot in each leg.
- **Armament:** 2 medium lasers, 2 machine guns; 0.5 ton machine gun ammo (100 shots).
- **Equipment:** 1 lift hoist (3 tons; lifts up to 40 tons), 12-ton cargo bay.
- **Armour:** 14 tons standard, 224 points.
- **Mass:** 9 structure + 4 cockpit + 22.5 engine + 4 gyro + 8 gear + 2 medium lasers
  + 1 machine guns + 0.5 ammo + 3 hoist + 12 cargo + 14 armour = 80 tons.
- **Idea:** the tripod walks where tracks cannot go. Its arms and lift hoist lift a wrecked
  'Mech or a cargo container. To haul the load, the side legs fold back as track frames,
  the center leg folds flat under the nose, and the arms fold forward as a recovery boom.
- **Rules to settle:** can a tripod with a missing leg still convert; how the torso twist
  and the steady stance work in vehicle mode; how the lift hoist works in both modes; a
  critical hit on the gear locks the mode (the LAM rule).
- **Name:** checked; no canon unit uses it.

### 3.6 Moat DVB-1 (dive boat)

- **Type:** hydrofoil combat vehicle to submarine.
- **Mass:** 30 tons in both modes.
- **Hydrofoil mode:** cruise 8, flank 12; lift equipment.
- **Submarine mode:** cruise 4, flank 6; dive equipment.
- **Engine:** 90 standard fusion, 4.5 tons (3 tons on the Master Engine Table, times
  1.5 for vehicle shielding).
- **Lift and dive assembly:** 3 tons (10% of mass), one assembly for foils, dive planes
  and ballast tanks.
- **Conversion gear:** 1.5 tons (5%), one critical slot in the body.
- **Turret:** 0.5 ton for 2 medium lasers.
- **Armament:** 2 medium lasers, 1 SRM-4, 1 LRM-5; 1 ton SRM-4, 1 ton LRM-5.
- **Armour:** 8 tons standard, 128 points (the most a 30-ton vehicle may mount is 145).
- **Mass:** 3 structure + 1.5 controls + 4.5 engine + 3 lift and dive + 1.5 gear +
  0.5 turret + 2 medium lasers + 2 SRM-4 + 2 LRM-5 + 1 SRM ammo + 1 LRM ammo +
  8 armour = 30 tons.
- **Idea:** in hydrofoil mode it runs fast on the surface, spots and strikes. The foils
  fold into dive planes, and the ballast tanks take it under as a submarine. In submarine
  mode it hides from aircraft and artillery, then surfaces to fight or flee.
- **Rules settled:** switching modes in water of Depth 1 or more, underwater fire, torpedo
  use and gear damage are in section 4.2.
- **Name:** checked 15 December 2026; no canon unit called Moat was found on Sarna,
  mech.guide or Mordel.Net.

## 4. Wet navy convertibles

BattleTech has three water-only vehicle motives: displacement hull (up to 300 tons),
hydrofoil (up to 100 tons) and submarine (up to 300 tons). All three move only on water
hexes of depth 1 or more. Hydrofoils and submarines pay 10% of mass for lift equipment or
dive equipment. No canon unit changes between wet navy motives.

| Pairing | Working class name | Mass band | Verdict |
| --- | --- | --- | --- |
| Hydrofoil to submarine | Dive boat | 20 to 100 t | **Strongest wet navy option.** Approved and designed. Same water hexes, same 100-ton band, one 10% assembly for foils and dive planes. Sample: Moat DVB-1. |
| Hydrofoil to WiGE | Flying boat | 20 to 100 t | Possible, but it repeats the Palisade and Bartizan jobs. A second hull, not a new class. |
| Displacement hull to submarine | Dive ship | 20 to 300 t | Weak. The displacement hull is already slow, so diving trades little. |
| Submersible to superheavy 'Mech | none | 105 to 200 t | No. 'Mechs can already mount UMUs, and the two modes share little role. |
| Wet navy ship to superheavy 'Mech | none | above 200 t | No. Superheavy 'Mechs stop at 200 tons; ships are far heavier. |
| Tracked vehicle with float screens | Amphibian | 20 to 80 t | Not wet navy. Hover vehicles already cross water and land. Keep as a gear item. |

### 4.1 The dive boat

A dive boat is a hydrofoil that can submerge. The 10% lift assembly that carries the
hydrofoils also holds the dive planes and ballast tanks, so the two modes share it; the
conversion gear adds 5%, as on the Palisade. One engine runs both modes, and the gap in
suspension factor does the trade: a 30-ton hydrofoil has 150 and a 30-ton submarine has 30.
A 90-rated engine gives hydrofoil cruise 8 and submarine cruise 4.

Why it makes sense: it fills a real role on maps with rivers, lakes or coasts. It runs fast
on the surface, dives to hide from aircraft and artillery, and surfaces to fight or flee.
It is still a niche. Most BattleTech maps have little deep water. The rules below settle
switching modes in water, firing from under the surface and torpedo use.

**Decision:** approved and designed. The sample is Moat DVB-1 (section 3.6). The flying
boat is the weaker second option and is not approved.

### 4.2 Dive boat rules

- **Mode change:** A scenario starts the dive boat in either mode. The crew changes mode
  in a water hex of Depth 1 or more. The change takes one full turn with no movement and
  no fire. During that turn the boat counts as a surface vessel. At the end of the turn it
  is in the new mode in the same hex: on the surface as a hydrofoil, or at a chosen depth
  of 1 or more as a submarine. It cannot change mode on land or in Depth 0 water.
- **Underwater combat:** A submarine at Depth 1 or more is submerged and uses the standard
  underwater combat rules (Total Warfare pp. 108-109 and 121). Only weapons on the
  Underwater Weapon Ranges table or torpedoes can fire underwater. The Moat's two medium
  lasers can fire there at ranges 0/1-2/3-4/5-6; its standard SRM-4 and LRM-5 cannot. A
  submerged boat can attack or be attacked only by another unit underwater, except with
  torpedoes; an attack against a surface vessel can always be made.
- **Torpedoes:** A dive boat design may mount torpedo launchers (SRT or LRT) in place of
  standard SRM or LRM launchers, with torpedo ammunition. Each mount is one or the other,
  never both, at the same mass and slots. Torpedoes follow the standard rules (Total
  Warfare p. 138): fire only from or into a water hex of Depth 1 or more, and the line of
  sight must pass through water of Depth 1 or more. The Moat sample keeps its standard
  SRM-4 and LRM-5, so only its medium lasers fire underwater.
- **Gear and assembly damage:** The conversion gear is one critical slot in the body. A
  critical hit on it jams the current mode for the rest of the game, as on a LAM. A hit
  during a change fails the change and leaves the boat in its old mode. The shared 3-ton
  lift and dive assembly has no critical slot of its own. A critical hit that destroys the
  vehicle's lift or dive equipment also locks the boat in its current mode until repaired.

## 5. Builder check

The samples use base unit types. All of them can be chosen and started in the Classic
BattleTech builder in every edition whose books print them:

| Sample | Base unit types | Editions that build them |
| --- | --- | --- |
| Gabion GBN-2S | tracked combat vehicle | every vehicle edition |
| Ravelin RVL-1 | VTOL, biped 'Mech | VTOL: every vehicle edition except Second Edition; biped: every edition |
| Palisade PLS-1 | hover, WiGE | hover: every vehicle edition; WiGE: current editions |
| Bartizan BTZ-1 | VTOL, WiGE | VTOL: every vehicle edition except Second Edition; WiGE: current editions |
| Buttress BTS-1 | tripod 'Mech, tracked vehicle | tripod: current editions at Advanced rules; tracked: every vehicle edition |
| Redoubt RDT-1 | Small Craft, superheavy 'Mech | current editions |
| Moat DVB-1 | hydrofoil, submarine | every vehicle edition except Second Edition |

The current editions are Total Warfare/TechManual and Core Rulebook/TechManual. Master Rules
Revised, Master Rules (1998), Rules of Warfare, the Compendium and the Manual print seven
vehicle types with no WiGE. Second Edition's CityTech prints only tracked, wheeled and hover.
Third Edition, Fourth Edition and Battledroids build no vehicles. The current editions build
tripods and superheavy 'Mechs at Advanced rules, and Small Craft; the older books do not
print those parts.

The test `packages/family-battletech/src/ui/fan-tro/FanTroBuilder.test.tsx` checks the builder
choices, the Moat hull figures and the starting records. It also checks the Conversion Gear
item: on offer at the Fan-made rules level, 1.5 tons at 5% on the 30-ton Moat hull, so the
hull adds up to 30 tons with no free mass.

## 6. Conversion gear price

The Classic builder has one Fan-made item, **Conversion Gear** (`conversion-gear-is`), in
`data/transformable-gear.ts`. Choose a size of 5%, 10% or 15% of the unit's mass. The item
weighs that share rounded up to the half ton and takes one critical slot (the body on a
vehicle, one in each leg on a tripod 'Mech). It is on offer at the Fan-made rules level.

| Gear size | Mass share | C-bill cost | Battle Value |
| --- | --- | --- | --- |
| 5% | 5% | 0.25 x base cost | +10% of base BV |
| 10% | 10% | 0.5 x base cost | +20% of base BV |
| 15% | 15% | 0.75 x base cost | +30% of base BV |

**C-bills:** conversion gear costs 5 times its mass share of the unit's base cost, added
before the final multiplier. This matches the published classes: 10% gear costs 0.5 times
the base cost, as on the QuadVee, and 15% gear costs 0.75 times, as on a standard LAM.
"Base cost" is the structural, weapon and equipment total before the gear is added and
before the final multiplier.

**Battle Value:** conversion gear adds twice its mass share to the unit's base Battle
Value, before the skill multiplier: 5% adds 10% (the same modifier as emplacement gear),
10% adds 20%, and 15% adds 30%. The item itself shows 0 BV in the item table, like the
QuadVee's wheels; the share is applied to the unit's total.

For the Moat at 5%, the gear fills the last 1.5 tons of the 30-ton hull. Its base cost is
537,500 C-bills, so the gear adds 134,375 C-bills before the final 1.4 multiplier and the
unit costs 940,625 C-bills. Its 669 base BV becomes 736.

## 7. What happens next

1. Settle the construction rules for one class at a time, starting with the VTOLAM and the
   rotor-wing vehicle.
2. Build the record sheets, then add the samples to the Classic builder if the rules hold.
3. Ask Pleiades Mechworks whether they want a transformable entry in their half of the page.
