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
    "Our own fan units: each new unit class has its own rules and fluff write-up, followed by the chassis built under it. The Gabion is our production emplacement vehicle; the transformable samples show our seven transformable classes and their record sheets. These are fan works, not official units.",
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
        "The change is mechanical. The rotor mast folds across the back of the hull, the rotor locks, and the same hull stands on two legs. One engine serves both modes. The crewman who flies the craft also pilots the 'Mech. The rotor works only in VTOL mode and gives no jump MP; standard 'Mech jump jets work only in 'Mech mode. Weapons, ammunition, armour and heat sinks stay with the hull in both modes.",
        "The class is built in two bands. A 20 to 30-ton hull uses standard VTOL rules. A 35 to 60-ton hull uses the super-heavy VTOL rules and needs Advanced rules, because a standard VTOL stops at 30 tons. The 'Mech half is always a standard biped 'Mech, never a superheavy 'Mech. Above 30 tons the shared frame pays a fifth of its mass for structure in both modes, and conversion gear takes 15% of mass in all cases.",
        "The Ravelin RVL-1 is the 30-ton scout and spotter. It flies at cruise 8 and flank 12, lands on the ground, walks at 4 and runs at 6, and jumps 3. The crew can fly over a ridge, set down behind cover, and walk out as a light 'Mech when a rotor would draw fire. The Glacis GLC-1 is the 60-ton line version. It is a super-heavy rotor gunship with a TAG, an LRM-10 and two medium lasers; it lands and stands as a 60-ton biped 'Mech with walk 4, run 6 and jump 4.",
        "The class pays for its choice. Conversion gear takes 15% of mass and one critical slot: the body in VTOL mode and the center torso in 'Mech mode. A critical hit on the gear jams the current mode, and a hit during a change fails the change. A destroyed rotor forces a crash; a survivor may change to 'Mech mode on the ground if the gear still works, but cannot return to VTOL mode until the rotor is repaired. A forced landing leaves the unit in VTOL mode on the ground. The change happens only on the ground, never in the air or while prone, and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing.",
      ],
      rules: [
        "Mass and rules level: 20 to 60 tons in 5-ton steps. A 20 to 30-ton hull uses standard VTOL rules; a 35 to 60-ton hull uses super-heavy combat vehicle rules for its VTOL mode (Tactical Operations: Advanced Units and Equipment p. 190) and needs Advanced rules. The 'Mech mode is always a standard biped BattleMech, never a superheavy 'Mech.",
        "Shared chassis: both modes use the same mass, engine, armour tonnage, weapons, ammunition, heat sinks and gear. Structure is 10% of mass at 20 to 30 tons and a fifth of mass at 35 to 60 tons, counted in both modes.",
        "Conversion gear: 15% of mass, rounded up to the half ton, in one critical slot: the body in VTOL mode and the center torso in 'Mech mode. A critical hit jams the current mode for the rest of the game. A hit during a change fails the change and leaves the old mode.",
        "Engine and movement: one engine serves both modes. 'Mech walk MP sets the engine rating (tons x walk MP, rounded up to the next 5, cap 400). VTOL cruise is floor((rating + suspension factor) / tons); flank is 1.5 x cruise, rounded up. VTOL suspension is 95 at 20 tons, 140 at 25 to 30 tons, 185 at 35 to 50 tons and 230 at 55 to 60 tons.",
        "Jump jets and rotor: jump jets are standard BattleMech jump jets and work only in 'Mech mode. The rotor works only in VTOL mode and gives no jump MP. Rotor damage applies only in VTOL mode; a destroyed rotor forces a crash. A survivor may change to 'Mech mode on the ground if its gear works, but cannot return to VTOL mode until repaired.",
        "Mode change: a scenario starts the unit in either mode. The change happens only on the ground, never in the air or while prone, and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A forced landing leaves it in VTOL mode on the ground.",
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
        "The class shares one frame across both modes. The wings fold into the back and the same hull stands on two legs. One power plant serves the shuttle's thrust and the 'Mech's walk. Conversion gear costs 15% of mass, rounded up to the half ton, in the center torso in 'Mech mode and in the landing frame in shuttle mode. Four crew serve in both modes: three run the craft and one serves the gun. Heat uses the BattleMech scale in both modes.",
        "The Redoubt RDT-1 is the team's 150-ton sample. In shuttle mode it flies at thrust 3/5 and carries a five-ton infantry bay, a 2.5-ton cargo hold and steerage quarters for four. In 'Mech mode it walks 2 and runs 3, carries a 26.5-ton cargo hold and mounts a turreted Sniper artillery piece. The Sniper fires only into the nose arc in shuttle mode; in 'Mech mode it may traverse as a turret. Both modes carry the same 18 tons of armour and the same two medium lasers.",
        "The class is expensive because both halves are expensive. A shuttle hull and a superheavy chassis share one frame, and the conversion gear takes another 15% of the mass. The reward is independence: the shuttle needs no 'Mech bay, can land beyond the guns, stand up and walk to the fight, or use its cargo hold to bring supplies and troops. Crews train to land, stand up and fight as a slow artillery 'Mech.",
        "The rules keep the change on the ground. A shuttle cannot change mode in flight, and the change takes one full turn with no movement and no fire. A critical hit on the conversion gear jams the current mode; a hit during a change fails the change. Destroying the landing frame or the shuttle wings locks the unit in its current mode until repaired. A shuttle that crashes or suffers SI 0 is destroyed before it can change.",
      ],
      rules: [
        "Mass and rules level: 100 to 200 tons in 5-ton steps, at Advanced rules. Shuttle mode is an aerodyne or spheroid Small Craft; 'Mech mode is a superheavy biped BattleMech. Both modes use the same mass.",
        "Shared frame: both modes use the same armour tonnage, weapons, ammunition, heat sinks, crew and gear. Conversion gear costs 15% of mass, rounded up to the half ton, and takes the center torso slot in 'Mech mode and the landing frame in shuttle mode. A critical hit jams the current mode; a hit during a change fails the change.",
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
        "The class covers 55 to 100 tons and needs Advanced rules. One engine serves both modes, and the two movement rates match. The Buttress BTS-1 is the 80-ton sample: a 320-rated XL engine gives walk 4, run 6 in 'Mech mode and cruise 4, flank 6 in tracked mode. It carries a lift hoist that can lift up to 40 tons and a 22-ton cargo bay, with two medium lasers and two machine guns for defence.",
        "The class is built for recovery and logistics. It walks over broken ground and water that would stop a truck, lifts a wrecked 'Mech or a cargo container, then folds and hauls the load on tracks. The wide tripod stance keeps the 'Mech from tipping under a lifted load, and the third leg gives the tracked mode a stable towing platform. QuadVee engineering made the folding leg practical. The class pays for the gear with 10% of its mass in conversion gear, one critical slot in each leg.",
        "The change happens on the ground and takes one full turn with no movement and no fire. Two crew serve in both modes, and the unit uses the BattleMech heat scale in both modes. Armour and critical damage carry over; a leg hit in 'Mech mode counts as a motive hit in vehicle mode. A tripod with a missing leg or a destroyed hip or leg actuator cannot change mode. A destroyed leg in 'Mech mode also immobilizes the unit until repaired and prevents a mode change. A critical hit on any gear slot jams the current mode.",
      ],
      rules: [
        "Mass and rules level: 55 to 100 tons in 5-ton steps, at Advanced rules. BattleMech mode is a standard tripod; vehicle mode is a tracked combat vehicle. Both modes use the same mass, engine, armour, weapons, ammunition, heat sinks and gear.",
        "Chassis and gear: the tripod's structure is 10% of mass plus 10%, rounded up to the half ton; it has a two-crew tripod cockpit and a standard gyro. Conversion gear is 10% of mass, rounded up to the half ton, and takes one critical slot in each leg. A critical hit on any gear slot jams the current mode; a hit during a change fails the change.",
        "Engine and movement: one engine serves both modes. Walk MP is floor(rating / tons), run MP is 1.5 x walk; tracked cruise MP is floor(rating / tons), flank MP is 1.5 x cruise. The two movement rates therefore match. Example: an 80-ton hull with a 320-rated engine has walk 4, run 6 and cruise 4, flank 6.",
        "Mode change: a scenario starts in either mode. The change happens on the ground and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A tripod with a missing leg or a destroyed hip or leg actuator cannot change mode.",
        "Torso, arms and equipment: in 'Mech mode the torso twists 360 degrees; in vehicle mode there is no turret and weapons fire in the arcs printed on the sheet. A lift hoist, cargo bay and other support gear work in both modes with the same capacity. Arms fold forward as the recovery boom in vehicle mode.",
        "Damage, crew and heat: two crew serve in both modes. The unit uses the BattleMech heat scale in both modes. Armour and critical damage carry over; a leg hit in 'Mech mode counts as a motive hit in vehicle mode. A destroyed leg in 'Mech mode immobilizes the unit until repaired and prevents a mode change.",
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
        "A defensive gun that can escort itself. It drives there on its tracks, lowers its outriggers and spades, and fires its Sniper as full artillery. On the move it fires the same gun with a short charge, like a Sniper artillery cannon.",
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
        { label: "Manufacturer", value: "Arcturan Heavy Vehicles, Arcturus" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "Arcturan Heavy Vehicles sells the Gabion as a defensive gun that can also escort itself. The sales line is simple: it drives there, it digs in, it reaches out. The Lyran Commonwealth buys it for static defence of repair depots and drop ports from 3151.",
        },
        {
          heading: "Capabilities",
          text: "In mobile mode the Gabion moves 4/6 and its turret traverses. The Sniper fires a short charge: 10 damage out to 12 hexes, with a minimum range of 2. To lock, the crew spends one turn with no movement and no fire. The gear drops four outriggers and two recoil spades, and the turret pins forward. From the next turn the Sniper fires as artillery: 18 mapsheets, with full blast, scatter and flight time. While locked, every direct-fire attack on the Gabion gets -4 to hit and may be an aimed shot.",
        },
        {
          heading: "Infantry defence",
          text: "Three machine guns cover the hull: two forward and one rear, with 100 rounds in a CASE-protected bin. The rear gun covers the arc the Sniper cannot reach when locked.",
        },
        {
          heading: "Other hulls",
          text: "Each chassis carries one tube type. The Thumper hull and the Long Tom hull are separate designs with their own record sheets, not variants of the Gabion.",
        },
        {
          heading: "Notable",
          text: "Sergeant Vela Ortiz of the 12th Donegal Guards held a river crossing for six hours with two Gabions. She used the short charge at 10 hexes to hold back a hover tank company, then the full charge to break the follow-up.",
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
        "A 30-ton scout VTOL that lands, folds its rotor mast and stands up as a light 'Mech. It keeps one weapon fit in both modes. The class runs from 20 to 60 tons, with super-heavy VTOL rules for 35 tons and up. This is the team's own VTOLAM: a new design, not the forum VTOLAM by any other maker.",
      fields: [
        { label: "Type", value: "VTOLAM: VTOL vehicle to biped 'Mech" },
        { label: "Mass", value: "30 tons in both modes" },
        { label: "Class limits", value: "20 to 60 tons; 20-30 standard VTOL, 35-60 super-heavy VTOL (Advanced rules)" },
        { label: "VTOL mode", value: "Cruise 8, flank 12; rotor" },
        { label: "'Mech mode", value: "Walk 4, run 6, jump 3" },
        { label: "Conversion gear", value: "4.5 tons (15% of mass), body" },
        { label: "Armament", value: "2 medium lasers, 1 SRM-4, 1 machine gun" },
        { label: "Ammunition", value: "1 ton SRM-4 (25 shots), 0.5 ton machine gun (100 shots)" },
        { label: "Armour", value: "6 tons standard" },
        { label: "Battle Value", value: "VTOL 743; 'Mech 776" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Ravelin takes the rotor off a scout VTOL and turns it into a jump pack. In vehicle mode it flies like any other 30-ton VTOL. In 'Mech mode the mast folds across the back and the hull stands on two legs. The crew of one doubles as pilot and driver.",
        },
        {
          heading: "Modes",
          text: "In VTOL mode the Ravelin scouts, spots for artillery and strikes from above. In 'Mech mode it walks, jumps and fights like a light 'Mech. The 120-rated engine gives cruise 8 and flank 12 in VTOL mode, and walk 4 and run 6 in 'Mech mode. Jump jets work only in 'Mech mode; the rotor works only in VTOL mode and gives no jump MP.",
        },
        {
          heading: "Mode lock",
          text: "The 4.5-ton conversion gear is one critical slot in the body and follows the LAM rule: a critical hit on it jams the current mode for the rest of the game, and a hit during a change fails the change. The change happens on the ground and takes one full turn with no movement and no fire. Rotor damage applies only in VTOL mode: a destroyed rotor forces a crash, and a survivor can change to 'Mech mode on the ground if the gear works, but cannot return to VTOL mode until the rotor is repaired. A forced landing leaves the unit in VTOL mode on the ground.",
        },
        {
          heading: "Why this class is new",
          text: "The LAM tops out at 55 tons and the QuadVee is a quad 'Mech that becomes a vehicle. A VTOL that becomes a biped 'Mech is neither. The standard class fits the light scout role the LAM cannot fill at low mass. With the super-heavy VTOL rules (TO:AUE p. 190), VTOLAM mass reaches 60 tons: 20 to 30 tons use standard VTOL rules, and 35 to 60 tons use super-heavy VTOL rules at Advanced rules. 'Mech mode is always a standard biped 'Mech, never a superheavy 'Mech. Above 30 tons the shared frame uses the super-heavy vehicle's 20% structure share in both modes.",
        },
      ],
      notes: [
        "Approved class with settled VTOLAM rules (docs/fan-tro-transformables.md section 5.1). Record sheets are built for both modes; use the Record sheet buttons above.",
        "Mass band: 20 to 60 tons. 20 to 30 tons use standard VTOL rules; 35 to 60 tons use super-heavy VTOL rules at Advanced rules and a fifth of mass for structure in both modes. The Ravelin is a 30-ton standard-rules sample.",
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
        "A 60-ton VTOLAM: a super-heavy VTOL that lands, folds its rotor mast and stands up as a 60-ton biped 'Mech. It carries a TAG, an LRM-10 and two medium lasers to spot and strike for the line.",
      fields: [
        { label: "Type", value: "VTOLAM: VTOL vehicle to biped 'Mech" },
        { label: "Mass", value: "60 tons in both modes" },
        { label: "Class limits", value: "20 to 60 tons; 60-ton super-heavy VTOL (Advanced rules)" },
        { label: "VTOL mode", value: "Cruise 7, flank 11; 60-ton super-heavy VTOL frame" },
        { label: "'Mech mode", value: "Walk 4, run 6, jump 4" },
        { label: "Engine", value: "240 XL fusion: 9 tons with vehicle shielding, 6 tons in 'Mech mode" },
        { label: "Structure", value: "12 tons (20%) in both modes; standard 'Mech sheet lists 6 tons" },
        { label: "Conversion gear", value: "9 tons (15% of mass), body in VTOL mode, center torso in 'Mech mode" },
        { label: "Heat sinks", value: "10 single" },
        { label: "Armament", value: "2 medium lasers, 1 LRM-10, 1 TAG" },
        { label: "Ammunition", value: "2 tons LRM-10 (24 shots)" },
        { label: "Armour", value: "11 tons standard (176 points)" },
        { label: "Battle Value", value: "VTOL 1,197; 'Mech 1,272" },
        { label: "Cost", value: "VTOL 23,992,500; 'Mech 16,395,680 C-bills" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Glacis is the 60-ton VTOLAM sample. Its super-heavy VTOL rotor assembly folds into the back of a 60-ton biped 'Mech. In VTOL mode it carries a TAG, an LRM-10 and two medium lasers; in 'Mech mode it walks, jumps and fights with the same weapons.",
        },
        {
          heading: "Modes",
          text: "In VTOL mode the 240 XL engine gives cruise 7 and flank 11; in 'Mech mode it gives walk 4, run 6 and 4 jump jets. The 60-ton super-heavy frame is 12 tons of structure in both modes, a fifth of the hull. The standard 'Mech sheet lists 6 tons of structure for a 60-ton 'Mech; the class rule uses the shared frame instead. Jump jets work only in 'Mech mode; the rotor works only in VTOL mode and gives no jump MP.",
        },
        {
          heading: "Why this class is new",
          text: "The LAM stops at 55 tons. The super-heavy VTOL rules (TO:AUE p. 190) let a VTOL reach 60 tons at Advanced rules. With the same frame standing as a standard biped 'Mech, the class covers 20 to 60 tons: 20 to 30 standard rules, 35 to 60 super-heavy VTOL at Advanced rules. Above 30 tons the shared frame pays 20 percent of mass for structure in both modes.",
        },
        {
          heading: "Mode lock",
          text: "The 9-ton conversion gear is one critical slot: the body in VTOL mode and the center torso in 'Mech mode. A critical hit on it jams the current mode for the rest of the game; a hit during a change fails the change. The change takes one full turn on the ground with no movement and no fire, using the old mode. Rotor damage applies only in VTOL mode: a destroyed rotor forces a crash, and a survivor can change to 'Mech mode on the ground if the gear works but cannot return to VTOL mode until repaired.",
        },
        {
          heading: "Record sheets",
          text: "Built for both modes: the super-heavy VTOL vehicle sheet and the standard biped 'Mech sheet. The VTOL sheet prints the VTOLAM rules in its notes box. Both sheets carry the same weapons and the same 176 armor points.",
        },
      ],
      notes: [
        "Approved class with settled VTOLAM rules (docs/fan-tro-transformables.md section 5.1). Record sheets are built for both modes; use the Record sheet buttons above.",
        "Mass band: 20 to 60 tons. 20 to 30 tons use standard VTOL rules; 35 to 60 tons use super-heavy VTOL rules at Advanced rules and a fifth of mass for structure in both modes. The Glacis is the 60-ton Advanced-rules sample.",
        "The 'Mech sheet lists 52 tons of standard parts; the shared 60-ton frame's 12 tons of structure is a class rule and is not a separate line on the standard 'Mech sheet.",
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
        "A 150-ton assault shuttle that lands, folds its wings and stands up as a 150-ton superheavy 'Mech. In shuttle mode it carries a squad or cargo. In 'Mech mode it carries a turret gun and heavy armour.",
      fields: [
        { label: "Type", value: "Shuttle LAM: Small Craft (assault shuttle) to superheavy 'Mech" },
        { label: "Mass", value: "150 tons in both modes" },
        { label: "Shuttle mode", value: "Thrust 3/5; crew 4 (3 to run, 1 gunner); 5-ton troop bay, 2.5-ton cargo hold, steerage quarters for 4" },
        { label: "'Mech mode", value: "Walk 2, run 3; superheavy chassis; 26.5-ton cargo hold" },
        { label: "Conversion gear", value: "22.5 tons (15% of mass)" },
        { label: "Armament", value: "1 Sniper artillery piece in a turret, 2 medium lasers" },
        { label: "Ammunition", value: "2 tons Sniper (20 rounds)" },
        { label: "Armour", value: "18 tons standard (288 points)" },
        { label: "Battle Value", value: "Not set yet" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Redoubt is an assault shuttle that does not need a 'Mech bay. It lands on the edge of the fight, folds its wings into its back and stands up on two legs. It then fights as a superheavy 'Mech and walks off under its own power.",
        },
        {
          heading: "Why a shuttle",
          text: "A Small Craft and a superheavy 'Mech share the 100 to 200 ton band. That overlap makes the Small Craft the one aerospace unit that can become a ground 'Mech without new mass classes. A DropShip is far too heavy.",
        },
        {
          heading: "Modes",
          text: "In shuttle mode the Redoubt flies at thrust 3/5 and carries a five-ton troop bay, a 2.5-ton cargo hold and steerage quarters for four. In 'Mech mode it walks 2 and runs 3 and carries a 26.5-ton cargo hold. Its Sniper can fire full artillery when the 'Mech stands still. In shuttle mode the Sniper fires only into the nose arc; in 'Mech mode it traverses as a turret under the class rule.",
        },
        {
          heading: "Mode lock",
          text: "The LAM mode-lock rule applies: a critical hit on the conversion gear jams the current mode. A jam in shuttle mode leaves a grounded shuttle. A jam in 'Mech mode leaves a slow superheavy 'Mech.",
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
        "A 50-ton hover tank that lifts its skirts and spreads stub wings to ride the ground effect as a WiGE. One hull, one gun fit, two ways to move.",
      fields: [
        { label: "Type", value: "Motive-shift combat vehicle: hover to WiGE" },
        { label: "Mass", value: "50 tons" },
        { label: "Engine", value: "175 standard fusion, 10.5 tons; 14 single heat sinks (4 tons added)" },
        { label: "Hover mode", value: "Cruise 8, flank 12" },
        { label: "WiGE mode", value: "Cruise 6, flank 9" },
        { label: "Conversion gear", value: "2.5 tons (5% of mass)" },
        { label: "Armament", value: "1 large laser, 2 medium lasers, 1 SRM-4" },
        { label: "Ammunition", value: "1 ton SRM-4 (25 shots)" },
        { label: "Armour", value: "10.5 tons standard (168 points)" },
        { label: "Battle Value", value: "Not set yet" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Palisade moves like a fast hover tank on roads and open ground. Over rough ground or water it lifts its skirts and spreads stub wings, and it flies as a WiGE. The change takes one turn. The gun fit stays the same.",
        },
        {
          heading: "Modes",
          text: "The 175-rated engine gives both modes: hover cruise 8 and flank 12, WiGE cruise 6 and flank 9. Hover mode is fast and cheap to run. WiGE mode clears terrain that would stop a hover tank. The WiGE mode is less nimble, so the crew picks the mode before the battle line closes.",
        },
        {
          heading: "Mode lock",
          text: "The 2.5-ton conversion gear is one critical slot in the body. A critical hit jams the current mode for the rest of the game, as on a LAM; a hit during a change fails the change. The change happens on the ground and takes one full turn with no movement and no fire. The shared lift assembly is 10 percent of mass and serves both modes.",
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
        "A 30-ton scout VTOL that folds its rotor flat into a stub wing and skims the ground effect as a WiGE. One hull, one engine and one weapon fit in both modes.",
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
        { label: "Battle Value", value: "VTOL 767; WiGE 655" },
        { label: "Cost", value: "VTOL 2,137,500; WiGE 2,186,250 C-bills" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Bartizan is a scout that does not have to choose between air and ground. In VTOL mode it flies, hovers and spots for artillery. On the ground the rotor mast folds flat and the blades lock side by side as a stub wing, and it rides the ground effect as a WiGE. The crew of one drives both modes.",
        },
        {
          heading: "Modes",
          text: "In VTOL mode the Bartizan has cruise 8 and flank 12. Its 100-rated engine also gives WiGE mode cruise 6 and flank 9, because a 30-ton WiGE has a lower suspension factor (80) than a 30-ton VTOL (140). A WiGE cannot hover or pass through woods and hills, but it has no exposed rotor.",
        },
        {
          heading: "Why this class is new",
          text: "Under standard rules a VTOL is limited to 30 tons and is fragile around its rotor. The super-heavy VTOL rules (TO:AUE p. 190) raise that ceiling to 60 tons; a WiGE can weigh 80 tons standard and 160 tons super-heavy, so the VTOL remains the limiting mode. The class band becomes 10 to 60 tons: 10 to 30 standard, 35 to 60 super-heavy at Advanced rules, with a fifth of mass for structure in both modes above 30 tons. A WiGE has no rotor, and the two motives share the same 10 percent lift assembly: the rotor and the wing are the same parts. The class costs only 5 percent more mass for conversion gear.",
        },
        {
          heading: "Mode lock",
          text: "The rotor-wing vehicle rules are in docs/fan-tro-transformables.md section 5.3. The 1.5-ton conversion gear is one critical slot in the body. A critical hit on it jams the current mode for the rest of the game, as on a LAM; a hit during a change fails the change and leaves the old mode. The change happens on the ground and takes one full turn with no movement and no fire. The rotor and wing are one shared assembly: rotor hits apply only in VTOL mode, and a destroyed rotor or lift assembly locks the current mode until repaired.",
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
        "An 80-ton tripod support 'Mech that folds its legs into track frames and becomes a tracked recovery vehicle. It walks where tracks cannot go, lifts with its hoist, and hauls the load on its bed.",
      fields: [
        { label: "Type", value: "Tripod vehicle (TV): tripod BattleMech to tracked recovery vehicle" },
        { label: "Mass", value: "80 tons in both modes" },
        { label: "'Mech mode", value: "Tripod; walk 4, run 6; 360-degree torso twist" },
        { label: "Vehicle mode", value: "Tracked; cruise 4, flank 6; no turret" },
        { label: "Engine", value: "320 XL fusion engine: 17.5 tons in vehicle mode, 11.5 tons in 'Mech mode" },
        { label: "Chassis", value: "9 tons tripod structure, 4-ton tripod cockpit (2 crew), 4-ton gyro" },
        { label: "Conversion gear", value: "8 tons (10% of mass), one critical slot in each leg" },
        { label: "Armament", value: "2 medium lasers, 2 machine guns" },
        { label: "Ammunition", value: "0.5 ton machine gun (100 shots)" },
        { label: "Equipment", value: "1 lift hoist (lifts up to 40 tons), 22-ton cargo bay" },
        { label: "Armour", value: "14 tons standard (224 points)" },
        { label: "Battle Value", value: "Not set yet" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Buttress is a recovery machine. In 'Mech mode its three legs carry it over broken ground and water, and its arms and lift hoist lift a wrecked 'Mech or a cargo container. To move the load, it folds its side legs back as track frames, folds its center leg flat under the nose and folds its arms forward as a boom. It then rolls on tracks as an 80-ton recovery vehicle.",
        },
        {
          heading: "Modes",
          text: "The same 320-rated XL engine gives walk 4, run 6 in 'Mech mode and cruise 4, flank 6 in tracked mode. The tripod chassis gives the 'Mech mode a 360-degree torso twist and a steadier stance. The tracked mode has no turret and carries its cargo on the bed behind the boom. The shared 80-ton hull leaves 1 ton unused on the 'Mech sheet because the tracked vehicle frame and shielding weigh 1 ton more than the 'Mech frame.",
        },
        {
          heading: "Why this class is new",
          text: "The QuadVee proves that a 'Mech can fold into a tracked vehicle for 10 percent of its mass. A tripod adds a third leg, which gives a stable base for lifting and a 360-degree torso. The support role earns the gear: the machine lifts and carries loads that a tank cannot reach, then hauls them on tracks.",
        },
        {
          heading: "Mode lock",
          text: "The 8-ton conversion gear takes one critical slot in each leg. A critical hit on any gear slot jams the current mode for the rest of the game, as on a LAM; a hit during a change fails the change. The change takes one full turn on the ground with no movement and no fire. A tripod with a missing leg or a destroyed hip or leg actuator cannot change mode.",
        },
      ],
      notes: [
        "Approved class with settled tripod vehicle rules (docs/fan-tro-transformables.md section 5.5). Record sheets are built for both modes; use the Record sheet buttons above.",
        "Uses the core rules for tripod 'Mechs (Interstellar Operations: Alternate Eras) and the QuadVee conversion-gear model.",
        "The name is checked: no canon unit called Buttress was found on Sarna, mech.guide or Mordel.Net.",
      ],
    },
    {
      id: "moat-dvb-1",
      classId: "dive-boat",
      name: "Moat DVB-1",
      line: "Dive boat (hydrofoil to submarine), 30 tons, Inner Sphere, ilClan (3152)",
      status: RULES_SETTLED,
      summary:
        "A 30-ton hydrofoil that folds its foils into dive planes and becomes a submarine. On the surface it runs fast and spots for the line. Under water it hides from aircraft and artillery, and surfaces to strike.",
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
        { label: "Battle Value", value: "669 base; 736 with the conversion gear's +10% modifier" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Moat is a dive boat: a hydrofoil combat vehicle that can leave the surface. Its 3-ton lift assembly carries the foils that lift the hull on the surface and the dive planes and ballast tanks that take it under. The crew of two runs both modes.",
        },
        {
          heading: "Modes",
          text: "In hydrofoil mode the Moat has cruise 8 and flank 12. Its 90-rated engine also gives submarine mode cruise 4 and flank 6, because a 30-ton hydrofoil has suspension factor 150 and a 30-ton submarine has 30. On the surface it scouts and runs past shoals. Under water it hides from aircraft and artillery, and surfaces to strike. A scenario starts it in either mode. To change mode it must be in water of Depth 1 or more and spend one full turn with no movement and no fire; during that turn it counts as a surface vessel. At the end of the turn it is in the new mode in the same hex, on the surface as a hydrofoil or at a chosen depth of 1 or more as a submarine.",
        },
        {
          heading: "Underwater combat",
          text: "A submarine at Depth 1 or more is submerged and uses the standard underwater combat rules (Total Warfare pp. 108-109 and 121). Only weapons on the Underwater Weapon Ranges table or torpedoes can fire underwater. The Moat's two medium lasers fire there at ranges 0/1-2/3-4/5-6; its standard SRM-4 and LRM-5 cannot. A submerged boat can attack or be attacked only by another unit underwater, except with torpedoes; an attack against a surface vessel can always be made.",
        },
        {
          heading: "Torpedoes",
          text: "A dive boat may mount torpedo launchers (SRT or LRT) in place of standard SRM or LRM launchers, with torpedo ammunition. Each mount is one or the other, never both, at the same mass and slots. Torpedoes fire only from or into a water hex of Depth 1 or more, with a line of sight through water of Depth 1 or more (Total Warfare p. 138). The Moat sample keeps its standard SRM-4 and LRM-5, so only its medium lasers fire underwater.",
        },
        {
          heading: "Why this class is new",
          text: "A hydrofoil and a submarine share the same water hexes, the same 20 to 100 ton band and the same 10 percent lift and dive assembly. The conversion gear adds only 5 percent more mass, as on the Palisade. The class is a niche: few maps have deep water.",
        },
        {
          heading: "Mode lock",
          text: "The conversion gear is one critical slot in the body. A critical hit on it jams the current mode for the rest of the game, as on a LAM. A hit during a mode change fails the change and leaves the boat in its old mode. The shared 3-ton lift and dive assembly has no critical slot of its own. A critical hit that destroys the vehicle's lift or dive equipment also locks the boat in its current mode until repaired.",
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
