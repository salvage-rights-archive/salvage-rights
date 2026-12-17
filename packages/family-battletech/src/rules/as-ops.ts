// Operations around an Alpha Strike battle: spotting, electronic warfare, Battlefield Intelligence, drops, external cargo, infantry, boarding,
// drones, transforming units and line of sight (ASCE pp. 66-68, 76-91, 139-143, 154-155, 157-158, 160-165, 170-171, 175-178, errata v7.02).
// The table has no map, so each is a calculator: the players answer, the rule replies. Pure; a roll is an answer.
import { asceCite } from "../data/alpha-strike";
import { check, choice, num, number, on, roll1, roll2, rolled, targetLine, type Calculator } from "./as-calc";

const s = String;

// ---- Spotting (pp. 157-158) -----------------------------------------------------------------------------------------------------------

export const VISUAL_RANGES: readonly { id: string; name: string; inches: number }[] = [
  { id: "day", name: "Daylight", inches: 120 },
  { id: "rain", name: "Rain or snow", inches: 42 },
  { id: "dusk", name: "Dusk, dawn or torrential rain", inches: 30 },
  { id: "fog", name: "Fog or blowing sand", inches: 18 },
  { id: "night", name: "Night, moonless night or blizzard", inches: 12 },
  { id: "pitch", name: "Pitch black", inches: 6 },
];

export type Probe = "" | "LPRB" | "PRB" | "BH";

/** How far a unit's sensors identify a blip: 10", more with a probe. ECM stops the boost of LPRB and PRB, Angel ECM that of BH too. Stealth and ECM carriers hide from sensors (pp. 157-158). */
export function sensorRange(probe: Probe, cover: "" | "ECM" | "AECM" | "stealth"): number {
  if (cover === "stealth") return 0;
  const boosted = probe !== "" && !(cover === "AECM" || (cover === "ECM" && probe !== "BH"));
  return boosted ? { LPRB: 12, PRB: 18, BH: 26 }[probe as "LPRB"] : 10;
}

// ---- Electronic warfare (p. 161) -------------------------------------------------------------------------------------------------------

/** Who wins where hostile ECM and ECCM meet: the side with more suites; AECM counts as 2. Equal numbers cancel each other out. */
export const ecmWinner = (ours: number, theirs: number): "ours" | "theirs" | "even" => (ours > theirs ? "ours" : theirs > ours ? "theirs" : "even");

// ---- Battlefield Intelligence (pp. 154-155) -----------------------------------------------------------------------------------------------

export interface Intelligence {
  /** Ground units with RCN, aerospace units other than DropShips, those of them with RCN, and DropShips. */
  recon: number;
  aero: number;
  aeroRecon: number;
  dropships: number;
  /** All the MHQ# points in the force. */
  mhq: number;
}

export const intelligenceScore = (i: Intelligence): number => 2 * i.recon + Math.max(0, i.aero - i.aeroRecon) + 2 * i.aeroRecon + 2 * i.dropships + i.mhq;

// ---- Dropping troops (p. 160) --------------------------------------------------------------------------------------------------------------

export const DROP_TARGET = 5;

// ---- External cargo (pp. 163-165) ----------------------------------------------------------------------------------------------------------

/** The Size a load of this many tons counts as (p. 164); null: too heavy. A support vehicle that carries reads another table. */
export function cargoSize(tons: number, supportVehicle = false): number | null {
  const rows: readonly (readonly [number, number])[] = supportVehicle ? [[5, 1], [99, 2], [199, 3], [299, 4], [399, 5], [Infinity, 5]] : [[39, 1], [59, 2], [79, 3], [200, 4], [400, 5]];
  return rows.find(([to]) => tons <= to)?.[1] ?? null;
}

/** The most Size a unit lifts: its own, doubled by triple-strength myomer, at most 5. */
export const liftCapacity = (size: number, tsm: boolean): number => Math.min(5, size * (tsm ? 2 : 1));

/** Move with a load: a third less for a load of up to a quarter of its Size, half for more, 1" for a Large load. */
export function cargoMove(move: number, size: number, load: number, large: boolean): number {
  if (large) return Math.min(1, move);
  const light = load <= Math.max(1, Math.floor(size / 4));
  return light ? move - Math.round(move / 3) : Math.ceil(move / 2);
}

// ---- Drones (pp. 175-176) --------------------------------------------------------------------------------------------------------------------

/** Skill of a robotic unit: 1 worse than it is rated, at best 3; under a Space Defense control system as rated, at best 2. */
export const robotSkill = (skill: number, sdcs: boolean): number => (sdcs ? Math.max(2, skill) : Math.max(3, skill + 1));

export type Jam = "blinded" | "dazed" | "berserk";
export const robotJam = (die: number): Jam => (die <= 4 ? "blinded" : die === 5 ? "dazed" : "berserk");

// ---- Line of sight (pp. 170-171) -----------------------------------------------------------------------------------------------------------------

export const practicalCover = (seen: number): "full" | "partial" | "none" => (seen < 1 / 3 ? "full" : seen <= 2 / 3 ? "partial" : "none");

// ---- Calculators --------------------------------------------------------------------------------------------------------------------------------

const spotting: Calculator = {
  id: "spotting",
  title: "Blip counters and spotting",
  group: "operations",
  cite: asceCite("157-158"),
  hint: "Units start as numbered counters. At the end of each Movement Phase check each counter against each enemy. An attack other than indirect fire or artillery also gives a unit away, and a fighter over the table in daylight reveals them all.",
  fields: [
    number("distance", "Distance in inches", 20, 0, 200),
    check("los", "There is line of sight"),
    choice("sight", "Conditions", VISUAL_RANGES.map((r) => [r.id, r.name] as const)),
    choice("by", "Looking", [["unit", "A unit"], ["infantry", "Infantry"], ["sensor", "A remote sensor"]]),
    choice("probe", "Its probe", [["", "None"], ["LPRB", "Light (LPRB)"], ["PRB", "Active (PRB)"], ["BH", "Bloodhound (BH)"]], (v) => v.by === "unit"),
    choice("cover", "The counter is", [["", "An ordinary unit"], ["ECM", "Covered by ECM"], ["AECM", "Covered by Angel ECM"], ["stealth", "Stealthy (STL, MAS)"]]),
    check("tro", "The pilot has Human TRO", (v) => v.by !== "sensor"),
    check("eagle", "The pilot has Eagle's Eyes", (v) => v.by === "unit" && v.probe !== ""),
  ],
  run: (v) => {
    const distance = num(v, "distance");
    if (v.by !== "sensor" && on(v, "tro") && distance <= 12) return ["Identified: a pilot with Human TRO knows any unit within 12\" that is not hidden (ASCE p. 97)."];
    const los = on(v, "los");
    const cover = (v.cover ?? "") as "" | "ECM";
    if (v.by === "sensor") return [distance <= 10 && cover === "" ? "Identified by the remote sensor: within 10\"." : distance <= 20 && los ? "Identified by the remote sensor: within 20\" and in its line of sight." : "Not identified: a remote sensor reaches 20\" with line of sight and 10\" without."];
    const sight = VISUAL_RANGES.find((r) => r.id === v.sight)?.inches ?? 120;
    const plain = v.by === "infantry" ? 0 : sensorRange((v.probe ?? "") as Probe, cover);
    // Eagle's Eyes lengthen a probe that works (ASCE p. 95).
    const sensors = plain > 10 && on(v, "eagle") ? plain + 2 : plain;
    if (los && distance <= sight) return [`Seen and identified: visual range is ${s(sight)}".`];
    if (distance <= sensors) return [`Identified by sensors, which reach ${s(sensors)}" and need no line of sight.`];
    return [`Still a counter. Visual range is ${s(sight)}" with line of sight; sensors reach ${s(sensors)}".`, "It may attack, but it cannot be chosen as a target until it is identified."];
  },
};

const ecm: Calculator = {
  id: "ecm",
  title: "ECM, ECCM and C3 networks",
  group: "operations",
  cite: asceCite("76-82, 161"),
  hint: "A suite changes between ECM and ECCM in the End Phase. An Angel suite counts as 2 and may split, but is then no more than ordinary ECM. MHQ7 or better may act as one suite in place of its other benefits. ECM reaches 12\", LECM 2\".",
  fields: [number("theirs", "Enemy ECM suites covering the spot (AECM: 2 each)", 1, 0, 20), number("ours", "Our ECCM suites covering it (AECM: 2 each)", 0, 0, 20), check("angel", "One of theirs is an Angel suite"), choice("net", "The unit relies on", [["c3", "C3 master, slave or improved C3"], ["boosted", "Boosted C3 (C3BSM, C3BSS)"], ["nova", "Nova CEWS"], ["narc", "Narc, probe or other electronics"]])],
  run: (v) => {
    const winner = ecmWinner(num(v, "ours"), num(v, "theirs"));
    if (num(v, "theirs") === 0) return ["No hostile ECM here: the network works."];
    if (winner === "ours") return ["Our ECCM has the upper hand: the hostile ECM does nothing here."];
    if (winner === "even") return ["The two sides are level and cancel out: no ECM effect here."];
    if (v.net === "nova") return ["Nova CEWS is stopped only by another Nova CEWS. It works as ECM, PRB and improved C3 for up to 3 units."];
    if (v.net === "boosted" && !on(v, "angel")) return ["Boosted C3 shrugs off ordinary ECM: it works. Only an Angel suite stops it."];
    return [v.net === "narc" ? "The hostile ECM stops it." : "The unit is cut off from its network while it is in the field, or while its line to the network passes through it."];
  },
};

const intelligence: Calculator = {
  id: "battlefield-intelligence",
  title: "Battlefield Intelligence",
  group: "operations",
  cite: asceCite("154-155"),
  hint: "Add up both forces before the game.",
  fields: [
    number("units", "Units in our force", 12, 1, 200),
    number("recon", "Ground units with RCN", 1, 0, 200),
    number("aero", "Aerospace units, without DropShips", 0, 0, 200),
    number("aeroRecon", "Of those, with RCN", 0, 0, 200),
    number("dropships", "DropShips", 0, 0, 50),
    number("mhq", "MHQ points in the force", 0, 0, 99),
    number("mhqUnits", "Units with MHQ", 0, 0, 200),
    number("best", "Highest MHQ on one unit", 0, 0, 20),
    number("artillery", "Artillery units", 0, 0, 99),
    number("theirs", "The enemy's score", 2, 0, 999),
  ],
  run: (v) => {
    const units = num(v, "units", 1);
    const score = intelligenceScore({ recon: num(v, "recon"), aero: num(v, "aero"), aeroRecon: num(v, "aeroRecon"), dropships: num(v, "dropships"), mhq: num(v, "mhq") });
    const ahead = score - num(v, "theirs");
    const recon = num(v, "recon") + num(v, "aeroRecon");
    const bonus = (num(v, "best") >= 4 ? 1 : 0) + (recon * 4 >= units ? 1 : 0) + (num(v, "mhqUnits") * 4 >= units ? 1 : 0);
    return [
      `Our score: ${s(score)}.`,
      ahead > 0
        ? `We know more: we may hide up to ${s(Math.min(recon, Math.floor(units / 2)))} units at the start and plot ${s(Math.min(ahead, num(v, "artillery")))} artillery points before the game.`
        : ahead === 0 ? "The scores are level: neither side gains hidden units or plotted points." : `The enemy knows more, by ${s(-ahead)}.`,
      `Initiative +${s(bonus)}: 1 for a unit with MHQ4 or better, 1 for a recon unit in every 4, 1 for a headquarters unit in every 4.`,
    ];
  },
};

const dropping: Calculator = {
  id: "dropping-troops",
  title: "Dropping troops",
  group: "operations",
  cite: asceCite(160),
  hint: "Units leave an airborne transport in the End Phase or by zipline. They do not move or attack in the turn they land, and attacks on them take +3 in place of their TMM.",
  fields: [choice("kind", "Drop", [["high", "From high altitude"], ["low", "From low altitude"], ["zip", "Infantry by zipline"]]), check("infantry", "The unit is infantry", (v) => v.kind !== "zip"), check("specialist", "The force has Combat Drop Specialists"), roll2("roll", "2D6"), roll1("direction", "Scatter die")],
  run: (v) => {
    const where = v.kind === "high" ? "within 12\" of the transport's path next turn" : v.kind === "low" ? "within 2\" of its path" : "under the transport";
    const lines = [`It lands ${where}.`];
    if (on(v, "specialist")) return [...lines, "Combat Drop Specialists: the roll succeeds."];
    const roll = rolled(v, "roll");
    const most = v.kind === "zip" ? 1 : on(v, "infantry") ? (v.kind === "high" ? 1 : 0) : Infinity;
    if (roll === undefined) return [...lines, `Target Number ${s(DROP_TARGET)}. A miss does 1 damage for each point it missed by${most === Infinity ? "" : ` (at most ${s(most)} here)`} and scatters the unit 2" for each.`];
    if (roll >= DROP_TARGET) return [...lines, `${s(roll)}: a clean landing.`];
    const missed = DROP_TARGET - roll;
    const die = rolled(v, "direction", 1);
    return [...lines, `${s(roll)}: ${s(Math.min(missed, most))} damage and it scatters ${s(2 * missed)}"${die === undefined ? "; roll 1D6 for the direction" : ` in direction ${s(die)}`}. Ground it may not enter destroys it.`];
  },
};

const cargo: Calculator = {
  id: "external-cargo",
  title: "Carrying external cargo",
  group: "operations",
  cite: asceCite("163-165"),
  hint: "The unit must be beside the load and stay out of combat; a 'Mech or ProtoMech has it in the End Phase, any other unit after one more full turn.",
  fields: [
    number("size", "Size of the carrier", 3, 1, 5),
    number("move", "Its Move in inches", 10, 0, 60),
    check("tsm", "It has triple-strength myomer of any kind"),
    check("lifter", "The pilot is a Heavy Lifter", (v) => v.carrier === "unit"),
    number("tons", "Weight of the load in tons", 20, 0, 999),
    choice("carrier", "The carrier is", [["unit", "A 'Mech, ProtoMech or combat vehicle"], ["sv", "A support vehicle"], ["hover", "A hover support vehicle"], ["vtol", "A VTOL support vehicle"]]),
    check("bigVehicle", "The load is a support vehicle of Size 3 or more"),
    number("damage", "Damage of a hit on the carrier", 0, 0, 40),
    roll1("die", "1D6 for the load's share", (v) => num(v, "damage") > 0),
  ],
  run: (v) => {
    const support = (v.carrier ?? "unit") !== "unit";
    const tons = num(v, "tons") * (v.carrier === "hover" ? 2 : v.carrier === "vtol" ? 4 : 1);
    const load = cargoSize(tons, support);
    if (on(v, "bigVehicle")) return ["A support vehicle of Size 3 or more cannot be carried outside another unit."];
    if (load === null) return ["No unit can carry that much."];
    const large = support ? tons >= 400 : tons > 100;
    // A Heavy Lifter lifts one Size more, and a load more than 3 Sizes smaller than its 'Mech costs 2" of Move (ASCE p. 97).
    const lifter = !support && on(v, "lifter");
    const size = num(v, "size", 1);
    const usual = liftCapacity(size, on(v, "tsm"));
    const most = Math.min(5, usual + (lifter ? 1 : 0));
    const lines = [`The load counts as Size ${s(load)}${large ? " and Large" : ""}; the carrier lifts up to Size ${s(most)}${lifter && usual === 5 ? ", Large ones included" : ""}.`];
    if (load > most) return [...lines, "It cannot lift it."];
    lines.push(`Move ${s(lifter && size - load > 3 ? Math.max(0, num(v, "move") - 2) : cargoMove(num(v, "move"), size, load, large))}" with no jumping and no attacks.`);
    lines.push("Letting go at once does 1D6 damage to the load; setting it down with care costs 4\" of Move.");
    const damage = num(v, "damage");
    const die = rolled(v, "die", 1);
    if (damage > 0) lines.push(die === undefined ? "When the carrier is hit, 1D6 of the damage (at most all of it) strikes the load instead." : `${s(Math.min(damage, die))} of the ${s(damage)} damage strikes the load, ${s(Math.max(0, damage - die))} the carrier.`);
    return lines;
  },
};

const throwing: Calculator = {
  id: "throwing",
  title: "Throwing, towing and dragging",
  group: "operations",
  cite: asceCite("164-165"),
  fields: [
    choice("what", "Action", [["throw", "Throw the load"], ["tow", "Tow with a hitch (HTC)"], ["drag", "Drag it"]]),
    number("size", "Size of the unit", 4, 1, 5),
    number("load", "Size of the load", 1, 1, 5),
    number("skill", "Skill", 4, 0, 8, (v) => v.what !== "tow"),
    number("distance", "Distance in inches", 2, 0, 12, (v) => v.what === "throw"),
    number("tmm", "Target movement modifier", 1, -4, 9, (v) => v.what === "throw"),
    check("active", "The load is a working unit that does not want to go", (v) => v.what === "throw"),
    number("move", "Move in inches", 10, 0, 60, (v) => v.what === "tow"),
    number("terrain", "Extra Move cost of the ground", 0, 0, 4, (v) => v.what === "drag"),
    roll2("roll", "2D6", (v) => v.what !== "tow"),
  ],
  run: (v) => {
    const size = num(v, "size", 1);
    const load = num(v, "load", 1);
    const roll = rolled(v, "roll");
    if (v.what === "tow") {
      if (load > size + 1) return [`It cannot tow more than Size ${s(size + 1)}. Both units need HTC.`];
      const move = num(v, "move");
      return [`Both units need HTC. Move ${s(load < size ? Math.max(0, move - 2) : load === size ? Math.floor(move / 2) : Math.floor(move / 4))}" while towing.`, "Cutting loose at once does 1 damage to the load unless it is wheeled or tracked; unhitching with care costs 2\"."];
    }
    if (v.what === "drag") {
      const tn = num(v, "skill") + num(v, "terrain");
      return [`Roll 2D6 for every 2" dragged: Target Number ${s(tn)}.`, roll === undefined ? "Each miss does 1 damage to the load." : roll >= tn ? `${s(roll)}: no harm done.` : `${s(roll)}: 1 damage to the load.`];
    }
    const gap = size - load;
    if (gap < 2) return ["Only a 'Mech can throw, and only a load at least 2 Sizes smaller. A superheavy 'Mech counts as Size 5."];
    const range = 2 * gap;
    if (num(v, "distance") > range) return [`Out of reach: it throws a load that heavy ${s(range)}".`];
    const terms: [string, number][] = [["Skill", num(v, "skill")], ["1 for each 2\"", Math.floor(num(v, "distance") / 2)], ["size of the load", load], ["target movement", num(v, "tmm")], ["struggling load", on(v, "active") ? 2 : 0]];
    const tn = terms.reduce((a, [, n]) => a + n, 0);
    return [targetLine(terms), `A hit does ${s(load)} damage to the target. The load itself takes ${s(2 * load)}, hit or miss.`, ...(roll === undefined ? [] : [roll >= tn ? `${s(roll)}: it hits.` : `${s(roll)}: it lands 1" away in a random direction.`])];
  },
};

const infantry: Calculator = {
  id: "infantry-options",
  title: "Infantry in cover",
  group: "operations",
  cite: asceCite("139-140"),
  hint: "Digging in takes conventional infantry (foot, motorized or jump) a full turn and does not work on roads, pavement, in buildings or in water.",
  fields: [choice("what", "The infantry", [["down", "Hit the deck"], ["dug", "Dug in"], ["behind", "Shelter behind a friendly unit"]]), number("skill", "Skill of the attacker", 4, 0, 8), number("range", "Range modifier", 0, -1, 8), number("type", "Target type and other modifiers", 0, -9, 20), number("tmm", "The infantry's TMM", 1, 0, 9)],
  run: (v) => {
    const still = v.what !== "behind";
    const value = v.what === "dug" ? 2 : v.what === "down" ? 1 : 3;
    return [
      targetLine([["Skill", num(v, "skill")], ["range", num(v, "range")], ["target movement", still ? 0 : num(v, "tmm")], [v.what === "dug" ? "dug in" : v.what === "down" ? "hit the deck" : "behind a friendly unit", value], ["other", num(v, "type")]]),
      v.what === "dug" ? "Its TMM is 0 while it stays; the position is still there after it leaves, for other infantry." : v.what === "down" ? "It takes the whole move and its TMM is 0. Its own Anti-'Mech attacks are at +1 this turn." : "The other unit must not be infantry and must touch it. The infantry's own attacks past that unit are at +1.",
    ];
  },
};

const boarding: Calculator = {
  id: "boarding",
  title: "Boarding actions",
  group: "operations",
  cite: asceCite("66-68"),
  hint: "Infantry in contact with the target (with UMU for a ship), or aboard a transport in contact with it, try to grapple in place of an attack.",
  fields: [choice("what", "Step", [["grapple", "Getting aboard"], ["crew", "The defending crew"], ["end", "Who holds it"]]), check("under", "The target is completely submerged", (v) => v.what === "grapple"), roll2("roll", "2D6", (v) => v.what === "grapple"), number("crw", "The target's CRW value", 1, 0, 60, (v) => v.what === "crew"), number("cf", "Or a building's CF", 0, 0, 250, (v) => v.what === "crew"), number("skill", "Skill of the best boarder", 4, 0, 8, (v) => v.what === "end")],
  run: (v) => {
    if (v.what === "crew") {
      const crew = num(v, "cf") > 0 ? Math.ceil(num(v, "cf") / 5) : num(v, "crw");
      return [`It can field ${s(crew)} foot infantry unit${crew === 1 ? "" : "s"}: Move 2"f, armor 2, structure 1, damage 1/1. Doing so counts as a Crew Stunned or Crew Hit critical hit on itself.`, "Everyone aboard fights at Short range. A boarder may instead attack the craft around it: it hits without a roll for its Short damage."];
    }
    if (v.what === "end") return [`When every defender is gone the craft is captured. It acts for the boarders from the next turn, at Skill ${s(num(v, "skill") + 2)}.`, "If the craft is destroyed, everyone aboard is lost. Two units may pass each door in a turn."];
    const tn = on(v, "under") ? 8 : 6;
    const roll = rolled(v, "roll");
    return [roll === undefined ? `Target Number ${s(tn)}, with no modifiers.` : roll >= tn ? `${s(roll)} against ${s(tn)}: the boarders are aboard.` : `${s(roll)} against ${s(tn)}: they do not get hold.`, "A transport rolls again each turn to stay alongside unless the target is immobile. While the craft lifts off or crashes, attacks aboard are at +2."];
  },
};

const drones: Calculator = {
  id: "drones",
  title: "Drones and robots",
  group: "operations",
  cite: asceCite("82, 175-176"),
  hint: "Remote drones use their controller's orders within 900\" and shut down inside hostile ECM or when the controller is in it. Robots think for themselves: no pilot or command abilities, no morale checks, no headquarters bonus.",
  fields: [number("skill", "Rated Skill", 4, 0, 8), check("sdcs", "It has a Space Defense control system (SDCS)"), choice("mode", "Orders", [["attack", "Aggressive"], ["guard", "Defensive"], ["passive", "Passive"], ["suicide", "Suicidal"]]), check("jammed", "It starts the Movement Phase in hostile ECM"), roll1("die", "1D6 for the jamming", (v) => on(v, "jammed"))],
  run: (v) => {
    const orders = { attack: "it heads for the nearest enemy and attacks it", guard: "it stays within 24\" of what it guards and attacks what comes there", passive: "it stays within 6\" of its post and fires only at Short range", suicide: "it rams or charges the chosen target" }[v.mode ?? "attack"] ?? "";
    const lines = [`Robot: Skill ${s(robotSkill(num(v, "skill"), on(v, "sdcs")))}, and its side rolls Initiative for the robots apart at ${on(v, "sdcs") ? "-1" : "-2"}.`, `Orders: ${orders}.`];
    if (on(v, "jammed")) {
      const die = rolled(v, "die", 1);
      const text: Record<Jam, string> = { blinded: "blinded: it withdraws", dazed: "dazed: it moves in a random direction and does not attack", berserk: "berserk: it attacks the nearest unit of either side" };
      lines.push(die === undefined ? "Jammed, on 1D6: 1 to 4 it is blinded and withdraws, 5 it wanders without attacking, 6 it attacks the nearest unit of either side." : `${s(die)}: ${text[robotJam(die)]}.`);
    }
    return lines;
  },
};

const transform: Calculator = {
  id: "transforming",
  title: "LAMs, QuadVees and Glider ProtoMechs",
  group: "operations",
  cite: asceCite("177-178"),
  fields: [choice("what", "Unit", [["lam", "Land-Air BattleMech"], ["quadvee", "QuadVee"], ["glider", "Glider ProtoMech"]]), number("move", "Move in inches in this mode", 12, 0, 60), number("tmm", "TMM in this mode", 2, 0, 9, (v) => v.what === "lam"), roll1("die", "1D6 after a miss by 1", (v) => v.what === "glider")],
  run: (v) => {
    if (v.what === "quadvee") return [`It changes mode at the start of its move. In vehicle mode it moves as a tracked or wheeled vehicle; on wheels its Move is ${s(num(v, "move") + 2)}" (+2").`];
    if (v.what === "glider") {
      const die = rolled(v, "die", 1);
      return ["It flies as a WiGE and attacks with the modifier of a jumping unit.", die === undefined ? "An attack that misses it by exactly 1 may clip its wings: on 5 or 6 on 1D6 it loses 1\" of Move." : die >= 5 ? `${s(die)}: it loses 1" of Move.` : `${s(die)}: no harm.`];
    }
    return ["It changes mode at the start of its move. Going straight from Fighter to 'Mech mode in the air is a crash.", `In AirMech mode its TMM is ${s(num(v, "tmm") + 1)} (+1) and all its attacks are at +2.`];
  },
};

const sight: Calculator = {
  id: "practical-los",
  title: "Practical line of sight",
  group: "operations",
  cite: asceCite("170-171"),
  hint: "For games on a modelled table: look from the attacker and judge how much of the target you can see. Agree before the game to use it.",
  fields: [choice("seen", "You can see", [["1", "More than two thirds of it"], ["0.5", "One third to two thirds"], ["0.2", "Less than a third"]]), check("base", "Neither unit is infantry and their bases touch")],
  run: (v) => {
    const cover = practicalCover(num(v, "seen", 1));
    return [on(v, "base") ? "In base contact a unit that is not infantry makes no weapon attack; use a physical attack." : cover === "full" ? "Too little to aim at: no line of sight." : cover === "partial" ? "Partial cover: +1 to hit." : "A clear shot."];
  },
};

const initiative: Calculator = {
  id: "command-abilities",
  title: "Initiative from command abilities and headquarters",
  group: "operations",
  cite: asceCite("102-109, 140, 154-155"),
  hint: "Tick what applies this turn; the summaries of every command ability are further down.",
  fields: [
    check("counterparts", "Counterparts, paired"),
    check("enemy", "Enemy Specialization against that enemy"),
    check("wrongEnemy", "Enemy Specialization against another enemy"),
    check("home", "Regional Specialization, in the home region"),
    check("planning", "Strategic Planning"),
    check("dropped", "Combat Drop Specialists, the turn after dropping half the force"),
    check("arms", "Combined Arms with a 'Mech, a vehicle and infantry"),
    choice("small", "Small Unit Actions", [["0", "Not taken"], ["2", "Fewer than 12 units"], ["1", "12 to 23 units"], ["-1", "24 units or more"]]),
    number("kills", "Forcing the Initiative: enemies destroyed last turn", 0, 0, 50),
    number("losses", "Forcing the Initiative: own losses last turn", 0, 0, 50),
    check("tcp", "The commander has a triple-core processor"),
    check("commander", "The commander is lost"),
    number("intelligence", "Headquarters and recon bonus", 0, 0, 3),
    number("headhunter", "Headhunter: enemy command units killed or disabled", 0, 0, 3),
    choice("quirk", "The commander's unit leads four or more and has", [["0", "Neither quirk"], ["2", "Battle Computer (quirk)"], ["1", "Command BattleMech (quirk)"]]),
  ],
  run: (v) => [
    targetLine([
      ["Counterparts", on(v, "counterparts") ? 1 : 0],
      ["Enemy Specialization", (on(v, "enemy") ? 1 : 0) - (on(v, "wrongEnemy") ? 1 : 0)],
      ["Regional Specialization", on(v, "home") ? 1 : 0],
      ["Strategic Planning", on(v, "planning") ? 2 : 0],
      ["Combat Drop Specialists", on(v, "dropped") ? 2 : 0],
      ["Combined Arms", on(v, "arms") ? 1 : 0],
      ["Small Unit Actions", num(v, "small")],
      ["Forcing the Initiative", num(v, "kills") - num(v, "losses")],
      ["triple-core processor", on(v, "tcp") ? 2 : 0],
      ["commander lost", on(v, "commander") ? -2 : 0],
      ["intelligence", num(v, "intelligence")],
      ["Headhunter", num(v, "headhunter")],
      [v.quirk === "2" ? "Battle Computer" : "Command BattleMech", num(v, "quirk")],
    ], "Initiative modifier").replace(" ().", "."),
  ],
};

export const OPS_CALCULATORS: readonly Calculator[] = [spotting, ecm, intelligence, dropping, cargo, throwing, infantry, boarding, drones, transform, sight, initiative];
