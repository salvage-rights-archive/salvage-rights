// Abstract space combat for Alpha Strike (Alpha Strike Companion pp. 68-89, errata v1.6): the Capital Radar Map, engagements at capital
// scale, long-range missiles, fire from orbit, docking and hyperspace jumps. Fights in the air over the table are in rules/as-aero.ts.
// Pure functions: every roll is passed in.
import { companionCite } from "../data/as-companion";
import { BAND_MODIFIER, BAND_NAME, BANDS, shiftBand } from "./as-aero";
import type { Band } from "./as-aero";
import { check, choice, num, number, on, roll1, roll2, rolled, sum, targetLine } from "./as-calc";
import type { Calculator, CalcValues } from "./as-calc";

const s = String;
const plural = (n: number, word: string): string => `${s(n)} ${word}${n === 1 ? "" : "s"}`;

// ---- Movement, fuel and gravity (pp. 72-76) ----------------------------------------------------------------------------------------------------

export type SpaceZone = "central" | "inner" | "middle" | "outer" | "peripheral";
/** Thrust is divided by this in each zone (p. 73), and a fighter that ends its move there burns this much fuel (p. 75). */
export const SPACE_ZONES: readonly { id: SpaceZone; name: string; divide: number; fuel: number; hog: number }[] = [
  { id: "central", name: "Central Zone", divide: 1, fuel: 0, hog: 0 },
  { id: "inner", name: "Inner Zone", divide: 1, fuel: 0, hog: 1 },
  { id: "middle", name: "Middle Zone", divide: 2, fuel: 1, hog: 1 },
  { id: "outer", name: "Outer Zone", divide: 4, fuel: 3, hog: 2 },
  { id: "peripheral", name: "Peripheral Zone", divide: 10, fuel: 5, hog: 2 },
];
const ZONE_CHOICES = SPACE_ZONES.map((z) => [z.id, z.name] as const);
const zoneOf = (id: string | undefined) => SPACE_ZONES.find((z) => z.id === id) ?? SPACE_ZONES[0]!;

/** Sectors a unit may move in a capital turn: none without Thrust, 2 at a modified Thrust of 10 or more, else 1. */
export function sectorsPerTurn(thrust: number, bombs: number, zone: SpaceZone): number {
  const actual = thrust - bombs;
  if (actual <= 0) return 0;
  return Math.max(1, Math.floor(actual / zoneOf(zone).divide)) >= 10 ? 2 : 1;
}

const movement: Calculator = {
  id: "space-movement",
  title: "Capital Radar Map: movement, fuel and gravity",
  group: "space",
  cite: companionCite("72-76"),
  hint: "One capital turn is six turns of a ground battle, and it comes first in every sixth turn with an Initiative roll of its own. Nobody has to move. A unit that leaves outward from the Peripheral Zone is out of the game.",
  fields: [
    choice("from", "The unit starts its move in", ZONE_CHOICES),
    choice("to", "It ends its move in", ZONE_CHOICES),
    choice("type", "Unit", [["fighter", "Aerospace fighter"], ["small", "Small Craft or DropShip"], ["warship", "WarShip"], ["station", "Station-keeping (k): JumpShip, station, satellite"]]),
    number("thrust", "Thrust now", 6, 0, 30, (v) => v.type !== "station"),
    number("bombs", "Bombs carried outside", 0, 0, 30, (v) => v.type !== "station"),
    number("fuel", "Fuel left (4 without FUEL#)", 4, 0, 99, (v) => v.type === "fighter"),
    check("hog", "It has the Gas Hog quirk", (v) => v.type === "fighter"),
    check("ground", "The map is centered on a ground battle"),
  ],
  run: (v) => {
    const to = zoneOf(v.to);
    const still = v.type === "station";
    const sectors = still ? 0 : sectorsPerTurn(num(v, "thrust"), num(v, "bombs"), zoneOf(v.from).id);
    const lines = [still ? "It keeps its station and does not move." : sectors === 0 ? "It has no Thrust: it drifts, counts as crippled, and attacks on it are at -2." : `It may move up to ${plural(sectors, "sector")}.`];
    if (v.type === "fighter") {
      const burned = to.fuel + (on(v, "hog") ? to.hog : 0);
      const left = Math.max(0, num(v, "fuel") - burned);
      lines.push(left === 0 && burned > 0 ? `It burns ${s(burned)} fuel and runs dry: it drifts, counts as crippled, and attacks on it are at -2.` : `It burns ${s(burned)} fuel at the end of the turn, moved or not: ${s(left)} left.`);
    }
    if (on(v, "ground") && to.id === "central" && (still || num(v, "thrust") < 2)) {
      lines.push(still ? "Gravity pulls it in: it goes to the Outer Ring of the atmospheric Radar Map, and breaks up if it falls farther." : "With less than 2 Thrust it falls: put it in any zone of the Outer Ring of the atmospheric Radar Map.");
      if (v.type === "warship") lines.push("A WarShip that falls farther makes a Control Roll at +10, and needs 4 Thrust to climb back. Otherwise it crashes: ultra rubble 6\" across for each point of Size, on fire on 6 or more on 2D6. A second roll at +10 puts the crash on the chosen point; a miss scatters it 6\" for each point it missed by.");
    }
    return lines;
  },
};

// ---- Engagements (pp. 77-83) ---------------------------------------------------------------------------------------------------------------

export interface Side {
  skill: number;
  thrust: number;
  roll: number;
  /** Added to its Control Roll's Target Number. */
  modifier: number;
}
export interface Control {
  won: [boolean, boolean];
  /** The Control Rolls with Thrust added. */
  totals: [number, number];
  /** Who picks the range; null when both fail (Long range) or nothing parts them (Medium range). */
  picks: 0 | 1 | null;
  fixed?: "L" | "M";
}
/** Both Control Rolls of an engagement (p. 79): success adds half its Thrust, failure beside a success a quarter, and the higher total picks the range. */
export function engagementControl(a: Side, b: Side): Control {
  const margin = (x: Side) => x.roll - x.skill - x.modifier;
  const won: [boolean, boolean] = [margin(a) >= 0, margin(b) >= 0];
  if (!won[0] && !won[1]) return { won, totals: [a.roll, b.roll], picks: null, fixed: "L" };
  const total = (x: Side, ok: boolean) => x.roll + Math.floor(x.thrust / (ok ? 2 : 4));
  const totals: [number, number] = [total(a, won[0]), total(b, won[1])];
  const lead = totals[0] - totals[1] || margin(a) - margin(b);
  return lead === 0 ? { won, totals, picks: null, fixed: "M" } : { won, totals, picks: lead > 0 ? 0 : 1 };
}

const CRAFT = [["fighter", "Fighter or Small Craft"], ["ship", "DropShip or WarShip"], ["station", "Station-keeping (k)"]] as const;

const engagement: Calculator = {
  id: "space-engagement",
  title: "Engagements: position and range",
  group: "space",
  cite: companionCite("77-79, 83, 86"),
  hint: "Units fight only in the same zone of an Engagement Map. A fighter attacks once a turn; a DropShip, JumpShip or satellite up to 4 times, a station 6, a WarShip 8, each weapon class in each arc once. A grapple takes the place of firing at that target.",
  fields: [
    choice("typeA", "Attacker", CRAFT),
    number("skillA", "Attacker's Skill", 4, 0, 8),
    number("thrustA", "Attacker's Thrust", 6, 0, 30),
    number("modA", "Attacker's other modifiers", 0, -9, 20),
    choice("typeB", "Defender", CRAFT),
    number("skillB", "Defender's Skill", 4, 0, 8),
    number("thrustB", "Defender's Thrust", 6, 0, 30),
    number("modB", "Defender's other modifiers", 0, -9, 20),
    choice("grapple", "Boarding", [["", "No grapple"], ["start", "The attacker tries to grapple (+4)"], ["hold", "The attacker holds a grapple (+2)"]]),
    check("air", "In an atmosphere, below the Outer Ring"),
    roll2("rollA", "Attacker's 2D6"),
    roll2("rollB", "Defender's 2D6"),
  ],
  run: (v) => {
    const air = on(v, "air") ? 2 : 0;
    const grapple = v.grapple === "start" ? 4 : v.grapple === "hold" ? 2 : 0;
    const modA = num(v, "modA") + air + grapple;
    const modB = num(v, "modB") + air;
    const lines = [`Control Rolls: attacker ${s(num(v, "skillA") + modA)}, defender ${s(num(v, "skillB") + modB)}.`];
    const a = rolled(v, "rollA");
    const b = rolled(v, "rollB");
    if (a === undefined || b === undefined) return [...lines, "One side makes it and the other does not: the winner picks the position. The higher roll with Thrust added picks the range.", "At the end of the turn both may agree to part. If only one wants to stay, both roll again; a side that stays commits its front arc to this fight."];
    const c = engagementControl({ skill: num(v, "skillA"), thrust: num(v, "thrustA"), roll: a, modifier: modA }, { skill: num(v, "skillB"), thrust: num(v, "thrustB"), roll: b, modifier: modB });
    // A station-keeping unit always loses the position, but not the range.
    const held: [boolean, boolean] = [c.won[0] && v.typeA !== "station", c.won[1] && v.typeB !== "station"];
    if (grapple > 0) lines.push(c.won[0] && !c.won[1] ? "The grapple holds: boarders may cross. The target's attacks on this craft are at -4." : "The grapple fails.");
    if (held[0] === held[1]) lines.push("Neither side has the edge: each turns the arc it likes to the other.");
    else {
      const [winner, loser] = held[0] ? ["attacker", "defender"] : ["defender", "attacker"];
      const fighters = held[0] ? v.typeA === "fighter" && v.typeB === "fighter" : v.typeB === "fighter" && v.typeA === "fighter";
      lines.push(fighters ? `The ${winner} tails the ${loser}: -2 to hit, hits count as from the rear (1 more damage), and the ${loser} cannot fire back.` : `The ${winner} chooses its own arc and the one the ${loser} faces it with. No tailing modifier.`);
    }
    lines.push(c.fixed === "L" ? "Both failed: the fight is at Long range." : c.fixed === "M" ? `${s(c.totals[0])} each and nothing to part them: Medium range.` : `${s(c.totals[0])} against ${s(c.totals[1])} with Thrust added: the ${c.picks === 0 ? "attacker" : "defender"} picks the range.`);
    return lines;
  },
};

const CLASSES = [["standard", "Standard weapons"], ["cap", "Capital (CAP, SDS-C)"], ["scap", "Sub-capital (SCAP, SDS-SC)"], ["msl", "Capital missiles (MSL, SDS-CM)"]] as const;
const bandFrom = (v: CalcValues): Band => BANDS.find((b) => b === v.band) ?? "S";
/** The terms that stay the same whatever the attack: fire control, Naval C3, remote-controlled missiles, screens. */
const shipTerms = (v: CalcValues): [string, number][] => [
  ["fire control and crew hits", 2 * num(v, "hits")],
  ["Naval C3", on(v, "nc3") ? -1 : 0],
  ["teleoperated missiles", on(v, "tele") ? -1 : 0],
  ["screens", Math.min(4, num(v, "screens"))],
];

const attack: Calculator = {
  id: "space-attack",
  title: "Attacks in space",
  group: "space",
  cite: companionCite("79-81, 89"),
  hint: "Target movement does not count in space. Heat specials and other damage specials are not used. Damage above the target's threshold, or any to its structure, calls for a critical hit roll.",
  fields: [
    choice("weapon", "Weapons", CLASSES),
    number("skill", "Skill", 4, 0, 8),
    choice("band", "Range of the fight", BANDS.map((b) => [b, BAND_NAME[b]] as const)),
    number("damage", "Damage at the range it counts as", 4, 0, 200),
    check("small", "The target is a fighter or Small Craft", (v) => v.weapon === "cap" || v.weapon === "scap"),
    number("pnt", "The target's point defense (PNT#)", 0, 0, 9, (v) => v.weapon === "msl"),
    check("tail", "The attacker tails the target"),
    check("rear", "It strikes the rear of a target that is not station-keeping"),
    check("drift", "The target is crippled or drifting"),
    check("second", "Second target"),
    check("grappled", "The target has grappled the attacker"),
    check("drone", "The attacker is a drone"),
    check("nc3", "Naval C3 with another ship in the sector"),
    check("tele", "Teleoperated missiles (TELE)", (v) => v.weapon === "msl"),
    number("heat", "Heat level", 0, 0, 3),
    number("hits", "Fire control and crew hits", 0, 0, 9),
    number("screens", "Screen launchers used by either side (SCR#)", 0, 0, 9),
    number("other", "Other modifiers", 0, -9, 20),
    roll2("roll", "2D6"),
  ],
  run: (v) => {
    const capital = v.weapon === "cap" || v.weapon === "scap" || v.weapon === "msl";
    const missile = v.weapon === "msl";
    if (missile && num(v, "pnt") >= 2) return ["The target's point defense stops the missiles."];
    const band = capital ? (shiftBand(bandFrom(v), -1) ?? "S") : bandFrom(v);
    const small = on(v, "small") ? (v.weapon === "cap" ? 5 : v.weapon === "scap" ? 3 : 0) : 0;
    const terms: [string, number][] = [
      ["Skill", num(v, "skill")],
      [`${BAND_NAME[band]} range`, BAND_MODIFIER[band]],
      ["small target", small],
      ["point defense", missile && num(v, "pnt") === 1 ? 1 : 0],
      ["tailing", on(v, "tail") ? -2 : 0],
      ["drifting target", on(v, "drift") ? -2 : 0],
      ["second target", on(v, "second") ? 1 : 0],
      ["grappled", on(v, "grappled") ? -4 : 0],
      ["drone", on(v, "drone") ? 1 : 0],
      ["heat", num(v, "heat")],
      ...shipTerms(missile ? v : { ...v, tele: "" }),
      ["other", num(v, "other")],
    ];
    const tn = sum(terms).total;
    const damage = num(v, "damage") + (on(v, "rear") || on(v, "tail") ? 1 : 0);
    const roll = rolled(v, "roll");
    return [
      ...(capital ? [`Capital weapons count as one range closer: ${BAND_NAME[band]}.`] : []),
      targetLine(terms),
      roll === undefined ? `A hit does ${s(damage)} damage in the End Phase.` : roll >= tn ? `${s(roll)}: ${s(damage)} damage in the End Phase.` : `${s(roll)}: it misses.`,
      ...(num(v, "screens") > 0 ? ["The ship that uses its screens has one attack less this turn, and the screens count against its own fire too."] : []),
    ];
  },
};

/** Extra damage of a high-speed attack (p. 87): 1 for each point of Thrust over the target's, 2 less for each point under; least 1. */
export const highSpeedDamage = (damage: number, thrust: number, target: number): number => Math.max(1, damage + (thrust >= target ? thrust - target : 2 * (thrust - target)));

const FACING = ["front", "right front", "right rear", "rear", "left rear", "left front"];

const longShots: Calculator = {
  id: "space-long-shots",
  title: "Long-range missiles and high-speed attacks",
  group: "space",
  cite: companionCite("83-84, 86-87"),
  hint: "Only DropShips and larger ships attack this way, and only targets of that size. There is no Control Roll. The attacker may not be in an engagement when it declares, fires one arc, and outside a planet's atmosphere.",
  fields: [
    choice("how", "Attack", [["missile", "Long-range capital missiles"], ["speed", "High-speed attack (Peripheral Zone)"]]),
    number("skill", "Skill", 4, 0, 8),
    number("damage", "Extreme range damage", 4, 0, 200),
    check("next", "The target is in the next sector", (v) => v.how === "missile"),
    number("pnt", "The target's point defense (PNT#)", 0, 0, 9, (v) => v.how === "missile"),
    check("nc3", "Naval C3 with another ship in the sector", (v) => v.how === "missile"),
    check("tele", "Teleoperated missiles (TELE)", (v) => v.how === "missile"),
    number("screens", "Screen launchers used (SCR#)", 0, 0, 9, (v) => v.how === "missile"),
    number("thrust", "Attacker's Thrust", 4, 0, 30, (v) => v.how === "speed"),
    number("thrustB", "Target's Thrust", 4, 0, 30, (v) => v.how === "speed"),
    check("far", "The target is at Extreme range (rare: it is normally in the attacker's own Peripheral Zone)", (v) => v.how === "speed"),
    check("drift", "The target is crippled or drifting"),
    number("hits", "Fire control and crew hits", 0, 0, 9),
    roll2("roll", "2D6"),
    roll1("facing", "1D6 for the side it strikes"),
  ],
  run: (v) => {
    const speed = v.how === "speed";
    if (speed && num(v, "thrust") === 0) return ["A ship with no Thrust, or a station-keeping one, cannot make a high-speed attack."];
    if (!speed && num(v, "pnt") >= 2) return ["The target's point defense stops the missiles."];
    const terms: [string, number][] = [
      ["Skill", num(v, "skill")],
      ...(speed
        ? ([["high-speed attack", 8], ["Extreme range", on(v, "far") ? BAND_MODIFIER.E : 0], ["fire control and crew hits", 2 * num(v, "hits")]] as [string, number][])
        : ([["Extreme range", BAND_MODIFIER.E], ["next sector", on(v, "next") ? 2 : 0], ["point defense", num(v, "pnt") === 1 ? 1 : 0], ...shipTerms(v)] as [string, number][])),
      ["drifting target", on(v, "drift") ? -2 : 0],
    ];
    const tn = sum(terms).total;
    const damage = speed ? highSpeedDamage(num(v, "damage"), num(v, "thrust"), num(v, "thrustB")) : num(v, "damage");
    const roll = rolled(v, "roll");
    const die = rolled(v, "facing", 1);
    const side = die === undefined ? "Roll 1D6 for the side, as artillery scatters: 1 is the front and 4 the rear." : `It strikes the ${FACING[die - 1] ?? "front"}.`;
    return [
      targetLine(terms),
      ...(speed ? ["The +8 stands alone, without a range modifier, unless the target really is at Extreme range. Point defense and screens do nothing here."] : []),
      ...(roll !== undefined && roll < tn ? [`${s(roll)}: it misses.`] : [`${roll === undefined ? "A hit does" : `${s(roll)}:`} ${s(damage)} damage in the End Phase.`, side]),
      ...(speed ? [] : ["If the ship is drawn into a fight later this turn, this counts as one of its attacks, and that arc's missiles are spent."]),
    ];
  },
};

// ---- Fire from orbit and space bombs (pp. 84-85) --------------------------------------------------------------------------------------------

/** Points of impact one attack from orbit may be shared out over: one for every 50 damage, at least one (p. 85). */
export const orbitPoints = (damage: number): number => Math.max(1, Math.floor(damage / 50));

const orbit: Calculator = {
  id: "space-orbit",
  title: "Fire from orbit",
  group: "space",
  cite: companionCite("84-85"),
  hint: "A DropShip or WarShip in the Outer Ring of the atmospheric Radar Map fires in a capital turn's Combat Phase, with every capital weapon or every capital missile of one arc as one attack. It may not be in an engagement. It aims at a point, not a unit.",
  fields: [
    choice("weapon", "Weapons", [["cap", "Capital or sub-capital weapons"], ["msl", "Capital missiles"]]),
    number("skill", "Skill", 4, 0, 8),
    number("damage", "Damage of the arc", 20, 0, 500),
    check("tag", "A friendly TAG marks the point"),
    number("hits", "Fire control and crew hits", 0, 0, 9),
    roll1("delay", "1D6 for the flight time, in secret", (v) => v.weapon === "msl"),
  ],
  run: (v) => {
    const points = orbitPoints(num(v, "damage"));
    const each = Math.floor(num(v, "damage") / points);
    const die = rolled(v, "delay", 1);
    return [
      targetLine([["Skill", num(v, "skill")], ["area effect", 1], ["from orbit", 3], ["TAG", on(v, "tag") ? -2 : 0], ["fire control and crew hits", 2 * num(v, "hits")]]),
      points === 1 ? `${s(each)} damage to everything within 4" of the point, ${s(Math.floor(each / 2))} from there to 6".` : `All on one point, or shared over up to ${s(points)} points no more than 6" apart. Shared evenly each does ${s(each)} damage within 4" and ${s(Math.floor(each / 2))} from there to 6".`,
      v.weapon !== "msl" ? "It lands in this turn's ground Combat Phase." : die === undefined ? "Missiles land 1D6 - 1 ground turns later." : die === 1 ? "The missiles land in this turn's ground Combat Phase." : `The missiles land ${plural(die - 1, "ground turn")} later.`,
      "Guns on the ground may fire back with the ground-to-air rule for capital weapons.",
    ];
  },
};

const SPACE_BOMBS = [["aaa", "Air-to-air Arrow"], ["as", "Anti-ship missile"], ["asew", "Anti-ship electronic warfare missile"]] as const;

const spaceBombs: Calculator = {
  id: "space-bombs",
  title: "Space bombers",
  group: "space",
  cite: companionCite(85),
  hint: "These bombs fly as capital missiles, with the range counted one closer. Each is used once. They cannot be fired as long-range missiles except from a DropShip or larger.",
  fields: [
    choice("bomb", "Bomb", SPACE_BOMBS),
    number("skill", "Skill", 4, 0, 8),
    choice("band", "Range of the fight", BANDS.map((b) => [b, BAND_NAME[b]] as const)),
    check("low", "Fired from the Inner Ring or Central Zone of the atmospheric Radar Map"),
    check("small", "The target is smaller than a DropShip"),
    number("pnt", "The target's point defense (PNT#)", 0, 0, 9),
    number("other", "Other modifiers", 0, -9, 20),
  ],
  run: (v) => {
    const arrow = v.bomb !== "as" && v.bomb !== "asew";
    if (!arrow && on(v, "low")) return ["This missile cannot be fired from there: it needs the Middle or Outer Ring, or space."];
    if (num(v, "pnt") >= 2) return ["The target's point defense stops the missile."];
    const band = shiftBand(bandFrom(v), -1) ?? "S";
    return [
      targetLine([["Skill", num(v, "skill")], [`${BAND_NAME[band]} range`, BAND_MODIFIER[band]], ["fired low", arrow && on(v, "low") ? 3 : 0], ["small target", v.bomb === "asew" && on(v, "small") ? 4 : 0], ["point defense", num(v, "pnt") === 1 ? 1 : 0], ["other", num(v, "other")]]),
      v.bomb === "asew" ? "A hit does no damage: the target's attacks are at +4 and its Naval C3 is off until the End Phase of the next capital turn." : `A hit does ${arrow ? "2" : "3"} damage.`,
    ];
  },
};

// ---- Docking and hyperspace jumps (pp. 87-89) -------------------------------------------------------------------------------------------------

export const dockingTerms = (v: { skill: number; size: number; adrift: boolean; engaged: boolean; extra: number; thruster: boolean; parentAdrift: boolean; parentEngaged: boolean; arms: boolean }): [string, number][] => [
  ["Skill", v.skill],
  ["Size", v.size === 1 ? -1 : v.size === 3 ? 2 : 0],
  ["DropShip adrift", v.adrift ? 4 : 0],
  ["DropShip engaged", v.engaged ? 2 : 0],
  ["extra time", -v.extra],
  ["thruster hit", v.thruster ? 1 : 0],
  ["parent adrift", v.parentAdrift ? 4 : 0],
  ["parent engaged", v.parentEngaged ? 2 : 0],
  ["Docking Arms", v.arms ? -1 : 0],
];

const docking: Calculator = {
  id: "space-docking",
  title: "Docking and undocking",
  group: "space",
  cite: companionCite("62, 87-88"),
  hint: "The two ships share a sector for three capital turns, without leaving it or starting a fight. Then the DropShip rolls. It needs a free port (DT#) and an unhurt docking collar.",
  fields: [
    choice("what", "Step", [["dock", "Docking"], ["undock", "Undocking"], ["move", "The parent ship moves with DropShips docked"], ["hit", "A hit on the parent ship"]]),
    number("skill", "The DropShip's Skill", 4, 0, 8, (v) => v.what === "dock"),
    number("parent", "The parent ship's Skill", 4, 0, 8, (v) => v.what === "undock" || v.what === "move"),
    number("thrust", "The parent ship's Thrust", 2, 0, 30, (v) => v.what === "move"),
    number("size", "The DropShip's Size", 2, 1, 3, (v) => v.what === "dock"),
    number("extra", "Extra capital turns taken", 0, 0, 12, (v) => v.what === "dock"),
    check("adrift", "The DropShip has no Thrust, or is adrift or crippled", (v) => v.what === "dock" || v.what === "undock"),
    check("engaged", "The DropShip is in an engagement", (v) => v.what === "dock"),
    check("thruster", "The DropShip has a thruster hit", (v) => v.what === "dock"),
    check("parentAdrift", "The parent is adrift or crippled", (v) => v.what === "dock"),
    check("parentEngaged", "The parent is in an engagement", (v) => v.what === "dock"),
    check("arms", "The parent has the Docking Arms quirk", (v) => v.what === "dock"),
    roll2("roll", "2D6", (v) => v.what !== "hit" && (v.what !== "undock" || on(v, "adrift"))),
    roll1("die", "1D6 for each hit", (v) => v.what === "hit"),
  ],
  run: (v) => {
    const roll = rolled(v, "roll");
    if (v.what === "hit") {
      const die = rolled(v, "die", 1);
      return [die === undefined ? "On 5 or 6 a docked DropShip takes the hit on its front, not the parent. Choose it at random among several." : die >= 5 ? `${s(die)}: a docked DropShip takes the hit on its front.` : `${s(die)}: the parent takes the hit.`, "The parent makes every Control Roll for both. It may fire the front weapons of a docked DropShip as a free extra attack, at the DropShip's Skill."];
    }
    if (v.what === "undock" && !on(v, "adrift")) return ["No roll: declare it in the parent's Movement Phase, and it is done by the End Phase."];
    const terms: [string, number][] =
      v.what === "undock"
        ? [["parent's Skill", num(v, "parent")], ["no Thrust", 4]]
        : v.what === "move"
          ? [["parent's Skill", num(v, "parent")], ["its Thrust", num(v, "thrust")]]
          : dockingTerms({ skill: num(v, "skill"), size: num(v, "size", 2), adrift: on(v, "adrift"), engaged: on(v, "engaged"), extra: num(v, "extra"), thruster: on(v, "thruster"), parentAdrift: on(v, "parentAdrift"), parentEngaged: on(v, "parentEngaged"), arms: on(v, "arms") });
    const tn = sum(terms).total;
    const miss = v.what === "move" ? "For each point missed by, one docked DropShip tears free: 1D6 damage and a docking collar hit to it, 1D6 damage and 1 less docking capacity to the parent." : v.what === "undock" ? "On a miss they still part, but each takes 1D6 damage and the parent loses 1 docking capacity." : "On a miss each ship takes 1D6 damage and they stay apart.";
    if (roll === undefined) return [targetLine(terms), miss];
    return [targetLine(terms), roll >= tn ? `${s(roll)}: it goes safely.` : `${s(roll)}: missed by ${s(tn - roll)}. ${miss}`];
  },
};

export const jumpTerms = (v: { skill: number; inSystem: boolean; kfHits: number; moved: boolean; ground: boolean; zone: SpaceZone }): [string, number][] => [
  ["Skill", v.skill],
  ["in-system jump", v.inSystem ? 4 : 0],
  ["KF drive hits", v.kfHits],
  ["moved this turn", v.moved ? 1 : 0],
  ["position", v.ground ? (v.zone === "peripheral" ? 2 : 4) : v.zone === "central" || v.zone === "inner" ? 0 : 2],
];

const jump: Calculator = {
  id: "space-jump",
  title: "Hyperspace jumps",
  group: "space",
  cite: companionCite("82, 88-89"),
  hint: "Needs KF. One jump a game, in or out, or two with LF. Name the sector in the End Phase before a jump in. A jump inside the system takes a roll to leave and one to arrive.",
  fields: [
    choice("who", "Roll for", [["ship", "The jumping ship"], ["near", "A unit in the same zone of the Engagement Map"]]),
    number("skill", "Skill", 4, 0, 8),
    choice("ship", "Ship", [["jumpship", "JumpShip"], ["warship", "WarShip"]], (v) => v.who === "ship"),
    number("size", "Its Size", 2, 1, 5, (v) => v.who === "ship"),
    number("kf", "KF drive hits", 0, 0, 12, (v) => v.who === "ship"),
    choice("zone", "Sector it jumps from or to", ZONE_CHOICES, (v) => v.who === "ship"),
    check("ground", "The map is centered on a ground battle", (v) => v.who === "ship"),
    check("inSystem", "A jump inside the system", (v) => v.who === "ship"),
    check("moved", "It moved this turn", (v) => v.who === "ship"),
    check("fighting", "It is in an engagement this turn", (v) => v.who === "near"),
    check("station", "It keeps station (k)", (v) => v.who === "near"),
    roll2("roll", "2D6"),
  ],
  run: (v) => {
    const roll = rolled(v, "roll");
    if (v.who === "near") {
      const terms: [string, number][] = [["Skill", num(v, "skill")], ["engaged", on(v, "fighting") ? 2 : 0], ["station-keeping", on(v, "station") ? 4 : 0]];
      const hurt = "1D6 damage to its front and to everything docked with it or aboard. With a KF drive of its own it takes 1D6 more, and both ships take 1D6 KF drive hits.";
      return [targetLine(terms), roll === undefined ? `On a miss: ${hurt}` : roll >= sum(terms).total ? `${s(roll)}: it is unharmed.` : `${s(roll)}: ${hurt}`];
    }
    const limit = num(v, "size", 1) * (v.ship === "warship" ? 2 : 1);
    if (num(v, "kf") > limit) return [`Its KF drive is out: it can take ${plural(limit, "hit")}.`];
    const terms = jumpTerms({ skill: num(v, "skill"), inSystem: on(v, "inSystem"), kfHits: num(v, "kf"), moved: on(v, "moved"), ground: on(v, "ground"), zone: zoneOf(v.zone).id });
    const tn = sum(terms).total;
    const fails = "1D6 damage to its front, and a critical hit for each point it missed by. Without LF it cannot try again.";
    return [targetLine(terms), roll === undefined ? `On a miss: ${fails}` : roll >= tn ? `${s(roll)}: the jump works. Units in the same zone must roll too.` : `${s(roll)}: missed by ${s(tn - roll)}. ${fails}`];
  },
};

export const SPACE_CALCULATORS: readonly Calculator[] = [movement, engagement, attack, longShots, orbit, spaceBombs, docking, jump];
