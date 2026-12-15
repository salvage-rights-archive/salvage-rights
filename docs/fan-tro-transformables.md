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
| VTOL vehicle to WiGE | Rotor-wing vehicle | 10 to 30 t | Possible; overlaps the hover-to-WiGE idea. Keep as a second hull of that class. |
| IndustrialMech to support vehicle | SupportMech | 20 to 100 t | Possible. A work machine that folds into a truck is a civilian niche, not a war unit. |
| Battle armor to ProtoMech | ProtoSuit | 2 to 5 t | Weak. The pilot interfaces do not match. Skip unless a story needs it. |
| Conventional fighter to 'Mech | AirMech | 20 to 50 t | No. The LAM already does this and gains space flight too. |
| Small Craft to DropShip | DropShuttle | any | No. Both are aerospace units, so nothing about the role changes. |
| DropShip to 'Mech | DropMech | 200 t and up | No. Far heavier than any superheavy 'Mech. |
| Infantry or battle armor to anything | none | under 2 t | No. Too light for conversion gear. |

"Go nuts" ideas kept for later: a **torpedo bomber** that beaches and becomes a wheeled
tank; a **VTOL that becomes a WiGE** with its rotor folded flat; and a **tripod support
'Mech** that folds into a tracked recovery vehicle.

## 3. The samples

Each sample is a short Technical Readout entry on the Fan TROs page (data in
`packages/family-battletech/src/data/fan-tro.ts`). The figures are a first sketch. None has
a record sheet or a settled rules set yet.

The names were checked on 15 December 2026 against Sarna, mech.guide and Mordel.Net (all
public designs, canon and custom). No canon unit uses Ravelin, Redoubt or Palisade.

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

## 4. What happens next

1. Settle the construction rules for one class at a time, starting with the VTOLAM.
2. Price conversion gear in C-bills and Battle Value.
3. Build the record sheets, then add the samples to the Classic builder if the rules hold.
4. Ask Pleiades Mechworks whether they want a transformable entry in their half of the page.
