// One worked unit per class, built with the same budget the player uses. These are examples, not a canon
// army list: they show what a light mech, a fire-support mech, a zero-G mech, an APC, a VTOL, a marine
// squad, and a carrier look like under the rules.
import { buildUnit } from "./construction";
import { availableUnder } from "./extensions";
import type { Ruleset } from "./extensions";
import type { UnitDesign } from "./types";

export const SAMPLE_UNITS: readonly UnitDesign[] = [
  buildUnit({
    // Ch. 31 names the guns: a fire-linked **Broadleaf Arms twenty-millimetre autocannon** on each shoulder — half a
    // tonne, six revolving barrels, 1,200 rounds between them, six hundred a gun (ch. 36) — with a **Centauran Optics L-27** light laser beneath
    // each. Two batteries' worth of drain per laser volley.
    id: "t3-tyro",
    name: "T-3 Tyro",
    class: "mech",
    mass: 35,
    // Ch. 37 gives both gears on the trial: fourteen point eight walking, twenty-eight point six at a steady jog.
    speedKph: 14.8,
    armourTypeId: "light",
    armour: { front: 5, side: 4, rear: 3 },
    // Canon gives four hardpoints, a pair outside each shoulder, and says the training machines are "usually
    // equipped with lasers" (ch. 9). Ours keeps two autocannons as well: "usually" is not "always", and the
    // academy would still want cadets to learn ammunition discipline before a live war load.
    weapons: [
      { weaponId: "light-autocannon", count: 2 },
      { weaponId: "light-laser", count: 2 },
      { weaponId: "co-4-laser-rifle", count: 1 },
    ],
    batteries: 4,
  }),
  buildUnit({
    id: "a3-culverin",
    name: "A-3 Culverin",
    class: "mech",
    mass: 70,
    speedKph: 11.8,
    armourTypeId: "medium",
    armour: { front: 9, side: 7, rear: 5 },
    // Workbook: three SRM racks, twelve long-range missiles, the anti-missile triple turret, and the IMT railgun rifle
    // in hand. Twelve LRMs at five to the tonne is 2.4 t, so two racks carry ten and the remainder is the fraction the
    // sheet rounds.
    weapons: [
      { weaponId: "railgun", count: 1 },
      { weaponId: "short-range-missiles", count: 3 },
      { weaponId: "long-range-missiles", count: 2 },
      { weaponId: "anti-missile", count: 1 },
    ],
    batteries: 7,
  }),
  buildUnit({
    id: "fs3-kestrel",
    name: "FS-3 Kestrel",
    class: "mech",
    mass: 80,
    zeroG: true,
    thrust: 4,
    armourTypeId: "ablative",
    armour: { front: 7, side: 6, rear: 4 },
    // Canon: the Kestrel's arms "had sacrificed articulated hands in favor of twin, integrated heavy lasers" (ch. 1)
    // — those two are chassis, not pod, and no crew can pull them. The racks on the thruster hardpoints are pod
    // tonnage, loaded for the mission.
    weapons: [
      { weaponId: "heavy-laser", count: 2, mount: "fixed" },
      // Workbook: "32x Short Range Missiles" at ten to the tonne; three racks carry thirty, the last two rounds are
      // the fraction the sheet rounds away.
      { weaponId: "short-range-missiles", count: 3, mount: "pod" },
      { weaponId: "anti-missile", count: 1, mount: "pod" },
    ],
    batteries: 8,
    fuelTons: 8,
  }),
  buildUnit({
    // Workbook, FS-2 Black Harrier sheet: 85 t, 31 m, ablative tiles, eight batteries, eight tonnes of thruster fuel,
    // two fire-linked Lasadyn LD-6 heavy lasers (8.5 t each), ten long-range missiles, a torso anti-missile quad turret
    // (0.5 t) and vectoring thrusters. The sheet's own note is the honest summary: the same job as a Kestrel, five
    // tonnes heavier and worse at it, which is why the imperial fleet retired it and a pirate queen could still fly
    // one against an ace (chs. 5, 19).
    id: "fs2-black-harrier",
    name: "FS-2 Black Harrier",
    class: "mech",
    mass: 85,
    zeroG: true,
    thrust: 4,
    armourTypeId: "ablative",
    armour: { front: 7, side: 6, rear: 4 },
    weapons: [
      { weaponId: "heavy-laser", count: 2, mount: "fixed" },
      { weaponId: "long-range-missiles", count: 2 },
      { weaponId: "anti-missile", count: 1 },
    ],
    equipment: [{ equipmentId: "laser-designator", count: 2 }],
    batteries: 8,
    fuelTons: 8,
  }),
  buildUnit({
    id: "pronghorn",
    // Ch. 31: "a Pronghorn IMV—infantry mobility vehicle—… something like a heavily armored car with an autocannon on
    // the roof, designed to protect just as well against mines as snipers, and painted in jungle camo." Mass and
    // transport are ours.
    name: "Pronghorn IMV",
    class: "vehicle",
    mass: 20,
    speedKph: 72,
    armourTypeId: "light",
    armour: { front: 3, side: 2, rear: 2 },
    weapons: [{ weaponId: "light-autocannon", count: 1 }],
    transport: 12,
    crew: 3,
  }),
  buildUnit({
    // Ch. 31: rotors already turning, three hours over jungle from Academy Hill to New Toledo, a pilot (Lieutenant
    // Conway) and a copilot (Lieutenant Junior Grade Patel) aboard, luggage lashed into cargo webbing.
    id: "saker",
    name: "Saker VTOL",
    class: "air",
    mass: 8,
    speedKph: 300,
    armourTypeId: "light",
    armour: { front: 2, side: 1, rear: 1 },
    weapons: [{ weaponId: "light-laser", count: 1 }],
    transport: 6,
  }),
  buildUnit({
    id: "marine-squad",
    name: "Marine Squad",
    class: "infantry",
    mass: 6,
    speedKph: 1,
    armourTypeId: "light",
    armour: { front: 2, side: 2, rear: 1 },
    weapons: [{ weaponId: "infantry-rifle", count: 3 }],
    transport: 1,
  }),
  buildUnit({
    id: "assault-shuttle",
    name: "Assault Shuttle",
    class: "spacecraft",
    mass: 100,
    thrust: 6,
    armourTypeId: "medium",
    armour: { front: 6, side: 4, rear: 3 },
    weapons: [
      { weaponId: "light-laser", count: 1 },
      { weaponId: "point-defense", count: 1 },
    ],
    fuelTons: 10,
    crew: 4,
    transport: 12,
  }),
  buildUnit({
    id: "iss-carrier",
    name: "ISS Carrier",
    class: "spacecraft",
    // Canon-derived: a Na'xir hive ship is "about three-hundred thousand tons" and "about fifty percent more than our
    // current carriers" (ch. 139), which puts a fleet carrier at 200,000 t. The old 100,000 t figure was ours.
    mass: 200000,
    thrust: 2,
    armourTypeId: "warship",
    armour: { front: 16, side: 12, rear: 8 },
    weapons: [
      { weaponId: "naval-laser", count: 2 },
      { weaponId: "capital-missile", count: 4 },
      { weaponId: "point-defense", count: 8 },
    ],
    fuelTons: 40,
    crew: 800,
    transport: 12,
  }),

  buildUnit({
    id: "iss-destroyer",
    name: "ISS Destroyer",
    class: "spacecraft",
    // Canon: the Black Queen's Revenge is a destroyer of 15,000 t (ch. 19), and ch. 135's Olybrius is an 8,000 t frigate.
    mass: 15000,
    thrust: 4,
    armourTypeId: "warship",
    // Trimmed from 19 AV to 13 so the ship fits the canon 15,000 t hull with a naval laser aboard; the bow keeps the
    // heaviest plate and the belly the thinnest. Warship plate is 500 t per AV, so armour alone is 6,500 t here.
    armour: { fore: 4, aft: 2, port: 2, starboard: 2, dorsal: 2, ventral: 1 },
    arcs: ["fore", "aft", "port", "starboard", "dorsal", "ventral"],
    weapons: [
      { weaponId: "naval-laser", count: 1 },
      { weaponId: "point-defense", count: 2 },
    ],
    fuelTons: 8,
    crew: 140,
  }),
  buildUnit({
    id: "torean-ark",
    name: "Torean Ark",
    class: "spacecraft",
    mass: 300000,
    thrust: 3,
    armourTypeId: "warship",
    armour: { fore: 14, aft: 8, port: 10, starboard: 10, dorsal: 7, ventral: 7 },
    arcs: ["fore", "aft", "port", "starboard", "dorsal", "ventral"],
    weapons: [
      { weaponId: "naval-laser", count: 4 },
      { weaponId: "capital-missile", count: 6 },
      { weaponId: "point-defense", count: 10 },
    ],
    fuelTons: 20,
    crew: 2200,
    transport: 60,
  }),

  // ---- the story's own 'Mechs, added 1 December 2026 -------------------------------------------------------
  // Canon gives the mass, the height and much of the loadout; the armour values and the points are ours, so they are
  // provisional until David approves a table (see docs 21, §5).
  buildUnit({
    id: "f3-janissary",
    name: "F-3 Janissary",
    class: "mech",
    // 55 t and twenty-two metres, the line 'Mech of the Imperium (chs. 16, 61, 135); six solid-state batteries (ch. 40);
    // walk 14.8 km/h, run 28.6 (workbook sheet).
    mass: 55,
    speedKph: 14.8,
    armourTypeId: "medium",
    armour: { front: 9, side: 7, rear: 6 },
    // The workbook sheet is the hard-numbers source: "Shoulder Mounted IMT Plasma Accelerator" (5 t), "4x Fire-linked
    // Centauran Optics L-27 Light Lasers" (2 t each), "Thermic Labs Mech Grade Flamethrower" (1 t), and the
    // ten-metre "CrCoNi Alloy War-Club" (5 t) in both hands. That comes to 19 t of armament and 52.4 t all in.
    // Chapter 16 describes a different fit — four 20 mm revolving autocannons and the club — so it is carried as its
    // own record, `f3-janissary-autocannon`, rather than pretending one machine is both.
    weapons: [
      { weaponId: "plasma-accelerator", count: 1 },
      { weaponId: "light-laser", count: 4 },
      { weaponId: "flamethrower", count: 1 },
      { weaponId: "war-club", count: 1 },
    ],
    batteries: 6,
  }),
  buildUnit({
    // The serial's Janissary (ch. 16): four twenty-millimetre revolving autocannons, two outside each shoulder,
    // about a hundred rounds a second each, and the same CrCoNi club — with the plasma blade on its magnetic lock
    // behind the shoulder (ch. 9). 7.5 t of armament, so this fit leaves 14 t of pod space for a mission load.
    id: "f3-janissary-autocannon",
    name: "F-3 Janissary (autocannon fit)",
    class: "mech",
    mass: 55,
    speedKph: 14.8,
    armourTypeId: "medium",
    armour: { front: 9, side: 7, rear: 6 },
    weapons: [
      { weaponId: "plasma-blade", count: 1 },
      { weaponId: "war-club", count: 1 },
      { weaponId: "light-autocannon", count: 4 },
    ],
    batteries: 6,
  }),
  buildUnit({
    // Canon: Cassie's own machine, inventoried by Chief Jastrow on the first day of pilot training (ch. 21).
    // "You swapped out the CrCoNi alloy war-club for two plasma blades, and added extra thrust vectoring nozzles on
    // the back. Attached fire-and-forget missile pods. And you've taken off the flamer and put in its place... a
    // plasma shield generator." That is the load here: the club is gone, the blade count is two, four autocannons
    // stay, and the missile pods are short-range missile racks. The shield generator is canon but has no mass and no
    // defensive rule in our catalogue yet, so it is not carried in the budget; counting it would put the chassis
    // 2.4 t over, which is recorded as an open question rather than fixed by shaving armour (docs 21, §5).
    id: "f3-janissary-sabran",
    name: "F-3 Janissary (Sabran custom)",
    class: "mech",
    mass: 55,
    // Lady Ren sheet: walk 16.1, run 32.4 — the refit's thrusters make her quicker than a stock Janissary.
    speedKph: 16.1,
    thrust: 3,
    armourTypeId: "medium",
    armour: { front: 9, side: 7, rear: 6 },
    weapons: [
      { weaponId: "plasma-blade", count: 2 },
      { weaponId: "light-laser", count: 4 },
      { weaponId: "short-range-missiles", count: 2 },
    ],
    // Workbook: "Astra Labs 4th Generation Metallic Hydrogen Vectoring Thrusters — 2 tons" and "Thruster Fuel: 1 Ton".
    // The shield generator is the sheet's "IMT Plasma Shield Generator — Weight: 2 tons": fitted equipment, counted in
    // the budget like any other part.
    equipment: [{ equipmentId: "plasma-shield-generator" }],
    fuelTons: 1,
    batteries: 6,
  }),
  buildUnit({
    // Canon: the prototype Autenrieth-Fujita builds for Annie Royce — "matte black... from the thrust vectoring nozzles at
    // the back to the missile racks", "designed, from the ground up, around your piloting style" (ch. 19), and the
    // workbook's 50 t, 13/11/8 with two SRM racks and a rotary autocannon. It is also a threat record
    // (`pirate-queen-megaera`) for the same machine: this entry lets a player field it, that one lets a referee run it.
    id: "yf4-megaera",
    name: "YF-4 Megaera",
    class: "mech",
    mass: 50,
    speedKph: 16,
    thrust: 4,
    armourTypeId: "ablative",
    armour: { front: 13, side: 11, rear: 8 },
    weapons: [
      { weaponId: "short-range-missiles", count: 2 },
      { weaponId: "rotary-autocannon", count: 1 },
    ],
    batteries: 5,
  }),
  buildUnit({
    // Canon: the training configuration in the simulator — "They haven't given us any weapons at all... Even the
    // guns that should be attached to the shoulder hardpoints are missing" (ch. 24). Same 35 t chassis, empty racks.
    id: "t3-tyro-training",
    name: "T-3 Tyro (training load)",
    class: "mech",
    mass: 35,
    speedKph: 14.8,
    armourTypeId: "light",
    armour: { front: 5, side: 4, rear: 3 },
    weapons: [],
    batteries: 4,
  }),
  buildUnit({
    id: "outrider",
    // Canon designation R-3 (chs. 9, 96, 135); the story usually just says "Outrider".
    name: "R-3 Outrider",
    class: "mech",
    // 40 t, the squad's scout, with the sensor suite that finds 'Mechs eight or nine klicks out (chs. 68, 135).
    // Workbook: 40 t, 18 m, "Adaptive Camouflage Armor", four light hardpoints carrying two 20 mm revolving guns and
    // two L-27s, the CO-4 in hand, vectoring thrusters (2 t + 1 t fuel) for a 94.4 km/h run, walk 17.4.
    mass: 40,
    speedKph: 17.4,
    thrust: 4,
    armourTypeId: "adaptive-camo",
    armour: { front: 6, side: 5, rear: 4 },
    weapons: [
      { weaponId: "light-autocannon", count: 2 },
      { weaponId: "light-laser", count: 2 },
      { weaponId: "co-4-laser-rifle", count: 1 },
    ],
    // The sheet lists adaptive camouflage as armour; the sensor suite the story gives it (chs. 68, 135) is fitted gear.
    equipment: [{ equipmentId: "recon-suite" }],
    fuelTons: 1,
    batteries: 4,
  }),
  buildUnit({
    id: "pulsar",
    name: "Pulsar",
    class: "mech",
    // 50 t, the LeShaii machine C'rise flies (chs. 73, 135). Its interface is psionic, not electronic — no neural lace
    // has ever been implanted in a LeShaii, so her father shipped the Pulsar and a bespoke simulator pod from home
    // (ch. 30), and there is no AI aboard to run the sensors for her.
    mass: 50,
    speedKph: 12,
    armourTypeId: "medium",
    armour: { front: 8, side: 6, rear: 5 },
    weapons: [
      { weaponId: "plasma-accelerator", count: 1 },
      { weaponId: "plasma-blade", count: 1 },
    ],
    batteries: 5,
  }),
  buildUnit({
    id: "iss-frigate",
    name: "ISS Frigate",
    class: "spacecraft",
    // The Olybrius pattern: 8,000 t, sixty marines, forty-eight missiles (ch. 135). Armament below is the rack, not the
    // magazine; the missile count belongs to the ammunition record.
    mass: 8000,
    thrust: 5,
    armourTypeId: "warship",
    armour: { fore: 2, aft: 1, port: 1, starboard: 1, dorsal: 1, ventral: 2 },
    arcs: ["fore", "aft", "port", "starboard", "dorsal", "ventral"],
    weapons: [
      { weaponId: "capital-missile", count: 4 },
      { weaponId: "point-defense", count: 2 },
    ],
    fuelTons: 6,
    crew: 120,
    transport: 60,
  }),
  // ---- Last-generation chassis still on guard duty (ch. 32) ------------------------------------------------
  // Both are described on the tarmac at New Toledo: twenty years old or more, painted in the duke's colours, and
  // not quite obsolete. Canon gives the designation, the role and the missing feature, not the mass or the plate, so
  // the numbers here are **proposal** and marked with the `legacy-chassis` module.
  buildUnit({
    // "The first was a scouting mech, the predecessor of the current Outrider" and it "lacked the Adaptive
    // Camouflage armor which made the newer models so difficult to get a visual fix on" (ch. 32). So: lighter than
    // the 40 t Outrider, same turn of speed, plain plate where the Outrider carries camo.
    id: "r2-skiritai",
    name: "R-2 Skiritai",
    class: "mech",
    mass: 35,
    speedKph: 17.4,
    armourTypeId: "light",
    armour: { front: 5, side: 4, rear: 3 },
    weapons: [
      { weaponId: "light-laser", count: 1 },
      { weaponId: "short-range-missiles", count: 1 },
    ],
    crew: 1,
    extension: "legacy-chassis",
  }),
  buildUnit({
    // "A frontal assault mech which had once filled the role of the Janissary", still heavily armed, but without
    // "the plasma accelerator mounted to the shoulder which Integrated Magnetic Technologies had developed for the
    // third-generation chassis" (ch. 32). Ch. 45, 50-51 add that it walks "like trying to walk chest deep in water".
    id: "f2-tagma",
    name: "F-2 Tagma",
    class: "mech",
    mass: 55,
    speedKph: 9.7,
    armourTypeId: "medium",
    armour: { front: 9, side: 7, rear: 5 },
    weapons: [
      { weaponId: "medium-laser", count: 2 },
      { weaponId: "light-autocannon", count: 2 },
    ],
    crew: 1,
    extension: "legacy-chassis",
  }),
  buildUnit({
    // The fourth machine in Duke Montalban's squad (ch. 33): a second Tagma at the car and an A-2 Mangonel at the
    // palace steps, which with the Skiritai makes "a full squad". The name is a siege engine's and the chassis is
    // obsolete, so the record is a fire-support machine.
    //
    // Ch. 34 supplies the armament, through Commander Esteban Montalban: he flies a Mangonel, and the duel he won was
    // won at range — "I pounded him into rubble from over thirty kilometers away", with "nowhere to hide from my
    // missiles", against a Tagma that "has nothing with a range of more than twelve kilometers". So the battery is
    // missiles, not guns: two racks, 36 km in this table. The rack count and the laser are **proposal**; the reach is
    // canon's floor.
    id: "a2-mangonel",
    name: "A-2 Mangonel",
    class: "mech",
    mass: 65,
    speedKph: 9.7,
    armourTypeId: "medium",
    armour: { front: 8, side: 6, rear: 4 },
    weapons: [
      { weaponId: "short-range-missiles", count: 2 },
      { weaponId: "light-laser", count: 1 },
    ],
    crew: 1,
    extension: "legacy-chassis",
  }),
  buildUnit({
    // Ch. 136: "fast dispatch hull used to move mechs and people". No gun and no canon tonnage; the smallest hull that
    // can carry a lance and still make a gate on schedule.
    id: "iss-courier",
    name: "ISS Courier",
    class: "spacecraft",
    mass: 3000,
    thrust: 6,
    armourTypeId: "warship",
    armour: { fore: 2 },
    arcs: ["fore"],
    weapons: [],
    fuelTons: 6,
    crew: 12,
    transport: 6,
    extension: "civilian-hulls",
  }),

  // ---- The rest of David's workbook (10KF/Copy of Ten Thousand Fleets_ Mech Files.xlsx) ----
  buildUnit({
    // Revenant Wolf: 60 t, 23 m, RSiNC medium, six batteries, four 127 mm Broadleaf artillery guns and four Kotetsu
    // claws, two plasma blades and vectoring thrusters. Walk 16.1, run 32.4 on the sheet.
    id: "revenant-wolf",
    name: "Revenant Wolf",
    class: "mech",
    mass: 60,
    speedKph: 16.1,
    thrust: 4,
    armourTypeId: "rsinc",
    armour: { front: 9, side: 7, rear: 6 },
    weapons: [
      { weaponId: "artillery-127mm", count: 4 },
      { weaponId: "ultrasonic-claws", count: 4 },
      { weaponId: "plasma-blade", count: 2 },
    ],
    fuelTons: 1,
    batteries: 6,
  }),
  buildUnit({
    // F-1 Myrmidon: the Singularity's assault 'Mech, 60 t, 21 m, Neo-Chobham, seven batteries, arm LB-1 laser cannon,
    // drop thrusters, and the AFX 127 mm rifle in hand. Walk 11.8. Sixty years after the Singularity War (ch. 31) it
    // is the academy simulator's aggressor, unarmed, unpowered and unpiloted — the line-breaker whose job the
    // third-generation Janissary does now.
    id: "f1-myrmidon",
    name: "F-1 Myrmidon",
    class: "mech",
    mass: 60,
    speedKph: 11.8,
    thrust: 3,
    armourTypeId: "neo-chobham",
    armour: { front: 8, side: 6, rear: 5 },
    weapons: [
      { weaponId: "lb-1-laser-cannon", count: 1 },
      { weaponId: "afx-127mm-rifle", count: 1 },
    ],
    fuelTons: 1,
    batteries: 7,
  }),
  buildUnit({
    // FS-3 Kestrel B: the long-range load — eight LRMs in the thruster hardpoints instead of the A's thirty-two SRMs.
    id: "fs3-kestrel-b",
    name: "FS-3 Kestrel B",
    class: "mech",
    mass: 80,
    zeroG: true,
    thrust: 4,
    armourTypeId: "ablative",
    armour: { front: 7, side: 6, rear: 4 },
    weapons: [
      { weaponId: "heavy-laser", count: 2, mount: "fixed" },
      { weaponId: "long-range-missiles", count: 2, mount: "pod" },
      { weaponId: "anti-missile", count: 1, mount: "pod" },
    ],
    batteries: 8,
    fuelTons: 8,
  }),
  buildUnit({
    // FS-3 Kestrel K "Karabela": the A's missile load plus Astra vectoring thrusters, ten g maximum acceleration.
    id: "fs3-kestrel-k",
    name: "FS-3 Kestrel K (Karabela)",
    class: "mech",
    mass: 80,
    zeroG: true,
    thrust: 6,
    armourTypeId: "ablative",
    armour: { front: 7, side: 6, rear: 4 },
    // Thirty-two missiles in canon; our rack is ten to the tonne, so three racks carry thirty and the last two rounds
    // are the half-tonne the sheet rounds away.
    weapons: [
      { weaponId: "heavy-laser", count: 2, mount: "fixed" },
      { weaponId: "short-range-missiles", count: 3, mount: "pod" },
      { weaponId: "anti-missile", count: 1, mount: "pod" },
    ],
    batteries: 8,
    fuelTons: 10,
  }),
  buildUnit({
    // FS-3R Bloodhawk: 80 t, heavy lasers and eight LRMs, anti-missile turret, and four tonnes of vectoring fuel.
    id: "fs3r-bloodhawk",
    name: "FS-3R Bloodhawk",
    class: "mech",
    mass: 80,
    zeroG: true,
    thrust: 4,
    armourTypeId: "ablative",
    armour: { front: 7, side: 6, rear: 4 },
    weapons: [
      { weaponId: "heavy-laser", count: 2, mount: "fixed" },
      { weaponId: "long-range-missiles", count: 2, mount: "pod" },
      { weaponId: "anti-missile", count: 1, mount: "pod" },
    ],
    batteries: 8,
    fuelTons: 12,
  }),
  buildUnit({
    // FS-3RA Asura: 85 t. Two 20 mm revolving guns and two L-27s on the wings, thirty-two SRMs, one prototype
    // ultrashort pulse laser in the arm, the turret, two plasma blades and the railgun rifle.
    id: "fs3ra-asura",
    name: "FS-3RA Asura",
    class: "mech",
    mass: 85,
    zeroG: true,
    thrust: 4,
    armourTypeId: "ablative",
    armour: { front: 7, side: 6, rear: 4 },
    weapons: [
      { weaponId: "light-autocannon", count: 2, mount: "fixed" },
      { weaponId: "light-laser", count: 2, mount: "fixed" },
      { weaponId: "short-range-missiles", count: 3, mount: "pod" },
      { weaponId: "pulse-laser-heavy", count: 1, mount: "fixed" },
      { weaponId: "anti-missile", count: 1, mount: "pod" },
      { weaponId: "plasma-blade", count: 2 },
      { weaponId: "railgun", count: 1 },
    ],
    equipment: [{ equipmentId: "plasma-shield-generator" }],
    batteries: 8,
    fuelTons: 8,
  }),
  buildUnit({
    // F-4 Erinyes: the Singularity's zero-G assault 'Mech, 85 t, 4th-generation RSiNC with an ablative coat, a Colby
    // medium laser in the arm, LRMs, and the LB heavy ion rifle. Twelve tonnes of thruster fuel on the sheet.
    id: "f4-erinyes",
    name: "F-4 Erinyes",
    class: "mech",
    mass: 85,
    zeroG: true,
    thrust: 4,
    armourTypeId: "rsinc-ablative",
    armour: { front: 9, side: 7, rear: 5 },
    weapons: [
      { weaponId: "colby-medium-laser", count: 1 },
      { weaponId: "long-range-missiles", count: 2, mount: "pod" },
      { weaponId: "heavy-ion-rifle", count: 1 },
    ],
    batteries: 8,
    fuelTons: 12,
  }),
  buildUnit({
    // P-3 Riptide: the Alu'kan submersible, 190 t and 56 m, 8 cm of high-yield steel, eighteen batteries, eight CO-4s,
    // twelve subsurface anti-air missiles, two arm plasma cannons and four anti-missile turrets. Cruise 20 knots;
    // the chassis formula prices walking speed, so the rating here is the cruise speed converted, not the 45-knot dash.
    id: "p3-riptide",
    name: "P-3 Riptide",
    class: "mech",
    mass: 190,
    speedKph: 20,
    armourTypeId: "steel-hull",
    armour: { front: 8, side: 6, rear: 5 },
    weapons: [
      { weaponId: "co-4-laser-rifle", count: 8 },
      { weaponId: "subsurface-aa-missiles", count: 2 },
      { weaponId: "plasma-cannon", count: 2 },
      { weaponId: "anti-missile", count: 4 },
    ],
    batteries: 18,
  }),
  buildUnit({
    // AS-3 Leviathan: 200 t, 56 m, RSiNC heavy, twenty batteries, sixteen tonnes of fuel, four shoulder CO-4s, twelve
    // long-range tubes, two arm plasma cannons and a railgun.
    id: "as3-leviathan",
    name: "AS-3 Leviathan",
    class: "mech",
    mass: 200,
    zeroG: true,
    thrust: 4,
    armourTypeId: "heavy",
    armour: { front: 12, side: 10, rear: 8 },
    weapons: [
      { weaponId: "co-4-laser-rifle", count: 4 },
      { weaponId: "long-range-missiles", count: 2, mount: "pod" },
      { weaponId: "plasma-cannon", count: 2 },
      { weaponId: "railgun", count: 1 },
    ],
    batteries: 20,
    fuelTons: 16,
  }),
];

export const sampleUnitById = (id: string): UnitDesign | undefined =>
  SAMPLE_UNITS.find((unit) => unit.id === id);

/** The records a table has switched on; core records always, optional ones only while their module is on. */
export const sampleUnitsFor = (ruleset?: Ruleset): readonly UnitDesign[] =>
  availableUnder(SAMPLE_UNITS, ruleset);
