// Design quirks: one row a code. The ids are MegaMek's, so its unit files need no mapping table ("slow_traverse" is ours: it has
// none). Names, point values, who may take one and what excludes what are the books' facts; every effect line is our own words.
// 'Mech rows cite the BattleMech Manual (seventh printing), the rest Campaign Operations (with errata v5.0), which also decides
// what a vehicle may take. Points were read from the headings and table page images, not from extracted tables.

/** "vehicle" takes in ground, naval and VTOL Support Vehicles (Campaign Operations p. 228); "fixed-wing" and "airship" are Support Vehicles only. */
export type QuirkUnit = "mech" | "industrialmech" | "vehicle" | "fixed-wing" | "airship";

/** A quirk of the unit as a whole. `detail` is what some codes carry in a file: a location, or the year production ended. */
export interface UnitQuirk {
  id: string;
  detail?: string;
}

/** A quirk a player made up. Its definition travels with each unit that uses it; quirks and mount.quirks name it as any code. */
export interface CustomQuirk {
  /** Starts "custom_". */
  id: string;
  name: string;
  kind: "positive" | "negative";
  scope: "unit" | "weapon";
  points?: number;
  effect: string;
}

/** Hardware a quirk rests on, read off the unit: a weapon (its catalog id matching `weapon`) in one of `in`, `count` of them; jump jets; or an arm without a hand. */
export interface QuirkNeed {
  text: string;
  weapon?: string;
  in?: string[];
  count?: number;
  jump?: true;
  noHands?: true;
}

/** A quirk published under licence outside the rules: the models it was written for, or the equipment it belongs to. */
export interface Apocryphal {
  designs?: { chassis: string; model: string }[];
  needs?: QuirkNeed;
  /** It belongs to a targeting and tracking system, whatever unit mounts it. */
  equipment?: true;
  /** Which designs the 3025 readout gives the system to. */
  carriedBy?: string;
}

export interface QuirkRow {
  id: string;
  name: string;
  kind: "positive" | "negative";
  scope: "unit" | "weapon";
  /** Points for each unit type that may take it. For one priced by damage, the least it can cost. */
  points: Partial<Record<QuirkUnit, number>>;
  units: QuirkUnit[];
  cite: { book: string; page: number };
  /** In the vehicle column, but a book keeps it from Support Vehicles: where it says so. */
  combatOnly?: { book: string; page: number };
  effect: string;
  /** A fixed change to one weapon's heat (the result is never below 1). */
  heat?: number;
  detail?: "location" | "years";
  /** Read and written back, never offered: gone from the current books, or not a design quirk a player picks. */
  legacy?: true;
  /** MegaMek has no code for it: never written to a file. */
  noFile?: true;
  /** Unit quirks that cannot be combined with this one. */
  excludes?: string[];
  /** 1 point per this much maximum damage, or fraction of it. */
  perDamage?: number;
  /** What a weapon doing no damage costs, where `perDamage` is set. */
  noDamagePoints?: number;
  /** Rows (or repeats) sharing this key are charged once. */
  once?: string;
  /** With `once`: charged once for each weapon type rather than once a unit. */
  aType?: true;
  apocryphal?: Apocryphal;
}

const BMM = "BattleMech Manual";
const CO = "Campaign Operations";

type Who = "M" | "V" | "MV" | "";
type More = Omit<Partial<QuirkRow>, "id" | "name" | "kind" | "scope" | "points" | "cite" | "effect">;

const UNITS: Record<Who, QuirkUnit[]> = {
  M: ["mech", "industrialmech"],
  V: ["vehicle"],
  MV: ["mech", "industrialmech", "vehicle"],
  "": [],
};

// The fighter column of Campaign Operations' quirk tables (pp. 228 and 232), for the Support Vehicles its footnotes name: the positive
// table names fixed-wing units and airships, the negative one fixed-wing units only. Un-streamlined is left off both, since neither flies
// anywhere but in an atmosphere. What an airship may take of the negative column is our own choice, by what each quirk does.
const FIGHTER_UNIT = new Set(
  ("atmo_flyer combat_computer easy_maintain easy_pilot fast_reload good_rep_1 good_rep_2 imp_com imp_life_support imp_target_short imp_target_med imp_target_long internal_bomb rugged_1 rugged_2 rumble_seat ubiquitous_is ubiquitous_clan " +
    "atmo_instability bad_rep_is bad_rep_clan cramped_cockpit difficult_eject difficult_maintain em_inter_whole fragile_fuel gas_hog hard_pilot illegal_design no_eject non_standard obsolete poor_life_support poor_performance poor_target_short poor_target_med poor_target_long poor_work prototype ramshackle sensor_ghosts weak_undercarriage").split(" "),
);
const FIGHTER_WEAPON = new Set("accurate fast_reload imp_cooling mod_weapons ammo_feed_problems em_interference inaccurate no_cooling non_functional poor_cooling".split(" "));
// Not an airship's: it is flown from a crewed gondola, not a cockpit; it has no escape system to lack; it does not track heat (so no life
// support heat and no jacket faults); and it moors rather than lands on gear.
const NOT_AIRSHIP = new Set("cramped_cockpit no_eject poor_life_support weak_undercarriage no_cooling poor_cooling".split(" "));

function airUnits(scope: "unit" | "weapon", id: string): QuirkUnit[] {
  if (!(scope === "unit" ? FIGHTER_UNIT : FIGHTER_WEAPON).has(id)) return [];
  return NOT_AIRSHIP.has(id) ? ["fixed-wing"] : ["fixed-wing", "airship"];
}

function row(scope: "unit" | "weapon", kind: "positive" | "negative", id: string, name: string, points: number, who: Who, book: string, page: number, effect: string, more: More = {}): QuirkRow {
  const units = [...(more.units ?? UNITS[who]), ...airUnits(scope, id)];
  return { ...more, id, name, kind, scope, units, points: Object.fromEntries(units.map((u) => [u, points])), cite: { book, page }, effect };
}

const plus = (id: string, name: string, points: number, who: Who, book: string, page: number, effect: string, more?: More) => row("unit", "positive", id, name, points, who, book, page, effect, more);
const minus = (id: string, name: string, points: number, who: Who, book: string, page: number, effect: string, more?: More) => row("unit", "negative", id, name, points, who, book, page, effect, more);
const gun = (id: string, name: string, points: number, who: Who, book: string, page: number, effect: string, more?: More) => row("weapon", "positive", id, name, points, who, book, page, effect, more);
const badGun = (id: string, name: string, points: number, who: Who, book: string, page: number, effect: string, more?: More) => row("weapon", "negative", id, name, points, who, book, page, effect, more);

const TARGETING = ["variable_range_targeting", "variable_range_long", "variable_range_short"];
const IMPROVED = ["imp_target_short", "imp_target_med", "imp_target_long"];
const REPUTATION = ["good_rep_1", "good_rep_2"];
const RUGGED = ["rugged_1", "rugged_2"];
const HEADS = [1, 2, 3, 4, 5].map((n) => `weak_head_${n}`);
const COMBAT_TABLE = { book: CO, page: 228 };
const others = (all: readonly string[], id: string) => all.filter((other) => other !== id);

const POSITIVE: QuirkRow[] = [
  plus("animalistic", "Animalistic Appearance", 0, "M", CO, 72, "Looks like an animal, which matters to the Animal Mimicry pilot ability.", { legacy: true }),
  plus("anti_air", "Anti-Aircraft Targeting", 1, "MV", BMM, 82, "-2 to hit airborne units (not jumping 'Mechs) while the unit is on the ground.", { perDamage: 7, noDamagePoints: 1 }),
  plus("atmo_flyer", "Atmospheric Flyer", 3, "", CO, 225, "-1 to Control Rolls in atmosphere."),
  plus("barrel_fists_la", "Barrel Fist (left arm)", 1, "M", BMM, 82, "No +1 punch modifier for the missing hand actuator in this arm."),
  plus("barrel_fists_ra", "Barrel Fist (right arm)", 1, "M", BMM, 82, "No +1 punch modifier for the missing hand actuator in this arm."),
  plus("battle_computer", "Battle Computer", 5, "MV", BMM, 82, "+2 to the force's Initiative while the crew is conscious. Not added to a Command 'Mech bonus.", { excludes: ["command_mech"] }),
  plus("battle_fists_la", "Battlefists (left hand)", 2, "M", BMM, 83, "-1 to hit with punches from this hand.", { once: "battle_fists" }),
  plus("battle_fists_ra", "Battlefists (right hand)", 2, "M", BMM, 83, "-1 to hit with punches from this hand.", { once: "battle_fists" }),
  plus("combat_computer", "Combat Computer", 3, "M", BMM, 83, "Generates 4 less heat each turn, never below 0."),
  plus("command_mech", "Command 'Mech", 2, "M", BMM, 83, "+1 to the force's Initiative while the MechWarrior is conscious.", { excludes: ["battle_computer"] }),
  plus("compact_mech", "Compact 'Mech", 1, "M", BMM, 83, "Two share one 'Mech cubicle or recovery vehicle, within its tonnage."),
  plus("cowl", "Cowl", 4, "M", BMM, 83, "+3 head armor, except against attacks along the row of hexes straight ahead."),
  plus("directional_torso_mount", "Directional Torso Mount", 2, "M", BMM, 83, "The mount fires into the front or rear arc, changed when torsos twist. A hit there destroys it on 9+.", { detail: "location" }),
  plus("directional_torso_mount_360", "Directional Torso Mount (360 degrees)", 3, "M", BMM, 83, "Quads only: the mount turns like a full turret. A hit there destroys it on 9+.", { detail: "location" }),
  plus("distracting", "Distracting", 1, "M", BMM, 83, "+1 to opponents' Morale Checks; their Demoralizer attack modifier drops to +3."),
  plus("docking_arms", "Docking Arms", 1, "", CO, 226, "-1 to Piloting rolls for assisted docking."),
  plus("easy_maintain", "Easy to Maintain", 1, "MV", BMM, 83, "-1 to maintenance, repair and replacement rolls."),
  plus("easy_pilot", "Easy to Pilot", 2, "M", BMM, 83, "A pilot with Piloting above 3 gets -1 on rolls caused by damage or terrain."),
  plus("ext_twist", "Extended Torso Twist", 3, "M", BMM, 83, "Twists one or two hexsides; a quad may twist one."),
  plus("fast_reload", "Fast Reload", 1, "MV", BMM, 83, "Reloads in half the usual time.", { once: "fast_reload" }),
  plus("fine_manipulators", "Fine Manipulators", 0, "M", BMM, 84, "May carry one weightless Manipulator in each arm and side torso."),
  plus("good_rep_1", "Good Reputation (1)", 0, "MV", BMM, 84, "Worth 10% more C-bills. Not for Clan machines.", { excludes: others(REPUTATION, "good_rep_1") }),
  plus("good_rep_2", "Good Reputation (2)", 0, "MV", BMM, 84, "Worth 20% more C-bills. Not for Clan machines.", { excludes: others(REPUTATION, "good_rep_2") }),
  plus("hyper_actuator", "Hyper-Extending Actuators", 1, "M", BMM, 84, "May flip its arms to fire into the rear arc even with lower arm or hand actuators."),
  plus("imp_com", "Improved Communications", 1, "MV", BMM, 84, "Ignores the first level of ghost targets; a 'Mech may try a satellite uplink without giving up its turn."),
  plus("imp_life_support", "Improved Life Support", 1, "M", BMM, 84, "After a life support hit, heat counts as 5 lower. Life support lasts eight days."),
  plus("imp_sensors", "Improved Sensors", 3, "MV", BMM, 84, "Counts as an active probe (range 4, Clan 5), or adds 2 to a probe's range."),
  plus("imp_target_short", "Improved Targeting (short)", 3, "MV", BMM, 84, "-1 to hit at short range.", { excludes: TARGETING }),
  plus("imp_target_med", "Improved Targeting (medium)", 4, "MV", BMM, 84, "-1 to hit at medium range.", { excludes: TARGETING }),
  plus("imp_target_long", "Improved Targeting (long)", 5, "MV", BMM, 84, "-1 to hit at long range.", { excludes: TARGETING }),
  plus("internal_bomb", "Internal Bomb Bay", 3, "", CO, 227, "Carries bombs inside, one per ton of cargo; ground fire may hit the open bay."),
  plus("low_profile", "Narrow/Low Profile", 3, "MV", BMM, 85, "A weapon hit by a margin of 0 or 1 is a glancing blow.", { excludes: ["oversized"] }),
  plus("multi_trac", "Multi-Trac", 2, "M", BMM, 85, "No secondary-target modifier for targets in the front and arm arcs."),
  plus("nimble_jumper", "Nimble Jumper", 3, "M", BMM, 85, "A jump may stray one hex from the direct path; both sides then take +1 more."),
  plus("overhead_arms", "Overhead Arms", 2, "M", BMM, 85, "While standing and with line of sight to its target, its arm weapons count as one level higher for the effect of terrain; +2 to hit with punches and arm physical weapons (BattleMech Manual errata v7.01, p. 85; Campaign Operations errata v5.0, p. 229).", { excludes: ["low_arms"] }),
  plus("power_reverse", "Power Reverse", 3, "V", CO, 229, "Tracked or wheeled: may use Flank MP in reverse, at +1 on any Driving roll.", { combatOnly: COMBAT_TABLE }),
  plus("pro_actuator", "Protected Actuators", 1, "M", BMM, 85, "+1 to infantry's Leg and Swarm attack rolls."),
  plus("reinforced_legs", "Reinforced Legs", 1, "M", BMM, 85, "A successful Death From Above does half damage to its own legs, rounded up."),
  plus("rugged_1", "Rugged (1)", 1, "MV", BMM, 85, "Goes twice as long between maintenance.", { excludes: others(RUGGED, "rugged_1") }),
  plus("rugged_2", "Rugged (2)", 2, "MV", BMM, 85, "Goes three times as long between maintenance.", { excludes: others(RUGGED, "rugged_2") }),
  plus("rumble_seat", "Rumble Seat", 0, "V", CO, 230, "One extra seat for a passenger who has no controls.", { excludes: ["cramped_cockpit"] }),
  plus("scout_bike", "Scout Bike", 2, "V", CO, 230, "Hover or wheeled, up to 10 tons: may enter Light Woods.", { combatOnly: COMBAT_TABLE }),
  plus("searchlight", "Searchlight", 0, "MV", BMM, 86, "Carries a mounted searchlight; a torso hit destroys it on 7+.", { units: ["mech", "vehicle"], combatOnly: COMBAT_TABLE }),
  plus("stable", "Stable", 2, "M", BMM, 86, "-1 to Piloting rolls caused by physical attacks."),
  plus("trailer_hitch", "Trailer Hitch", 1, "V", "Strategic Operations", 196, "Tracked or wheeled: tows another unit that also has a hitch.", { combatOnly: { book: "Strategic Operations", page: 196 } }),
  plus("ubiquitous_is", "Ubiquitous (Inner Sphere)", 1, "MV", BMM, 86, "-2 to find parts in the Inner Sphere."),
  plus("ubiquitous_clan", "Ubiquitous (Clans)", 1, "MV", BMM, 86, "-2 to find parts among the Clans."),
  plus("variable_range_targeting", "Variable Range Targeting", 1, "M", BMM, 86, "Each turn favors long or short range: -1 to hit there, +1 at the other.", { perDamage: 5, noDamagePoints: 1, excludes: IMPROVED }),
  plus("variable_range_long", "Variable Range Targeting (long)", 1, "M", BMM, 86, "-1 to hit at long range, +1 at short.", { legacy: true, excludes: IMPROVED }),
  plus("variable_range_short", "Variable Range Targeting (short)", 1, "M", BMM, 86, "-1 to hit at short range, +1 at long.", { legacy: true, excludes: IMPROVED }),
  plus("vestigial_hands_la", "Vestigial Hands (left)", 0, "M", BMM, 86, "A hand with no actuator slot, good only for lifting a scenario objective."),
  plus("vestigial_hands_ra", "Vestigial Hands (right)", 0, "M", BMM, 86, "A hand with no actuator slot, good only for lifting a scenario objective."),
  plus("vtol_rotor_coaxial", "Co-Axial Rotors", 1, "V", CO, 230, "VTOL: no +2 on the Failed Maneuver Table, but +1 to Piloting for each rotor hit."),
  plus("vtol_rotor_dual", "Dual Rotors", 1, "V", CO, 230, "VTOL: -1 to Piloting rolls, no sideslip or bootlegger, turn modes 1 higher."),
];

const NEGATIVE: QuirkRow[] = [
  minus("atmo_instability", "Atmospheric Flight Instability", 2, "", CO, 231, "+1 to Control Rolls in atmosphere."),
  minus("bad_rep_is", "Bad Reputation (Inner Sphere)", 1, "MV", BMM, 86, "Resells for half. Buying one still costs full price."),
  minus("bad_rep_clan", "Bad Reputation (Clan)", 1, "MV", BMM, 86, "Under Clan honor rules the pilot starts with 1 dezgra point."),
  minus("cramped_cockpit", "Cramped Cockpit", 2, "M", BMM, 86, "+1 to Piloting rolls. Not with a small cockpit.", { excludes: ["rumble_seat"] }),
  minus("difficult_eject", "Difficult Ejection", 1, "M", BMM, 86, "A failed ejection roll does 1 more damage to the pilot."),
  minus("difficult_maintain", "Difficult to Maintain", 1, "MV", BMM, 87, "+1 to repair and replacement rolls."),
  minus("em_inter_whole", "EM Interference (whole unit)", 2, "MV", BMM, 87, "The turn after any energy weapon fires, its electronics do not work. Needs two or more energy weapons."),
  minus("exp_actuator", "Exposed Actuators", 1, "M", BMM, 87, "-1 to infantry's Leg and Swarm attack rolls."),
  minus("flawed_cooling", "Cooling System Flaws", 3, "M", BMM, 86, "After a physical attack, fall or 20-damage roll: on 10+, 5 more heat a turn for the battle."),
  minus("fragile_fuel", "Fragile Fuel Tank", 2, "V", CO, 231, "Combustion engines: any critical hit also hits the fuel tank on 10+."),
  minus("gas_hog", "Gas Hog", 2, "MV", CO, 233, "Burns fuel twice as fast above cruising speed. Not for fusion or fission ground units."),
  minus("hard_pilot", "Hard to Pilot", 2, "MV", BMM, 87, "+1 to all Piloting or Driving rolls."),
  minus("illegal_design", "Illegal Design", 0, "MV", BMM, 87, "Breaks construction rules: it may fail catastrophically in play and is far harder to repair."),
  minus("large_dropper", "Large DropShip", 2, "", CO, 233, "Takes two docking collars."),
  minus("low_arms", "Low-Mounted Arms", 2, "M", BMM, 87, "Arm weapons fire, and arms are hit, as if at leg height.", { excludes: ["overhead_arms"] }),
  minus("no_arms", "No/Minimal Arms", 2, "M", BMM, 87, "+2 to stand up, and no physical attacks with the arms."),
  minus("no_eject", "No Ejection System", 2, "M", BMM, 87, "The pilot can never eject."),
  minus("no_twist", "No Torso Twist", 2, "M", CO, 234, "Cannot twist its torso. Removed from the rules by errata.", { legacy: true }),
  minus("non_standard", "Non-Standard Parts", 1, "MV", BMM, 88, "+2 to find replacement parts."),
  minus("obsolete", "Obsolete", 4, "MV", BMM, 88, "Out of production: harder to find parts and repair, and worth less on resale as years pass.", { detail: "years" }),
  minus("oversized", "Oversized", 2, "MV", BMM, 88, "Heavy or larger: never gets the partial cover modifier, and +1 on rolls moving through buildings.", { excludes: ["low_profile"] }),
  minus("poor_life_support", "Poor Life Support", 1, "M", BMM, 88, "After a life support hit, heat counts as 5 higher. Life support lasts two days."),
  minus("poor_performance", "Poor Performance", 3, "MV", BMM, 88, "Must move at walking pace for a turn before it can run or flank."),
  minus("poor_sealing", "Poor Sealing", 2, "MV", BMM, 88, "+2 on hull breach checks, and one more on entering a hostile environment."),
  minus("poor_target_short", "Poor Targeting (short)", 2, "MV", BMM, 88, "+1 to hit at short range."),
  minus("poor_target_med", "Poor Targeting (medium)", 2, "MV", BMM, 88, "+1 to hit at medium range."),
  minus("poor_target_long", "Poor Targeting (long)", 2, "MV", BMM, 88, "+1 to hit at long range."),
  minus("poor_work", "Poor Workmanship", 1, "MV", BMM, 88, "One quality level lower, and +1 on critical hit rolls against it."),
  minus("prototype", "Prototype", 2, "MV", BMM, 88, "+2 on critical hit rolls against it."),
  minus("ramshackle", "Ramshackle", 3, "MV", BMM, 88, "Roll 1D6 each battle for a random negative quirk, or none on a 6."),
  minus("sensor_ghosts", "Sensor Ghosts", 3, "MV", BMM, 88, "+1 to all ranged attacks."),
  minus("slow_traverse", "Slow Traverse", 1, "MV", BMM, 89, "Turrets and 360-degree torso mounts turn one hexside a turn.", { noFile: true }),
  minus("susceptible_cws", "Susceptible to Centurion Weapon System", 0, "M", "Record Sheets: 3145 New Tech, New Upgrades", 127, "The Centurion Weapon System affects it.", { legacy: true }),
  minus("unbalanced", "Unbalanced", 1, "M", BMM, 89, "+1 to Piloting rolls forced by buildings, terrain or planetary conditions."),
  minus("unstreamlined", "Un-streamlined", 2, "", CO, 235, "Cannot enter or operate in an atmosphere."),
  ...HEADS.map((id, i) => minus(id, `Weak Head Armor (${i + 1})`, i + 1, "M", BMM, 89, `${i + 1} less head armor in play.`, { excludes: others(HEADS, id) })),
  minus("weak_legs", "Weak Legs", 1, "M", BMM, 89, "Its own Death From Above checks both legs for criticals; a kick checks only the leg it hits. Either way, even through armor. (BattleMech Manual errata v7.01, p. 89.)"),
  minus("weak_undercarriage", "Weak Undercarriage", 1, "", CO, 235, "A badly failed landing collapses the gear."),
];

const WEAPON: QuirkRow[] = [
  gun("accurate", "Accurate Weapon", 1, "MV", BMM, 82, "-1 to hit with this weapon.", { perDamage: 5, noDamagePoints: 2 }),
  badGun("ammo_feed_problems", "Ammunition Feed Problem", 1, "MV", BMM, 86, "On an attack roll of 2, jams on 10+ for the battle; on 12 the round explodes."),
  gun("direct_torso_mount", "Directional Torso Mount", 2, "M", BMM, 83, "In a mount that fires into the front or rear arc.", { once: "direct_torso_mount" }),
  gun("direct_torso_mount_quad", "Directional Torso Mount (360 degrees)", 3, "M", BMM, 83, "In a quad's mount that turns like a full turret.", { once: "direct_torso_mount_quad" }),
  badGun("em_interference", "EM Interference", 1, "MV", BMM, 87, "The turn after this energy weapon fires, the unit's electronics do not work."),
  badGun("exposed_linkage", "Exposed Weapon Linkage", 2, "MV", BMM, 87, "When its location is hit, on 10+: a 'Mech's weapon cannot fire again; a vehicle's takes a critical hit.", { once: "exposed_linkage", aType: true }),
  gun("fast_reload", "Fast Reload", 1, "MV", BMM, 83, "Reloads in half the usual time.", { once: "fast_reload" }),
  gun("imp_cooling", "Improved Cooling Jacket", 1, "M", BMM, 84, "1 less heat when fired, never below 1.", { heat: -1 }),
  badGun("inaccurate", "Inaccurate Weapon", 1, "MV", BMM, 87, "+1 to hit with this weapon.", { perDamage: 5, noDamagePoints: 1 }),
  gun("jettison_capable", "Jettison-Capable Weapon", 1, "M", BMM, 84, "May be dropped in battle and remounted later. Two weapons at most."),
  badGun("misrepaired_weapon", "Misrepaired Weapon", 0, "MV", CO, 208, "Left faulty by a poor repair.", { legacy: true }),
  badGun("misreplaced_weapon", "Misreplaced Weapon", 0, "MV", CO, 208, "Left faulty by a poor replacement.", { legacy: true }),
  gun("mod_weapons", "Modular Weapons", 1, "MV", BMM, 85, "Replaced in half the usual time.", { once: "mod_weapons" }),
  badGun("no_cooling", "No Cooling Jacket", 2, "M", BMM, 87, "2 more heat when fired.", { heat: 2 }),
  badGun("non_functional", "Non-Functional Item", 5, "MV", BMM, 87, "Does not work, and no repair or replacement fixes it."),
  badGun("poor_cooling", "Poor Cooling Jacket", 1, "M", BMM, 88, "1 more heat when fired.", { heat: 1 }),
  gun("stable_weapon", "Stabilized Weapon", 1, "MV", BMM, 86, "-1 to hit with this weapon when running or flanking.", { perDamage: 7, noDamagePoints: 1 }),
  badGun("static_feed", "Static Ammo Feed", 1, "MV", BMM, 89, "Cannot switch ammunition types.", { once: "static_feed", aType: true }),
];

export const QUIRKS: QuirkRow[] = [...POSITIVE, ...NEGATIVE, ...WEAPON];
