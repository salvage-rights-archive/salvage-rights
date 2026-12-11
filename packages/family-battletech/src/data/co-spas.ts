// Campaign Operations special pilot abilities (SPAs) for Classic BattleTech: name, cost, the unit types each is limited to, what it asks of
// the pilot (a choice, hardware, an exclusive partner) and the numbers it changes. Campaign Operations, fourth printing (2023), SPA tables
// pp. 71-72 (repeated pp. 251-252) and entries pp. 72-82, with errata v5.0 (22 August 2024) applied: Iron Will costs 1, Terrain Master is
// priced by specialty (Drag Racer 1, the rest 3), Sandblaster is not for aerospace units, and the wording of Antagonizer, Range Master,
// Sniper, Speed Demon and Tactical Genius changed. Every cost and page was read from the table page image (the extract's columns are
// shifted by one row there), not from the extracted table. Descriptions are our own words; the book's text is not copied.
//
// Alpha Strike has its own SPAs (data/as-abilities.ts), with their own costs and rules. An entry here that shares an id with one there
// names the same ability in a different game: the two sets are kept apart and neither reads the other.

/** The unit types the abilities name. `mech` is a BattleMech or IndustrialMech (a Land-Air 'Mech included); the rest are as the book groups them. */
export type CoUnit = "mech" | "protomech" | "vehicle" | "support-vehicle" | "vtol" | "wige" | "airship" | "aerospace" | "aircraft" | "small-craft" | "dropship" | "infantry" | "battle-armor";

/** Every unit type, and the groups the entries are written in. */
export const CO_UNITS: CoUnit[] = ["mech", "protomech", "vehicle", "support-vehicle", "vtol", "wige", "airship", "aerospace", "aircraft", "small-craft", "dropship", "infantry", "battle-armor"];
/** "Any airborne unit" (Shaky Stick, Wind Walker): the craft that fly, VTOLs, WiGE vehicles and airships among them. */
export const CO_AIRBORNE: CoUnit[] = ["vtol", "wige", "airship", "aerospace", "aircraft", "small-craft", "dropship"];
const GROUND: CoUnit[] = CO_UNITS.filter((u) => !CO_AIRBORNE.includes(u));
const NON_INFANTRY: CoUnit[] = CO_UNITS.filter((u) => u !== "infantry");
const FIGHTERS: CoUnit[] = ["aerospace", "aircraft"];

/** What a modifier changes. Targets are target-number modifiers (negative helps the pilot); rolls are modifiers added to the roll (positive helps). */
export type CoStat =
  | "to-hit"
  | "piloting"
  | "driving"
  | "psychological"
  | "cluster-roll"
  | "critical-roll"
  | "morale"
  | "movement"
  | "movement-cost"
  | "damage"
  | "heat"
  | "range"
  | "scatter"
  | "lifting"
  | "minefield"
  | "pilot-damage";

/** One number an ability changes. `delta` is added; `factor` multiplies. `when` says in which case, in our words. */
export interface CoEffect {
  stat: CoStat;
  delta?: number;
  factor?: number;
  when: string;
}

/** A choice the pilot makes with the ability. */
export interface CoChoice {
  kind: "weapon" | "range-band" | "terrain" | "unit-type" | "cluster-weapon" | "target" | "environment" | "points";
  text: string;
  /** Fixed answers, where the book gives a short list. */
  options?: string[];
}

export interface CoSpa {
  id: string;
  name: string;
  /** Whole points; a range where the player buys points of effect (Lucky). After errata v5.0. */
  cost: number | [min: number, max: number];
  /** The page of the book that holds the ability's own entry (the tables' page reference column). */
  page: number;
  /** Which unit types may take it. */
  units: CoUnit[];
  /** A limit the book states beyond the unit type that the record cannot check (four legs, a beast-mounted squad). */
  unitNote?: string;
  /** Our one-line description. */
  summary: string;
  /** The choice the pilot makes when taking it. */
  choice?: CoChoice;
  /** What the unit must have for the ability to do anything; the player judges it. */
  needs?: string;
  /** Abilities that cannot be had with this one (the book states each pair in the entries). */
  excludes?: string[];
  /** The numbers it changes. */
  effects: CoEffect[];
  /** The group the book lists it under, where it is not the main table. */
  group?: "terrain-master" | "airborne" | "infantry";
  /** What errata v5.0 changed in this entry. */
  errata?: string;
  /** The same ability exists in Alpha Strike (data/as-abilities.ts, same id), with its own rules. */
  alphaStrike?: true;
}

const e = (stat: CoStat, when: string, change: { delta?: number; factor?: number }): CoEffect => ({ stat, when, ...change });
const spa = (id: string, name: string, cost: CoSpa["cost"], page: number, units: CoUnit[], summary: string, rest: Partial<Omit<CoSpa, "id" | "name" | "cost" | "page" | "units" | "summary">> = {}): CoSpa => ({
  id,
  name,
  cost,
  page,
  units,
  summary,
  effects: [],
  ...rest,
});
const MECH_PROTO: CoUnit[] = ["mech", "protomech"];

/** Every special pilot ability of the book, in the order of its table (Terrain Master's six specialties, the airborne and infantry lists after). */
export const CO_SPAS: CoSpa[] = [
  spa("animal-mimicry", "Animal Mimicry", 2, 72, MECH_PROTO, "A 'Mech or ProtoMech that moves like a beast unsettles the enemy and gets about better.", {
    unitNote: "Quad BattleMechs and ProtoMechs, or any 'Mech or ProtoMech the players agree has an animal look.",
    effects: [
      e("morale", "Morale checks against the unit.", { delta: 1 }),
      e("psychological", "Its own Demoralizer roll, if it has that ability.", { delta: -1 }),
      e("piloting", "Piloting rolls of a quad.", { delta: -1 }),
      e("movement-cost", "Per hex of woods or jungle, any density.", { delta: -1 }),
    ],
    alphaStrike: true,
  }),
  spa("antagonizer", "Antagonizer", 3, 73, CO_UNITS, "Taunts one enemy within 10 hexes into charging at the pilot and shooting at nothing else.", {
    effects: [
      e("psychological", "The Piloting roll to enrage a target, made in place of a weapon attack.", { delta: 4 }),
      e("psychological", "Each time the same unit has already been enraged this scenario.", { delta: 2 }),
    ],
    errata: "The rage breaks when the enraged unit is hit by another unit's attack (was: when it suffers damage from one).",
    alphaStrike: true,
  }),
  spa("blood-stalker", "Blood Stalker", 2, 73, CO_UNITS, "Locks on to one enemy a scenario: better against it, worse against everything else.", {
    choice: { kind: "target", text: "One enemy unit for the scenario." },
    effects: [
      e("to-hit", "Ranged attacks on the designated target.", { delta: -1 }),
      e("to-hit", "Attacks on any other target.", { delta: 2 }),
    ],
    alphaStrike: true,
  }),
  spa("cluster-hitter", "Cluster Hitter", 2, 73, CO_UNITS, "Groups cluster shots tightly: an Aimed Attack with a cluster weapon, or a better roll on the Cluster Hits Table.", {
    excludes: ["oblique-attacker", "sandblaster"],
    needs: "A cluster weapon (missiles, rockets, Ultra or Rotary autocannon, LB-X).",
    effects: [e("cluster-roll", "Cluster weapons, when not making the Aimed Attack.", { delta: 1 })],
    alphaStrike: true,
  }),
  spa("combat-intuition", "Combat Intuition", 3, 73, CO_UNITS, "Costs the pilot 1 point of damage to act after everyone else next turn, or to pre-empt one other unit.", {
    effects: [e("pilot-damage", "Each time it is used, with no Consciousness roll (a vehicle crew is stunned the turn after next instead).", { delta: 1 })],
    alphaStrike: true,
  }),
  spa("cross-country", "Cross-Country", 2, 73, ["vehicle"], "A ground vehicle crosses water one depth shallower and may enter woods, rubble and rough ground it could not.", {
    unitNote: "Combat vehicles that use ground movement.",
    effects: [e("movement-cost", "Terrain the vehicle's motive type bars: twice what a BattleMech would pay.", { factor: 2 })],
    alphaStrike: true,
  }),
  spa("demoralizer", "Demoralizer", 3, 74, CO_UNITS, "Frightens one enemy within 10 hexes into slowing down, keeping away and shooting worse for a turn.", {
    effects: [
      e("psychological", "The Piloting roll to demoralize a target, made in place of a weapon attack.", { delta: 4 }),
      e("to-hit", "Attacks the demoralized unit makes against the Demoralizer.", { delta: 1 }),
    ],
    alphaStrike: true,
  }),
  spa("dodge", "Dodge", 2, 74, MECH_PROTO, "Rolls to slip a physical attack; the attack misses if the dodge beats its margin.", {
    effects: [],
    alphaStrike: true,
  }),
  spa("eagles-eyes", "Eagle's Eyes", 2, 74, CO_UNITS, "Works as a 1-hex Beagle probe (or adds 1 hex to one) and spots traps and minefields.", {
    effects: [
      e("range", "Active probe range in hexes; adds to a probe the unit already has.", { delta: 1 }),
      e("minefield", "Target numbers of minefields, booby traps and similar.", { delta: 2 }),
      e("minefield", "Clearing a minefield or trap.", { delta: -2 }),
    ],
    alphaStrike: true,
  }),
  spa("environmental-specialist", "Environmental Specialist", 2, 74, CO_UNITS, "Halves the movement and Piloting penalties of one kind of weather and aims better in it.", {
    choice: { kind: "environment", text: "The weather or atmospheric condition the pilot is used to (strong wind, heavy rain, snow and ice, and so on)." },
    effects: [
      e("to-hit", "All attacks in that environment, where it affects attacks.", { delta: -1 }),
      e("movement-cost", "Environmental movement and Piloting penalties are halved, rounding down.", { factor: 0.5 }),
    ],
    alphaStrike: true,
  }),
  spa("fist-fire", "Fist Fire", 2, 75, MECH_PROTO, "After a punch or arm weapon attack lands, fires a weapon in the same arm at the same location.", {
    needs: "An arm with shoulder, upper arm, lower arm and hand, and a direct-fire energy or ballistic weapon in it. The target may not be infantry.",
    effects: [e("to-hit", "The weapon attack that follows a successful punch or physical weapon attack.", { delta: -1 })],
    alphaStrike: true,
  }),
  spa("forward-observer", "Forward Observer", 1, 75, CO_UNITS, "Spots for artillery well: easier shots, and corrections that build.", {
    effects: [
      e("to-hit", "The artillery unit's attack roll while this pilot spots.", { delta: -1 }),
      e("to-hit", "Further, while the observer helps adjust a missed shot, until the target area is hit.", { delta: -2 }),
    ],
    alphaStrike: true,
  }),
  spa("heavy-lifter", "Heavy Lifter", 1, 76, ["mech"], "Lifts, carries, drags and throws objects up to half as heavy again as the 'Mech's limit.", {
    effects: [e("lifting", "Lifting weights and the weight limits of picking up and throwing.", { factor: 1.5 })],
    alphaStrike: true,
  }),
  spa("hopper", "Hopper", 1, 76, ["mech"], "A 'Mech that loses a leg may stay up and hop on one leg.", {
    effects: [
      e("piloting", "The Piloting roll to avoid pilot damage in the fall if the 'Mech does go down.", { delta: -2 }),
      e("movement", "MP a one-legged 'Mech may hop, counted as Running MP, not backward and never Sprinting.", { delta: 2 }),
    ],
    alphaStrike: true,
  }),
  spa("hot-dog", "Hot Dog", 2, 76, ["mech", "aerospace"], "Rides heat to the edge: easier rolls to avoid overheating effects.", {
    unitNote: "'Mechs and aerospace fighters.",
    effects: [e("heat", "Rolls to avoid overheating effects: shutdown, ammunition explosion, pilot damage, random movement.", { delta: -1 })],
    alphaStrike: true,
  }),
  spa("human-tro", "Human TRO", 1, 76, CO_UNITS, "Recognizes the exact variant of a unit of the kind he has studied, and finds its weak points a little more often.", {
    choice: { kind: "unit-type", text: "The kind of unit the pilot is versed in ('Mech, combat vehicle, fighter, battle armor and so on), declared at the start of the scenario." },
    effects: [e("critical-roll", "The Determining Critical Hits roll, against that kind of unit.", { delta: 1 })],
    alphaStrike: true,
  }),
  spa("iron-will", "Iron Will", 1, 76, CO_UNITS, "Shrugs off psychological attacks and holds the line under morale pressure.", {
    effects: [
      e("psychological", "An opponent's Animal Mimicry, Antagonizer or Demoralizer roll against this unit.", { delta: 2 }),
      e("morale", "Morale checks to avoid a rout or recover nerve, when the morale rules are used.", { delta: -2 }),
    ],
    errata: "Cost 1 (the printed table said 2); the entry itself already said 1 point.",
    alphaStrike: true,
  }),
  spa("jumping-jack", "Jumping Jack", 2, 76, MECH_PROTO, "Shoots well while jumping: the attacker-movement modifier for jumping drops from +3 to +1.", {
    effects: [e("to-hit", "The attacker-movement modifier for Jumping movement, spotting included (from +3 to +1).", { delta: -2 })],
    alphaStrike: true,
  }),
  spa("lucky", "Lucky", [1, 4], 77, CO_UNITS, "One reroll per point of a failed attack roll or Piloting roll each scenario; the second result stands.", {
    choice: { kind: "points", text: "How many points to spend, 1 to 4; each is one reroll per scenario.", options: ["1", "2", "3", "4"] },
    alphaStrike: true,
  }),
  spa("maneuvering-ace", "Maneuvering Ace", 2, 77, NON_INFANTRY, "Handles tight turns: a lateral shift for a biped, easier skid and turn-mode rolls, cheaper aerospace maneuvers.", {
    effects: [
      e("piloting", "Rolls to avoid skidding, sideslipping or going out of control; a vehicle also on failing a turn mode.", { delta: -1 }),
      e("movement", "A four-legged 'Mech's lateral shift costs 1 MP less; an aerospace unit's special maneuvers cost 1 Thrust less.", { delta: -1 }),
    ],
    alphaStrike: true,
  }),
  spa("marksman", "Marksman", 2, 77, CO_UNITS, "An Aimed Shot as with a targeting computer, from a stationary unit firing one weapon.", {
    needs: "The unit does not move, makes no physical attack and fires only the one weapon.",
    effects: [e("to-hit", "The Aimed Shot, where the unit also has an active targeting computer or enhanced imaging.", { delta: -2 })],
    alphaStrike: true,
  }),
  spa("melee-master", "Melee Master", 2, 77, MECH_PROTO, "One extra punch, kick, club or hatchet attack in the Physical Attack Phase.", {
    effects: [e("damage", "A ProtoMech's Frenzy attack damage is doubled.", { factor: 2 })],
    alphaStrike: true,
  }),
  spa("melee-specialist", "Melee Specialist", 1, 77, MECH_PROTO, "Better and harder-hitting physical attacks.", {
    effects: [
      e("to-hit", "Physical attacks.", { delta: -1 }),
      e("damage", "Each successful physical attack.", { delta: 1 }),
    ],
    alphaStrike: true,
  }),
  spa("multi-tasker", "Multi-Tasker", 2, 78, CO_UNITS, "Cuts the penalty for firing at more than one target by 1.", {
    effects: [e("to-hit", "Secondary targets: +0 in the front arc and +1 in the side and rear arcs.", { delta: -1 })],
    alphaStrike: true,
  }),
  spa("natural-grace", "Natural Grace", 3, 78, MECH_PROTO, "Lifelike movement: easier fall, building and mine rolls, wider torso twist, cheaper heavy terrain.", {
    effects: [
      e("piloting", "Rolls to avoid falls, building damage, pilot damage from falls and minefields.", { delta: -1 }),
      e("movement-cost", "Ultra-heavy woods, ultra-heavy jungle and buildings, per hex.", { delta: -1 }),
      e("damage", "A hostile physical attack, if the pilot also has Dodge or Melee Specialist.", { delta: -1 }),
    ],
    alphaStrike: true,
  }),
  spa("oblique-artilleryman", "Oblique Artilleryman", 1, 78, CO_UNITS, "Reaches 10 percent further with artillery and scatters 2 hexes less.", {
    needs: "An artillery weapon.",
    effects: [
      e("range", "Artillery range, rounded up in meters.", { factor: 1.1 }),
      e("scatter", "A missed artillery shot, to a minimum of 0.", { delta: -2 }),
    ],
    alphaStrike: true,
  }),
  spa("oblique-attacker", "Oblique Attacker", 1, 78, CO_UNITS, "Better at indirect fire, and can name the target without a spotter.", {
    excludes: ["cluster-hitter"],
    effects: [e("to-hit", "Indirect-fire attacks (LRMs and artillery).", { delta: -1 })],
    alphaStrike: true,
  }),
  spa("range-master", "Range Master", 2, 78, CO_UNITS, "Swaps the range modifier of one chosen band with Short's.", {
    choice: { kind: "range-band", text: "Any range band but Short.", options: ["Medium", "Long", "Extreme"] },
    errata: "Attacks in the chosen band swap modifiers with Short (the earlier text said they may).",
    alphaStrike: true,
  }),
  spa("sandblaster", "Sandblaster", 2, 79, CO_UNITS.filter((u) => !FIGHTERS.includes(u) && u !== "small-craft" && u !== "dropship"), "Favors quantity over grouping with one cluster weapon, a better Cluster Hits roll the closer in the hit lands.", {
    unitNote: "Any non-aerospace unit.",
    choice: { kind: "cluster-weapon", text: "The type of cluster weapon (missile or rocket launcher, Ultra or Rotary autocannon, LB-X), chosen at the start of the scenario." },
    excludes: ["cluster-hitter"],
    effects: [
      e("cluster-roll", "Cluster hits at Short range.", { delta: 4 }),
      e("cluster-roll", "Cluster hits at Medium range.", { delta: 3 }),
      e("cluster-roll", "Cluster hits at Long or Extreme range.", { delta: 2 }),
    ],
    errata: "Not for aerospace units (was: any unit).",
    alphaStrike: true,
  }),
  spa("sharpshooter", "Sharpshooter", 4, 79, CO_UNITS, "Marksman's Aimed Shot plus an extra critical hit roll on every success, armor or not.", {
    needs: "The unit does not move, makes no physical attack and fires only the one weapon.",
    effects: [e("to-hit", "The Aimed Shot, where the unit also has an active targeting computer or enhanced imaging.", { delta: -2 })],
    alphaStrike: true,
  }),
  spa("slugger", "Slugger", 1, 80, ["mech"], "Wields an improvised club with one hand, leaving the torso weapons and the free arm able to fire.", {
    excludes: ["zweihander"],
    effects: [],
    alphaStrike: true,
  }),
  spa("sniper", "Sniper", 3, 80, CO_UNITS, "Halves the Medium and Long range modifiers.", {
    effects: [
      e("to-hit", "Medium range: +1 instead of +2.", { delta: -1 }),
      e("to-hit", "Long range: +2 instead of +4.", { delta: -2 }),
    ],
    errata: "The entry now lists Medium and Long only; the table on p. 251 still says Medium, Long and Extreme (see the owner questions in the report).",
    alphaStrike: true,
  }),
  spa("speed-demon", "Speed Demon", 2, 80, CO_UNITS, "Faster when it makes no weapon or physical attacks that turn.", {
    effects: [
      e("movement", "Running, Flanking or Maximum Thrust MP, when the unit makes no weapon or physical attack.", { delta: 1 }),
      e("movement", "Sprinting MP, same condition.", { delta: 2 }),
    ],
    errata: "Maximum Thrust added to the movement that gets +1.",
    alphaStrike: true,
  }),
  spa("stand-aside", "Stand-Aside", 1, 80, CO_UNITS, "Forces a way through a hex an enemy unit occupies, on a Piloting roll.", {
    effects: [
      e("piloting", "The roll to pass through, plus 1 for each weight class the other unit outweighs this one.", { delta: 2 }),
      e("piloting", "Instead, for each weight class this unit outweighs the other.", { delta: -2 }),
      e("movement-cost", "Passing through costs 1 additional MP; on failure the unit loses half its remaining MP.", { delta: 1 }),
    ],
    alphaStrike: true,
  }),
  spa("street-fighter", "Street Fighter", 2, 80, MECH_PROTO, "Delivers punches, kicks and similar melee attacks in the Weapon Attack Phase beside its fire.", {
    effects: [],
    alphaStrike: true,
  }),
  spa("swordsman", "Swordsman", 2, 80, MECH_PROTO, "Aimed Shots or armor-piercing strikes with a mounted melee weapon.", {
    needs: "A mounted melee weapon (hatchet, sword, retractable blade, ProtoMech melee weapon).",
    effects: [
      e("to-hit", "The armor-piercing strike, which adds a critical hit roll after the damage.", { delta: 2 }),
      e("critical-roll", "That extra critical roll when the location still has armor.", { delta: -1 }),
    ],
    alphaStrike: true,
  }),
  spa("tactical-genius", "Tactical Genius", 3, 80, CO_UNITS, "The force commander may reroll the force's Initiative.", {
    unitNote: "Does nothing unless the pilot is the force's field commander.",
    errata: "Once every two turns (was: any turn). The second roll stands.",
    alphaStrike: true,
  }),
  spa("terrain-master-drag-racer", "Terrain Master (Drag Racer)", 1, 81, ["vehicle"], "A tracked or wheeled vehicle is faster on pavement and ice and skids less.", {
    group: "terrain-master",
    unitNote: "Combat vehicles with tracked or wheeled motive types.",
    effects: [
      e("movement", "Cruise MP on paved, ice or black ice surfaces.", { delta: 1 }),
      e("movement", "Flank MP on those surfaces.", { delta: 2 }),
      e("movement", "Sprint MP on those surfaces.", { delta: 3 }),
      e("driving", "Driving rolls on those surfaces, skid checks included.", { delta: -2 }),
    ],
    errata: "Cost 1 (the printed table said 3).",
    alphaStrike: true,
  }),
  spa("terrain-master-forest-ranger", "Terrain Master (Forest Ranger)", 3, 81, GROUND, "Cheaper movement through woods and jungle, and better cover while walking in them.", {
    group: "terrain-master",
    effects: [
      e("movement-cost", "All woods and jungle, per hex.", { delta: -1 }),
      e("piloting", "Piloting rolls crossing jungle.", { delta: -1 }),
      e("to-hit", "Attacks on the unit while it walks or cruises in woods or jungle.", { delta: 1 }),
    ],
    alphaStrike: true,
  }),
  spa("terrain-master-frogman", "Terrain Master (Frogman)", 3, 81, MECH_PROTO, "Cheaper movement in deep water and steadier while submerged.", {
    group: "terrain-master",
    unitNote: "'Mechs and ProtoMechs.",
    effects: [
      e("movement-cost", "Water deeper than Depth 1, per hex.", { delta: -1 }),
      e("piloting", "Piloting rolls while submerged, physical attacks included.", { delta: -1 }),
      e("critical-roll", "Crush Depth checks under the Extreme Depth rules.", { delta: 2 }),
    ],
    alphaStrike: true,
  }),
  spa("terrain-master-mountaineer", "Terrain Master (Mountaineer)", 3, 81, GROUND, "Cheaper movement over rough ground, rubble, gravel and level changes.", {
    group: "terrain-master",
    effects: [
      e("movement-cost", "Gravel, rough, ultra-rough, rubble, ultra-rubble and every level change, per hex.", { delta: -1 }),
      e("piloting", "Piloting rolls crossing such terrain.", { delta: -1 }),
    ],
    alphaStrike: true,
  }),
  spa("terrain-master-nightwalker", "Terrain Master (Nightwalker)", 3, 81, GROUND, "Ignores the movement penalties of darkness at a walk or cruise.", {
    group: "terrain-master",
    effects: [e("movement-cost", "Light-condition MP penalties are ignored at Walk or Cruise; otherwise they drop by 1 MP, to a minimum of 0. Gunnery is not helped.", { delta: -1 })],
    alphaStrike: true,
  }),
  spa("terrain-master-swamp-beast", "Terrain Master (Swamp Beast)", 3, 81, GROUND, "Cheaper movement through mud and swamp, and may throw up muck to hide in.", {
    group: "terrain-master",
    effects: [
      e("movement-cost", "Mud and swamp, per hex.", { delta: -1 }),
      e("piloting", "Piloting rolls crossing such ground, bogging-down checks included.", { delta: -1 }),
      e("to-hit", "Attacks on the unit while it stays in mud or swamp, for 1 extra MP per hex when running or flanking.", { delta: 1 }),
    ],
    alphaStrike: true,
  }),
  spa("weapon-specialist", "Weapon Specialist", 3, 82, CO_UNITS, "Better aim with one chosen weapon type.", {
    choice: { kind: "weapon", text: "One weapon type, for instance the medium laser or the LRM 10." },
    effects: [e("to-hit", "Attacks with the chosen weapon.", { delta: -2 })],
    alphaStrike: true,
  }),
  spa("zweihander", "Zweihander", 2, 82, ["mech"], "Two-handed power attacks with a one-handed physical weapon or the fists, at the cost of a critical check on the user.", {
    needs: "Hand actuators on both arms.",
    excludes: ["slugger"],
    effects: [e("damage", "Extra damage per 10 full tons of the attacker's weight (2 if its triple-strength myomer is active), front arc only.", { delta: 1 })],
    alphaStrike: true,
  }),
  spa("dust-off", "Dust-Off", 2, 74, ["vtol", "aerospace", "aircraft", "small-craft", "dropship"], "Lands, takes off or hovers in woods and jungle a flyer could not otherwise enter.", {
    group: "airborne",
    unitNote: "VTOLs (combat and support), aerospace and conventional fighters, Small Craft and DropShips; the craft must be able to land vertically.",
    effects: [
      e("piloting", "The landing roll in light woods or jungle.", { delta: 1 }),
      e("piloting", "In heavy woods or jungle.", { delta: 2 }),
      e("piloting", "In ultra-heavy woods or jungle.", { delta: 3 }),
    ],
    alphaStrike: true,
  }),
  spa("golden-goose", "Golden Goose", 3, 75, ["vtol", "aerospace", "aircraft", "small-craft"], "Precision air-to-ground attacker: better strikes and bombing, and bombs scatter less.", {
    group: "airborne",
    unitNote: "VTOLs (combat and support), aerospace and conventional fighters, Small Craft.",
    effects: [
      e("to-hit", "Air-to-ground Strike attacks.", { delta: -1 }),
      e("to-hit", "Bombing attacks.", { delta: -2 }),
      e("scatter", "A missed bomb, to a minimum of 0.", { delta: -2 }),
    ],
    alphaStrike: true,
  }),
  spa("ground-hugger", "Ground-Hugger", 2, 75, ["vtol", "aerospace", "aircraft", "small-craft"], "Better strafing and striking, and may make two short strafing runs or two strikes in one turn.", {
    group: "airborne",
    unitNote: "VTOLs (combat and support), aerospace and conventional fighters, Small Craft.",
    effects: [e("to-hit", "Strafing and Striking attacks, not Bombing.", { delta: -1 })],
    alphaStrike: true,
  }),
  spa("ride-the-wash", "Ride the Wash", 4, 79, CO_AIRBORNE.filter((u) => u !== "airship"), "Uses the craft's wake for tighter turns, or throws aircraft passing below out of control.", {
    group: "airborne",
    unitNote: "Any airborne unit but an airship; at Altitude 20 or lower, flanking or at maximum thrust.",
    effects: [
      e("piloting", "The Piloting roll a unit flying through the wash makes to keep control.", { delta: 3 }),
      e("movement", "Thrust cost of special maneuvers, aerospace fighters and aircraft.", { delta: -1 }),
    ],
    alphaStrike: true,
  }),
  spa("shaky-stick", "Shaky Stick", 2, 79, CO_AIRBORNE, "Hard to hit from the ground while on an air-to-ground attack run.", {
    group: "airborne",
    effects: [e("to-hit", "Attacks on the craft from the ground; airborne attackers are unaffected.", { delta: 1 })],
    alphaStrike: true,
  }),
  spa("wind-walker", "Wind Walker", 2, 82, CO_AIRBORNE, "Rides thermals and wind: easier landings and space-to-atmosphere transits.", {
    group: "airborne",
    effects: [e("piloting", "Landings of any kind, crash landings included, and the Space/Atmosphere Interface roll (aerospace fighters).", { delta: -1 })],
    alphaStrike: true,
  }),
  spa("foot-cavalry", "Foot Cavalry", 1, 75, ["infantry"], "A foot squad moves 1 MP faster and loses 1 MP less to rough ground, woods, jungle and buildings.", {
    group: "infantry",
    unitNote: "Conventional infantry of the foot motive type.",
    effects: [
      e("movement", "Movement per turn (30 meters).", { delta: 1 }),
      e("movement-cost", "Rough terrain, woods, jungle and buildings.", { delta: -1 }),
    ],
    alphaStrike: true,
  }),
  spa("heavy-horse", "Heavy Horse", 2, 75, ["infantry"], "A beast-mounted squad carries extra weapons: half again the damage, 1 MP slower.", {
    group: "infantry",
    unitNote: "Conventional infantry that is beast-mounted.",
    effects: [
      e("damage", "The squad's damage, rounded down.", { factor: 1.5 }),
      e("movement", "The squad's MP.", { delta: -1 }),
    ],
    alphaStrike: true,
  }),
  spa("light-horseman", "Light Horseman", 2, 76, ["infantry"], "A beast-mounted squad moves 1 MP faster and loses 1 MP less in woods and rough ground.", {
    group: "infantry",
    unitNote: "Conventional infantry that is beast-mounted.",
    effects: [
      e("movement", "Movement per turn.", { delta: 1 }),
      e("movement-cost", "Wooded and rough terrain.", { delta: -1 }),
    ],
    alphaStrike: true,
  }),
  spa("urban-guerrilla", "Urban Guerrilla", 1, 82, ["infantry", "battle-armor"], "Uses ambient cover in a town, and calls up armed locals once a scenario.", {
    group: "infantry",
    unitNote: "Conventional infantry and battle armor of any motive type that can use buildings.",
    // p. 82 prints a "–1 roll modifier" for weapon attacks on the squad. In this book a roll modifier changes the dice result (Sandblaster's
    // "+2 roll modifier" on the Cluster Hits Table is a bonus), unlike a To-Hit modifier, which changes the target number. So the attacker's roll
    // drops by 1: a bonus to the squad, the same as +1 to the attacker's target number (owner review, 2026-12-10).
    effects: [e("to-hit", "Weapon attacks on the squad: the book's –1 to the attacker's roll, which is +1 to the target number.", { delta: 1 })],
    alphaStrike: true,
  }),
];

export const coSpaById = (id: string): CoSpa | undefined => CO_SPAS.find((s) => s.id === id);

/** A pilot's choice of ability: the id, the points where the ability sells them (Lucky), and the answer to its choice. */
export interface PilotSpa {
  id: string;
  points?: number;
  choice?: string;
}

/** A Skill Rating, as Campaign Operations names them (p. 34, Force Experience Rating Table; the SPA limits p. 71). */
export type SkillRating = "Wet Behind the Ears" | "Very Green" | "Green" | "Regular" | "Veteran" | "Elite" | "Heroic" | "Legendary";

/** How many abilities, and how many points of them, a pilot of each rating may have (p. 71). Green and below get none. */
export const CO_SPA_LIMITS: { ratings: SkillRating[]; count: number; points: number }[] = [
  { ratings: ["Wet Behind the Ears", "Very Green", "Green"], count: 0, points: 0 },
  { ratings: ["Regular"], count: 1, points: 2 },
  { ratings: ["Veteran", "Elite"], count: 2, points: 4 },
  { ratings: ["Heroic", "Legendary"], count: 3, points: 6 },
];

/**
 * The rating's rule for how many units of a force may hold abilities (p. 71): the rule of thumb is one unit in four, or one in twelve where the Formation
 * Types rules (and their Bonus Special Pilot Abilities) are in use. A force-level guide, not a limit on one pilot.
 */
export const CO_SPA_FORCE_SHARE = { withoutFormations: { units: 4 }, withFormations: { units: 12 } };

/** The Force Experience Rating Table (p. 34): the average of a combatant's skills, rounded half-down, and the rating it gives. */
export const CO_SKILL_RATINGS: { average: string; rating: SkillRating }[] = [
  { average: "7 or more", rating: "Wet Behind the Ears" },
  { average: "6", rating: "Very Green" },
  { average: "5", rating: "Green" },
  { average: "4", rating: "Regular" },
  { average: "3", rating: "Veteran" },
  { average: "2", rating: "Elite" },
  { average: "1", rating: "Heroic" },
  { average: "0 or less", rating: "Legendary" },
];

/** The edges and special piloting techniques of other books are not in Campaign Operations: it prints none. Its force-level Special Command Abilities (pp. 83-87) are not pilot abilities. */
export const CO_EDGES: readonly never[] = [];

export const CO_SPA_CITE = { book: "Campaign Operations", page: 71 };
