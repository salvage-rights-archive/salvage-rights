// Heat sinks, jump jets and other mounted equipment, from TechManual (corrected sixth printing, errata v8.0). Years and
// `yearsInferred` follow the conventions in weapons.ts.
//
// Heat sinks carry tons: 0 because weights() in rules/mech.ts already counts heat sink weight from the chassis heat sink
// count; counting it again per mount would double it. Slots are the Heat Sinks table (printed p. 54). Dates are the item
// entries on pp. 220-221 (single: circa 2022; double: introduced 2567, extinct 2865 for the Inner Sphere, recovered 3040).
// Those entries give one date for both tech bases, so the Clan rows use it and are marked inferred; the extinction is the
// Inner Sphere's only.
//
// Jump jets: weight depends on the 'Mech's tonnage (Jump Jets table, printed p. 51); the "jump-jet" and "improved-jump-jet"
// formulas in rules/catalog.ts are that table. Standard jump jets: introduced 2471 (p. 225), printed for the Inner Sphere,
// so the Clan row is marked. Improved jump jets: introduced 3069 (p. 225), printed for Clan Wolf, so the Inner Sphere row is
// marked.
//
// MASC: a percentage of the 'Mech's tonnage, rounded normally, for both weight and slots (printed p. 52, with the errata
// to the rounding); dates from p. 232, the Clan row marked.
//
// Triple-Strength Myomer (p. 52 table, date p. 240; Inner Sphere only): 0 tons and six slots that may be spread over the
// 'Mech, so it is one one-slot row with `perMech: 6`. Its date is from the text extract only (checked "text").
//
// Targeting Computer (pp. 238, 292): weight is the total of the 'Mech's `directFire` weapons over 4 (Inner Sphere) or 5
// (Clan), rounded up; slots equal tons, contiguous, not splittable.
//
// Artemis IV: the book lists launchers with Artemis built in. Every one of the 22 pairs (launcher, launcher + Artemis IV)
// on pp. 341-343 differs by exactly 1 ton and 1 critical slot, which is what a BattleMech installs separately (p. 207), so
// that is the row's weight and slots; the row is checked "text" because the figures are derived, not printed. It needs its
// launcher in the same location. Dates are the Artemis IV line of the table on p. 291.
//
// Clan CASE: 0 tons, 0 slots, so a Clan design's CASE matches a row. Printed p. 58 (the Gladiator Prime example) says
// Clan CASE comes free in tonnage and critical space and p. 210 says it is weightless; the year is the p. 291 table's.
//
// Industrial equipment: the items of the Industrial Equipment table (pp. 344-345, years pp. 292-293) whose entries
// (pp. 241-249) allow a BattleMech and give a fixed weight and slot count. The book's dates are printed for the Inner
// Sphere only (the Clan column is a dash), so the Clan rows are marked. Placement: an asterisk on the slot count means the
// entry's special construction rule; for the backhoe, chainsaw, combine, dual saw, pile driver, mining drill, rock cutter
// and spot welder that rule is arms on a humanoid 'Mech (the hand actuator removed) or side torsos on a quad:
// `locations` holds the biped rule and `locationsQuad` the quad rule. The wrecking ball and salvage arm are humanoid arms
// only (`locationsQuad: []`, none); the bridgelayer is quad torsos only on a 'Mech (`locations: []`) and one item on a ground or naval vehicle (pp. 242 and 344); the lift hoist is arms and
// torsos for both. The ladder (p. 245) is a tenth of a ton for each 20 meters of its length or part of one, one slot, torso only; its
// length (1 to 100 meters) is the mount's amount. The sprayer and light fluid suction system `need` liquid cargo space (their entries).
// Not tabulated: the mounted searchlight (a BattleMech's first one is free, so a mount has no fixed weight), tracks (weight is a tenth of the 'Mech split
// over its legs), cargo bays and communications equipment (variable), and the items the entries bar from
// BattleMechs (manipulators, fluid suction systems, paramedic equipment, MASH, dumpers, quarters and the like).
//
// Play figures: heat, and range where the table prints numbers, are the Heat and Range columns of the Weapons and Equipment
// tables (Inner Sphere p. 342, Clan p. 343) and the Industrial Equipment table (pp. 344-345), read against the page images.
// A probe's or ECM suite's range is its radius, stored as the long band ([0, 0, 0, r], as the table prints 0/0/0/r). Damage
// is the Damage column where it prints a number: the industrial melee items (the combine's 3 carries a ** rule note in the
// table), the nail/rivet gun's 0; a dash or NA prints nothing. The Machine Gun Array's heat is NA in the table, so it has
// none. Type "E" (electronic) is from the Core Rulebook's Weapons and Equipment Tables (printed pp. 250 and 252, read against
// the page images); the industrial items have no Type there.
// Left out, as variable or barred from a BattleMech: communications equipment, environmental sealing, extended fuel tanks,
// tracks, cargo, ejection seat and mounted searchlight (IndustrialMech only, or a first one free; roadmap piece 3),
// bulldozers, bay doors and dumpers (no BattleMech space), standard fluid suction systems and paramedic equipment.

import type { EquipmentGroup } from "../../rules/catalog";

const IO = "Interstellar Operations: Alternate Eras";
const TO = "Tactical Operations: Advanced Units and Equipment";
const URBANFEST = "PseudoTech Expansion Pack: UrbanFest";

export const OTHER: EquipmentGroup[] = [
  {
    defaults: { kind: "heat-sink", techBase: "inner-sphere", cite: { book: "TechManual", page: 54 }, checked: "page", tons: 0 },
    items: [
      // Heat sinks (Inner Sphere)
      { id: "heat-sink-is", games: ["classic", "gothic"], name: "Heat Sink", aliases: ["Single Heat Sink", "Standard Heat Sink"], slots: 1, availability: [{ from: 2022 }] },
      { id: "double-heat-sink-is", name: "Double Heat Sink", aliases: ["Double Heat Sinks"], slots: 3, availability: [{ from: 2567, to: 2865 }, { from: 3040 }], prototypeYear: 2559 },
      // The prototype double heat sinks (IO:AE printed p. 65 rules, p. 211 and p. 213 construction data): the same weight and slots as a production double (3 slots,
      // 2 heat each, tons counted from the chassis), Experimental, never mounted inside an engine. The Age of War kind (2559, 18,000 C-bills, p. 211) stands to 2566, the
      // year production begins; the Late Succession Wars kind (3022, 30,000, p. 213; rules p. 97, identical to the first) to 3039. Their chassis types, `double-prototype`
      // and `double-recovered`, carry the price (data/cost.ts).
      { id: "double-heat-sink-prototype-is", name: "Double Heat Sink (Prototype)", aliases: ["Prototype Double Heat Sink"], slots: 3, rulesLevel: "experimental", availability: [{ from: 2559, to: 2566 }], cite: { book: "Interstellar Operations: Alternate Eras", page: 65 } },
      { id: "double-heat-sink-recovered-is", name: "Double Heat Sink (Recovered Prototype)", slots: 3, rulesLevel: "experimental", availability: [{ from: 3022, to: 3039 }], cite: { book: "Interstellar Operations: Alternate Eras", page: 97 } },
    ],
  },
  {
    defaults: { kind: "jump-jet", techBase: "inner-sphere", cite: { book: "TechManual", page: 51 }, checked: "page" },
    items: [
      // Jump jets (Inner Sphere)
      { id: "jump-jet-is", games: ["classic", "gothic"], name: "Jump Jet", aliases: ["Jump Jets"], tons: "jump-jet", slots: 1, availability: [{ from: 2471 }], prototypeYear: 2464, locations: ["CT", "LT", "RT", "LL", "RL", "FLL", "FRL", "RLL", "RRL"] },
    ],
  },
  {
    defaults: { kind: "jump-jet", techBase: "inner-sphere", cite: { book: "TechManual", page: 51 }, checked: "page", yearsInferred: true },
    items: [
      // Jump jets (Inner Sphere)
      { id: "improved-jump-jet-is", name: "Improved Jump Jet", aliases: ["Improved Jump Jets"], tons: "improved-jump-jet", slots: 2, availability: [{ from: 3070 }], yearsInferred: false, locations: ["CT", "LT", "RT", "LL", "RL", "FLL", "FRL", "RLL", "RRL"] },
    ],
  },
  {
    defaults: { kind: "jump-jet", techBase: "inner-sphere", cite: { book: IO, page: 97 }, checked: "page", rulesLevel: "experimental" },
    items: [
      // Prototype improved jump jet (the recovered prototype of the Succession Wars): built as a standard jump jet is (its weight, one slot), with
      // Jumping MP up to the Running MP; 2 heat a hex jumped, at least 6 (data/bv.ts). Introduced 3022 (Federated Suns); the improved jump jet is
      // its standard production (3069). The page prints no price, so it is priced as the standard jet it is built as (data/cost.ts).
      { id: "prototype-improved-jump-jet-is", name: "Prototype Improved Jump Jet", aliases: ["Prototype Improved Jump Jets", "Improved (Prototype) Jump Jet", "Improved Jump Jet (Prototype)", "IJJ-P"], tons: "jump-jet", slots: 1, availability: [{ from: 3022 }], locations: ["CT", "LT", "RT", "LL", "RL", "FLL", "FRL", "RLL", "RRL"] },
    ],
  },
  {
    defaults: { kind: "jump-jet", techBase: "inner-sphere", cite: { book: IO, page: 211 }, playCite: { book: IO, page: 210 }, checked: "text", rulesLevel: "experimental" },
    items: [
      // Primitive prototype jump jets (entry printed p. 114): the Terran Hegemony's first jets, 2464, before standard production in 2471. Same mass, slots and
      // mounting rules as standard jump jets, the same heat, and a landing after a jump takes a Piloting Skill Roll at +3. A Primitive 'Mech built after 2470
      // may still mount them (p. 117), so they have no end date. Table (pp. 210-211, read from the text extract): type PE, heat x1, Experimental, C/F-X-X,
      // 2464P, cost "TT x 200 x (Jump)^2" for all the jets together (p. 211's note), weight as standard, 1 slot on a 'Mech. The cost is the standard jets'
      // formula, so they are priced as standard jets are (rules/cost.ts).
      { id: "primitive-prototype-jump-jet-is", name: "Primitive Prototype Jump Jet", aliases: ["Primitive Prototype Jump Jets", "Prototype Jump Jet", "Prototype Jump Jets"], tons: "jump-jet", slots: 1, availability: [{ from: 2464 }], locations: ["CT", "LT", "RT", "LL", "RL", "FLL", "FRL", "RLL", "RRL"] },
    ],
  },
  {
    defaults: { kind: "other", techBase: "clan", cite: { book: "Operational Turning Points: Hanseatic Crusade", page: 30 }, checked: "page", rulesLevel: "experimental", levelInferred: true, yearsInferred: true },
    items: [
      // Ram plate: a four-legged 'Mech with a reinforced structure only (not checked yet), a ton for every 10 tons of the 'Mech and one slot in each
      // torso location. The page is a scenario's special rule, dated 3140: it prints no tech base, rules level, price or Battle Value. The tech base
      // is the builder's (the Rhino is the Clan side's), the level is the one the Rhino's record sheet in the same book prints, and the half-ton rounding is ours.
      { id: "ram-plate-clan", name: "Ram Plate", aliases: ["Ram Plates"], tons: "tenth-tons", slots: 1, availability: [{ from: 3140 }], locations: [], locationsQuad: ["LT", "CT", "RT"], perMech: 3, splitWeight: true },
    ],
  },
  {
    // A combat vehicle may mount the Machine Gun Array and Artemis IV: the table's CV column prints 1 for the array and for each "launcher + Artemis IV" line (TechManual pp. 342-343, read against the page images).
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: "TechManual", page: 342 }, checked: "page" },
    items: [
      // Electronics, CASE and fire control (Inner Sphere)
      // The Core Rulebook's table prints 1 slot (p. 250); errata v0.2 does not change it, but the CGL errata thread reports it as 2, as TechManual has it. Owner ruling 2026-12-07: 2 under every edition, as Mordel does.
      // Compendium Weapons and Equipment table (p. 116, page image read): range 4, 1.5 tons, 2 slots, aligned to its columns; the text extract shifts the row one column right, the print does not.
      { id: "beagle-active-probe-is", name: "Beagle Active Probe", aliases: ["Active Probe (Beagle)"], tons: 1.5, slots: 2, type: "E", heat: 0, range: [0, 0, 0, 4], availability: [{ from: 2576, to: 2835 }, { from: 3045 }], prototypeYear: 2560, units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft"], by: { vehicle: { slots: 1, note: "Support vehicle: 2 slots" }, aero: { slots: 1 }, smallcraft: { slots: 1 } } },
      { id: "case-is", name: "CASE", tons: 0.5, slots: 1, heat: 0, availability: [{ from: 2476, to: 2840 }, { from: 3036 }], prototypeYear: 2452, locations: ["CT", "LT", "RT"], units: ["mech", "industrialmech", "vehicle", "aero"], by: { aero: { slots: 0 } } },
      { id: "c3-computer-master-is", name: "C3 Computer (Master)", tons: 5, slots: 5, heat: 0, availability: [{ from: 3050 }], prototypeYear: 3039, units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1, note: "Support vehicle: 1* slots" } } },
      { id: "c3-computer-slave-is", name: "C3 Computer (Slave)", tons: 1, slots: 1, heat: 0, availability: [{ from: 3050 }], prototypeYear: 3039, units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { note: "Support vehicle: 1* slots" } } },
      { id: "improved-c3-computer-is", name: "Improved C3 Computer", aliases: ["C3i"], tons: 2.5, slots: 2, heat: 0, availability: [{ from: 3062 }], prototypeYear: 3052, units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1, note: "Support vehicle: 1* slots" } } },
      { id: "guardian-ecm-suite-is", name: "Guardian ECM Suite", aliases: ["ECM Suite (Guardian)"], tons: 1.5, slots: 2, type: "E", heat: 0, range: [0, 0, 0, 6], availability: [{ from: 2597, to: 2845 }, { from: 3045 }], prototypeYear: 2595, units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft"], by: { vehicle: { slots: 1, note: "Support vehicle: 2 slots" }, aero: { slots: 1 }, smallcraft: { slots: 1 } } },
      { id: "machine-gun-array-is", name: "Machine Gun Array", aliases: ["Machine Gun Array Module", "Light Machine Gun Array Module", "Heavy Machine Gun Array Module"], tons: 0.5, slots: 1, availability: [{ from: 3068 }], prototypeYear: 3066, needs: "machine-gun", units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "tag-is", bayClass: "Laser", name: "TAG", tons: 1, slots: 1, type: "E", heat: 0, range: [0, 5, 9, 15], availability: [{ from: 2600, to: 2835 }, { from: 3044 }], prototypeYear: 2593, units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship"] },
      // Artemis IV (Inner Sphere); weight and slots are derived, see the file header
      // Compendium Weapons and Equipment table (p. 116, page image read): 1 ton, 1 slot, aligned to its columns; the text extract shifts the row one column right, the print does not.
      { id: "artemis-iv-is", name: "Artemis IV", aliases: ["Artemis IV FCS", "Artemis IV Fire-Control System"], tons: 1, slots: 1, availability: [{ from: 2598, to: 2855 }, { from: 3035 }], prototypeYear: 2592, needs: "launcher", checked: "text", units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 0 } } },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: "TechManual", page: 52 }, checked: "page" },
    items: [
      // MASC (Inner Sphere); weight and slots are a share of the 'Mech's tonnage
      { id: "masc-is", pod: false, podCite: { book: "TechManual", page: 53 }, name: "MASC", aliases: ["Myomer Accelerator Signal Circuitry"], tons: "masc-is", slots: "masc-is", perMech: 1, availability: [{ from: 2740, to: 2795 }, { from: 3035 }], prototypeYear: 2730 },
      // Triple-Strength Myomer: six one-slot items, 0 tons, placed anywhere
      { id: "tsm-is", pod: false, podCite: { book: "TechManual", page: 53 }, name: "Triple-Strength Myomer", aliases: ["TSM"], tons: 0, slots: 1, availability: [{ from: 3050 }], prototypeYear: 3028, perMech: 6, checked: "text" },
      // Industrial Triple-Strength Myomer (IndustrialMech construction, printed p.70, table and text read against the page image):
      // twelve one-slot items, 0 tons, placed anywhere and not contiguous; Inner Sphere IndustrialMechs only. Production 3045 (IO:AE printed p.42).
      { id: "industrial-tsm-is", name: "Industrial Triple-Strength Myomer", aliases: ["Industrial TSM"], tons: 0, slots: 1, availability: [{ from: 3045 }], prototypeYear: 3035, perMech: 12, units: ["industrialmech"], cite: { book: "TechManual", page: 70 } },
    ],
  },
  {
    // The targeting computer's CV column prints 1 (TechManual pp. 342-343); a support vehicle needs advanced fire control for one (p. 238), not a combat vehicle.
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: "TechManual", page: 238 }, checked: "page" },
    items: [
      // Targeting Computer (Inner Sphere): weight and slots from the direct-fire weapons mounted
      // Fighters and conventional aircraft may mount it: TechManual p. 238 bars only ProtoMechs, small craft and DropShips, and the AeroTech 2 errata adds it to the Fighters/Conventional Aircraft construction list.
      { id: "targeting-computer-is", name: "Targeting Computer", tons: "targeting-computer-is", slots: "targeting-computer-is", heat: 0, availability: [{ from: 3062 }], prototypeYear: 3052, units: ["mech", "industrialmech", "vehicle", "aero"], by: { vehicle: { slots: 1 } } },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: "Interstellar Operations: Alternate Eras", page: 108 }, checked: "page" },
    items: [
      // Fuel for a Land-Air 'Mech beyond the free ton in its engine: whole tons of one slot each, 80 fuel points a ton. The
      // year is the Land-Air 'Mech's first (p.100, bimodal 2680), so it is inferred for this item.
      { id: "lam-fuel-is", name: "LAM Fuel", tons: 1, slots: 1, availability: [{ from: 2680 }], yearsInferred: true },
    ],
  },
  {
    defaults: { kind: "weapon", techBase: "inner-sphere", cite: { book: "TechManual", page: 344 }, checked: "page" },
    items: [
      // Industrial equipment a BattleMech may mount (Inner Sphere)
      { id: "backhoe-is", name: "Backhoe", tons: 5, slots: 6, heat: 0, damage: "6", availability: [{ from: 1950 }], locations: ["LA", "RA"], armRemoves: "hand", locationsQuad: ["LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "chainsaw-is", name: "Chainsaw", tons: 5, slots: 5, heat: 0, damage: "5", availability: [{ from: 1950 }], locations: ["LA", "RA"], armRemoves: "hand", locationsQuad: ["LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "combine-is", editions: { "master-rules-revised": { tons: 5 } }, name: "Combine", tons: 2.5, slots: 4, heat: 0, damage: "3", availability: [{ from: 1950 }], locations: ["LA", "RA"], armRemoves: "hand", locationsQuad: ["LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "dual-saw-is", name: "Dual Saw", tons: 7, slots: 7, heat: 0, damage: "7", availability: [{ from: 1950 }], locations: ["LA", "RA"], armRemoves: "hand", locationsQuad: ["LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "heavy-duty-pile-driver-is", name: "Heavy Duty Pile-Driver", aliases: ["Pile Driver"], tons: 10, slots: 8, heat: 0, damage: "9", availability: [{ from: 1950 }], locations: ["LA", "RA"], armRemoves: "lower-arm", locationsQuad: ["LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1, note: "Support vehicle: 1* slots" } } },
      { id: "mining-drill-is", name: "Mining Drill", tons: 3, slots: 4, heat: 0, damage: "4", availability: [{ from: 1950 }], locations: ["LA", "RA"], armRemoves: "hand", locationsQuad: ["LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "rock-cutter-is", name: "Rock-Cutter", aliases: ["Rock Cutter"], tons: 5, slots: 5, heat: 0, damage: "5", availability: [{ from: 1950 }], locations: ["LA", "RA"], armRemoves: "hand", locationsQuad: ["LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "spot-welder-is", name: "Spot Welder", tons: 2, slots: 1, heat: 2, damage: "5", availability: [{ from: 2320 }], prototypeYear: 2312, locations: ["LA", "RA"], armRemoves: "hand", heavyEnergy: true, locationsQuad: ["LT", "RT"], units: ["mech", "industrialmech", "vehicle"] },
      { id: "nail-rivet-gun-is", name: "Nail/Rivet Gun", aliases: ["Nail Gun", "Rivet Gun"], tons: 0.5, slots: 1, heat: 0, damage: "0", range: [0, 1, 0, 0], availability: [{ from: 2310 }], prototypeYear: 2309, units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { note: "Support vehicle: 1** slots" } } },
    ],
  },
  {
    defaults: { kind: "weapon", techBase: "inner-sphere", cite: { book: "TechManual", page: 345 }, checked: "page" },
    items: [
      // Industrial equipment a BattleMech may mount (Inner Sphere)
      { id: "wrecking-ball-is", name: "Wrecking Ball", tons: 4, slots: 5, heat: 0, damage: "8", availability: [{ from: 1950 }], locations: ["LA", "RA"], armRemoves: "hand", locationsQuad: [], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: "TechManual", page: 344 }, checked: "page" },
    items: [
      // Industrial equipment a BattleMech may mount (Inner Sphere)
      { id: "salvage-arm-is", name: "Salvage Arm", tons: 3, slots: 2, heat: 0, availability: [{ from: 2415 }], prototypeYear: 2400, locations: ["LA", "RA"], armRemoves: "hand", locationsQuad: [] },
      { id: "sprayer-is", name: "Sprayer", aliases: ["Mech Sprayer"], tons: 0.5, slots: 1, heat: 0, range: [0, 0, 0, 1], availability: [{ from: 2300 }], needs: "liquid-cargo" },
      { id: "light-fluid-suction-system-is", name: "Light Fluid Suction System", tons: 0.5, slots: 1, heat: 0, availability: [{ from: 1950 }], needs: "liquid-cargo" },
      { id: "remote-sensor-dispenser-is", name: "Remote Sensor Dispenser", tons: 0.5, slots: 1, heat: 0, range: [0, 0, 0, 0], availability: [{ from: 2200 }], units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship"], by: { dropship: { slots: 0 } } },
      { id: "lift-hoist-is", name: "Lift Hoist", tons: 3, slots: 3, heat: 0, availability: [{ from: 1950 }], locations: ["LA", "RA", "CT", "LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "bridgelayer-light-is", name: "Bridgelayer (Light)", aliases: ["Light Bridgelayer"], tons: 1, slots: 2, heat: 0, availability: [{ from: 1950 }], locations: [], locationsQuad: ["CT", "LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "bridgelayer-medium-is", name: "Bridgelayer (Medium)", aliases: ["Medium Bridgelayer"], tons: 2, slots: 4, heat: 0, availability: [{ from: 1950 }], locations: [], locationsQuad: ["CT", "LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "bridgelayer-heavy-is", name: "Bridgelayer (Heavy)", aliases: ["Heavy Bridgelayer"], tons: 6, slots: 12, heat: 0, availability: [{ from: 1950 }], locations: [], locationsQuad: ["CT", "LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
    ],
  },
  {
    defaults: { kind: "heat-sink", techBase: "clan", cite: { book: "TechManual", page: 54 }, checked: "page", tons: 0, yearsInferred: true },
    items: [
      // Heat sinks (Clan)
      { id: "heat-sink-clan", name: "Heat Sink", aliases: ["Single Heat Sink", "Standard Heat Sink"], slots: 1, availability: [{ from: 2022 }] },
      { id: "double-heat-sink-clan", name: "Double Heat Sink", aliases: ["Double Heat Sinks"], slots: 2, availability: [{ from: 2827 }], prototypeYear: 2825, yearsInferred: false },
    ],
  },
  {
    defaults: { kind: "jump-jet", techBase: "clan", cite: { book: "TechManual", page: 51 }, checked: "page", yearsInferred: true },
    items: [
      // Jump jets (Clan)
      { id: "jump-jet-clan", name: "Jump Jet", aliases: ["Jump Jets"], tons: "jump-jet", slots: 1, availability: [{ from: 2471 }], locations: ["CT", "LT", "RT", "LL", "RL", "FLL", "FRL", "RLL", "RRL"] },
    ],
  },
  {
    defaults: { kind: "jump-jet", techBase: "clan", cite: { book: "TechManual", page: 51 }, checked: "page" },
    items: [
      // Jump jets (Clan)
      { id: "improved-jump-jet-clan", name: "Improved Jump Jet", aliases: ["Improved Jump Jets"], tons: "improved-jump-jet", slots: 2, availability: [{ from: 3069 }], prototypeYear: 3060, locations: ["CT", "LT", "RT", "LL", "RL", "FLL", "FRL", "RLL", "RRL"] },
    ],
  },
  {
    defaults: { kind: "other", techBase: "clan", cite: { book: "TechManual", page: 343 }, checked: "page" },
    items: [
      // Electronics, CASE and fire control (Clan)
      { id: "active-probe-clan", name: "Active Probe", tons: 1, slots: 1, type: "E", heat: 0, range: [0, 0, 0, 5], availability: [{ from: 2832 }], prototypeYear: 2830, units: ["mech", "industrialmech", "vehicle", "protomech", "aero", "smallcraft"] },
      { id: "light-active-probe-clan", name: "Light Active Probe", tons: 0.5, slots: 1, type: "E", heat: 0, range: [0, 0, 0, 3], availability: [{ from: 2900 }], prototypeYear: 2890, units: ["mech", "industrialmech", "vehicle", "protomech", "aero", "smallcraft", "dropship"], by: { dropship: { slots: 0 } } },
      { id: "ecm-suite-clan", name: "ECM Suite", tons: 1, slots: 1, type: "E", heat: 0, range: [0, 0, 0, 6], availability: [{ from: 2832 }], prototypeYear: 2830, units: ["mech", "industrialmech", "vehicle", "protomech", "aero", "smallcraft"] },
      { id: "machine-gun-array-clan", name: "Machine Gun Array", aliases: ["Machine Gun Array Module", "Light Machine Gun Array Module", "Heavy Machine Gun Array Module"], tons: 0.25, slots: 1, availability: [{ from: 3069 }], needs: "machine-gun", units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "light-tag-clan", name: "Light TAG", tons: 0.5, slots: 1, type: "E", heat: 0, range: [0, 3, 6, 9], availability: [{ from: 3054 }], prototypeYear: 3051, units: ["mech", "industrialmech", "vehicle", "protomech", "aero", "smallcraft", "dropship"] },
    ],
  },
  {
    defaults: { kind: "other", techBase: "clan", cite: { book: "TechManual", page: 343 }, checked: "page", yearsInferred: true },
    items: [
      // Electronics, CASE and fire control (Clan)
      { id: "tag-clan", bayClass: "Laser", name: "TAG", tons: 1, slots: 1, type: "E", heat: 0, range: [0, 5, 9, 15], availability: [{ from: 2830 }], prototypeYear: 2828, yearsInferred: false, units: ["mech", "industrialmech", "vehicle", "protomech", "aero", "smallcraft", "dropship"] },
      // Artemis IV (Clan); weight and slots are derived, see the file header
      { id: "artemis-iv-clan", name: "Artemis IV", aliases: ["Artemis IV FCS", "Artemis IV Fire-Control System"], tons: 1, slots: 1, availability: [{ from: 2818 }], prototypeYear: 2816, yearsInferred: false, needs: "launcher", checked: "text", units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 0 } } },
    ],
  },
  {
    // CASE is barred only from ProtoMechs, small craft and DropShips, and a unit with a Clan internal structure has it built in (TechManual p. 210): a Clan vehicle may list it.
    defaults: { kind: "other", techBase: "clan", cite: { book: "TechManual", page: 58 }, checked: "page" },
    items: [
      // Clan CASE: comes free in tonnage and critical space (p. 58, the Gladiator Prime example; p. 210 says weightless); the Clan table lists none
      { id: "case-clan", name: "CASE", tons: 0, slots: 0, availability: [{ from: 2825 }], prototypeYear: 2824, units: ["mech", "industrialmech", "vehicle"] },
    ],
  },
  {
    defaults: { kind: "other", techBase: "clan", cite: { book: "TechManual", page: 52 }, checked: "page", yearsInferred: true },
    items: [
      // MASC (Clan); weight and slots are a share of the 'Mech's tonnage
      { id: "masc-clan", pod: false, podCite: { book: "TechManual", page: 53 }, name: "MASC", aliases: ["Myomer Accelerator Signal Circuitry"], tons: "masc-clan", slots: "masc-clan", perMech: 1, availability: [{ from: 2827 }], prototypeYear: 2820, yearsInferred: false },
    ],
  },
  {
    defaults: { kind: "other", techBase: "clan", cite: { book: "TechManual", page: 238 }, checked: "page" },
    items: [
      // Targeting Computer (Clan): weight and slots from the direct-fire weapons mounted
      { id: "targeting-computer-clan", name: "Targeting Computer", tons: "targeting-computer-clan", slots: "targeting-computer-clan", heat: 0, availability: [{ from: 2860 }], prototypeYear: 2850, units: ["mech", "industrialmech", "vehicle", "aero"], by: { vehicle: { slots: 1 } } },
    ],
  },
  {
    defaults: { kind: "weapon", techBase: "clan", cite: { book: "TechManual", page: 344 }, checked: "page", yearsInferred: true },
    items: [
      // Industrial equipment a BattleMech may mount (Clan)
      { id: "backhoe-clan", name: "Backhoe", tons: 5, slots: 6, heat: 0, damage: "6", availability: [{ from: 1950 }], locations: ["LA", "RA"], armRemoves: "hand", locationsQuad: ["LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "chainsaw-clan", name: "Chainsaw", tons: 5, slots: 5, heat: 0, damage: "5", availability: [{ from: 1950 }], locations: ["LA", "RA"], armRemoves: "hand", locationsQuad: ["LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "combine-clan", name: "Combine", tons: 2.5, slots: 4, heat: 0, damage: "3", availability: [{ from: 1950 }], locations: ["LA", "RA"], armRemoves: "hand", locationsQuad: ["LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "dual-saw-clan", name: "Dual Saw", tons: 7, slots: 7, heat: 0, damage: "7", availability: [{ from: 1950 }], locations: ["LA", "RA"], armRemoves: "hand", locationsQuad: ["LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "heavy-duty-pile-driver-clan", name: "Heavy Duty Pile-Driver", aliases: ["Pile Driver"], tons: 10, slots: 8, heat: 0, damage: "9", availability: [{ from: 1950 }], locations: ["LA", "RA"], armRemoves: "lower-arm", locationsQuad: ["LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1, note: "Support vehicle: 1* slots" } } },
      { id: "mining-drill-clan", name: "Mining Drill", tons: 3, slots: 4, heat: 0, damage: "4", availability: [{ from: 1950 }], locations: ["LA", "RA"], armRemoves: "hand", locationsQuad: ["LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "rock-cutter-clan", name: "Rock-Cutter", aliases: ["Rock Cutter"], tons: 5, slots: 5, heat: 0, damage: "5", availability: [{ from: 1950 }], locations: ["LA", "RA"], armRemoves: "hand", locationsQuad: ["LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "spot-welder-clan", name: "Spot Welder", tons: 2, slots: 1, heat: 2, damage: "5", availability: [{ from: 2320 }], locations: ["LA", "RA"], armRemoves: "hand", heavyEnergy: true, locationsQuad: ["LT", "RT"], units: ["mech", "industrialmech", "vehicle"] },
      { id: "nail-rivet-gun-clan", name: "Nail/Rivet Gun", aliases: ["Nail Gun", "Rivet Gun"], tons: 0.5, slots: 1, heat: 0, damage: "0", range: [0, 1, 0, 0], availability: [{ from: 2310 }], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { note: "Support vehicle: 1** slots" } } },
    ],
  },
  {
    defaults: { kind: "weapon", techBase: "clan", cite: { book: "TechManual", page: 345 }, checked: "page", yearsInferred: true },
    items: [
      // Industrial equipment a BattleMech may mount (Clan)
      { id: "wrecking-ball-clan", name: "Wrecking Ball", tons: 4, slots: 5, heat: 0, damage: "8", availability: [{ from: 1950 }], locations: ["LA", "RA"], armRemoves: "hand", locationsQuad: [], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
    ],
  },
  {
    defaults: { kind: "other", techBase: "clan", cite: { book: "TechManual", page: 344 }, checked: "page", yearsInferred: true },
    items: [
      // Industrial equipment a BattleMech may mount (Clan)
      { id: "salvage-arm-clan", name: "Salvage Arm", tons: 3, slots: 2, heat: 0, availability: [{ from: 2415 }], locations: ["LA", "RA"], armRemoves: "hand", locationsQuad: [] },
      { id: "sprayer-clan", name: "Sprayer", aliases: ["Mech Sprayer"], tons: 0.5, slots: 1, heat: 0, range: [0, 0, 0, 1], availability: [{ from: 2300 }], needs: "liquid-cargo" },
      { id: "light-fluid-suction-system-clan", name: "Light Fluid Suction System", tons: 0.5, slots: 1, heat: 0, availability: [{ from: 1950 }], needs: "liquid-cargo" },
      { id: "remote-sensor-dispenser-clan", name: "Remote Sensor Dispenser", tons: 0.5, slots: 1, heat: 0, range: [0, 0, 0, 0], availability: [{ from: 2200 }], units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship"], by: { dropship: { slots: 0 } } },
      { id: "lift-hoist-clan", name: "Lift Hoist", tons: 3, slots: 3, heat: 0, availability: [{ from: 1950 }], locations: ["LA", "RA", "CT", "LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "bridgelayer-light-clan", name: "Bridgelayer (Light)", aliases: ["Light Bridgelayer"], tons: 1, slots: 2, heat: 0, availability: [{ from: 1950 }], locations: [], locationsQuad: ["CT", "LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "bridgelayer-medium-clan", name: "Bridgelayer (Medium)", aliases: ["Medium Bridgelayer"], tons: 2, slots: 4, heat: 0, availability: [{ from: 1950 }], locations: [], locationsQuad: ["CT", "LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "bridgelayer-heavy-clan", name: "Bridgelayer (Heavy)", aliases: ["Heavy Bridgelayer"], tons: 6, slots: 12, heat: 0, availability: [{ from: 1950 }], locations: [], locationsQuad: ["CT", "LT", "RT"], units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: IO, page: 211 }, playCite: { book: IO, page: 210 }, checked: "page", rulesLevel: "experimental" },
    items: [
      // Age of War prototype electronics and equipment (Inner Sphere), the book prints a P on each year
      { id: "prototype-artemis-iv-is", name: "Prototype Artemis IV FCS", tons: 1, slots: 1, availability: [{ from: 2592 }], needs: "launcher", units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship", "ship", "building"], by: { vehicle: { slots: 0, note: "Support vehicle: +1 slots" }, aero: { slots: 0 }, smallcraft: { slots: 0 }, dropship: { slots: 0 }, ship: { slots: 0 }, building: { slots: 0 } } },
      { id: "prototype-beagle-active-probe-is", name: "Prototype Beagle Active Probe", tons: 2, slots: 3, type: "E", heat: 0, range: [0, 0, 0, 4], availability: [{ from: 2560 }], units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship", "ship", "building"], by: { vehicle: { slots: 1, note: "Support vehicle: 3 slots" }, aero: { slots: 1 }, smallcraft: { slots: 1 }, dropship: { slots: 1 }, ship: { slots: 1 }, building: { slots: 1 } } },
      { id: "prototype-case-is", name: "Prototype CASE", tons: 0.5, slots: 1, heat: 0, availability: [{ from: 2452 }], units: ["mech", "industrialmech", "vehicle", "aero"], by: { aero: { slots: 0 } } },
      { id: "prototype-guardian-ecm-suite-is", name: "Prototype Guardian ECM Suite", tons: 2, slots: 3, type: "E", heat: 0, range: [0, 0, 0, 6], availability: [{ from: 2595 }], units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship", "building"], by: { vehicle: { slots: 1, note: "Support vehicle: 3 slots" }, aero: { slots: 1 }, smallcraft: { slots: 1 }, dropship: { slots: 1 }, building: { slots: 1 } } },
      { id: "prototype-remote-sensors-is", name: "Prototype Remote Sensors", tons: 0.5, slots: 1, type: "E", heat: 0, range: [0, 0, 0, 0], availability: [{ from: 2586 }], units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship", "ship", "building"] },
      { id: "prototype-tag-is", name: "Prototype TAG", tons: 1.5, slots: 1, type: "E", heat: 0, range: [0, 5, 9, 15], availability: [{ from: 2593 }], units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship", "ship", "building"] },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: IO, page: 213 }, playCite: { book: IO, page: 212 }, checked: "page", rulesLevel: "experimental" },
    items: [
      // Late Succession Wars prototype: six one-slot items, 0 tons, placed anywhere (as the standard Triple-Strength Myomer)
      { id: "prototype-triple-strength-myomer-is", pod: false, podCite: { book: "TechManual", page: 53 }, name: "Prototype Triple-Strength Myomer", tons: 0, slots: 1, availability: [{ from: 3028 }], perMech: 6 },
    ],
  },
  {
    defaults: { kind: "other", techBase: "clan", cite: { book: IO, page: 213 }, playCite: { book: IO, page: 212 }, checked: "page", rulesLevel: "experimental" },
    items: [
      // Wars of Reaving equipment
      { id: "nova-cews-clan", name: "Nova CEWS", tons: 1.5, slots: 1, type: "E", heat: 2, damage: "0", range: [0, 0, 0, 3], availability: [{ from: 3065 }], units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft"] },
    ],
  },
  {
    // Cockpit and pilot-interface items (IO:AE printed p. 213 construction data, p. 212 play table, rules pp. 62-64 and 69-70 and 110-111, read against the page
    // images). All weigh nothing and take no slot: each only raises the cockpit's price (the table's "0*"). Rules level is the play table's (Experimental); the entries
    // print Advanced for the neural interface modification and the SLDF neurohelmets. Owner ruling, 2026-11-27: Experimental for prototypes, Advanced once it is in production and not
    // yet common, Standard once in common use. So those three rows are Advanced here, and Experimental in their prototype years (`levelIn`). The book prints no common year for them
    // (IO:AE p. 34 table: a dash), so they stay Advanced; the standard neurohelmet's common year is 2487. Dates: the Universal Technology
    // Advancement Table (printed pp. 33-34) where it staged them. The damage interrupt circuit is prototype-only (3055, extinct 3060). The neurohelmet's
    // price is its table's 5,000 for each pilot seat (the record has no crew count, so one seat is priced); the neural interface modification costs the table's 500,000 once per
    // cockpit (the cost chapter, pp. 178-179, over the entry's 250,000: book panel, conflict logged).
    // BattleMech Neural Interface Unit: a PA(L) battle armor part only (p. 110): 100 kg, 2 slots in the torso; "~3078P" and "3083P" are prototype-only years, so the row starts there with no production year.
    // The neural interface modification offers only the unit types whose table columns are not NA (BattleMech, IndustrialMech, vehicle, fighter): the ProtoMech and small craft columns print NA on p. 213.
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: IO, page: 213 }, playCite: { book: IO, page: 212 }, checked: "page", rulesLevel: "experimental", tons: 0, slots: 0, type: "PE" },
    items: [
      { id: "damage-interrupt-circuit-is", name: "Damage Interrupt Circuit", aliases: ["DIC"], availability: [{ from: 3055, to: 3060 }], playCite: { book: IO, page: 62 } },
      { id: "direct-neural-interface-modification-is", name: "Direct Neural Interface Modification", aliases: ["DNI Cockpit Modification"], availability: [{ from: 3055 }], prototypeYear: 3052, rulesLevel: "advanced", levelCite: { book: IO, page: 62 }, units: ["mech", "industrialmech", "vehicle", "aero"] },
      { id: "sldf-advanced-neurohelmet-mech-is", name: "SLDF Advanced Neurohelmet (MechWarrior)", availability: [{ from: 2759, to: 2770 }], prototypeYear: 2755, rulesLevel: "advanced", levelCite: { book: IO, page: 63 } },
      { id: "sldf-advanced-neurohelmet-fighter-is", name: "SLDF Advanced Neurohelmet (Fighter Pilot)", availability: [{ from: 2761, to: 2770 }], prototypeYear: 2758, rulesLevel: "advanced", levelCite: { book: IO, page: 63 }, units: ["aero"] },
      { id: "battlemech-neural-interface-unit-is", name: "BattleMech Neural Interface Unit", aliases: ["BattleMech NIU"], tons: 0.1, slots: 2, availability: [{ from: 3078 }], units: ["battlearmor"] },
    ],
  },
  {
    defaults: { kind: "other", techBase: "clan", cite: { book: IO, page: 213 }, playCite: { book: IO, page: 212 }, checked: "page", rulesLevel: "experimental", tons: 0, slots: 0, type: "PE" },
    items: [
      // Enhanced imaging interface: weightless, no slot on a Clan BattleMech (entry p. 69; the ProtoMech's is built in, at no price).
      { id: "enhanced-imaging-interface-clan", name: "Enhanced Imaging Interface", aliases: ["EI Interface"], availability: [{ from: 3048 }] },
      { id: "battlemech-neural-interface-unit-clan", name: "BattleMech Neural Interface Unit", aliases: ["BattleMech NIU"], tons: 0.1, slots: 2, availability: [{ from: 3083 }], units: ["battlearmor"] },
    ],
  },
  {
    // More TO:AUE heavy equipment (printed p. 221 construction data, p. 220 play table, rules pp. 138, 142-143, 145, 147, 162, read against the page images). Slots are the
    // table's column for each unit type; an asterisk ("1*", "0*") is a rule the entry gives, and the number is kept. A support vehicle's count is a note where it
    // differs from the combat vehicle's. "PS" and "ES" dates are written as 1950 and 2200 and marked inferred (weapons.ts); IS and Clan print the same date for the
    // HPGs, the field base is 3059 and 3060, the VTOL booster 3009 (Inner Sphere) and 2839 (Clan, the entry, p. 162, where the table prints "ES"). Not added: the light sail,
    // batteries, repair facilities, Naval C3, docking hardpoint and thrusters, flight deck, helipad, landing deck, handheld weapon, drone carrier control system, improved
    // one-shot launcher and sub-compact K-F drive (weights or prices that are formulas of the unit or its parts, or modifiers), left for a design decision.
    defaults: { kind: "other", cite: { book: TO, page: 221 }, playCite: { book: TO, page: 220 }, checked: "page", rulesLevel: "advanced", type: "PE" },
    items: [
      { id: "minesweeper-is", name: "Minesweeper", techBase: "inner-sphere", tons: 3, slots: 1, heat: 0, availability: [{ from: 1950 }], yearsInferred: true, units: ["vehicle", "building"] },
      { id: "minesweeper-clan", name: "Minesweeper", techBase: "clan", tons: 3, slots: 1, heat: 0, availability: [{ from: 1950 }], yearsInferred: true, units: ["vehicle", "building"] },
      { id: "mobile-field-base-is", name: "Mobile Field Base", techBase: "inner-sphere", tons: 20, slots: 1, availability: [{ from: 3059 }], units: ["vehicle", "building"] },
      { id: "mobile-field-base-clan", name: "Mobile Field Base", techBase: "clan", tons: 20, slots: 1, availability: [{ from: 3060 }], units: ["vehicle", "building"] },
      { id: "mobile-hpg-is", pod: false, podCite: { book: TO, page: 142 }, name: "Mobile HPG", techBase: "inner-sphere", tons: 50, slots: 1, heat: 40, availability: [{ from: 2655 }], units: ["smallcraft", "dropship", "ship", "building"], by: { vehicle: { slots: 50, note: "Support vehicle only: 50 slots" } } },
      { id: "mobile-hpg-clan", pod: false, podCite: { book: TO, page: 142 }, name: "Mobile HPG", techBase: "clan", tons: 50, slots: 1, heat: 40, availability: [{ from: 2655 }], units: ["smallcraft", "dropship", "ship", "building"], by: { vehicle: { slots: 50, note: "Support vehicle only: 50 slots" } } },
      { id: "ground-mobile-hpg-is", name: "Ground-Mobile HPG", techBase: "inner-sphere", tons: 12, slots: 12, heat: 20, availability: [{ from: 2751 }], units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship", "ship", "building"], by: { vehicle: { slots: 1, note: "Support vehicle: 12 slots" }, aero: { slots: 1 }, smallcraft: { slots: 1 }, dropship: { slots: 1 }, ship: { slots: 1 }, building: { slots: 1 } } },
      { id: "ground-mobile-hpg-clan", name: "Ground-Mobile HPG", techBase: "clan", tons: 12, slots: 12, heat: 20, availability: [{ from: 2751 }], units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship", "ship", "building"], by: { vehicle: { slots: 1, note: "Support vehicle: 12 slots" }, aero: { slots: 1 }, smallcraft: { slots: 1 }, dropship: { slots: 1 }, ship: { slots: 1 }, building: { slots: 1 } } },
      { id: "small-ncss-is", name: "Small NCSS", aliases: ["Small Naval Comm-Scanner Suite"], techBase: "inner-sphere", tons: 100, slots: 0, type: "CAP, E", availability: [{ from: 2200 }], units: ["smallcraft", "dropship", "ship"], by: { vehicle: { slots: 1, note: "Large support vehicle only" } } },
      { id: "small-ncss-clan", name: "Small NCSS", aliases: ["Small Naval Comm-Scanner Suite"], techBase: "clan", tons: 100, slots: 0, type: "CAP, E", availability: [{ from: 2200 }], units: ["smallcraft", "dropship", "ship"], by: { vehicle: { slots: 1, note: "Large support vehicle only" } } },
      { id: "large-ncss-is", name: "Large NCSS", aliases: ["Large Naval Comm-Scanner Suite"], techBase: "inner-sphere", tons: 500, slots: 0, type: "CAP, E", availability: [{ from: 2200 }], units: ["smallcraft", "dropship", "ship"], by: { vehicle: { slots: 1, note: "Large support vehicle only" } } },
      { id: "large-ncss-clan", name: "Large NCSS", aliases: ["Large Naval Comm-Scanner Suite"], techBase: "clan", tons: 500, slots: 0, type: "CAP, E", availability: [{ from: 2200 }], units: ["smallcraft", "dropship", "ship"], by: { vehicle: { slots: 1, note: "Large support vehicle only" } } },
      { id: "naval-tug-adaptor-is", name: "Naval Tug Adaptor", techBase: "inner-sphere", tons: 100, slots: 0, availability: [{ from: 2200 }], yearsInferred: true, units: ["smallcraft", "dropship", "ship"] },
      { id: "naval-tug-adaptor-clan", name: "Naval Tug Adaptor", techBase: "clan", tons: 100, slots: 0, availability: [{ from: 2200 }], yearsInferred: true, units: ["smallcraft", "dropship", "ship"] },
      { id: "space-mine-dispenser-is", name: "Mine Dispenser (Space)", techBase: "inner-sphere", tons: 10, slots: 1, heat: 0, damage: "Special", availability: [{ from: 2200 }], yearsInferred: true, units: ["aero", "smallcraft", "dropship", "ship"], by: { vehicle: { slots: 1, note: "Large support vehicle only" } } },
      { id: "space-mine-dispenser-clan", name: "Mine Dispenser (Space)", techBase: "clan", tons: 10, slots: 1, heat: 0, damage: "Special", availability: [{ from: 2200 }], yearsInferred: true, units: ["aero", "smallcraft", "dropship", "ship"], by: { vehicle: { slots: 1, note: "Large support vehicle only" } } },
      // The VTOL jet booster weighs a tenth of the vehicle engine weight (itemFacts) and costs 10,000 for each point of engine rating; VTOLs only (the vehicle check).
      { id: "vtol-jet-booster-is", pod: false, podCite: { book: TO, page: 162 }, name: "VTOL Jet Booster", techBase: "inner-sphere", tons: "vtol-booster-tons", slots: 1, availability: [{ from: 3009 }], rulesLevel: "experimental", units: ["vehicle"], cite: { book: TO, page: 223 }, playCite: { book: TO, page: 162 } },
      { id: "vtol-jet-booster-clan", pod: false, podCite: { book: TO, page: 162 }, name: "VTOL Jet Booster", techBase: "clan", tons: "vtol-booster-tons", slots: 1, availability: [{ from: 2839 }], rulesLevel: "experimental", units: ["vehicle"], cite: { book: TO, page: 223 }, playCite: { book: TO, page: 162 } },
    ],
  },
  {
    // Flight deck, helipad and landing deck (TO:AUE printed p. 219 construction data, p. 218 play table; entries pp. 124-125 and p. 131; construction rules pp. 124 and 130; read against the
    // page images of the corrected fourth printing). Printed for both tech bases at B/A-A-A (landing deck B/C-C-C); dates "PS" and "ES" are written as 1950 and 2200 and marked inferred
    // (weapons.ts). Weight and price: flight deck 1,500 tons and 1,000,000 C-bills over three consecutive hexes in a line (p. 124); helipad 500 tons and 200,000, one hex; landing deck 500 tons
    // and 500,000 for each hex it covers (the table's "500xHX": a centre and its neighbours at least, 7 hexes, and at most radius 3, p. 130), so `perHex`. The table's Mobile Structure space
    // is 1 (landing deck 1xHX). They are offered to buildings: TO:AR p. 131 lets a building use what is available to mobile structures, and its worked example puts a helipad in a fortress.
    // The large naval support vehicle use is not modelled.
    defaults: { kind: "other", cite: { book: TO, page: 219 }, playCite: { book: TO, page: 218 }, checked: "page", rulesLevel: "advanced", slots: 1, yearsInferred: true, units: ["building"] },
    items: [
      { id: "flight-deck-is", name: "Flight Deck", techBase: "inner-sphere", tons: 1500, availability: [{ from: 1950 }] },
      { id: "flight-deck-clan", name: "Flight Deck", techBase: "clan", tons: 1500, availability: [{ from: 1950 }] },
      { id: "helipad-is", name: "Helipad", techBase: "inner-sphere", tons: 500, availability: [{ from: 1950 }] },
      { id: "helipad-clan", name: "Helipad", techBase: "clan", tons: 500, availability: [{ from: 1950 }] },
      { id: "landing-deck-is", name: "Landing Deck", techBase: "inner-sphere", tons: 500, perHex: true, availability: [{ from: 2200 }] },
      { id: "landing-deck-clan", name: "Landing Deck", techBase: "clan", tons: 500, perHex: true, availability: [{ from: 2200 }] },
    ],
  },
  {
    // Large-craft systems of the Additional Alternate Era table (IO:AE printed p. 211 construction data, p. 210 play table for the Age of War rows; pp. 212-213
    // and 214-215 for the rest; entries pp. 113-114, 142-144, read against the page images). Every cost is the table's per item. Dates: the table's Latest
    // Intro Date (the entries agree for the bay, 2120 extinct 2500, and the post-boom collar, 2470). A "P" date is prototype-only, with the entry's extinction.
    // The DropShuttle bay is 11,000 tons, counts as two docking collars, one per 100,000 tons of the ship (rules p. 114). Not added: the primitive K-F boom
    // and the pre-boom docking collar (the table dates them 2342P and 2350 where the boom's entry prints 2304 and 2350, a doubt for the book panel), the
    // space station K-F adapter and modular space stations (their price is a final-cost multiplier of x20 and x50 over the station, p. 180, which a catalog
    // item cannot carry), and the robotic and drone control systems (their weights are percentages of the drone unit, by unit type).
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: IO, page: 211 }, playCite: { book: IO, page: 210 }, checked: "page", slots: 0, units: ["ship"], rulesLevel: "advanced" },
    items: [
      { id: "dropshuttle-bay-is", name: "DropShuttle Bay", tons: 11000, availability: [{ from: 2120, to: 2500 }], type: "PE" },
      // Pre-boom docking collar (IO:AE printed p. 211 construction data, p. 210 play table, rules box p. 112, entry p. 114; availability table p. 36): prototype 2304, production 2350,
      // common 2364, extinct 2520; 1,000 t, 500,000 a collar; Advanced by its rules box (the play table prints Experimental). Owner ruling, 2026-11-27: Experimental for prototypes, Advanced if not a
      // prototype, Standard when in common use; so Advanced from production, Experimental in 2304-2349 (`levelIn`). Its common year 2364 is noted only: the model has no common-year stage. A JumpShip, WarShip or space
      // station mounts it. The prototype DropShip K-F boom has no row: it has no mass and no slot and is part of the DropShip's collar, so its only effect is the collar's price in 2458-2469
      // (1,010,000, p. 113), a price that depends on the year, which a catalog row cannot carry; the table's "2342P" for it matches no other page and is not used.
      { id: "docking-collar-pre-boom-is", name: "Docking Collar (Pre-Boom)", tons: 1000, availability: [{ from: 2350, to: 2520 }], prototypeYear: 2304, type: "PE" },
      { id: "docking-collar-post-boom-is", name: "DropShip Docking Collar (post-Boom)", tons: 1000, availability: [{ from: 2470 }], units: ["dropship", "ship"], type: "PE", prototypeYear: 2458 },
      { id: "sldf-sds-jammer-system-is", name: "SLDF SDS Jammer System", tons: 30000, availability: [{ from: 2776, to: 2780 }], type: "E", rulesLevel: "experimental", cite: { book: IO, page: 215 }, playCite: { book: IO, page: 214 } },
      { id: "wob-super-jump-drive-is", name: "Word of Blake Super-Jump Drive", tons: 0, availability: [{ from: 3059 }], type: "PE", rulesLevel: "experimental", cite: { book: IO, page: 213 }, playCite: { book: IO, page: 212 } },
      { id: "dragons-breath-launch-system-is", name: "Word of Blake Dragon's Breath MCM Launch System", aliases: ["Dragon's Breath"], tons: 5000, availability: [{ from: 3077, to: 3078 }], type: "CAP, AE", damage: "Special", rulesLevel: "experimental", cite: { book: IO, page: 215 }, playCite: { book: IO, page: 214 } },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: IO, page: 215 }, playCite: { book: IO, page: 214 }, checked: "page", rulesLevel: "experimental" },
    items: [
      // RISC and Dark Age electronics and equipment
      { id: "risc-emergency-coolant-system-is", pod: false, podCite: { book: IO, page: 86 }, name: "RISC Emergency Coolant System", tons: 2, slots: 1, type: "PE, X", availability: [{ from: 3136 }] },
      { id: "risc-viral-jammer-decoy-is", name: "RISC Viral Jammer (Decoy)", tons: 2.5, slots: 1, type: "E", heat: 12, range: [0, 0, 0, 17], availability: [{ from: 3135 }], units: ["mech", "industrialmech", "vehicle", "protomech", "building"] },
      { id: "risc-viral-jammer-homing-is", name: "RISC Viral Jammer (Homing)", tons: 2.5, slots: 1, type: "E", heat: 12, range: [0, 0, 0, 17], availability: [{ from: 3135 }], units: ["mech", "industrialmech", "vehicle", "protomech", "building"] },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: IO, page: 215 }, checked: "page", rulesLevel: "standard" },
    items: [
      // Land-Air BattleMech equipment (Tournament Legal); LAMs only, which the catalog does not check. LAM Fuel Tanks print ES, written as 2200
      { id: "lam-bomb-bay-is", name: "LAM Bomb Bay", tons: 1, slots: 1, availability: [{ from: 2680 }] },
      { id: "lam-fuel-tanks-is", name: "LAM Fuel Tanks", tons: 1, slots: 1, availability: [{ from: 2200 }] },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: TO, page: 217 }, playCite: { book: TO, page: 216 }, checked: "page" },
    items: [
      // Electronics and other equipment, pp. 216-217
      { id: "bloodhound-active-probe-is", name: "Bloodhound Active Probe", aliases: ["Bloodhound AP"], tons: 2, slots: 3, type: "E", heat: 0, damage: "0", range: [0, 0, 0, 8], availability: [{ from: 3082 }], prototypeYear: 3058, rulesLevel: "experimental", units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship", "building"], by: { vehicle: { slots: 1, note: "Support vehicle: 3 slots" }, aero: { slots: 1 }, smallcraft: { slots: 1 }, dropship: { slots: 0 }, building: { slots: 1 } } },
      { id: "angel-ecm-is", name: "Angel ECM", tons: 2, slots: 2, type: "E", heat: 0, damage: "0", range: [0, 0, 0, 6], availability: [{ from: 3080 }], prototypeYear: 3057, rulesLevel: "experimental", units: ["mech", "industrialmech", "vehicle", "protomech", "aero", "smallcraft", "dropship", "building"], by: { vehicle: { slots: 1, note: "Support vehicle: 2 slots" }, protomech: { slots: 1 }, aero: { slots: 1 }, smallcraft: { slots: 1 }, dropship: { slots: 0 }, building: { slots: 1 } } },
      { id: "c3-boosted-master-is", name: "C3 Boosted Master", aliases: ["C3BS Master"], tons: 6, slots: 6, type: "E, CE, T", heat: 0, availability: [{ from: 3100 }], prototypeYear: 3073, rulesLevel: "experimental", units: ["mech", "industrialmech", "vehicle", "building"], by: { vehicle: { slots: 1, note: "Support vehicle: 6* slots" }, building: { slots: 1 } } },
      { id: "c3-boosted-slave-is", name: "C3 Boosted Slave", aliases: ["C3BS Slave"], tons: 3, slots: 2, type: "E, CE, T", heat: 0, availability: [{ from: 3100 }], prototypeYear: 3073, rulesLevel: "experimental", units: ["mech", "industrialmech", "vehicle", "building"], by: { vehicle: { slots: 1, note: "Support vehicle: 2* slots" }, building: { slots: 1 } } },
      { id: "c3-emergency-master-is", name: "C3 Emergency Master", tons: 2, slots: 2, type: "E, T", heat: 0, availability: [{ from: 3099 }], prototypeYear: 3071, rulesLevel: "experimental", units: ["mech", "industrialmech", "vehicle", "building"], by: { vehicle: { slots: 1, note: "Support vehicle: 2* slots" }, building: { slots: 1 } } },
      { id: "case-ii-is", name: "CASE II", tons: 1, slots: 1, type: "PE", availability: [{ from: 3082 }], prototypeYear: 3064, rulesLevel: "experimental", units: ["mech", "industrialmech", "aero"], by: { aero: { slots: 0 } } },
    ],
  },
  {
    defaults: { kind: "other", techBase: "clan", cite: { book: TO, page: 217 }, playCite: { book: TO, page: 216 }, checked: "page" },
    items: [
      // Electronics and other equipment, pp. 216-217
      { id: "watchdog-cews-clan", name: "Watchdog CEWS", aliases: ["Watchdog ECM Suite"], tons: 1.5, slots: 2, type: "E", heat: 0, damage: "0", range: [0, 0, 0, 3], availability: [{ from: 3080 }], prototypeYear: 3059, rulesLevel: "experimental", units: ["mech", "industrialmech", "vehicle", "protomech", "aero", "smallcraft", "dropship", "building"], by: { vehicle: { slots: 1, note: "Support vehicle: 2 slots" }, protomech: { slots: 1 }, aero: { slots: 1 }, smallcraft: { slots: 1 }, dropship: { slots: 0 }, building: { slots: 1 } } },
      { id: "angel-ecm-clan", editions: { "master-rules-revised": { tons: 1.5 } }, name: "Angel ECM", tons: 2, slots: 2, type: "E", heat: 0, damage: "0", range: [0, 0, 0, 6], availability: [{ from: 3058 }], rulesLevel: "experimental", units: ["mech", "industrialmech", "vehicle", "protomech", "aero", "smallcraft", "dropship", "building"], by: { vehicle: { slots: 1, note: "Support vehicle: 2 slots" }, protomech: { slots: 1 }, aero: { slots: 1 }, smallcraft: { slots: 1 }, dropship: { slots: 0 }, building: { slots: 1 } } },
      { id: "artemis-v-clan", name: "Artemis V FCS", aliases: ["Artemis V"], tons: 1.5, slots: 2, type: "T", heat: 0, damage: "0", availability: [{ from: 3085 }], prototypeYear: 3061, rulesLevel: "experimental", needs: "launcher", units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship", "ship", "building"], by: { vehicle: { note: "Support vehicle: +2** slots" } } },
      { id: "case-ii-clan", name: "CASE II", tons: 0.5, slots: 1, type: "PE", availability: [{ from: 3082 }], prototypeYear: 3062, rulesLevel: "experimental", units: ["mech", "industrialmech", "aero"], by: { aero: { slots: 0 } } },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: TO, page: 219 }, playCite: { book: TO, page: 218 }, checked: "page" },
    items: [
      // Electronics and other equipment, pp. 218-219
      { id: "chaff-pod-is", name: "Chaff Pod", tons: 1, slots: 1, type: "PB, E, OS, X", heat: 0, availability: [{ from: 3079 }], prototypeYear: 3069, rulesLevel: "experimental", units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship", "building"] },
      { id: "coolant-pod-is", editions: { "master-rules-revised": { pod: false, podCite: { book: "Maximum Tech, Revised", page: 77 }, locations: ["LT", "CT", "RT"] } }, name: "Coolant Pod", tons: 1, slots: 1, type: "PE, OS, X", availability: [{ from: 3079 }], prototypeYear: 3049, rulesLevel: "experimental", units: ["mech", "industrialmech", "aero"] },
      // Drone Operating System (table p. 219, rules p. 118): a tenth of the drone unit's weight plus the half-ton sensor system the rules require with it (one item here), one slot, "ES" in both columns (written as 2200). Price: 5,000 plus 10,000 for each ton of the item.
      { id: "drone-operating-system-is", name: "Drone Operating System", aliases: ["Drone OS"], tons: "drone-os-tons", slots: 1, type: "E", availability: [{ from: 2200 }], rulesLevel: "advanced", units: ["mech", "industrialmech", "vehicle", "aero"] },
      { id: "electronic-warfare-equipment-is", name: "Electronic Warfare Equipment", aliases: ["EW Equipment"], tons: 7.5, slots: 4, type: "E", range: [0, 0, 0, 3], availability: [{ from: 3025 }], prototypeYear: 3020, rulesLevel: "experimental", units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship", "building"], by: { vehicle: { slots: 1, note: "Support vehicle: 4 slots" }, aero: { slots: 1 }, smallcraft: { slots: 1 }, dropship: { slots: 0 }, building: { slots: 1 } } },
    ],
  },
  {
    defaults: { kind: "other", techBase: "clan", cite: { book: TO, page: 219 }, playCite: { book: TO, page: 218 }, checked: "page" },
    items: [
      // Electronics and other equipment, pp. 218-219
      // Drone Operating System (table p. 219, rules p. 118): a tenth of the drone unit's weight plus the half-ton sensor system the rules require with it (one item here), one slot, "ES" in both columns (written as 2200). Price: 5,000 plus 10,000 for each ton of the item.
      { id: "drone-operating-system-clan", name: "Drone Operating System", aliases: ["Drone OS"], tons: "drone-os-tons", slots: 1, type: "E", availability: [{ from: 2200 }], rulesLevel: "advanced", units: ["mech", "industrialmech", "vehicle", "aero"] },
      { id: "coolant-pod-clan", editions: { "master-rules-revised": { pod: false, podCite: { book: "Maximum Tech, Revised", page: 77 }, locations: ["LT", "CT", "RT"] } }, name: "Coolant Pod", tons: 1, slots: 1, type: "PE, OS, X", availability: [{ from: 3079 }], prototypeYear: 3056, rulesLevel: "experimental", units: ["mech", "industrialmech", "aero"] },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: TO, page: 221 }, playCite: { book: TO, page: 220 }, checked: "page" },
    items: [
      // Electronics and other equipment, pp. 220-221
      { id: "laser-insulator-is", name: "Laser Insulator", tons: 0.5, slots: 1, type: "PE", availability: [{ from: 2575 }], rulesLevel: "experimental", needs: "laser", units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft"], by: { vehicle: { slots: 0 }, aero: { slots: 0 }, smallcraft: { slots: 0 } } },
      { id: "mrm-apollo-fcs-is", name: "MRM Apollo FCS", aliases: ["Apollo FCS","MRM \"Apollo\" FCS"], tons: 1, slots: 1, type: "E", heat: 0, availability: [{ from: 3071 }], prototypeYear: 3065, rulesLevel: "advanced", needs: "mrm", units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship", "ship", "building"], by: { vehicle: { note: "Support vehicle: +1** slots" } } },
    ],
  },
  {
    defaults: { kind: "other", techBase: "clan", cite: { book: TO, page: 221 }, playCite: { book: TO, page: 220 }, checked: "page" },
    items: [
      // Electronics and other equipment, pp. 220-221
      { id: "laser-insulator-clan", name: "Laser Insulator", tons: 0.5, slots: 1, type: "PE", availability: [{ from: 2575 }], rulesLevel: "experimental", needs: "laser", units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft"], by: { vehicle: { slots: 0 }, aero: { slots: 0 }, smallcraft: { slots: 0 } } },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: TO, page: 223 }, playCite: { book: TO, page: 222 }, checked: "page" },
    items: [
      // Electronics and other equipment, pp. 222-223
      { id: "ppc-capacitor-is", name: "PPC Capacitor", tons: 1, slots: 1, type: "X", availability: [{ from: 3081 }], prototypeYear: 3060, rulesLevel: "experimental", needs: "ppc", units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship", "ship", "building"], by: { vehicle: { note: "Support vehicle: +1** slots" } } },
      { id: "recon-camera-is", name: "Recon Camera", tons: 0.5, slots: 1, type: "E", availability: [{ from: 1950 }], rulesLevel: "advanced", units: ["mech", "industrialmech", "vehicle", "protomech", "aero", "smallcraft"] },
    ],
  },
  {
    defaults: { kind: "other", techBase: "clan", cite: { book: TO, page: 223 }, playCite: { book: TO, page: 222 }, checked: "page" },
    items: [
      // Electronics and other equipment, pp. 222-223
      { id: "recon-camera-clan", name: "Recon Camera", tons: 0.5, slots: 1, type: "E", availability: [{ from: 1950 }], rulesLevel: "advanced", units: ["mech", "industrialmech", "vehicle", "protomech", "aero", "smallcraft"] },
    ],
  },
  // -------------------------------------------------------------------------------------------------------------
  // Tactical Operations: Advanced Units and Equipment, the items whose weight or slots the table leaves to a rule (an asterisk
  // or a formula), added with the formulas of rules/formulas.ts. Dates, cost and tech rating are the Heavy Weapons and Equipment
  // Construction Data table (printed pp. 217-223, read against the page images); the rules level and the weight, slot and
  // placement rules are the item entries (pp. 87-162), which `cite` names. "IS/Clan" in the table is a row for each tech base. A
  // table date marked P (prototype) or X (extinct) is written as the year, and the span stays open (as the rows above).
  // Fixed-count items (`perMech`) are the book's "one in each of" placements: the weight is the whole item's, shared between the
  // mounts (`splitWeight`). Not added: turrets (weight is a tenth of what sits in the turret; no link from an item to its turret
  // exists yet), handheld weapons (a composite carried, no slots or weight of their own), vehicle-only and other-unit equipment
  // (next stage).
  // -------------------------------------------------------------------------------------------------------------
  {
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: TO, page: 217 }, checked: "page", rulesLevel: "experimental" },
    items: [
      // Actuator Enhancement System (rules p. 90): weight and slots by the 'Mech, an arm or all legs
      { id: "aes-arm-is", pod: false, podCite: { book: TO, page: 90 }, name: "Actuator Enhancement System (Arm)", aliases: ["AES", "Actuator Enhancement System", "AES (Arm)"], tons: "aes-tons", slots: "aes-slots", availability: [{ from: 3108 }], prototypeYear: 3070, locations: ["LA", "RA"], locationsQuad: [], cite: { book: TO, page: 217 } },
      { id: "aes-leg-is", pod: false, podCite: { book: TO, page: 90 }, name: "Actuator Enhancement System (Leg)", aliases: ["AES (Leg)"], tons: "aes-tons", slots: "aes-slots", availability: [{ from: 3108 }], prototypeYear: 3070, locations: ["LL", "RL"], locationsQuad: ["FLL", "FRL", "RLL", "RRL"], perMech: 2, perMechQuad: 4 },
      // Blue Shield (p. 108): 3 tons in all, one slot in every location but the head
      { id: "blue-shield-is", pod: false, podCite: { book: TO, page: 108 }, name: "Blue Shield Particle Field Damper", aliases: ["Blue Shield", "Blue Shield PFD"], tons: 3, slots: 1, availability: [{ from: 3053 }], perMech: 7, splitWeight: true, locations: ["CT", "LT", "RT", "LA", "RA", "LL", "RL"], locationsQuad: ["CT", "LT", "RT", "FLL", "FRL", "RLL", "RRL"], units: ["mech", "industrialmech", "vehicle", "aero"], by: { aero: { slots: 4 } } },
      // Booby Trap (p. 109): a tenth of the unit, in the engine's location
      { id: "booby-trap-is", name: "Booby Trap", tons: "booby-trap", slots: 1, availability: [{ from: 1950 }], locations: ["CT"], units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship", "ship", "building"], by: { dropship: { slots: 0 }, ship: { slots: 0 }, building: { slots: 0 } } },
      // Claws, lance, mace (pp. 99-102): a ton and a slot for every 15, 20 or 10 tons of the 'Mech
      { id: "claws-is", name: "Claws", aliases: ["Claw"], tons: "ceil-tons-15", slots: "ceil-tons-15", availability: [{ from: 3060 }], prototypeYear: 3050, locations: ["LA", "RA"], locationsQuad: [], rulesLevel: "advanced" },
      { id: "lance-is", name: "Lance", tons: "ceil-tons-20", slots: "ceil-tons-20", availability: [{ from: 3083 }], prototypeYear: 3064, locations: ["LA", "RA"], locationsQuad: [] },
      { id: "mace-is", games: ["classic", "gothic"], name: "Mace", tons: "ceil-tons-10", slots: "ceil-tons-10", availability: [{ from: 3079 }], prototypeYear: 3061, prototypeLevel: "advanced", locations: ["LA", "RA"], locationsQuad: [], rulesLevel: "advanced" },
      // Mechanical jump boosters (p. 104): 5 percent of the 'Mech for each Jumping MP chosen, two slots in each leg
      { id: "mechanical-jump-booster-is", name: "Mechanical Jump Booster", aliases: ["Mechanical Jump Boosters", "Jump Booster"], tons: "jump-booster", slots: 2, availability: [{ from: 3083 }], prototypeYear: 3060, locations: ["LL", "RL"], locationsQuad: ["FLL", "FRL", "RLL", "RRL"], perMech: 2, perMechQuad: 4, splitWeight: true, amount: { unit: "Jumping MP", min: 1, step: 1 } },
      // Partial wing (p. 104): 7 percent of the 'Mech, four slots in each side torso
      { id: "partial-wing-is", pod: false, podCite: { book: TO, page: 104 }, name: "Partial Wing", aliases: ["Partial Wing (IS)", "Partial Wing ('Mech)"], tons: "partial-wing-is", slots: 4, availability: [{ from: 3074 }], locations: ["LT", "RT"], perMech: 2, splitWeight: true },
      // UMU (p. 107): placed and weighed as jump jets
      { id: "umu-is", name: "UMU", aliases: ["UMUs", "Underwater Maneuvering Unit"], tons: "jump-jet", slots: 1, availability: [{ from: 3066 }], locations: ["CT", "LT", "RT", "LL", "RL", "FLL", "FRL", "RLL", "RRL"], checked: "page" },
    ],
  },
  {
    // PseudoTech Expansion Pack: UrbanFest (p. 16), licensed but not canon: a tenth of the 'Mech rounded up to the half ton, three slots in each side
    // torso. Each torso's group faces the front or the rear (the mount's `rear`): both front an apron, both rear a cape, one of each a poncho. The
    // book prints no price, Battle Value or dates; the year is that of the earliest design that carries it (3140), so it is marked inferred.
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: URBANFEST, page: 16 }, checked: "page", rulesLevel: "licensed-noncanon", yearsInferred: true },
    items: [
      { id: "chain-drape-is", name: "Chain Drape", aliases: ["Chain Drape (Cape)", "Chain Drape (Apron)", "Chain Drape (Poncho)"], tons: "chain-drape", slots: 3, availability: [{ from: 3140 }], locations: ["LT", "RT"], perMech: 2, splitWeight: true, rearOnlyOn: { quad: true, cockpits: ["torso-mounted", "vrpp"] } },
    ],
  },
  {
    defaults: { kind: "other", techBase: "clan", cite: { book: TO, page: 217 }, checked: "page", rulesLevel: "experimental" },
    items: [
      { id: "aes-arm-clan", pod: false, podCite: { book: TO, page: 90 }, name: "Actuator Enhancement System (Arm)", aliases: ["AES", "Actuator Enhancement System", "AES (Arm)"], tons: "aes-tons", slots: "aes-slots", availability: [{ from: 3108 }], prototypeYear: 3070, locations: ["LA", "RA"], locationsQuad: [] },
      { id: "aes-leg-clan", pod: false, podCite: { book: TO, page: 90 }, name: "Actuator Enhancement System (Leg)", aliases: ["AES (Leg)"], tons: "aes-tons", slots: "aes-slots", availability: [{ from: 3108 }], prototypeYear: 3070, locations: ["LL", "RL"], locationsQuad: ["FLL", "FRL", "RLL", "RRL"], perMech: 2, perMechQuad: 4 },
      // Talons (p. 102): a ton for every 15 tons of the 'Mech in all, two slots in each leg
      { id: "talons-clan", name: "Talons", aliases: ["Talons [Clan]"], tons: "ceil-tons-15", slots: 2, availability: [{ from: 3087 }], prototypeYear: 3072, locations: ["LL", "RL"], locationsQuad: ["FLL", "FRL", "RLL", "RRL"], perMech: 2, perMechQuad: 4, splitWeight: true },
      { id: "partial-wing-clan", pod: false, podCite: { book: TO, page: 104 }, name: "Partial Wing", aliases: ["Partial Wing (C)", "Partial Wing [Clan]", "Partial Wing (Clan)"], tons: "partial-wing-clan", slots: 3, availability: [{ from: 3085 }], prototypeYear: 3067, locations: ["LT", "RT"], perMech: 2, splitWeight: true },
      { id: "umu-clan", name: "UMU", aliases: ["UMUs", "Underwater Maneuvering Unit"], tons: "jump-jet", slots: 1, availability: [{ from: 3072 }], prototypeYear: 3061, locations: ["CT", "LT", "RT", "LL", "RL", "FLL", "FRL", "RLL", "RRL"] },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: TO, page: 219 }, checked: "page", rulesLevel: "experimental" },
    items: [
      // Chameleon Light Polarization Shield (p. 112): six slots, one in each limb and each side torso, no weight
      { id: "chameleon-lps-is", pod: false, podCite: { book: TO, page: 112 }, name: "Chameleon Light Polarization Shield", aliases: ["Chameleon LPS", "Chameleon Light Polarization", "Chameleon Light Polarization Shield (LPS)"], tons: 0, slots: 1, availability: [{ from: 2630 }], perMech: 6, splitWeight: true, locations: ["LA", "RA", "LL", "RL", "LT", "RT"], locationsQuad: ["FLL", "FRL", "RLL", "RRL", "LT", "RT"] },
      // Null-Signature System (p. 148): seven slots, one in each location but the head
      { id: "null-signature-system-is", editions: { "master-rules-revised": { heat: 10 } }, pod: false, podCite: { book: TO, page: 148 }, name: "Null-Signature System", aliases: ["Null Signature System"], tons: 0, slots: 1, availability: [{ from: 2630 }], prototypeYear: 2615, perMech: 7, splitWeight: true, locations: ["CT", "LT", "RT", "LA", "RA", "LL", "RL"], locationsQuad: ["CT", "LT", "RT", "FLL", "FRL", "RLL", "RRL"], cite: { book: TO, page: 221 } },
      // Void-Signature System (p. 161)
      { id: "void-signature-system-is", pod: false, podCite: { book: TO, page: 160 }, name: "Void-Signature System", aliases: ["Void Signature System", "Void Signature"], tons: 0, slots: 1, availability: [{ from: 3085 }], prototypeYear: 3070, perMech: 7, splitWeight: true, locations: ["CT", "LT", "RT", "LA", "RA", "LL", "RL"], locationsQuad: ["CT", "LT", "RT", "FLL", "FRL", "RLL", "RRL"], cite: { book: TO, page: 223 } },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: TO, page: 217 }, checked: "page" },
    items: [
      // BattleMech HarJel (p. 100): a ton and a slot in any location but the cockpit's; the table's 1* for both is read as per mount
      { id: "harjel-is", name: "BattleMech HarJel", aliases: ["HarJel", "HarJel Repair", "HarJel Repair System", "HarJel Repair Systems", "BattleMech HarJel System"], tons: 1, slots: 1, availability: [{ from: 3115 }], prototypeYear: 3067, rulesLevel: "experimental", checked: "text", locations: ["CT", "LT", "RT", "LA", "RA", "LL", "RL"], locationsQuad: ["CT", "LT", "RT", "FLL", "FRL", "RLL", "RRL"] },
      // Cockpit Command Console (p. 112), Collapsible Command Module (p. 114), Full-Head Ejection System (p. 122), Aquatic Survival System (p. 137)
      { id: "cockpit-command-console-is", name: "Cockpit Command Console", aliases: ["Command Console"], tons: 3, slots: 1, availability: [{ from: 3030 }], rulesLevel: "advanced", locations: ["HD"], cite: { book: TO, page: 219 }, units: ["mech", "industrialmech", "vehicle", "aero"] },
      { id: "collapsible-command-module-is", name: "Collapsible Command Module", aliases: ["Collapsible Command Module (CCM)", "CCM"], tons: 16, slots: 12, availability: [{ from: 2710 }], prototypeYear: 2700, rulesLevel: "experimental", cite: { book: TO, page: 219 } },
      { id: "full-head-ejection-system-is", name: "Full-Head Ejection System", aliases: ["Full Head Ejection System", "Full-Head Ejection"], tons: 0, slots: 0, availability: [{ from: 3023 }], prototypeYear: 3020, rulesLevel: "advanced", locations: ["HD"], perMech: 1, cite: { book: TO, page: 219 } },
      { id: "aquatic-survival-system-is", name: "MechWarrior Aquatic Survival System", aliases: ["MASS", "Aquatic Survival System"], tons: 1.5, slots: 1, availability: [{ from: 3083 }], prototypeYear: 3048, rulesLevel: "experimental", locations: ["HD"], cite: { book: TO, page: 221 } },
      // Supercharger (p. 156): a tenth of the engine's weight, in a location with engine slots
      { id: "supercharger-is", name: "Supercharger", tons: "supercharger", slots: 1, availability: [{ from: 2200 }], rulesLevel: "experimental", locations: ["CT", "LT", "RT"], cite: { book: TO, page: 223 }, units: ["mech", "industrialmech", "vehicle"] },
      // Jump pack (p. 104): carried as cargo, of any weight to 20 tons
      { id: "jump-pack-is", name: "Jump Pack", aliases: ["Drop Pack", "Jump Pack / Drop Pack", "Jump/Drop Pack"], tons: "chosen-tons", slots: 0, availability: [{ from: 2457 }], prototypeYear: 2430, rulesLevel: "advanced", amount: { unit: "tons", min: 0.5, max: 20, step: 0.5 }, units: ["mech", "industrialmech", "protomech"] },
    ],
  },
  {
    defaults: { kind: "other", techBase: "clan", cite: { book: TO, page: 217 }, checked: "page" },
    items: [
      { id: "harjel-clan", name: "BattleMech HarJel", aliases: ["HarJel", "HarJel Repair", "HarJel Repair System", "HarJel Repair Systems", "BattleMech HarJel System"], tons: 1, slots: 1, availability: [{ from: 3115 }], prototypeYear: 3059, rulesLevel: "experimental", checked: "text", locations: ["CT", "LT", "RT", "LA", "RA", "LL", "RL"], locationsQuad: ["CT", "LT", "RT", "FLL", "FRL", "RLL", "RRL"] },
      { id: "cockpit-command-console-clan", name: "Cockpit Command Console", aliases: ["Command Console"], tons: 3, slots: 1, availability: [{ from: 2631 }], rulesLevel: "advanced", locations: ["HD"], cite: { book: TO, page: 219 }, units: ["mech", "industrialmech", "vehicle", "aero"] },
      { id: "collapsible-command-module-clan", name: "Collapsible Command Module", aliases: ["Collapsible Command Module (CCM)", "CCM"], tons: 16, slots: 12, availability: [{ from: 2710 }], rulesLevel: "experimental", cite: { book: TO, page: 219 } },
      { id: "full-head-ejection-system-clan", name: "Full-Head Ejection System", aliases: ["Full Head Ejection System", "Full-Head Ejection"], tons: 0, slots: 0, availability: [{ from: 3052 }], rulesLevel: "advanced", locations: ["HD"], perMech: 1, cite: { book: TO, page: 219 } },
      { id: "aquatic-survival-system-clan", name: "MechWarrior Aquatic Survival System", aliases: ["MASS", "Aquatic Survival System"], tons: 1.5, slots: 1, availability: [{ from: 3062 }], rulesLevel: "experimental", locations: ["HD"], cite: { book: TO, page: 221 } },
      { id: "supercharger-clan", name: "Supercharger", tons: "supercharger", slots: 1, availability: [{ from: 2200 }], rulesLevel: "experimental", locations: ["CT", "LT", "RT"], cite: { book: TO, page: 223 }, units: ["mech", "industrialmech", "vehicle"] },
      { id: "jump-pack-clan", name: "Jump Pack", aliases: ["Drop Pack", "Jump Pack / Drop Pack", "Jump/Drop Pack"], tons: "chosen-tons", slots: 0, availability: [{ from: 2457 }], rulesLevel: "advanced", amount: { unit: "tons", min: 0.5, max: 20, step: 0.5 }, units: ["mech", "industrialmech", "protomech"] },
    ],
  },
  {
    // Heat sinks of the advanced types (TO:AUE pp.128-129, table p.219). Weight is counted with the chassis heat sinks, as for the rows above.
    defaults: { kind: "heat-sink", cite: { book: TO, page: 219 }, checked: "page", tons: 0 },
    items: [
      { id: "compact-heat-sink-is", editions: { "master-rules-revised": { tons: 1.5 } }, name: "Compact Heat Sink", aliases: ["Compact Heat Sinks", "2 Compact Heat Sinks"], techBase: "inner-sphere", slots: 1, availability: [{ from: 3079 }], prototypeYear: 3058, rulesLevel: "experimental" },
      { id: "laser-heat-sink-clan", editions: { "master-rules-revised": { tons: 1 } }, name: "Laser Heat Sink", aliases: ["Laser Heat Sinks"], techBase: "clan", slots: 2, availability: [{ from: 3051 }], prototypeYear: 3040, rulesLevel: "advanced" },
    ],
  },
  // -------------------------------------------------------------------------------------------------------------
  // TechManual industrial equipment the earlier pass left out: items sold by size or placed by a rule. Weight, slots and range are
  // the Industrial Equipment table (printed pp. 344-345), dates and cost the Industrial Equipment tables (pp. 292-293), all read
  // against the page images; the rules are the item entries (pp. 212, 239, 243-245). The books print one date for both tech bases
  // (the Clan column is a dash), so the Clan rows are marked inferred, as for the rows above. `units` is the table's Space columns
  // that are not NA; `by` is where a column differs from the BattleMech or IndustrialMech's.
  // Cargo and communications equipment take one slot per ton or fraction of a ton on a 'Mech (pp. 212, 239); the extended fuel tank
  // is a tenth of the engine's weight up to the half ton, with a slot for each ton of that, torso locations only (p. 244). Left out of this table: the dumper (weight is a share of the cargo it empties), tracks,
  // environmental sealing (weight by a rule on the unit), the bulldozer, field kitchen, MASH, quarters and the other
  // vehicle-only equipment (next pass).
  // -------------------------------------------------------------------------------------------------------------
  {
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: "TechManual", page: 344 }, checked: "page" },
    items: [
      { id: "searchlight-is", name: "Searchlight", aliases: ["Searchlight (Mounted)", "Searchlight, Mounted", "Mounted Searchlight"], tons: 0.5, slots: 1, heat: 0, range: [0, 0, 0, 170], availability: [{ from: 1950 }], units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship"], by: { aero: { slots: 0 }, smallcraft: { slots: 0 }, dropship: { slots: 0 } } },
      { id: "searchlight-handheld-is", name: "Searchlight (Handheld)", aliases: ["Searchlight, Handheld"], tons: 0.005, slots: 0, heat: 0, range: [0, 0, 0, 9], availability: [{ from: 1950 }], cite: { book: "TechManual", page: 237 }, units: ["mech", "industrialmech", "protomech", "vehicle", "aero", "smallcraft", "dropship"], by: { vehicle: { slots: 0 } } },
      { id: "ejection-seat-is", name: "Ejection Seat", aliases: ["Ejection Seat (Industrial Mech)"], tons: 0.5, slots: 1, availability: [{ from: 2445 }], prototypeYear: 2430, locations: ["HD"], units: ["industrialmech", "vehicle"], by: { vehicle: { tons: 0.1, slots: 0, note: "Support vehicle" } } },
      { id: "extended-fuel-tank-is", name: "Extended Fuel Tank", aliases: ["Fuel Tank", "Extended Fuel Tanks"], tons: "fuel-tank-tons", slots: "fuel-tank-slots", availability: [{ from: 2300 }], locations: ["CT", "LT", "RT"], units: ["industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "communications-equipment-is", name: "Communications Equipment", aliases: ["CommsGear", "Comm. Equipment"], tons: "chosen-tons", slots: "ceil-amount", availability: [{ from: 1950 }], amount: { unit: "tons", min: 1, max: 15, step: 1 }, units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship"], by: { vehicle: { slots: 1 }, aero: { slots: 0 }, smallcraft: { slots: 0 }, dropship: { slots: 0 } } },
      { id: "cargo-standard-is", name: "Cargo, Standard", aliases: ["Cargo", "Cargo Bay"], tons: "chosen-tons", slots: "ceil-amount", availability: [{ from: 1950 }], amount: { unit: "tons", min: 0.5, step: 0.5 }, units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "cargo-liquid-is", name: "Cargo, Liquid", aliases: ["Liquid Storage", "Liquid Cargo"], tons: "chosen-tons", slots: "ceil-amount", availability: [{ from: 1950 }], amount: { unit: "tons", min: 0.5, step: 0.5 }, units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "cargo-insulated-is", name: "Cargo, Insulated", aliases: ["Insulated Cargo"], tons: "chosen-tons", slots: "ceil-amount", availability: [{ from: 1950 }], amount: { unit: "tons", min: 0.5, step: 0.5 }, units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      // Dumper (p. 243): 5 percent of the cargo it empties, so a formula that reads the cargo mount it is linked to; paramedic equipment (p. 233): a quarter ton; container bay (p. 239): one 10-ton container to a slot, IndustrialMechs only.
      { id: "dumper-is", name: "Dumper", tons: "dumper-tons", slots: 1, availability: [{ from: 1950 }], units: ["industrialmech", "vehicle"] },
      { id: "paramedic-equipment-is", name: "Paramedic Equipment", tons: 0.25, slots: 1, availability: [{ from: 1950 }], units: ["industrialmech", "vehicle"] },
      { id: "cargo-container-is", name: "Cargo Container", aliases: ["Cargo, Container"], tons: 10, slots: 1, availability: [{ from: 1950 }], units: ["industrialmech", "vehicle", "aero", "smallcraft", "dropship"], by: { aero: { slots: 0 }, smallcraft: { slots: 0 }, dropship: { slots: 0 } } },
      { id: "ladder-is", name: "Ladder", tons: "ladder-tons", slots: 1, availability: [{ from: 1950 }], locations: ["CT", "LT", "RT"], amount: { unit: "meters", min: 1, max: 100, step: 1 }, cite: { book: "TechManual", page: 245 }, units: ["mech", "industrialmech", "vehicle"] },
    ],
  },
  {
    defaults: { kind: "other", techBase: "clan", cite: { book: "TechManual", page: 344 }, checked: "page", yearsInferred: true },
    items: [
      { id: "searchlight-clan", name: "Searchlight", aliases: ["Searchlight (Mounted)", "Searchlight, Mounted", "Mounted Searchlight"], tons: 0.5, slots: 1, heat: 0, range: [0, 0, 0, 170], availability: [{ from: 1950 }], units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship"], by: { aero: { slots: 0 }, smallcraft: { slots: 0 }, dropship: { slots: 0 } } },
      { id: "searchlight-handheld-clan", name: "Searchlight (Handheld)", aliases: ["Searchlight, Handheld"], tons: 0.005, slots: 0, heat: 0, range: [0, 0, 0, 9], availability: [{ from: 1950 }], cite: { book: "TechManual", page: 237 }, units: ["mech", "industrialmech", "protomech", "vehicle", "aero", "smallcraft", "dropship"], by: { vehicle: { slots: 0 } } },
      { id: "ejection-seat-clan", name: "Ejection Seat", aliases: ["Ejection Seat (Industrial Mech)"], tons: 0.5, slots: 1, availability: [{ from: 2445 }], locations: ["HD"], units: ["industrialmech", "vehicle"], by: { vehicle: { tons: 0.1, slots: 0, note: "Support vehicle" } } },
      { id: "extended-fuel-tank-clan", name: "Extended Fuel Tank", aliases: ["Fuel Tank", "Extended Fuel Tanks"], tons: "fuel-tank-tons", slots: "fuel-tank-slots", availability: [{ from: 2300 }], locations: ["CT", "LT", "RT"], units: ["industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "communications-equipment-clan", name: "Communications Equipment", aliases: ["CommsGear", "Comm. Equipment"], tons: "chosen-tons", slots: "ceil-amount", availability: [{ from: 1950 }], amount: { unit: "tons", min: 1, max: 15, step: 1 }, units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship"], by: { vehicle: { slots: 1 }, aero: { slots: 0 }, smallcraft: { slots: 0 }, dropship: { slots: 0 } } },
      { id: "cargo-standard-clan", name: "Cargo, Standard", aliases: ["Cargo", "Cargo Bay"], tons: "chosen-tons", slots: "ceil-amount", availability: [{ from: 1950 }], amount: { unit: "tons", min: 0.5, step: 0.5 }, units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "cargo-liquid-clan", name: "Cargo, Liquid", aliases: ["Liquid Storage", "Liquid Cargo"], tons: "chosen-tons", slots: "ceil-amount", availability: [{ from: 1950 }], amount: { unit: "tons", min: 0.5, step: 0.5 }, units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      { id: "cargo-insulated-clan", name: "Cargo, Insulated", aliases: ["Insulated Cargo"], tons: "chosen-tons", slots: "ceil-amount", availability: [{ from: 1950 }], amount: { unit: "tons", min: 0.5, step: 0.5 }, units: ["mech", "industrialmech", "vehicle"], by: { vehicle: { slots: 1 } } },
      // Dumper (p. 243): 5 percent of the cargo it empties, so a formula that reads the cargo mount it is linked to; paramedic equipment (p. 233): a quarter ton; container bay (p. 239): one 10-ton container to a slot, IndustrialMechs only.
      { id: "dumper-clan", name: "Dumper", tons: "dumper-tons", slots: 1, availability: [{ from: 1950 }], units: ["industrialmech", "vehicle"] },
      { id: "paramedic-equipment-clan", name: "Paramedic Equipment", tons: 0.25, slots: 1, availability: [{ from: 1950 }], units: ["industrialmech", "vehicle"] },
      { id: "cargo-container-clan", name: "Cargo Container", aliases: ["Cargo, Container"], tons: 10, slots: 1, availability: [{ from: 1950 }], units: ["industrialmech", "vehicle", "aero", "smallcraft", "dropship"], by: { aero: { slots: 0 }, smallcraft: { slots: 0 }, dropship: { slots: 0 } } },
      { id: "ladder-clan", name: "Ladder", tons: "ladder-tons", slots: 1, availability: [{ from: 1950 }], locations: ["CT", "LT", "RT"], amount: { unit: "meters", min: 1, max: 100, step: 1 }, cite: { book: "TechManual", page: 245 }, units: ["mech", "industrialmech", "vehicle"] },
    ],
  },
  {
    // Interstellar Operations: Alternate Eras, Dark Age Equipment (Construction Data table, printed p. 215, read against the page
    // image; rules pp. 83, 87-88): the items the earlier pass left out for an asterisk. Radical heat sink: the table's 4 tons and 3
    // slots, in a torso (p. 83; the rules text adds no other weight). RISC laser pulse module: 1 ton and 1 slot in the laser's location
    // (p. 87). Heat sink override kit: no weight or space. Super-cooled myomer: 6 slots, one in each arm, leg and side torso (p. 88),
    // so on a quad each leg and side torso; it is a myomer (data/chassis.ts) as well as these mounts. Remote drone command console:
    // the table's 2 tons and one slot.
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: IO, page: 215 }, checked: "page" },
    items: [
      { id: "radical-heat-sink-is", name: "Radical Heat Sink System", aliases: ["Radical Heat Sink"], tons: 4, slots: 3, availability: [{ from: 3122 }], prototypeYear: 3115, rulesLevel: "advanced", locations: ["CT", "LT", "RT"], units: ["mech", "industrialmech", "aero"] },
      { id: "super-cooled-myomer-is", pod: false, podCite: { book: IO, page: 88 }, name: "Super-Cooled Myomer", aliases: ["RISC Super-Cooled Myomer"], tons: 0, slots: 1, availability: [{ from: 3132 }], rulesLevel: "experimental", perMech: 6, splitWeight: true, locations: ["LA", "RA", "LL", "RL", "LT", "RT"], locationsQuad: ["FLL", "FRL", "RLL", "RRL", "LT", "RT"] },
      { id: "risc-heat-sink-override-kit-is", name: "RISC Heat Sink Override Kit", aliases: ["Heat Sink Override Kit"], tons: 0, slots: 0, availability: [{ from: 3134 }], rulesLevel: "experimental" },
      { id: "risc-laser-pulse-module-is", name: "RISC Laser Pulse Module", aliases: ["RISC Laser Module", "Laser Pulse Module"], tons: 1, slots: 1, availability: [{ from: 3137 }], rulesLevel: "experimental", needs: "laser", units: ["mech", "industrialmech", "vehicle", "protomech", "aero", "smallcraft", "dropship", "ship", "building"], by: { vehicle: { slots: 0, note: "Support vehicle: +1* slots" }, protomech: { slots: 0 }, aero: { slots: 0 }, smallcraft: { slots: 0 }, dropship: { slots: 0 }, ship: { slots: 0 }, building: { slots: 0 } } },
      { id: "remote-drone-command-console-is", name: "Remote Drone Command Console", aliases: ["Remote Drone"], tons: 2, slots: 1, availability: [{ from: 3140 }], prototypeYear: 3125, rulesLevel: "advanced", units: ["mech", "industrialmech", "aero"] },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: "TechManual", page: 344 }, checked: "page" },
    items: [
      { id: "bulldozer-is", name: "Bulldozer", aliases: [], tons: 2, slots: 1, availability: [{ from: 1950 }], units: ["vehicle"] },
      { id: "field-kitchen-is", name: "Field Kitchen", aliases: [], tons: 3, slots: 1, availability: [{ from: 1950 }], units: ["vehicle"] },
      { id: "mash-core-unit-is", name: "MASH (Core Unit)", aliases: ["MASH"], tons: 3.5, slots: 1, availability: [{ from: 1950 }], units: ["vehicle", "smallcraft", "dropship"], by: { smallcraft: { slots: 1 }, dropship: { slots: 1 } } },
      { id: "mash-added-theater-is", name: "MASH (Added Theater)", aliases: [], tons: 1, slots: 1, availability: [{ from: 1950 }], units: ["vehicle", "smallcraft", "dropship"], by: { smallcraft: { slots: 0 }, dropship: { slots: 0 } } },
      { id: "quarters-steerage-is", name: "Quarters (Steerage)", aliases: ["Steerage"], tons: 5, slots: 1, availability: [{ from: 1950 }], units: ["vehicle", "smallcraft", "dropship"] },
      { id: "quarters-second-class-is", name: "Quarters (Crew/2nd Class)", aliases: ["Crew/2nd Class"], tons: 7, slots: 1, availability: [{ from: 1950 }], units: ["vehicle", "smallcraft", "dropship"] },
      { id: "quarters-first-class-is", name: "Quarters (Officer/1st Class)", aliases: ["Officer/1st Class"], tons: 10, slots: 1, availability: [{ from: 1950 }], units: ["vehicle", "smallcraft", "dropship"] },
      { id: "seating-combat-crew-is", name: "Seating (Combat Crew)", aliases: [], tons: 0.5, slots: 1, availability: [{ from: 1950 }], units: ["vehicle", "smallcraft", "dropship"] },
      { id: "seating-standard-is", name: "Seating (Standard)", aliases: [], tons: 0.075, slots: 1, availability: [{ from: 1950 }], units: ["vehicle", "smallcraft", "dropship"] },
      { id: "seating-pillion-is", name: "Seating (Pillion)", aliases: [], tons: 0.025, slots: 1, availability: [{ from: 1950 }], units: ["vehicle"] },
      { id: "lifeboat-aerospace-is", name: "Lifeboat (Aerospace)", aliases: [], tons: 7, slots: 1, availability: [{ from: 2200 }], units: ["smallcraft", "dropship"] },
      { id: "lifeboat-atmospheric-is", name: "Lifeboat (Atmospheric)", aliases: [], tons: 1, slots: 1, availability: [{ from: 1950 }], units: ["vehicle"] },
      { id: "lifeboat-maritime-is", name: "Lifeboat (Maritime)", aliases: [], tons: 1, slots: 1, availability: [{ from: 1950 }], units: ["vehicle"] },
      { id: "escape-pod-aerospace-is", name: "Escape Pod (Aerospace)", aliases: [], tons: 7, slots: 1, availability: [{ from: 2200 }], units: ["smallcraft", "dropship"] },
      { id: "escape-pod-maritime-is", name: "Escape Pod (Maritime)", aliases: [], tons: 7, slots: 1, availability: [{ from: 2200 }], units: ["vehicle"] },
    ],
  },
  {
    defaults: { kind: "other", techBase: "clan", cite: { book: "TechManual", page: 344 }, checked: "page", yearsInferred: true },
    items: [
      { id: "bulldozer-clan", name: "Bulldozer", aliases: [], tons: 2, slots: 1, availability: [{ from: 1950 }], units: ["vehicle"] },
      { id: "field-kitchen-clan", name: "Field Kitchen", aliases: [], tons: 3, slots: 1, availability: [{ from: 1950 }], units: ["vehicle"] },
      { id: "mash-core-unit-clan", name: "MASH (Core Unit)", aliases: ["MASH"], tons: 3.5, slots: 1, availability: [{ from: 1950 }], units: ["vehicle", "smallcraft", "dropship"], by: { smallcraft: { slots: 1 }, dropship: { slots: 1 } } },
      { id: "mash-added-theater-clan", name: "MASH (Added Theater)", aliases: [], tons: 1, slots: 1, availability: [{ from: 1950 }], units: ["vehicle", "smallcraft", "dropship"], by: { smallcraft: { slots: 0 }, dropship: { slots: 0 } } },
      { id: "quarters-steerage-clan", name: "Quarters (Steerage)", aliases: ["Steerage"], tons: 5, slots: 1, availability: [{ from: 1950 }], units: ["vehicle", "smallcraft", "dropship"] },
      { id: "quarters-second-class-clan", name: "Quarters (Crew/2nd Class)", aliases: ["Crew/2nd Class"], tons: 7, slots: 1, availability: [{ from: 1950 }], units: ["vehicle", "smallcraft", "dropship"] },
      { id: "quarters-first-class-clan", name: "Quarters (Officer/1st Class)", aliases: ["Officer/1st Class"], tons: 10, slots: 1, availability: [{ from: 1950 }], units: ["vehicle", "smallcraft", "dropship"] },
      { id: "seating-combat-crew-clan", name: "Seating (Combat Crew)", aliases: [], tons: 0.5, slots: 1, availability: [{ from: 1950 }], units: ["vehicle", "smallcraft", "dropship"] },
      { id: "seating-standard-clan", name: "Seating (Standard)", aliases: [], tons: 0.075, slots: 1, availability: [{ from: 1950 }], units: ["vehicle", "smallcraft", "dropship"] },
      { id: "seating-pillion-clan", name: "Seating (Pillion)", aliases: [], tons: 0.025, slots: 1, availability: [{ from: 1950 }], units: ["vehicle"] },
      { id: "lifeboat-aerospace-clan", name: "Lifeboat (Aerospace)", aliases: [], tons: 7, slots: 1, availability: [{ from: 2200 }], units: ["smallcraft", "dropship"] },
      { id: "lifeboat-atmospheric-clan", name: "Lifeboat (Atmospheric)", aliases: [], tons: 1, slots: 1, availability: [{ from: 1950 }], units: ["vehicle"] },
      { id: "lifeboat-maritime-clan", name: "Lifeboat (Maritime)", aliases: [], tons: 1, slots: 1, availability: [{ from: 1950 }], units: ["vehicle"] },
      { id: "escape-pod-aerospace-clan", name: "Escape Pod (Aerospace)", aliases: [], tons: 7, slots: 1, availability: [{ from: 2200 }], units: ["smallcraft", "dropship"] },
      { id: "escape-pod-maritime-clan", name: "Escape Pod (Maritime)", aliases: [], tons: 7, slots: 1, availability: [{ from: 2200 }], units: ["vehicle"] },
    ],
  },
  {
    // Weight and slots by a rule (TechManual pp. 213 and 249, tables pp. 344-345; dates pp. 213 and 249): tracks weigh a tenth of the 'Mech, one slot in
    // each leg; environmental sealing is a tenth of the IndustrialMech, one slot in each body location. The cost tables print no price for either.
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: "TechManual", page: 344 }, checked: "page" },
    items: [
      { id: "tracks-is", name: "Tracks", aliases: ["Track"], tons: "tenth-tons", slots: 1, availability: [{ from: 2440 }], prototypeYear: 2430, locations: ["LL", "RL"], locationsQuad: ["FLL", "FRL", "RLL", "RRL"], perMech: 2, perMechQuad: 4, splitWeight: true, units: ["mech", "industrialmech"] },
      { id: "environmental-sealing-is", name: "Environmental Sealing", aliases: ["Environmental Sealing (IndustrialMech)"], tons: "ceil-tenth-tons", slots: 1, availability: [{ from: 1950 }], perMech: 8, splitWeight: true, units: ["industrialmech"] },
    ],
  },
  {
    // Weight and slots by a rule (TechManual pp. 213 and 249, tables pp. 344-345; dates pp. 213 and 249): tracks weigh a tenth of the 'Mech, one slot in
    // each leg; environmental sealing is a tenth of the IndustrialMech, one slot in each body location. The cost tables print no price for either.
    defaults: { kind: "other", techBase: "clan", cite: { book: "TechManual", page: 344 }, checked: "page", yearsInferred: true },
    items: [
      // A QuadVee's wheels (IO:AE printed p.128, cost table p.215): 15 percent of the unit, one slot in each of the four legs; the cost table's date is 3150 (the game rules say 3148).
      { id: "wheels-clan", name: "Wheels", tons: "wheels-tons", slots: 1, availability: [{ from: 3150 }], prototypeYear: 3148, cite: { book: "Interstellar Operations: Alternate Eras", page: 128 }, locations: ["FLL", "FRL", "RLL", "RRL"], perMech: 4, splitWeight: true, units: ["mech"] },
      { id: "tracks-clan", name: "Tracks", aliases: ["Track"], tons: "tenth-tons", slots: 1, availability: [{ from: 2440 }], locations: ["LL", "RL"], locationsQuad: ["FLL", "FRL", "RLL", "RRL"], perMech: 2, perMechQuad: 4, splitWeight: true, units: ["mech", "industrialmech"] },
      { id: "environmental-sealing-clan", name: "Environmental Sealing", aliases: ["Environmental Sealing (IndustrialMech)"], tons: "ceil-tenth-tons", slots: 1, availability: [{ from: 1950 }], perMech: 8, splitWeight: true, units: ["industrialmech"] },
    ],
  },
  {
    // HarJel II and III (Interstellar Operations: Alternate Eras, Dark Age Equipment table printed p. 215, tech base and date read on the
    // page image at higher resolution; rules pp. 82-83, Advanced): one in a location, the same type throughout the unit, BattleMechs only.
    // The table's weights (2 and 3 tons) carry an asterisk; each mount is read as that weight and the slots the table prints.
    defaults: { kind: "other", techBase: "clan", cite: { book: IO, page: 215 }, checked: "page", rulesLevel: "advanced", locations: ["CT", "LT", "RT", "LA", "RA", "LL", "RL"], locationsQuad: ["CT", "LT", "RT", "FLL", "FRL", "RLL", "RRL"] },
    items: [
      { id: "harjel-ii-clan", pod: false, podCite: { book: IO, page: 83 }, name: "HarJel II Self-Repair System", aliases: ["HarJel II"], tons: 2, slots: 1, availability: [{ from: 3136 }], prototypeYear: 3120 },
      { id: "harjel-iii-clan", pod: false, podCite: { book: IO, page: 83 }, name: "HarJel III Self-Repair System", aliases: ["HarJel III", "HarJel Repair Systems (HarJel III)"], tons: 3, slots: 2, availability: [{ from: 3139 }], prototypeYear: 3137 },
    ],
  },
  {
    // Inner Sphere battle armor weapons and equipment (TechManual, Inner Sphere Battle Armor Equipment Table printed pp. 346-347: weight in
    // kilograms written as tons, space slots, damage, range; dates and cost from the Additional Battle Armor tables printed pp. 296-297; all read
    // against the page images). Years are the Inner Sphere's; the Clan column belongs to the Clan rows. Missile launchers are one row per tube
    // count, priced per tube; the bracketed [slot] and [weight] figures of one-shot launchers are rows of their own below. Damage that the table marks ** (a
    // special weapon rule) is the number printed. Rows are named with "(Battle Armor)" where a 'Mech item has the same name. Not added: ammunition
    // per shot, modular mounts, mission equipment, parafoil, partial wing, power pack, remote sensor dispenser, searchlight, shotgun microphone, space
    // operations adaptation, squad support weapon mount and light TAG (variable or on pp. 298), and the detachable missile pack (a modifier).
    defaults: { techBase: "inner-sphere", checked: "page", units: ["battlearmor"] },
    items: [
      { id: "ba-david-light-gauss-rifle-is", name: "David Light Gauss Rifle (Battle Armor)", tons: 0.1, slots: 1, availability: [{ from: 3063 }], prototypeYear: 3058, kind: "weapon", damage: "1", range: [0, 3, 5, 8], cite: { book: "TechManual", page: 346 } },
      { id: "ba-king-david-light-gauss-rifle-is", name: "King David Light Gauss Rifle (Battle Armor)", tons: 0.275, slots: 2, availability: [{ from: 3063 }], prototypeYear: 3058, kind: "weapon", damage: "1", range: [0, 3, 6, 9], cite: { book: "TechManual", page: 346 } },
      { id: "ba-magshot-gauss-rifle-is", name: "Magshot Gauss Rifle (Battle Armor)", tons: 0.175, slots: 3, availability: [{ from: 3059 }], prototypeYear: 3057, kind: "weapon", damage: "2", range: [0, 3, 6, 9], cite: { book: "TechManual", page: 346 } },
      { id: "ba-grand-mauler-gauss-rifle-is", name: "Grand Mauler Gauss Rifle (Battle Armor)", tons: 0.125, slots: 2, availability: [{ from: 3059 }], prototypeYear: 3055, kind: "weapon", damage: "Special", range: [0, 2, 4, 5], cite: { book: "TechManual", page: 346 } },
      { id: "ba-tsunami-gauss-rifle-is", name: "Tsunami Gauss Rifle (Battle Armor)", tons: 0.125, slots: 2, availability: [{ from: 3056 }], prototypeYear: 3054, kind: "weapon", damage: "1", range: [0, 2, 4, 5], cite: { book: "TechManual", page: 346 } },
      { id: "ba-micro-grenade-launcher-is", name: "Micro Grenade Launcher (Battle Armor)", tons: 0.075, slots: 1, availability: [{ from: 2200 }], kind: "weapon", damage: "1", range: [0, 1, 2, 0], cite: { book: "TechManual", page: 346 } },
      { id: "ba-heavy-grenade-launcher-is", name: "Heavy Grenade Launcher (Battle Armor)", tons: 0.1, slots: 1, availability: [{ from: 3050 }], kind: "weapon", damage: "1", range: [0, 1, 2, 3], cite: { book: "TechManual", page: 346 } },
      { id: "ba-light-machine-gun-is", name: "Light Machine Gun (Battle Armor)", tons: 0.075, slots: 1, availability: [{ from: 3068 }], kind: "weapon", damage: "1", range: [0, 2, 4, 6], cite: { book: "TechManual", page: 346 } },
      { id: "ba-machine-gun-is", name: "Machine Gun (Battle Armor)", tons: 0.1, slots: 1, availability: [{ from: 1950 }], kind: "weapon", damage: "2", range: [0, 1, 2, 3], cite: { book: "TechManual", page: 346 } },
      { id: "ba-heavy-machine-gun-is", name: "Heavy Machine Gun (Battle Armor)", tons: 0.15, slots: 1, availability: [{ from: 3068 }], kind: "weapon", damage: "3", range: [0, 1, 2, 0], cite: { book: "TechManual", page: 346 } },
      { id: "ba-light-mortar-is", name: "Light Mortar (Battle Armor)", tons: 0.3, slots: 2, availability: [{ from: 3057 }], prototypeYear: 3054, kind: "weapon", damage: "3", range: [1, 1, 2, 3], cite: { book: "TechManual", page: 346 } },
      { id: "ba-heavy-mortar-is", name: "Heavy Mortar (Battle Armor)", tons: 0.4, slots: 2, availability: [{ from: 3057 }], prototypeYear: 3054, kind: "weapon", damage: "3", range: [2, 2, 4, 6], cite: { book: "TechManual", page: 346 } },
      { id: "ba-light-recoilless-rifle-is", name: "Light Recoilless Rifle (Battle Armor)", tons: 0.175, slots: 2, availability: [{ from: 1950 }], kind: "weapon", damage: "2", range: [0, 2, 4, 6], cite: { book: "TechManual", page: 346 } },
      { id: "ba-medium-recoilless-rifle-is", name: "Medium Recoilless Rifle (Battle Armor)", tons: 0.25, slots: 2, availability: [{ from: 1950 }], kind: "weapon", damage: "3", range: [0, 2, 4, 6], cite: { book: "TechManual", page: 346 } },
      { id: "ba-heavy-recoilless-rifle-is", name: "Heavy Recoilless Rifle (Battle Armor)", tons: 0.325, slots: 3, availability: [{ from: 1950 }], kind: "weapon", damage: "3", range: [0, 3, 5, 7], cite: { book: "TechManual", page: 346 } },
      { id: "ba-flamer-is", name: "Flamer (Battle Armor)", tons: 0.15, slots: 1, availability: [{ from: 3050 }], kind: "weapon", damage: "2", range: [0, 1, 2, 3], cite: { book: "TechManual", page: 346 } },
      { id: "ba-er-small-laser-is", name: "ER Small Laser (Battle Armor)", tons: 0.35, slots: 2, availability: [{ from: 3058 }], prototypeYear: 3055, kind: "weapon", damage: "3", range: [0, 2, 4, 5], cite: { book: "TechManual", page: 346 } },
      { id: "ba-er-medium-laser-is", name: "ER Medium Laser (Battle Armor)", tons: 0.8, slots: 3, availability: [{ from: 3058 }], prototypeYear: 3055, kind: "weapon", damage: "5", range: [0, 4, 8, 12], cite: { book: "TechManual", page: 346 } },
      { id: "ba-small-laser-is", name: "Small Laser (Battle Armor)", tons: 0.2, slots: 1, availability: [{ from: 2300 }], kind: "weapon", damage: "3", range: [0, 1, 2, 3], cite: { book: "TechManual", page: 346 } },
      { id: "ba-medium-laser-is", name: "Medium Laser (Battle Armor)", tons: 0.5, slots: 3, availability: [{ from: 2300 }], kind: "weapon", damage: "5", range: [0, 3, 6, 9], cite: { book: "TechManual", page: 346 } },
      { id: "ba-small-pulse-laser-is", name: "Small Pulse Laser (Battle Armor)", tons: 0.4, slots: 1, availability: [{ from: 2609, to: 2950 }, { from: 3037 }], kind: "weapon", damage: "3", range: [0, 1, 2, 3], cite: { book: "TechManual", page: 346 } },
      { id: "ba-medium-pulse-laser-is", name: "Medium Pulse Laser (Battle Armor)", tons: 0.8, slots: 3, availability: [{ from: 2609, to: 2950 }, { from: 3037 }], kind: "weapon", damage: "6", range: [0, 2, 4, 6], cite: { book: "TechManual", page: 347 } },
      { id: "ba-support-ppc-is", name: "Support PPC (Battle Armor)", tons: 0.25, slots: 2, availability: [{ from: 2436 }], kind: "weapon", damage: "2", range: [0, 2, 5, 7], cite: { book: "TechManual", page: 347 } },
      { id: "ba-man-portable-plasma-rifle-is", name: "Man-Portable Plasma Rifle (Battle Armor)", tons: 0.3, slots: 2, availability: [{ from: 3065 }], prototypeYear: 3063, kind: "weapon", damage: "2", range: [0, 2, 4, 6], cite: { book: "TechManual", page: 347 } },
      { id: "ba-firedrake-support-needler-is", name: "Firedrake Support Needler (Battle Armor)", tons: 0.05, slots: 1, availability: [{ from: 3061 }], prototypeYear: 3058, kind: "weapon", damage: "1", range: [0, 1, 2, 3], cite: { book: "TechManual", page: 347 } },
      { id: "ba-compact-narc-is", name: "Compact Narc (Battle Armor)", tons: 0.15, slots: 1, availability: [{ from: 3060 }], kind: "weapon", ammoKgPerShot: 10, damage: "0", range: [0, 2, 4, 5], cite: { book: "TechManual", page: 347 } },
      { id: "ba-pop-up-mine-is", name: "Pop-Up Mine (Battle Armor)", tons: 0.2, slots: 1, availability: [{ from: 3050 }], kind: "weapon", damage: "4", range: [0, 0, 0, 0], cite: { book: "TechManual", page: 347 } },
      { id: "ba-active-probe-is", name: "Active Probe (Battle Armor)", tons: 0.25, slots: 2, availability: [{ from: 3050 }], kind: "other", range: [0, 0, 0, 4], cite: { book: "TechManual", page: 347 } },
      { id: "ba-camo-system-is", name: "Camo System (Battle Armor)", tons: 0.2, slots: 2, availability: [{ from: 2800 }], prototypeYear: 2790, kind: "other", cite: { book: "TechManual", page: 347 } },
      // Cutting torch introduced in early spaceflight (2200): TechManual errata v8.0, errata p. 27 (entry p. 254); the printing said pre-spaceflight.
      { id: "ba-cutting-torch-is", name: "Cutting Torch (Battle Armor)", tons: 0.005, slots: 1, availability: [{ from: 2200 }], kind: "other", cite: { book: "TechManual", page: 347 } },
      { id: "ba-ecm-suite-is", name: "ECM Suite (Battle Armor)", tons: 0.1, slots: 1, availability: [{ from: 2720, to: 2788 }, { from: 3057 }], prototypeYear: 2718, kind: "other", range: [0, 0, 0, 0], cite: { book: "TechManual", page: 347 } },
      { id: "ba-extended-life-support-is", name: "Extended Life Support (Battle Armor)", tons: 0.025, slots: 1, availability: [{ from: 2715 }], prototypeYear: 2712, kind: "other", cite: { book: "TechManual", page: 347 } },
      { id: "ba-fuel-tank-is", name: "Fuel Tank (Battle Armor)", tons: 0.05, slots: 1, availability: [{ from: 2744, to: 2781 }, { from: 3051 }], prototypeYear: 2740, kind: "other", cite: { book: "TechManual", page: 347 } },
      { id: "ba-heat-sensor-is", name: "Heat Sensor (Battle Armor)", tons: 0.02, slots: 1, availability: [{ from: 3050 }], kind: "other", range: [0, 9, 18, 27], cite: { book: "TechManual", page: 347 } },
      { id: "ba-improved-sensors-is", name: "Improved Sensors (Battle Armor)", tons: 0.065, slots: 1, availability: [{ from: 3051 }], kind: "other", range: [0, 0, 0, 2], cite: { book: "TechManual", page: 347 } },
      { id: "ba-jump-booster-is", name: "Jump Booster (Battle Armor)", tons: 0.125, slots: 2, availability: [{ from: 3051 }], prototypeYear: 3050, kind: "other", cite: { book: "TechManual", page: 347 } },
      { id: "ba-laser-microphone-is", name: "Laser Microphone (Battle Armor)", tons: 0.005, slots: 1, availability: [{ from: 2200 }], kind: "other", range: [0, 0, 0, 34], cite: { book: "TechManual", page: 347 } },
      { id: "ba-magnetic-clamps-is", name: "Magnetic Clamps (Battle Armor)", tons: 0.03, slots: 2, availability: [{ from: 3062 }], prototypeYear: 3057, kind: "other", cite: { book: "TechManual", page: 347 } },
      { id: "ba-lrm-1-is", name: "LRM 1 (Battle Armor)", tons: 0.06, slots: 2, availability: [{ from: 3057 }], prototypeYear: 3055, kind: "weapon", ammoKgPerShot: 8.3, damage: "1/Msl", range: [6, 7, 14, 21], cite: { book: "TechManual", page: 347 } },
      { id: "ba-lrm-2-is", name: "LRM 2 (Battle Armor)", tons: 0.12, slots: 2, availability: [{ from: 3057 }], prototypeYear: 3055, kind: "weapon", ammoKgPerShot: 16.6, damage: "1/Msl", range: [6, 7, 14, 21], cite: { book: "TechManual", page: 347 } },
      { id: "ba-lrm-3-is", name: "LRM 3 (Battle Armor)", tons: 0.18, slots: 3, availability: [{ from: 3057 }], prototypeYear: 3055, kind: "weapon", ammoKgPerShot: 25, damage: "1/Msl", range: [6, 7, 14, 21], cite: { book: "TechManual", page: 347 } },
      { id: "ba-lrm-4-is", name: "LRM 4 (Battle Armor)", tons: 0.24, slots: 3, availability: [{ from: 3057 }], prototypeYear: 3055, kind: "weapon", ammoKgPerShot: 33.3, damage: "1/Msl", range: [6, 7, 14, 21], cite: { book: "TechManual", page: 347 } },
      { id: "ba-lrm-5-is", name: "LRM 5 (Battle Armor)", tons: 0.3, slots: 4, availability: [{ from: 3057 }], prototypeYear: 3055, kind: "weapon", ammoKgPerShot: 41.5, damage: "1/Msl", range: [6, 7, 14, 21], cite: { book: "TechManual", page: 347 } },
      { id: "ba-srm-1-is", name: "SRM 1 (Battle Armor)", tons: 0.06, slots: 1, availability: [{ from: 3050 }], kind: "weapon", ammoKgPerShot: 10, damage: "2/Msl", range: [0, 3, 6, 9], cite: { book: "TechManual", page: 347 } },
      { id: "ba-srm-2-is", name: "SRM 2 (Battle Armor)", tons: 0.12, slots: 2, availability: [{ from: 3050 }], kind: "weapon", ammoKgPerShot: 20, damage: "2/Msl", range: [0, 3, 6, 9], cite: { book: "TechManual", page: 347 } },
      { id: "ba-srm-3-is", name: "SRM 3 (Battle Armor)", tons: 0.18, slots: 2, availability: [{ from: 3050 }], kind: "weapon", ammoKgPerShot: 30, damage: "2/Msl", range: [0, 3, 6, 9], cite: { book: "TechManual", page: 347 } },
      { id: "ba-srm-4-is", name: "SRM 4 (Battle Armor)", tons: 0.24, slots: 2, availability: [{ from: 3050 }], kind: "weapon", ammoKgPerShot: 40, damage: "2/Msl", range: [0, 3, 6, 9], cite: { book: "TechManual", page: 347 } },
      { id: "ba-srm-5-is", name: "SRM 5 (Battle Armor)", tons: 0.3, slots: 3, availability: [{ from: 3050 }], kind: "weapon", ammoKgPerShot: 50, damage: "2/Msl", range: [0, 3, 6, 9], cite: { book: "TechManual", page: 347 } },
      { id: "ba-srm-6-is", name: "SRM 6 (Battle Armor)", tons: 0.36, slots: 3, availability: [{ from: 3050 }], kind: "weapon", ammoKgPerShot: 60, damage: "2/Msl", range: [0, 3, 6, 9], cite: { book: "TechManual", page: 347 } },
      { id: "ba-mrm-1-is", name: "MRM 1 (Battle Armor)", tons: 0.06, slots: 1, availability: [{ from: 3060 }], prototypeYear: 3058, kind: "weapon", ammoKgPerShot: 5, damage: "1/Msl", range: [0, 3, 8, 15], cite: { book: "TechManual", page: 347 } },
      { id: "ba-mrm-2-is", name: "MRM 2 (Battle Armor)", tons: 0.12, slots: 2, availability: [{ from: 3060 }], prototypeYear: 3058, kind: "weapon", ammoKgPerShot: 10, damage: "1/Msl", range: [0, 3, 8, 15], cite: { book: "TechManual", page: 347 } },
      { id: "ba-mrm-3-is", name: "MRM 3 (Battle Armor)", tons: 0.18, slots: 2, availability: [{ from: 3060 }], prototypeYear: 3058, kind: "weapon", ammoKgPerShot: 15, damage: "1/Msl", range: [0, 3, 8, 15], cite: { book: "TechManual", page: 347 } },
      { id: "ba-mrm-4-is", name: "MRM 4 (Battle Armor)", tons: 0.24, slots: 3, availability: [{ from: 3060 }], prototypeYear: 3058, kind: "weapon", ammoKgPerShot: 20, damage: "1/Msl", range: [0, 3, 8, 15], cite: { book: "TechManual", page: 347 } },
      { id: "ba-mrm-5-is", name: "MRM 5 (Battle Armor)", tons: 0.3, slots: 3, availability: [{ from: 3060 }], prototypeYear: 3058, kind: "weapon", ammoKgPerShot: 25, damage: "1/Msl", range: [0, 3, 8, 15], cite: { book: "TechManual", page: 347 } },
      { id: "ba-rocket-launcher-1-is", name: "Rocket Launcher 1 (Battle Armor)", tons: 0.025, slots: 2, availability: [{ from: 3050 }], kind: "weapon", damage: "1/Msl", range: [0, 3, 7, 12], cite: { book: "TechManual", page: 347 } },
      { id: "ba-rocket-launcher-2-is", name: "Rocket Launcher 2 (Battle Armor)", tons: 0.05, slots: 2, availability: [{ from: 3050 }], kind: "weapon", damage: "1/Msl", range: [0, 3, 7, 12], cite: { book: "TechManual", page: 347 } },
      { id: "ba-rocket-launcher-3-is", name: "Rocket Launcher 3 (Battle Armor)", tons: 0.075, slots: 3, availability: [{ from: 3050 }], kind: "weapon", damage: "1/Msl", range: [0, 3, 7, 12], cite: { book: "TechManual", page: 347 } },
      { id: "ba-rocket-launcher-4-is", name: "Rocket Launcher 4 (Battle Armor)", tons: 0.1, slots: 3, availability: [{ from: 3050 }], kind: "weapon", damage: "1/Msl", range: [0, 3, 7, 12], cite: { book: "TechManual", page: 347 } },
      { id: "ba-rocket-launcher-5-is", name: "Rocket Launcher 5 (Battle Armor)", tons: 0.125, slots: 4, availability: [{ from: 3050 }], kind: "weapon", damage: "1/Msl", range: [0, 3, 7, 12], cite: { book: "TechManual", page: 347 } },
    ],
  },
  {
    // Clan battle armor weapons and equipment (TechManual, Clan Battle Armor Equipment Table printed p. 348, read against the page image; dates
    // pp. 296-298). Where the Clan introduction column prints a dash the item pre-existed and the row takes the Inner Sphere year, marked
    // inferred (the convention of weapons.ts). Costs are the Inner Sphere rows' (one price for both tech bases) or listed with them. The
    // Bearhunter's range band prints "0/1/2" after the dash and is kept as 0, 0, 1, 2. Not added: HarJel (0 kg, 0 slots, no price in the
    // tables), modular mounts, mission equipment and the items on p. 298 (as for the Inner Sphere rows), and the detachable missile pack.
    defaults: { techBase: "clan", cite: { book: "TechManual", page: 348 }, checked: "page", units: ["battlearmor"] },
    items: [
      { id: "ba-ap-gauss-rifle-clan", name: "AP Gauss Rifle (Battle Armor)", tons: 0.2, slots: 2, availability: [{ from: 3069 }], prototypeYear: 3066, kind: "weapon", damage: "3", range: [0, 3, 6, 9] },
      { id: "ba-heavy-grenade-launcher-clan", name: "Heavy Grenade Launcher (Battle Armor)", tons: 0.1, slots: 1, availability: [{ from: 2900 }], prototypeYear: 2880, kind: "weapon", damage: "1", range: [0, 1, 2, 3] },
      { id: "ba-light-machine-gun-clan", name: "Light Machine Gun (Battle Armor)", tons: 0.075, slots: 1, availability: [{ from: 3060 }], prototypeYear: 3055, kind: "weapon", damage: "1", range: [0, 2, 4, 6] },
      { id: "ba-machine-gun-clan", name: "Machine Gun (Battle Armor)", tons: 0.1, slots: 1, availability: [{ from: 2868 }], kind: "weapon", damage: "2", range: [0, 1, 2, 3], yearsInferred: false },
      { id: "ba-heavy-machine-gun-clan", name: "Heavy Machine Gun (Battle Armor)", tons: 0.15, slots: 1, availability: [{ from: 3059 }], prototypeYear: 3055, kind: "weapon", damage: "3", range: [0, 1, 2, 0] },
      { id: "ba-bearhunter-superheavy-ac-clan", name: "Bearhunter Superheavy AC (Battle Armor)", tons: 0.15, slots: 2, availability: [{ from: 3062 }], prototypeYear: 3060, kind: "weapon", damage: "3", range: [0, 0, 1, 2] },
      { id: "ba-light-recoilless-rifle-clan", name: "Light Recoilless Rifle (Battle Armor)", tons: 0.175, slots: 2, availability: [{ from: 3062 }], kind: "weapon", damage: "2", range: [0, 2, 4, 6], yearsInferred: false },
      { id: "ba-medium-recoilless-rifle-clan", name: "Medium Recoilless Rifle (Battle Armor)", tons: 0.25, slots: 2, availability: [{ from: 3062 }], kind: "weapon", damage: "3", range: [0, 2, 4, 6], yearsInferred: false },
      { id: "ba-heavy-recoilless-rifle-clan", name: "Heavy Recoilless Rifle (Battle Armor)", tons: 0.325, slots: 3, availability: [{ from: 3062 }], kind: "weapon", damage: "3", range: [0, 3, 5, 7], yearsInferred: false },
      { id: "ba-flamer-clan", name: "Flamer (Battle Armor)", tons: 0.15, slots: 1, availability: [{ from: 2868 }], prototypeYear: 2865, kind: "weapon", damage: "2", range: [0, 1, 2, 3] },
      { id: "ba-er-micro-laser-clan", name: "ER Micro Laser (Battle Armor)", tons: 0.15, slots: 1, availability: [{ from: 3059 }], prototypeYear: 3055, kind: "weapon", damage: "2", range: [0, 1, 2, 4] },
      { id: "ba-er-small-laser-clan", name: "ER Small Laser (Battle Armor)", tons: 0.35, slots: 2, availability: [{ from: 2825 }], kind: "weapon", damage: "5", range: [0, 2, 4, 6] },
      { id: "ba-er-medium-laser-clan", name: "ER Medium Laser (Battle Armor)", tons: 0.8, slots: 3, availability: [{ from: 2824 }], kind: "weapon", damage: "7", range: [0, 5, 10, 15] },
      { id: "ba-small-laser-clan", name: "Small Laser (Battle Armor)", tons: 0.2, slots: 1, availability: [{ from: 2868 }], prototypeYear: 2865, kind: "weapon", damage: "3", range: [0, 1, 2, 3], yearsInferred: false },
      { id: "ba-micro-pulse-laser-clan", name: "Micro Pulse Laser (Battle Armor)", tons: 0.16, slots: 1, availability: [{ from: 3060 }], prototypeYear: 3055, kind: "weapon", damage: "3", range: [0, 1, 2, 3] },
      { id: "ba-small-pulse-laser-clan", name: "Small Pulse Laser (Battle Armor)", tons: 0.4, slots: 1, availability: [{ from: 2872, to: 2950 }, { from: 3037 }], prototypeYear: 2870, kind: "weapon", damage: "3", range: [0, 2, 4, 6], yearsInferred: false },
      { id: "ba-medium-pulse-laser-clan", name: "Medium Pulse Laser (Battle Armor)", tons: 0.8, slots: 3, availability: [{ from: 2872, to: 2950 }, { from: 3037 }], prototypeYear: 2870, kind: "weapon", damage: "7", range: [0, 4, 8, 12], yearsInferred: false },
      { id: "ba-heavy-small-laser-clan", name: "Heavy Small Laser (Battle Armor)", tons: 0.5, slots: 3, availability: [{ from: 3059 }], prototypeYear: 3057, kind: "weapon", damage: "6", range: [0, 1, 2, 3] },
      { id: "ba-heavy-medium-laser-clan", name: "Heavy Medium Laser (Battle Armor)", tons: 1.0, slots: 4, availability: [{ from: 3059 }], prototypeYear: 3057, kind: "weapon", damage: "10", range: [0, 3, 6, 9] },
      { id: "ba-support-ppc-clan", name: "Support PPC (Battle Armor)", tons: 0.24, slots: 2, availability: [{ from: 2950 }], kind: "weapon", damage: "2", range: [0, 2, 5, 7], yearsInferred: false },
      { id: "ba-compact-narc-clan", name: "Compact Narc (Battle Armor)", tons: 0.15, slots: 1, availability: [{ from: 2875 }], prototypeYear: 2870, kind: "weapon", ammoKgPerShot: 10, damage: "0", range: [0, 2, 4, 5] },
      { id: "ba-bomb-rack-clan", name: "Bomb Rack (Battle Armor)", tons: 0.1, slots: 2, availability: [{ from: 3060 }], prototypeYear: 3055, kind: "weapon", damage: "2", range: [0, 0, 0, 0] },
      { id: "ba-active-probe-clan", name: "Active Probe (Battle Armor)", tons: 0.15, slots: 2, availability: [{ from: 2900 }], prototypeYear: 2898, kind: "other", range: [0, 0, 0, 5] },
      { id: "ba-cutting-torch-clan", name: "Cutting Torch (Battle Armor)", tons: 0.005, slots: 1, availability: [{ from: 2200 }], kind: "other", yearsInferred: true },
      { id: "ba-ecm-suite-clan", name: "ECM Suite (Battle Armor)", tons: 0.075, slots: 1, availability: [{ from: 2720, to: 2788 }, { from: 3057 }], kind: "other", range: [0, 0, 0, 0], yearsInferred: true },
      { id: "ba-extended-life-support-clan", name: "Extended Life Support (Battle Armor)", tons: 0.025, slots: 1, availability: [{ from: 2715 }], kind: "other", yearsInferred: true },
      { id: "ba-fuel-tank-clan", name: "Fuel Tank (Battle Armor)", tons: 0.05, slots: 1, availability: [{ from: 2744, to: 2781 }, { from: 3051 }], kind: "other", yearsInferred: true },
      { id: "ba-heat-sensor-clan", name: "Heat Sensor (Battle Armor)", tons: 0.02, slots: 1, availability: [{ from: 2880 }], prototypeYear: 2879, kind: "other", range: [0, 11, 23, 34] },
      { id: "ba-improved-sensors-clan", name: "Improved Sensors (Battle Armor)", tons: 0.045, slots: 1, availability: [{ from: 2890 }], prototypeYear: 2887, kind: "other", range: [0, 0, 0, 2], cite: { book: "Total Warfare", page: 228 } }, // 2 hexes for both bases: Total Warfare errata v11.01 p. 228
      { id: "ba-jump-booster-clan", name: "Jump Booster (Battle Armor)", tons: 0.125, slots: 2, availability: [{ from: 3062 }], kind: "other" },
      { id: "ba-laser-microphone-clan", name: "Laser Microphone (Battle Armor)", tons: 0.005, slots: 1, availability: [{ from: 2200 }], kind: "other", range: [0, 0, 0, 34], yearsInferred: true },
      { id: "ba-lrm-1-clan", name: "LRM 1 (Battle Armor)", tons: 0.035, slots: 2, availability: [{ from: 3060 }], prototypeYear: 3058, kind: "weapon", ammoKgPerShot: 8.3, damage: "1/Msl", range: [0, 7, 14, 21] },
      { id: "ba-lrm-2-clan", name: "LRM 2 (Battle Armor)", tons: 0.07, slots: 2, availability: [{ from: 3060 }], prototypeYear: 3058, kind: "weapon", ammoKgPerShot: 16.6, damage: "1/Msl", range: [0, 7, 14, 21] },
      { id: "ba-lrm-3-clan", name: "LRM 3 (Battle Armor)", tons: 0.105, slots: 3, availability: [{ from: 3060 }], prototypeYear: 3058, kind: "weapon", ammoKgPerShot: 25, damage: "1/Msl", range: [0, 7, 14, 21] },
      { id: "ba-lrm-4-clan", name: "LRM 4 (Battle Armor)", tons: 0.14, slots: 3, availability: [{ from: 3060 }], prototypeYear: 3058, kind: "weapon", ammoKgPerShot: 33.3, damage: "1/Msl", range: [0, 7, 14, 21] },
      { id: "ba-lrm-5-clan", name: "LRM 5 (Battle Armor)", tons: 0.175, slots: 3, availability: [{ from: 3060 }], prototypeYear: 3058, kind: "weapon", ammoKgPerShot: 41.5, damage: "1/Msl", range: [0, 7, 14, 21] },
      { id: "ba-srm-1-clan", name: "SRM 1 (Battle Armor)", tons: 0.035, slots: 1, availability: [{ from: 2868 }], prototypeYear: 2865, kind: "weapon", ammoKgPerShot: 10, damage: "2/Msl", range: [0, 3, 6, 9] },
      { id: "ba-srm-2-clan", name: "SRM 2 (Battle Armor)", tons: 0.07, slots: 2, availability: [{ from: 2868 }], prototypeYear: 2865, kind: "weapon", ammoKgPerShot: 20, damage: "2/Msl", range: [0, 3, 6, 9] },
      { id: "ba-srm-3-clan", name: "SRM 3 (Battle Armor)", tons: 0.105, slots: 2, availability: [{ from: 2868 }], prototypeYear: 2865, kind: "weapon", ammoKgPerShot: 30, damage: "2/Msl", range: [0, 3, 6, 9] },
      { id: "ba-srm-4-clan", name: "SRM 4 (Battle Armor)", tons: 0.14, slots: 2, availability: [{ from: 2868 }], prototypeYear: 2865, kind: "weapon", ammoKgPerShot: 40, damage: "2/Msl", range: [0, 3, 6, 9] },
      { id: "ba-srm-5-clan", name: "SRM 5 (Battle Armor)", tons: 0.175, slots: 3, availability: [{ from: 2868 }], prototypeYear: 2865, kind: "weapon", ammoKgPerShot: 50, damage: "2/Msl", range: [0, 3, 6, 9] },
      { id: "ba-srm-6-clan", name: "SRM 6 (Battle Armor)", tons: 0.21, slots: 3, availability: [{ from: 2868 }], prototypeYear: 2865, kind: "weapon", ammoKgPerShot: 60, damage: "2/Msl", range: [0, 3, 6, 9] },
      { id: "ba-advanced-srm-1-clan", name: "Advanced SRM 1 (Battle Armor)", tons: 0.06, slots: 2, availability: [{ from: 3056 }], prototypeYear: 3052, kind: "weapon", ammoKgPerShot: 10, damage: "2/Msl", range: [0, 4, 8, 12] },
      { id: "ba-advanced-srm-2-clan", name: "Advanced SRM 2 (Battle Armor)", tons: 0.09, slots: 2, availability: [{ from: 3056 }], prototypeYear: 3052, kind: "weapon", ammoKgPerShot: 20, damage: "2/Msl", range: [0, 4, 8, 12] },
      { id: "ba-advanced-srm-3-clan", name: "Advanced SRM 3 (Battle Armor)", tons: 0.12, slots: 3, availability: [{ from: 3056 }], prototypeYear: 3052, kind: "weapon", ammoKgPerShot: 30, damage: "2/Msl", range: [0, 4, 8, 12] },
      { id: "ba-advanced-srm-4-clan", name: "Advanced SRM 4 (Battle Armor)", tons: 0.15, slots: 3, availability: [{ from: 3056 }], prototypeYear: 3052, kind: "weapon", ammoKgPerShot: 40, damage: "2/Msl", range: [0, 4, 8, 12] },
      { id: "ba-advanced-srm-5-clan", name: "Advanced SRM 5 (Battle Armor)", tons: 0.18, slots: 4, availability: [{ from: 3056 }], prototypeYear: 3052, kind: "weapon", ammoKgPerShot: 50, damage: "2/Msl", range: [0, 4, 8, 12] },
      { id: "ba-advanced-srm-6-clan", name: "Advanced SRM 6 (Battle Armor)", tons: 0.21, slots: 4, availability: [{ from: 3056 }], prototypeYear: 3052, kind: "weapon", ammoKgPerShot: 60, damage: "2/Msl", range: [0, 4, 8, 12] },
    ],
  },
  {
    // Battle armor items with a fixed weight that the two battle armor tables list (TechManual printed pp. 346-348; prices and dates printed p. 298, read
    // against the page image): parafoil, power pack, remote sensor dispenser, searchlight, shotgun microphone, space operations adaptation, light TAG, and
    // the Inner Sphere partial wing (printed pp. 265-266: 200 kg, one Body slot, one more Jumping MP in atmosphere, jump jets needed, never with a jump
    // booster). Years: the table's Introduced column; "PS" is 1950 (inferred for the Clan row where it prints a dash); the remote sensor dispenser's 3050
    // is the errata v8.0 correction to p. 268 (the table still prints PS); the space operations adaptation is 3011 (Taurian Concordat) / 2895 (Clan Snow
    // Raven); the light TAG is 3053 (Draconis Combine) / 3054 (Clan Wolf). One suit mounts at most one parafoil (Body only) and one remote sensor
    // dispenser (fixed payload of 6 sensors, errata v8.0 to p. 268); the others may be repeated. The squad support weapon mount, modular and turret
    // mounts, mission equipment and detachable missile pack have a variable weight and are not rows.
    // The light TAG's table also prints an ammunition figure (0.08 kg for 60 shots); the battle armor construction code counts ammunition only for missile launchers (`ammoKgPerShot`), so it is not kept.
    defaults: { kind: "other", checked: "page", units: ["battlearmor"], cite: { book: "TechManual", page: 347 } },
    items: [
      { id: "ba-parafoil-is", techBase: "inner-sphere", name: "Parafoil (Battle Armor)", tons: 0.035, slots: 1, availability: [{ from: 1950 }] },
      { id: "ba-power-pack-is", techBase: "inner-sphere", name: "Power Pack (Battle Armor)", tons: 0.025, slots: 1, availability: [{ from: 1950 }] },
      { id: "ba-remote-sensor-dispenser-is", techBase: "inner-sphere", name: "Remote Sensor Dispenser (Battle Armor)", tons: 0.04, slots: 1, availability: [{ from: 3050 }] },
      { id: "ba-searchlight-is", techBase: "inner-sphere", name: "Searchlight (Battle Armor)", tons: 0.005, slots: 1, range: [0, 0, 0, 9], availability: [{ from: 1950 }] },
      { id: "ba-shotgun-microphone-is", techBase: "inner-sphere", name: "Shotgun Microphone (Battle Armor)", tons: 0.005, slots: 1, range: [0, 0, 0, 3], availability: [{ from: 1950 }] },
      { id: "ba-space-operations-adaptation-is", techBase: "inner-sphere", name: "Space Operations Adaptation (Battle Armor)", tons: 0.1, slots: 1, availability: [{ from: 3011 }] },
      { id: "ba-light-tag-is", techBase: "inner-sphere", name: "Light TAG (Battle Armor)", tons: 0.035, slots: 1, type: "E", range: [0, 3, 6, 9], availability: [{ from: 3053 }] },
      { id: "ba-partial-wing-is", techBase: "inner-sphere", name: "Partial Wing (Battle Armor)", tons: 0.2, slots: 1, availability: [{ from: 3053 }], cite: { book: "TechManual", page: 266 } },
      { id: "ba-parafoil-clan", techBase: "clan", name: "Parafoil (Battle Armor)", tons: 0.035, slots: 1, availability: [{ from: 1950 }], yearsInferred: true, cite: { book: "TechManual", page: 348 } },
      { id: "ba-power-pack-clan", techBase: "clan", name: "Power Pack (Battle Armor)", tons: 0.025, slots: 1, availability: [{ from: 1950 }], yearsInferred: true, cite: { book: "TechManual", page: 348 } },
      { id: "ba-remote-sensor-dispenser-clan", techBase: "clan", name: "Remote Sensor Dispenser (Battle Armor)", tons: 0.04, slots: 1, availability: [{ from: 3050 }], yearsInferred: true, cite: { book: "TechManual", page: 348 } },
      { id: "ba-searchlight-clan", techBase: "clan", name: "Searchlight (Battle Armor)", tons: 0.005, slots: 1, range: [0, 0, 0, 9], availability: [{ from: 1950 }], yearsInferred: true, cite: { book: "TechManual", page: 348 } },
      { id: "ba-shotgun-microphone-clan", techBase: "clan", name: "Shotgun Microphone (Battle Armor)", tons: 0.005, slots: 1, range: [0, 0, 0, 3], availability: [{ from: 1950 }], yearsInferred: true, cite: { book: "TechManual", page: 348 } },
      { id: "ba-space-operations-adaptation-clan", techBase: "clan", name: "Space Operations Adaptation (Battle Armor)", tons: 0.1, slots: 1, availability: [{ from: 2895 }], cite: { book: "TechManual", page: 348 } },
      { id: "ba-light-tag-clan", techBase: "clan", name: "Light TAG (Battle Armor)", tons: 0.035, slots: 1, type: "E", range: [0, 3, 6, 9], availability: [{ from: 3054 }], cite: { book: "TechManual", page: 348 } },
    ],
  },
  {
    // Battle armor versions of Tactical Operations: AUE items (Battle Armor Construction Data, printed p. 225, read against the page image; the combat figures
    // of the weapons are the 'Mech weapon's, p. 218, which the battle armor rules take over unchanged: heavy flamer p. 124, ER pulse lasers p. 132, variable
    // speed pulse lasers p. 133, Taser p. 158, Angel ECM p. 91, BC3 and BC3i p. 109). A date printed with a P is the prototype year of an item never produced, so
    // it is the item's first year (the catalog's rule for prototype-only items). The single date of the heavy flamer and the Taser is printed once for both tech
    // bases; the Clan heavy flamer carries it marked inferred. Later rows of this group (TO:AUE printed pp. 98-99, 137, 161 rules, p. 224 play data, p. 225 construction data, read
    // against the page images): the mine dispenser (50 kg, two slots; its mine type is chosen, see rules/munitions.ts); the BA LB-X autocannon (Clan; four 1-point cluster hits,
    // to-hit -1); the BA tube artillery (Advanced, p. 224 and the entry p. 97; body only; prototype ~3070 and production 3075 from IO:AE printed p. 53, TO:AUE prints 3075P, so the prototype
    // years read Experimental; its ammunition is treated as missile ammunition, one slot for each four two-round clips (p. 96), so a "shot" here is one clip of 15 kg); the myomer booster (Clan, Experimental; its price is 75,000 for each Ground MP it gives, which depends on the weight class) and
    // the mechanical jump booster (Inner Sphere, Experimental; its weight is twice a jump jet of the suit and its price a jump jet's, both from the weight class); and the four
    // drop chutes (standard, camouflage, stealth, and the reusable one, which adds 50 kg and a slot and costs twice the chute it is fitted to). The ammunition prices beside the
    // items are not kept (TechManual p. 282). Not rows: the detachable weapon pack and the disposable weapon, which change another weapon (a later piece).
    defaults: { kind: "weapon", checked: "page", units: ["battlearmor"], cite: { book: TO, page: 225 } },
    items: [
      { id: "ba-heavy-flamer-is", techBase: "inner-sphere", name: "Heavy Flamer (Battle Armor)", tons: 0.35, slots: 2, type: "DE, H, AI", damage: "4", range: [0, 2, 3, 4], availability: [{ from: 3073 }], rulesLevel: "advanced" },
      { id: "ba-heavy-flamer-clan", techBase: "clan", name: "Heavy Flamer (Battle Armor)", tons: 0.35, slots: 2, type: "DE, H, AI", damage: "4", range: [0, 2, 3, 4], availability: [{ from: 3073 }], yearsInferred: true, rulesLevel: "advanced" },
      { id: "ba-er-pulse-laser-small-clan", techBase: "clan", name: "ER Pulse Laser, Small (Battle Armor)", tons: 0.55, slots: 2, type: "P, AI", damage: "5", range: [0, 2, 4, 6], availability: [{ from: 3059 }], rulesLevel: "experimental" },
      { id: "ba-er-pulse-laser-medium-clan", techBase: "clan", name: "ER Pulse Laser, Medium (Battle Armor)", tons: 0.8, slots: 4, type: "P", damage: "7", range: [0, 5, 9, 14], availability: [{ from: 3059 }], rulesLevel: "experimental" },
      { id: "ba-variable-speed-laser-small-is", techBase: "inner-sphere", name: "Variable Speed Laser, Small (Battle Armor)", tons: 0.5, slots: 2, type: "P, V, AI", damage: "5/4/3", range: [0, 2, 4, 6], availability: [{ from: 3071 }], rulesLevel: "advanced" },
      { id: "ba-variable-speed-laser-medium-is", techBase: "inner-sphere", name: "Variable Speed Laser, Medium (Battle Armor)", tons: 0.9, slots: 4, type: "P, V, AI", damage: "9/7/5", range: [0, 2, 5, 9], availability: [{ from: 3072 }], rulesLevel: "advanced" },
      { id: "ba-taser-is", techBase: "inner-sphere", name: "Taser (Battle Armor)", tons: 0.3, slots: 3, type: "DB, X", damage: "Special", availability: [{ from: 3067 }], rulesLevel: "advanced" },
      { id: "ba-angel-ecm-is", techBase: "inner-sphere", name: "Angel ECM Suite (Battle Armor)", kind: "other", tons: 0.25, slots: 3, availability: [{ from: 3063 }], rulesLevel: "experimental" },
      { id: "ba-angel-ecm-clan", techBase: "clan", name: "Angel ECM Suite (Battle Armor)", kind: "other", tons: 0.15, slots: 3, availability: [{ from: 3059 }], rulesLevel: "experimental" },
      { id: "ba-c3-is", techBase: "inner-sphere", name: "BC3 System (Battle Armor)", kind: "other", tons: 0.25, slots: 1, availability: [{ from: 3073 }], rulesLevel: "experimental" },
      { id: "ba-c3i-is", techBase: "inner-sphere", name: "BC3i System (Battle Armor)", kind: "other", tons: 0.35, slots: 1, availability: [{ from: 3063 }], rulesLevel: "experimental" },
      { id: "ba-mine-dispenser-is", techBase: "inner-sphere", name: "Mine Dispenser (Battle Armor)", kind: "other", tons: 0.05, slots: 2, availability: [{ from: 3050 }], rulesLevel: "advanced", levelCite: { book: TO, page: 137 }, playCite: { book: TO, page: 224 } },
      { id: "ba-mine-dispenser-clan", techBase: "clan", name: "Mine Dispenser (Battle Armor)", kind: "other", tons: 0.05, slots: 2, availability: [{ from: 3058 }], rulesLevel: "advanced", levelCite: { book: TO, page: 137 }, playCite: { book: TO, page: 224 } },
      { id: "ba-lb-x-ac-clan", techBase: "clan", name: "LB-X AC (Battle Armor)", tons: 0.4, slots: 2, type: "DB, C, F", damage: "4", range: [0, 2, 5, 8], availability: [{ from: 3075 }], rulesLevel: "advanced", playCite: { book: TO, page: 224 } },
      { id: "ba-tube-artillery-is", techBase: "inner-sphere", name: "Tube Artillery (Battle Armor)", tons: 0.5, slots: 4, type: "AE, S", damage: "3/1", ammoKgPerShot: 15, availability: [{ from: 3075 }], prototypeYear: 3070, rulesLevel: "advanced", playCite: { book: TO, page: 224 } },
      { id: "ba-myomer-booster-clan", techBase: "clan", name: "Myomer Booster (Battle Armor)", kind: "other", tons: 0.25, slots: 3, availability: [{ from: 3072 }], rulesLevel: "experimental", playCite: { book: TO, page: 224 }, levelCite: { book: TO, page: 99 } },
      { id: "ba-mechanical-jump-booster-is", techBase: "inner-sphere", name: "Mechanical Jump Booster (Battle Armor)", kind: "other", tons: 0, slots: 0, availability: [{ from: 3070 }], rulesLevel: "experimental", playCite: { book: TO, page: 224 }, levelCite: { book: TO, page: 99 } },
      { id: "ba-drop-chute-standard-is", techBase: "inner-sphere", name: "Drop Chute, Standard (Battle Armor)", kind: "other", tons: 0.2, slots: 0, availability: [{ from: 3051 }], rulesLevel: "advanced", playCite: { book: TO, page: 224 }, levelCite: { book: TO, page: 161 } },
      { id: "ba-drop-chute-standard-clan", techBase: "clan", name: "Drop Chute, Standard (Battle Armor)", kind: "other", tons: 0.2, slots: 0, availability: [{ from: 2875 }], rulesLevel: "advanced", playCite: { book: TO, page: 224 }, levelCite: { book: TO, page: 161 } },
      { id: "ba-drop-chute-camouflage-is", techBase: "inner-sphere", name: "Drop Chute, Camouflage (Battle Armor)", kind: "other", tons: 0.2, slots: 0, availability: [{ from: 3051 }], rulesLevel: "advanced", playCite: { book: TO, page: 224 }, levelCite: { book: TO, page: 161 } },
      { id: "ba-drop-chute-camouflage-clan", techBase: "clan", name: "Drop Chute, Camouflage (Battle Armor)", kind: "other", tons: 0.2, slots: 0, availability: [{ from: 2875 }], rulesLevel: "advanced", playCite: { book: TO, page: 224 }, levelCite: { book: TO, page: 161 } },
      { id: "ba-drop-chute-stealth-is", techBase: "inner-sphere", name: "Drop Chute, Stealth (Battle Armor)", kind: "other", tons: 0.225, slots: 0, availability: [{ from: 3054 }], rulesLevel: "advanced", playCite: { book: TO, page: 224 }, levelCite: { book: TO, page: 161 } },
      { id: "ba-drop-chute-stealth-clan", techBase: "clan", name: "Drop Chute, Stealth (Battle Armor)", kind: "other", tons: 0.225, slots: 0, availability: [{ from: 2880 }], rulesLevel: "advanced", playCite: { book: TO, page: 224 }, levelCite: { book: TO, page: 161 } },
      { id: "ba-drop-chute-reusable-is", techBase: "inner-sphere", name: "Drop Chute, Reusable (Battle Armor)", kind: "other", tons: 0.05, slots: 1, availability: [{ from: 3053 }], rulesLevel: "advanced", playCite: { book: TO, page: 224 }, levelCite: { book: TO, page: 161 } },
      { id: "ba-drop-chute-reusable-clan", techBase: "clan", name: "Drop Chute, Reusable (Battle Armor)", kind: "other", tons: 0.05, slots: 1, availability: [{ from: 2876 }], rulesLevel: "advanced", playCite: { book: TO, page: 224 }, levelCite: { book: TO, page: 161 } },
    ],
  },
  {
    // Battle armor one-shot launchers: the bracketed weight and slot figures of the two battle armor equipment tables (TechManual printed pp. 347-348),
    // read against the page images; the dates and combat figures are the launcher's, and the price half of it (p. 297, "One-Shot"). Only the sizes that
    // are in use are rows; the tables also print bracketed figures for the other LRM and SRM sizes and for the MRMs.
    // The Advanced SRM 2 and 4 weights are TechManual errata v8.0 (errata p. 39, Clan Battle Armor Equipment Table, p. 348): the bracketed (one-shot) figures are 60 and 100 kg.
    defaults: { kind: "weapon", checked: "page", units: ["battlearmor"] },
    items: [
      { id: "ba-srm-1-os-is", techBase: "inner-sphere", name: "SRM 1 (OS) (Battle Armor)", tons: 0.05, slots: 2, availability: [{ from: 3050 }], kind: "weapon", damage: "2/Msl", range: [0, 3, 6, 9], oneShot: { of: "ba-srm-1-is" }, cite: { book: "TechManual", page: 347 } },
      { id: "ba-srm-2-os-is", techBase: "inner-sphere", name: "SRM 2 (OS) (Battle Armor)", tons: 0.075, slots: 2, availability: [{ from: 3050 }], kind: "weapon", damage: "2/Msl", range: [0, 3, 6, 9], oneShot: { of: "ba-srm-2-is" }, cite: { book: "TechManual", page: 347 } },
      { id: "ba-srm-3-os-is", techBase: "inner-sphere", name: "SRM 3 (OS) (Battle Armor)", tons: 0.125, slots: 2, availability: [{ from: 3050 }], kind: "weapon", damage: "2/Msl", range: [0, 3, 6, 9], oneShot: { of: "ba-srm-3-is" }, cite: { book: "TechManual", page: 347 } },
      { id: "ba-srm-4-os-is", techBase: "inner-sphere", name: "SRM 4 (OS) (Battle Armor)", tons: 0.15, slots: 3, availability: [{ from: 3050 }], kind: "weapon", damage: "2/Msl", range: [0, 3, 6, 9], oneShot: { of: "ba-srm-4-is" }, cite: { book: "TechManual", page: 347 } },
      { id: "ba-srm-5-os-is", techBase: "inner-sphere", name: "SRM 5 (OS) (Battle Armor)", tons: 0.175, slots: 3, availability: [{ from: 3050 }], kind: "weapon", damage: "2/Msl", range: [0, 3, 6, 9], oneShot: { of: "ba-srm-5-is" }, cite: { book: "TechManual", page: 347 } },
      { id: "ba-srm-6-os-is", techBase: "inner-sphere", name: "SRM 6 (OS) (Battle Armor)", tons: 0.2, slots: 4, availability: [{ from: 3050 }], kind: "weapon", damage: "2/Msl", range: [0, 3, 6, 9], oneShot: { of: "ba-srm-6-is" }, cite: { book: "TechManual", page: 347 } },
      { id: "ba-lrm-2-os-is", techBase: "inner-sphere", name: "LRM 2 (OS) (Battle Armor)", tons: 0.08, slots: 3, availability: [{ from: 3057 }], prototypeYear: 3055, kind: "weapon", damage: "1/Msl", range: [6, 7, 14, 21], oneShot: { of: "ba-lrm-2-is" }, cite: { book: "TechManual", page: 347 } },
      { id: "ba-srm-1-os-clan", techBase: "clan", name: "SRM 1 (OS) (Battle Armor)", tons: 0.02, slots: 2, availability: [{ from: 2868 }], prototypeYear: 2865, kind: "weapon", damage: "2/Msl", range: [0, 3, 6, 9], oneShot: { of: "ba-srm-1-clan" }, cite: { book: "TechManual", page: 348 } },
      { id: "ba-srm-2-os-clan", techBase: "clan", name: "SRM 2 (OS) (Battle Armor)", tons: 0.04, slots: 2, availability: [{ from: 2868 }], prototypeYear: 2865, kind: "weapon", damage: "2/Msl", range: [0, 3, 6, 9], oneShot: { of: "ba-srm-2-clan" }, cite: { book: "TechManual", page: 348 } },
      { id: "ba-srm-3-os-clan", techBase: "clan", name: "SRM 3 (OS) (Battle Armor)", tons: 0.06, slots: 2, availability: [{ from: 2868 }], prototypeYear: 2865, kind: "weapon", damage: "2/Msl", range: [0, 3, 6, 9], oneShot: { of: "ba-srm-3-clan" }, cite: { book: "TechManual", page: 348 } },
      { id: "ba-srm-5-os-clan", techBase: "clan", name: "SRM 5 (OS) (Battle Armor)", tons: 0.1, slots: 3, availability: [{ from: 2868 }], prototypeYear: 2865, kind: "weapon", damage: "2/Msl", range: [0, 3, 6, 9], oneShot: { of: "ba-srm-5-clan" }, cite: { book: "TechManual", page: 348 } },
      { id: "ba-lrm-2-os-clan", techBase: "clan", name: "LRM 2 (OS) (Battle Armor)", tons: 0.05, slots: 2, availability: [{ from: 3060 }], prototypeYear: 3058, kind: "weapon", damage: "1/Msl", range: [0, 7, 14, 21], oneShot: { of: "ba-lrm-2-clan" }, cite: { book: "TechManual", page: 348 } },
      { id: "ba-lrm-5-os-clan", techBase: "clan", name: "LRM 5 (OS) (Battle Armor)", tons: 0.125, slots: 4, availability: [{ from: 3060 }], prototypeYear: 3058, kind: "weapon", damage: "1/Msl", range: [0, 7, 14, 21], oneShot: { of: "ba-lrm-5-clan" }, cite: { book: "TechManual", page: 348 } },
      { id: "ba-advanced-srm-2-os-clan", techBase: "clan", name: "Advanced SRM 2 (OS) (Battle Armor)", tons: 0.06, slots: 3, availability: [{ from: 3056 }], prototypeYear: 3052, kind: "weapon", damage: "2/Msl", range: [0, 4, 8, 12], oneShot: { of: "ba-advanced-srm-2-clan" }, cite: { book: "TechManual", page: 348 } },
      { id: "ba-advanced-srm-4-os-clan", techBase: "clan", name: "Advanced SRM 4 (OS) (Battle Armor)", tons: 0.1, slots: 4, availability: [{ from: 3056 }], prototypeYear: 3052, kind: "weapon", damage: "2/Msl", range: [0, 4, 8, 12], oneShot: { of: "ba-advanced-srm-4-clan" }, cite: { book: "TechManual", page: 348 } },
    ],
  },
  {
    // Anti-personnel weapon mount (TechManual printed p. 262: 5 kg, one slot; tables pp. 347-348; price and years p. 297) and mission equipment storage
    // (p. 262: one slot, any weight, one to a suit; price 0 and "PS" years p. 297, 1950 here, inferred for the Clans). Mission equipment weighs what the
    // mount's `size` says in kilograms, so `tons` is 0. The advanced point defense system's battle armor version (Interstellar Operations: Alternate Eras
    // printed pp. 85-86 rules: 350 kg, two slots, extra magazines of six shots at 15 kg; p. 215 price and tech base; p. 56 prototype 3132, production 3134).
    defaults: { kind: "other", checked: "page", units: ["battlearmor"], cite: { book: "TechManual", page: 262 } },
    items: [
      { id: "ba-ap-mount-is", techBase: "inner-sphere", name: "Anti-Personnel Weapon Mount (Battle Armor)", tons: 0.005, slots: 1, availability: [{ from: 3050 }] },
      { id: "ba-ap-mount-clan", techBase: "clan", name: "Anti-Personnel Weapon Mount (Battle Armor)", tons: 0.005, slots: 1, availability: [{ from: 2868 }] },
      { id: "ba-mission-equipment-is", techBase: "inner-sphere", name: "Mission Equipment (Battle Armor)", tons: 0, slots: 1, availability: [{ from: 1950 }] },
      { id: "ba-mission-equipment-clan", techBase: "clan", name: "Mission Equipment (Battle Armor)", tons: 0, slots: 1, availability: [{ from: 1950 }], yearsInferred: true },
      { id: "ba-apds-is", techBase: "inner-sphere", name: "Advanced Point Defense System (Battle Armor)", kind: "weapon", tons: 0.35, slots: 2, type: "PD", damage: "0", range: [0, 0, 0, 3], availability: [{ from: 3134 }], prototypeYear: 3132, rulesLevel: "advanced", cite: { book: IO, page: 215 }, playCite: { book: IO, page: 85 } },
    ],
  },
  // Conventional infantry weapons (TechManual, Conventional Infantry Weapons Table printed pp. 349-352, read against the page images;
  // costs and dates pp. 298-301). One row per weapon and tech base (the table's "IS / Clan" is two rows, as elsewhere), `units: ["infantry"]`,
  // so no BattleMech picker offers them. `tons` is the weapon's own weight (kg / 1000; the book says it does not enter platoon construction but is
  // there for support vehicle and battle armor design) and `slots` is 0. The book's infantry figures are per trooper and have no heat, damage text or
  // range bands, so they sit in `infantry`: the damage each trooper delivers, the Base Range (platoon range modifiers come from it, p. 149), the class
  // and mode, the damage type letter with its flag letters (A anti-air, B burst-fire, F flame, N non-penetrating), ammunition clip weight and shots
  // (the table's text: "15/5" is shots and bursts, "1-D" is single-use), crew (the table's Crew Value, kept as printed: the "1E" values add +1 to hit at range 0, see the Crew rule in the infantry weapons section), and the clip
  // price (the table's second cost: "cells" for its asterisk, "single-use" for its double asterisk). The Inferno damage of the weapons the book
  // prints a second line for is `inferno`. The price of the weapon itself is in data/cost.ts.
  // Years: "PS" is 1950 and "ES" 2200, as everywhere. A Clan row whose Clan introduction prints a dash takes the Inner Sphere year, marked
  // inferred. An extinction year the table prints in the second (Clan) slot for an Inner Sphere-only weapon (the vibro-katana, vibro-sword, Mauser
  // 960 laser rifle, Makeshift pistol, IS pulse laser pistol and rifle) is read as that weapon's extinction year.
  // Not added, because the cost and availability table prints no line for them: Club (Vibro-Mace), the five Thrown weapons, and the two Pequod
  // harpoon guns. The Blade (Shuriken) of the cost table is not the Thrown (Shuriken) of the stats table by the book's own names, so neither is a row.
  {
    defaults: { techBase: "inner-sphere", cite: { book: "TechManual", page: 349 }, checked: "page", kind: "weapon", slots: 0, units: ["infantry"] },
    items: [
      { id: "inf-bow-compound-is", name: "Bow (Compound)", tons: 0.001, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Melee", damageType: "B", baseRange: 0, damage: 0.01, ammoKg: 0.07, shots: "1", crew: "1", clip: 2 } },
      { id: "inf-bow-daikyu-is", name: "Bow (Daikyu)", tons: 0.001, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "B", baseRange: 0, damage: 0.01, ammoKg: 0.07, shots: "1", crew: "1", clip: 2 } },
      { id: "inf-bow-longbow-is", name: "Bow (Longbow)", tons: 0.0015, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "B", baseRange: 0, damage: 0.01, ammoKg: 0.07, shots: "1", crew: "1", clip: 2 } },
      { id: "inf-bow-shortbow-is", name: "Bow (Shortbow)", tons: 0.0008, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "B", baseRange: 0, damage: 0, ammoKg: 0.06, shots: "1", crew: "1", clip: 1 } },
      { id: "inf-bow-hankyu-is", name: "Bow (Hankyu)", tons: 0.0008, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "B", baseRange: 0, damage: 0, ammoKg: 0.06, shots: "1", crew: "1", clip: 1 } },
      { id: "inf-club-blackjack-sap-is", name: "Club (Blackjack/Sap)", tons: 0.001, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.05, shots: "NA", crew: "1" } },
      { id: "inf-club-club-improvised-is", name: "Club (Club/Improvised)", tons: 0.002, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.02, shots: "NA", crew: "1" } },
      { id: "inf-crossbow-basic-is", name: "Crossbow (Basic)", tons: 0.002, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "B", baseRange: 0, damage: 0.01, ammoKg: 0.05, shots: "1", crew: "1", clip: 1 } },
      { id: "inf-crossbow-heavy-is", name: "Crossbow (Heavy)", tons: 0.004, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "B", baseRange: 0, damage: 0.02, ammoKg: 0.06, shots: "1", crew: "1", clip: 1 } },
      { id: "inf-blade-axe-is", name: "Blade (Axe)", tons: 0.004, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.11, shots: "NA", crew: "1" } },
      { id: "inf-blade-bokken-is", name: "Blade (Bokken)", tons: 0.002, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.04, shots: "NA", crew: "1" } },
      { id: "inf-blade-dao-is", name: "Blade (Dao)", tons: 0.003, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.04, shots: "NA", crew: "1" } },
      { id: "inf-blade-carbon-reinforced-nails-is", name: "Blade (Carbon-Reinforced Nails)", tons: 0, availability: [{ from: 2990 }], infantry: { rating: "D", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.02, shots: "NA", crew: "1" } },
      { id: "inf-blade-hatchet-tomahawk-is", name: "Blade (Hatchet/Tomahawk)", tons: 0.001, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.04, shots: "NA", crew: "1" } },
      { id: "inf-blade-katana-scimitar-is", name: "Blade (Katana/Scimitar)", tons: 0.0025, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.07, shots: "NA", crew: "1" } },
      { id: "inf-blade-knife-dagger-bayonet-is", name: "Blade (Knife/Dagger/Bayonet)", tons: 0.00025, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.02, shots: "NA", crew: "1" } },
      { id: "inf-blade-no-dachi-is", name: "Blade (No-Dachi)", tons: 0.0045, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.05, shots: "NA", crew: "1" } },
      { id: "inf-blade-sword-is", name: "Blade (Sword)", tons: 0.003, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.07, shots: "NA", crew: "1" } },
      { id: "inf-blade-wakizashi-is", name: "Blade (Wakizashi)", tons: 0.0002, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.02, shots: "NA", crew: "1" } },
      { id: "inf-blade-vibro-axe-is", name: "Blade (Vibro-axe)", tons: 0.005, availability: [{ from: 2445 }], infantry: { rating: "E", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.42, ammoKg: 0.3, shots: "15", crew: "1", clip: "cells" } },
      { id: "inf-blade-vibro-blade-is", name: "Blade (Vibro-blade)", tons: 0.00035, availability: [{ from: 2400 }], infantry: { rating: "D", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.21, ammoKg: 0.3, shots: "30", crew: "1", clip: "cells" } },
      { id: "inf-blade-vibro-katana-is", name: "Blade (Vibro-katana)", tons: 0.003, availability: [{ from: 2450, to: 2850 }], infantry: { rating: "E", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.32, ammoKg: 0.3, shots: "30", crew: "1", clip: "cells" } },
      { id: "inf-blade-vibro-sword-is-is", name: "Blade (Vibro-sword, IS)", tons: 0.004, availability: [{ from: 2440, to: 2850 }], infantry: { rating: "E", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.32, ammoKg: 0.3, shots: "30", crew: "1", clip: "cells" } },
      { id: "inf-nunchaku-is", name: "Nunchaku", tons: 0.0015, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.02, shots: "NA", crew: "1" } },
      { id: "inf-staff-is", name: "Staff", tons: 0.0025, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.04, shots: "NA", crew: "1" } },
      { id: "inf-staff-pole-arm-is", name: "Staff (Pole Arm)", tons: 0.006, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.04, shots: "NA", crew: "1" } },
      { id: "inf-staff-stun-staff-single-end-is", name: "Staff (Stun Staff, Single-End)", tons: 0.003, availability: [{ from: 2150 }], infantry: { rating: "C", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.07, ammoKg: 0.3, shots: "30", crew: "1", clip: "cells" } },
      { id: "inf-staff-stun-staff-double-end-is", name: "Staff (Stun Staff, Double-End)", tons: 0.003, availability: [{ from: 2155 }], infantry: { rating: "C", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.07, ammoKg: 0.3, shots: "15", crew: "1", clip: "cells" } },
      { id: "inf-stunstick-is", name: "Stunstick", tons: 0.0002, availability: [{ from: 2200 }], infantry: { rating: "C", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.07, ammoKg: 0.25, shots: "20", crew: "1", clip: "cells" } },
      { id: "inf-stunstick-mini-is", name: "Stunstick (Mini)", tons: 0.00015, availability: [{ from: 2200 }], infantry: { rating: "C", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.05, ammoKg: 0.15, shots: "15", crew: "1", clip: "cells" } },
      { id: "inf-whip-is", name: "Whip", tons: 0.00035, availability: [{ from: 1950 }], infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.05, shots: "NA", crew: "1" } },
      { id: "inf-whip-monowire-is", name: "Whip (Monowire)", tons: 0.00025, availability: [{ from: 2200 }], infantry: { rating: "E", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.35, ammoKg: 0.15, shots: "15", crew: "1", clip: "cells" } },
      { id: "inf-whip-neural-lash-is", name: "Whip (Neural Lash)", tons: 0.0001, availability: [{ from: 2320 }], infantry: { rating: "D", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.09, ammoKg: 0.15, shots: "15", crew: "1", clip: "cells" } },
      { id: "inf-whip-neural-whip-is", name: "Whip (Neural Whip)", tons: 0.0003, availability: [{ from: 2325 }], infantry: { rating: "D", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.09, ammoKg: 0.25, shots: "20", crew: "1", clip: "cells" } },
      { id: "inf-auto-pistol-is", name: "Auto-Pistol", tons: 0.0005, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.21, ammoKg: 0.14, shots: "10", crew: "1", clip: 2 } },
      { id: "inf-auto-pistol-hawk-eagle-is", name: "Auto-Pistol (Hawk Eagle)", tons: 0.0005, availability: [{ from: 3035 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.27, ammoKg: 0.11, shots: "15/5", crew: "1", clip: 10 } },
      { id: "inf-auto-pistol-magnum-is", name: "Auto-Pistol (Magnum)", tons: 0.0005, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.21, ammoKg: 0.14, shots: "8", crew: "1", clip: 4 } },
      { id: "inf-auto-pistol-m-g-is", name: "Auto-Pistol (M&G)", tons: 0.00065, availability: [{ from: 2495 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.17, ammoKg: 0.11, shots: "8", crew: "1", clip: 3 } },
      { id: "inf-auto-pistol-nambu-is", name: "Auto-Pistol (Nambu)", tons: 0.00045, availability: [{ from: 2540 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.21, ammoKg: 0.16, shots: "12", crew: "1", clip: 2 } },
      { id: "inf-auto-pistol-serrek-7875d-is", name: "Auto-Pistol (Serrek 7875D)", tons: 0.0004, availability: [{ from: 2810 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.16, ammoKg: 0.16, shots: "16", crew: "1", clip: 3 } },
      { id: "inf-auto-pistol-sternsnacht-python-is", name: "Auto-Pistol (Sternsnacht Python)", tons: 0.00075, availability: [{ from: 3051 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.28, ammoKg: 0.16, shots: "12", crew: "1", clip: 4 } },
      { id: "inf-dart-gun-is", name: "Dart Gun", tons: 0.00065, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", flags: "N", baseRange: 0, damage: 0.01, ammoKg: 0.01, shots: "1", crew: "1", clip: 1 } },
      { id: "inf-flare-pistol-is", name: "Flare Pistol", tons: 0.0004, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Support", damageType: "E", baseRange: 0, damage: 0.09, ammoKg: 0.02, shots: "5", crew: "1", clip: 2 } },
      { id: "inf-gauss-pistol-hold-out-mandrake-is", name: "Gauss Pistol (Hold-Out [Mandrake])", tons: 0.0001, availability: [{ from: 3052 }], infantry: { rating: "E", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.02, ammoKg: 0.01, shots: "1", crew: "1", clip: "single-use" } },
      { id: "inf-gyrojet-pistol-is", name: "Gyrojet Pistol", tons: 0.0025, availability: [{ from: 2625 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.04, ammoKg: 0.18, shots: "2", crew: "1", clip: 1 } },
      { id: "inf-gyrojet-pistol-coventry-handrocket-is", name: "Gyrojet Pistol (Coventry Handrocket)", tons: 0.0031, availability: [{ from: 3052 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.14, ammoKg: 0.24, shots: "5", crew: "1", clip: 3 } },
      { id: "inf-gyrojet-pistol-hold-out-is", name: "Gyrojet Pistol (Hold-Out)", tons: 5e-05, availability: [{ from: 2630 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.04, ammoKg: 0.02, shots: "2", crew: "1", clip: 1 } },
      { id: "inf-laser-pistol-is", name: "Laser Pistol", tons: 0.001, availability: [{ from: 2210 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 1, damage: 0.21, ammoKg: 0.3, shots: "16", crew: "1", clip: "cells" } },
      { id: "inf-laser-pistol-blazer-is", name: "Laser Pistol (Blazer)", tons: 0.002, availability: [{ from: 2295 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 1, damage: 0.26, ammoKg: 0.3, shots: "8", crew: "1", clip: "cells" } },
      { id: "inf-laser-pistol-hold-out-is", name: "Laser Pistol (Hold-Out)", tons: 5e-05, availability: [{ from: 2320 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 0, damage: 0.14, ammoKg: 0.02, shots: "6", crew: "1", clip: "cells" } },
      { id: "inf-laser-pistol-hold-out-white-dwarf-is", name: "Laser Pistol (Hold-Out [White Dwarf])", tons: 0.00025, availability: [{ from: 3058 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 0, damage: 0.02, shots: "1-D", crew: "1", clip: "single-use" } },
      { id: "inf-laser-pistol-nakjima-is", name: "Laser Pistol (Nakjima)", tons: 0.001, availability: [{ from: 2880 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 1, damage: 0.18, ammoKg: 0.3, shots: "30", crew: "1", clip: "cells" } },
      { id: "inf-laser-pistol-sunbeam-is", name: "Laser Pistol (Sunbeam)", tons: 0.001, availability: [{ from: 3020 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 1, damage: 0.28, ammoKg: 0.3, shots: "7", crew: "1", clip: "cells" } },
      { id: "inf-laser-pistol-sunbeam-nova-is", name: "Laser Pistol (Sunbeam Nova)", tons: 0.0015, availability: [{ from: 3053 }], infantry: { rating: "E", size: "Small", mode: "Standard", damageType: "E", baseRange: 0, damage: 0.26, ammoKg: 0.3, shots: "3", crew: "1", clip: "cells" } },
      { id: "inf-needler-pistol-is", name: "Needler Pistol", tons: 0.0003, availability: [{ from: 1950 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", flags: "N", baseRange: 0, damage: 0.23, ammoKg: 0.07, shots: "10", crew: "1", clip: 1 } },
      { id: "inf-needler-pistol-hold-out-is", name: "Needler Pistol (Hold-Out)", tons: 5e-05, availability: [{ from: 2515 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", flags: "N", baseRange: 0, damage: 0.11, ammoKg: 0.03, shots: "5", crew: "1", clip: "single-use" } },
      { id: "inf-needler-pistol-m-g-flechette-is", name: "Needler Pistol (M&G Flechette)", tons: 0.0005, availability: [{ from: 2360 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", flags: "N", baseRange: 0, damage: 0.11, ammoKg: 0.17, shots: "15/3", crew: "1", clip: 4 } },
      { id: "inf-needler-pistol-sea-eagle-is", name: "Needler Pistol (Sea Eagle)", tons: 0.00035, availability: [{ from: 3035 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", flags: "N", baseRange: 0, damage: 0.11, ammoKg: 0.1, shots: "10/2", crew: "1", clip: 5 } },
    ],
  },
  {
    defaults: { techBase: "inner-sphere", cite: { book: "TechManual", page: 350 }, checked: "page", kind: "weapon", slots: 0, units: ["infantry"] },
    items: [
      { id: "inf-paint-gun-lgb-46r-is", name: "Paint Gun (LGB-46R)", tons: 0.0018, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "E", baseRange: 0, damage: 0, ammoKg: 0.64, shots: "15", crew: "1", clip: 10 } },
      { id: "inf-pistol-flamer-is", name: "Pistol (Flamer)", tons: 0.0012, availability: [{ from: 2200 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "E", baseRange: 0, damage: 0.34, ammoKg: 0.8, shots: "10", crew: "1", clip: 1 } },
      { id: "inf-pistol-hold-out-is", name: "Pistol (Hold-Out)", tons: 0.0002, availability: [{ from: 1950 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.03, ammoKg: 0.02, shots: "2", crew: "1", clip: 1 } },
      { id: "inf-pistol-makeshift-is", name: "Pistol (Makeshift)", tons: 0.001, availability: [{ from: 1950, to: 2800 }], infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.02, ammoKg: 0.01, shots: "1", crew: "1", clip: 1 } },
      { id: "inf-pistol-tk-enforcer-semi-automatic-is", name: "Pistol (TK Enforcer Semi-Automatic)", tons: 0.0016, availability: [{ from: 3058 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.2, ammoKg: 0.2, shots: "20/5", crew: "1", clip: 3 } },
      { id: "inf-pistol-spitball-gas-weapon-is", name: "Pistol (Spitball Gas Weapon)", tons: 0.001, availability: [{ from: 3059 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0, ammoKg: 0.04, shots: "25", crew: "1", clip: 2 } },
      { id: "inf-pistol-sternsnacht-heavy-claymore-is", name: "Pistol (Sternsnacht Heavy [Claymore])", tons: 0.0025, availability: [{ from: 2885 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.09, ammoKg: 0.09, shots: "3", crew: "1", clip: 1 } },
      { id: "inf-pulse-laser-pistol-is-is", name: "Pulse Laser Pistol (IS)", tons: 0.001, availability: [{ from: 2620, to: 2845 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 0, damage: 0.14, ammoKg: 0.3, shots: "15/3", crew: "1", clip: "cells" } },
      { id: "inf-revolver-is", name: "Revolver", tons: 0.0005, availability: [{ from: 1950 }], infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.17, ammoKg: 0.06, shots: "6", crew: "1", clip: 1 } },
      { id: "inf-revolver-magnum-is", name: "Revolver (Magnum)", tons: 0.0005, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.18, ammoKg: 0.06, shots: "5", crew: "1", clip: 3 } },
      { id: "inf-sonic-stunner-is", name: "Sonic Stunner", tons: 0.0006, availability: [{ from: 2375 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", flags: "N", baseRange: 0, damage: 0.07, ammoKg: 0.3, shots: "30", crew: "1", clip: "cells" } },
      { id: "inf-tranq-gun-is", name: "Tranq Gun", tons: 0.0015, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", flags: "N", baseRange: 0, damage: 0.14, ammoKg: 0.04, shots: "10", crew: "1", clip: 1 } },
      { id: "inf-auto-rifle-is", name: "Auto-Rifle", tons: 0.004, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.52, ammoKg: 0.48, shots: "30/2", crew: "1", clip: 2 } },
      { id: "inf-elephant-gun-is", name: "Elephant Gun", tons: 0.005, availability: [{ from: 1950 }], infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.11, ammoKg: 0.04, shots: "2", crew: "1", clip: 2 } },
      { id: "inf-gauss-rifle-thunderstroke-is", name: "Gauss Rifle (Thunderstroke)", tons: 0.007, availability: [{ from: 3058 }], infantry: { rating: "E", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.26, ammoKg: 0.33, shots: "5", crew: "1E", clip: 3 } },
      { id: "inf-gauss-rifle-thunderstroke-ii-is", name: "Gauss Rifle (Thunderstroke II)", tons: 0.0065, availability: [{ from: 3062 }], infantry: { rating: "E", size: "Small", mode: "Standard", damageType: "B", baseRange: 2, damage: 0.53, ammoKg: 0.42, shots: "20", crew: "1", clip: 10 } },
      { id: "inf-gyroslug-carbine-is", name: "Gyroslug Carbine", tons: 0.004, availability: [{ from: 2580 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.28, ammoKg: 1.84, shots: "20", crew: "1", clip: 5 } },
      { id: "inf-gyroslug-carbine-star-king-is", name: "Gyroslug Carbine (Star King)", tons: 0.0052, availability: [{ from: 2789, to: 2925 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.35, ammoKg: 2.3, shots: "20", crew: "1", clip: 15 } },
      { id: "inf-gyroslug-rifle-is", name: "Gyroslug Rifle", tons: 0.008, availability: [{ from: 2530 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.35, ammoKg: 5.8, shots: "50", crew: "1", clip: 20 } },
      { id: "inf-gyrojet-gun-heavy-is", name: "Gyrojet Gun (Heavy)", tons: 0.01, availability: [{ from: 2590 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 2, damage: 0.21, ammoKg: 1, shots: "5", crew: "1", clip: 250 } },
      { id: "inf-gyrojet-rifle-is", name: "Gyrojet Rifle", tons: 0.007, availability: [{ from: 2540 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.35, ammoKg: 1.3, shots: "10", crew: "1", clip: 20 } },
      { id: "inf-laser-rifle-is", name: "Laser Rifle", tons: 0.005, availability: [{ from: 2230 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 2, damage: 0.28, ammoKg: 0.3, shots: "6", crew: "1", clip: "cells" } },
      { id: "inf-laser-rifle-blazer-is", name: "Laser Rifle (Blazer)", tons: 0.007, availability: [{ from: 2290 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 2, damage: 0.35, ammoKg: 0.3, shots: "3", crew: "1", clip: "cells" } },
      { id: "inf-laser-rifle-ebony-assault-is", name: "Laser Rifle (Ebony Assault)", tons: 0.01, availability: [{ from: 3063 }], infantry: { rating: "F", size: "Small", mode: "Standard", damageType: "E", baseRange: 2, damage: 0.21, ammoKg: 0.3, shots: "3", crew: "1", clip: "cells" } },
      { id: "inf-laser-rifle-er-starfire-is", name: "Laser Rifle (ER, Starfire)", tons: 0.005, availability: [{ from: 3052 }], infantry: { rating: "E", size: "Small", mode: "Standard", damageType: "E", baseRange: 3, damage: 0.28, ammoKg: 0.3, shots: "5", crew: "1", clip: "cells" } },
      { id: "inf-laser-rifle-federated-barrett-m61a-is", name: "Laser Rifle (Federated-Barrett M61A)", tons: 0.006, availability: [{ from: 3062 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 2, damage: 0.75, ammoKg: 0.3, shots: "6", crew: "1", clip: "cells" } },
      { id: "inf-laser-rifle-intek-is", name: "Laser Rifle (Intek)", tons: 0.005, availability: [{ from: 2880 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 3, damage: 0.21, ammoKg: 0.3, shots: "15", crew: "1", clip: "cells" } },
      { id: "inf-laser-rifle-magna-is", name: "Laser Rifle (Magna)", tons: 0.006, availability: [{ from: 2465 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 2, damage: 0.26, ammoKg: 0.3, shots: "6", crew: "1", clip: "cells" } },
      { id: "inf-laser-rifle-marx-xx-is", name: "Laser Rifle (Marx XX)", tons: 0.006, availability: [{ from: 2670 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 3, damage: 0.26, ammoKg: 0.3, shots: "5", crew: "1", clip: "cells" } },
      { id: "inf-laser-rifle-mauser-960-assault-sys-is", name: "Laser Rifle (Mauser 960 Assault Sys.)", tons: 0.0108, availability: [{ from: 2700, to: 3040 }], infantry: { rating: "E", size: "Small", mode: "Standard", damageType: "E", baseRange: 2, damage: 0.93, ammoKg: 0.3, shots: "15/2", crew: "1", clip: "cells" } },
      { id: "inf-laser-rifle-mauser-1200-lss-is", name: "Laser Rifle (Mauser 1200 LSS)", tons: 0.011, availability: [{ from: 3055 }], infantry: { rating: "E", size: "Small", mode: "Standard", damageType: "E", baseRange: 2, damage: 1.04, ammoKg: 0.3, shots: "6/1", crew: "1", clip: "cells" } },
      { id: "inf-laser-rifle-maxell-pl-10-is", name: "Laser Rifle (Maxell PL-10)", tons: 0.0065, availability: [{ from: 3059 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 2, damage: 0.26, ammoKg: 0.3, shots: "3", crew: "1", clip: "cells" } },
      { id: "inf-needler-rifle-is", name: "Needler Rifle", tons: 0.001, availability: [{ from: 2200 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", flags: "N", baseRange: 0, damage: 0.23, ammoKg: 0.2, shots: "20", crew: "1", clip: 2 } },
      { id: "inf-needler-rifle-shredder-heavy-is", name: "Needler Rifle (Shredder Heavy)", tons: 0.001, availability: [{ from: 3054 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", flags: "N", baseRange: 0, damage: 0.34, ammoKg: 0.24, shots: "10", crew: "1", clip: 3 } },
      { id: "inf-needler-rifle-m-g-flechette-is", name: "Needler Rifle (M&G Flechette)", tons: 0.0015, availability: [{ from: 2325 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", flags: "N", baseRange: 0, damage: 0.11, ammoKg: 0.24, shots: "30", crew: "1", clip: 8 } },
      { id: "inf-pulse-laser-rifle-is-is", name: "Pulse Laser Rifle (IS)", tons: 0.005, availability: [{ from: 2680, to: 2880 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 1, damage: 0.25, ammoKg: 0.3, shots: "6/1", crew: "1", clip: "cells" } },
      { id: "inf-rifle-bolt-action-is", name: "Rifle (Bolt-Action)", tons: 0.003, availability: [{ from: 1950 }], infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.14, ammoKg: 0.06, shots: "5", crew: "1", clip: 1 } },
      { id: "inf-rifle-federated-barrett-m42b-is", name: "Rifle (Federated-Barrett M42B)", tons: 0.006, availability: [{ from: 3064 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", flags: "B", baseRange: 1, damage: 1.02, ammoKg: 0.24, shots: "50/5", crew: "1", clip: 12 } },
      { id: "inf-rifle-federated-long-is", name: "Rifle (Federated Long)", tons: 0.005, availability: [{ from: 2870 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.35, ammoKg: 0.15, shots: "10", crew: "1", clip: 3 } },
      { id: "inf-rifle-imperator-ax-22-assault-is", name: "Rifle (Imperator AX-22 Assault)", tons: 0.0035, availability: [{ from: 3060 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.52, ammoKg: 0.24, shots: "15/1", crew: "1", clip: 3 } },
      { id: "inf-rifle-m-g-g-150-is", name: "Rifle (M&G G-150)", tons: 0.0035, availability: [{ from: 3060 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 2, damage: 0.32, ammoKg: 0.15, shots: "9/3", crew: "1", clip: 5 } },
      { id: "inf-rifle-makeshift-is", name: "Rifle (Makeshift)", tons: 0.006, availability: [{ from: 1950 }], infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.03, ammoKg: 0.02, shots: "1", crew: "1", clip: 1 } },
      { id: "inf-rifle-minolta-9000-adv-sniper-sys-is", name: "Rifle (Minolta 9000 Adv. Sniper Sys.)", tons: 0.006, availability: [{ from: 3055 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 2, damage: 0.35, ammoKg: 0.12, shots: "10", crew: "1", clip: 5 } },
      { id: "inf-rifle-radium-sniper-is", name: "Rifle (Radium Sniper)", tons: 0.012, availability: [{ from: 2583, to: 2607 }, { from: 3062 }], infantry: { rating: "E", size: "Small", mode: "Standard", damageType: "E", baseRange: 3, damage: 0.36, ammoKg: 0.33, shots: "5", crew: "1", clip: 650 } },
      { id: "inf-rifle-sniper-is", name: "Rifle (Sniper)", tons: 0.01, availability: [{ from: 1950 }], infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 2, damage: 0.18, ammoKg: 0.06, shots: "5", crew: "1", clip: 4 } },
      { id: "inf-rifle-tk-assault-is", name: "Rifle (TK Assault)", tons: 0.0055, availability: [{ from: 2870 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.44, ammoKg: 0.32, shots: "20/2", crew: "1", clip: 3 } },
      { id: "inf-rifle-zeus-heavy-is", name: "Rifle (Zeus Heavy)", tons: 0.008, availability: [{ from: 2740 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.22, ammoKg: 0.08, shots: "5", crew: "1", clip: 3 } },
      { id: "inf-auto-shotgun-is", name: "Auto-Shotgun", tons: 0.005, availability: [{ from: 2200 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.23, ammoKg: 0.27, shots: "12/3", crew: "1", clip: 2 } },
      { id: "inf-ceres-arms-crowdbuster-is", name: "Ceres Arms Crowdbuster", tons: 0.001, availability: [{ from: 3030 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", flags: "N", baseRange: 0, damage: 0.11, ammoKg: 0.3, shots: "15", crew: "1", clip: "cells" } },
      { id: "inf-gel-gun-buccaneer-is", name: "Gel Gun (Buccaneer)", tons: 0.0025, availability: [{ from: 3035 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.07, ammoKg: 0.85, shots: "5", crew: "1", clip: 20 } },
      { id: "inf-shotgun-combat-is", name: "Shotgun (Combat)", tons: 0.0045, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.27, ammoKg: 0.14, shots: "8", crew: "1", clip: 2 } },
      { id: "inf-shotgun-double-barrel-is", name: "Shotgun (Double-Barrel)", tons: 0.004, availability: [{ from: 1950 }], infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.03, ammoKg: 0.04, shots: "2", crew: "1", clip: 1 } },
      { id: "inf-shotgun-double-barrel-sawed-off-is", name: "Shotgun (Double-Barrel, Sawed-Off)", tons: 0.003, availability: [{ from: 1950 }], infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.03, ammoKg: 0.04, shots: "2", crew: "1", clip: 1 } },
      { id: "inf-shotgun-pump-action-is", name: "Shotgun (Pump-Action)", tons: 0.004, availability: [{ from: 1950 }], infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.08, ammoKg: 0.12, shots: "6", crew: "1", clip: 1 } },
      { id: "inf-shotgun-pump-action-sawed-off-is", name: "Shotgun (Pump-Action, Sawed-Off)", tons: 0.003, availability: [{ from: 1950 }], infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.08, ammoKg: 0.12, shots: "6", crew: "1", clip: 1 } },
      { id: "inf-auto-pistol-mydron-is", name: "Auto-Pistol (Mydron)", tons: 0.0015, availability: [{ from: 2612 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.14, ammoKg: 0.14, shots: "20/4", crew: "1", clip: 4 } },
    ],
  },
  {
    defaults: { techBase: "inner-sphere", cite: { book: "TechManual", page: 351 }, checked: "page", kind: "weapon", slots: 0, units: ["infantry"] },
    items: [
      { id: "inf-auto-pistol-stetta-is", name: "Auto-Pistol (Stetta)", tons: 0.002, availability: [{ from: 3010 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.17, ammoKg: 0.68, shots: "100/10", crew: "1", clip: 10 } },
      { id: "inf-machine-pistol-martial-eagle-is", name: "Machine Pistol (Martial Eagle)", tons: 0.0018, availability: [{ from: 3045 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.25, ammoKg: 0.25, shots: "30/3", crew: "1", clip: 20 } },
      { id: "inf-submachine-gun-is", name: "Submachine Gun", tons: 0.003, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.25, ammoKg: 0.57, shots: "50/5", crew: "1", clip: 5 } },
      { id: "inf-smg-gunther-mp-20-is", name: "SMG (Gunther MP-20)", tons: 0.0025, availability: [{ from: 3007 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.33, ammoKg: 0.34, shots: "30/6", crew: "1", clip: 5 } },
      { id: "inf-smg-imperator-2894a1-is", name: "SMG (Imperator 2894A1)", tons: 0.004, availability: [{ from: 2842 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.22, ammoKg: 0.38, shots: "50/5", crew: "1", clip: 5 } },
      { id: "inf-smg-ka-23-subgun-is", name: "SMG (KA-23 Subgun)", tons: 0.0025, availability: [{ from: 2895 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.22, ammoKg: 0.3, shots: "40/4", crew: "1", clip: 6 } },
      { id: "inf-smg-rorynex-rm-3-xxi-is", name: "SMG (Rorynex RM-3/XXI)", tons: 0.003, availability: [{ from: 2660 }], infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.2, ammoKg: 0.76, shots: "100/6", crew: "1", clip: 10 } },
      { id: "inf-smg-rugan-is", name: "SMG (Rugan)", tons: 0.0035, availability: [{ from: 2720 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.2, ammoKg: 0.61, shots: "100/7", crew: "1", clip: 8 } },
      { id: "inf-grenade-is", name: "Grenade", tons: 0.0006, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Support", damageType: "B", baseRange: 0, damage: 0.48, inferno: 0.19, shots: "1-D", crew: "1", clip: "single-use" } },
      { id: "inf-grenade-micro-is", name: "Grenade (Micro)", tons: 0.0002, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Support", damageType: "B", baseRange: 0, damage: 0.16, shots: "1-D", crew: "1", clip: "single-use" } },
      { id: "inf-grenade-mini-is", name: "Grenade (Mini)", tons: 0.00045, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Support", damageType: "B", baseRange: 0, damage: 0.27, inferno: 0.11, shots: "1-D", crew: "1", clip: "single-use" } },
      { id: "inf-grenade-rocket-assisted-is", name: "Grenade (Rocket-Assisted)", tons: 0.0006, availability: [{ from: 3065 }], infantry: { rating: "C", size: "Small", mode: "Support", damageType: "B", baseRange: 1, damage: 0.3, shots: "1-D", crew: "1", clip: "single-use" } },
      { id: "inf-aa-weapon-mk-1-light-aa-is", name: "AA Weapon (Mk. 1 Light AA)", tons: 0.005, availability: [{ from: 2500, to: 2790 }, { from: 3056 }], infantry: { rating: "D", size: "Small", mode: "Support", damageType: "B", flags: "A", baseRange: 1, damage: 0.23, shots: "1-D", crew: "1", clip: "single-use" } },
      { id: "inf-aa-weapon-mk-2-man-portable-aa-is", name: "AA Weapon (Mk. 2 Man-Portable AA)", tons: 0.035, availability: [{ from: 2510, to: 2790 }, { from: 3058 }], infantry: { rating: "D", size: "Medium", mode: "Support", damageType: "B", flags: "A", baseRange: 2, damage: 0.81, ammoKg: 14, shots: "4", crew: "2", clip: 1000 } },
      { id: "inf-autocannon-semi-portable-is", name: "Autocannon (Semi-Portable)", tons: 0.025, availability: [{ from: 2255 }], infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "B", baseRange: 1, damage: 0.77, ammoKg: 8, shots: "200/8", crew: "2", clip: 150 } },
      { id: "inf-flamer-heavy-is", name: "Flamer (Heavy)", tons: 0.025, availability: [{ from: 2200 }], infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "E", flags: "F", baseRange: 0, damage: 0.79, ammoKg: 2.9, shots: "3", crew: "2", clip: 200 } },
      { id: "inf-flamer-man-portable-is", name: "Flamer (Man-Portable)", tons: 0.015, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "E", flags: "F", baseRange: 0, damage: 0.55, ammoKg: 8.4, shots: "12", crew: "1E", clip: 2 } },
      { id: "inf-gauss-cannon-grand-mauler-is", name: "Gauss Cannon (Grand Mauler)", tons: 0.014, availability: [{ from: 3059 }], infantry: { rating: "E", size: "Medium", mode: "Support", damageType: "B", baseRange: 2, damage: 0.63, ammoKg: 4.5, shots: "5", crew: "1E", clip: 5 } },
      { id: "inf-gauss-rifle-magshot-is", name: "Gauss Rifle (Magshot)", tons: 0.045, availability: [{ from: 3059 }], infantry: { rating: "E", size: "Medium", mode: "Support", damageType: "B", baseRange: 2, damage: 0.74, ammoKg: 16.5, shots: "20", crew: "2", clip: 10 } },
      { id: "inf-gauss-rifle-tsunami-heavy-is", name: "Gauss Rifle (Tsunami Heavy)", tons: 0.0125, availability: [{ from: 3056 }], infantry: { rating: "E", size: "Medium", mode: "Support", damageType: "B", baseRange: 2, damage: 0.63, ammoKg: 4.5, shots: "5", crew: "1E", clip: 5 } },
      { id: "inf-gauss-rifle-light-david-is", name: "Gauss Rifle, Light (David)", tons: 0.018, availability: [{ from: 3063 }], infantry: { rating: "E", size: "Medium", mode: "Support", damageType: "B", baseRange: 3, damage: 0.56, ammoKg: 2, shots: "8/2", crew: "1E", clip: 20 } },
      { id: "inf-gauss-rifle-light-king-david-is", name: "Gauss Rifle, Light (King David)", tons: 0.03, availability: [{ from: 3063 }], infantry: { rating: "E", size: "Medium", mode: "Support", damageType: "B", baseRange: 3, damage: 0.68, ammoKg: 16, shots: "80/16", crew: "2", clip: 200 } },
      { id: "inf-grenade-launcher-is", name: "Grenade Launcher", tons: 0.005, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Support", damageType: "B", baseRange: 1, damage: 0.81, inferno: 0.34, ammoKg: 4.5, shots: "10", crew: "1", clip: 80 } },
      { id: "inf-grenade-launcher-automatic-is", name: "Grenade Launcher (Automatic)", tons: 0.012, availability: [{ from: 2200 }], infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "B", baseRange: 1, damage: 1.49, inferno: 0.41, ammoKg: 9, shots: "20/4", crew: "1", clip: 160 } },
      { id: "inf-grenade-launcher-compact-is", name: "Grenade Launcher (Compact)", tons: 0.003, availability: [{ from: 2200 }], infantry: { rating: "C", size: "Small", mode: "Support", damageType: "B", baseRange: 1, damage: 0.16, ammoKg: 0.2, shots: "1", crew: "1", clip: 2 } },
      { id: "inf-grenade-launcher-heavy-is", name: "Grenade Launcher (Heavy)", tons: 0.018, availability: [{ from: 3050 }], infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "B", baseRange: 1, damage: 1.76, inferno: 0.69, ammoKg: 12, shots: "20/4", crew: "1E", clip: 320 } },
      { id: "inf-laser-hellbore-assault-is", name: "Laser (Hellbore Assault)", tons: 0.01, availability: [{ from: 3058 }], infantry: { rating: "E", size: "Medium", mode: "Support", damageType: "E", baseRange: 2, damage: 0.63, ammoKg: 3, shots: "15", crew: "1E", clip: "cells" } },
      { id: "inf-lrm-launcher-corean-farshot-is", name: "LRM Launcher (Corean FarShot)", tons: 0.03, availability: [{ from: 3057 }], infantry: { rating: "D", size: "Medium", mode: "Support", damageType: "M", baseRange: 3, damage: 0.48, inferno: 0.19, ammoKg: 8.3, shots: "1", crew: "1E", clip: 1500 } },
      { id: "inf-machine-gun-light-is", name: "Machine Gun (Light)", tons: 0.007, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "B", baseRange: 1, damage: 0.49, ammoKg: 2, shots: "45/3", crew: "1", clip: 6 } },
      { id: "inf-machine-gun-portable-is", name: "Machine Gun (Portable)", tons: 0.0115, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "B", flags: "B", baseRange: 1, damage: 0.65, ammoKg: 3, shots: "75/5", crew: "1E", clip: 10 } },
      { id: "inf-machine-gun-semi-portable-is", name: "Machine Gun (Semi-Portable)", tons: 0.02, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "B", flags: "B", baseRange: 1, damage: 0.75, ammoKg: 4, shots: "80/4", crew: "2", clip: 10 } },
      { id: "inf-machine-gun-support-is", name: "Machine Gun (Support)", tons: 0.044, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "B", flags: "B", baseRange: 2, damage: 0.94, ammoKg: 5, shots: "100/5", crew: "2", clip: 50 } },
      { id: "inf-mortar-heavy-is", name: "Mortar (Heavy)", tons: 0.22, availability: [{ from: 1950 }], infantry: { rating: "B", size: "Medium", mode: "Support", damageType: "B", baseRange: 3, damage: 0.57, inferno: 0.34, ammoKg: 4, shots: "1", crew: "3", clip: 32 } },
      { id: "inf-mortar-light-is", name: "Mortar (Light)", tons: 0.05, availability: [{ from: 1950 }], infantry: { rating: "B", size: "Medium", mode: "Support", damageType: "B", baseRange: 1, damage: 0.53, inferno: 0.26, ammoKg: 2, shots: "1", crew: "2", clip: 24 } },
      { id: "inf-mrm-launcher-is", name: "MRM Launcher", tons: 0.03, availability: [{ from: 3065 }], infantry: { rating: "D", size: "Medium", mode: "Support", damageType: "M", baseRange: 2, damage: 0.53, inferno: 0.26, ammoKg: 5, shots: "1", crew: "1", clip: 21 } },
      { id: "inf-needler-support-firedrake-is", name: "Needler, Support (Firedrake)", tons: 0.025, availability: [{ from: 3061 }], infantry: { rating: "D", size: "Medium", mode: "Support", damageType: "B", flags: "F", baseRange: 1, damage: 1.2, ammoKg: 3, shots: "30/3", crew: "2", clip: 10 } },
      { id: "inf-particle-cannon-semi-portable-is", name: "Particle Cannon (Semi-Portable)", tons: 0.04, availability: [{ from: 2436 }], infantry: { rating: "D", size: "Medium", mode: "Support", damageType: "E", baseRange: 2, damage: 0.72, ammoKg: 3, shots: "25", crew: "2", clip: "cells" } },
      { id: "inf-particle-cannon-support-is", name: "Particle Cannon (Support)*", tons: 1.8, availability: [{ from: 2470 }], infantry: { rating: "D", size: "Medium", mode: "Support", damageType: "E", baseRange: 3, damage: 1.58, ammoKg: 25, shots: "150", crew: "5", clip: "cells" } },
      { id: "inf-plasma-rifle-man-portable-is", name: "Plasma Rifle, Man-Portable", tons: 0.03, availability: [{ from: 3065 }], infantry: { rating: "E", size: "Medium", mode: "Support", damageType: "E", flags: "F", baseRange: 2, damage: 1.58, ammoKg: 18, shots: "10", crew: "1E", clip: 10 } },
      { id: "inf-pulse-laser-dragonsbane-disp-is", name: "Pulse Laser (Dragonsbane Disp.)", tons: 0.007, availability: [{ from: 3058 }], infantry: { rating: "E", size: "Medium", mode: "Support", damageType: "E", baseRange: 3, damage: 0.16, shots: "1-D", crew: "1E", clip: "single-use" } },
      { id: "inf-recoilless-rifle-heavy-is", name: "Recoilless Rifle (Heavy)", tons: 0.06, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "B", baseRange: 2, damage: 0.57, inferno: 0.34, ammoKg: 4, shots: "1", crew: "3", clip: 40 } },
    ],
  },
  {
    defaults: { techBase: "inner-sphere", cite: { book: "TechManual", page: 352 }, checked: "page", kind: "weapon", slots: 0, units: ["infantry"] },
    items: [
      { id: "inf-recoilless-rifle-light-is", name: "Recoilless Rifle (Light)", tons: 0.008, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Support", damageType: "B", baseRange: 2, damage: 0.48, inferno: 0.19, ammoKg: 0.6, shots: "1", crew: "1E", clip: 20 } },
      { id: "inf-recoilless-rifle-medium-is", name: "Recoilless Rifle (Medium)", tons: 0.032, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "B", baseRange: 2, damage: 0.53, inferno: 0.26, ammoKg: 2, shots: "1", crew: "2", clip: 30 } },
      { id: "inf-rocket-launcher-law-is", name: "Rocket Launcher (LAW)", tons: 0.004, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Support", damageType: "M", baseRange: 2, damage: 0.53, shots: "1-D", crew: "1", clip: "single-use" } },
      { id: "inf-rocket-launcher-v-law-is", name: "Rocket Launcher (V-LAW)", tons: 0.0022, availability: [{ from: 1950 }], infantry: { rating: "C", size: "Small", mode: "Support", damageType: "M", baseRange: 1, damage: 0.48, shots: "1-D", crew: "1", clip: "single-use" } },
      { id: "inf-srm-launcher-standard-two-shot-is", name: "SRM Launcher (Standard, Two-Shot)", tons: 0.03, availability: [{ from: 2370 }], infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "M", baseRange: 2, damage: 1.14, inferno: 0.68, ammoKg: 20, shots: "2", crew: "1E", clip: 450 } },
      { id: "inf-srm-launcher-heavy-is", name: "SRM Launcher (Heavy)", tons: 0.02, availability: [{ from: 2370 }], infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "M", baseRange: 2, damage: 0.57, inferno: 0.34, ammoKg: 18, shots: "1", crew: "1E", clip: 500 } },
      { id: "inf-srm-launcher-light-is", name: "SRM Launcher (Light)", tons: 0.01, availability: [{ from: 2370 }], infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "M", baseRange: 2, damage: 0.57, inferno: 0.34, ammoKg: 9, shots: "2", crew: "1", clip: 300 } },
      { id: "inf-support-laser-is", name: "Support Laser", tons: 0.072, availability: [{ from: 2380 }], infantry: { rating: "D", size: "Medium", mode: "Support", damageType: "E", baseRange: 3, damage: 0.84, ammoKg: 3, shots: "15", crew: "2", clip: "cells" } },
      { id: "inf-support-laser-er-is-is", name: "Support Laser (ER, IS)", tons: 0.11, availability: [{ from: 3059 }], infantry: { rating: "E", size: "Medium", mode: "Support", damageType: "E", baseRange: 4, damage: 0.84, ammoKg: 3, shots: "10", crew: "2", clip: "cells" } },
      { id: "inf-support-laser-er-heavy-is-is", name: "Support Laser (ER Heavy, IS)", tons: 0.25, availability: [{ from: 3060 }], infantry: { rating: "E", size: "Medium", mode: "Support", damageType: "E", baseRange: 6, damage: 1.05, ammoKg: 3, shots: "7", crew: "4", clip: "cells" } },
      { id: "inf-support-laser-heavy-is", name: "Support Laser (Heavy)", tons: 0.3, availability: [{ from: 2405 }], infantry: { rating: "D", size: "Medium", mode: "Support", damageType: "E", baseRange: 5, damage: 1.47, ammoKg: 3, shots: "7", crew: "3", clip: "cells" } },
      { id: "inf-support-laser-semi-portable-is", name: "Support Laser (Semi-Portable)", tons: 0.04, availability: [{ from: 2400 }], infantry: { rating: "D", size: "Medium", mode: "Support", damageType: "E", baseRange: 3, damage: 0.61, ammoKg: 3, shots: "21", crew: "2", clip: "cells" } },
      { id: "inf-support-pulse-laser-is", name: "Support Pulse Laser", tons: 0.15, availability: [{ from: 2610 }], infantry: { rating: "E", size: "Medium", mode: "Support", damageType: "E", flags: "B", baseRange: 3, damage: 0.81, ammoKg: 3, shots: "21/4", crew: "2", clip: "cells" } },
      { id: "inf-support-pulse-laser-heavy-is", name: "Support Pulse Laser (Heavy)", tons: 0.3, availability: [{ from: 2615 }], infantry: { rating: "E", size: "Medium", mode: "Support", damageType: "E", flags: "B", baseRange: 4, damage: 0.98, ammoKg: 3, shots: "18/3", crew: "4", clip: "cells" } },
    ],
  },
  {
    defaults: { techBase: "clan", cite: { book: "TechManual", page: 349 }, checked: "page", kind: "weapon", slots: 0, units: ["infantry"] },
    items: [
      { id: "inf-bow-compound-clan", name: "Bow (Compound)", tons: 0.001, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Melee", damageType: "B", baseRange: 0, damage: 0.01, ammoKg: 0.07, shots: "1", crew: "1", clip: 2 } },
      { id: "inf-bow-daikyu-clan", name: "Bow (Daikyu)", tons: 0.001, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "B", baseRange: 0, damage: 0.01, ammoKg: 0.07, shots: "1", crew: "1", clip: 2 } },
      { id: "inf-bow-longbow-clan", name: "Bow (Longbow)", tons: 0.0015, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "B", baseRange: 0, damage: 0.01, ammoKg: 0.07, shots: "1", crew: "1", clip: 2 } },
      { id: "inf-bow-shortbow-clan", name: "Bow (Shortbow)", tons: 0.0008, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "B", baseRange: 0, damage: 0, ammoKg: 0.06, shots: "1", crew: "1", clip: 1 } },
      { id: "inf-bow-hankyu-clan", name: "Bow (Hankyu)", tons: 0.0008, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "B", baseRange: 0, damage: 0, ammoKg: 0.06, shots: "1", crew: "1", clip: 1 } },
      { id: "inf-club-blackjack-sap-clan", name: "Club (Blackjack/Sap)", tons: 0.001, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.05, shots: "NA", crew: "1" } },
      { id: "inf-club-club-improvised-clan", name: "Club (Club/Improvised)", tons: 0.002, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.02, shots: "NA", crew: "1" } },
      { id: "inf-crossbow-basic-clan", name: "Crossbow (Basic)", tons: 0.002, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "B", baseRange: 0, damage: 0.01, ammoKg: 0.05, shots: "1", crew: "1", clip: 1 } },
      { id: "inf-crossbow-heavy-clan", name: "Crossbow (Heavy)", tons: 0.004, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "B", baseRange: 0, damage: 0.02, ammoKg: 0.06, shots: "1", crew: "1", clip: 1 } },
      { id: "inf-blade-axe-clan", name: "Blade (Axe)", tons: 0.004, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.11, shots: "NA", crew: "1" } },
      { id: "inf-blade-bokken-clan", name: "Blade (Bokken)", tons: 0.002, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.04, shots: "NA", crew: "1" } },
      { id: "inf-blade-dao-clan", name: "Blade (Dao)", tons: 0.003, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.04, shots: "NA", crew: "1" } },
      { id: "inf-blade-hatchet-tomahawk-clan", name: "Blade (Hatchet/Tomahawk)", tons: 0.001, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.04, shots: "NA", crew: "1" } },
      { id: "inf-blade-katana-scimitar-clan", name: "Blade (Katana/Scimitar)", tons: 0.0025, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.07, shots: "NA", crew: "1" } },
      { id: "inf-blade-knife-dagger-bayonet-clan", name: "Blade (Knife/Dagger/Bayonet)", tons: 0.00025, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.02, shots: "NA", crew: "1" } },
      { id: "inf-blade-no-dachi-clan", name: "Blade (No-Dachi)", tons: 0.0045, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.05, shots: "NA", crew: "1" } },
      { id: "inf-blade-sword-clan", name: "Blade (Sword)", tons: 0.003, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.07, shots: "NA", crew: "1" } },
      { id: "inf-blade-wakizashi-clan", name: "Blade (Wakizashi)", tons: 0.0002, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.02, shots: "NA", crew: "1" } },
      { id: "inf-blade-vibro-axe-clan", name: "Blade (Vibro-axe)", tons: 0.005, availability: [{ from: 2445 }], yearsInferred: true, infantry: { rating: "E", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.42, ammoKg: 0.3, shots: "15", crew: "1", clip: "cells" } },
      { id: "inf-blade-vibro-blade-clan", name: "Blade (Vibro-blade)", tons: 0.00035, availability: [{ from: 2400 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.21, ammoKg: 0.3, shots: "30", crew: "1", clip: "cells" } },
      { id: "inf-blade-vibro-sword-clan-clan", name: "Blade (Vibro-sword, Clan)", tons: 0.004, availability: [{ from: 2800 }], infantry: { rating: "F", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.37, ammoKg: 0.28, shots: "15", crew: "1", clip: "cells" } },
      { id: "inf-nunchaku-clan", name: "Nunchaku", tons: 0.0015, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.02, shots: "NA", crew: "1" } },
      { id: "inf-staff-clan", name: "Staff", tons: 0.0025, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.04, shots: "NA", crew: "1" } },
      { id: "inf-staff-pole-arm-clan", name: "Staff (Pole Arm)", tons: 0.006, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.04, shots: "NA", crew: "1" } },
      { id: "inf-staff-stun-staff-single-end-clan", name: "Staff (Stun Staff, Single-End)", tons: 0.003, availability: [{ from: 2150 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.07, ammoKg: 0.3, shots: "30", crew: "1", clip: "cells" } },
      { id: "inf-staff-stun-staff-double-end-clan", name: "Staff (Stun Staff, Double-End)", tons: 0.003, availability: [{ from: 2155 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.07, ammoKg: 0.3, shots: "15", crew: "1", clip: "cells" } },
      { id: "inf-stunstick-clan", name: "Stunstick", tons: 0.0002, availability: [{ from: 2200 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.07, ammoKg: 0.25, shots: "20", crew: "1", clip: "cells" } },
      { id: "inf-stunstick-mini-clan", name: "Stunstick (Mini)", tons: 0.00015, availability: [{ from: 2200 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.05, ammoKg: 0.15, shots: "15", crew: "1", clip: "cells" } },
      { id: "inf-whip-clan", name: "Whip", tons: 0.00035, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "A", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.05, shots: "NA", crew: "1" } },
      { id: "inf-whip-monowire-clan", name: "Whip (Monowire)", tons: 0.00025, availability: [{ from: 2200 }], yearsInferred: true, infantry: { rating: "E", size: "Small", mode: "Melee", damageType: "P", baseRange: 0, damage: 0.35, ammoKg: 0.15, shots: "15", crew: "1", clip: "cells" } },
      { id: "inf-whip-medusa-clan", name: "Whip (Medusa)", tons: 0.00045, availability: [{ from: 2820 }], infantry: { rating: "E", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.16, ammoKg: 0.15, shots: "20", crew: "1", clip: "cells" } },
      { id: "inf-whip-neural-whip-clan", name: "Whip (Neural Whip)", tons: 0.0003, availability: [{ from: 2325, to: 2786 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.09, ammoKg: 0.25, shots: "20", crew: "1", clip: "cells" } },
      { id: "inf-whip-neural-lash-clan", name: "Whip (Neural Lash)", tons: 0.0001, availability: [{ from: 2320 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Melee", damageType: "P", flags: "N", baseRange: 0, damage: 0.09, ammoKg: 0.15, shots: "15", crew: "1", clip: "cells" } },
      { id: "inf-auto-pistol-clan", name: "Auto-Pistol", tons: 0.0005, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.21, ammoKg: 0.14, shots: "10", crew: "1", clip: 2 } },
      { id: "inf-auto-pistol-magnum-clan", name: "Auto-Pistol (Magnum)", tons: 0.0005, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.21, ammoKg: 0.14, shots: "8", crew: "1", clip: 4 } },
      { id: "inf-auto-pistol-m-g-clan", name: "Auto-Pistol (M&G)", tons: 0.00065, availability: [{ from: 2495 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.17, ammoKg: 0.11, shots: "8", crew: "1", clip: 3 } },
      { id: "inf-auto-pistol-nambu-clan", name: "Auto-Pistol (Nambu)", tons: 0.00045, availability: [{ from: 2540 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.21, ammoKg: 0.16, shots: "12", crew: "1", clip: 2 } },
      { id: "inf-dart-gun-clan", name: "Dart Gun", tons: 0.00065, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", flags: "N", baseRange: 0, damage: 0.01, ammoKg: 0.01, shots: "1", crew: "1", clip: 1 } },
      { id: "inf-flare-pistol-clan", name: "Flare Pistol", tons: 0.0004, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Support", damageType: "E", baseRange: 0, damage: 0.09, ammoKg: 0.02, shots: "5", crew: "1", clip: 2 } },
      { id: "inf-gauss-pistol-clan", name: "Gauss Pistol", tons: 0.001, availability: [{ from: 2850 }], infantry: { rating: "F", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.14, ammoKg: 0.01, shots: "4", crew: "1", clip: 1 } },
      { id: "inf-gyrojet-pistol-clan", name: "Gyrojet Pistol", tons: 0.0025, availability: [{ from: 2625 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.04, ammoKg: 0.18, shots: "2", crew: "1", clip: 1 } },
      { id: "inf-gyrojet-pistol-hold-out-clan", name: "Gyrojet Pistol (Hold-Out)", tons: 5e-05, availability: [{ from: 2630 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.04, ammoKg: 0.02, shots: "2", crew: "1", clip: 1 } },
      { id: "inf-laser-pistol-clan", name: "Laser Pistol", tons: 0.001, availability: [{ from: 2210 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 1, damage: 0.21, ammoKg: 0.3, shots: "16", crew: "1", clip: "cells" } },
      { id: "inf-laser-pistol-blazer-clan", name: "Laser Pistol (Blazer)", tons: 0.002, availability: [{ from: 2295 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 1, damage: 0.26, ammoKg: 0.3, shots: "8", crew: "1", clip: "cells" } },
      { id: "inf-laser-pistol-er-clan", name: "Laser Pistol (ER)", tons: 0.001, availability: [{ from: 2835 }], infantry: { rating: "F", size: "Small", mode: "Standard", damageType: "E", baseRange: 1, damage: 0.21, ammoKg: 0.3, shots: "10", crew: "1", clip: "cells" } },
      { id: "inf-laser-pistol-hold-out-clan", name: "Laser Pistol (Hold-Out)", tons: 5e-05, availability: [{ from: 2320 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 0, damage: 0.14, ammoKg: 0.02, shots: "6", crew: "1", clip: "cells" } },
      { id: "inf-needler-pistol-clan", name: "Needler Pistol", tons: 0.0003, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", flags: "N", baseRange: 0, damage: 0.23, ammoKg: 0.07, shots: "10", crew: "1", clip: 1 } },
      { id: "inf-needler-pistol-hold-out-clan", name: "Needler Pistol (Hold-Out)", tons: 5e-05, availability: [{ from: 2515 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", flags: "N", baseRange: 0, damage: 0.11, ammoKg: 0.03, shots: "5", crew: "1", clip: "single-use" } },
      { id: "inf-needler-pistol-m-g-flechette-clan", name: "Needler Pistol (M&G Flechette)", tons: 0.0005, availability: [{ from: 2360 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", flags: "N", baseRange: 0, damage: 0.11, ammoKg: 0.17, shots: "15/3", crew: "1", clip: 4 } },
    ],
  },
  {
    defaults: { techBase: "clan", cite: { book: "TechManual", page: 350 }, checked: "page", kind: "weapon", slots: 0, units: ["infantry"] },
    items: [
      { id: "inf-paint-gun-lgb-46r-clan", name: "Paint Gun (LGB-46R)", tons: 0.0018, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "E", baseRange: 0, damage: 0, ammoKg: 0.64, shots: "15", crew: "1", clip: 10 } },
      { id: "inf-pistol-flamer-clan", name: "Pistol (Flamer)", tons: 0.0012, availability: [{ from: 2200 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "E", baseRange: 0, damage: 0.34, ammoKg: 0.8, shots: "10", crew: "1", clip: 1 } },
      { id: "inf-pistol-hold-out-clan", name: "Pistol (Hold-Out)", tons: 0.0002, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.03, ammoKg: 0.02, shots: "2", crew: "1", clip: 1 } },
      { id: "inf-pulse-laser-pistol-clan-clan", name: "Pulse Laser Pistol (Clan)", tons: 0.001, availability: [{ from: 2840 }], infantry: { rating: "F", size: "Small", mode: "Standard", damageType: "E", baseRange: 1, damage: 0.2, ammoKg: 0.3, shots: "10/2", crew: "1", clip: "cells" } },
      { id: "inf-revolver-clan", name: "Revolver", tons: 0.0005, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.17, ammoKg: 0.06, shots: "6", crew: "1", clip: 1 } },
      { id: "inf-revolver-magnum-clan", name: "Revolver (Magnum)", tons: 0.0005, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.18, ammoKg: 0.06, shots: "5", crew: "1", clip: 3 } },
      { id: "inf-sonic-stunner-clan", name: "Sonic Stunner", tons: 0.0006, availability: [{ from: 2375 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", flags: "N", baseRange: 0, damage: 0.07, ammoKg: 0.3, shots: "30", crew: "1", clip: "cells" } },
      { id: "inf-tranq-gun-clan", name: "Tranq Gun", tons: 0.0015, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", flags: "N", baseRange: 0, damage: 0.14, ammoKg: 0.04, shots: "10", crew: "1", clip: 1 } },
      { id: "inf-auto-rifle-clan", name: "Auto-Rifle", tons: 0.004, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.52, ammoKg: 0.48, shots: "30/2", crew: "1", clip: 2 } },
      { id: "inf-elephant-gun-clan", name: "Elephant Gun", tons: 0.005, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.11, ammoKg: 0.04, shots: "2", crew: "1", clip: 2 } },
      { id: "inf-gyroslug-carbine-clan", name: "Gyroslug Carbine", tons: 0.004, availability: [{ from: 2580 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.28, ammoKg: 1.84, shots: "20", crew: "1", clip: 5 } },
      { id: "inf-gyroslug-rifle-clan", name: "Gyroslug Rifle", tons: 0.008, availability: [{ from: 2530 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.35, ammoKg: 5.8, shots: "50", crew: "1", clip: 20 } },
      { id: "inf-gyrojet-gun-heavy-clan", name: "Gyrojet Gun (Heavy)", tons: 0.01, availability: [{ from: 2590 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 2, damage: 0.21, ammoKg: 1, shots: "5", crew: "1", clip: 250 } },
      { id: "inf-gyrojet-rifle-clan", name: "Gyrojet Rifle", tons: 0.007, availability: [{ from: 2540 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.35, ammoKg: 1.3, shots: "10", crew: "1", clip: 20 } },
      { id: "inf-laser-rifle-clan", name: "Laser Rifle", tons: 0.005, availability: [{ from: 2230 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 2, damage: 0.28, ammoKg: 0.3, shots: "6", crew: "1", clip: "cells" } },
      { id: "inf-laser-rifle-blazer-clan", name: "Laser Rifle (Blazer)", tons: 0.007, availability: [{ from: 2290 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 2, damage: 0.35, ammoKg: 0.3, shots: "3", crew: "1", clip: "cells" } },
      { id: "inf-laser-rifle-er-clan", name: "Laser Rifle (ER)", tons: 0.005, availability: [{ from: 2845 }], infantry: { rating: "F", size: "Small", mode: "Standard", damageType: "E", baseRange: 3, damage: 0.28, ammoKg: 0.3, shots: "6", crew: "1", clip: "cells" } },
      { id: "inf-laser-rifle-magna-clan", name: "Laser Rifle (Magna)", tons: 0.006, availability: [{ from: 2465 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 2, damage: 0.26, ammoKg: 0.3, shots: "6", crew: "1", clip: "cells" } },
      { id: "inf-laser-rifle-marx-xx-clan", name: "Laser Rifle (Marx XX)", tons: 0.006, availability: [{ from: 2670 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "E", baseRange: 3, damage: 0.26, ammoKg: 0.3, shots: "5", crew: "1", clip: "cells" } },
      { id: "inf-laser-rifle-mauser-iic-clan", name: "Laser Rifle (Mauser IIC)", tons: 0.012, availability: [{ from: 3015 }], infantry: { rating: "F", size: "Small", mode: "Standard", damageType: "E", baseRange: 3, damage: 1.37, inferno: 0.9, ammoKg: 0.3, shots: "6", crew: "1E", clip: "cells" } },
      { id: "inf-needler-rifle-clan", name: "Needler Rifle", tons: 0.001, availability: [{ from: 2200 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", flags: "N", baseRange: 0, damage: 0.23, ammoKg: 0.2, shots: "20", crew: "1", clip: 2 } },
      { id: "inf-needler-rifle-m-g-flechette-clan", name: "Needler Rifle (M&G Flechette)", tons: 0.0015, availability: [{ from: 2325 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", flags: "N", baseRange: 0, damage: 0.11, ammoKg: 0.24, shots: "30", crew: "1", clip: 8 } },
      { id: "inf-pulse-laser-rifle-clan-clan", name: "Pulse Laser Rifle (Clan)", tons: 0.005, availability: [{ from: 2835 }], infantry: { rating: "F", size: "Small", mode: "Standard", damageType: "E", baseRange: 2, damage: 0.33, ammoKg: 0.3, shots: "8/1", crew: "1", clip: "cells" } },
      { id: "inf-rifle-bolt-action-clan", name: "Rifle (Bolt-Action)", tons: 0.003, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.14, ammoKg: 0.06, shots: "5", crew: "1", clip: 1 } },
      { id: "inf-rifle-sniper-clan", name: "Rifle (Sniper)", tons: 0.01, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 2, damage: 0.18, ammoKg: 0.06, shots: "5", crew: "1", clip: 4 } },
      { id: "inf-rifle-zeus-heavy-clan", name: "Rifle (Zeus Heavy)", tons: 0.008, availability: [{ from: 2740 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.22, ammoKg: 0.08, shots: "5", crew: "1", clip: 3 } },
      { id: "inf-auto-shotgun-clan", name: "Auto-Shotgun", tons: 0.005, availability: [{ from: 2200 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.23, ammoKg: 0.27, shots: "12/3", crew: "1", clip: 2 } },
      { id: "inf-shotgun-avenger-ccw-clan", name: "Shotgun (Avenger CCW)", tons: 0.0055, availability: [{ from: 3020 }], infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.33, ammoKg: 0.4, shots: "15/5", crew: "1", clip: 4 } },
      { id: "inf-shotgun-combat-clan", name: "Shotgun (Combat)", tons: 0.0045, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.27, ammoKg: 0.14, shots: "8", crew: "1", clip: 2 } },
      { id: "inf-shotgun-double-barrel-clan", name: "Shotgun (Double-Barrel)", tons: 0.004, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.03, ammoKg: 0.04, shots: "2", crew: "1", clip: 1 } },
      { id: "inf-shotgun-double-barrel-sawed-off-clan", name: "Shotgun (Double-Barrel, Sawed-Off)", tons: 0.003, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.03, ammoKg: 0.04, shots: "2", crew: "1", clip: 1 } },
      { id: "inf-shotgun-pump-action-clan", name: "Shotgun (Pump-Action)", tons: 0.004, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.08, ammoKg: 0.12, shots: "6", crew: "1", clip: 1 } },
      { id: "inf-shotgun-pump-action-sawed-off-clan", name: "Shotgun (Pump-Action, Sawed-Off)", tons: 0.003, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "B", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.08, ammoKg: 0.12, shots: "6", crew: "1", clip: 1 } },
      { id: "inf-auto-pistol-mydron-clan", name: "Auto-Pistol (Mydron)", tons: 0.0015, availability: [{ from: 2612 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.14, ammoKg: 0.14, shots: "20/4", crew: "1", clip: 4 } },
    ],
  },
  {
    defaults: { techBase: "clan", cite: { book: "TechManual", page: 351 }, checked: "page", kind: "weapon", slots: 0, units: ["infantry"] },
    items: [
      { id: "inf-gauss-submachine-gun-clan", name: "Gauss Submachine Gun", tons: 0.0045, availability: [{ from: 3055 }], infantry: { rating: "E", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.45, ammoKg: 0.52, shots: "30/10", crew: "1", clip: 10 } },
      { id: "inf-submachine-gun-clan", name: "Submachine Gun", tons: 0.003, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.25, ammoKg: 0.57, shots: "50/5", crew: "1", clip: 5 } },
      { id: "inf-smg-rorynex-rm-3-xxi-clan", name: "SMG (Rorynex RM-3/XXI)", tons: 0.003, availability: [{ from: 2660 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.2, ammoKg: 0.76, shots: "100/6", crew: "1", clip: 10 } },
      { id: "inf-smg-rugan-clan", name: "SMG (Rugan)", tons: 0.0035, availability: [{ from: 2720 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Standard", damageType: "B", baseRange: 0, damage: 0.2, ammoKg: 0.61, shots: "100/7", crew: "1", clip: 8 } },
      { id: "inf-grenade-clan", name: "Grenade", tons: 0.0006, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Support", damageType: "B", baseRange: 0, damage: 0.48, inferno: 0.19, shots: "1-D", crew: "1", clip: "single-use" } },
      { id: "inf-grenade-micro-clan", name: "Grenade (Micro)", tons: 0.0002, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Support", damageType: "B", baseRange: 0, damage: 0.16, shots: "1-D", crew: "1", clip: "single-use" } },
      { id: "inf-grenade-mini-clan", name: "Grenade (Mini)", tons: 0.00045, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Support", damageType: "B", baseRange: 0, damage: 0.27, inferno: 0.11, shots: "1-D", crew: "1", clip: "single-use" } },
      { id: "inf-aa-weapon-mk-1-light-aa-clan", name: "AA Weapon (Mk. 1 Light AA)", tons: 0.005, availability: [{ from: 2500 }], yearsInferred: true, infantry: { rating: "D", size: "Small", mode: "Support", damageType: "B", flags: "A", baseRange: 1, damage: 0.23, shots: "1-D", crew: "1", clip: "single-use" } },
      { id: "inf-aa-weapon-mk-2-man-portable-aa-clan", name: "AA Weapon (Mk. 2 Man-Portable AA)", tons: 0.035, availability: [{ from: 2510 }], yearsInferred: true, infantry: { rating: "D", size: "Medium", mode: "Support", damageType: "B", flags: "A", baseRange: 2, damage: 0.81, ammoKg: 14, shots: "4", crew: "2", clip: 1000 } },
      { id: "inf-autocannon-bearhunter-super-heavy-clan", name: "Autocannon (Bearhunter Super-Heavy)", tons: 0.04, availability: [{ from: 3062 }], infantry: { rating: "D", size: "Medium", mode: "Support", damageType: "B", flags: "B", baseRange: 0, damage: 2.33, ammoKg: 9, shots: "180/6", crew: "2", clip: 200 } },
      { id: "inf-autocannon-semi-portable-clan", name: "Autocannon (Semi-Portable)", tons: 0.025, availability: [{ from: 2255 }], yearsInferred: true, infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "B", baseRange: 1, damage: 0.77, ammoKg: 8, shots: "200/8", crew: "2", clip: 150 } },
      { id: "inf-flamer-heavy-clan", name: "Flamer (Heavy)", tons: 0.025, availability: [{ from: 2200 }], yearsInferred: true, infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "E", flags: "F", baseRange: 0, damage: 0.79, ammoKg: 2.9, shots: "3", crew: "2", clip: 200 } },
      { id: "inf-flamer-man-portable-clan", name: "Flamer (Man-Portable)", tons: 0.015, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "E", flags: "F", baseRange: 0, damage: 0.55, ammoKg: 8.4, shots: "12", crew: "1E", clip: 2 } },
      { id: "inf-grenade-launcher-clan", name: "Grenade Launcher", tons: 0.005, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Support", damageType: "B", baseRange: 1, damage: 0.81, inferno: 0.34, ammoKg: 4.5, shots: "10", crew: "1", clip: 80 } },
      { id: "inf-grenade-launcher-automatic-clan", name: "Grenade Launcher (Automatic)", tons: 0.012, availability: [{ from: 2200 }], yearsInferred: true, infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "B", baseRange: 1, damage: 1.49, inferno: 0.41, ammoKg: 9, shots: "20/4", crew: "1", clip: 160 } },
      { id: "inf-grenade-launcher-compact-clan", name: "Grenade Launcher (Compact)", tons: 0.003, availability: [{ from: 2200 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Support", damageType: "B", baseRange: 1, damage: 0.16, ammoKg: 0.2, shots: "1", crew: "1", clip: 2 } },
      { id: "inf-grenade-launcher-heavy-auto-clan", name: "Grenade Launcher (Heavy Auto)", tons: 0.02, availability: [{ from: 2900 }], infantry: { rating: "D", size: "Medium", mode: "Support", damageType: "B", baseRange: 1, damage: 1.93, inferno: 0.96, ammoKg: 12, shots: "20/3", crew: "1E", clip: 400 } },
      { id: "inf-machine-gun-light-clan", name: "Machine Gun (Light)", tons: 0.007, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "B", baseRange: 1, damage: 0.49, ammoKg: 2, shots: "45/3", crew: "1", clip: 6 } },
      { id: "inf-machine-gun-portable-clan", name: "Machine Gun (Portable)", tons: 0.0115, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "B", flags: "B", baseRange: 1, damage: 0.65, ammoKg: 3, shots: "75/5", crew: "1E", clip: 10 } },
      { id: "inf-machine-gun-semi-portable-clan", name: "Machine Gun (Semi-Portable)", tons: 0.02, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "B", flags: "B", baseRange: 1, damage: 0.75, ammoKg: 4, shots: "80/4", crew: "2", clip: 10 } },
      { id: "inf-machine-gun-support-clan", name: "Machine Gun (Support)", tons: 0.044, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "B", flags: "B", baseRange: 2, damage: 0.94, ammoKg: 5, shots: "100/5", crew: "2", clip: 50 } },
      { id: "inf-mortar-heavy-clan", name: "Mortar (Heavy)", tons: 0.22, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "B", size: "Medium", mode: "Support", damageType: "B", baseRange: 3, damage: 0.57, inferno: 0.34, ammoKg: 4, shots: "1", crew: "3", clip: 32 } },
      { id: "inf-mortar-light-clan", name: "Mortar (Light)", tons: 0.05, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "B", size: "Medium", mode: "Support", damageType: "B", baseRange: 1, damage: 0.53, inferno: 0.26, ammoKg: 2, shots: "1", crew: "2", clip: 24 } },
      { id: "inf-particle-cannon-semi-portable-clan", name: "Particle Cannon (Semi-Portable)", tons: 0.04, availability: [{ from: 2436 }], yearsInferred: true, infantry: { rating: "D", size: "Medium", mode: "Support", damageType: "E", baseRange: 2, damage: 0.72, ammoKg: 3, shots: "25", crew: "2", clip: "cells" } },
      { id: "inf-particle-cannon-support-clan", name: "Particle Cannon (Support)*", tons: 1.8, availability: [{ from: 2470 }], yearsInferred: true, infantry: { rating: "D", size: "Medium", mode: "Support", damageType: "E", baseRange: 3, damage: 1.58, ammoKg: 25, shots: "150", crew: "5", clip: "cells" } },
      { id: "inf-recoilless-rifle-heavy-clan", name: "Recoilless Rifle (Heavy)", tons: 0.06, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "B", baseRange: 2, damage: 0.57, inferno: 0.34, ammoKg: 4, shots: "1", crew: "3", clip: 40 } },
    ],
  },
  {
    defaults: { techBase: "clan", cite: { book: "TechManual", page: 352 }, checked: "page", kind: "weapon", slots: 0, units: ["infantry"] },
    items: [
      { id: "inf-recoilless-rifle-light-clan", name: "Recoilless Rifle (Light)", tons: 0.008, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Support", damageType: "B", baseRange: 2, damage: 0.48, inferno: 0.19, ammoKg: 0.6, shots: "1", crew: "1E", clip: 20 } },
      { id: "inf-recoilless-rifle-medium-clan", name: "Recoilless Rifle (Medium)", tons: 0.032, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "B", baseRange: 2, damage: 0.53, inferno: 0.26, ammoKg: 2, shots: "1", crew: "2", clip: 30 } },
      { id: "inf-rocket-launcher-law-clan", name: "Rocket Launcher (LAW)", tons: 0.004, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Support", damageType: "M", baseRange: 2, damage: 0.53, shots: "1-D", crew: "1", clip: "single-use" } },
      { id: "inf-rocket-launcher-v-law-clan", name: "Rocket Launcher (V-LAW)", tons: 0.0022, availability: [{ from: 1950 }], yearsInferred: true, infantry: { rating: "C", size: "Small", mode: "Support", damageType: "M", baseRange: 1, damage: 0.48, shots: "1-D", crew: "1", clip: "single-use" } },
      { id: "inf-srm-launcher-standard-two-shot-clan", name: "SRM Launcher (Standard, Two-Shot)", tons: 0.03, availability: [{ from: 2370 }], yearsInferred: true, infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "M", baseRange: 2, damage: 1.14, inferno: 0.68, ammoKg: 20, shots: "2", crew: "1E", clip: 450 } },
      { id: "inf-srm-launcher-heavy-clan", name: "SRM Launcher (Heavy)", tons: 0.02, availability: [{ from: 2370 }], yearsInferred: true, infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "M", baseRange: 2, damage: 0.57, inferno: 0.34, ammoKg: 18, shots: "1", crew: "1E", clip: 500 } },
      { id: "inf-srm-launcher-light-clan", name: "SRM Launcher (Light)", tons: 0.01, availability: [{ from: 2370 }], yearsInferred: true, infantry: { rating: "C", size: "Medium", mode: "Support", damageType: "M", baseRange: 2, damage: 0.57, inferno: 0.34, ammoKg: 9, shots: "2", crew: "1", clip: 300 } },
      { id: "inf-support-laser-clan", name: "Support Laser", tons: 0.072, availability: [{ from: 2380 }], yearsInferred: true, infantry: { rating: "D", size: "Medium", mode: "Support", damageType: "E", baseRange: 3, damage: 0.84, ammoKg: 3, shots: "15", crew: "2", clip: "cells" } },
      { id: "inf-support-laser-er-clan-clan", name: "Support Laser (ER, Clan)", tons: 0.1, availability: [{ from: 2825 }], infantry: { rating: "F", size: "Medium", mode: "Support", damageType: "E", baseRange: 4, damage: 1.05, ammoKg: 3, shots: "10", crew: "2", clip: "cells" } },
      { id: "inf-support-laser-er-heavy-clan-clan", name: "Support Laser (ER Heavy, Clan)", tons: 0.24, availability: [{ from: 2827 }], infantry: { rating: "F", size: "Medium", mode: "Support", damageType: "E", baseRange: 7, damage: 1.26, ammoKg: 3, shots: "7", crew: "3", clip: "cells" } },
      { id: "inf-support-laser-er-semi-portable-clan", name: "Support Laser (ER, Semi-Portable)", tons: 0.025, availability: [{ from: 3060 }], infantry: { rating: "F", size: "Medium", mode: "Support", damageType: "E", baseRange: 3, damage: 0.7, ammoKg: 3, shots: "15", crew: "2", clip: "cells" } },
      { id: "inf-support-laser-heavy-clan", name: "Support Laser (Heavy)", tons: 0.3, availability: [{ from: 2405 }], yearsInferred: true, infantry: { rating: "D", size: "Medium", mode: "Support", damageType: "E", baseRange: 5, damage: 1.47, ammoKg: 3, shots: "7", crew: "3", clip: "cells" } },
      { id: "inf-support-laser-heavy-semi-portable-clan", name: "Support Laser (Heavy, Semi-Portable)", tons: 0.15, availability: [{ from: 3061 }], infantry: { rating: "F", size: "Medium", mode: "Support", damageType: "E", baseRange: 3, damage: 1.05, ammoKg: 3, shots: "10", crew: "3", clip: "cells" } },
      { id: "inf-support-laser-semi-portable-clan", name: "Support Laser (Semi-Portable)", tons: 0.04, availability: [{ from: 2400 }], yearsInferred: true, infantry: { rating: "D", size: "Medium", mode: "Support", damageType: "E", baseRange: 3, damage: 0.61, ammoKg: 3, shots: "21", crew: "2", clip: "cells" } },
      { id: "inf-support-laser-ultra-heavy-clan", name: "Support Laser (Ultra-Heavy)", tons: 0.25, availability: [{ from: 3062 }], infantry: { rating: "F", size: "Medium", mode: "Support", damageType: "E", baseRange: 5, damage: 1.72, ammoKg: 3, shots: "5", crew: "4", clip: "cells" } },
      { id: "inf-support-pulse-laser-clan", name: "Support Pulse Laser", tons: 0.15, availability: [{ from: 2610 }], yearsInferred: true, infantry: { rating: "E", size: "Medium", mode: "Support", damageType: "E", flags: "B", baseRange: 3, damage: 0.81, ammoKg: 3, shots: "21/4", crew: "2", clip: "cells" } },
      { id: "inf-support-pulse-laser-heavy-clan", name: "Support Pulse Laser (Heavy)", tons: 0.3, availability: [{ from: 2615 }], yearsInferred: true, infantry: { rating: "E", size: "Medium", mode: "Support", damageType: "E", flags: "B", baseRange: 4, damage: 0.98, ammoKg: 3, shots: "18/3", crew: "4", clip: "cells" } },
      { id: "inf-support-pulse-laser-semi-portable-clan", name: "Support Pulse Laser (Semi-Portable)", tons: 0.04, availability: [{ from: 3059 }], infantry: { rating: "F", size: "Medium", mode: "Support", damageType: "E", baseRange: 2, damage: 0.55, ammoKg: 3, shots: "25/2", crew: "2", clip: "cells" } },
    ],
  },
  {
    // Combat vehicle turret (TechManual, Combat Vehicle construction printed p.98; cost "5,000 x Turret Tonnage", structural cost table printed
    // p.279). A turret weighs a tenth of what is mounted in it, up to the half ton (formula "turret-tons"): what is mounted in it is every mount
    // whose `linkedTo` is the turret mount's id, so a turret is one mount that holds others. It takes no item slot (it is a location, not an
    // item). The book prints no introduction year, only ratings, so the span is a floor marked inferred. The vehicle records do not exist yet; the
    // mechanism is exercised on the formula.
    defaults: { kind: "other", cite: { book: "TechManual", page: 98 }, checked: "page", tons: "turret-tons", slots: 0, availability: [{ from: 1950 }], yearsInferred: true, units: ["vehicle"] },
    items: [
      { id: "turret-is", pod: false, podCite: { book: TO, page: 87 }, name: "Turret", techBase: "inner-sphere" },
      { id: "turret-clan", pod: false, podCite: { book: TO, page: 87 }, name: "Turret", techBase: "clan" },
    ],
  },
  {
    // The other turrets (TO:AUE printed p. 223 construction data, rules p. 159 and 160, read against the page images): weight is the turret equipment
    // tonnage over 10 ("TE / 10"), which is the vehicle turret's rule, so the rows use the same formula and the same `linkedTo` mechanism; the book
    // prints no rounding for these, so the half-ton rounding of the combat vehicle turret (TechManual p. 98) is taken (a doubt for the book panel).
    // The BattleMech turrets take 1 slot, the one for the turret mechanism (p. 159); vehicle turrets none ("0*"). The sponson turret's weight and cost
    // are for the two sponsons together. Prototype ("P") years only: nothing later is printed, so the span starts there. Experimental (pp. 159, 160).
    defaults: { kind: "other", cite: { book: TO, page: 223 }, playCite: { book: TO, page: 159 }, checked: "page", tons: "turret-tons", slots: 0, rulesLevel: "experimental" },
    items: [
      { id: "battlemech-turret-shoulder-is", name: "BattleMech Turret (Shoulder)", techBase: "inner-sphere", slots: 1, availability: [{ from: 2450 }], units: ["mech", "industrialmech"] },
      { id: "battlemech-turret-shoulder-clan", name: "BattleMech Turret (Shoulder)", techBase: "clan", slots: 1, availability: [{ from: 2450 }], units: ["mech", "industrialmech"] },
      { id: "battlemech-turret-head-is", editions: { "master-rules-revised": { locations: ["CT"] } }, name: "BattleMech Turret (Head)", techBase: "inner-sphere", slots: 1, availability: [{ from: 3055 }], locations: ["HD"], units: ["mech", "industrialmech"] },
      { id: "battlemech-turret-quad-is", name: "BattleMech Turret (Quad)", techBase: "inner-sphere", slots: 1, availability: [{ from: 2320 }], units: ["mech", "industrialmech"] },
      { id: "battlemech-turret-quad-clan", name: "BattleMech Turret (Quad)", techBase: "clan", slots: 1, availability: [{ from: 2320 }], units: ["mech", "industrialmech"] },
      { id: "dual-turret-is", name: "Dual Turret (Vehicular)", techBase: "inner-sphere", availability: [{ from: 1950 }], playCite: { book: TO, page: 159 }, yearsInferred: true, units: ["vehicle"] },
      { id: "dual-turret-clan", name: "Dual Turret (Vehicular)", techBase: "clan", availability: [{ from: 1950 }], yearsInferred: true, units: ["vehicle"] },
      { id: "sponson-turret-is", name: "Sponson Turret (Vehicular)", techBase: "inner-sphere", availability: [{ from: 1950 }], playCite: { book: TO, page: 160 }, yearsInferred: true, units: ["vehicle"] },
      { id: "sponson-turret-clan", name: "Sponson Turret (Vehicular)", techBase: "clan", availability: [{ from: 1950 }], playCite: { book: TO, page: 160 }, yearsInferred: true, units: ["vehicle"] },
      { id: "vtol-chin-turret-is", name: "VTOL Chin Turret", techBase: "inner-sphere", availability: [{ from: 1950 }], playCite: { book: TO, page: 160 }, yearsInferred: true, units: ["vehicle"] },
      { id: "vtol-chin-turret-clan", name: "VTOL Chin Turret", techBase: "clan", availability: [{ from: 1950 }], playCite: { book: TO, page: 160 }, yearsInferred: true, units: ["vehicle"] },
    ],
  },
  {
    // Armored components and the armored motive system (TO:AUE printed p. 95 rules, p. 217 construction data, read against the page images). An armored
    // component is one mount linked to the item it armors: half a ton for each of that item's slots, at least half a ton (the cockpit a ton, once:
    // rules/formulas.ts `armorsCockpit`), no slot of its own, 150,000 C-bills for each slot armored. Prototype ("P") years only (3061 for both tech
    // bases; the motive system 3071 Inner Sphere and 3057 Clan). Experimental. Ammunition bins, CASE and "roll again" items cannot be armored (p. 95).
    defaults: { kind: "other", cite: { book: TO, page: 217 }, playCite: { book: TO, page: 95 }, checked: "page", slots: 0, rulesLevel: "experimental" },
    items: [
      { id: "armored-component-is", name: "Armored Component", techBase: "inner-sphere", tons: "armored-component-tons", availability: [{ from: 3061 }], units: ["mech", "industrialmech"] },
      { id: "armored-component-clan", name: "Armored Component", techBase: "clan", tons: "armored-component-tons", availability: [{ from: 3061 }], units: ["mech", "industrialmech"] },
      // The armored motive system is named by TO:AUE p. 87 as an item that cannot be a pod, and p. 94 says it cannot be pod-mounted (read against the page images), so it is a base part only.
      { id: "armored-motive-system-is", pod: false, podCite: { book: TO, page: 87 }, name: "Armored Motive System", techBase: "inner-sphere", tons: "armored-motive-is", availability: [{ from: 3071 }], units: ["vehicle"] },
      { id: "armored-motive-system-clan", pod: false, podCite: { book: TO, page: 87 }, name: "Armored Motive System", techBase: "clan", tons: "armored-motive-clan", availability: [{ from: 3057 }], units: ["vehicle"] },
    ],
  },
  {
    // Modular armor (TO:AUE printed p. 217 construction data and p. 92 armor table, rules p. 93, read against the page images): one ton, one slot, 10,000 C-bills, 10 armor points
    // (MODULAR_ARMOR in data/chassis.ts). Prototype ("P") years 3072 (Inner Sphere) and 3074 (Clan) are the Universal Technology Advancement Table's prototype dates; its
    // production is about 3096 for both (IO:AE printed p. 29). Experimental. The table's F column prints 2 slots on a fighter, the armor table 1: the armor table is followed.
    defaults: { kind: "other", cite: { book: TO, page: 217 }, playCite: { book: TO, page: 93 }, checked: "page", tons: 1, slots: 1, rulesLevel: "experimental", units: ["vehicle", "aero"] },
    items: [
      { id: "modular-armor-is", name: "Modular Armor", techBase: "inner-sphere", availability: [{ from: 3096 }], prototypeYear: 3072 },
      { id: "modular-armor-clan", name: "Modular Armor", techBase: "clan", availability: [{ from: 3096 }], prototypeYear: 3074 },
    ],
  },
  {
    // Satellite imagers and the VTOL mast mount (TO:AUE printed p. 223 construction data, p. 222 play table, rules pp. 151 and 162, read against the
    // page images). Imagers: type E, Advanced, one slot on a combat vehicle, fighter, small craft, DropShip, ship or building (the hyperspectral
    // imager's support vehicle column prints 2, a note); a footprint of 1* on vehicles and buildings means the rules decide (p. 151). "ES" dates are
    // written as 2200 and marked inferred (weapons.ts); the hyperspectral's 3055 is a prototype year only. The mast mount takes no slot (0*).
    defaults: { kind: "other", cite: { book: TO, page: 223 }, playCite: { book: TO, page: 222 }, checked: "page", slots: 1, rulesLevel: "advanced", type: "E" },
    items: [
      { id: "hi-res-imager-is", name: "Hi-Res Imager", techBase: "inner-sphere", tons: 2.5, availability: [{ from: 2200 }], yearsInferred: true, units: ["vehicle", "aero", "smallcraft", "dropship", "ship", "building"] },
      { id: "hi-res-imager-clan", name: "Hi-Res Imager", techBase: "clan", tons: 2.5, availability: [{ from: 2200 }], yearsInferred: true, units: ["vehicle", "aero", "smallcraft", "dropship", "ship", "building"] },
      { id: "hyperspectral-imager-is", name: "Hyperspectral Imager", techBase: "inner-sphere", tons: 7.5, availability: [{ from: 3055 }], units: ["vehicle", "aero", "smallcraft", "dropship", "ship", "building"], by: { vehicle: { slots: 1, note: "Support vehicle: 2 slots" } } },
      { id: "infrared-imager-is", name: "Infrared Imager", techBase: "inner-sphere", tons: 5, availability: [{ from: 2200 }], yearsInferred: true, units: ["vehicle", "aero", "smallcraft", "dropship", "ship", "building"] },
      { id: "infrared-imager-clan", name: "Infrared Imager", techBase: "clan", tons: 5, availability: [{ from: 2200 }], yearsInferred: true, units: ["vehicle", "aero", "smallcraft", "dropship", "ship", "building"] },
      { id: "vtol-mast-mount-is", name: "VTOL Mast Mount", techBase: "inner-sphere", tons: 0.5, slots: 0, type: "PE", availability: [{ from: 1950 }], playCite: { book: TO, page: 222 }, yearsInferred: true, units: ["vehicle"] },
      { id: "vtol-mast-mount-clan", name: "VTOL Mast Mount", techBase: "clan", tons: 0.5, slots: 0, type: "PE", availability: [{ from: 1950 }], yearsInferred: true, units: ["vehicle"] },
    ],
  },
  {
    // Combat vehicle chassis modifications (TO:AUE printed p. 219 construction data, p. 218 play table, rules pp. 114-115): no slot ("0*"), type PE, B/B-B-B,
    // 2470 for both tech bases, Advanced. The flotation hull weighs nothing and multiplies the vehicle's final cost by 1.25 (data/vehicle.ts VEHICLE_CHASSIS_COST);
    // limited amphibious weighs the vehicle's tonnage over 25 and fully amphibious over 10, each up to the half ton, at 10,000 a ton. The dune buggy weighs nothing and
    // costs 10 x tonnage x tonnage; the sealing weighs a tenth, up to the half ton, and multiplies the final cost by 1.25 as the flotation hull does. Which motive types may
    // carry each is the vehicle check's (rules/vehicle/checks.ts).
    defaults: { kind: "other", cite: { book: TO, page: 219 }, playCite: { book: TO, page: 218 }, checked: "page", slots: 0, type: "PE", availability: [{ from: 2470 }], rulesLevel: "advanced", units: ["vehicle"] },
    items: [
      { id: "flotation-hull-is", name: "Flotation Hull", techBase: "inner-sphere", tons: 0 },
      { id: "flotation-hull-clan", name: "Flotation Hull", techBase: "clan", tons: 0 },
      { id: "limited-amphibious-is", name: "Limited Amphibious", techBase: "inner-sphere", tons: "limited-amphibious-tons" },
      { id: "limited-amphibious-clan", name: "Limited Amphibious", techBase: "clan", tons: "limited-amphibious-tons" },
      { id: "fully-amphibious-is", name: "Fully Amphibious", techBase: "inner-sphere", tons: "tenth-tons" },
      { id: "fully-amphibious-clan", name: "Fully Amphibious", techBase: "clan", tons: "tenth-tons" },
      { id: "dune-buggy-is", name: "Dune Buggy", techBase: "inner-sphere", tons: 0 },
      { id: "dune-buggy-clan", name: "Dune Buggy", techBase: "clan", tons: 0 },
      { id: "vacuum-sealing-is", name: "Environmental (Vacuum) Sealing", aliases: ["Enviro (Vacuum) Sealing"], techBase: "inner-sphere", tons: "tenth-tons" },
      { id: "vacuum-sealing-clan", name: "Environmental (Vacuum) Sealing", aliases: ["Enviro (Vacuum) Sealing"], techBase: "clan", tons: "tenth-tons" },
    ],
  },
  {
    // The drone carrier control system (TO:AUE printed p. 219 construction data, p. 218 play table, rules pp. 116-117): 2 tons and half a ton for each drone it
    // controls, one slot on a combat or support vehicle and none on the larger craft, C/E-F-F, "ES" for both tech bases (written as 2200), Advanced, 10,000 a ton.
    defaults: { kind: "other", cite: { book: TO, page: 219 }, playCite: { book: TO, page: 117 }, checked: "page", tons: "drone-carrier-tons", slots: 1, type: "E", availability: [{ from: 2200 }], yearsInferred: true, rulesLevel: "advanced", amount: { unit: "drones", min: 1, step: 1 }, units: ["vehicle", "smallcraft", "dropship", "ship", "building"], by: { smallcraft: { slots: 0 }, dropship: { slots: 0 }, ship: { slots: 0 }, building: { slots: 0 } } },
    items: [
      { id: "drone-carrier-control-system-is", name: "Drone Carrier Control System", techBase: "inner-sphere" },
      { id: "drone-carrier-control-system-clan", name: "Drone Carrier Control System", techBase: "clan" },
    ],
  },
  {
    // The combat vehicle escape pod (TO:AUE printed p. 219 construction data, p. 218 play table, rules pp. 120-121): Inner Sphere, D/X-X-E, 4 tons, one slot,
    // 10,000 C-bills, one-shot, at most one and in the rear (p. 120), Experimental. The table prints a prototype year only (3038P); production is 3079 by
    // Interstellar Operations: Alternate Eras' Universal Technology Advancement Table (printed p. 34).
    defaults: { kind: "other", cite: { book: TO, page: 219 }, playCite: { book: TO, page: 121 }, checked: "page", rulesLevel: "experimental", units: ["vehicle"] },
    items: [
      { id: "combat-vehicle-escape-pod-is", name: "Combat Vehicle Escape Pod", aliases: ["CVEP"], techBase: "inner-sphere", tons: 4, slots: 1, type: "PE, OS", availability: [{ from: 3079 }], prototypeYear: 3038 },
    ],
  },
  {
    // The trailer hitch (TechManual p. 98): a tracked or wheeled combat vehicle built as a tractor or a trailer has a hitch in its front, its rear or both, at no
    // weight and one slot each. The book prints no price and no date: the vehicles' own date is taken (1950, as the turret's).
    defaults: { kind: "other", cite: { book: "TechManual", page: 98 }, checked: "page", tons: 0, slots: 1, availability: [{ from: 1950 }], yearsInferred: true, units: ["vehicle"] },
    items: [
      { id: "trailer-hitch-is", name: "Trailer Hitch", aliases: ["Hitch"], techBase: "inner-sphere" },
      { id: "trailer-hitch-clan", name: "Trailer Hitch", aliases: ["Hitch"], techBase: "clan" },
    ],
  },
  {
    // The smart robotic control system (IO:AE printed p. 215 construction data; rules pp. 134-135, read against the page images): Advanced, C/E-X-F, no slot,
    // 5,000 + 10,000 x its weight; it weighs 5 percent of a 'Mech's, combat vehicle's or fighter's tonnage, up to the half ton, and nothing under 10 tons
    // (the Smart Robotic Control Systems Table, p. 135). Dates: the table's Latest Intro Date, 3067 (Inner Sphere) and "ES" (Clan, written as 2200). The
    // Its game rules (robotic units, pp. 128-153) are not played here.
    defaults: { kind: "other", cite: { book: IO, page: 215 }, playCite: { book: IO, page: 134 }, checked: "page", tons: "srcs-tons", slots: 0, rulesLevel: "advanced", units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship", "ship"] },
    items: [
      { id: "smart-robotic-control-system-is", name: "Smart Robotic Control System", aliases: ["SRCS"], techBase: "inner-sphere", availability: [{ from: 3067 }] },
      { id: "smart-robotic-control-system-clan", name: "Smart Robotic Control System", aliases: ["SRCS"], techBase: "clan", availability: [{ from: 2200 }], yearsInferred: true },
    ],
  },
  {
    // The improved smart robotic control systems (IO:AE rules pp. 134-136, tables p. 135, construction data p. 215, dates p. 34; read against the page images): the plain
    // system with 2 percent more, and the shielded aerospace one with 1 percent more. Shielded dates: the Terran Hegemony's 2755 to its loss (2780; Clans about 2850), and
    // the Word of Blake's recovery of 3077 (the construction table's latest introduction date is 3089).
    defaults: { kind: "other", cite: { book: IO, page: 215 }, playCite: { book: IO, page: 135 }, checked: "page", slots: 0 },
    items: [
      { id: "improved-smart-robotic-control-system-is", name: "Improved Smart Robotic Control System", aliases: ["Improved SRCS"], techBase: "inner-sphere", availability: [{ from: 3067 }], tons: "improved-srcs-tons", rulesLevel: "advanced", units: ["mech", "vehicle", "aero", "smallcraft", "dropship", "ship"] },
      { id: "improved-smart-robotic-control-system-clan", name: "Improved Smart Robotic Control System", aliases: ["Improved SRCS"], techBase: "clan", availability: [{ from: 2200 }], yearsInferred: true, tons: "improved-srcs-tons", rulesLevel: "advanced", units: ["mech", "vehicle", "aero", "smallcraft", "dropship", "ship"] },
      { id: "improved-shielded-aerospace-srcs-is", name: "Improved Shielded Aerospace SRCS", aliases: ["Improved Shielded SRCS"], techBase: "inner-sphere", availability: [{ from: 2755, to: 2780 }, { from: 3077 }], tons: "improved-shielded-srcs-tons", rulesLevel: "experimental", units: ["aero", "smallcraft", "ship"] },
      { id: "improved-shielded-aerospace-srcs-clan", name: "Improved Shielded Aerospace SRCS", aliases: ["Improved Shielded SRCS"], techBase: "clan", availability: [{ from: 2755, to: 2850 }], tons: "improved-shielded-srcs-tons", rulesLevel: "experimental", units: ["aero", "smallcraft", "ship"] },
    ],
  },
  {
    // The drone control systems and the self-destruct system of the Space Defense System (IO:AE rules pp. 136-139 and 141-142, construction data p. 215, dates p. 34; read
    // against the page images): Inner Sphere, Experimental, for small craft, DropShips, WarShips and space stations. Their crew quarters are entered as quarters.
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: IO, page: 215 }, checked: "page", slots: 0, rulesLevel: "experimental", units: ["smallcraft", "dropship", "ship"] },
    items: [
      { id: "sds-drone-control-system-is", name: "SDS (Caspar) Drone Control System", aliases: ["Caspar Drone Control System"], availability: [{ from: 2695, to: 2780 }], tons: "sds-control-tons", playCite: { book: IO, page: 136 } },
      { id: "improved-sds-drone-control-system-is", name: "Improved SDS (Caspar) Drone Control System", aliases: ["Improved Caspar Drone Control System"], availability: [{ from: 2695, to: 2780 }], tons: "improved-sds-control-tons", playCite: { book: IO, page: 137 } },
      { id: "caspar-ii-control-system-is", name: "Caspar II Advanced Smart Robotic Control System", aliases: ["Caspar II"], availability: [{ from: 3064, to: 3078 }, { from: 3082 }], tons: "caspar-ii-tons", playCite: { book: IO, page: 138 } },
      { id: "improved-caspar-ii-control-system-is", name: "Improved Caspar II Advanced Smart Robotic Control System", aliases: ["Improved Caspar II"], availability: [{ from: 3064, to: 3078 }, { from: 3082 }], tons: "improved-caspar-ii-tons", playCite: { book: IO, page: 139 } },
      { id: "sds-self-destruct-system-is", name: "SDS Self-Destruct System", aliases: ["SDS Self-Destruct"], availability: [{ from: 2695, to: 2780 }], tons: "sds-self-destruct-tons", playCite: { book: IO, page: 141 } },
    ],
  },
  {
    // The tactical computers that direct drones (Interstellar Operations: Alternate Eras: rules pp. 139-141, construction table p. 215, read against
    // the page images): Inner Sphere, Experimental, no critical slot. Their weight takes the number of drones directed (the mount's amount). The rules
    // text gives them to DropShips, WarShips and space stations; the table marks DropShips NA, and the text is followed. The table prints "IS/Clan"
    // for the autonomous one but no Clan date, and the text says Inner Sphere. The crew they ask for is not counted.
    defaults: { kind: "other", techBase: "inner-sphere", cite: { book: IO, page: 215 }, checked: "page", slots: 0, rulesLevel: "experimental", units: ["dropship", "ship"] },
    items: [
      { id: "autonomous-tactical-analysis-computer-is", name: "Autonomous Tactical Analysis Computer (ATAC)", aliases: ["ATAC"], availability: [{ from: 2705, to: 2780 }], tons: "atac-tons", amount: { unit: "drones", min: 0, step: 1 }, playCite: { book: IO, page: 139 } },
      { id: "direct-tactical-analysis-control-system-is", name: "Direct Tactical Analysis Control (DTAC) System", aliases: ["DTAC"], availability: [{ from: 3072, to: 3078 }, { from: 3082 }], tons: "dtac-tons", amount: { unit: "drones", min: 0, step: 1 }, playCite: { book: IO, page: 140 } },
    ],
  },
  {
    // Support vehicle chassis modifications and fire control as MegaMek's combat vehicle files list them (owner ruling, 2026-12-07: keep them on the vehicle and let
    // the check report them). Under the book they are a support vehicle's (TechManual p. 122, Chassis Modifications Table; fire control p. 217), where they change
    // the chassis weight and cost rather than weigh anything of their own; a combat vehicle has no rule for them, so here they weigh nothing, have no slot and no
    // price, and the vehicle check reports them. Dates: the support vehicles' own (1950, inferred, as the turret's).
    defaults: { kind: "other", cite: { book: "TechManual", page: 122 }, checked: "page", tons: 0, slots: 0, availability: [{ from: 1950 }], yearsInferred: true, units: ["vehicle"] },
    items: [
      { id: "off-road-chassis-is", name: "Off-Road Chassis Modification", aliases: ["Off-Road"], techBase: "inner-sphere" },
      { id: "off-road-chassis-clan", name: "Off-Road Chassis Modification", aliases: ["Off-Road"], techBase: "clan" },
      { id: "armored-chassis-is", name: "Armored Chassis Modification", aliases: ["Armored Chassis"], techBase: "inner-sphere" },
      { id: "armored-chassis-clan", name: "Armored Chassis Modification", aliases: ["Armored Chassis"], techBase: "clan" },
      { id: "advanced-fire-control-is", name: "Advanced Fire Control", techBase: "inner-sphere", cite: { book: "TechManual", page: 217 } },
      { id: "advanced-fire-control-clan", name: "Advanced Fire Control", techBase: "clan", cite: { book: "TechManual", page: 217 } },
    ],
  },
  {
    // Vehicular jump jets (TO:AUE rules pp. 160-161, construction data p. 223, read against the page images): Experimental, combat and support vehicles, either tech base
    // (E/E-X-F). Each jet weighs what a 'Mech's jump jet of the vehicle's weight does (TechManual p. 51, formula `vehicle-jump-tons`) and all of them take one slot, in the
    // body (p. 160); a jet is a Jump MP. Introduced 2650; extinct in the Inner Sphere 2840, kept by the Clans (p. 161). Price 200 x tons x Jump MP squared (p. 223 note, data/cost.ts).
    // Hover, wheeled, tracked and WiGE vehicles only, no more jets than Cruise MP, no heat sinks for them, no sponsons with them (p. 160): the vehicle check's. MegaMek writes a line a jet.
    defaults: { kind: "other", cite: { book: TO, page: 160 }, checked: "page", tons: "vehicle-jump-tons", slots: 1, amount: { unit: "jets", min: 1, step: 1 }, rulesLevel: "experimental", units: ["vehicle"] },
    items: [
      { id: "vehicular-jump-jets-is", name: "Vehicular Jump Jets", aliases: ["VehicleJumpJet", "Vehicle Jump Jet", "Vehicular Jump Jet"], techBase: "inner-sphere", availability: [{ from: 2650, to: 2840 }] },
      { id: "vehicular-jump-jets-clan", name: "Vehicular Jump Jets", aliases: ["VehicleJumpJet", "Vehicle Jump Jet", "Vehicular Jump Jet"], techBase: "clan", availability: [{ from: 2650 }] },
    ],
  },
  {
    // Reusable vehicular drop chutes (TO:AUE printed p. 223 construction data, p. 222 play table, rules pp. 160-161, read against the page images; book panel
    // ruling). A chute that is not reusable adds no tonnage and no slot to the unit (p. 160: it rides as strapped-on cargo), so it has no row. A reusable one is mounted
    // equipment: the chosen chute's own weight (2, 2 or 2.2 tons) plus half a ton, up to the half ton, so 2.5, 2.5 and 3 tons, and twice its price (2,000, 6,000 and
    // 10,000); 2 slots on a 'Mech (torsos), 1 on a ProtoMech (body) and combat vehicle (rear), 2 on a support vehicle; introduced 2353; Advanced (p. 161). Only wheeled,
    // tracked, hover and WiGE vehicles may use one, none over 100 tons (p. 160); the vehicle check says so. Battle armor chutes are not catalog items.
    defaults: { kind: "other", cite: { book: TO, page: 223 }, playCite: { book: TO, page: 222 }, checked: "page", slots: 2, availability: [{ from: 2353 }], rulesLevel: "advanced", units: ["mech", "industrialmech", "protomech", "vehicle"], locations: ["CT", "LT", "RT"], by: { protomech: { slots: 1 }, vehicle: { slots: 1, note: "Support vehicle: 2 slots" } } },
    items: [
      { id: "reusable-vdc-standard-is", name: "Reusable VDC (Standard)", aliases: ["Reusable Vehicular DropChute"], techBase: "inner-sphere", tons: 2.5 },
      { id: "reusable-vdc-standard-clan", name: "Reusable VDC (Standard)", aliases: ["Reusable Vehicular DropChute"], techBase: "clan", tons: 2.5 },
      { id: "reusable-vdc-camouflage-is", name: "Reusable VDC (Camouflage)", techBase: "inner-sphere", tons: 2.5 },
      { id: "reusable-vdc-camouflage-clan", name: "Reusable VDC (Camouflage)", techBase: "clan", tons: 2.5 },
      { id: "reusable-vdc-stealth-is", name: "Reusable VDC (Stealth)", techBase: "inner-sphere", tons: 3, availability: [{ from: 2355 }] },
      { id: "reusable-vdc-stealth-clan", name: "Reusable VDC (Stealth)", techBase: "clan", tons: 3, availability: [{ from: 2355 }] },
    ],
  },
  // Aerospace and ship items from the Industrial Equipment table (TechManual, printed p. 344, read against the page image; item entries on pp. 209
  // and 227; dates from the Industrial Equipment cost table, printed p. 293: both "PS / -", so the Clan rows take the Inner Sphere year and are
  // marked inferred). The bay door weighs nothing and takes no space on a small craft or DropShip ("0*": the construction rules, p. 209, say how
  // many a unit needs and may have). The look-down radar weighs 5 tons and takes no weapon slot on a fighter, small craft or DropShip.
  {
    defaults: { kind: "other", cite: { book: "TechManual", page: 344 }, checked: "page", slots: 0, availability: [{ from: 1950 }] },
    items: [
      { id: "bay-door-is", name: "Bay Door", techBase: "inner-sphere", tons: 0, units: ["vehicle", "smallcraft", "dropship"] },
      { id: "bay-door-clan", name: "Bay Door", techBase: "clan", tons: 0, units: ["vehicle", "smallcraft", "dropship"], yearsInferred: true },
      { id: "look-down-radar-is", name: "Look-Down Radar", techBase: "inner-sphere", tons: 5, units: ["vehicle", "aero", "smallcraft", "dropship", "ship", "building"], by: { vehicle: { slots: 1 }, aero: { slots: 1 }, smallcraft: { slots: 1 }, dropship: { slots: 1 }, ship: { slots: 1 }, building: { slots: 1 } } },
      { id: "look-down-radar-clan", name: "Look-Down Radar", techBase: "clan", tons: 5, yearsInferred: true, units: ["vehicle", "aero", "smallcraft", "dropship", "ship", "building"], by: { vehicle: { slots: 1 }, aero: { slots: 1 }, smallcraft: { slots: 1 }, dropship: { slots: 1 }, ship: { slots: 1 }, building: { slots: 1 } } },
    ],
  },
  // Transport bays (TechManual printed p. 239, Industrial Equipment table pp. 344-345, read against the page images; the bay entries pp. 239-240): a Support Vehicle gives a
  // slot to each distinct kind of bay (p. 239). A cubicle weighs what the table prints for one cubicle (a ProtoMech bay holds five); an infantry or battle armor bay what it
  // prints for its troopers; an infantry compartment (and a cargo bay, above) is chosen by weight. Dates are the cost table's "Introduced" column (printed pp. 293-294; "PS" is
  // 1950, "ES" 2200); the Clan rows take the Inner Sphere year and are marked inferred, except where that table prints a Clan year. Prices are in data/cost.ts.
  {
    defaults: { kind: "other", cite: { book: "TechManual", page: 239 }, checked: "page", slots: 1, units: ["vehicle"], aliases: [] },
    items: [
      ...(["inner-sphere", "clan"] as const).flatMap((techBase) => {
        const suffix = techBase === "clan" ? "clan" : "is";
        const inferred = techBase === "clan" ? { yearsInferred: true as const } : {};
        const row = (stem: string, name: string, tons: number | string, from: number, extra: Record<string, unknown> = {}) => ({ id: `${stem}-${suffix}`, name, techBase, tons, availability: [{ from }], ...inferred, ...extra });
        return [
          row("bay-vehicle-light", "Transport Bay, Light Vehicle (Cubicle)", 50, 2200),
          row("bay-vehicle-heavy", "Transport Bay, Heavy Vehicle (Cubicle)", 100, 2200),
          row("bay-vehicle-super-heavy", "Transport Bay, Super-Heavy Vehicle (Cubicle)", 200, 2200),
          row("bay-mech", "Transport Bay, 'Mech (Cubicle)", 150, 2470),
          row("bay-fighter", "Transport Bay, Fighter (Cubicle)", 150, 2050),
          row("bay-small-craft", "Transport Bay, Small Craft (Cubicle)", 200, 2050),
          row("bay-infantry-foot", "Transport Bay, Infantry (Foot)", 5, 1950),
          row("bay-infantry-jump", "Transport Bay, Infantry (Jump)", 6, 1950),
          row("bay-infantry-motorized", "Transport Bay, Infantry (Motorized)", 7, 1950),
          row("bay-infantry-mechanized", "Transport Bay, Infantry (Mechanized)", 8, 1950),
          row("compartment-infantry", "Infantry Compartment", "chosen-tons", 1950, { amount: { unit: "tons", min: 0.5, step: 0.5 } }),
          // The vehicular sprayer (Industrial Equipment table, printed p. 344, read against the page image: 0.015 ton and 1 slot on a Support Vehicle, Combat Vehicles too; the 'Mech's weighs half a ton).
          row("sprayer-vehicular", "Sprayer (Vehicular)", 0.015, 1950, { heat: 0, range: [0, 0, 0, 1], needs: "liquid-cargo", cite: { book: "TechManual", page: 344 } }),
          ...(techBase === "clan"
            ? [row("bay-protomech", "Transport Bay, ProtoMech (Five Cubicles)", 50, 3066), row("bay-battle-armor-5", "Transport Bay, Battle Armor (Clan, 5 Troopers)", 10, 2868, { aliases: [] })]
            : [row("bay-battle-armor-4", "Transport Bay, Battle Armor (4 Troopers)", 8, 3050), row("bay-battle-armor-6", "Transport Bay, Battle Armor (6 Troopers)", 12, 3050)]),
        ];
      }),
    ],
  },
  // Vehicle fittings (Industrial Equipment table, TechManual printed p. 344; cost, availability and dates pp. 292-293; entries pp. 216-217, 245 and 247; all read
  // against the page images). The books print one date for both tech bases, so the Clan rows are marked inferred. The limits are rules/vehicle-fittings.ts.
  // The external stores hardpoint (Support Vehicle column only; fixed-wing ones, p. 217) and the vehicle manipulator (CV and SV columns; the table's "ES"
  // date is taken, though p. 245 says circa 2000). The refueling drogue and the standard fluid suction system need liquid or refrigerated cargo (p. 247); the
  // suction system's 'Mech column prints a slot but p. 247 bars BattleMechs, so it is an IndustrialMech's.
  ...(["inner-sphere", "clan"] as const).map((techBase): EquipmentGroup => {
    const suffix = techBase === "clan" ? "clan" : "is";
    const inferred = techBase === "clan" ? { yearsInferred: true as const } : {};
    return {
      defaults: { kind: "other", techBase, cite: { book: "TechManual", page: 344 }, checked: "page", slots: 1, ...inferred },
      items: [
        { id: `external-stores-hardpoint-${suffix}`, name: "External Stores Hardpoint", aliases: ["Bomb Hardpoint"], tons: 0.2, availability: [{ from: 1950 }], units: ["vehicle"] },
        { id: `manipulator-${suffix}`, name: "Manipulator (Vehicle)", tons: 0.01, availability: [{ from: 2200 }], units: ["vehicle"] },
        { id: `refueling-drogue-${suffix}`, name: "Refueling Drogue", tons: 1, availability: [{ from: 1950 }], needs: "liquid-cargo", units: ["vehicle", "aero", "smallcraft"] },
        { id: `fluid-suction-system-${suffix}`, name: "Fluid Suction System", tons: 1, availability: [{ from: 1950 }], needs: "liquid-cargo", units: ["industrialmech", "vehicle", "aero", "smallcraft"] },
        // Refrigerated and livestock cargo (p. 239): Support and combat vehicle bays chosen by weight; what they hold is the factor in rules/megamek/blocks.ts.
        { id: `cargo-refrigerated-${suffix}`, name: "Cargo, Refrigerated", aliases: ["Refrigerated Cargo"], tons: "chosen-tons", availability: [{ from: 1950 }], amount: { unit: "tons", min: 0.5, step: 0.5 }, units: ["vehicle"], cite: { book: "TechManual", page: 239 } },
        { id: `cargo-livestock-${suffix}`, name: "Cargo, Livestock", aliases: ["Livestock Cargo"], tons: "chosen-tons", availability: [{ from: 1950 }], amount: { unit: "tons", min: 0.5, step: 0.5 }, units: ["vehicle"], cite: { book: "TechManual", page: 239 } },
      ],
    };
  }),
  // The infantry TAG (A Time of War p. 275: 20 kg, 40,000, the man-portable light TAG; TO:AUE p. 153: ranges 3/6/9; dates IO:AE p. 51-52). MegaMek's Support
  // Vehicle files mount it. It fits Support Vehicles (as a light weapon, TM p. 136) and conventional infantry (TAG troops, TO:AUE p. 153). No book prints it a
  // line of the infantry weapons table (no base range, damage or Battle Value), so it is not an infantry weapon row: a platoon's TAG troops are a count of
  // their own, and battle armor cannot hold it (an anti-personnel mount or armored glove takes only infantry-table weapons, TM pp. 170, 262, 271). No 'Mech
  // mounts it. Extinct 2770, back 3051; the Clan row takes the first year, marked inferred.
  {
    defaults: { kind: "other", cite: { book: "A Time of War", page: 275 }, playCite: { book: TO, page: 153 }, checked: "page", tons: 0.02, slots: 1, range: [0, 3, 6, 9], units: ["vehicle", "infantry"] },
    items: [
      { id: "inf-tag-is", name: "TAG (Infantry)", techBase: "inner-sphere", availability: [{ from: 2610, to: 2770 }, { from: 3051 }], prototypeYear: 2598 },
      { id: "inf-tag-clan", name: "TAG (Infantry)", techBase: "clan", availability: [{ from: 2610 }], yearsInferred: true },
    ],
  },
  // Infantry weapons later books add (read against the page images): the Striker carbine (Handbook: House Liao p. 147; introduced 3066, p. 146), and from A
  // Time of War Companion's construction addendum (p. 195; prices pp. 174 and 176) the Gungnir, the snub-nose support PPC and the wire-guided missile launcher.
  // Their dates are IO:AE's (pp. 51-52). Only the carbine has a printed Battle Value.
  {
    defaults: { kind: "weapon", techBase: "inner-sphere", cite: { book: "A Time of War Companion", page: 195 }, checked: "page", slots: 0, units: ["infantry"] },
    items: [
      { id: "inf-rifle-striker-carbine-is", name: "Rifle (Striker Carbine)", aliases: ["Striker Carbine"], tons: 0.003, availability: [{ from: 3066 }], cite: { book: "Handbook: House Liao", page: 147 }, infantry: { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.29, ammoKg: 0.34, shots: "60/2", crew: "1", clip: 8 } },
      { id: "inf-gauss-rifle-gungnir-heavy-support-is", name: "Gauss Rifle (Gungnir Heavy Support)", tons: 0.06, availability: [{ from: 3080 }], prototypeYear: 3074, infantry: { rating: "E", size: "Medium", mode: "Support", damageType: "B", baseRange: 3, damage: 1.23, ammoKg: 20, shots: "10", crew: "3", clip: 50 } },
      { id: "inf-support-ppc-snub-nose-is", name: "Support PPC (Snub-Nose)", tons: 1.6, availability: [{ from: 3082 }], prototypeYear: 3075, infantry: { rating: "E", size: "Medium", mode: "Support", damageType: "E", baseRange: 5, damage: 1.58, ammoKg: 25, shots: "150", crew: "3", clip: "cells" } },
      ...(["inner-sphere", "clan"] as const).map((techBase) => ({ id: `inf-wire-guided-missile-launcher-${techBase === "clan" ? "clan" : "is"}`, name: "Wire-Guided Missile Launcher", techBase, tons: 0.095, availability: [{ from: 2200 }], ...(techBase === "clan" ? { yearsInferred: true as const } : {}), infantry: { rating: "C", size: "Medium" as const, mode: "Support" as const, damageType: "M" as const, baseRange: 2, damage: 1.08, ammoKg: 22, shots: "1", crew: "4", clip: 2500 } })),
    ],
  },
];
