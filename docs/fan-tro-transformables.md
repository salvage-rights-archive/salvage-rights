# Fan TROs: transformable unit samples

The first entries for the **Salvage Rights Archive Team** section of the Fan TROs page. This
file is the design work behind them: the unit types that can be made to change shape, the
samples we are starting, and their rules. All seven types in the team's TRO now have their
own rules and fluff write-ups: the emplacement vehicle, VTOLAM, shuttle LAM, motive-shift
vehicle, rotor-wing vehicle, tripod vehicle and dive boat.

The lockdown artillery rule is in `docs/house-rule-lockdown-artillery.md`. Its first unit,
the Gabion GBN-2S, shares the Fan TROs page with these samples.

## 1. What already changes shape in BattleTech

| Class | Modes | Mass | Where it comes from |
| --- | --- | --- | --- |
| Land-Air 'Mech (LAM) | 'Mech, AirMech, fighter | 55 t maximum | Star League; standard (three-mode) LAM 10% conversion gear since AeroTech (1986); bimodal LAM 15% (Interstellar Operations) |
| QuadVee | quad 'Mech, tracked or wheeled vehicle | 30 to 70 t | Clan Hell's Horses, in production from 3136 |
| Emplacement Vehicle (EV) | mobile gun, locked gun | 20 to 100 t | Our house rule; the Gabion GBN-2S |

Both canon classes are rare, costly and fragile. A new transformable class should carry the
same drawbacks: conversion gear costs mass, and a critical hit can lock the mode.

### 1.1 How much conversion gear: the canon checked, and the team's rule

Checked on 16 December 2026 against the rulebooks in the archive, oldest first:

- **AeroTech (FASA, 1986)**, the first LAM rules: "10 percent of the LAM's total weight
  must be devoted to the conversion equipment". The first LAMs already had three modes:
  'Mech, AirMech and fighter.
- **The BattleTech Manual: Rules of Warfare (FASA, 1987)**: the same 10%.
- **Interstellar Operations: Alternate Eras (Catalyst)**: a standard (three-mode) LAM still
  needs 10%; the bimodal LAM ('Mech and fighter, no AirMech) needs 15%, both rounded up to
  the whole ton. The bimodal LAM was the Terran Hegemony's first attempt (Allied AeroSpace,
  after the SLDF's 2680 commission); only a handful were built before the makers perfected
  the standard LAM. So the 15% is a deliberate rule for cruder early hardware, not a slip.
  The QuadVee's gear in the same book is 10%.

Canon charges less gear for more modes only because the two-mode LAM is the early prototype.
Note what the LAM's gear does not hold: its flight drive. A LAM flies on its jump jets,
bought as ordinary 'Mech equipment.

**The team's rule (owner, 16 December 2026).** Conversion equipment is two parts:

1. **The new mode's drive**, weighed as that unit type weighs it: a VTOL rotor is 10% of mass
   (canon), 'Mech tracks 10% (canon), a shuttle's flight drive 10% (team rule, like the
   rotor). A mode that needs no new drive pays nothing here.
2. **The conversion gear**, by era and number of modes:

| Gear | Share |
| --- | --- |
| Early bimodal prototype (the 2680s Hegemony LAMs and anything built that way) | 15% |
| Modern three-mode unit (the standard LAM) | 10% |
| Modern two-mode unit | 5% |

So a modern two-mode VTOLAM pays 10% rotor + 5% gear = **15%**. A three-mode VTOLAM (for
example one that can also hover with its legs out under the rotor) uses the same rotor and
the same legs, so its drive stays 10%, but its gear is the three-mode 10%: **20%** in all.
15% would make the third mode free, against both the canon LAM and the per-mode logic. The
same rule already gives the vehicle-to-vehicle classes their figures: a shared 10% lift or
rotor assembly plus 5% gear (Palisade, Bartizan, Moat). The team rounds to the half ton.

### 1.2 One build, as a LAM is built

A LAM is built once, under the 'Mech rules; its conversion equipment pays for everything the
other modes need. A cross-family convertible (VTOLAM, shuttle LAM, tripod vehicle) is built
the same way:

- The unit has **one build**. Its base form (the 'Mech) is the build of record and must
  weigh exactly its mass under that form's construction rules.
- **One record sheet, one set of criticals.** The unit is played on the build's sheet in
  every mode, as a LAM and a QuadVee are (Interstellar Operations: Alternate Eras pp. 100-109,
  127). Armour, structure, critical slots, heat and the crew are marked there whatever the
  mode, so nothing carries over at a change. The other mode's record gives only how that
  mode moves (and its Alpha Strike card); it is not weighed on its own (`modeSheetOf` on the
  record), and the sheet prints it on a modes page with the rules below.
- **Damage in the other mode** lands on the one sheet, by the LAM rule of the sheet's
  edition. A ground vehicle mode is played by the 'Mech combat rules, as a QuadVee in
  Vehicle mode is: the 'Mech Hit Location Table and 'Mech criticals (IO:AE p. 127). A VTOL
  mode reads the VTOL Hit Location Table and marks the side struck on the 'Mech sheet, as
  the older books mark a LAM fighter's (the Manual p. 75, the Compendium p. 105): a roll of 2
  strikes the head with a critical chance; the front strikes a torso (1D6: 1-2 left, 3-4
  center, 5-6 right); a side its arm, leg or side torso (1-2, 3-4, 5-6); the rear a torso's
  rear armour; a turret result an arm; a rotor result the rotor box, which the sheet adds for
  VTOL mode. A shuttle mode uses the LAM Fighter Hit Location Table (IO:AE p. 106).
- **Criticals by mode** follow the 'Mech rules on the sheet's slots in every mode. Their
  effect in a flying mode is read from the edition's LAM table (the AirMech column for VTOL
  mode, the Fighter column for shuttle mode, IO:AE p. 104; the older books' conversion
  limits otherwise). Leg actuator hits cost no movement in a vehicle mode, as on a QuadVee.
  A gyro hit, or an arm or leg actuator hit other than the hand or foot, stops a change to
  or from flight, as on a LAM; a ground mode changes as a QuadVee does, gyro hit or not.
- **Two vehicle modes** (motive-shift, rotor-wing, dive boat) share one vehicle sheet, the
  first mode's; its locations, criticals and motive results serve every mode. The rotor box
  is used only in VTOL mode.
- The conversion equipment carries what the other mode adds: the rotor of a VTOL, the
  flight drive, wings and landing frame of a shuttle, the tracks of a tripod. No
  vehicle structure, engine shielding or controls are weighed on top, as the LAM pays no
  fighter cockpit or fuselage.
- Items only one mode can use still count in the build: the 'Mech's gyro and shields, and
  the VTOL's jet booster, are part of the build in both modes. That is the price of the conversion.
- **Balance:** anything that flies carries its weight evenly. Put the same mass in each arm
  and in each side torso, within half a ton, so the hull hangs level in the air.

### 1.3 The super-heavy VTOL rotor

Checked against TechManual and Tactical Operations: Advanced Units and Equipment
(pp. 190-192). A super-heavy VTOL (31 to 60 tons) has **one rotor location**, like any
VTOL; a sheet may call it twin or co-axial, but that is description. The rotor costs 10% of
the vehicle's mass, rounded up to the half ton, so it grows with the hull. The extra weight
is carried by that larger rotor, the super-heavy 20% structure share and the higher
suspension factor (185 at 35 to 50 tons, 230 at 55 to 60). No second rotor and no extra
rotor mass are required. On a VTOLAM the rotor is the 10% part of the conversion
equipment, and the VTOL mode only takes its movement from the super-heavy table.

## 2. Every pairing worth trying

The question is which unit types share a mass band and a job. That is where a conversion
earns its gear weight.

| Pairing | Working class name | Mass band | Verdict |
| --- | --- | --- | --- |
| VTOL vehicle to biped 'Mech | VTOLAM | 20 to 60 t: 20 to 30 standard; 35 to 60 super-heavy VTOL (Advanced) | **Strong.** Fills a gap below the 55-ton LAM; super-heavy VTOL doubles its ceiling. Rules settled in section 5.1. Samples: Ravelin RVL-1 (30 t) and Glacis GLC-1 (60 t). |
| Small Craft (assault shuttle) to superheavy 'Mech | Shuttle LAM | 100 to 200 t | **Strong.** The only aerospace type that shares a mass band with superheavy 'Mechs. Rules settled in section 5.6. Sample: Redoubt RDT-1. |
| Hover vehicle to WiGE | Motive-shift vehicle | 20 to 50 t | **Strong.** Same hull, same gun, different terrain. Rules settled in section 5.4. Sample: Palisade PLS-1. |
| Tracked or wheeled vehicle to biped 'Mech | Walker vehicle | 20 to 55 t | Possible, but close to the QuadVee and the LAM. Wait. |
| VTOL vehicle to WiGE | Rotor-wing vehicle (RWV) | 10 to 60 t: 10 to 30 standard; 35 to 60 super-heavy VTOL (Advanced) | **Strong.** Approved; rules settled in section 5.3. Sample: Bartizan BTZ-1. |
| Tripod BattleMech to tracked vehicle | Tripod vehicle (TV) | 55 to 100 t | **Strong.** Approved and designed. Rules settled in section 5.5. Sample: Buttress BTS-1. |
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
`packages/family-battletech/src/data/fan-tro.ts`). Every type has its own class write-up
for rules and fluff on the page, and the chassis appear under their type. Every sample,
including the former prototypes (Redoubt, Palisade and Buttress), now has settled figures
and one record sheet: the 'Mech build's, or the first vehicle mode's, with the other modes
on its modes page (section 1.2).

The names were checked on 15 December 2026 against Sarna, mech.guide and Mordel.Net (all
public designs, canon and custom). No canon unit uses Ravelin, Redoubt, Palisade, Bartizan
or Buttress.

### 3.1 Ravelin RVL-1 (VTOLAM)

- **Type:** VTOL vehicle to biped 'Mech.
- **Mass:** 30 tons in both modes.
- **VTOL mode:** cruise 8, flank 12.
- **'Mech mode:** walk 4, run 6; no jump jets.
- **Jet booster:** none, so the sheet serves the older rulebooks that offer the Ravelin.
- **Build:** one build, as a 30-ton biped 'Mech (standard 120 fusion, 11 single heat sinks);
  the 'Mech sheet is its one sheet in both modes (section 1.2).
- **Conversion equipment:** 4.5 tons (15%: rotor 3 tons, gear 1.5 tons), one body slot in VTOL mode and one center
  torso slot in 'Mech mode.
- **Armament:** 2 medium lasers, 1 SRM-4, 1 machine gun; 1 ton SRM-4, 0.5 ton machine gun.
  The SRM-4 sits in the right torso and its ammunition in the left with the machine gun:
  two tons a side, level in flight.
- **Armour:** 6.5 tons standard, 104 points on its one sheet.
- **Battle Value and cost:** BV 751 in 'Mech mode, 770 in VTOL mode; 3,341,520 C-bills.
- **Idea:** the rotor mast folds across the back and locks. In flight it is a scout VTOL. On the ground it is a light 'Mech.
- **Rules settled:** VTOLAM rules are in section 5.1. The rotor works only in VTOL mode
  and gives no jump MP; a VTOLAM mounts no jump jets.
  Rotor damage applies only in VTOL mode. A forced landing leaves the unit in VTOL mode on
  the ground, where it can change later if its gear works.
- **Record sheet:** one, the biped 'Mech sheet, for both modes. Its modes page prints VTOL
  mode's movement, the rotor box, where VTOL-mode hits land, firing arcs and criticals by
  mode under the sheet's edition (section 1.2).
- **Name:** checked; no canon unit uses it. It is not the VTOLAM posted by Bishop Steiner or
  by any other maker.

### 3.2 Redoubt RDT-1 (Shuttle LAM)

- **Type:** Small Craft assault shuttle to superheavy 'Mech.
- **Mass:** 150 tons in both modes.
- **Build:** one build, as a 150-ton superheavy biped 'Mech, played on that one sheet in both
  modes (section 1.2). The shuttle stays a true Small Craft, with Structural Integrity.
- **Shuttle mode:** thrust 3/5; SI 45; 5 tons of fuel; crew 4 (3 to run the craft,
  1 gunner); 5-ton infantry bay (one foot platoon) and steerage quarters
  for 4 (20 tons); 15.5 tons armour (248 points), the same plating as in 'Mech mode.
- **'Mech mode:** walk 2, run 3, superheavy chassis with 30 tons of structure; 10 single
  heat sinks; 15.5 tons armour (248 points); the shuttle's hold as separate items (29 tons):
  a foot infantry bay (5 tons) and four steerage quarters (20 tons) in the left torso, and
  4 tons of flight fuel in a liquid cargo bay in the center torso. It carries no dry cargo;
  the shuttle card shows IT5, the 'Mech card LCT4 (the fuel bay, docs/house-rule-cargo.md)
  and IT5. (Owner, 17 December 2026: the 5-ton cargo bay and 2.5 tons of armour gave way to
  the full 15% conversion equipment.)
- **Conversion equipment:** 22.5 tons (15%: flight drive 10%, gear 5%), center torso in 'Mech mode and landing
  frame in shuttle mode. It carries the wings, landing frame, avionics, fuel pumps and the
  first ton of fuel, as a LAM's gear does.
- **Structural Integrity:** 45, the center torso's internal structure points, as a LAM's
  (Interstellar Operations: Alternate Eras p. 102). The frame is one frame: in shuttle mode it
  is the SI, in 'Mech mode the internal structure.
- **Battle Value and cost:** BV 1,787 in 'Mech mode and 894 in shuttle mode; 43,874,250
  C-bills.
- **Armament:** 1 Sniper artillery piece in a turret, 2 medium lasers; 2 tons Sniper
  (two 1-ton bins).
- **Armour:** 15.5 tons standard, 248 points, in both modes: the wings and panels fold, they do not
  grow. A Small Craft adds its SI to each facing as free armour (TechManual pp. 190-191), but
  for a shuttle LAM those points are the frame, not plating: in 'Mech mode the same frame is
  the internal structure. The team's rule leaves the free armour off the shuttle record, so
  its Battle Value and Alpha Strike card count the frame once, as structure.
- **Idea:** an assault shuttle that lands, folds its wings and stands up as a superheavy
  'Mech. The Sniper gives the slow 'Mech full artillery support when it stands still.
- **Rules settled:** Shuttle LAM rules are in section 5.6: 100 to 200 tons at Advanced
  rules, 15% conversion equipment, one build, SI from the build's frame, one power plant for walk
  MP and thrust, four crew (three to run the craft and one gunner), and a turret that
  traverses in 'Mech mode but fires only into the nose arc in shuttle mode. The 'Mech build
  weighs exactly 150 tons; the shuttle record is not weighed on its own.
- **Record sheet:** one, the superheavy 'Mech sheet, for both modes. Its modes page prints
  the shuttle's thrust, SI and fuel, the LAM Fighter Hit Location and Firing Arcs Tables and
  criticals by mode (section 1.2).
- **Name:** checked; no canon unit uses it. Canon uses "Redoubt" for fortified sites (such as
  Redoubt Sydney) and has a DropShip named Redoubtable, but no unit is called Redoubt.

### 3.3 Palisade PLS-1 (motive-shift vehicle)

- **Type:** combat vehicle, hover to WiGE.
- **Mass:** 50 tons in both modes.
- **Hover mode:** cruise 8, flank 12.
- **WiGE mode:** cruise 6, flank 9.
- **Engine:** 175 standard fusion, 10.5 tons; 14 single heat sinks (4 tons added).
- **Conversion gear:** 2.5 tons (5%), one critical slot in the body.
- **Armament:** 1 large laser, 2 medium lasers, 1 SRM-4; 1 ton SRM-4.
- **Armour:** 10.5 tons standard, 168 points (front 52, sides 41/41, rear 34).
- **Mass:** 5 structure + 2.5 controls + 10.5 engine + 5 lift + 2.5 gear + 4 heat sinks
  + 10.5 armour + 5 large laser + 2 medium lasers + 2 SRM-4 + 1 SRM ammo = 50 tons.
- **Idea:** the skirts lift and stub wings unfold, and the hover tank rides the ground
  effect as a WiGE.
- **Rules settled:** motive-shift rules are in section 5.4: 20 to 50 tons, one engine
  rated to give both modes' speeds, a shared 10% lift assembly, and 5% conversion gear in
  one body slot. The change takes one full turn on the ground with no move or fire, and a
  gear hit jams the mode.
- **Record sheet:** one, the hover vehicle sheet, for both modes; its modes page prints
  WiGE mode's movement (section 1.2).
- **Name:** checked; no canon unit uses it.

### 3.4 Bartizan BTZ-1 (rotor-wing vehicle)

- **Type:** VTOL vehicle to WiGE.
- **Mass:** 30 tons in both modes. Under standard rules the class tops out at 30 tons
  because its VTOL mode cannot be heavier; with super-heavy VTOL rules it reaches 60 tons
  at Advanced rules, while a WiGE may weigh up to 80 tons (160 tons super-heavy).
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
- **Rules settled:** rotor-wing vehicle rules are in section 5.3. Rotor hits apply only in
  VTOL mode; the rotor and wing are one shared assembly. The change needs the unit on the
  ground and takes one turn with no move or fire. A critical hit on the gear locks the
  current mode. The rotor is also the wing, so a destroyed rotor or lift assembly grounds the
  craft in either mode and locks it in its mode until repaired.
- **Crew:** one crewman drives and fights in both modes.
- **Record sheet:** one, the VTOL vehicle sheet, for both modes; its modes page prints
  WiGE mode's movement, and the rotor box serves VTOL mode only (section 1.2).
- **Name:** checked; no canon unit uses it.

### 3.5 Buttress BTS-1 (tripod vehicle)

- **Type:** tripod support BattleMech to tracked recovery vehicle.
- **Mass:** 80 tons in both modes.
- **'Mech mode:** tripod; walk 4, run 6; 360-degree torso twist; two arms.
- **Vehicle mode:** tracked; cruise 4, flank 6; no turret.
- **Build:** one build, as the tripod 'Mech, on the QuadVee model; the 'Mech sheet is its
  one sheet in both modes (section 1.2).
- **Engine:** 320 XL fusion, 11.5 tons. It gives walk 4 in 'Mech mode and cruise 4 in
  tracked mode. Ten single heat sinks.
- **Chassis:** 9 tons tripod structure (8 tons plus 10%, rounded up to the half ton),
  4-ton tripod cockpit (two crew), 4-ton gyro.
- **Conversion gear:** 4 tons (5%: a modern two-mode unit), one critical slot in each leg.
- **Tracks:** 8 tons (10%, the canon 'Mech tracks), one critical slot in each of the
  three legs.
- **Armament:** 2 medium lasers, 2 machine guns; 0.5 ton machine gun ammo (100 shots).
- **Equipment:** 1 lift hoist (3 tons; lifts up to 40 tons), 19-ton cargo bay.
- **Armour:** 14 tons standard, 224 points.
- **Mass (the build):** 9 structure + 4 cockpit + 11.5 engine + 4 gyro + 4 gear + 8 tracks
  + 3 weapons + 0.5 ammo + 3 hoist + 19 cargo + 14 armour = 80 tons. No vehicle structure,
  controls or engine shielding are weighed: as on a QuadVee, the gear and tracks pay for
  the tracked mode. (The earlier figures weighed each mode on its own and gave 22 tons of
  cargo; the one-build rule costs 3 tons of it.)
- **Battle Value and cost:** BV 1,135 in 'Mech mode, 898 in vehicle mode; 21,164,700
  C-bills.
- **Idea:** the tripod walks where tracks cannot go. Its arms and lift hoist lift a wrecked
  'Mech or a cargo container. To haul the load, the side legs fold back as track frames,
  the center leg folds flat under the nose, and the arms fold forward as a recovery boom.
- **Rules settled:** tripod vehicle rules are in section 5.5: 55 to 100 tons, 5%
  conversion gear and 10% tracks, each one slot in each leg, one build, 360-degree torso twist
  in 'Mech mode, no turret in vehicle mode, and a destroyed leg prevents a mode change. A
  gear hit jams the current mode.
- **Record sheet:** one, the tripod 'Mech sheet, for both modes, as a QuadVee's. Its modes
  page prints tracked mode's movement and the QuadVee rules for vehicle mode (section 1.2).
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
- **Record sheet:** one, the hydrofoil vehicle sheet, for both modes. It prints the dive
  boat rules in its notes box, and its modes page prints submarine mode's movement.
- **Name:** checked 15 December 2026; no canon unit called Moat was found on Sarna,
  mech.guide or Mordel.Net.

### 3.7 Glacis GLC-1 (VTOLAM)

- **Type:** VTOL vehicle to biped 'Mech.
- **Mass:** 60 tons in both modes.
- **VTOL mode:** cruise 7, flank 11, moving as a 60-ton super-heavy VTOL.
- **'Mech mode:** walk 4, run 6; no jump jets.
- **Jet booster:** VTOL Jet Booster, 1 ton (a tenth of the 6-ton engine, rounded up),
  center torso; VTOL mode only.
- **Build:** one build, as a 60-ton biped 'Mech; the 'Mech sheet is its one sheet in both
  modes (section 1.2).
- **Engine:** 240 XL fusion, 6 tons. The XL frees the tonnage for the second shield.
- **Conversion equipment:** 9 tons (15%: rotor 6 tons, gear 3 tons), one body slot in VTOL mode and one center
  torso slot in 'Mech mode. It carries the rotor, flight controls and drive.
- **Heat sinks:** 15 single.
- **Armament:** 2 medium lasers, 1 LRM-10, 1 TAG; 3 tons LRM-10 (36 shots) with CASE in
  both side torsos. A small shield on each arm (2 tons, 3 slots each; Experimental
  equipment on this custom design); in VTOL mode they stow against the hull.
- **Armour:** 11 tons standard, 176 points on its one sheet.
- **Mass (the build):** 6 structure + 6 engine + 3 gyro + 3 cockpit + 1 jet booster + 9 rotor and gear
  + 11 armour + 2 medium lasers + 5 LRM-10 + 1 TAG + 3 LRM ammo + 1 CASE (two) + 4 shields
  + 5 heat sinks = 60 tons (15 heat sinks, 10 of them free: nine inside the engine, six
  placed in the head, both legs and the left torso).
- **Balance:** each arm holds a shield and a medium laser (3 tons); each side torso holds
  6.5 tons: the LRM-10, 1 ton of ammunition and CASE on the right, the TAG, 2 tons of
  ammunition, CASE and three heat sinks on the left.
- **Battle Value and cost:** BV 1,335 in 'Mech mode, 1,223 in VTOL mode; 16,446,080
  C-bills.
- **Idea:** the heavy VTOLAM: a super-heavy rotor gunship that lands and stands as a
  60-ton biped 'Mech. The TAG spots for the LRM-10 and the rest of the line; the medium
  lasers cover close defence.
- **Rules settled:** VTOLAM rules are in section 5.1 and the super-heavy VTOL limits are
  in section 5.2. At 60 tons the engine gives walk 4 in 'Mech mode and VTOL cruise
  floor((240 + 230) / 60) = 7; flank is ceil(7 x 1.5) = 11.
- **Record sheet:** one, the standard biped 'Mech sheet, for both modes; its modes page
  prints the super-heavy VTOL mode's movement, the rotor box and the class rules (section 1.2).
- **Name:** checked 15 December 2026; no canon unit called Glacis was found on Sarna.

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

## 5. Transformable class rules

All of the transformable classes are approved with the rules below. Section 5.1 settles
the VTOLAM; section 5.2 shows what the super-heavy VTOL rules do to the class limits and
to the rotor-wing vehicle; section 5.3 settles the rotor-wing vehicle; sections 5.4 to 5.6
settle the motive-shift vehicle, the tripod vehicle and the shuttle LAM.

### 5.1 VTOLAM rules

- **Mass and rules level:** A VTOLAM weighs 20 to 60 tons in 5-ton steps. A 20 to 30-ton
  hull uses standard VTOL rules. A 35 to 60-ton hull uses the super-heavy combat vehicle
  rules for its VTOL mode (Tactical Operations: Advanced Units and Equipment p. 190), so it
  needs Advanced rules. 'Mech mode is always a standard biped 'Mech, never a superheavy
  'Mech: superheavy 'Mechs start at 105 tons.
- **One build:** the unit is built once, as a standard biped 'Mech (section 1.2), and played
  on that one sheet in both modes. The VTOL record gives VTOL mode's movement.
  No vehicle structure, engine shielding, controls or rotor are weighed: the conversion
  gear carries them, whatever the mass band. Spread the weight evenly for flight.
- **Conversion equipment:** 15% of mass (section 1.1): the rotor, 10%, and the gear, 5% for a modern two-mode unit (a three-mode VTOLAM pays 10% gear, 20% in all), rounded up
  to the half ton, in one critical slot: the body in VTOL mode and the center torso in
  'Mech mode. A critical hit
  jams the current mode for the rest of the game. A hit during a change fails the change
  and leaves the unit in its old mode.
- **Engine and movement:** One engine serves both modes. The 'Mech walk MP sets the engine
  rating (tons x walk MP, rounded up to the next 5 and capped at 400). VTOL cruise MP is
  (rating + VTOL suspension factor) / tons, rounded down; flank MP is 1.5 x cruise, rounded
  up. The suspension factor is 95 at 20 tons, 140 at 25 to 30 tons, 185 at 35 to 50 tons
  and 230 at 55 to 60 tons. Example: the 30-ton Ravelin has a 120-rated engine;
  (120 + 140) / 30 = 8.67, so cruise 8 and flank 12.
- **Rotor and jet booster:** A VTOLAM mounts no jump jets: the rotor gives its lift, and
  it works only in VTOL mode. For speed it may mount a VTOL Jet Booster (Tactical
  Operations: Advanced Units and Equipment p. 162, Experimental): a tenth of the 'Mech
  build's engine weight, rounded up to the half ton, in one torso slot (the fan-made
  VTOLAM Jet Booster item on the 'Mech sheet, the canon booster on the VTOL sheet). It
  works only in VTOL mode, as MASC does for a 'Mech. The booster needs the current rules;
  a VTOLAM offered in the older rulebooks (the Ravelin) carries none.
- **Rotor and mode damage:** Rotor damage applies only in VTOL mode. A destroyed rotor
  forces a standard VTOL crash. A surviving VTOLAM may still change to 'Mech mode on the
  ground if its gear works, and it cannot return to VTOL mode until the rotor is repaired.
  A jammed mode cannot change at all.
- **Mode change:** A scenario starts the unit in either mode. The unit changes mode only
  on the ground, never in the air or while prone. The change takes one full turn with no
  movement and no fire; during that turn it uses the rules of its old mode. At the end of
  the turn it is in the new mode in the same hex with the same facing. A forced landing
  leaves the unit in VTOL mode on the ground; it may change later when its gear works.
- **Crew, heat and fire arcs:** One crewman pilots and fights in both modes, like a LAM.
  The unit uses the BattleMech heat scale in both modes. It has one sheet, the 'Mech's: in
  VTOL mode hits land on it as section 1.2 sets out, with the rotor box added. In VTOL mode
  the torso does not twist; head, torso and arm weapons fire forward (an arm's also into its
  side), rear-mounted and leg weapons aft, as a LAM fighter's legs do.

### 5.2 What the super-heavy VTOL does to the mass limits

The standard combat vehicle tables cap a VTOL at 30 tons. The super-heavy combat vehicle
rules (Tactical Operations: Advanced Units and Equipment p. 190) cap a super-heavy VTOL at
60 tons, give it a 20% structure share, four facings plus one rotor, and suspension factors
of 185 at 35 to 50 tons and 230 at 55 to 60 tons. The same table still stops short of the
100-ton hover and 160-ton WiGE limits, so 60 tons is the hard ceiling of the VTOL mode.

| Pair | Standard ceiling | With super-heavy VTOL | Class mass band |
| --- | --- | --- | --- |
| VTOLAM | 30 t | 60 t (VTOL mode, Advanced rules) | 20 to 30 t standard; 35 to 60 t Advanced |
| Rotor-wing vehicle | 30 t (WiGE 80 t) | 60 t (WiGE up to 160 t) | 10 to 30 t standard; 35 to 60 t Advanced |

- **VTOLAM:** the ceiling doubles from 30 to 60 tons and the class spans 20 to 60 tons in
  5-ton steps. The 35 to 60-ton band overlaps the 35 to 55-ton LAM, but has no space or
  fighter mode. It cannot become a superheavy 'Mech, since those start at 105 tons. The
  super-heavy table sets only the VTOL movement: the unit is built as the 'Mech, and its 15%
  conversion gear carries the rotor (section 1.3). Example at 60 tons: a walk-4 'Mech needs a 240-rated engine, so
  VTOL cruise is floor((240 + 230) / 60) = 7 and flank is ceil(7 x 1.5) = 11.
- **Rotor-wing vehicle:** the ceiling rises from 30 to 60 tons because the VTOL mode is the
  limiting half; a WiGE can already reach 80 tons standard and 160 tons super-heavy. The
  same shared-frame rule above 30 tons applies: 20% of mass for structure in both modes.
- **Unchanged:** the LAM stays at 55 tons, shuttle LAM 100 to 200 tons, motive-shift
  vehicle 20 to 50 tons, tripod vehicle 55 to 100 tons, dive boat 20 to 100 tons, and the
  standard-rules ceiling of both VTOL pairings stays 30 tons. The Ravelin and Bartizan stay
  30-ton standard-rules samples; the Glacis is the 60-ton Advanced-rules VTOLAM sample.

### 5.3 Rotor-wing vehicle rules

- **Mass and rules level:** A rotor-wing vehicle weighs 10 to 60 tons in 5-ton steps. A 10
  to 30-ton hull uses standard VTOL rules. A 35 to 60-ton hull uses the super-heavy
  combat vehicle rules for its VTOL mode (Tactical Operations: Advanced Units and Equipment
  p. 190), so it needs Advanced rules. Its WiGE mode stays within the standard 80-ton WiGE
  limit (160 tons super-heavy); the VTOL side is the limiting half.
- **Shared chassis:** Both modes use the same mass, engine, armour tonnage, weapons,
  ammunition, heat sinks and gear. Above 30 tons the shared frame uses the super-heavy
  vehicle's structure share (a fifth of mass) in both modes; at 10 to 30 tons it uses the
  standard tenth.
- **Rotor and wing assembly:** The rotor and the wing are one shared assembly of 10% of
  mass, rounded up to the half ton. It is the rotor in VTOL mode and the lift equipment and
  stub wing in WiGE mode; it has no critical slot of its own.
- **Conversion gear:** 5% of mass, rounded up to the half ton, in one critical slot in the
  body. A critical hit on it jams the current mode for the rest of the game. A hit during a
  change fails the change and leaves the unit in its old mode.
- **Engine and movement:** One engine serves both modes. Its rating gives each mode's
  cruising MP from that mode's suspension factor: cruising MP is (rating + suspension
  factor) / tons, rounded down; flank MP is 1.5 x cruising, rounded up. A WiGE still needs
  at least 5 cruising MP. Example: a 30-ton hull with a 100-rated engine has suspension
  factor 140 as a VTOL, so (100 + 140) / 30 = 8, cruise 8 and flank 12; as a WiGE it has
  suspension factor 80, so (100 + 80) / 30 = 6, cruise 6 and flank 9. At 35 to 60 tons the
  VTOL suspension factors are 185 at 35 to 50 tons and 230 at 55 to 60 tons; the WiGE factor
  comes from the WiGE table.
- **Mode change:** A scenario starts the unit in either mode. The unit changes mode only on
  the ground, never in the air. The change takes one full turn with no movement and no fire;
  during that turn it uses the rules of its old mode. At the end of the turn it is in the
  new mode in the same hex with the same facing. A forced landing leaves a VTOL-mode unit
  on the ground; it may change later if its gear works.
- **Rotor, wing and mode damage:** The rotor and wing are one shared assembly, marked once
  on the one sheet. The rotor box is struck only in VTOL mode, and its damage stays marked
  when the blades fold. A destroyed rotor forces a standard VTOL crash, and whatever survives
  has lost its wing too: it cannot fly in either mode or change mode until the rotor is
  repaired. In WiGE mode, a motive result that destroys the lift equipment brings the craft
  down under the WiGE rules and likewise locks it in its mode until repaired. (Settled
  2026-12-16: the earlier text let a survivor change to WiGE mode, which contradicted the
  shared assembly.)
- **Crew, heat and fire arcs:** One crewman drives and fights in both modes, as on the
  Bartizan. The unit uses the vehicle heat rules in both modes and one vehicle sheet. The
  rotor box is struck only in VTOL mode; WiGE mode reads the ground hit table, which has no
  rotor result.

### 5.4 Motive-shift vehicle rules

- **Mass and rules level:** A motive-shift vehicle weighs 20 to 50 tons in 5-ton steps and
  uses standard rules. Hover mode and WiGE mode share the same mass, structure, controls,
  engine, armour, weapons, ammunition, heat sinks and gear. Structure is 10% of mass and
  the shared lift assembly is 10% of mass; the hover skirts and lift fans become the WiGE's
  lift equipment and stub wings.
- **Conversion gear:** 5% of mass, rounded up to the half ton, in one critical slot in the
  body. A critical hit on it jams the current mode for the rest of the game. A hit during a
  change fails the change and leaves the unit in its old mode.
- **Engine and movement:** One engine serves both modes. Its rating gives each mode's
  cruising MP from that mode's suspension factor: cruising MP is (rating + suspension
  factor) / tons, rounded down; flank MP is 1.5 x cruising, rounded up. A WiGE still needs
  at least 5 cruising MP. Example: a 50-ton hull with a 175-rated engine has hover cruise 8
  and flank 12, and WiGE cruise 6 and flank 9.
- **Mode change:** A scenario starts the unit in either mode. The unit changes mode only on
  the ground and never in flight. The change takes one full turn with no movement and no
  fire; during that turn it uses the rules of its old mode. At the end of the turn it is in
  the new mode in the same hex with the same facing. A WiGE in flight cannot change mode.
- **Damage, crew and heat:** Motive hits apply in the current mode. A destroyed lift
  assembly or motive system locks the current mode until repaired; a unit on the ground may
  still change if its conversion gear works. The crew is the standard vehicle crew, the
  unit uses vehicle heat rules in both modes, and firing arcs follow the record sheet of the
  current mode.

### 5.5 Tripod vehicle rules

- **Mass and rules level:** A tripod vehicle weighs 55 to 100 tons in 5-ton steps and needs
  Advanced rules. BattleMech mode is a standard tripod; vehicle mode is a tracked combat
  vehicle. The unit is built once, as the tripod 'Mech, on the QuadVee model (section
  1.2), and played on that one sheet in both modes, as a QuadVee is; the vehicle record
  gives tracked mode's movement.
- **Chassis, conversion gear and tracks:** The tripod's structure is 10% of mass plus 10%,
  rounded up to the half ton; it has a two-crew tripod cockpit and a standard gyro.
  Conversion gear is 5% of mass (a modern two-mode unit), rounded up to the half ton, and takes one
  critical slot in each leg. Tracks are 10% of mass, one slot in each of the three legs,
  as on a QuadVee; no vehicle structure, controls or engine shielding are weighed. A
  critical hit on any gear slot jams the current mode; a hit during a change fails the
  change. A tripod with a missing leg or a destroyed hip or leg actuator cannot change mode.
- **Engine and movement:** One engine serves both modes. Walk MP is (rating / tons), rounded
  down, and run MP is 1.5 x walk; tracked cruise MP is (rating / tons), rounded down, and
  flank MP is 1.5 x cruise. Example: an 80-ton hull with a 320-rated engine has walk 4, run
  6 and cruise 4, flank 6.
- **Mode change:** A scenario starts the unit in either mode. The unit changes mode only on
  the ground. The change takes one full turn with no movement and no fire; during that turn
  it uses the rules of its old mode. At the end of the turn it is in the new mode in the
  same hex with the same facing.
- **Torso, arms and equipment:** In 'Mech mode the torso twists 360 degrees. In vehicle mode
  there is no turret; weapons fire in the arcs printed on the sheet. A lift hoist, cargo bay
  and other support gear work in both modes with the same capacity. The arms fold forward
  as the recovery boom in vehicle mode.
- **Damage, crew and heat:** Two crew serve in both modes. Vehicle mode is played as a
  QuadVee's (IO:AE p. 127): the 'Mech Hit Location Table and 'Mech criticals on the one
  sheet, heat as in 'Mech mode, no Jumping MP, no rolls to avoid falls, and leg actuator hits
  cost no movement. A destroyed leg immobilises the unit until repaired and prevents a mode
  change.

### 5.6 Shuttle LAM rules

- **Mass and rules level:** A shuttle LAM weighs 100 to 200 tons in 5-ton steps and needs
  Advanced rules. Shuttle mode is an aerodyne or spheroid Small Craft; 'Mech mode is a
  superheavy biped BattleMech. Both modes use the same mass.
- **One build:** The unit is built once, as the superheavy 'Mech, and must weigh exactly
  its mass (section 1.2). It is played on that one sheet in both modes, as a LAM is. The
  shuttle's SI is the center torso's internal structure, as a LAM fighter's, and it takes no
  free Small Craft armour: that frame is the 'Mech's internal structure. The
  shuttle record gives shuttle mode's thrust, SI and fuel, and is not weighed on its own. The shuttle's
  bays, quarters and any fuel beyond the gear's free ton are weighed in the build, each as
  its own item: cargo as the canon cargo item, fuel as canon liquid cargo, and bays and
  quarters as the team's transformable hold items (a BattleMech may not mount the canon ones), at the canon weight
  and price.
- **Structural Integrity:** The shuttle stays a Small Craft, not a fighter. Its SI is the
  build's internal structure read at the Small Craft rate: SI = structure tons x 200 / tons
  for an aerodyne (x 500 for a spheroid), rounded down, within the Small Craft's SI range.
  So the SI weighs what the frame weighs. Like any Small Craft, it adds its SI to the armour
  of each facing free (TechManual pp. 190-191).
- **Conversion equipment:** 15% of mass (section 1.1): the flight drive, 10%, and the gear, 5% for a modern two-mode unit, rounded up to the half
  ton, in the center torso slot in 'Mech mode and the landing frame in shuttle mode. It
  carries the wings, landing frame, avionics, fuel pumps and 1 ton of fuel. A critical hit
  jams the current mode; a hit during a change fails the change.
- **Movement:** One power plant serves both modes. It gives 1 to 3 Walking MP in 'Mech mode
  and 1 to 3 Safe Thrust (Thrust 1/2 to 3/5) in shuttle mode; both figures are fixed when
  the hull is laid down. No jump jets are mounted unless bought as BattleMech equipment, and
  they work only in 'Mech mode.
- **Crew, heat and turret:** Four crew serve in both modes (three to run the craft and
  one gunner). The unit uses the BattleMech heat scale in both modes. A turreted gun may traverse in 'Mech mode; in shuttle mode it
  fires only into the nose arc. In shuttle mode hits land on the one sheet by the LAM
  Fighter Hit Location Table and weapons fire by the LAM Fighter Firing Arcs Table (IO:AE
  p. 106).
- **Mode change and damage:** A scenario starts in either mode. The unit changes mode only
  on the ground; the change takes one full turn with no movement and no fire, using the old
  mode's rules, and ends in the new mode in the same hex and facing. A shuttle cannot change
  mode in flight. Destroying the landing frame or the shuttle wings locks the unit in its
  current mode until repaired. A shuttle that crashes or suffers SI 0 is destroyed before it
  can change.

## 6. Builder check

The samples use base unit types. All of them can be chosen and started in the Classic
BattleTech builder in every edition whose books print them:

| Sample | Base unit types | Editions that build them |
| --- | --- | --- |
| Gabion GBN-2S | tracked combat vehicle | every vehicle edition |
| Ravelin RVL-1 | VTOL, biped 'Mech | VTOL: every vehicle edition except Second Edition; biped: every edition |
| Palisade PLS-1 | hover, WiGE | hover: every vehicle edition; WiGE: current editions |
| Bartizan BTZ-1 | VTOL, WiGE | VTOL: every vehicle edition except Second Edition; WiGE: current editions |
| Glacis GLC-1 | super-heavy VTOL, biped 'Mech | current editions at Advanced rules |
| Buttress BTS-1 | tripod 'Mech, tracked vehicle | tripod: current editions at Advanced rules; tracked: every vehicle edition |
| Redoubt RDT-1 | Small Craft, superheavy 'Mech | current editions |
| Moat DVB-1 | hydrofoil, submarine | every vehicle edition except Second Edition |

The current editions are Total Warfare/TechManual and Core Rulebook/TechManual. Master Rules
Revised, Master Rules (1998), Rules of Warfare, the Compendium and the Manual print seven
vehicle types with no WiGE. Second Edition's CityTech prints only tracked, wheeled and hover.
Third Edition, Fourth Edition and Battledroids build no vehicles. The current editions build
tripods and superheavy 'Mechs at Advanced rules, and Small Craft; the older books do not
print those parts at their normal rules levels. Their Unlimited level lifts the list and
shows tripod and superheavy weights, but that is not an offer at the Fan-made level the
samples use. A 35 to 60-ton VTOLAM or rotor-wing vehicle starts from the current editions'
super-heavy VTOL hull at Advanced rules; its other mode is still a standard 'Mech or WiGE.

This table checks that the base hull types can be started. Section 9 records the exact
editions that will offer each transformable type, its builders and its samples.

The test `packages/family-battletech/src/ui/fan-tro/FanTroBuilder.test.tsx` checks the builder
choices, the Moat hull figures and the starting records. It also checks the Conversion Gear
item: on offer at the Fan-made rules level, 1.5 tons at 5% on the 30-ton Moat hull, so the
hull adds up to 30 tons with no free mass. The focused test
`packages/family-battletech/src/ui/fan-tro/team-samples-edition-matrix.test.ts` reads section 9 and
checks its edition matrix against the builder choices, vehicle motives, tripod and superheavy
configuration rules and Small Craft types.

## 7. Conversion gear price

The Classic builder has one Fan-made item, **Conversion Gear** (`conversion-gear-is`), in
`data/transformable-gear.ts`. Choose a size of 5%, 10%, 15% or 20% of the unit's mass. The item
weighs that share rounded up to the half ton and takes one critical slot (the body on a
vehicle, one in each leg on a tripod 'Mech). It is on offer at the Fan-made rules level.

| Gear size | Mass share | C-bill cost | Battle Value |
| --- | --- | --- | --- |
| 5% | 5% | 0.25 x base cost | +10% of base BV |
| 10% | 10% | 0.5 x base cost | +20% of base BV |
| 15% | 15% | 0.75 x base cost | +30% of base BV |
| 20% | 20% | 1 x base cost | +40% of base BV |

**C-bills:** conversion gear costs 5 times its mass share of the unit's base cost, added
before the final multiplier: 10% gear (two modes) costs 0.5 times the base cost and 15%
gear (three modes) 0.75 times. Under the team's rule (section 1.1) the size follows the
number of modes.
"Base cost" is the structural, weapon and equipment total before the gear is added and
before the final multiplier.

**Battle Value:** conversion gear adds twice its mass share to the unit's base Battle
Value, before the skill multiplier: 5% adds 10% (the same modifier as emplacement gear),
10% adds 20%, 15% adds 30% and 20% adds 40%. The item itself shows 0 BV in the item table, like the
QuadVee's wheels; the share is applied to the unit's total.

For the Moat at 5%, the gear fills the last 1.5 tons of the 30-ton hull. Its base cost is
537,500 C-bills, so the gear adds 134,375 C-bills before the final multiplier. The
hydrofoil uses the 1.4 multiplier (75 divisor) and costs 940,625 C-bills; the submarine
uses 1.6 (50 divisor) and costs 1,075,000 C-bills. Its 669 base BV becomes 736 in both
modes.

## 8. What happens next

1. All seven SRAT TRO types have settled class rules, fluff write-ups and record sheets for
   every mode; the walker vehicle and the other pairings in section 2 still wait.
2. Section 9 records the edition offering decision. The app now offers the samples in every
   edition that section 9 lists: the two current editions offer all eight; Master Rules,
   Revised; Master Rules (1998); Rules of Warfare; and the Compendium offer the Gabion,
   Ravelin and Moat; the Manual offers the Ravelin and Moat. The other classes wait for
   their builders in those editions.
3. Ask Pleiades Mechworks whether they want a transformable entry in their half of the page.

## 9. Editions that offer the transformable types and builders

Worked backwards from the current editions. The Classic editions are in the order the
edition picker offers them, newest first. "Current" means Core Rulebook/TechManual
(`bcr-tm`) and Total Warfare/TechManual (`total-warfare`). The samples are Fan-made level,
so the gear needs the Fan-made level; tripods and superheavy 'Mechs need Advanced rules or
higher, which the Fan-made level reaches. The app offers each sample in the editions below;
the focused test `packages/family-battletech/src/ui/fan-tro/team-samples-edition-matrix.test.ts`
reads this section and checks it against the real builder choices.

### 9.1 By edition

| Edition | Builders opened in the edition | Transformable types and samples it offers | Limit |
| --- | --- | --- | --- |
| Core Rulebook / TechManual (current) | 'Mech (biped, quad, tripod, superheavy); Vehicle (tracked, wheeled, hover, WiGE, VTOL, naval, hydrofoil, submarine; superheavy at Advanced); Aero (Small Craft and other aero types) | All seven types: emplacement vehicle (Gabion), VTOLAM (Ravelin, Glacis), motive-shift vehicle (Palisade), rotor-wing vehicle (Bartizan), tripod vehicle (Buttress), dive boat (Moat), shuttle LAM (Redoubt); and three that do not transform: the Barbican, a tandem-rotor VTOL, and the rebuilt Duke, MASH Truck and Perigrine Falcon (a Land-Air 'Mech of the book's own kind) | Fan-made level for the conversion gear and the tandem rotor; Advanced or higher for the tripod, superheavy 'Mech and superheavy VTOL frames |
| Total Warfare / TechManual (current) | Same as the Core Rulebook edition | All seven types and all eight samples, and the Barbican, Duke, MASH Truck and Perigrine Falcon | Same as above |
| Master Rules, Revised | 'Mech (biped, quad); Vehicle (tracked, wheeled, hover, VTOL, naval, hydrofoil, submarine; no WiGE); no Small Craft builder | Emplacement vehicle (Gabion), VTOLAM at 20 to 30 tons (Ravelin), dive boat (Moat) | No WiGE; no tripod, superheavy 'Mech, super-heavy VTOL or Small Craft; the 60-ton Glacis is not offered |
| Master Rules (1998) | Same as Master Rules, Revised | Emplacement vehicle (Gabion), VTOLAM at 20 to 30 tons (Ravelin), dive boat (Moat) | Same as Master Rules, Revised |
| BattleTech Fourth Edition | 'Mech (biped); no vehicles, no aero | None | All seven types need a vehicle, aero or superheavy mode that this edition does not build |
| Rules of Warfare (1995) | 'Mech (biped, quad); Vehicle (tracked, wheeled, hover, VTOL, naval, hydrofoil, submarine; no WiGE); no Small Craft builder | Emplacement vehicle (Gabion), VTOLAM at 20 to 30 tons (Ravelin), dive boat (Moat) | Same limits as Master Rules, Revised |
| BattleTech Third Edition | 'Mech (biped); no vehicles, no aero | None | No second-mode builder |
| The BattleTech Compendium (1990) | 'Mech (biped, quad, LAM); Vehicle (tracked, wheeled, hover, VTOL, naval, hydrofoil, submarine; no WiGE); aero builder builds fighters only | Emplacement vehicle (Gabion), VTOLAM at 20 to 30 tons (Ravelin), dive boat (Moat) | No WiGE, tripod, superheavy 'Mech or Small Craft |
| The BattleTech Manual (1987) | 'Mech (biped, LAM); Vehicle (tracked, wheeled, hover, VTOL, naval, hydrofoil, submarine; no WiGE); aero builder builds fighters only | VTOLAM at 20 to 30 tons (Ravelin), dive boat (Moat) | Tracked vehicle builder exists, but the Gabion's CASE is not listed; no WiGE, tripod, superheavy 'Mech or Small Craft |
| BattleTech Second Edition (with CityTech) | 'Mech (biped); Vehicle (tracked, wheeled, hover only) | None | No VTOL, WiGE, hydrofoil or submarine; the tracked hull also lacks the Gabion's Sniper and CASE |
| Battledroids | 'Mech (biped, quad); no vehicles, no aero | None | No second-mode builder |

The older Gabion records carry 0.5 ton of cargo: the older engine table rounds its 320 XL
engine to 17 tons, half a ton less than the current table, and the older book requires the
weights to add up to the full tonnage.

BattleTech: Gothic is a separate game with only biped and quad 'Mechs, so it offers none of
these types. The separate AeroTech builder editions for the Redoubt's shuttle half are:
Total Warfare/TechManual/Strategic Operations (current), AeroTech 2 and AeroTech 2 Revised
build Small Craft; AeroTech (1986), the Manual and Compendium aero pages, and BattleSpace
do not. Only the current editions pair that Small Craft builder with a superheavy 'Mech
builder, so the Redoubt is offered only there.

### 9.2 By unit type

| Unit type | Samples | Builders needed | Editions that offer it |
| --- | --- | --- | --- |
| Emplacement vehicle | Gabion GBN-2S | Vehicle (tracked) | Current; Master Rules, Revised; Master Rules (1998); Rules of Warfare; Compendium |
| VTOLAM | Ravelin RVL-1, Glacis GLC-1 | Ravelin: Vehicle (VTOL) + 'Mech (biped). Glacis: Vehicle (super-heavy VTOL) + 'Mech (biped) | Ravelin: current; Master Rules, Revised; Master Rules (1998); Rules of Warfare; Compendium; Manual. Glacis: current only |
| Motive-shift vehicle | Palisade PLS-1 | Vehicle (hover and WiGE) | Current only (WiGE is absent from the older vehicle tables) |
| Rotor-wing vehicle | Bartizan BTZ-1 | Vehicle (VTOL and WiGE) | Current only (WiGE is absent from the older vehicle tables) |
| Tripod vehicle | Buttress BTS-1 | 'Mech (tripod) + Vehicle (tracked) | Current only (tripods are not printed in the older books) |
| Dive boat | Moat DVB-1 | Vehicle (hydrofoil and submarine) | Current; Master Rules, Revised; Master Rules (1998); Rules of Warfare; Compendium; Manual |
| Shuttle LAM | Redoubt RDT-1 | Aero (Small Craft) + 'Mech (superheavy) | Current only |
| Tandem-rotor VTOL (not a transformable; see `docs/house-rule-thin-atmosphere.md`) | Barbican BRB-1 | Vehicle (super-heavy VTOL) | Current only (super-heavy vehicles and the fan-made tandem rotor are current-edition only) |
| Units built on a fan's idea (plain units with no rules of their own; our versions of unfinished or unbuildable fan designs) | Duke DUK-1SR, MASH Truck Mk-IVSR, Perigrine Falcon PGFL-1SR | Vehicle (tracked, wheeled); 'Mech (LAM) | Current only (we built them by the current rules) |

In every case the Classic builders above are used: the 'Mech and vehicle builders for the
'Mech and vehicle modes, and the AeroTech editor with the current rules for the Redoubt's
shuttle record. The older editions' offers are based on the base builders and the listed
equipment; they do not extend an edition's title beyond the books it follows.

The app offers these older editions now. `teamSampleOfferedIn` and `teamSampleListFor` in
`data/team-samples.ts` hold the per-sample edition list, and `teamSampleRecordOf` builds the
record with the edition's own id, year rules and checks. `offersTeamSamples` still answers
true only for the two current editions, which offer every sample. The focused test
`packages/family-battletech/src/ui/fan-tro/team-samples-edition-matrix.test.ts` reads this section
and checks it against the real builder choices, vehicle motives, tripod and superheavy
configuration rules and Small Craft types.

## 10. Alpha Strike and Aces conversion rules

Every mode of all eight samples has an Alpha Strike card and an Aces roster entry, converted
by the same Classic-to-Alpha Strike rules as any other unit (`rules/as-convert.ts`,
`rules/as-convert-vehicle.ts`, `rules/as-convert-aero.ts`). No separate game path is used.
All of these cards are **UNOFFICIAL**: the Fan TRO units and Conversion Gear are fan-made, not
published or Master Unit List designs. Every card prints an UNOFFICIAL mark under its name
(and on the back of a small craft card), carries our custom `CONV` ability, has its mode in
its title, and the unit list, force roster, print roster and Aces unit list mark it
UNOFFICIAL. The same cards are in the Alpha Strike unit roster, force builder, print sheets
and the Aces sample roster.

### 10.1 Shared conversion and tabletop rule

- **Cards and mode names:** each two-mode sample has one Alpha Strike card for each mode,
  with that mode's type, Move or Thrust, TMM, armor, structure, damage, specials and PV. The
  mode is part of the title, for example `Ravelin RVL-1 (VTOL mode)` and
  `Ravelin RVL-1 ('Mech mode)`. The Gabion GBN-2S has one card for both its mobile and
  locked modes.
- **Starting mode and PV:** choose the mode a unit starts in and use that card; its PV is the
  cost of the unit in that mode. A force or campaign force can include the other mode as a
  separate saved record, but only the card in play is used for its figures. A scenario that
  lets a unit change mode uses both saved cards by agreement; the other card is not bought
  again. In Aces, the sample roster holds each mode as its own sample unit (`sample-<record
  id>`), so every mode can be picked in a game or campaign.
- **Changing mode:** a unit changes mode only where its class allows (on the ground, or for
  the Moat in water Depth 1+). The change takes one full turn: the unit stays in place, makes
  no attack, and uses the old mode's card for that whole turn. At the end of the turn it uses
  the new mode's card in the same spot and facing. It cannot sprint, jump or take any other
  action during the change.
- **Damage and criticals:** the unit has one damage track, as it has one Classic record sheet
  (section 1.2): the armor and structure marked off, heat, critical and motive results and
  forced withdrawal status stay with the unit when the card changes. Apply each result using
  the new card; for example, a rotor hit applies only while in VTOL mode and a jump jet only in 'Mech
  mode. A critical hit taken during the change turn fails the change and leaves the unit in
  its old mode; the turn is spent. A jammed Conversion Gear or a destroyed limb, rotor, lift
  assembly, landing frame or shuttle wing locks the current mode until repaired. A unit
  destroyed or crashed before it can change is destroyed.
- **At the Alpha Strike table:** a unit with `CONV` offers its other modes (the player's saved
  cards of the same chassis and model in another mode, else the team's sample cards). "Change
  mode this turn" records it as standing still with no attack and keeps the old card; the End
  Phase swaps the card. Armor and structure marked off carry over, armor first with any excess
  on the structure; heat and critical and motive hits carry over. A critical hit in that End
  Phase fails the change. Where the unit may change (on the ground, a dive boat in water
  Depth 1+) and a locked mode are left to the players, since the table has no map.
- **In Aces:** a player-run unit with `CONV` shows a "Change to" control in its movement
  panel. The change counts as standing still and the unit makes no attack that turn; the End
  Phase swaps the card, with damage carried over as at the table and a critical hit failing
  the change. Units the Aces automation runs keep their mode.
- **On the Classic map board:** a unit placed from a library that holds two or more of its
  mode records (each with Conversion Gear, under the same name) is placed on its one sheet
  (section 1.2), in the mode picked; the other records give each mode's movement. "Change
  to" spends the unit's turn: it stands still, fires nothing and takes no other order. In
  its side's End Phase it takes the new mode in the same hex and facing, with the same
  sheet and damage. In a vehicle mode a 'Mech-built unit takes hits on its 'Mech sheet: on
  the ground by the 'Mech combat rules, as a QuadVee; in VTOL mode by the VTOL Hit Location
  Table and the 1D6 picks of section 1.2, with the rotor box kept with the unit. A destroyed
  rotor brings it down with falling damage as a 'Mech, and it may not fly again until
  repaired. A critical hit during the change fails it; a destroyed leg, an immobile vehicle,
  a hit on the Conversion Gear, and for a flying mode a gyro or arm or leg actuator hit,
  lock the mode.
- **Our custom CONV ability:** `CONV` is our own identifier, not a published Alpha Strike code.
  It is accepted by the card editor and findings with no warning, shown with a short note on
  the play aids page, and is included in `special` and printed SPECIAL lines. The unit page
  shows the full house rule and the card notes repeat the class rule.

### 10.2 By class

| Class and samples | Cards and PV | Alpha Strike / Aces mode rule |
| --- | --- | --- |
| Emplacement vehicle: Gabion GBN-2S | One `CV` card, `CONV`, `ARTS-1`, PV 38 | Mobile: normal 8"t Move; the Sniper fires as a short charge. Locked: treat as `IMMOBILE`; direct-fire attacks against it take TN +4 and may be aimed shots, and the Sniper fires as full artillery. Locking or unlocking takes a full turn with no Move or attack on the ground. A gear critical hit locks the current mode. |
| VTOLAM: Ravelin RVL-1 | `CV` VTOL 16"v PV 25; `BM` 'Mech 8"/6"j PV 18 | Change only on the ground, full turn, no Move or attack, old mode's card, same spot and facing. Carry over damage, heat and criticals. Rotor hits, the rotor and the jet booster apply only in VTOL mode; no jump jets. Destroyed rotor crashes it; a survivor may change to 'Mech mode on the ground but cannot return until the rotor is repaired. |
| VTOLAM: Glacis GLC-1 | `CV` VTOL 14"v PV 38; `BM` 'Mech 8"j PV 29, `SHLD` | Same VTOLAM rule as the Ravelin. Built once as the 'Mech; the VTOL card moves as a 60-ton super-heavy VTOL. |
| Shuttle LAM: Redoubt RDT-1 | `SC` Shuttle 3"a PV 41; `BM` 'Mech 4" PV 45 | Change only on the ground, never in flight; full turn, no Move or attack, old mode's card. In shuttle mode the Sniper fires only into the nose arc; in 'Mech mode it may traverse as a turret and fire full artillery while standing still. Destroyed landing frame or wings locks the mode; a crashed shuttle or SI 0 is destroyed. |
| Motive-shift vehicle: Palisade PLS-1 | `CV` Hover 16"h PV 39; `CV` WiGE 12"g PV 33 | Change only on the ground, never in flight; full turn, no Move or attack, old mode's card, same spot and facing. Carry over damage and critical/motive results. Destroyed lift assembly or motive system locks the mode. |
| Rotor-wing vehicle: Bartizan BTZ-1 | `CV` VTOL 16"v PV 32; `CV` WiGE 12"g PV 27 | Change only on the ground; full turn, no Move or attack, old mode's card, same spot and facing. Rotor hits apply only in VTOL mode; destroyed rotor crashes it. The rotor and wing are one shared assembly, so a destroyed rotor or lift grounds it in either mode and locks the mode until repaired. |
| Tripod vehicle: Buttress BTS-1 | `BM` 'Mech 8" PV 27; `CV` Vehicle 8"t PV 24 | Change only on the ground; full turn, no Move or attack, old mode's card. Carry over damage, heat and critical/motive results. A missing leg or destroyed hip or leg actuator prevents a change; a destroyed leg immobilises it and prevents a change. 360-degree torso twist only in 'Mech mode; no turret in vehicle mode. |
| Dive boat: Moat DVB-1 | `CV` Hydrofoil 16"n PV 29; `CV` Submarine 8"s PV 18 | Water-only: operates only in water Depth 1+, on the surface or submerged, never on land. Change only in water Depth 1+; full turn, no Move or attack, counting as a surface vessel during the change. Carry over damage and criticals. Submerged, only the turret medium lasers may fire, using its `TUR(1/1/0)` values; SRM and LRM (and their IF attack) cannot fire underwater. Destroyed lift or dive equipment locks the mode. |

For every class, a critical hit taken during the change fails it and spends the turn; a
Conversion Gear hit jams the current mode until repaired. Jump jets listed on a 'Mech mode
card work only in 'Mech mode. All cards keep the normal Alpha Strike critical, heat,
emplacement and Aces rules alongside these conversion rules.
