// Optional Alpha Strike rules that only the Alpha Strike Companion prints (with its errata v1.6), in our own short words: the design quirks
// (pp. 59-67), the augmented warriors (pp. 26-28) and the odds and ends of the Tactical Annex and the unit types. Where the Commander's
// Edition prints the same rule, that book wins and the rule is not repeated here. The sums are in rules/as-quirks.ts and rules/as-space.ts.

export const companionCite = (page: number | string): string => `Alpha Strike Companion (Catalyst Game Labs), ${/[-,]/.test(String(page)) ? "pp." : "p."} ${String(page)}`;

export interface CompanionNote {
  id: string;
  name: string;
  page: number | string;
  text: string;
}

export interface AsQuirk extends CompanionNote {
  /** Quirk points: above 0 for a good quirk, below 0 for a bad one; a string where they depend on the unit. */
  cost: number | string;
  bad?: true;
}

export const AS_QUIRKS: readonly AsQuirk[] = [
  { id: "accurate-weapon", name: "Accurate Weapon", cost: "+1 a point", page: 59, text: "A ranged attack that misses by 1 still does the quirk's value in damage. The value must be below the unit's Short damage." },
  { id: "anti-aircraft", name: "Anti-Aircraft Targeting", cost: "+1 for each point of the unit's best damage", page: 59, text: "Attacks as if its force had the Anti-Aircraft Specialists command ability. With both, 1 more off the Target Number against airborne targets." },
  { id: "atmospheric-flyer", name: "Atmospheric Flyer", cost: 3, page: 62, text: "Control Rolls in an atmosphere are at +1, not +2." },
  { id: "battle-computer", name: "Battle Computer", cost: 5, page: 62, text: "+2 Initiative while it commands a formation of four or more. Counts as 2 points of MHQ for Battlefield Intelligence. Not added to Command BattleMech." },
  { id: "battlefists", name: "Battlefists", cost: 2, page: 62, text: "-1 to hit on standard physical attacks; not on charges, Death from Above or melee weapons." },
  { id: "combat-computer", name: "Combat Computer", cost: 3, page: 62, text: "Overheating raises the heat level by 1 less (least 1)." },
  { id: "command-mech", name: "Command BattleMech", cost: 2, page: 62, text: "+1 Initiative while it commands a formation of four or more. Counts as 1 point of MHQ for Battlefield Intelligence." },
  { id: "compact-mech", name: "Compact 'Mech", cost: 1, page: 62, text: "Two of them share one 'Mech bay (MT)." },
  { id: "cowl", name: "Cowl", cost: 4, page: 62, text: "Roll its first critical hit of 12 again; the second result stands." },
  { id: "distracting", name: "Distracting", cost: 1, page: 62, text: "With Morale in play, +1 to the enemy's number to resist being demoralized by it. With the Demoralizer pilot ability, its number drops from 8 to 7." },
  { id: "docking-arms", name: "Docking Arms", cost: 1, page: 62, text: "Docking rolls with this ship or station are at -1." },
  { id: "easy-to-maintain", name: "Easy to Maintain", cost: 1, page: 62, text: "Repair and salvage rolls are at -1." },
  { id: "easy-to-pilot", name: "Easy to Pilot", cost: 2, page: 63, text: "-1 on physical attacks and Control Rolls." },
  { id: "extended-torso-twist", name: "Extended Torso Twist", cost: 3, page: 63, text: "Attacks in every direction. It can still be hit from the rear." },
  { id: "hyper-extending", name: "Hyper-Extending Actuators", cost: 1, page: 63, text: "May attack a target in its rear arc for a third of its damage (round down; 0 becomes minimal damage)." },
  { id: "improved-communications", name: "Improved Communications", cost: 2, page: 63, text: "Ignores ECM and LECM, not AECM." },
  { id: "improved-sensors", name: "Improved Sensors", cost: 3, page: 63, text: "Counts as having PRB; a probe it already has reaches 4\" farther." },
  { id: "improved-targeting-short", name: "Improved Targeting (Short)", cost: 3, page: 63, text: "-1 to hit with weapons at Short range." },
  { id: "improved-targeting-medium", name: "Improved Targeting (Medium)", cost: 4, page: 63, text: "-1 to hit with weapons at Medium range." },
  { id: "improved-targeting-long", name: "Improved Targeting (Long)", cost: 5, page: 63, text: "-1 to hit with weapons at Long range." },
  { id: "internal-bomb-bay", name: "Internal Bomb Bay", cost: 3, page: 63, text: "Its cargo (CT) also counts as BOMB of the same value, and bombs carried there cost no Thrust." },
  { id: "modular-weapons", name: "Modular Weapons", cost: 1, page: 63, text: "Repair rolls are at -1 and take the time an OMNI unit needs." },
  { id: "multi-trac", name: "Multi-Trac", cost: 2, page: 63, text: "May split its damage in two halves (round down, least 1) against two targets with no second-target modifier." },
  { id: "low-profile", name: "Narrow/Low Profile", cost: 3, page: 63, text: "Weapon attacks on it are at +1." },
  { id: "overhead-arms", name: "Overhead Arms", cost: 2, page: 64, text: "Right behind cover as tall as itself it may fire over the first 2\" of it: +2 to hit, half damage (least 1)." },
  { id: "protected-actuators", name: "Protected Actuators", cost: 1, page: 64, text: "Anti-'Mech attacks on it are at +1." },
  { id: "reinforced-legs", name: "Reinforced Legs", cost: 1, page: 64, text: "A Death from Above attack that hits does 1 less damage to itself." },
  { id: "searchlight", name: "Searchlight", cost: 1, page: 64, text: "Has SRCH until it takes any critical hit that has an effect." },
  { id: "trailer-hitch", name: "Trailer Hitch", cost: 1, page: 64, text: "Tows as a vehicle with HTC does." },
  { id: "variable-range", name: "Variable Range Targeting", cost: "+2 for each point of the unit's best damage", page: 64, text: "-1 to hit with weapons at any range. Against several targets it counts in one range bracket and is +1 in the others. Not with Improved Targeting." },
  { id: "ammo-feed", name: "Ammunition Feed Problem", cost: -1, page: 64, bad: true, text: "Roll 2D6 with each weapon attack: on 4 or less it jams, and half of its best ammunition special (round up) comes off its damage. Once a game." },
  { id: "flight-instability", name: "Atmospheric Flight Instability", cost: -2, page: 64, bad: true, text: "Control Rolls in an atmosphere are at +3, not +2." },
  { id: "cooling-flaws", name: "Cooling System Flaws", cost: -3, page: 64, bad: true, text: "A physical hit, or more than 2 damage from one attack: on 10 or more on 2D6 it gains 1 heat, and from then on 1 more each turn it moves and fires." },
  { id: "cramped-cockpit", name: "Cramped Cockpit", cost: -2, page: 64, bad: true, text: "+1 on physical attacks and Control Rolls." },
  { id: "difficult-ejection", name: "Difficult Ejection", cost: -1, page: 65, bad: true, text: "To eject, roll its Skill or more on 2D6; otherwise the crew stays aboard." },
  { id: "difficult-to-maintain", name: "Difficult to Maintain", cost: -1, page: 65, bad: true, text: "Repair and salvage rolls are at +1." },
  { id: "em-interference", name: "EM Interference", cost: -1, page: 65, bad: true, text: "In a turn it attacks with anything but artillery, ballistic or missile weapons it counts as inside hostile ECM." },
  { id: "exposed-actuators", name: "Exposed Actuators", cost: -1, page: 65, bad: true, text: "Anti-'Mech attacks on it are at -1." },
  { id: "exposed-linkage", name: "Exposed Weapon Linkage", cost: -2, page: 65, bad: true, text: "Each time it takes damage: on 10 or more on 2D6 it also takes a Weapon Hit." },
  { id: "fragile-fuel-tank", name: "Fragile Fuel Tank", cost: -2, page: 65, bad: true, text: "Each time it takes a critical hit roll: on 10 or more on another 2D6 it is destroyed." },
  { id: "gas-hog", name: "Gas Hog", cost: -2, page: 65, bad: true, text: "On the Capital Radar Map a fighter burns 1 more fuel a turn in the Inner and Middle Zones and 2 more farther out." },
  { id: "hard-to-pilot", name: "Hard to Pilot", cost: -2, page: 65, bad: true, text: "+1 on physical attacks and Control Rolls." },
  { id: "illegal-design", name: "Illegal Design", cost: 0, page: 65, bad: true, text: "At the start of every sixth turn: on 8 or less on 2D6 roll a critical hit at +2. Repairs are at +4, and an unmodified 2 on one destroys it." },
  { id: "inaccurate-weapon", name: "Inaccurate Weapon", cost: "-1 a point", page: 65, bad: true, text: "A hit by 1 or less does less damage, by the quirk's value (least 0)." },
  { id: "large-dropship", name: "Large DropShip", cost: -1, page: 66, bad: true, text: "Takes up two docking ports." },
  { id: "low-arms", name: "Low-Mounted Arms", cost: -2, page: 66, bad: true, text: "Firing over cover taller than half its height does half damage (least 1)." },
  { id: "no-arms", name: "No/Minimal Arms", cost: -2, page: 66, bad: true, text: "Cannot climb or handle external cargo." },
  { id: "no-ejection", name: "No Ejection System", cost: -2, page: 66, bad: true, text: "The crew cannot eject." },
  { id: "no-torso-twist", name: "No Torso Twist", cost: -2, page: 66, bad: true, text: "Attacks only in a 90-degree arc to the front." },
  { id: "obsolete", name: "Obsolete", cost: -4, page: 66, bad: true, text: "Repair and salvage rolls are at +2, and a lost unit cannot be replaced by the same model." },
  { id: "oversized", name: "Oversized", cost: -3, page: 66, bad: true, text: "Attacks on it are at -1. In buildings it takes 1 damage for every 2\" and does 2 for every 1\". It drops on 6, not 5." },
  { id: "poor-life-support", name: "Poor Life Support", cost: -1, page: 66, bad: true, text: "Ending a turn hot: 2D6 plus its heat level (4 when shut down); on 11 or more its crew is stunned until the next End Phase." },
  { id: "poor-performance", name: "Poor Performance", cost: -3, page: 66, bad: true, text: "Its target movement modifier is 1 lower (least 0). An aerospace unit counts 1 less Thrust for movement." },
  { id: "poor-sealing", name: "Poor Sealing", cost: -2, page: 67, bad: true, text: "Hull breach checks, and critical hit rolls from damage under water, are at +2; 12 or more destroys it." },
  { id: "poor-targeting-short", name: "Poor Targeting (Short)", cost: -2, page: 67, bad: true, text: "+1 to hit with weapons at Short range." },
  { id: "poor-targeting-medium", name: "Poor Targeting (Medium)", cost: -3, page: 67, bad: true, text: "+1 to hit with weapons at Medium range." },
  { id: "poor-targeting-long", name: "Poor Targeting (Long)", cost: -4, page: 67, bad: true, text: "+1 to hit with weapons at Long range." },
  { id: "poor-workmanship", name: "Poor Workmanship", cost: -1, page: 67, bad: true, text: "Roll again when a critical hit roll on it has no effect; the second result stands." },
  { id: "prototype", name: "Prototype", cost: -2, page: 67, bad: true, text: "Each critical hit on it brings one more critical hit roll, and both count." },
  { id: "sensor-ghosts", name: "Sensor Ghosts", cost: -2, page: 67, bad: true, text: "+1 to hit on all its weapon attacks." },
  { id: "static-ammo", name: "Static Ammo Feed", cost: -2, page: 67, bad: true, text: "Choose one munition before the game, standard or alternate. It cannot change." },
  { id: "unstreamlined", name: "Unstreamlined", cost: -2, page: 67, bad: true, text: "An atmosphere destroys it." },
  { id: "weak-legs", name: "Weak Legs", cost: -1, page: 67, bad: true, text: "After each Death from Above attack, hit or miss: on 8 or more on 2D6 it takes an MP Hit." },
  { id: "weak-undercarriage", name: "Weak Undercarriage", cost: -1, page: 67, bad: true, text: "A landing roll made exactly does its Size in damage, and it cannot lift off again." },
];

/** Cybernetic augmentations and the Belters (pp. 26-28). */
export const AS_AUGMENTATIONS: readonly CompanionNote[] = [
  { id: "belter", name: "Belter", page: "26-27", text: "Skill is 1 better in space or at 0.7 G and under; a Belter fighter pilot's is 1 better again in space." },
  { id: "communications", name: "Communications implant", page: 27, text: "Indirect fire it spots for is at -1. The boosted kind also gives the unit C3I, without the MHQ." },
  { id: "sensory", name: "Sensory implants", page: 27, text: "The unit has LPRB and RCN. The multi-modal kind also makes its Skill 1 better (least 0); the enhanced kind gives PRB in place of LPRB." },
  { id: "filtration", name: "Filtration implants", page: 27, text: "Infantry ignore poisonous air and gas. They can still drown, and cannot live in a vacuum." },
  { id: "dermal-camouflage", name: "Dermal camouflage armor", page: 27, text: "Conventional infantry have LMAS." },
  { id: "myomer", name: "Triple-strength myomer implants", page: 27, text: "Infantry have TSI, and anti-TSM munitions hurt them." },
  { id: "triple-core", name: "Triple-core processor", page: 27, text: "As the force's commander: +2 Initiative and MHQ1, or +3 and 1 more MHQ when the unit already has it. If the unit has ECM of its own, hostile ECM does nothing to it." },
  { id: "dni", name: "Direct neural interface", page: "27-28", text: "Needed to use a direct neural control system. With the prototype kind, roll 2D6 each time the unit is hit: on 8 or less its crew is stunned." },
  { id: "leg-masc", name: "Prosthetic leg MASC", page: 28, text: "Attacks on the conventional infantry unit are at +1." },
  { id: "wings", name: "Prosthetic wings", page: 28, text: "Conventional infantry have PAR; with powered wings they also move 4\" as a VTOL." },
];

/** Ways to play and unit types with no sum to work out. */
export const AS_COMPANION_OPTIONS: readonly CompanionNote[] = [
  { id: "lance-movement", name: "Lance or Star movement", page: 11, text: "Group each ground force before the game: four to a lance, five to a Star, six to a Level II, with any left over in one last group. The sides take turns moving whole groups. The groups never change, whatever is lost." },
  { id: "movement-dice", name: "Movement dice", page: 12, text: "Put a die by each unit that has moved, showing its target movement modifier; use other colors for jumping and for shut down. Take them off in the End Phase." },
  { id: "occupying", name: "Occupying and intervening terrain", page: 18, text: "A unit is in terrain when any part of its base touches it. Terrain counts when the line of sight crosses it on the way to the target, and the terrain the attacker stands in always counts." },
  { id: "quads", name: "Four-legged 'Mechs and ProtoMechs", page: 40, text: "They attack only in a 90-degree arc to the front, cannot climb or handle external cargo, and have -2 on Control Rolls." },
  { id: "tripods", name: "Three-legged 'Mechs", page: 41, text: "They attack in every direction and have -1 on Control Rolls. They can still be hit from the rear." },
  { id: "vr", name: "Virtual reality piloting pod (VR)", page: 39, text: "-1 on Control Rolls and no ejection. In hostile ECM at the start of the Combat Phase it makes no ranged attacks, and its physical attacks are at +2." },
];
