// Fan TROs: the Salvage Rights Archive Team's own fan units and samples, shown on the Fan TROs page.
// The Pleiades Mechworks half of the page reads pleiades-designs.ts and pleiades-mechworks.ts directly, so every
// design and item the Classic ready-made list offers is listed there from the same data.
//
// Everything here is fan work, never official. The Gabion is the house-rule unit of docs/house-rule-lockdown-artillery.md;
// the transformable classes and samples are the design work of docs/fan-tro-transformables.md. Each class has its own
// rules and fluff write-up, and every chassis is listed under its class.

export interface FanTroField {
  /** The left column: what the figure is, such as "Mass". */
  readonly label: string;
  /** The figure or note, as plain text. */
  readonly value: string;
}

export interface FanTroSection {
  readonly heading: string;
  readonly text: string;
}

export interface FanTroClass {
  readonly id: string;
  /** The class name, such as "VTOLAM". */
  readonly name: string;
  /** The short class code or working name. */
  readonly short: string;
  /** How settled the class rules are. */
  readonly status: string;
  readonly summary: string;
  /** The background and fluff of the class, as paragraphs. */
  readonly fluff: readonly string[];
  /** The construction and play rules of the class, as paragraphs. */
  readonly rules: readonly string[];
}

export interface FanTroUnit {
  readonly id: string;
  /** The class write-up this chassis appears under. */
  readonly classId: string;
  readonly name: string;
  /** One line under the name: the unit class, mass, tech base and year. */
  readonly line: string;
  /** How settled the entry is: a house-rule production unit, or a settled transformable sample. */
  readonly status: string;
  readonly summary: string;
  readonly fields: readonly FanTroField[];
  readonly sections?: readonly FanTroSection[];
  readonly notes?: readonly string[];
}

export interface FanTroPublisher {
  readonly id: string;
  readonly name: string;
  readonly intro: string;
  readonly licence: string;
  readonly classes: readonly FanTroClass[];
  readonly units: readonly FanTroUnit[];
}

/** The status of a sample whose class rules are settled and whose record sheets are built. */
const RULES_SETTLED = "Approved class; rules settled. Record sheets are built.";

export const SALVAGE_RIGHTS_PUBLISHER: FanTroPublisher = {
  id: "salvage-rights-archive-team",
  name: "Salvage Rights Archive Team",
  intro:
    "Our own fan units: each new unit class has its own rules and fluff write-up, followed by the chassis built under it. The Gabion is our production emplacement vehicle; the transformable samples show our seven transformable classes and their record sheets; the Barbican shows our tandem-rotor VTOL and the thin-air house rule. These are fan works, not official units.",
  licence: "Made by the Salvage Rights Archive Team. GPL-3.0-or-later for the code; the unit text and figures are the team's own.",
  classes: [
    {
      id: "emplacement-vehicle",
      name: "Emplacement Vehicle (EV)",
      short: "EV",
      status: "House rule; production unit.",
      summary: "An artillery tube that carries its own spades and supports. It drives to its firing position on tracks or wheels, converts and fires.",
      fluff: [
        "An Emplacement Vehicle is an artillery tube that can carry its own spades and supports. Loosely based on the old mechanized artillery of the 20th century, these vehicles can deploy using their own tracks or wheels, get to the position it needs to fire from, convert and fire.",
        "The class changes how one gun is used, not how many guns it carries. On the move, the crew loads a short charge and fires the tube as a direct-fire artillery cannon. When the vehicle reaches its firing position, the crew spends one turn with no movement and no fire to drop outriggers and recoil spades and lock any turret with the hull. The gun cannot fire on that turn. From the next turn the same tube throws full artillery: full range, blast, scatter and flight time, into the locked arc. One ammunition bin feeds both modes, and the conversion adds no second barrel or breech.",
        "The idea is old, but the hardware is new. The Star League built a prototype in 2694 and dropped it; the Word of Blake built another in 3072 and a small production run from 3078 to 3085, and that line died with the Word. Clan Hell's Horses made the class practical in 3149 by adapting the QuadVee conversion frame. The Lyran Commonwealth licensed the Gabion two years later, in 3151.",
        "Crews fight in two rhythms. They call the mobile state rolling and the fixed state dug in. Rolling gives speed, a short-reach gun and a working turret when the hull has one. Dug in gives full range, blast, scatter and flight time, but the vehicle cannot move, turn, be towed or be carried. Unlocking takes one full turn immobile with no fire. Every direct-fire attack on a locked vehicle gets -4 to hit and may be an aimed shot, so a dug-in crew wants hull-down ground and a friend to watch the flanks. A locked gun caught alone is a dead gun.",
        "Each chassis carries one tube type: Thumper, Sniper or Long Tom. Each tube gets its own hull and its own record sheet, because the mass of the gun and its ammunition does not balance across a swap. The class never uses Arrow IV; a rocket has no reduced charge. The Lyran Commonwealth buys the Gabion for repair depots and drop ports, and mercenary commands use it as a fire base that moves between positions without a prime mover.",
      ],
      rules: [
        "Mass and hull: a tracked or wheeled combat vehicle of 20 to 100 tons. Emplacement gear costs 5% of mass, rounded up (minimum 1 ton), and takes one critical slot in the body; it cannot be pod-mounted. The unit carries one tube artillery piece (Thumper, Sniper or Long Tom) and one ammunition bin. Arrow IV is not allowed.",
        "Mobile mode: the gun fires a reduced charge as direct fire, using the matching artillery cannon's range and damage. It cannot fire indirect, but it works while moving and in a turret. Locked mode: the turret locks and the tube fires full artillery, with full range, blast, scatter and flight time, into the locked arc.",
        "Locking: spend 0 MP, keep your facing, and declare at the end of the Movement Phase. A locked unit cannot fire that turn, move, turn, be towed or be carried. Unlocking takes one full turn immobile with no fire. Every direct-fire attack on a locked unit gets -4 to hit and may be an aimed shot.",
        "Damage and Battle Value: a motive hit while locked keeps the unit locked until repaired; losing the gun does not trap it. A critical hit on the gear jams the current mode. Emplacement gear adds 10% of the unit's base Battle Value.",
      ],
    },
    {
      id: "vtolam",
      name: "VTOLAM",
      short: "VTOL vehicle to biped 'Mech",
      status: "Approved class; rules settled.",
      summary: "A VTOL aircraft that lands, folds its rotor mast and stands up as a biped BattleMech.",
      fluff: [
        "A VTOLAM is a VTOL aircraft that can land, fold its rotor mast and stand up as a biped BattleMech. It joins two machines that already work in the same weight class: a rotor craft that can hover and a ground 'Mech that can walk through cover. The class fills the gap below the 55-ton LAM and above the QuadVee's vehicle frame.",
        "The change is mechanical. The rotor mast folds across the back of the hull, the rotor locks, and the same hull stands on two legs. One engine serves both modes. The crewman who flies the craft also pilots the 'Mech. A VTOLAM mounts no jump jets: the rotor gives its lift, and a VTOL Jet Booster (Tactical Operations: Advanced Units and Equipment p. 162) adds speed in VTOL mode as MASC does for a 'Mech. Weapons, ammunition, armour and heat sinks stay with the hull in both modes.",
        "The class is built in two bands. A 20 to 30-ton hull uses standard VTOL rules. A 35 to 60-ton hull uses the super-heavy VTOL rules and needs Advanced rules, because a standard VTOL stops at 30 tons. The 'Mech half is always a standard biped 'Mech, never a superheavy 'Mech. The unit is built once, as the 'Mech, as a LAM is: its conversion equipment (15% of mass: the rotor, 10% as on any VTOL, and the conversion gear, 5% for a modern two-mode unit) carries what VTOL mode needs, so no vehicle structure, engine shielding or controls are weighed on top.",
        "The Ravelin RVL-1 is the 30-ton scout and spotter. It flies at cruise 8 and flank 12, lands on the ground, walks at 4 and runs at 6, and has no jump jets: the rotor gives its lift. The crew can fly over a ridge, set down behind cover, and walk out as a light 'Mech when a rotor would draw fire. The Glacis GLC-1 is the 60-ton line version. It is a super-heavy rotor gunship with a TAG, an LRM-10 and two medium lasers; it lands and stands as a 60-ton biped 'Mech with walk 4 and run 6.",
        "The class pays for its choice. The rotor and conversion gear take 15% of mass and one critical slot: the body in VTOL mode and the center torso in 'Mech mode. A critical hit on the gear jams the current mode, and a hit during a change fails the change. A destroyed rotor forces a crash; a survivor may change to 'Mech mode on the ground if the gear still works, but cannot return to VTOL mode until the rotor is repaired. A forced landing leaves the unit in VTOL mode on the ground. The change happens only on the ground, never in the air or while prone, and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing.",
      ],
      rules: [
        "Mass and rules level: 20 to 60 tons in 5-ton steps. A 20 to 30-ton hull uses standard VTOL rules; a 35 to 60-ton hull uses super-heavy combat vehicle rules for its VTOL mode (Tactical Operations: Advanced Units and Equipment p. 190) and needs Advanced rules. The 'Mech mode is always a standard biped BattleMech, never a superheavy 'Mech.",
        "One build: the unit is built once, under the BattleMech rules, as a LAM is. The 'Mech record is the build of record; the VTOL record is a mode sheet of it, with the same armour points, weapons, ammunition and heat sinks, and its weight is the build's. Nothing VTOL mode needs is weighed apart from the conversion gear: no vehicle structure, engine shielding, controls or second rotor. A super-heavy VTOL has one rotor location, like any VTOL; its rotor rises with mass inside the gear.", "Balance: a flier carries its weight evenly. Put the same mass in each arm and in each side torso, within half a ton, so the hull hangs level under the rotor.",
        "Conversion equipment: 15% of mass, rounded up to the half ton: the rotor (10%, as on any VTOL) and the conversion gear (5% for a modern two-mode unit; 10% for a three-mode one, so 20% in all). It takes one critical slot: the body in VTOL mode and the center torso in 'Mech mode. A critical hit jams the current mode for the rest of the game. A hit during a change fails the change and leaves the old mode.",
        "Engine and movement: one engine serves both modes. 'Mech walk MP sets the engine rating (tons x walk MP, rounded up to the next 5, cap 400). VTOL cruise is floor((rating + suspension factor) / tons); flank is 1.5 x cruise, rounded up. VTOL suspension is 95 at 20 tons, 140 at 25 to 30 tons, 185 at 35 to 50 tons and 230 at 55 to 60 tons.",
        "Rotor and jet booster: a VTOLAM mounts no jump jets; the rotor gives its lift. For speed it may mount a VTOL Jet Booster (Tactical Operations: Advanced Units and Equipment p. 162, Experimental), a tenth of the 'Mech build's engine weight rounded up to the half ton, in one torso slot; it works only in VTOL mode. Rotor damage applies only in VTOL mode; a destroyed rotor forces a crash. A survivor may change to 'Mech mode on the ground if its gear works, but cannot return to VTOL mode until repaired.",
        "Mode change: a scenario starts the unit in either mode. The change happens only on the ground, never in the air or while prone, and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A forced landing leaves it in VTOL mode on the ground.",
        "Thin air (house rule, docs/house-rule-thin-atmosphere.md): no VTOL flies in vacuum or trace atmosphere, and for rotors ground above about 8,000 metres counts as trace. In thin atmosphere (about 3,000 to 8,000 metres) a VTOL loses 2 Cruising MP (-4\" Move in Alpha Strike), as the canon rules give; flank is the new cruise x 1.5, rounded down. If fewer than 3 Cruising MP (6\") are left, it cannot take off, and one in the air must land at once. A VTOLAM that could not fly cannot change to VTOL mode, and one forced to land changes back only on the ground as usual.",
        "Crew, heat and fire arcs: one crewman pilots and fights in both modes. The unit uses the BattleMech heat scale in both modes. Weapons, ammunition and armour are shared, and firing arcs and locations follow the record sheet of the current mode.",
      ],
    },
    {
      id: "shuttle-lam",
      name: "Shuttle LAM",
      short: "Assault shuttle to superheavy 'Mech",
      status: "Approved class; rules settled.",
      summary: "An assault shuttle that lands, folds its wings into its back and stands up as a superheavy BattleMech.",
      fluff: [
        "A Shuttle LAM is an assault shuttle that lands, folds its wings into its back and stands up as a superheavy BattleMech. It uses the one mass band that a Small Craft and a superheavy 'Mech share: 100 to 200 tons. A DropShip is far heavier than any 'Mech, so the Small Craft is the only aerospace craft that can make this change without a new weight class.",
        "The class shares one frame across both modes. The wings fold into the back and the same hull stands on two legs. One power plant serves the shuttle's thrust and the 'Mech's walk. The unit is built once, as the superheavy 'Mech, the way a LAM is built; the shuttle stays a true Small Craft, with Structural Integrity. Conversion equipment costs 15% of mass, rounded up to the half ton, in the center torso in 'Mech mode and in the landing frame in shuttle mode: the flight drive (10%) and the conversion gear (5% for a modern two-mode unit), which carries the wings, landing frame, avionics, fuel pumps and 1 ton of fuel. Four crew serve in both modes: three run the craft and one serves the gun. Heat uses the BattleMech scale in both modes.",
        "The Redoubt RDT-1 is the team's 150-ton sample. In shuttle mode it flies at thrust 3/5 with SI 40 and carries a five-ton infantry bay, a 5-ton cargo hold and steerage quarters for four. In 'Mech mode it walks 2 and runs 3 and mounts a turreted Sniper artillery piece; the shuttle's bays, quarters and 4 tons of fuel ride in a 34-ton hold. The Sniper fires only into the nose arc in shuttle mode; in 'Mech mode it may traverse as a turret. Both modes carry the same 18 tons of armour and the same two medium lasers.",
        "The class is expensive because both halves are expensive. The superheavy chassis is the whole build: its frame is the shuttle's structure, and the flight drive and conversion gear take another 15% of the mass. The reward is independence: the shuttle needs no 'Mech bay, can land beyond the guns, stand up and walk to the fight, or use its cargo hold to bring supplies and troops. Crews train to land, stand up and fight as a slow artillery 'Mech.",
        "The rules keep the change on the ground. A shuttle cannot change mode in flight, and the change takes one full turn with no movement and no fire. A critical hit on the conversion gear jams the current mode; a hit during a change fails the change. Destroying the landing frame or the shuttle wings locks the unit in its current mode until repaired. A shuttle that crashes or suffers SI 0 is destroyed before it can change.",
      ],
      rules: [
        "Mass and rules level: 100 to 200 tons in 5-ton steps, at Advanced rules. Shuttle mode is an aerodyne or spheroid Small Craft; 'Mech mode is a superheavy biped BattleMech. Both modes use the same mass.",
        "One build: the unit is built once, as the superheavy 'Mech, and weighs exactly its mass. The shuttle record is a mode sheet of that build: the same armour tonnage, weapons, ammunition, heat sinks, crew and gear, not weighed on its own. The shuttle's bays, quarters and fuel beyond the gear's free ton are weighed in the build as hold space.", "Structural Integrity: the shuttle stays a Small Craft. Its SI is the build's internal structure read at the Small Craft rate: SI = structure tons x 200 / tons for an aerodyne (x 500 for a spheroid), rounded down. Like any Small Craft it adds its SI to the armour of each facing free.", "Conversion equipment: 15% of mass, rounded up to the half ton: the flight drive (10%, as a VTOLAM's rotor) and the conversion gear (5% for a modern two-mode unit). It takes the center torso slot in 'Mech mode and the landing frame in shuttle mode. It carries the wings, landing frame, avionics, fuel pumps and 1 ton of fuel. A critical hit jams the current mode; a hit during a change fails the change.",
        "Movement: one power plant serves both modes. It gives 1 to 3 Walking MP in 'Mech mode and 1 to 3 Safe Thrust (Thrust 1/2 to 3/5) in shuttle mode; both figures are fixed when the hull is laid down. No jump jets are mounted unless bought as BattleMech equipment, and they work only in 'Mech mode.",
        "Crew, heat and turret: four crew serve in both modes: three to run the craft and one gunner. The unit uses the BattleMech heat scale in both modes. A turreted gun may traverse in 'Mech mode; in shuttle mode it fires only into the nose arc. Weapons, ammunition and armour are shared, and firing arcs follow the record sheet of the current mode.",
        "Mode change: a scenario starts in either mode. The change happens only on the ground and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A shuttle cannot change mode in flight.",
        "Mode damage: a critical hit on the conversion gear jams the current mode; a hit during a change fails the change. Destroying the landing frame or the shuttle wings locks the unit in its current mode until repaired. A shuttle that crashes or suffers SI 0 is destroyed before it can change.",
      ],
    },
    {
      id: "motive-shift-vehicle",
      name: "Motive-shift vehicle",
      short: "Hover vehicle to WiGE",
      status: "Approved class; rules settled.",
      summary: "A hover vehicle that lifts its skirts and unfolds stub wings to ride the ground effect as a WiGE.",
      fluff: [
        "A motive-shift vehicle is a hover vehicle that can lift its skirts and unfold stub wings to ride the ground effect as a WiGE. It keeps the same hull, engine, armour and gun fit in both modes. The class is a simple answer to a simple problem: a hover tank is fast on open flat ground, but rough ground, woods and water that is too deep or too shallow stop it, while a WiGE clears broken ground and water.",
        "The shared lift assembly is 10% of the mass. In hover mode it is the skirts and lift fans that hold the tank on its air cushion. In WiGE mode the same parts become the lift equipment and stub wings. Conversion gear costs 5% of mass, rounded up to the half ton, in one critical slot in the body. The crew is the standard vehicle crew, and the unit uses vehicle heat rules in both modes.",
        "One engine serves both modes, but the two modes do not get the same speed. Hover mode uses the hover suspension factor and is the faster mode. WiGE mode uses the lower WiGE factor, so it trades speed for the ability to cross terrain that stops a hover tank. The Palisade PLS-1 shows the trade at 50 tons: its 175-rated engine gives hover cruise 8 and flank 12, and WiGE cruise 6 and flank 9. The WiGE mode needs at least 5 cruising MP.",
        "The Palisade carries a large laser, two medium lasers and an SRM-4, with 10.5 tons of armour. It is a scout and raider, not a line tank. The shared lift assembly and the conversion gear take mass that a pure hover tank would spend on armour or guns. Crews use hover mode on roads and open plains, then switch to WiGE mode to cross a river, a marsh or cratered ground. The change happens only on the ground and takes one full turn with no movement and no fire; a WiGE in flight cannot change mode.",
        "Damage follows the current mode. Motive hits apply in the mode the vehicle is using. A destroyed lift assembly or motive system locks the current mode until repaired, but a unit on the ground can still change if its conversion gear works. A critical hit on the conversion gear jams the current mode for the rest of the game; a hit during a change fails the change and leaves the old mode.",
      ],
      rules: [
        "Mass and rules level: a combat vehicle of 20 to 50 tons in 5-ton steps, at standard rules. Hover mode and WiGE mode share the mass, structure, controls, engine, armour, weapons, ammunition, heat sinks and gear. Structure is 10% of mass and the shared lift assembly is 10% of mass; the hover skirts and lift fans become the WiGE's lift equipment and stub wings.",
        "Conversion gear: 5% of mass, rounded up to the half ton, in one critical slot in the body. A critical hit jams the current mode for the rest of the game. A hit during a change fails the change and leaves the old mode.",
        "Engine and movement: one engine serves both modes. Its rating gives each mode's cruising MP from that mode's suspension factor: cruising MP is floor((rating + suspension factor) / tons); flank MP is 1.5 x cruising, rounded up. A WiGE needs at least 5 cruising MP. Example: a 50-ton hull with a 175-rated engine has hover cruise 8 and flank 12, and WiGE cruise 6 and flank 9.",
        "Mode change: a scenario starts the unit in either mode. The change happens only on the ground and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A WiGE in flight cannot change mode.",
        "Damage, crew and heat: motive hits apply in the current mode. A destroyed lift assembly or motive system locks the current mode until repaired; a unit on the ground can still change if its conversion gear works. The crew is the standard vehicle crew, the unit uses vehicle heat rules in both modes, and firing arcs follow the record sheet of the current mode.",
      ],
    },
    {
      id: "rotor-wing-vehicle",
      name: "Rotor-wing vehicle (RWV)",
      short: "VTOL vehicle to WiGE",
      status: "Approved class; rules settled.",
      summary: "A VTOL whose rotor mast folds flat into a stub wing, so the same hull can hover or skim the ground effect as a WiGE.",
      fluff: [
        "A rotor-wing vehicle is a VTOL that can fold its rotor mast flat into a stub wing and skim the ground effect as a WiGE. It joins two ways of flying over the same ground. In VTOL mode it can hover, take off and land almost anywhere, but its rotor is exposed and fragile. In WiGE mode it has no rotor to hit and can skim over rough ground and water, but it cannot hover.",
        "The rotor and the wing are one assembly. The mast folds flat, the blades lock side by side as a stub wing, and the same 10% lift assembly serves both modes. Conversion gear adds 5% of mass, rounded up to the half ton, in one critical slot in the body. One engine serves both modes, and the crew of one drives and fights in both. The unit uses vehicle heat rules in both modes.",
        "The class runs from 10 to 60 tons in 5-ton steps. A 10 to 30-ton hull uses standard VTOL rules; a 35 to 60-ton hull uses super-heavy VTOL rules and needs Advanced rules. Above 30 tons the shared frame pays a fifth of mass for structure in both modes. A WiGE can weigh more than the VTOL half, so the VTOL mode sets the ceiling of the class.",
        "The Bartizan BTZ-1 is the 30-ton scout. Its 100-rated engine gives VTOL cruise 8 and flank 12, and WiGE cruise 6 and flank 9, because a 30-ton WiGE has a lower suspension factor than a 30-ton VTOL. It carries two medium lasers, an SRM-6, a TAG and a Beagle active probe, with 8 tons of armour. Crews fly in as a VTOL, set down, fold the rotor into a wing and skim away over rough ground or water. The crew chooses when to trade the exposed rotor for the ground-effect wing.",
        "The change happens only on the ground and takes one full turn with no movement and no fire. Rotor hits apply only in VTOL mode, and a destroyed rotor forces a standard VTOL crash. A survivor can change to WiGE mode on the ground if its gear works, but cannot return to VTOL mode until the rotor is repaired. Because the rotor and wing are one assembly, damage stays marked on both sheets, and a destroyed rotor or lift assembly locks the current mode until repaired.",
      ],
      rules: [
        "Mass and rules level: 10 to 60 tons in 5-ton steps. A 10 to 30-ton hull uses standard VTOL rules; a 35 to 60-ton hull uses super-heavy combat vehicle rules for its VTOL mode (Tactical Operations: Advanced Units and Equipment p. 190) and needs Advanced rules. The WiGE mode stays within the WiGE table's limits.",
        "Shared chassis: both modes use the same mass, engine, armour tonnage, weapons, ammunition, heat sinks and gear. Structure is 10% of mass at 10 to 30 tons and a fifth of mass at 35 to 60 tons, counted in both modes. The shared rotor and wing assembly is 10% of mass, rounded up to the half ton, and has no critical slot of its own.",
        "Conversion gear: 5% of mass, rounded up to the half ton, in one critical slot in the body. A critical hit jams the current mode for the rest of the game. A hit during a change fails the change and leaves the old mode.",
        "Engine and movement: one engine serves both modes. Cruising MP is floor((rating + suspension factor) / tons) for the current mode; flank MP is 1.5 x cruising, rounded up. A WiGE needs at least 5 cruising MP. At 35 to 60 tons the VTOL suspension factors are 185 at 35 to 50 tons and 230 at 55 to 60 tons; the WiGE factor comes from the WiGE table.",
        "Mode change: a scenario starts the unit in either mode. The change happens only on the ground and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A forced landing leaves it on the ground in VTOL mode.",
        "Rotor, wing and mode damage: rotor hits apply only in VTOL mode; a destroyed rotor forces a standard VTOL crash. A survivor may change to WiGE mode on the ground if its gear works, but cannot return to VTOL mode until repaired. The rotor and wing are one assembly: keep its damage marked on both sheets, and a destroyed rotor or lift assembly locks the current mode until repaired.",
        "Thin air (house rule, docs/house-rule-thin-atmosphere.md): no VTOL flies in vacuum or trace atmosphere, and for rotors ground above about 8,000 metres counts as trace. In thin atmosphere (about 3,000 to 8,000 metres) a VTOL loses 2 Cruising MP (-4\" Move in Alpha Strike), as the canon rules give; flank is the new cruise x 1.5, rounded down. If fewer than 3 Cruising MP (6\") are left, it cannot take off, and one in the air must land at once. WiGE mode keeps the canon thin-air rules (-2 Cruising MP; a WiGE needs 7 MP to take off in thin atmosphere).",
        "Crew, heat and fire arcs: one crewman drives and fights in both modes. The unit uses vehicle heat rules in both modes; weapons, ammunition and armour are shared, and firing arcs follow the record sheet of the current mode.",
      ],
    },
    {
      id: "tripod-vehicle",
      name: "Tripod vehicle (TV)",
      short: "Tripod BattleMech to tracked vehicle",
      status: "Approved class; rules settled.",
      summary: "A tripod support BattleMech that folds its legs into track frames and becomes a tracked recovery vehicle.",
      fluff: [
        "A tripod vehicle is a tripod support BattleMech that can fold its legs into track frames and become a tracked recovery vehicle. It is a working machine, not a line fighter. A recovery crew needs a unit that can walk into a wreck site, lift a load and carry it home; the tripod vehicle does both jobs with one hull.",
        "The walking form is a standard tripod BattleMech. Three legs give it a wide, steady stance, the torso twists 360 degrees, and two arms give it room to lift. When the load is ready, the side legs fold back as track frames, the center leg folds flat under the nose and the arms fold forward as a recovery boom. In vehicle mode the unit rolls on tracks, carries its cargo on the bed and has no turret. A lift hoist, cargo bay and other support gear keep their full capacity in both modes.",
        "The class covers 55 to 100 tons and needs Advanced rules. One engine serves both modes, and the two movement rates match. The Buttress BTS-1 is the 80-ton sample: a 320-rated XL engine gives walk 4, run 6 in 'Mech mode and cruise 4, flank 6 in tracked mode. It carries a lift hoist that can lift up to 40 tons and a 19-ton cargo bay, with two medium lasers and two machine guns for defence.",
        "The class is built for recovery and logistics. It walks over broken ground and water that would stop a truck, lifts a wrecked 'Mech or a cargo container, then folds and hauls the load on tracks. The wide tripod stance keeps the 'Mech from tipping under a lifted load, and the third leg gives the tracked mode a stable towing platform. QuadVee engineering made the folding leg practical. The class pays for the change: 10% of its mass in tracks, as a QuadVee, and 5% in conversion gear, the share of a modern two-mode unit, each with one critical slot in each leg.",
        "The change happens on the ground and takes one full turn with no movement and no fire. Two crew serve in both modes, and the unit uses the BattleMech heat scale in both modes. Armour and critical damage carry over; a leg hit in 'Mech mode counts as a motive hit in vehicle mode. A tripod with a missing leg or a destroyed hip or leg actuator cannot change mode. A destroyed leg in 'Mech mode also immobilizes the unit until repaired and prevents a mode change. A critical hit on any gear slot jams the current mode.",
      ],
      rules: [
        "Mass and rules level: 55 to 100 tons in 5-ton steps, at Advanced rules. BattleMech mode is a standard tripod; vehicle mode is a tracked combat vehicle. The unit is built once, as the tripod 'Mech, on the QuadVee model; the vehicle record is a mode sheet of that build with the same armour points, weapons, ammunition, heat sinks and gear, and is not weighed on its own.",
        "Chassis and gear: the tripod's structure is 10% of mass plus 10%, rounded up to the half ton; it has a two-crew tripod cockpit and a standard gyro. Conversion gear is 5% of mass (a modern two-mode unit), rounded up to the half ton, and takes one critical slot in each leg. Tracks are 10% of mass, one slot in each of the three legs, as on a QuadVee. No vehicle structure, engine shielding or controls are weighed. A critical hit on any gear slot jams the current mode; a hit during a change fails the change.",
        "Engine and movement: one engine serves both modes. Walk MP is floor(rating / tons), run MP is 1.5 x walk; tracked cruise MP is floor(rating / tons), flank MP is 1.5 x cruise. The two movement rates therefore match. Example: an 80-ton hull with a 320-rated engine has walk 4, run 6 and cruise 4, flank 6.",
        "Mode change: a scenario starts in either mode. The change happens on the ground and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A tripod with a missing leg or a destroyed hip or leg actuator cannot change mode.",
        "Torso, arms and equipment: in 'Mech mode the torso twists 360 degrees; in vehicle mode there is no turret and weapons fire in the arcs printed on the sheet. A lift hoist, cargo bay and other support gear work in both modes with the same capacity. Arms fold forward as the recovery boom in vehicle mode.",
        "Damage, crew and heat: two crew serve in both modes. The unit uses the BattleMech heat scale in both modes. Armour and critical damage carry over; a leg hit in 'Mech mode counts as a motive hit in vehicle mode. A destroyed leg in 'Mech mode immobilizes the unit until repaired and prevents a mode change.",
      ],
    },
    {
      id: "tandem-rotor-vtol",
      name: "Tandem-rotor VTOL",
      short: "Fore-and-aft twin-rotor VTOL",
      status: "House rule; rules settled.",
      summary: "A VTOL with two rotors in line, fore and aft, turning opposite ways, so it needs no tail rotor and keeps more of its lift in thin air.",
      fluff: [
        "A tandem-rotor VTOL hangs from two rotors set one ahead of the other and turning opposite ways. Each rotor cancels the other's torque, so the craft needs no tail rotor, and all of the engine's power goes into lift. A long hull sits between the two rotor heads, and cargo and troops load through a ramp at the back.",
        "The layout is an old one. On Terra, tandem-rotor heavy lifters flew for more than a century and lifted a larger share of their own weight than most single-rotor machines; the very largest lifters, though, kept one big rotor. The gain is real but small: the tail rotor of a single-rotor craft takes roughly a tenth of the engine's power, and two rotors working together give much of that back. The research and its sources are in docs/house-rule-thin-atmosphere.md.",
        "Where the layout pays is high ground. A rotor's lift falls with the density of the air, and a craft with no tail rotor to feed keeps a little more of its margin when the air thins. Crews on high plateaus and thin-aired worlds prize tandem lifters for that: they still fly where a single-rotor craft of the same speed is grounded.",
      ],
      rules: [
        "Tandem rotor (fan-made, VTOL only): a second rotor head and its sync shaft, 2.5% of the vehicle's mass rounded up to the half ton, on top of the 10% rotor, in one critical slot in the body. The rotor is still one location with one armour value, and rotor hits apply as usual. Fan-made level; Battle Value 0 as an item.",
        "Thin air: a tandem-rotor VTOL loses 1 Cruising MP in thin atmosphere instead of 2 (-2\" Move instead of -4\" in Alpha Strike). Flank is the new cruise x 1.5, rounded down. All the other thin-air rules apply.",
        "Thin air (house rule, docs/house-rule-thin-atmosphere.md): no VTOL flies in vacuum or trace atmosphere, and for rotors ground above about 8,000 metres counts as trace. In thin atmosphere (about 3,000 to 8,000 metres) a VTOL loses 2 Cruising MP (-4\" Move in Alpha Strike), as the canon rules give; flank is the new cruise x 1.5, rounded down. If fewer than 3 Cruising MP (6\") are left, it cannot take off, and one in the air must land at once.",
        "Elevation, for a scenario on a world with standard air at sea level: up to about 3,000 metres the air is standard; about 3,000 to 8,000 metres is thin; above about 8,000 metres counts as trace for rotors. A scenario may set its own atmosphere instead.",
      ],
    },
    {
      id: "dive-boat",
      name: "Dive boat",
      short: "Hydrofoil to submarine",
      status: "Approved class; rules settled.",
      summary: "A hydrofoil that folds its foils into dive planes and becomes a submarine.",
      fluff: [
        "A dive boat is a hydrofoil that can fold its foils into dive planes and become a submarine. It joins two wet-navy ideas that already share the same water hexes and the same 20 to 100-ton band. On the surface it runs fast and cannot hide. Under the water it hides and cannot run. The dive boat gives one crew both choices.",
        "The class shares one lift and dive assembly. The 10% assembly that carries the hydrofoil's foils also holds the dive planes and ballast tanks. In hydrofoil mode the hull rides on its foils; in submarine mode the foils fold into dive planes and the ballast tanks take the hull under. Conversion gear adds 5% of mass, rounded up to the half ton, in one critical slot in the body. One engine serves both modes.",
        "The two modes do not get the same speed. A hydrofoil has a much higher suspension factor than a submarine, so the same engine drives the boat fast on the surface and slowly under the water. The Moat DVB-1 is the 30-ton sample: its 90-rated engine gives hydrofoil cruise 8 and flank 12, and submarine cruise 4 and flank 6. It carries two medium lasers in a turret, an SRM-4 and an LRM-5, with 8 tons of armour.",
        "The change happens in water of Depth 1 or more and takes one full turn with no movement and no fire. During that turn the boat counts as a surface vessel. At the end it is in the new mode in the same hex, on the surface as a hydrofoil or at a chosen depth of 1 or more as a submarine. It cannot change on land or in Depth 0 water. A submarine at Depth 1 or more is submerged and uses the standard underwater combat rules; only weapons on the Underwater Weapon Ranges table or torpedoes can fire there.",
        "The class is a niche because most maps have little deep water, but on a river, lake or coast it runs fast, dives to hide from aircraft and artillery, and surfaces to strike. A dive boat may mount torpedo launchers in place of standard SRM or LRM launchers, with torpedo ammunition; the Moat keeps its standard missiles, so only its medium lasers fire underwater. A critical hit on the conversion gear jams the current mode; a hit during a change fails the change. A critical hit that destroys the lift or dive equipment locks the boat in its current mode until repaired.",
      ],
      rules: [
        "Mass and rules level: a hydrofoil combat vehicle of 20 to 100 tons that can become a submarine. Both modes use the same mass, engine, armour, weapons, ammunition, heat sinks and gear. The shared lift and dive assembly is 10% of mass, rounded up to the half ton; conversion gear is 5% of mass in one critical slot in the body.",
        "Mode change: a scenario starts in either mode. The crew changes mode in a water hex of Depth 1 or more. The change takes one full turn with no movement and no fire; during that turn the boat counts as a surface vessel. At the end it is in the new mode in the same hex, on the surface as a hydrofoil or at a chosen depth of 1 or more as a submarine. It cannot change on land or in Depth 0 water.",
        "Underwater combat: a submarine at Depth 1 or more is submerged and uses the standard underwater combat rules (Total Warfare pp. 108-109 and 121). Only weapons on the Underwater Weapon Ranges table or torpedoes can fire underwater. A submerged boat can attack or be attacked only by another unit underwater, except with torpedoes; an attack against a surface vessel can always be made.",
        "Torpedoes: a dive boat may mount torpedo launchers (SRT or LRT) in place of standard SRM or LRM launchers, with torpedo ammunition. Each mount is one or the other, never both, at the same mass and slots. Torpedoes fire only from or into a water hex of Depth 1 or more, with line of sight through water of Depth 1 or more (Total Warfare p. 138).",
        "Damage and mode lock: a critical hit on the conversion gear jams the current mode; a hit during a change fails the change. The shared lift and dive assembly has no critical slot of its own, but a critical hit that destroys the lift or dive equipment locks the boat in its current mode until repaired.",
      ],
    },
  ],
  units: [
    {
      id: "gabion-gbn-2s",
      classId: "emplacement-vehicle",
      name: "Gabion GBN-2S",
      line: "Emplacement Vehicle (EV), tracked combat vehicle, 80 tons, Inner Sphere, ilClan (3151)",
      status: "House-rule production unit. Checked against Total Warfare, TechManual and Tactical Operations.",
      summary:
        "A defensive gun that can escort itself. The Gabion drives to its position on tracks, drops four outriggers and two recoil spades, and fires its Sniper as full artillery. On the move it fires the same gun as a reduced-charge direct-fire cannon.",
      fields: [
        { label: "Type", value: "Combat vehicle, tracked, Inner Sphere" },
        { label: "Mass", value: "80 tons" },
        { label: "Chassis", value: "Arcturan HVT-8 standard" },
        { label: "Engine", value: "320 XL fusion, 17.5 tons" },
        { label: "Speed", value: "Cruise 4, flank 6 (64 km/h)" },
        { label: "Armour", value: "18 tons standard, 288 points: front 70, sides 50/50, rear 40, turret 78" },
        { label: "Turret", value: "2 tons" },
        { label: "Armament", value: "1 Sniper artillery piece, 3 machine guns" },
        { label: "Ammunition", value: "4 tons Sniper (40 rounds), 0.5 ton machine gun (100 rounds)" },
        { label: "Emplacement gear", value: "4 tons (5%), 1 critical slot in the body" },
        { label: "Battle Value", value: "1046 base; 1151 with the house rule's +10% gear modifier" },
        { label: "Cost", value: "16,878,750 C-bills" },
        { label: "Manufacturer", value: "Arcturan Heavy Vehicles, Arcturus" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Gabion GBN-2S is an 80-ton tracked Emplacement Vehicle built by Arcturan Heavy Vehicles on Arcturus. It is a defensive gun that can escort itself: the crew drives it to the firing position, braces it, and lets the Sniper speak for the defence. The sales line is simple: it drives there, it digs in, it reaches out.",
        },
        {
          heading: "Capabilities",
          text: "The Gabion carries a 320-rated XL fusion engine (17.5 tons) that gives cruise 4 and flank 6, a 2-ton turret, and 18 tons of standard armour (288 points: front 70, sides 50/50, rear 40, turret 78). Its main gun is a Sniper artillery piece with 4 tons of ammunition (40 rounds) in one bin. In mobile mode the turret traverses and the Sniper fires a short charge: 10 damage out to 12 hexes, with a minimum range of 2. The shot is direct fire and cannot be indirect. To lock, the crew spends 0 MP, keeps its facing, and declares at the end of the Movement Phase. The emplacement gear (4 tons, 5% of mass, one critical slot in the body) drops four outriggers and two recoil spades and locks the turret with the hull. The Gabion cannot fire on that turn, and while locked it cannot move, turn, be towed or be carried. From the next turn the Sniper fires as full artillery: 18 mapsheets, with full blast, scatter and flight time, into the locked arc. Unlocking takes one full turn immobile with no fire. Every direct-fire attack on a locked Gabion gets -4 to hit and may be an aimed shot.",
        },
        {
          heading: "Infantry defence",
          text: "Three machine guns cover the hull: two forward and one rear, with 100 rounds in a 0.5-ton CASE-protected bin. The rear gun covers the arc the Sniper cannot reach when locked, and the machine guns give the crew a close defence against infantry and light vehicles.",
        },
        {
          heading: "Damage and Battle Value",
          text: "A motive hit while the Gabion is locked keeps it locked until repaired. Losing the Sniper does not trap the crew; the vehicle may unlock normally. A critical hit on the emplacement gear jams the current mode for the rest of the game. Battle Value is 1046 base, or 1151 with the house rule's +10% gear modifier.",
        },
        {
          heading: "Deployment",
          text: "The Lyran Commonwealth buys the Gabion for static defence of repair depots and drop ports from 3151. Mercenary commands use it as a fire base that can move between positions without a prime mover. It works best with spotters and escorts, because a locked gun is easy to hit and easy to silence.",
        },
        {
          heading: "Other hulls",
          text: "Each chassis carries one tube type and one ammunition bin. The Thumper hull and the Long Tom hull are separate designs with their own record sheets, not variants of the Gabion, because the mass of the gun and its ammunition does not balance across a swap. The class never uses Arrow IV; a rocket has no reduced charge.",
        },
        {
          heading: "Notable",
          text: "Sergeant Vela Ortiz of the 12th Donegal Guards held a river crossing for six hours with two Gabions. She used the short charge at 10 hexes to hold back a hover tank company, then the full charge to break the follow-up. Her crew painted DIG IN, DIG OUT on the barrel.",
        },
      ],
      notes: [
        "House rule: lockdown artillery vehicles (docs/house-rule-lockdown-artillery.md). Record sheet is built; use the Record sheet button above.",
        "The name is checked: no canon unit called Gabion was found on Sarna, mech.guide or Mordel.Net.",
      ],
    },
    {
      id: "ravelin-rvl-1",
      classId: "vtolam",
      name: "Ravelin RVL-1",
      line: "VTOLAM (VTOL vehicle to light 'Mech), 30 tons, Inner Sphere, ilClan (3152)",
      status: RULES_SETTLED,
      summary:
        "A 30-ton scout VTOLAM. It flies as a VTOL, lands, folds its rotor mast across its back and stands up as a light biped 'Mech. One 120-rated engine, one weapon fit and one crewman serve both modes.",
      fields: [
        { label: "Type", value: "VTOLAM: VTOL vehicle to biped 'Mech" },
        { label: "Mass", value: "30 tons in both modes" },
        { label: "Class limits", value: "20 to 60 tons; 20-30 standard VTOL, 35-60 super-heavy VTOL (Advanced rules)" },
        { label: "VTOL mode", value: "Cruise 8, flank 12; rotor" },
        { label: "'Mech mode", value: "Walk 4, run 6; no jump jets" },
        { label: "Build", value: "One build, as the 'Mech; the VTOL record is its mode sheet" },
        { label: "Conversion equipment", value: "4.5 tons (15% of mass: rotor 10%, conversion gear 5%), body in VTOL mode, center torso in 'Mech mode" },
        { label: "Engine", value: "120 standard fusion" },
        { label: "Heat sinks", value: "11 single" },
        { label: "Armament", value: "2 medium lasers, 1 SRM-4, 1 machine gun" },
        { label: "Ammunition", value: "1 ton SRM-4 (25 shots), 0.5 ton machine gun (100 shots)" },
        { label: "Armour", value: "6.5 tons standard (104 points)" },
        { label: "Battle Value", value: "VTOL 770; 'Mech 751" },
        { label: "Cost", value: "3,341,520 C-bills" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Ravelin RVL-1 is the 30-ton scout of the VTOLAM class. In VTOL mode it is a fast scout and spotter; on the ground its rotor mast folds across the back of the hull and the hull stands on two legs as a light 'Mech. One crewman flies the craft and pilots the 'Mech, and one 120-rated engine serves both modes. The class fills the gap below the 55-ton LAM and above the QuadVee's vehicle frame.",
        },
        {
          heading: "Capabilities",
          text: "In VTOL mode the 120-rated engine gives cruise 8 and flank 12. In 'Mech mode it gives walk 4 and run 6. It mounts no jump jets: the rotor gives its lift. It carries no jet booster, so the same sheet serves the older rulebooks that offer the Ravelin. The Ravelin carries two medium lasers, an SRM-4 with 1 ton of ammunition (25 shots) and a machine gun with 0.5 ton of ammunition (100 shots). Six and a half tons of standard armour (104 points) cover the hull, and weapons, ammunition, armour and eleven heat sinks stay with the unit in both modes. The SRM-4 sits in the right torso and its ammunition in the left with the machine gun, two tons a side, so the hull hangs level under the rotor. The unit is built once, as the 'Mech; the 4.5 tons of conversion equipment are the rotor (3 tons, 10%) and the conversion gear (1.5 tons, 5%), and nothing else is weighed for VTOL mode. The unit uses the BattleMech heat scale in both modes. Battle Value is 770 in VTOL mode and 751 in 'Mech mode; the cost is 3,341,520 C-bills.",
        },
        {
          heading: "Mode change and damage",
          text: "Conversion gear is 1.5 tons (5% of mass, a modern two-mode unit; with the 3-ton rotor it makes the 15% conversion equipment) and takes one critical slot: the body in VTOL mode and the center torso in 'Mech mode. A scenario starts in either mode. The change happens only on the ground, never in the air or while prone, and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A critical hit on the gear jams the current mode for the rest of the game, and a hit during a change fails the change and leaves the old mode. Rotor damage applies only in VTOL mode; a destroyed rotor forces a crash. A survivor may change to 'Mech mode on the ground if the gear still works, but cannot return to VTOL mode until the rotor is repaired. A forced landing leaves the unit in VTOL mode on the ground.",
        },
        {
          heading: "Deployment",
          text: "Scout and spotter units use the Ravelin to fly ahead, watch ground, and spot for artillery and the line. When a rotor would draw fire, the crew lands behind cover, folds the mast and walks out as a light 'Mech. The light armour and weapon fit make it a scout, not a line fighter.",
        },
        {
          heading: "Class limits",
          text: "The VTOLAM class covers 20 to 60 tons in 5-ton steps. A 20 to 30-ton hull uses standard VTOL rules; a 35 to 60-ton hull uses super-heavy VTOL rules and needs Advanced rules. The 'Mech mode is always a standard biped 'Mech, never a superheavy 'Mech. The unit is built once, as the 'Mech; the rotor and conversion gear take 15% of mass, rounded up to the half ton. The LAM tops out at 55 tons and the QuadVee is a quad 'Mech that becomes a vehicle; a VTOL that becomes a biped 'Mech is neither. The Ravelin is a 30-ton standard-rules sample and the team's own VTOLAM, not the forum VTOLAM by any other maker.",
        },
      ],
      notes: [
        "Approved class with settled VTOLAM rules (docs/fan-tro-transformables.md section 5.1). Record sheets are built for both modes; use the Record sheet buttons above.",
        "Mass band: 20 to 60 tons. 20 to 30 tons use standard VTOL rules; 35 to 60 tons use super-heavy VTOL movement at Advanced rules. The Ravelin is a 30-ton standard-rules sample.",
        "The name is checked: no canon unit called Ravelin was found on Sarna, mech.guide or Mordel.Net.",
      ],
    },
    {
      id: "glacis-glc-1",
      classId: "vtolam",
      name: "Glacis GLC-1",
      line: "VTOLAM (VTOL vehicle to heavy 'Mech), 60 tons, Inner Sphere, ilClan (3152)",
      status: RULES_SETTLED,
      summary:
        "A 60-ton line VTOLAM. It flies as a super-heavy VTOL with a TAG, an LRM-10 and two medium lasers, lands, folds its rotor mast and stands up as a 60-ton biped 'Mech with the same weapons.",
      fields: [
        { label: "Type", value: "VTOLAM: VTOL vehicle to biped 'Mech" },
        { label: "Mass", value: "60 tons in both modes" },
        { label: "Class limits", value: "20 to 60 tons; 60-ton super-heavy VTOL (Advanced rules)" },
        { label: "VTOL mode", value: "Cruise 7, flank 11; 60-ton super-heavy VTOL frame" },
        { label: "'Mech mode", value: "Walk 4, run 6; no jump jets" },
        { label: "Build", value: "One build, as the 'Mech; the VTOL record is its mode sheet" },
        { label: "Engine", value: "240 XL fusion (6 tons)" },
        { label: "Structure", value: "6 tons standard" },
        { label: "Conversion equipment", value: "9 tons (15% of mass: rotor 10%, conversion gear 5%), body in VTOL mode, center torso in 'Mech mode" },
        { label: "Jet booster", value: "VTOL Jet Booster, 1 ton, center torso; VTOL mode only" },
        { label: "Heat sinks", value: "15 single" },
        { label: "Armament", value: "2 medium lasers, 1 LRM-10, 1 TAG; a small shield on each arm in 'Mech mode" },
        { label: "Ammunition", value: "3 tons LRM-10 (36 shots), with CASE in both side torsos" },
        { label: "Armour", value: "11 tons standard (176 points)" },
        { label: "Battle Value", value: "VTOL 1,223; 'Mech 1,335" },
        { label: "Cost", value: "23,166,080 C-bills" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Glacis GLC-1 is the 60-ton line sample of the VTOLAM class. It is a super-heavy VTOL that lands, folds its rotor assembly into its back and stands up as a 60-ton biped 'Mech. The same hull carries a TAG, an LRM-10 and two medium lasers in both modes. A crew of one flies and fights the machine in both modes.",
        },
        {
          heading: "Capabilities",
          text: "The Glacis is built once, as a 60-ton 'Mech. The 240-rated XL fusion engine (6 tons) gives 'Mech walk 4 and run 6 and VTOL cruise 7 and flank 11. It mounts no jump jets: the rotor gives its lift, and a 1-ton VTOL Jet Booster in the center torso gives a burst of speed in VTOL mode. The 9 tons of conversion equipment are the rotor (6 tons, 10%) and the conversion gear (3 tons, 5%), and nothing else is weighed for VTOL mode. The Glacis carries two medium lasers, an LRM-10 with 3 tons of ammunition (36 shots) behind CASE and a TAG, with 11 tons of standard armour (176 points) and 15 single heat sinks, one in each leg. The weight hangs level for flight: each arm holds a small shield and a medium laser, and each side torso holds 6.5 tons (the LRM-10 and a ton of ammunition on the right; the TAG, two tons of ammunition and three heat sinks on the left). In 'Mech mode the two small shields (Damage Absorption 3, Damage Capacity 11 each) are sloped plates, the glacis the machine is named for; in VTOL mode they stow against the hull. Both record sheets carry the same weapons and the same 176 armour points. Battle Value is 1,223 in VTOL mode and 1,335 in 'Mech mode.",
        },
        {
          heading: "Mode change and damage",
          text: "Conversion gear is 3 tons (5% of mass, a modern two-mode unit; with the 6-ton rotor it makes the 15% conversion equipment) and takes one critical slot: the body in VTOL mode and the center torso in 'Mech mode. A scenario starts in either mode. The change happens only on the ground, never in the air or while prone, and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A critical hit on the gear jams the current mode for the rest of the game, and a hit during a change fails the change. Rotor damage applies only in VTOL mode; a destroyed rotor forces a crash. A survivor may change to 'Mech mode on the ground if the gear works, but cannot return to VTOL mode until the rotor is repaired. A forced landing leaves the unit in VTOL mode on the ground.",
        },
        {
          heading: "Deployment",
          text: "Line companies use the Glacis as a flying spotter and fire-support gunship. The TAG marks a target for the LRM-10 and for the rest of the line, while the two medium lasers cover close defence. It can set down behind cover and stand up as a 60-ton 'Mech. The XL engine frees the tonnage for the second shield and the third ton of ammunition, at a price: the Glacis costs 16,446,080 C-bills.",
        },
        {
          heading: "Class limits",
          text: "The LAM stops at 55 tons. The super-heavy VTOL rules (Tactical Operations: Advanced Units and Equipment p. 190) let a VTOL reach 60 tons at Advanced rules. With the same frame standing as a standard biped 'Mech, the class covers 20 to 60 tons: 20 to 30 standard rules, 35 to 60 super-heavy VTOL at Advanced rules. The unit is built once, as the 'Mech, with 10% conversion gear; the super-heavy VTOL rules set only its VTOL movement (suspension factor 230 at 55 to 60 tons). The Glacis is the 60-ton Advanced-rules sample.",
        },
      ],
      notes: [
        "Approved class with settled VTOLAM rules (docs/fan-tro-transformables.md section 5.1). Record sheets are built for both modes; use the Record sheet buttons above.",
        "Mass band: 20 to 60 tons. 20 to 30 tons use standard VTOL rules; 35 to 60 tons use super-heavy VTOL movement at Advanced rules. The Glacis is the 60-ton Advanced-rules sample.",
        "The 'Mech sheet weighs exactly 60 tons and is the build of record. The VTOL sheet is its mode sheet and is not weighed on its own: a super-heavy VTOL has one rotor, sized at 10% of mass, and it is the larger part of the 15% conversion equipment.",
        "The name is checked on 15 December 2026: no canon unit called Glacis was found on Sarna.",
      ],
    },
    {
      id: "redoubt-rdt-1",
      classId: "shuttle-lam",
      name: "Redoubt RDT-1",
      line: "Shuttle LAM (assault shuttle Small Craft to superheavy 'Mech), 150 tons, Inner Sphere, ilClan (3152)",
      status: RULES_SETTLED,
      summary:
        "A 150-ton assault shuttle that lands, folds its wings into its back and stands up as a superheavy 'Mech. A turreted Sniper, two medium lasers and 18 tons of armour serve both modes.",
      fields: [
        { label: "Type", value: "Shuttle LAM: Small Craft (assault shuttle) to superheavy 'Mech" },
        { label: "Mass", value: "150 tons in both modes" },
        { label: "Build", value: "One build, as the superheavy 'Mech; the shuttle record is its mode sheet" },
        { label: "Shuttle mode", value: "Thrust 3/5; SI 40; 5 tons of fuel; crew 4 (3 to run, 1 gunner); 5-ton troop bay, 5-ton cargo hold, steerage quarters for 4" },
        { label: "'Mech mode", value: "Walk 2, run 3; superheavy chassis (30 tons of structure); carries the shuttle's infantry bay, quarters, 4 tons of fuel and 5-ton cargo bay as separate items" },
        { label: "Conversion equipment", value: "15 tons (15% of mass: flight drive 10%, conversion gear 5%), landing frame in shuttle mode, center torso in 'Mech mode" },
        { label: "Armament", value: "1 Sniper artillery piece in a turret, 2 medium lasers" },
        { label: "Ammunition", value: "2 tons Sniper (20 rounds)" },
        { label: "Armour", value: "18 tons standard: 288 points in 'Mech mode; 448 in shuttle mode, where a Small Craft adds its SI (40) to each of its four facings free" },
        { label: "Battle Value", value: "Shuttle 1,384; 'Mech 1,782" },
        { label: "Cost", value: "37,700,250 C-bills" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Redoubt RDT-1 is a 150-ton Shuttle LAM: an aerodyne assault shuttle that does not need a 'Mech bay. It lands on the edge of the fight, folds its wings into its back and stands up on two legs. It then fights as a superheavy 'Mech and walks off under its own power. One power plant gives thrust 3/5 in shuttle mode and walk 2, run 3 in 'Mech mode, with no jump jets. Four crew serve in both modes: three run the craft and one gunner. The unit uses the BattleMech heat scale in both modes and carries 10 single heat sinks.",
        },
        {
          heading: "Capabilities",
          text: "The Redoubt is built once, as a 150-ton superheavy 'Mech. In shuttle mode it carries a 5-ton infantry bay (one foot platoon), a 5-ton cargo bay, steerage quarters for four and 5 tons of fuel; in 'Mech mode the build carries each of them as its own item (a 5-ton infantry bay, four 5-ton steerage quarters, 4 tons of fuel in a liquid cargo bay and the 5-ton cargo bay, 34 tons in all), with the first ton of fuel inside the conversion gear. The superheavy chassis's 30 tons of structure are the shuttle's frame, which gives SI 40 at the Small Craft rate; like any Small Craft it adds that SI to each facing's armour. In 'Mech mode it walks 2 and runs 3. Both modes carry 18 tons of standard armour (288 points, 448 in shuttle mode with the SI bonus), two medium lasers and a Sniper artillery piece in a turret with 2 tons of ammunition (20 rounds) in two 1-ton bins. In shuttle mode all weapons fire only into the nose arc. In 'Mech mode the Sniper may traverse as a turret and can fire full artillery when the 'Mech stands still.",
        },
        {
          heading: "Mode change and damage",
          text: "Conversion equipment is 15 tons (15% of mass: the flight drive, 10%, and the conversion gear, 5%): the landing frame in shuttle mode and the center torso in 'Mech mode. A scenario starts in either mode. The change happens only on the ground, never in flight, and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A critical hit on the gear jams the current mode; a hit during a change fails it. Destroying the landing frame or the shuttle wings locks the unit in its current mode until repaired. A shuttle that crashes or suffers SI 0 is destroyed before it can change.",
        },
        {
          heading: "Why a shuttle",
          text: "A Small Craft and a superheavy 'Mech share the 100 to 200 ton band. That overlap makes the Small Craft the one aerospace unit that can become a ground 'Mech without new mass classes. A DropShip is far too heavy. The Shuttle LAM class covers 100 to 200 tons in 5-ton steps at Advanced rules: shuttle mode is an aerodyne or spheroid Small Craft, and 'Mech mode is a superheavy biped BattleMech. The unit is built once, as the 'Mech, and the shuttle is its mode sheet, a true Small Craft with SI. One power plant gives 1 to 3 Walking MP and 1 to 3 Safe Thrust (Thrust 1/2 to 3/5), fixed when the hull is laid down. No jump jets are mounted unless bought as BattleMech equipment, and they work only in 'Mech mode.",
        },
        {
          heading: "Deployment",
          text: "Assault forces use the Redoubt to land beyond the guns, stand up and fight as a slow artillery 'Mech, or to bring supplies and troops forward without a 'Mech bay. The class is rare because the superheavy chassis is expensive, and the flight drive and conversion gear take another 15% of the mass. Crews train to land, stand up and fight as a slow artillery 'Mech.",
        },
      ],
      notes: [
        "Approved class with settled Shuttle LAM rules (docs/fan-tro-transformables.md section 5.6). Record sheets are built for both modes; use the Record sheet buttons above. Crew 4: three to run the craft and one gunner.",
        "Beyond the 55-ton LAM limit: the class has its own construction rules for 100 to 200-ton assault shuttles that stand as superheavy 'Mechs.",
        "The name is checked: no canon unit called Redoubt was found on Sarna, mech.guide or Mordel.Net.",
      ],
    },
    {
      id: "palisade-pls-1",
      classId: "motive-shift-vehicle",
      name: "Palisade PLS-1",
      line: "Motive-shift vehicle (hover to WiGE), 50 tons, Inner Sphere, ilClan (3152)",
      status: RULES_SETTLED,
      summary:
        "A 50-ton motive-shift vehicle. It runs on a hover cushion, lifts its skirts and spreads stub wings on the ground, and crosses broken ground or water as a WiGE. One hull, one 175-rated engine and one forward gun fit serve both modes.",
      fields: [
        { label: "Type", value: "Motive-shift combat vehicle: hover to WiGE" },
        { label: "Mass", value: "50 tons" },
        { label: "Engine", value: "175 standard fusion, 10.5 tons; 14 single heat sinks (4 tons added)" },
        { label: "Hover mode", value: "Cruise 8, flank 12" },
        { label: "WiGE mode", value: "Cruise 6, flank 9" },
        { label: "Conversion gear", value: "2.5 tons (5% of mass), one critical slot in the body" },
        { label: "Armament", value: "1 large laser, 2 medium lasers, 1 SRM-4" },
        { label: "Ammunition", value: "1 ton SRM-4 (25 shots)" },
        { label: "Armour", value: "10.5 tons standard (168 points)" },
        { label: "Battle Value", value: "Hover 1,076; WiGE 954" },
        { label: "Cost", value: "Hover 2,778,333.34; WiGE 4,167,500 C-bills" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Palisade PLS-1 is the 50-ton sample of the motive-shift vehicle. In hover mode it rides on its air cushion at cruise 8 and flank 12. On the ground the skirts lift and the stub wings unfold, and the same hull flies as a WiGE at cruise 6 and flank 9. One 175-rated standard fusion engine (10.5 tons) and 14 single heat sinks serve both modes. Both modes use the same mass, structure, controls, engine, armour, weapons, ammunition, heat sinks and gear. The crew is the standard vehicle crew, and the unit uses vehicle heat rules in both modes.",
        },
        {
          heading: "Capabilities",
          text: "The Palisade carries one large laser, two medium lasers and an SRM-4 with 1 ton of ammunition (25 shots), all fixed forward in a hull with no turret. Ten and a half tons of standard armour give 168 points: front 52, sides 41/41 and rear 34. The hull shares a 10% lift assembly (5 tons) that is the hover skirts and lift fans in hover mode and the lift equipment and stub wings in WiGE mode. Structure is 10% of mass. One engine serves both modes, but the WiGE mode uses the lower WiGE suspension factor and so trades speed for terrain crossing; a WiGE needs at least 5 cruising MP. The class uses standard rules and covers 20 to 50 tons in 5-ton steps.",
        },
        {
          heading: "Mode change and damage",
          text: "Conversion gear is 2.5 tons (5% of mass) in one critical slot in the body. A scenario starts in either mode. The change happens only on the ground and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A WiGE in flight cannot change mode. A critical hit on the conversion gear jams the current mode for the rest of the game; a hit during a change fails the change and leaves the old mode. Motive hits apply in the current mode. A destroyed lift assembly or motive system locks the current mode until repaired, but a unit on the ground can still change if its conversion gear works.",
        },
        {
          heading: "Deployment",
          text: "Scout and raider units use the Palisade on roads and open plains in hover mode, then switch to WiGE mode to cross a river, a marsh or cratered ground. It is a scout and raider, not a line tank: the shared lift assembly and conversion gear take mass that a pure hover tank would spend on armour or guns. Crews pick the mode before the battle line closes, because a change takes a full turn and a WiGE in flight cannot make it.",
        },
      ],
      notes: [
        "Approved class with settled motive-shift rules (docs/fan-tro-transformables.md section 5.4). Record sheets are built for both modes; use the Record sheet buttons above.",
        "The name is checked: no canon unit called Palisade was found on Sarna, mech.guide or Mordel.Net.",
      ],
    },
    {
      id: "bartizan-btz-1",
      classId: "rotor-wing-vehicle",
      name: "Bartizan BTZ-1",
      line: "Rotor-wing vehicle (VTOL vehicle to WiGE), 30 tons, Inner Sphere, ilClan (3152)",
      status: RULES_SETTLED,
      summary:
        "A 30-ton scout rotor-wing vehicle. It flies and hovers as a VTOL, lands, folds its rotor flat into a stub wing and skims the ground effect as a WiGE. One hull, one 100-rated engine and one crewman serve both modes.",
      fields: [
        { label: "Type", value: "Rotor-wing vehicle (RWV): VTOL vehicle to WiGE" },
        { label: "Mass", value: "30 tons in both modes" },
        { label: "VTOL mode", value: "Cruise 8, flank 12; rotor" },
        { label: "WiGE mode", value: "Cruise 6, flank 9; stub wing" },
        { label: "Engine", value: "100 standard fusion, 4.5 tons" },
        { label: "Rotor and wing", value: "3 tons (10% of mass), one assembly" },
        { label: "Conversion gear", value: "1.5 tons (5% of mass), body" },
        { label: "Armament", value: "2 medium lasers, 1 SRM-6, 1 TAG, 1 Beagle active probe" },
        { label: "Ammunition", value: "1 ton SRM-6 (15 shots)" },
        { label: "Armour", value: "8 tons standard (128 points)" },
        { label: "Battle Value", value: "VTOL 767; WiGE 661" },
        { label: "Cost", value: "VTOL 2,137,500; WiGE 2,186,250 C-bills" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Bartizan BTZ-1 is the 30-ton scout of the rotor-wing vehicle class. In VTOL mode it flies, hovers and spots for the line. On the ground the rotor mast folds flat, the blades lock side by side as a stub wing, and the hull rides the ground effect as a WiGE. A crew of one drives and fights in both modes. Both modes use the same mass, engine, armour, weapons, ammunition, heat sinks and gear. The unit uses vehicle heat rules in both modes.",
        },
        {
          heading: "Capabilities",
          text: "The Bartizan carries two medium lasers, an SRM-6 with 1 ton of ammunition (15 shots), a TAG and a Beagle active probe. Eight tons of standard armour give 128 points. Its 100-rated standard fusion engine (4.5 tons) gives VTOL cruise 8 and flank 12; in WiGE mode the lower suspension factor (80 against 140 for a 30-ton VTOL) gives cruise 6 and flank 9. The rotor and wing are one shared 3-ton assembly (10% of mass) with no critical slot of its own. A WiGE has no exposed rotor, but it cannot hover or pass through woods and hills. Battle Value is 767 in VTOL mode and 655 in WiGE mode.",
        },
        {
          heading: "Mode change and damage",
          text: "Conversion gear is 1.5 tons (5% of mass) in one critical slot in the body. A scenario starts in either mode. The change happens only on the ground and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A forced landing leaves the unit on the ground in VTOL mode. A critical hit on the conversion gear jams the current mode for the rest of the game; a hit during a change fails the change and leaves the old mode. Rotor hits apply only in VTOL mode, and a destroyed rotor forces a standard VTOL crash. A survivor may change to WiGE mode on the ground if its gear works, but cannot return to VTOL mode until the rotor is repaired. Because the rotor and wing are one assembly, keep its damage marked on both sheets; a destroyed rotor or lift assembly locks the current mode until repaired.",
        },
        {
          heading: "Deployment",
          text: "Scout and spotter units use the Bartizan to fly into a sector, hover behind cover, spot with the Beagle active probe and mark targets with the TAG. On the ground it folds the rotor and skims away as a WiGE, trading the exposed rotor for a wing that cannot hover. It is a scout, not a line fighter. Cost is 2,137,500 C-bills in VTOL mode and 2,186,250 C-bills in WiGE mode.",
        },
        {
          heading: "Class limits",
          text: "The class covers 10 to 60 tons in 5-ton steps. A 10 to 30-ton hull uses standard VTOL rules; a 35 to 60-ton hull uses super-heavy VTOL rules and needs Advanced rules. Structure is 10% of mass at 10 to 30 tons and a fifth of mass at 35 to 60 tons, counted in both modes. A WiGE can weigh up to 80 tons standard and 160 tons super-heavy, so the VTOL mode sets the ceiling of the class. The rotor and wing are the same 10% assembly, so conversion gear adds 5% of mass. The Bartizan is a 30-ton standard-rules sample.",
        },
      ],
      notes: [
        "Approved class with settled rotor-wing vehicle rules (docs/fan-tro-transformables.md section 5.3). Record sheets are built for both modes; use the Record sheet buttons above.",
        "Mass band: 10 to 60 tons. 10 to 30 tons use standard VTOL rules; 35 to 60 tons use super-heavy VTOL rules at Advanced rules and a fifth of mass for structure in both modes. The Bartizan is a 30-ton standard-rules sample.",
        "The name is checked: no canon unit called Bartizan was found on Sarna, mech.guide or Mordel.Net.",
      ],
    },
    {
      id: "buttress-bts-1",
      classId: "tripod-vehicle",
      name: "Buttress BTS-1",
      line: "Tripod vehicle (tripod BattleMech to tracked recovery vehicle), 80 tons, Inner Sphere, ilClan (3152)",
      status: RULES_SETTLED,
      summary:
        "An 80-ton recovery machine built on the tripod vehicle frame. It walks on three legs, lifts a wrecked 'Mech or cargo container with its hoist, then folds its legs into track frames and rolls home as a tracked recovery vehicle. One 320-rated XL engine, two crew and one support fit serve both modes.",
      fields: [
        { label: "Type", value: "Tripod vehicle (TV): tripod BattleMech to tracked recovery vehicle" },
        { label: "Mass", value: "80 tons in both modes" },
        { label: "'Mech mode", value: "Tripod; walk 4, run 6; 360-degree torso twist" },
        { label: "Vehicle mode", value: "Tracked; cruise 4, flank 6; no turret" },
        { label: "Build", value: "One build, as the tripod 'Mech; the vehicle record is its mode sheet" },
        { label: "Engine", value: "320 XL fusion engine (11.5 tons)" },
        { label: "Chassis", value: "9 tons tripod structure, 4-ton tripod cockpit (2 crew), 4-ton gyro" },
        { label: "Conversion gear", value: "4 tons (5% of mass, a modern two-mode unit), one critical slot in each leg" },
        { label: "Tracks", value: "8 tons (10% of mass), one critical slot in each leg" },
        { label: "Armament", value: "2 medium lasers, 2 machine guns" },
        { label: "Ammunition", value: "0.5 ton machine gun (100 shots)" },
        { label: "Equipment", value: "1 lift hoist (lifts up to 40 tons), 19-ton cargo bay" },
        { label: "Armour", value: "14 tons standard (224 points)" },
        { label: "Heat sinks", value: "10 single" },
        { label: "Battle Value", value: "'Mech 1,135; vehicle 898" },
        { label: "Cost", value: "21,164,700.01 C-bills" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Buttress BTS-1 is the 80-ton sample of the tripod vehicle class and the team's recovery machine. In 'Mech mode it stands on three legs, with a 360-degree torso twist and two arms for lifting. It walks over broken ground and water that would stop a truck, lifts a wrecked 'Mech or a cargo container with its lift hoist, then folds its side legs back as track frames, folds its center leg flat under the nose and folds its arms forward as a boom. It rolls home as an 80-ton tracked recovery vehicle. It is built once, as the tripod 'Mech; the vehicle record is a mode sheet with the same armour, weapons, ammunition, heat sinks and gear.",
        },
        {
          heading: "Capabilities",
          text: "One 320-rated XL fusion engine (11.5 tons) serves both modes. It gives walk 4 and run 6 in 'Mech mode, and cruise 4 and flank 6 in tracked mode, as a QuadVee's tracks give cruise equal to walk. The tripod chassis has 9 tons of structure, a 4-ton two-crew cockpit and a 4-ton gyro. The Buttress carries two medium lasers and two machine guns with 0.5 ton of ammunition (100 shots), 14 tons of standard armour (224 points), a lift hoist that can lift up to 40 tons and a 19-ton cargo bay. Ten single heat sinks serve both modes. Four tons of conversion gear and eight tons of tracks, each one slot in every leg, make the tracked mode; nothing else is weighed for it. The lift hoist, cargo bay and other support gear work in both modes with the same capacity. In vehicle mode there is no turret and weapons fire in the arcs printed on the sheet; in 'Mech mode the torso twists 360 degrees. Armour and critical damage carry over between modes; a leg hit in 'Mech mode counts as a motive hit in vehicle mode.",
        },
        {
          heading: "Mode change and damage",
          text: "Conversion gear is 4 tons (5% of mass, a modern two-mode unit) and takes one critical slot in each leg. A scenario starts in either mode. The change happens only on the ground and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A critical hit on any gear slot jams the current mode; a hit during a change fails the change. A tripod with a missing leg or a destroyed hip or leg actuator cannot change mode. A destroyed leg in 'Mech mode immobilizes the unit until repaired and prevents a mode change. Two crew serve in both modes, and the unit uses the BattleMech heat scale in both modes.",
        },
        {
          heading: "Why this class is new",
          text: "The QuadVee proves that a 'Mech can fold into a tracked vehicle for 10 percent of its mass in conversion equipment and 10 percent in tracks; a modern two-mode design needs only half that gear. A tripod adds a third leg, which gives a stable base for lifting and a 360-degree torso. The support role earns the gear: the machine lifts and carries loads that a tank cannot reach, then hauls them on tracks. The class covers 55 to 100 tons in 5-ton steps at Advanced rules: 'Mech mode is a standard tripod, and vehicle mode is a tracked combat vehicle. The tripod's structure is 10% of mass plus 10%, rounded up to the half ton, and it uses a two-crew tripod cockpit and a standard gyro.",
        },
        {
          heading: "Deployment",
          text: "Recovery crews use the Buttress to walk into a wreck site, lift the load and carry it out under its own power. It is a support machine, not a line fighter: its two medium lasers and two machine guns cover the crew while it works. QuadVee engineering made the folding leg practical, and the third leg gives the tracked mode a stable towing platform while keeping the 'Mech from tipping under a lifted load.",
        },
      ],
      notes: [
        "Approved class with settled tripod vehicle rules (docs/fan-tro-transformables.md section 5.5). Record sheets are built for both modes; use the Record sheet buttons above.",
        "Uses the core rules for tripod 'Mechs (Interstellar Operations: Alternate Eras) and the QuadVee conversion-gear model.",
        "The name is checked: no canon unit called Buttress was found on Sarna, mech.guide or Mordel.Net.",
      ],
    },
    {
      id: "barbican-brb-1",
      classId: "tandem-rotor-vtol",
      name: "Barbican BRB-1",
      line: "Tandem-rotor VTOL transport, 60 tons, Inner Sphere, ilClan (3152)",
      status: "House rule; rules settled. Record sheet built.",
      summary:
        "A 60-ton super-heavy VTOL transport on two tandem rotors. It carries an infantry platoon and 15 tons of cargo, with a medium laser and two machine guns for its own defence.",
      fields: [
        { label: "Type", value: "Super-heavy VTOL, tandem rotor" },
        { label: "Mass", value: "60 tons; super-heavy VTOL frame (Advanced rules)" },
        { label: "Movement", value: "Cruise 6, flank 9; in thin atmosphere cruise 5, flank 7" },
        { label: "Engine", value: "130 standard fusion (7 tons)" },
        { label: "Structure", value: "12 tons (a fifth of mass)" },
        { label: "Rotor", value: "6 tons (10% of mass) and a 1.5-ton tandem rotor (2.5%), body" },
        { label: "Armament", value: "1 medium laser (front), 2 machine guns (front and rear)" },
        { label: "Ammunition", value: "Half a ton of machine gun ammunition (100 rounds)" },
        { label: "Armour", value: "9 tons standard (144 points: front 44, sides 36, rear 26, rotor 2)" },
        { label: "Transport", value: "4-ton infantry compartment; 15 tons of cargo" },
        { label: "Crew", value: "3" },
        { label: "Battle Value", value: "523" },
        { label: "Cost", value: "3,195,000 C-bills" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Barbican BRB-1 is a heavy transport VTOL built on the super-heavy VTOL frame, with a rotor at each end of a long hull and a loading ramp at the back. It carries an infantry platoon and 15 tons of cargo. A barbican is the fortified gate in front of a castle; the Barbican is the gate a line unit's supplies and troops pass through.",
        },
        {
          heading: "Capabilities",
          text: "A 130-rated standard fusion engine gives cruise 6 and flank 9. The two rotors take 7.5 tons in all: the 6-ton rotor every VTOL carries and the 1.5-ton tandem head and sync shaft. Nine tons of standard armour give 144 points, heaviest at the front. A medium laser in the nose and a machine gun at each end keep infantry and light vehicles off the landing zone; the Barbican is not meant to fight.",
        },
        {
          heading: "Thin air",
          text: "The tandem rotor is why the Barbican exists. In thin atmosphere a single-rotor VTOL loses 2 Cruising MP; the Barbican loses only 1 and keeps cruise 5, flank 7. Under the team's thin-air rule a VTOL left with fewer than 3 Cruising MP cannot take off, so the Barbican still flies on high ground where slower single-rotor transports are grounded. In trace atmosphere or vacuum it cannot fly at all.",
        },
        {
          heading: "Deployment",
          text: "Garrison and line commands on high plateaus and thin-aired worlds use the Barbican to move infantry and supplies between positions. It lands, drops its platoon or cargo over the ramp, and leaves; its armour is there to survive the approach.",
        },
      ],
      notes: [
        "House rule: the tandem rotor and the thin-air rule are in docs/house-rule-thin-atmosphere.md. The Classic map board (the Atmosphere optional rule) and Alpha Strike and Aces play (the Atmosphere choice) enforce it; the sheet and the Alpha Strike card also carry it in their notes. The card's TNDM ability marks the tandem rotor for Alpha Strike play.",
        "The Barbican is not a transformable: it has no conversion gear and one record sheet.",
        "The name is checked on 16 December 2026: no canon unit called Barbican was found on Sarna or in the MegaMek and Mordel.Net unit data.",
      ],
    },
    {
      id: "moat-dvb-1",
      classId: "dive-boat",
      name: "Moat DVB-1",
      line: "Dive boat (hydrofoil to submarine), 30 tons, Inner Sphere, ilClan (3152)",
      status: RULES_SETTLED,
      summary:
        "A 30-ton dive boat. It runs fast on the surface as a hydrofoil, folds its foils into dive planes and submerges as a submarine. One 90-rated engine and one weapon fit serve both modes, with a crew of two.",
      fields: [
        { label: "Type", value: "Dive boat: hydrofoil combat vehicle to submarine" },
        { label: "Mass", value: "30 tons in both modes" },
        { label: "Hydrofoil mode", value: "Cruise 8, flank 12; lift equipment" },
        { label: "Submarine mode", value: "Cruise 4, flank 6; dive equipment" },
        { label: "Engine", value: "90 standard fusion, 4.5 tons" },
        { label: "Lift and dive assembly", value: "3 tons (10% of mass), shared foils and dive planes" },
        { label: "Conversion gear", value: "1.5 tons (5% of mass), 1 body slot" },
        { label: "Turret", value: "0.5 ton" },
        { label: "Armament", value: "2 medium lasers in the turret, 1 SRM-4, 1 LRM-5" },
        { label: "Ammunition", value: "1 ton SRM-4 (25 shots), 1 ton LRM-5 (24 shots)" },
        { label: "Armour", value: "8 tons standard (128 points)" },
        { label: "Battle Value", value: "Hydrofoil 736; submarine 520 (each with the conversion gear's +10% modifier)" },
        { label: "Cost", value: "Hydrofoil 940,625; submarine 1,075,000 C-bills" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Moat DVB-1 is the 30-ton sample of the dive boat class. In hydrofoil mode it runs on its foils at cruise 8 and flank 12, spots for the line and strikes from the surface. Its 3-ton lift and dive assembly (10% of mass) carries the foils that lift the hull and the dive planes and ballast tanks that take it under. In submarine mode it is a slow, quiet boat at cruise 4 and flank 6. A 90-rated standard fusion engine (4.5 tons) serves both modes, and a crew of two runs both. Both modes use the same mass, engine, armour, weapons, ammunition, heat sinks and gear.",
        },
        {
          heading: "Capabilities",
          text: "The Moat carries two medium lasers in a 0.5-ton turret, an SRM-4 with 1 ton of ammunition (25 shots) and an LRM-5 with 1 ton of ammunition (24 shots). Eight tons of standard armour give 128 points. The same 90-rated engine gives the two speeds because a 30-ton hydrofoil has suspension factor 150 and a 30-ton submarine has 30. On the surface the Moat scouts and runs past shoals. Under the water it hides from aircraft and artillery, and surfaces to strike. Its standard SRM-4 and LRM-5 cannot fire underwater; only the turret's medium lasers can.",
        },
        {
          heading: "Mode change",
          text: "A scenario starts the Moat in either mode. The change happens in water of Depth 1 or more and takes one full turn with no movement and no fire. During that turn the boat counts as a surface vessel. At the end it is in the new mode in the same hex, on the surface as a hydrofoil or at a chosen depth of 1 or more as a submarine. It cannot change on land or in Depth 0 water.",
        },
        {
          heading: "Underwater combat",
          text: "A submarine at Depth 1 or more is submerged and uses the standard underwater combat rules (Total Warfare pp. 108-109 and 121). Only weapons on the Underwater Weapon Ranges table or torpedoes can fire underwater. The Moat's two medium lasers fire there at ranges 0/1-2/3-4/5-6; its standard SRM-4 and LRM-5 cannot. A submerged boat can attack or be attacked only by another unit underwater, except with torpedoes; an attack against a surface vessel can always be made.",
        },
        {
          heading: "Torpedoes",
          text: "A dive boat may mount torpedo launchers (SRT or LRT) in place of standard SRM or LRM launchers, with torpedo ammunition. Each mount is one or the other, never both, at the same mass and slots. Torpedoes fire only from or into a water hex of Depth 1 or more, with line of sight through water of Depth 1 or more (Total Warfare p. 138). The Moat sample keeps its standard SRM-4 and LRM-5, so only its medium lasers fire underwater.",
        },
        {
          heading: "Mode lock and damage",
          text: "Conversion gear is 1.5 tons (5% of mass) in one critical slot in the body. A critical hit on it jams the current mode for the rest of the game; a hit during a mode change fails the change and leaves the boat in its old mode. The shared 3-ton lift and dive assembly has no critical slot of its own. A critical hit that destroys the lift or dive equipment locks the boat in its current mode until repaired. The class covers 20 to 100 tons. Conversion gear adds 5% of mass on top of the shared 10% lift and dive assembly, as on the Palisade.",
        },
        {
          heading: "Deployment",
          text: "Scouts and raiders use the dive boat on river, lake and coastal maps. It runs fast on the surface, dives to hide from aircraft and artillery, and surfaces to strike. The class is a niche because few maps have deep water, but on the right map it is the one vehicle that can run, hide and strike from the same hull. Battle Value is 669 base, or 736 with the conversion gear's +10% modifier.",
        },
      ],
      notes: [
        "Approved class with settled dive boat rules (docs/fan-tro-transformables.md section 4.2). Record sheets are built for both modes; use the Record sheet buttons above.",
        "The Classic builder starts both the hydrofoil and the submarine hull in every edition that prints them, and offers Conversion Gear at the Fan-made rules level. At 5%, the gear weighs 1.5 tons and fills the 30-ton hull.",
        "The name is checked: no canon unit called Moat was found on Sarna, mech.guide or Mordel.Net.",
      ],
    },
  ],
};
