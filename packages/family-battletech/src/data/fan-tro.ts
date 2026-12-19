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
  readonly summary: string;
  readonly fields: readonly FanTroField[];
  readonly sections?: readonly FanTroSection[];
  readonly notes?: readonly string[];
  /** The archived page of the fan design this one is our own version of. */
  readonly source?: { readonly label: string; readonly url: string };
}

export interface FanTroPublisher {
  readonly id: string;
  readonly name: string;
  readonly intro: string;
  readonly licence: string;
  readonly classes: readonly FanTroClass[];
  readonly units: readonly FanTroUnit[];
}

export const SALVAGE_RIGHTS_PUBLISHER: FanTroPublisher = {
  id: "salvage-rights-archive-team",
  name: "Salvage Rights Archive Team",
  intro:
    "Our own units. Each new class gets a write-up of where it came from and the rules to build and play it, then the machines built under it. The Gabion goes with the lockdown artillery house rule. The six transformable classes each have one sample to show how the rules work out on a real hull, and the Barbican is there for the tandem rotor and the thin-air rule. The rebuilt designs are our own versions of fan designs whose originals were lost or never finished. All of it is fan work, not official BattleTech.",
  licence: "Made by the Salvage Rights Archive Team. GPL-3.0-or-later for the code; the unit text and figures are the team's own.",
  classes: [
    {
      id: "emplacement-vehicle",
      name: "Emplacement Vehicle (EV)",
      short: "EV",
      summary: "An artillery tube that carries its own spades and supports. It drives to its firing position on tracks or wheels, converts and fires.",
      fluff: [
        "Towed artillery has always had the same problem. The gun is only as good as the prime mover that drags it, and the minutes spent unhitching, bracing and laying the tube are minutes the battery is helpless. Self-propelled guns solved the towing but gave up the bracing, and with it most of the gun's reach. The Emplacement Vehicle puts both answers in one hull: it drives itself to the position, then digs itself in.",
        "Nobody gets a second gun out of it. On the move the crew loads a short charge and uses the tube as a direct-fire cannon, which is enough to keep a hover raid honest. Once they reach the position they spend a turn dropping outriggers and recoil spades and locking the turret to the hull. From then on the same tube throws full artillery at full range. One ammunition bin feeds both, and there is no second barrel or breech hidden anywhere.",
        "The Star League built a prototype in 2694 and shelved it. The Word of Blake tried again in 3072 and ran a small production line from 3078 until the Word itself went under in 3085. What finally made the idea work was the QuadVee. Clan Hell's Horses adapted its conversion frame in 3149, and the Lyran Commonwealth licensed the pattern for the Gabion two years later.",
        "Crews call the two states rolling and dug in. Rolling, they have speed and a turret. Dug in, they have the range, but they cannot move or turn, and anyone shooting at them gets a stationary target worth an aimed shot. Experienced batteries pick hull-down ground and never lock without someone watching the flanks. A locked gun caught alone is a dead gun.",
        "Every hull carries one tube type, Thumper, Sniper or Long Tom, and the tube decides the chassis. The guns and their ammunition differ too much in weight to swap on a common hull. Arrow IV is out entirely, since there is no such thing as a reduced-charge rocket.",
      ],
      rules: [
        "Mass and hull: a tracked or wheeled combat vehicle of 20 to 100 tons. Emplacement gear weighs 5% of mass, rounded up (minimum 1 ton), and takes one critical slot in the body; it cannot be pod-mounted. The unit carries one tube artillery piece (Thumper, Sniper or Long Tom) and one ammunition bin. Arrow IV is not allowed.",
        "Mobile mode: the gun fires a reduced charge as direct fire, using the matching artillery cannon's range and damage. It cannot fire indirect, but it works while moving and in a turret. Locked mode: the turret locks and the tube fires full artillery, with full range, blast, scatter and flight time, into the locked arc.",
        "Locking: spend 0 MP, keep your facing, and declare at the end of the Movement Phase. A unit that locks cannot fire that turn. While locked it cannot move, turn, be towed or be carried. Unlocking takes one full turn immobile with no fire. Every direct-fire attack on a locked unit gets -4 to hit and may be an aimed shot.",
        "Damage and Battle Value: a motive hit while locked keeps the unit locked until repaired; losing the gun does not trap it. A critical hit on the gear jams the current mode. Emplacement gear adds 10% of the unit's base Battle Value.",
      ],
    },
    {
      id: "vtolam",
      name: "VTOLAM",
      short: "VTOL vehicle to biped 'Mech",
      summary: "A VTOL aircraft that lands, folds its rotor mast and stands up as a biped BattleMech.",
      fluff: [
        "The Land-Air 'Mech never really went away. It just got too expensive to keep. Fighter-grade avionics, wings, and a conversion system that ate a fifth of the chassis made every LAM a maintenance headache, and after the Star League fell there were fewer and fewer techs who knew how to keep one flying. The VTOLAM is what you get when you ask for most of what a LAM does and give up the speed of a fighter. A rotor is far simpler than a wing, and a light 'Mech tech can learn to keep one turning.",
        "The machine lands, folds its rotor mast across its back and stands up on two legs. Nothing else moves between modes. The engine, the guns, the ammunition and the armour stay where they are, and the same pilot flies the craft and walks the 'Mech. There are no jump jets, because the rotor already gives it lift. Builds that want more speed in the air can add a VTOL Jet Booster, which does for the rotor what MASC does for a 'Mech's legs.",
        "Like a LAM, it is designed as a 'Mech first. The rotor and the conversion gear together take 15% of the mass, and that one block of equipment carries everything the VTOL mode needs. Light hulls of 20 to 30 tons fly as ordinary VTOLs. From 35 to 60 tons the airframe is a super-heavy VTOL, which needs Advanced rules. The 'Mech side is always an ordinary biped, never a superheavy.",
        "That 15% is the price. A VTOLAM carries less armour and fewer guns than a 'Mech of the same weight, and the rotor is as fragile as on any VTOL. Lose the rotor in flight and the machine crashes. If it survives, it can stand up and keep fighting on foot, but it won't fly again until someone replaces the rotor. Changing mode takes a full turn on the ground, and that turn is when VTOLAM crews feel most exposed.",
      ],
      rules: [
        "Mass and rules level: 20 to 60 tons in 5-ton steps. A 20 to 30-ton hull uses standard VTOL rules; a 35 to 60-ton hull uses super-heavy combat vehicle rules for its VTOL mode (Tactical Operations: Advanced Units and Equipment p. 190) and needs Advanced rules. The 'Mech mode is always a standard biped BattleMech, never a superheavy 'Mech.",
        "One build: the unit is built once, under the BattleMech rules, as a LAM is. The 'Mech record is the build of record and its sheet is the unit's one record sheet in both modes: armour, criticals and heat are marked there whatever the mode. The VTOL record gives VTOL mode's movement; its weight is the build's. Nothing VTOL mode needs is weighed apart from the conversion gear: no vehicle structure, engine shielding, controls or second rotor. A super-heavy VTOL has one rotor location, like any VTOL; its rotor rises with mass inside the gear.",
        "Balance: a flier carries its weight evenly. Put the same mass in each arm and in each side torso, within half a ton, so the hull hangs level under the rotor.",
        "Conversion equipment: 15% of mass, rounded up to the half ton. It is the rotor (10%, as on any VTOL) and the conversion gear (5% for a modern two-mode unit; 10% for a three-mode one, so 20% in all). It takes one critical slot: the body in VTOL mode and the center torso in 'Mech mode. A critical hit jams the current mode for the rest of the game. A hit during a change fails the change and leaves the old mode.",
        "Engine and movement: one engine serves both modes. 'Mech walk MP sets the engine rating (tons x walk MP, rounded up to the next 5, cap 400). VTOL cruise is floor((rating + suspension factor) / tons); flank is 1.5 x cruise, rounded up. VTOL suspension is 95 at 20 tons, 140 at 25 to 30 tons, 185 at 35 to 50 tons and 230 at 55 to 60 tons.",
        "Rotor and jet booster: a VTOLAM mounts no jump jets; the rotor gives its lift. For speed it may mount a VTOL Jet Booster (Tactical Operations: Advanced Units and Equipment p. 162, Experimental), a tenth of the 'Mech build's engine weight rounded up to the half ton, in one torso slot; it works only in VTOL mode. Rotor damage applies only in VTOL mode; a destroyed rotor forces a crash. A survivor may change to 'Mech mode on the ground if its gear works, but cannot return to VTOL mode until repaired.",
        "Mode change: a scenario starts the unit in either mode. The change happens only on the ground, never in the air or while prone, and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A forced landing leaves it in VTOL mode on the ground.",
        "Thin air (house rule): no VTOL flies in vacuum or trace atmosphere, and for rotors ground above about 8,000 metres counts as trace. In thin atmosphere (about 3,000 to 8,000 metres) a VTOL loses 2 Cruising MP (-4\" Move in Alpha Strike), as the published rules provide; flank is the new cruise x 1.5, rounded down. If fewer than 3 Cruising MP (6\") are left, it cannot take off, and one in the air must land at once. A VTOLAM that cannot fly cannot change to VTOL mode, and one forced to land changes back only on the ground as usual.",
        "Crew, heat and fire arcs: one crewman pilots and fights in both modes. The unit uses the BattleMech heat scale in both modes. In VTOL mode an attack reads the VTOL Hit Location Table and marks the side it strikes on the 'Mech sheet: a roll of 2 on the head, the front on a torso, a side on its arm, leg or side torso, the rear on a torso's rear armour, the rotor on the rotor box. Criticals follow the 'Mech rules in both modes, read for VTOL mode as a LAM's AirMech column. The torso does not twist in VTOL mode, and leg weapons fire aft.",
      ],
    },
    {
      id: "shuttle-lam",
      name: "Shuttle LAM",
      short: "Assault shuttle to superheavy 'Mech",
      summary: "An assault shuttle that lands, folds its wings into its back and stands up as a superheavy BattleMech.",
      fluff: [
        "Small Craft and superheavy 'Mechs happen to share a weight band, 100 to 200 tons, and sooner or later somebody was going to notice. A DropShip is far too heavy to stand up, and a fighter is too light to carry anything worth landing. A shuttle is the one aerospace hull that can become a ground 'Mech without being a different size in each mode.",
        "The Shuttle LAM lands, folds its wings into its back and stands up on two legs. One power plant drives both the shuttle's thrust and the 'Mech's walk. The superheavy frame is the shuttle's frame, and the armour that covers the hull in flight is the same plate that covers it standing. Nothing is added or taken away when the wings fold, so the armour is the same in both modes. The flight drive and the conversion gear take 15% of the mass. That gear also carries the wings, the landing frame, the avionics, the fuel pumps and the first ton of fuel.",
        "Whatever the shuttle carried in its bays, it keeps in the 'Mech's hold. Troops, cargo, quarters and fuel all stay aboard when it stands up, so a Shuttle LAM can land a platoon behind the line and then walk forward with it. Four crew run it in either mode, three for the craft and one on the gun.",
        "It is not cheap. The superheavy chassis is the whole build, and a sixth of it goes to equipment that only matters in one mode or the other. What the money buys is independence. No 'Mech bay is needed, no DropShip has to come down into the guns, and no lance waits on a landing zone for its supplies. The change happens on the ground and takes a full turn. If the shuttle is shot down before it lands, it is gone.",
      ],
      rules: [
        "Mass and rules level: 100 to 200 tons in 5-ton steps, at Advanced rules. Shuttle mode is an aerodyne or spheroid Small Craft; 'Mech mode is a superheavy biped BattleMech. Both modes use the same mass.",
        "One build: the unit is built once, as the superheavy 'Mech, and weighs exactly its mass. It is played on that one 'Mech sheet in both modes, as a LAM is. The shuttle record gives shuttle mode's thrust, SI and fuel and is not weighed on its own. The shuttle's bays, quarters and fuel beyond the gear's free ton are weighed in the build as hold space.",
        "Structural Integrity: the shuttle stays a Small Craft, and its SI is the center torso's internal structure, as on a LAM. Because that frame is the 'Mech's own structure, the shuttle takes no free Small Craft armour: each facing carries only the armour bought in the build.",
        "Conversion equipment: 15% of mass, rounded up to the half ton. It is the flight drive (10%, as a VTOLAM's rotor) and the conversion gear (5% for a modern two-mode unit). It takes the center torso slot in 'Mech mode and the landing frame in shuttle mode. It carries the wings, landing frame, avionics, fuel pumps and 1 ton of fuel. A critical hit jams the current mode; a hit during a change fails the change.",
        "Movement: one power plant serves both modes. It gives 1 to 3 Walking MP in 'Mech mode and 1 to 3 Safe Thrust (Thrust 1/2 to 3/5) in shuttle mode; both figures are fixed when the hull is laid down. No jump jets are mounted unless bought as BattleMech equipment, and they work only in 'Mech mode.",
        "Crew, heat and turret: four crew serve in both modes, three to run the craft and one gunner. The unit uses the BattleMech heat scale in both modes. A turreted gun may traverse in 'Mech mode; in shuttle mode it fires only into the nose arc. In shuttle mode hits land on the 'Mech sheet by the LAM Fighter Hit Location Table, and weapons fire by the LAM Fighter Firing Arcs Table.",
        "Mode change: a scenario starts in either mode. The change happens only on the ground and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A shuttle cannot change mode in flight.",
        "Mode damage: a critical hit on the conversion gear jams the current mode; a hit during a change fails the change. Destroying the landing frame or the shuttle wings locks the unit in its current mode until repaired. A shuttle that crashes or suffers SI 0 is destroyed before it can change.",
      ],
    },
    {
      id: "motive-shift-vehicle",
      name: "Motive-shift vehicle",
      short: "Hover vehicle to WiGE",
      summary: "A hover vehicle that lifts its skirts and unfolds stub wings to ride the ground effect as a WiGE.",
      fluff: [
        "Hover tanks are the fastest thing on the ground until the ground stops cooperating. Woods stop them, rough ground stops them, and water of the wrong depth stops them. A WiGE skims over all of that, but it is slower and needs room to work up speed. A motive-shift vehicle is a hover tank that can turn into a WiGE when the map calls for one.",
        "The trick is that the parts are already there. The skirts and lift fans that hold a hover tank on its cushion are most of what a WiGE needs to ride the ground effect. On a motive-shift hull the skirts lift, a pair of stub wings unfold from the sides, and the same fans push the hull into the air. The lift assembly is a tenth of the mass and does both jobs. The conversion gear adds another 5%.",
        "The engine doesn't change, but the speed does. A WiGE has a lower suspension factor than a hover tank, so the same engine moves it more slowly. In practice crews run in hover mode on roads and open ground, then change when they reach the river, the marsh or the cratered field. Nobody wants to be halfway through the change when the enemy shows up, so the timing of it is most of what separates a good crew from a lucky one.",
        "Everything is paid for out of armour and guns. A motive-shift vehicle is a raider and a scout, and it fights like one.",
      ],
      rules: [
        "Mass and rules level: a combat vehicle of 20 to 50 tons in 5-ton steps, at standard rules. Hover mode and WiGE mode share the mass, structure, controls, engine, armour, weapons, ammunition, heat sinks and gear. Structure is 10% of mass and the shared lift assembly is 10% of mass; the hover skirts and lift fans become the WiGE's lift equipment and stub wings.",
        "Conversion gear: 5% of mass, rounded up to the half ton, in one critical slot in the body. A critical hit jams the current mode for the rest of the game. A hit during a change fails the change and leaves the old mode.",
        "Engine and movement: one engine serves both modes. Its rating gives each mode's cruising MP from that mode's suspension factor: cruising MP is floor((rating + suspension factor) / tons); flank MP is 1.5 x cruising, rounded up. A WiGE needs at least 5 cruising MP. Example: a 50-ton hull with a 175-rated engine has hover cruise 8 and flank 12, and WiGE cruise 6 and flank 9.",
        "Mode change: a scenario starts the unit in either mode. The change happens only on the ground and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A WiGE in flight cannot change mode.",
        "Damage, crew and heat: motive hits apply in the current mode. A destroyed lift assembly or motive system locks the current mode until repaired; a unit on the ground can still change if its conversion gear works. The crew is the standard vehicle crew, and the unit uses vehicle heat rules in both modes. One vehicle record sheet serves both modes; firing arcs are the same in both.",
      ],
    },
    {
      id: "rotor-wing-vehicle",
      name: "Rotor-wing vehicle (RWV)",
      short: "VTOL vehicle to WiGE",
      summary: "A VTOL whose rotor mast folds flat into a stub wing, so the same hull can hover or skim the ground effect as a WiGE.",
      fluff: [
        "Every VTOL pilot knows where the weak spot is. The rotor is the reason the machine can hover, and it is also the first thing every gunner aims at. A rotor-wing vehicle gives the crew a way to put it away. On the ground the mast folds flat and the blades lock side by side into a stub wing, and the craft skims off on the ground effect as a WiGE, with nothing overhead to shoot.",
        "It is one assembly doing two jobs, which is why the class is affordable at all. The tenth of the mass that a VTOL already spends on its rotor becomes the WiGE's wing, and the conversion gear adds 5% on top. The crew of one flies and fights in both modes.",
        "What the crew gives up in WiGE mode is the hover. A WiGE can't stop in the air, can't climb over woods or hills, and is slower on the same engine. What it gains is a craft that won't fall out of the sky the first time something clips the rotor. Crews tend to fly in, set down behind cover, fold up and skim out low over water or open ground. Deciding when to make that trade is the job.",
        "Light hulls of 10 to 30 tons are ordinary VTOLs in the air. From 35 to 60 tons they are super-heavy VTOLs under Advanced rules, and the frame costs a fifth of the mass in structure. A WiGE could be heavier still, but the VTOL mode sets the ceiling.",
      ],
      rules: [
        "Mass and rules level: 10 to 60 tons in 5-ton steps. A 10 to 30-ton hull uses standard VTOL rules; a 35 to 60-ton hull uses super-heavy combat vehicle rules for its VTOL mode (Tactical Operations: Advanced Units and Equipment p. 190) and needs Advanced rules. The WiGE mode stays within the WiGE table's limits.",
        "Shared chassis: both modes use the same mass, engine, armour tonnage, weapons, ammunition, heat sinks and gear. Structure is 10% of mass at 10 to 30 tons and a fifth of mass at 35 to 60 tons, counted in both modes. The shared rotor and wing assembly is 10% of mass, rounded up to the half ton, and has no critical slot of its own.",
        "Conversion gear: 5% of mass, rounded up to the half ton, in one critical slot in the body. A critical hit jams the current mode for the rest of the game. A hit during a change fails the change and leaves the old mode.",
        "Engine and movement: one engine serves both modes. Cruising MP is floor((rating + suspension factor) / tons) for the current mode; flank MP is 1.5 x cruising, rounded up. A WiGE needs at least 5 cruising MP. At 35 to 60 tons the VTOL suspension factors are 185 at 35 to 50 tons and 230 at 55 to 60 tons; the WiGE factor comes from the WiGE table.",
        "Mode change: a scenario starts the unit in either mode. The change happens only on the ground and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A forced landing leaves it on the ground in VTOL mode.",
        "Rotor, wing and mode damage: the rotor and the wing are one assembly, so the rotor box is struck only in VTOL mode and its damage stays marked when the blades fold. A destroyed rotor forces a standard VTOL crash. Whatever survives has lost its wing too: it cannot fly in either mode or change mode until the rotor is repaired. In WiGE mode, a motive result that destroys the lift equipment brings the craft down under the WiGE rules and likewise locks it in its mode until repaired.",
        "Thin air (house rule): no VTOL flies in vacuum or trace atmosphere, and for rotors ground above about 8,000 metres counts as trace. In thin atmosphere (about 3,000 to 8,000 metres) a VTOL loses 2 Cruising MP (-4\" Move in Alpha Strike), as the published rules provide; flank is the new cruise x 1.5, rounded down. If fewer than 3 Cruising MP (6\") are left, it cannot take off, and one in the air must land at once. WiGE mode keeps the published thin-air rules (-2 Cruising MP; a WiGE needs 7 MP to take off in thin atmosphere).",
        "Crew, heat and fire arcs: one crewman drives and fights in both modes. The unit uses vehicle heat rules in both modes and one vehicle sheet; the rotor box is struck only in VTOL mode.",
      ],
    },
    {
      id: "tripod-vehicle",
      name: "Tripod vehicle (TV)",
      short: "Tripod BattleMech to tracked vehicle",
      summary: "A tripod support BattleMech that folds its legs into track frames and becomes a tracked recovery vehicle.",
      fluff: [
        "Recovery crews have two problems. Wrecks end up where the fighting was, which is usually broken ground that a recovery truck can't reach. Then the wreck has to be hauled home, and a 'Mech walking with a load is slow and wears out its own legs. The tripod vehicle is built for both. It walks in, lifts, folds up and drives out on tracks.",
        "A tripod makes a good crane. Three legs give a wide, steady stance, the torso turns all the way around, and two arms give it something to lift with. When the load is secured, the side legs swing back into track frames, the center leg folds flat under the nose, and the arms fold forward into a recovery boom. The hoist and the cargo bed keep their full capacity in both modes.",
        "The folding leg comes from the QuadVee. Hell's Horses spent years proving that a 'Mech's legs could carry tracks and survive the change, and the tripod vehicle takes that work and adds a third leg. Tracks cost 10% of the mass, as on a QuadVee, and the conversion gear costs another 5%, with one slot of each in every leg. Like a QuadVee, it plays on one 'Mech record sheet in both modes.",
        "These are working machines. They carry enough guns to keep the crew alive while they work and not much more, and the legs are the weak point. A tripod that loses a leg is stuck where it fell, and it won't fold until the leg is fixed.",
      ],
      rules: [
        "Mass and rules level: 55 to 100 tons in 5-ton steps, at Advanced rules. BattleMech mode is a standard tripod; vehicle mode is a tracked combat vehicle. The unit is built once, as the tripod 'Mech, on the QuadVee model, and is played on that one 'Mech sheet in both modes. The vehicle record gives tracked mode's movement and is not weighed on its own.",
        "Chassis and gear: the tripod's structure is 10% of mass plus 10%, rounded up to the half ton; it has a two-crew tripod cockpit and a standard gyro. Conversion gear is 5% of mass (a modern two-mode unit), rounded up to the half ton, and takes one critical slot in each leg. Tracks are 10% of mass, one slot in each of the three legs, as on a QuadVee. No vehicle structure, engine shielding or controls are weighed. A critical hit on any gear slot jams the current mode; a hit during a change fails the change.",
        "Engine and movement: one engine serves both modes. Walk MP is floor(rating / tons), run MP is 1.5 x walk; tracked cruise MP is floor(rating / tons), flank MP is 1.5 x cruise. The two movement rates therefore match. Example: an 80-ton hull with a 320-rated engine has walk 4, run 6 and cruise 4, flank 6.",
        "Mode change: a scenario starts in either mode. The change happens on the ground and takes one full turn with no movement and no fire. During that turn the unit uses its old mode; at the end it is in the new mode in the same hex and facing. A tripod with a missing leg or a destroyed hip or leg actuator cannot change mode.",
        "Torso, arms and equipment: in 'Mech mode the torso twists 360 degrees; in vehicle mode there is no turret and weapons fire in the arcs printed on the sheet. A lift hoist, cargo bay and other support gear work in both modes with the same capacity. Arms fold forward as the recovery boom in vehicle mode.",
        "Damage, crew and heat: two crew serve in both modes. Vehicle mode is played as a QuadVee's: the 'Mech Hit Location Table and 'Mech criticals on the one sheet, heat as in 'Mech mode, no Jumping MP, and leg actuator hits cost no movement. A destroyed leg immobilizes the unit until repaired and prevents a mode change.",
      ],
    },
    {
      id: "tandem-rotor-vtol",
      name: "Tandem-rotor VTOL",
      short: "Fore-and-aft twin-rotor VTOL",
      summary: "A VTOL with two rotors in line, fore and aft, turning opposite ways, so it needs no tail rotor and keeps more of its lift in thin air.",
      fluff: [
        "A tandem-rotor VTOL hangs from two rotors, one ahead of the other, turning in opposite directions. Each cancels the other's torque, so there is no tail rotor, and the power a tail rotor would have taken goes into lift. The long hull between the rotor heads makes a good cargo bay, loaded through a ramp at the back.",
        "The layout is centuries old. Tandem heavy lifters flew on Terra for more than a hundred years and lifted a bigger share of their own weight than most single-rotor machines did. The gain is real but modest. A tail rotor takes roughly a tenth of the engine's power, and a tandem layout gets much of that back.",
        "Where it really pays off is altitude. Rotor lift falls off as the air thins, and a craft that isn't feeding a tail rotor has a little more margin to lose before it can't take off. Garrisons on high plateaus and thin-aired worlds swear by tandem lifters for that reason. They keep flying after single-rotor craft of the same speed have been grounded.",
      ],
      rules: [
        "Tandem rotor (fan-made, VTOL only): a second rotor head and its sync shaft, 2.5% of the vehicle's mass rounded up to the half ton, on top of the 10% rotor, in one critical slot in the body. The rotor is still one location with one armour value, and rotor hits apply as usual. Fan-made level; Battle Value 0 as an item.",
        "Thin air: a tandem-rotor VTOL loses only 1 Cruising MP in thin atmosphere instead of 2 (-2\" Move instead of -4\" in Alpha Strike). Flank is the new cruise x 1.5, rounded down. All the other thin-air rules apply.",
        "Thin air (house rule): no VTOL flies in vacuum or trace atmosphere, and for rotors ground above about 8,000 metres counts as trace. In thin atmosphere (about 3,000 to 8,000 metres) a VTOL loses 2 Cruising MP (-4\" Move in Alpha Strike), as the published rules provide; flank is the new cruise x 1.5, rounded down. If fewer than 3 Cruising MP (6\") are left, it cannot take off, and one in the air must land at once.",
        "Elevation, for a scenario on a world with standard air at sea level: up to about 3,000 metres the air is standard; about 3,000 to 8,000 metres is thin; above about 8,000 metres counts as trace for rotors. A scenario may set its own atmosphere instead.",
      ],
    },
    {
      id: "dive-boat",
      name: "Dive boat",
      short: "Hydrofoil to submarine",
      summary: "A hydrofoil that folds its foils into dive planes and becomes a submarine.",
      fluff: [
        "On the surface a hydrofoil is fast and easy to see. Underwater a submarine is hard to find and slow. Wet-navy crews have always had to choose one or the other, and the dive boat lets them change their minds mid-battle. It runs on its foils until it needs to hide, then folds them into dive planes, floods its ballast tanks and goes under.",
        "As with the other transformables, it works because the parts overlap. The lift and dive assembly is a tenth of the mass. It carries the foils that lift the hull out of the water, and the same struts hold the dive planes and ballast tanks. The conversion gear adds 5%. One engine drives both modes, though a submarine's suspension factor is a fraction of a hydrofoil's, so the boat is far slower underwater.",
        "Dive boats are a specialist's tool. Most battlefields don't have enough deep water to matter. On a river, a lake or a coastline, though, one can run in fast, dive under artillery and air attack, and come up somewhere else to shoot. Builders may swap standard missile launchers for torpedo launchers at the same weight, and crews who expect to fight submerged usually do.",
      ],
      rules: [
        "Mass and rules level: a hydrofoil combat vehicle of 20 to 100 tons that can become a submarine. Both modes use the same mass, engine, armour, weapons, ammunition, heat sinks and gear. The shared lift and dive assembly is 10% of mass, rounded up to the half ton; conversion gear is 5% of mass in one critical slot in the body.",
        "Mode change: a scenario starts in either mode. The crew changes mode in a water hex of Depth 1 or more. The change takes one full turn with no movement and no fire; during that turn the boat counts as a surface vessel. At the end it is in the new mode in the same hex, on the surface as a hydrofoil or at a chosen depth of 1 or more as a submarine. It cannot change on land or in Depth 0 water.",
        "Underwater combat: a submarine at Depth 1 or more is submerged and uses the standard underwater combat rules (Total Warfare pp. 108-109 and 121). Only weapons on the Underwater Weapon Ranges table or torpedoes can fire underwater. A submerged boat can attack or be attacked only by another unit underwater, except with torpedoes; an attack against a surface vessel can always be made.",
        "Torpedoes: a dive boat may mount torpedo launchers (SRT or LRT) in place of standard SRM or LRM launchers, with torpedo ammunition. Each mount is one or the other, never both, at the same mass and slots. Torpedoes fire only from or into a water hex of Depth 1 or more, with line of sight through water of Depth 1 or more (Total Warfare p. 138).",
        "Damage and mode lock: a critical hit on the conversion gear jams the current mode; a hit during a change fails the change. The shared lift and dive assembly has no critical slot of its own, but a critical hit that destroys the lift or dive equipment locks the boat in its current mode until repaired. One vehicle record sheet serves both modes.",
      ],
    },
    {
      id: "rebuilt-designs",
      name: "Rebuilt designs",
      short: "Our own versions of lost, unfinished or unbuildable fan designs",
      summary: "Some fan designs on the old sites survive only in part: a page with a name, a tonnage and a story, but no finished sheet. Where enough is left to go on, we build our own version.",
      fluff: [
        "The old fan sites were workshops as much as libraries. Players posted an idea first and the numbers later, and sometimes later never came. The archive then holds a tank with no armor, or a truck with a job and no engine. These pages are somebody's good idea, and we would rather finish the thought than leave the entry blank.",
      ],
      rules: [
        "What a rebuilt design is: ours, not the original. We keep every fact the old page gives, and fill the rest by the current rules. The entry says which parts came from the page and which are ours, names the designer whose idea it was, and links to the archived page.",
        "How it plays: as any other unit of its kind. There are no special rules.",
        "If one of these began as your design and you still have the sheet, tell us. We will gladly put the real one in its place.",
      ],
    },
  ],
  units: [
    {
      id: "gabion-gbn-2s",
      classId: "emplacement-vehicle",
      name: "Gabion GBN-2S",
      line: "Emplacement Vehicle (EV), tracked combat vehicle, 80 tons, Inner Sphere, ilClan (3151)",
      summary:
        "An artillery piece that brings its own escort. The Gabion drives to its position, drops four outriggers and two recoil spades, and fires its Sniper as full artillery. On the move it uses the same gun as a short-charge direct-fire cannon.",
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
          text: "Arcturan Heavy Vehicles had built tracked chassis for the Lyran armed forces for generations, and when the Commonwealth licensed the Hell's Horses emplacement frame in 3151 it was the obvious choice to build it. The Gabion puts a Sniper on the company's HVT-8 hull. Arcturan's sales staff reduced the pitch to three words, drive, dig, reach, and the troops have been mocking the slogan ever since. They keep the vehicle anyway.",
        },
        {
          heading: "Capabilities",
          text: "A 320-rated XL engine moves the Gabion at a steady 64 km/h, which is about what an 80-ton tank should manage. Eighteen tons of armour are spread with the turret and nose heaviest, since those face the enemy whether the gun is rolling or dug in. On the move the turret traverses and the Sniper fires a short charge out to twelve hexes. It won't win a duel with a dedicated tank, but it gives raiders a reason to look elsewhere. Once the crew picks a spot, they drop the outriggers and spades and lock the turret to the hull, and the next turn the Sniper can reach out eighteen mapsheets. Forty rounds sit in a single bin under the turret ring. Three machine guns, two forward and one aft, keep infantry off the hull. The rear gun covers the arc the locked Sniper can't.",
        },
        {
          heading: "Deployment",
          text: "The Lyran Commonwealth fields the Gabion in the static defence of repair depots and drop ports, usually as a pair behind a screen of light armour. Mercenary commands like it for a different reason: it is a fire base that moves itself, which means one less prime mover to buy and maintain. Gunners who survive their first campaign learn to lock on hull-down ground and to keep a spotter close.",
        },
        {
          heading: "Variants",
          text: "There are no field variants. The Thumper and Long Tom versions are separate designs on their own hulls, since the guns and their ammunition differ too much in weight to share a chassis.",
        },
        {
          heading: "Notable Crews",
          text: "Sergeant Vela Ortiz, 12th Donegal Guards. In 3152 Ortiz held a river crossing for six hours with two Gabions. She kept them rolling on the short charge while a hover company probed the far bank, then locked both guns when the heavier follow-up came in and broke it before it reached the water. Her crew painted DIG IN, DIG OUT on the barrel, and the regiment's other Gabion crews have copied it since.",
        },
      ],
      notes: ["House rule: lockdown artillery vehicles. A record sheet is available for this unit."],
    },
    {
      id: "ravelin-rvl-1",
      classId: "vtolam",
      name: "Ravelin RVL-1",
      line: "VTOLAM (VTOL vehicle to light 'Mech), 30 tons, Inner Sphere, ilClan (3152)",
      summary:
        "A 30-ton scout that flies in as a VTOL, sets down, folds its rotor mast across its back and walks off as a light 'Mech. One engine, one pilot and one set of guns serve both modes.",
      fields: [
        { label: "Type", value: "VTOLAM: VTOL vehicle to biped 'Mech" },
        { label: "Mass", value: "30 tons in both modes" },
        { label: "Class limits", value: "20 to 60 tons; 20-30 standard VTOL, 35-60 super-heavy VTOL (Advanced rules)" },
        { label: "VTOL mode", value: "Cruise 8, flank 12; rotor" },
        { label: "'Mech mode", value: "Walk 4, run 6; no jump jets" },
        { label: "Build", value: "One build and one record sheet, as the 'Mech, in both modes" },
        { label: "Conversion equipment", value: "4.5 tons (15% of mass: rotor 10%, conversion gear 5%), body in VTOL mode, center torso in 'Mech mode" },
        { label: "Engine", value: "120 standard fusion" },
        { label: "Heat sinks", value: "11 single" },
        { label: "Armament", value: "2 medium lasers, 1 SRM-4, 1 machine gun" },
        { label: "Ammunition", value: "1 ton SRM-4 (25 shots), 0.5 ton machine gun (100 shots)" },
        { label: "Armour", value: "6.5 tons standard (104 points)" },
        { label: "Battle Value", value: "VTOL 770; 'Mech 751" },
        { label: "Cost", value: "3,341,520 C-bills" },
        { label: "Manufacturer", value: "Halloran Rotorcraft, Skye" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "Halloran Rotorcraft spent most of a century building scout VTOLs for the Skye militias, and its engineers had long noticed how many of their customers' losses came in the moments after landing. A grounded VTOL is the easiest target on the field. The Ravelin was their answer: a scout that, once on the ground, stands up and walks away. Halloran kept the design deliberately simple, with a standard engine, single heat sinks and no jet booster, so that any light 'Mech tech could keep one running in the field.",
        },
        {
          heading: "Capabilities",
          text: "In the air the Ravelin cruises at 8 and flanks at 12, quick enough to scout ahead of a fast company. On its feet it walks at 4 and runs at 6, which is slow for a light 'Mech but plenty to get behind a building or out of a tree line. It mounts no jump jets; the rotor is its lift. Two medium lasers, an SRM-4 and a machine gun let it defend itself without pretending to be a line unit. The SRM launcher is in the right torso and its ammunition in the left with the machine gun, two tons a side, because a flier has to hang level under its rotor. Six and a half tons of armour won't stand up to much, and Ravelin pilots don't plan to stay anywhere long enough to need more.",
        },
        {
          heading: "Deployment",
          text: "Lyran recon lances began receiving Ravelins in 3152, mostly in pairs attached to artillery and fire-support companies. The usual pattern is to fly forward, set down behind a ridge or a building, fold up and walk to a spot where a hovering rotor would draw fire. From there the pilot spots for the guns until it is time to fly home. The weak point is the change itself. A full turn on the ground with the mast half folded is a long time, and crews choose their landing spots with that in mind.",
        },
        {
          heading: "Variants",
          text: "Halloran has shown a jet-booster version to the Lyran procurement office, trading the machine gun and its ammunition for a booster in the center torso. No order has been placed.",
        },
        {
          heading: "Notable Crews",
          text: "Leutnant Ilse Brandauer, 3rd Skye Rangers. Brandauer was flying one of the first operational Ravelins when her lance's spotter VTOL went down over a pass on Glengarry. She landed in the rubble of a collapsed overpass, stood up, and spent the next forty minutes calling in fire from the ground while the enemy's anti-air units searched the sky for her.",
        },
      ],
      notes: [
        "One record sheet covers both modes, as a LAM's does.",
      ],
    },
    {
      id: "glacis-glc-1",
      classId: "vtolam",
      name: "Glacis GLC-1",
      line: "VTOLAM (VTOL vehicle to heavy 'Mech), 60 tons, Inner Sphere, ilClan (3152)",
      summary:
        "A 60-ton fire-support VTOLAM. It flies as a super-heavy rotor gunship with a TAG, an LRM-10 and two medium lasers, then lands and stands up as a 60-ton 'Mech carrying the same guns behind two sloped arm shields.",
      fields: [
        { label: "Type", value: "VTOLAM: VTOL vehicle to biped 'Mech" },
        { label: "Mass", value: "60 tons in both modes" },
        { label: "Class limits", value: "20 to 60 tons; 60-ton super-heavy VTOL (Advanced rules)" },
        { label: "VTOL mode", value: "Cruise 7, flank 11; 60-ton super-heavy VTOL frame" },
        { label: "'Mech mode", value: "Walk 4, run 6; no jump jets" },
        { label: "Build", value: "One build and one record sheet, as the 'Mech, in both modes" },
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
        { label: "Manufacturer", value: "Halloran Rotorcraft, Skye" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "Once the Ravelin proved the idea, the Lyran procurement office asked Halloran what the same trick could do at twice the weight. The Glacis is the result: the heaviest VTOLAM the class allows, built on a super-heavy rotor frame and meant to fly with the line instead of ahead of it. It is named for the two sloped shields on its arms, which in 'Mech mode give the machine the angled front of an old fortification.",
        },
        {
          heading: "Capabilities",
          text: "A 240-rated XL engine gives the Glacis cruise 7 in the air and walk 4 on the ground. A one-ton jet booster in the center torso adds a burst of speed when the craft needs to get out of trouble in a hurry. The weapons are built around the TAG. The Glacis marks a target for its own LRM-10 and for any artillery or semi-guided missiles in range, while the two medium lasers handle anything that gets close. Three tons of missile ammunition sit behind CASE in the side torsos. The weight is balanced side to side so the craft hangs level. The LRM and one ton of ammunition ride on the right; the TAG, two tons of ammunition and three heat sinks on the left. In 'Mech mode the small shields lock out in front of the arms. In flight they fold flat against the hull.",
        },
        {
          heading: "Deployment",
          text: "Lyran line companies took their first Glacis lances in 3152. They usually fly at the back of an advance, marking targets from altitude, then land behind the line and stand up once the enemy's air defence gets serious. The XL engine is what paid for the shields and the third ton of ammunition, and it is also why the Glacis costs as much as it does. Quartermasters have been known to complain.",
        },
        {
          heading: "Variants",
          text: "None in service. Halloran has drawn up a version that trades the jet booster and a ton of missile ammunition for a third medium laser and a heat sink, for buyers who expect to stand and fight more than fly. Nothing has left the plant.",
        },
        {
          heading: "Notable Crews",
          text: "Hauptmann Rudolf Ekwueme, 10th Lyran Guards. Ekwueme commands the Guards' only Glacis lance and is known for landing all four machines in a single hex row, shields out, to form a firing line that the regiment's infantry calls the wall.",
        },
      ],
      notes: [
        "One record sheet covers both modes, as a LAM's does. The 'Mech sheet weighs exactly 60 tons; the super-heavy VTOL's one rotor is the larger part of the 15% conversion equipment.",
      ],
    },
    {
      id: "redoubt-rdt-1",
      classId: "shuttle-lam",
      name: "Redoubt RDT-1",
      line: "Shuttle LAM (assault shuttle Small Craft to superheavy 'Mech), 150 tons, Inner Sphere, ilClan (3152)",
      summary:
        "A 150-ton assault shuttle that lands, folds its wings into its back and stands up as a superheavy 'Mech. The turreted Sniper, the two medium lasers, the 15.5 tons of armour and everything in the hold come along.",
      fields: [
        { label: "Type", value: "Shuttle LAM: Small Craft (assault shuttle) to superheavy 'Mech" },
        { label: "Mass", value: "150 tons in both modes" },
        { label: "Build", value: "One build and one record sheet, as the superheavy 'Mech, in both modes" },
        { label: "Shuttle mode", value: "Thrust 3/5; SI 45; 5 tons of fuel; crew 4 (3 to run, 1 gunner); 5-ton troop bay, steerage quarters for 4" },
        { label: "'Mech mode", value: "Walk 2, run 3; superheavy chassis (30 tons of structure); carries the shuttle's infantry bay, quarters and 4 tons of fuel as separate items" },
        { label: "Conversion equipment", value: "22.5 tons (15% of mass: flight drive 10%, conversion gear 5%), landing frame in shuttle mode, center torso in 'Mech mode" },
        { label: "Armament", value: "1 Sniper artillery piece in a turret, 2 medium lasers" },
        { label: "Ammunition", value: "2 tons Sniper (20 rounds)" },
        { label: "Armour", value: "15.5 tons standard, 248 points, in both modes; the shuttle takes no free Small Craft armour, since its frame is the 'Mech's internal structure" },
        { label: "Battle Value", value: "Shuttle 894; 'Mech 1,787" },
        { label: "Cost", value: "43,874,250 C-bills" },
        { label: "Manufacturer", value: "Corbett-Laine Shipyards, Robinson" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "Corbett-Laine built assault shuttles for the Draconis March for eighty years, and in all that time the March's commanders asked for the same thing: a way to put guns on the ground without risking a DropShip to do it. The Redoubt is the yard's first attempt at an answer. It comes down like any assault shuttle, lands short of the defences, folds its wings into its back and stands up as a 150-ton 'Mech with a Sniper on its shoulder. Then it walks the rest of the way.",
        },
        {
          heading: "Capabilities",
          text: "In the air the Redoubt makes thrust 3/5, which is unhurried but adequate for a shuttle of its size. On the ground it walks at 2 and runs at 3, which is slow even for a superheavy. Neither number is impressive. The point is that it can do both. The superheavy frame doubles as the shuttle's structure, giving it SI 45, and the same 15.5 tons of plate cover it in either mode: the armour folds with the wings and nothing is added or removed. In shuttle mode the Sniper and both lasers fire through the nose. Standing, the Sniper traverses in its turret and can fire full artillery whenever the Redoubt stays put. The bays come along too. A foot platoon and quarters for four ride in a 29-ton hold that doesn't care which way up the machine is.",
        },
        {
          heading: "Deployment",
          text: "The Federated Suns took delivery of the first Redoubts in 3152 for March militia units that defend worlds without much port infrastructure. A typical mission puts the shuttle down a few kilometres from an objective, stands it up and walks it forward with its platoon behind it, while the Sniper shells whatever is in the way. Crews joke that it is the only 'Mech that has to file a flight plan. The price keeps numbers small: the superheavy chassis is the whole build, and the flight drive and conversion gear take another sixth of it.",
        },
        {
          heading: "Variants",
          text: "Corbett-Laine has proposed a spheroid version for worlds without runways, giving up the infantry bay to carry more fuel. It exists only on paper.",
        },
        {
          heading: "Notable Crews",
          text: "Captain Desmond Aoki and crew, Robinson March Militia. Aoki's Redoubt, the Long Walk, landed eleven kilometres short of a besieged mining town on Kesai IV during a pirate raid in 3152. The crew walked it the rest of the way through a night of rain, and the Sniper broke the siege at first light. The platoon it carried still holds the town.",
        },
      ],
      notes: [
        "One record sheet covers both modes, as a LAM's does. Crew 4: three to run the craft and one gunner.",
        "Beyond the 55-ton LAM limit: the class has its own construction rules for 100 to 200-ton assault shuttles that stand as superheavy 'Mechs.",
      ],
    },
    {
      id: "palisade-pls-1",
      classId: "motive-shift-vehicle",
      name: "Palisade PLS-1",
      line: "Motive-shift vehicle (hover to WiGE), 50 tons, Inner Sphere, ilClan (3152)",
      summary:
        "A 50-ton raider that runs on a hover cushion, then lifts its skirts, spreads stub wings and crosses rivers and broken ground as a WiGE. One hull, one 175-rated engine and one forward gun fit serve both modes.",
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
        { label: "Manufacturer", value: "Brennart Hovercraft, Atreus" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "Brennart Hovercraft sells to the marsh and river worlds of the old Free Worlds, where a hover tank can outrun anything on the roads and then gets stopped cold by the first stretch of mud. The Palisade is the company's fix. On firm ground it is a 50-ton hover raider. When the ground gives out, the crew sets down, lifts the skirts and unfolds a pair of stub wings, and the same hull skims across on the ground effect.",
        },
        {
          heading: "Capabilities",
          text: "The standard 175-rated engine gives cruise 8 on the cushion and cruise 6 as a WiGE. That is a real loss of speed, but a slower vehicle that can cross a marsh is more useful there than a fast one that can't. A large laser, two medium lasers and an SRM-4 all fire forward from a hull with no turret, so Palisade crews fight by pointing the vehicle. Fourteen single heat sinks keep the lasers firing for longer than the armour will last. The armour is ten and a half tons, heaviest at the front, and that is where the money went. A pure hover tank of this size would carry more.",
        },
        {
          heading: "Deployment",
          text: "Free Worlds raider companies picked up the first Palisades in 3152 and use them in pairs to strike across water that defenders thought would cover their flanks. The trick is timing the change. A turn sitting on the riverbank with the skirts half up is a long turn, and good crews change well back from the water, out of sight.",
        },
        {
          heading: "Variants",
          text: "Brennart builds a 40-ton cousin for export that drops the large laser for an LRM-10. The Palisade itself has not been modified.",
        },
        {
          heading: "Notable Crews",
          text: "Corporal Teodor Vass, Marik Militia. Vass's Palisade crossed the Danel estuary on Loyalty three times in one afternoon, each time hitting a different supply point on the far bank before the defenders could shift to meet him.",
        },
      ],
      notes: ["One vehicle record sheet covers both modes."],
    },
    {
      id: "bartizan-btz-1",
      classId: "rotor-wing-vehicle",
      name: "Bartizan BTZ-1",
      line: "Rotor-wing vehicle (VTOL vehicle to WiGE), 30 tons, Inner Sphere, ilClan (3152)",
      summary:
        "A 30-ton scout that hovers and spots as a VTOL, then lands, folds its rotor into a stub wing and skims away as a WiGE. One hull, one 100-rated engine and one crewman serve both modes.",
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
        { label: "Manufacturer", value: "Halloran Rotorcraft, Skye" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Bartizan came out of the same Halloran design office as the Ravelin, from the same question asked another way: what if the scout didn't stand up but went low instead? The answer is a 30-ton VTOL whose rotor folds flat into a wing. In the air it hovers and spots. When the sky gets dangerous, it sets down, folds the blades and skims away on the ground effect with nothing overhead for a gunner to aim at.",
        },
        {
          heading: "Capabilities",
          text: "The Bartizan is built to find things and point at them. A Beagle probe finds hidden units, and a TAG marks targets for artillery and the line. Two medium lasers and an SRM-6 handle self-defence. Eight tons of armour are generous for a 30-ton scout, and Halloran fitted them on purpose, because a scout that hovers to spot spends more time in the open than one that flies past. The standard 100-rated engine gives cruise 8 in the air. As a WiGE it drops to cruise 6, since a WiGE of this weight has a much lower suspension factor than a VTOL.",
        },
        {
          heading: "Deployment",
          text: "Lyran and mercenary recon units bought the first Bartizans in 3152. The usual sortie is to fly in to a hover spot behind cover, find what's there with the Beagle, mark it with the TAG for the guns, then land, fold up and skim out low over water or open ground before anyone can get a rotor in their sights. Pilots say the hardest part of the job is giving up the hover on time.",
        },
        {
          heading: "Variants",
          text: "A Clan-tech variant built for export to Hell's Horses swaps the Beagle and TAG for a Clan active probe and a light TAG, saving enough weight for a second ton of SRM ammunition.",
        },
        {
          heading: "Notable Crews",
          text: "Sergeant Mirela Tanaka-Holt, Kingston's Lancers. Tanaka-Holt flew a Bartizan through the canyon country of Glengarry in a 3152 exercise and was not found by the opposing force for the whole of the six-hour problem, despite spotting for three separate artillery strikes.",
        },
      ],
      notes: [
        "One vehicle record sheet covers both modes; the rotor box is struck only in VTOL mode.",
      ],
    },
    {
      id: "buttress-bts-1",
      classId: "tripod-vehicle",
      name: "Buttress BTS-1",
      line: "Tripod vehicle (tripod BattleMech to tracked recovery vehicle), 80 tons, Inner Sphere, ilClan (3152)",
      summary:
        "An 80-ton recovery machine. It walks into a wreck site on three legs and lifts the wreck with its hoist, then folds its legs into track frames and hauls the load home as a tracked vehicle.",
      fields: [
        { label: "Type", value: "Tripod vehicle (TV): tripod BattleMech to tracked recovery vehicle" },
        { label: "Mass", value: "80 tons in both modes" },
        { label: "'Mech mode", value: "Tripod; walk 4, run 6; 360-degree torso twist" },
        { label: "Vehicle mode", value: "Tracked; cruise 4, flank 6; no turret" },
        { label: "Build", value: "One build and one record sheet, as the tripod 'Mech, in both modes" },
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
        { label: "Manufacturer", value: "Arcturan Heavy Vehicles, Arcturus" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "Arcturan's licence for the Hell's Horses conversion frame came with years of QuadVee leg data, and the company's recovery division saw a use for it the Clan never had. The Buttress is the result. It is an 80-ton tripod 'Mech that walks into a wreck site, lifts whatever needs lifting, then folds its legs into track frames and drives the load home. It is not a fighting machine, and the crews who run it are salvage techs first and MechWarriors a distant second.",
        },
        {
          heading: "Capabilities",
          text: "A 320-rated XL engine gives walk 4 on legs and cruise 4 on tracks. The speed is the same either way; what changes is how much the trip home costs the machine. On three legs the Buttress has a stance no biped can match, and the torso turns all the way around, so the hoist can reach a wreck from any side without repositioning. The hoist lifts up to 40 tons and the cargo bay holds 19. When it folds, the side legs swing back into track frames, the center leg tucks flat under the nose and the arms come forward as a boom, with the hoist and bay working as before. Two medium lasers and two machine guns are there to keep scavengers and infantry away while the crew works. Fourteen tons of armour are more than the guns would justify, because a recovery machine spends its working day in places that were recently a battlefield.",
        },
        {
          heading: "Deployment",
          text: "Lyran repair depots received the first Buttresses in 3152 and now attach them to recovery teams behind the line companies. A team usually works with an escort lance and goes in once the shooting has moved on. Its crews take pride in what they bring back. Depots that run Buttresses report recovering more salvage per engagement than they did with trucks, mostly because the machine can reach wrecks a truck can't.",
        },
        {
          heading: "Variants",
          text: "A Buttress BTS-1E, with a backhoe in place of the two machine guns and their ammunition, is in trials with Lyran combat engineers.",
        },
        {
          heading: "Notable Crews",
          text: "Techs Anika Rhee and Bartholomew Szabo, 4th Arcturan Guards. Rhee and Szabo recovered nine 'Mechs and two tanks from a single battlefield on Freedom in one week of 3152, walking the Buttress across ground still smoking from the fight and hauling each load back on tracks.",
        },
      ],
      notes: [
        "One record sheet covers both modes, as a QuadVee's does.",
        "Built under the core rules for tripod 'Mechs (Interstellar Operations: Alternate Eras), with conversion gear on the QuadVee model.",
      ],
    },
    {
      id: "barbican-brb-1",
      classId: "tandem-rotor-vtol",
      name: "Barbican BRB-1",
      line: "Tandem-rotor VTOL transport, 60 tons, Inner Sphere, ilClan (3152)",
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
        { label: "Manufacturer", value: "Kestrel Lift Systems, Tamar" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "Garrisons on high ground have always had a supply problem. The roads are bad or missing, and the air is too thin for most VTOLs to carry a useful load. Kestrel Lift Systems built the Barbican for exactly those posts. It is a 60-ton transport with a rotor at each end of a long hull and a loading ramp at the back. The name comes from the fortified gate in front of a castle, and that is how its crews see the job: everything a mountain garrison needs comes in through the Barbican.",
        },
        {
          heading: "Capabilities",
          text: "A 130-rated engine gives cruise 6, which is slow, but nobody buys a Barbican for speed. The infantry compartment holds a platoon and the hold takes 15 tons of cargo. The two rotors together take seven and a half tons: the six every VTOL of this size carries, plus a tandem head and sync shaft. That extra rotor is why the Barbican exists. In thin air a single-rotor VTOL loses two points of cruise, and the Barbican loses one. It still flies at cruise 5 on plateaus where slower single-rotor transports can't get off the ground at all. A medium laser in the nose and a machine gun at each end keep infantry and light vehicles off the landing zone. The Barbican is not meant to fight. Its nine tons of armour are there to get it through the approach.",
        },
        {
          heading: "Deployment",
          text: "Lyran garrison commands on high-plateau and thin-aired worlds began taking Barbicans in 3152. A typical run lands at an outpost, drops the platoon or the cargo down the ramp and leaves within a few minutes. Crews fly the same routes for months and know every ridge and landing pad on them.",
        },
        {
          heading: "Notable Crews",
          text: "Flight Sergeant Oren Castellanos, Tamar Garrison. Castellanos flew a Barbican into the Kerrigan Heights relief in 3152 with a full platoon aboard, at an altitude where the garrison's other transports were grounded. He made four round trips before the weather closed in.",
        },
      ],
      notes: [
        "House rule: the tandem rotor and the thin-air rule. The Atmosphere optional rule applies the thin-air rule in Classic play, and the Atmosphere choice does the same in Alpha Strike and Aces play. The record sheet and the Alpha Strike card both note it, and the card's TNDM ability marks the tandem rotor.",
        "The Barbican is not a transformable: it has no conversion gear and one record sheet.",
      ],
    },
    {
      id: "moat-dvb-1",
      classId: "dive-boat",
      name: "Moat DVB-1",
      line: "Dive boat (hydrofoil to submarine), 30 tons, Inner Sphere, ilClan (3152)",
      summary:
        "A 30-ton dive boat. It runs fast on its foils, then folds them into dive planes and goes under as a submarine. One 90-rated engine, one weapon fit and a crew of two serve both modes.",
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
        { label: "Manufacturer", value: "Tethys Marine Works, Galatea" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "Tethys Marine Works builds patrol boats for the mercenary trade on Galatea, and its customers kept asking for the same thing: something cheap that could guard a river or a harbour and not get blown out of the water by the first aircraft overhead. The Moat is a 30-ton hydrofoil that answers that by leaving. When the sky gets busy, it folds its foils into dive planes, floods its tanks and goes under.",
        },
        {
          heading: "Capabilities",
          text: "On its foils the Moat runs at cruise 8 and flank 12, fast enough to patrol a long stretch of river. Submerged it manages cruise 4. It is slow and quiet, which is the point of being underwater. The difference comes from the suspension factors: the same 90-rated engine that lifts a hydrofoil barely pushes a submarine. Two medium lasers ride in a small turret, with an SRM-4 and an LRM-5 in the hull. The missiles are standard launchers, not torpedoes, so once the Moat dives only the lasers can fire, and only at the short underwater ranges. Tethys chose standard launchers because most of its customers spend more time shooting at things on the bank than at other boats. Eight tons of armour are plenty for a boat that plans to dive rather than trade fire.",
        },
        {
          heading: "Deployment",
          text: "Mercenary garrison units hired for river and harbour defence bought the first Moats in 3152. They patrol on the surface, dive when aircraft or artillery come looking, and surface somewhere unexpected to fire. On a map without deep water the Moat is useless. On the right map nothing else does its job as well.",
        },
        {
          heading: "Variants",
          text: "The DVB-1T swaps the SRM-4 and LRM-5 for an SRT-4 and LRT-5 with torpedo ammunition, at the same weight, for crews that expect to fight underwater. Tethys builds it to order.",
        },
        {
          heading: "Notable Crews",
          text: "Chief Petty Officer Yusuf Lindqvist, Black Harbour Irregulars. Lindqvist's Moat sat on the bottom of a harbour on Galatea for most of a day in 3152, under a flight of attacking VTOLs. It surfaced at dusk behind the raiders' landing craft and put both lasers into its ramp.",
        },
      ],
      notes: [
        "One vehicle record sheet covers both modes.",
        "Conversion Gear is available at the Fan-made rules level in every edition that prints the hydrofoil and submarine hulls. At 5%, the gear weighs 1.5 tons on the 30-ton hull.",
      ],
    },
    {
      id: "duke-duk-1sr",
      classId: "rebuilt-designs",
      name: "Duke DUK-1SR",
      line: "Tracked medium tank, 55 tons, Inner Sphere, Civil War (3067)",
      summary: "A 55-ton tank with an ER large laser in the turret and a pair of Streak launchers in the nose. Our own version of the Duke 01 by Tigershark.",
      source: { label: "The original Duke 01 (archived)", url: "https://web.archive.org/web/20071012003201/http://www.solaris7.com/TRO/Vehicle/VehicleInfo.asp?ID=1241" },
      fields: [
        { label: "Type", value: "Tracked combat vehicle" },
        { label: "Mass", value: "55 tons" },
        { label: "Movement", value: "Cruise 5, flank 8" },
        { label: "Engine", value: "275 XL fusion (12 tons with its shielding)" },
        { label: "Heat sinks", value: "19 single" },
        { label: "Turret", value: "1 ton" },
        { label: "Armament", value: "1 ER large laser and 1 ER medium laser in the turret; 2 Streak SRM 4s, 1 small pulse laser and 1 machine gun in front" },
        { label: "Ammunition", value: "1 ton for the Streak SRM 4s (25 shots), half a ton for the machine gun (100 rounds), with CASE" },
        { label: "Armour", value: "9 tons ferro-fibrous (161 points: front 44, sides 30, rear 22, turret 35)" },
        { label: "Crew", value: "4" },
        { label: "Battle Value", value: "1,065" },
        { label: "Cost", value: "7,521,116.67 C-bills" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Duke is a medium tank for commanders who want a heavy tank's gun on something that keeps pace with a medium 'Mech lance. An XL engine buys the room for it. The big laser needs no ammunition truck behind it, so a Duke company can stay out for as long as its crews can.",
        },
        {
          heading: "Capabilities",
          text: "The turret carries an ER large laser and an ER medium laser, and nineteen heat sinks let the crew fire every energy weapon every turn. Two Streak SRM 4s in the nose wait for whatever the large laser opens up. A small pulse laser and a machine gun deal with infantry. The weak point is the price: the engine costs more than the rest of the tank together, and losing a Duke hurts.",
        },
      ],
      notes: [
        "From the original page: 55 tons, tracks, 3067, an XL engine, 54 and 86 km/h (cruise 5, flank 8), ferro-fibrous armor, an ER large laser, an ER medium laser, a small pulse laser and a machine gun. It was made for House Davion by a company called American Arms.",
        "Ours: the two Streak SRM 4s (the page says two more weapons were to be added, not which), the ammunition, CASE, the heat sinks, the turret, where the weapons sit, the armor values and the story.",
      ],
    },
    {
      id: "mash-truck-mk-ivsr",
      classId: "rebuilt-designs",
      name: "MASH Truck Mk-IVSR",
      line: "Wheeled field hospital, 51 tons, Inner Sphere, Star League (2750)",
      summary: "A 51-ton unarmed hospital truck with four operating theaters and room for its stretcher teams. Our own version of the MASH truck Mk-IV by ammoman.",
      source: { label: "The original MASH truck Mk-IV (archived)", url: "https://web.archive.org/web/20050215102603/http://solaris7.com:80/TRO/Vehicle/VehicleInfo.asp?ID=530" },
      fields: [
        { label: "Type", value: "Wheeled combat vehicle, unarmed" },
        { label: "Mass", value: "51 tons" },
        { label: "Movement", value: "Cruise 4, flank 6" },
        { label: "Engine", value: "185 standard fusion (11.5 tons with its shielding)" },
        { label: "Medical equipment", value: "MASH unit with 4 operating theaters (6.5 tons), 2 sets of paramedic equipment (half a ton)" },
        { label: "Transport", value: "4-ton infantry compartment for stretcher teams or wounded; 12 tons of cargo for medical supplies" },
        { label: "Armament", value: "None" },
        { label: "Armour", value: "8 tons standard (128 points: front 40, sides 32, rear 24)" },
        { label: "Crew", value: "4" },
        { label: "Battle Value", value: "370" },
        { label: "Cost", value: "1,096,870 C-bills" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "A MASH truck drives along the line of battle and picks up wounded MechWarriors and tank crews. The Mk-IVSR carries enough to operate on them too. Its back doors open on four theaters, and its hold takes the supplies to keep them running for days.",
        },
        {
          heading: "Capabilities",
          text: "It has no weapons, and cruise 4 will not outrun anything that means it harm. The eight tons of armor are there to get the patients out, not to let the truck stay. If it is fired on, the driver calls the nearest friendly 'Mech and keeps driving.",
        },
      ],
      notes: [
        "From the original page: 51 tons, wheels, 2750, no weapons, \"some what slow\", medical supplies and machines on board, pilots and tank crews picked up along the lines, and the driver's call for a 'Mech when fired at.",
        "Ours: the engine, the speed in MP, the armor, the number of theaters, the compartment, the cargo and the wording.",
        "The page calls the truck Clan. The Clans did not exist in 2750, so ours is an Inner Sphere vehicle of the Star League.",
      ],
    },
    {
      id: "perigrine-falcon-pgfl-1sr",
      classId: "rebuilt-designs",
      name: "Perigrine Falcon PGFL-1SR",
      line: "Land-Air 'Mech, 55 tons, Inner Sphere, Civil War (3067)",
      summary: "A 55-ton Land-Air 'Mech with a Guardian ECM Suite and five lasers. Our own version of the Perigrine Falcon PGFL-1 by User B.",
      source: { label: "The original Perigrine Falcon PGFL-1 (archived)", url: "https://web.archive.org/web/20080531173005/http://www.solaris7.com:80/TRO/HTMLBattleMech/BattleMechInfo.asp?ID=10036" },
      fields: [
        { label: "Type", value: "Land-Air 'Mech" },
        { label: "Mass", value: "55 tons" },
        { label: "Movement", value: "Walk 5, run 8, jump 5" },
        { label: "Engine", value: "275 standard fusion (15.5 tons)" },
        { label: "Conversion equipment", value: "6 tons" },
        { label: "Heat sinks", value: "10 double" },
        { label: "Armament", value: "1 ER medium laser in each arm, 1 medium pulse laser in each side torso, 1 ER small laser in the right torso" },
        { label: "Electronics", value: "Guardian ECM Suite" },
        { label: "Armour", value: "11.5 tons standard (184 points)" },
        { label: "Battle Value", value: "1,972" },
        { label: "Cost", value: "9,237,102.30 C-bills" },
      ],
      sections: [
        {
          heading: "Overview",
          text: "The Perigrine Falcon started as one player's wish for the fastest Land-Air 'Mech they could draw. Ours flies slower and holds together better. It drops out of fighter mode behind the enemy line, switches on its ECM, and is gone before the heavy 'Mechs have turned around.",
        },
        {
          heading: "Capabilities",
          text: "All five lasers together make 20 points of heat, which is what its ten double heat sinks remove, and none of them needs ammunition. The ER medium lasers open at range and the pulse lasers finish the job. Nothing on it reaches as far as a long-range missile does, so a pilot who lingers in the open will be shot at without an answer.",
        },
      ],
      notes: [
        "From the original page: 55 tons, 3067, ten double heat sinks, the armor value of every location, the Guardian ECM Suite, and the two ER medium lasers of its Laser configuration.",
        "Ours: the engine and speed, the plain armor and structure, the standard cockpit and jump jets, the medium pulse lasers, the ER small laser and the story.",
        "Why not the original: its XXL engine, endo steel, stealth armor and eleven improved jump jets need 50 slots, and a Land-Air 'Mech with its small cockpit has 39 free. The current rules also bar an XXL engine, and armor or structure that takes up slots, on a Land-Air 'Mech.",
      ],
    },
  ],
};
