// Aerospace units at the Alpha Strike table: air-to-ground, air-to-air and ground-to-air attacks, bombs, landings, capital weapons and VTOL
// attack runs (ASCE pp. 141-142, 147-148, 156-157, 173-174, 180-188, errata v7.02). Flight paths are laid by the players. Pure.
import { asceCite } from "../data/alpha-strike";
import { check, choice, num, number, on, roll1, roll2, rolled, sum, targetLine, type Calculator } from "./as-calc";
import { scatterInches } from "./as-artillery";

const s = String;

export type Altitude = "low" | "middle" | "high" | "extreme";
export type Band = "S" | "M" | "L" | "E";

/** The four altitudes: their height in inches and the range they give to an attack straight down (pp. 180, 182). */
export const AS_ALTITUDES: readonly { id: Altitude; name: string; inches: number; band: Band }[] = [
  { id: "low", name: "Low (6\")", inches: 6, band: "S" },
  { id: "middle", name: "Middle (12\")", inches: 12, band: "M" },
  { id: "high", name: "High (30\")", inches: 30, band: "L" },
  { id: "extreme", name: "Extreme (48\")", inches: 48, band: "E" },
];
export const BANDS: readonly Band[] = ["S", "M", "L", "E"];
export const BAND_MODIFIER: Readonly<Record<Band, number>> = { S: 0, M: 2, L: 4, E: 6 };
export const BAND_NAME: Readonly<Record<Band, string>> = { S: "Short", M: "Medium", L: "Long", E: "Extreme" };

const altitudeOf = (id: string | undefined) => AS_ALTITUDES.find((a) => a.id === id) ?? (AS_ALTITUDES[0] as (typeof AS_ALTITUDES)[number]);
const levelOf = (id: string | undefined): number => AS_ALTITUDES.findIndex((a) => a.id === altitudeOf(id).id);

/** The range band of a distance in inches, or null beyond Extreme. */
export const bandOf = (inches: number): Band | null => (inches <= 6 ? "S" : inches <= 24 ? "M" : inches <= 42 ? "L" : inches <= 60 ? "E" : null);

/** The band one step shorter (least Short), or `steps` farther; null beyond Extreme. */
export const shiftBand = (band: Band, steps: number): Band | null => {
  const at = BANDS.indexOf(band) + steps;
  return at >= BANDS.length ? null : (BANDS[Math.max(0, at)] ?? "S");
};

/** Damage of a strafing run from the Short value: half, rounded normally, least 1; all of it with ENE; overheat added after (p. 183). */
export const strafeDamage = (short: number, energy: boolean, overheat = 0): number => (short <= 0 ? 0 : energy ? short : Math.max(1, Math.round(short / 2))) + overheat;

/** What a type of airborne target adds (p. 183): +2 for any aerospace unit, less 2 for a DropShip and 1 for a small craft. */
export const airTarget = (type: "fighter" | "small-craft" | "dropship" | "vtol"): number => ({ fighter: 2, "small-craft": 1, dropship: 0, vtol: 1 })[type] ?? 2;

export interface Bomb {
  id: string;
  name: string;
  /** BOMB points it takes, and what it does. */
  slots: string;
  text: string;
}

/** Bombs and the stores carried in their place (ASCE pp. 147-148, 183). */
export const AS_BOMBS: readonly Bomb[] = [
  { id: "he", name: "High explosive", slots: "1", text: "2 damage under the 2\" template." },
  { id: "cluster", name: "Cluster", slots: "1", text: "1 damage under the 6\" template." },
  { id: "inferno", name: "Inferno", slots: "1", text: "2 heat under the 2\" template. With the advanced rules the area also burns for 10 turns." },
  { id: "laser-guided", name: "Laser-guided", slots: "1", text: "As high explosive, with -2 to hit when a friend has painted the target with TAG this turn." },
  { id: "thunder", name: "Thunder", slots: "1", text: "No damage: a minefield of density 4 under the 2\" template." },
  { id: "torpedo", name: "Torpedo", slots: "1", text: "Only against a target in water; use its movement modifier. 1 damage and a critical hit roll at once." },
  { id: "arrow", name: "Arrow IV, standard or homing", slots: "1, and 1 more for the first Arrow IV of any kind", text: "Fired as the artillery attack, +1 from the air." },
  { id: "air-arrow", name: "Air-to-air Arrow IV", slots: "1, and 1 more for the first Arrow IV of any kind", text: "An extra air-to-air attack at Medium range or closer: 2 damage." },
  { id: "light-air-arrow", name: "Light air-to-air Arrow", slots: "1", text: "An extra air-to-air attack at Medium range or closer: 1 damage." },
  { id: "rockets", name: "Rocket launcher", slots: "1", text: "1 more damage to a strike for each one fired, or 1 each when fired alone. Not while strafing and not at an airborne target. Used up when fired." },
  { id: "tag", name: "TAG pod", slots: "1", text: "Paints a target as a striking attack, at +2. It is not used up, but it counts against Thrust all game." },
];

/** Thrust while bombs hang on the wings: 1 less for each, least 1 (pp. 181, 183). */
export const bombedThrust = (thrust: number, bombs: number): number => (thrust <= 0 ? 0 : Math.max(1, thrust - bombs));

/** BOMB points a load of Arrow IVs and other bombs takes up: any Arrow IV at all costs 1 extra once (p. 147). */
export const bombPoints = (arrows: number, others: number): number => arrows + others + (arrows > 0 ? 1 : 0);

export type AirRun = "strafing" | "striking" | "altitude-bombing" | "dive-bombing";

export interface AirGround {
  run: AirRun;
  altitude: Altitude;
  skill: number;
  tmm?: number;
  /** Terrain, cover and target type, as for any attack. */
  other?: number;
  hits?: number;
  golden?: boolean;
  guided?: boolean;
  extreme?: boolean;
}

/** Why a run is not allowed at that altitude, or the terms of its Target Number (pp. 181-183). */
export function airToGround(a: AirGround): { problem: string } | { terms: [string, number][] } {
  const at = altitudeOf(a.altitude);
  if (a.run === "strafing" && at.id !== "low") return { problem: "Strafing is flown at Low altitude only." };
  if (a.run === "altitude-bombing" && at.id !== "high" && at.id !== "extreme") return { problem: "Altitude bombing is flown at High or Extreme altitude." };
  if (a.run === "dive-bombing" && at.id !== "low" && at.id !== "middle") return { problem: "Dive bombing is flown at Low or Middle altitude." };
  if (at.id === "extreme" && a.extreme !== true) return { problem: "From Extreme altitude an attack on the ground needs the optional Extreme range rule." };
  const bombing = a.run === "altitude-bombing" || a.run === "dive-bombing";
  return {
    terms: [
      ["Skill", a.skill],
      [`${BAND_NAME[at.band]} range`, BAND_MODIFIER[at.band]],
      [a.run, a.run === "strafing" ? 3 : a.run === "striking" ? 1 : 0],
      ["area effect", bombing ? 1 : 0],
      ["target movement", bombing ? 0 : (a.tmm ?? 0)],
      ["crew and fire control hits", 2 * (a.hits ?? 0)],
      ["Golden Goose", a.golden === true ? (bombing ? -2 : -1) : 0],
      ["laser-guided", bombing && a.guided === true ? -2 : 0],
      ["other", bombing ? 0 : (a.other ?? 0)],
    ],
  };
}

/** Who may shoot after the two Control Rolls of an engagement (p. 185). */
export const engagement = (attacker: boolean, defender: boolean): "both" | "attacker-tails" | "defender-tails" | "neither" => (attacker ? (defender ? "both" : "attacker-tails") : defender ? "defender-tails" : "neither");

/** The landing Control Roll (p. 142). */
export const landingTerms = (v: { skill: number; air: boolean; thruster: boolean; dead: boolean; rough: boolean; dustOff: boolean; paved: boolean; windWalker: boolean; crew: number }): [string, number][] => [
  ["Skill", v.skill],
  ["in an atmosphere", v.air ? 2 : 0],
  ["thruster hit", v.thruster ? 4 : 0],
  ["no Thrust or shut down", v.dead ? 6 : 0],
  ["unsuitable ground", v.rough ? (v.dustOff ? 1 : 2) : 0],
  ["paved", v.paved ? -2 : 0],
  ["Wind Walker", v.windWalker ? -1 : 0],
  ["crew hits", 2 * v.crew],
];

const RUNS = [["striking", "Striking"], ["strafing", "Strafing"], ["dive-bombing", "Dive bombing"], ["altitude-bombing", "Altitude bombing"]] as const;
const ALTITUDE_CHOICES = AS_ALTITUDES.map((a) => [a.id, a.name] as const);
const bombs = (v: Readonly<Record<string, string>>): boolean => v.run === "dive-bombing" || v.run === "altitude-bombing";

const groundCalc: Calculator = {
  id: "air-to-ground",
  title: "Air-to-ground attacks and bombs",
  group: "air",
  cite: asceCite("147-148, 181-184"),
  hint: "The target must lie within 1\" of the flight path. A strafing run is a strip 10\" long and 2\" wide: roll for every unit in it, friends too. Bombs use no overheat, and the target's movement, type and terrain do not count.",
  fields: [
    choice("run", "Attack", RUNS),
    choice("altitude", "Altitude", ALTITUDE_CHOICES),
    number("skill", "Skill", 4, 0, 8),
    number("tmm", "Target movement modifier", 2, -4, 9, (v) => !bombs(v)),
    number("other", "Terrain, cover and target type", 0, -9, 20, (v) => !bombs(v)),
    number("hits", "Crew and fire control hits on the attacker", 0, 0, 5),
    number("damage", "Damage on the card at this range", 3, 0, 30, (v) => !bombs(v)),
    number("ov", "Overheat used", 0, 0, 4, (v) => !bombs(v)),
    check("ene", "The attacker has ENE", (v) => v.run === "strafing"),
    choice("bomb", "Bomb", AS_BOMBS.filter((b) => ["he", "cluster", "inferno", "laser-guided", "thunder", "torpedo"].includes(b.id)).map((b) => [b.id, b.name] as const), bombs),
    check("painted", "The target is painted by a friendly TAG", (v) => bombs(v) && v.bomb === "laser-guided"),
    check("golden", "The pilot has Golden Goose"),
    check("hugger", "The pilot is a Ground-Hugger", (v) => !bombs(v)),
    check("extreme", "Extreme range is in play (optional)"),
    roll2("roll", "2D6"),
    roll1("direction", "Scatter die", bombs),
  ],
  run: (v) => {
    const run = (v.run ?? "striking") as AirRun;
    const altitude = altitudeOf(v.altitude);
    const result = airToGround({ run, altitude: altitude.id, skill: num(v, "skill"), tmm: num(v, "tmm"), other: num(v, "other"), hits: num(v, "hits"), golden: on(v, "golden"), guided: v.bomb === "laser-guided" && on(v, "painted"), extreme: on(v, "extreme") });
    if ("problem" in result) return [result.problem];
    const tn = sum(result.terms).total;
    const roll = rolled(v, "roll");
    const lines = [targetLine(result.terms)];
    if (bombs(v)) {
      lines.push(AS_BOMBS.find((b) => b.id === v.bomb)?.text ?? "");
      lines.push(run === "altitude-bombing" ? "One bomb for every 2\" along the path, with a roll for each." : "Any number of bombs at one point, with a roll for each.");
      const die = rolled(v, "direction", 1);
      lines.push(roll === undefined ? "A miss scatters 2\" for each point it missed by." : roll >= tn ? `${s(roll)}: it lands on the point.` : `${s(roll)}: it scatters ${s(scatterInches(tn, roll))}"${die === undefined ? "; roll 1D6 for the direction" : ` in direction ${s(die)}`}.`);
      lines.push("In water, add a target's depth to its distance from the point; it takes half the damage (least 1) and a critical hit roll.");
      return lines.filter((l) => l !== "");
    }
    const damage = run === "strafing" ? strafeDamage(num(v, "damage"), on(v, "ene"), num(v, "ov")) : num(v, "damage") + num(v, "ov");
    lines.push(roll === undefined ? `A hit does ${s(damage)} damage, on the target's front.` : roll >= tn ? `${s(roll)}: ${s(damage)} damage, on the target's front.` : `${s(roll)}: it misses.`);
    if (run === "strafing") lines.push("Use the Short damage of the front arc. No special ability adds damage; HT counts for half.");
    if (on(v, "hugger")) lines.push(run === "strafing" ? "Ground-Hugger: it may split the run into two strips along its flight path, each at least 2\" long and 10\" together (ASCE p. 96)." : "Ground-Hugger: it may strike a second target along its flight path in the same pass (ASCE p. 96).");
    return lines;
  },
};

const bombLoad: Calculator = {
  id: "bomb-load",
  title: "Bomb loads",
  group: "air",
  cite: asceCite("147-148, 181, 183"),
  hint: "Write down the load before the game; a unit with nothing written carries nothing.",
  fields: [number("bomb", "The unit's BOMB value", 3, 0, 60), number("thrust", "Thrust", 7, 0, 20), number("arrows", "Arrow IVs, of any kind", 0, 0, 60), number("others", "Other bombs and stores", 3, 0, 60), choice("type", "What a bomb does", AS_BOMBS.map((b) => [b.id, b.name] as const))],
  run: (v) => {
    const arrows = num(v, "arrows");
    const others = num(v, "others");
    const used = bombPoints(arrows, others);
    const bomb = AS_BOMBS.find((b) => b.id === v.type);
    return [
      used <= num(v, "bomb") ? `The load fits: ${s(used)} of ${s(num(v, "bomb"))} points.` : `Too much: ${s(used)} points on BOMB${s(num(v, "bomb"))}.`,
      `Thrust ${s(bombedThrust(num(v, "thrust"), arrows + others))} with everything aboard; each one dropped gives 1 back.`,
      ...(bomb ? [`${bomb.name}: ${bomb.slots} point. ${bomb.text}`] : []),
    ];
  },
};

const airAir: Calculator = {
  id: "air-to-air",
  title: "Air-to-air engagements",
  group: "air",
  cite: asceCite("183-186"),
  hint: "Both pilots make a Control Roll at Skill +2. Who makes it decides who may shoot. Special abilities add no damage in the air.",
  fields: [
    number("skill", "Attacker Skill", 4, 0, 8),
    number("crew", "Attacker crew hits", 0, 0, 1),
    number("fc", "Attacker fire control hits", 0, 0, 4),
    roll2("mine", "Attacker Control Roll"),
    number("theirSkill", "Defender Skill", 4, 0, 8),
    number("theirCrew", "Defender crew hits", 0, 0, 1),
    roll2("theirs", "Defender Control Roll"),
    check("dogfight", "The defender's force has Dogfighting Superiority"),
    number("distance", "Closest distance of the two paths in inches", 0, 0, 99),
    choice("altitude", "Attacker altitude", ALTITUDE_CHOICES),
    choice("theirAltitude", "Defender altitude", ALTITUDE_CHOICES),
    choice("target", "Defender is", [["fighter", "A fighter or fixed-wing vehicle"], ["small-craft", "A small craft"], ["dropship", "A DropShip"]]),
    number("heat", "Attacker heat", 0, 0, 3),
    check("rear", "The defender has REAR"),
  ],
  run: (v) => {
    const mineTn = num(v, "skill") + 2 + 2 * num(v, "crew") + (on(v, "dogfight") ? 2 : 0);
    const theirTn = num(v, "theirSkill") + 2 + 2 * num(v, "theirCrew");
    const mine = rolled(v, "mine");
    const theirs = rolled(v, "theirs");
    const lines = [`Control Rolls: attacker ${s(mineTn)}, defender ${s(theirTn)}.`];
    const result = mine === undefined || theirs === undefined ? undefined : engagement(mine >= mineTn, theirs >= theirTn);
    if (result === "neither") return [...lines, "Both fail: neither may attack the other. Either may still attack the ground."];
    if (result === "defender-tails") return [...lines, "The defender gets behind the attacker: the defender may shoot at -2 for +1 damage, and the attacker only with REAR."];
    if (result === "both") lines.push("Both make it: each may attack the other from the front.");
    if (result === "attacker-tails") lines.push(`The attacker is tailing: -2 to hit and 1 more damage, in the rear. The defender ${on(v, "rear") ? "may shoot back with REAR" : "cannot shoot back"}.`);
    const base = bandOf(num(v, "distance"));
    const steps = Math.abs(levelOf(v.altitude) - levelOf(v.theirAltitude));
    const band = base === null ? null : shiftBand(base, steps);
    if (band === null) return [...lines, "Out of range: each level of altitude between them adds one range."];
    lines.push(
      targetLine([
        ["Skill", num(v, "skill")],
        [`${BAND_NAME[band]} range`, BAND_MODIFIER[band]],
        ["target type", airTarget((v.target ?? "fighter") as "fighter")],
        ["tailing", result === "attacker-tails" ? -2 : 0],
        ["crew and fire control hits", 2 * (num(v, "crew") + num(v, "fc"))],
        ["heat", num(v, "heat")],
      ], `${BAND_NAME[band]} range, Target Number`),
    );
    return lines;
  },
};

const antiAir: Calculator = {
  id: "ground-to-air",
  title: "Ground-to-air attacks",
  group: "air",
  cite: asceCite("42-44, 183, 186"),
  hint: "Measure to the nearest point of the flight path and add the altitude. A unit in the air has no movement modifier.",
  fields: [number("skill", "Skill", 4, 0, 8), number("distance", "Distance to the flight path in inches", 6, 0, 99), choice("altitude", "Altitude", ALTITUDE_CHOICES), choice("target", "Target", [["fighter", "A fighter or fixed-wing vehicle"], ["small-craft", "A small craft"], ["dropship", "A DropShip"], ["vtol", "A VTOL or WiGE"]]), check("hover", "A spheroid DropShip hovering in place", (v) => v.target === "dropship"), check("extreme", "Extreme range is in play (optional)"), check("specialist", "The force has Anti-Aircraft Specialists"), check("shaky", "The target's pilot has Shaky Stick"), number("other", "Attacker movement, heat and other modifiers", 0, -9, 20)],
  run: (v) => {
    if (v.target === "vtol") return [targetLine([["Skill", num(v, "skill")], ["airborne VTOL or WiGE", 1], ["Shaky Stick", on(v, "shaky") ? 1 : 0], ["other", num(v, "other")]], "Without range and its TMM, Target Number"), "A VTOL or WiGE is measured and attacked as any other unit, with its own TMM."];
    const distance = num(v, "distance") + altitudeOf(v.altitude).inches;
    const band = bandOf(distance);
    if (band === null || (band === "E" && !on(v, "extreme"))) return [`Out of range: ${s(distance)}" with the altitude.`];
    return [`${s(distance)}" with the altitude: ${BAND_NAME[band]} range.`, targetLine([["Skill", num(v, "skill")], [`${BAND_NAME[band]} range`, BAND_MODIFIER[band]], ["target type", airTarget((v.target ?? "fighter") as "fighter")], ["hovering in place", v.target === "dropship" && on(v, "hover") ? -4 : 0], ["Anti-Aircraft Specialists", on(v, "specialist") ? -2 : 0], ["Shaky Stick", on(v, "shaky") ? 1 : 0], ["other", num(v, "other")]])];
  },
};

const landing: Calculator = {
  id: "landing",
  title: "Landing, lift-off and taxiing",
  group: "air",
  cite: asceCite("141-142"),
  hint: "An aerodyne unit needs a straight, level, clear or paved runway. Lift-off takes the whole Movement Phase and needs 2 Thrust (an airship 1), but no roll.",
  fields: [
    choice("shape", "Unit", [["a", "Aerodyne"], ["p", "Spheroid"], ["i", "Airship"]]),
    check("vstol", "It has VSTOL", (v) => v.shape === "a"),
    number("skill", "Skill", 4, 0, 8),
    number("thrust", "Thrust now", 5, 0, 20),
    number("size", "Size", 2, 1, 5),
    check("air", "In an atmosphere"),
    check("thruster", "It has a thruster hit"),
    check("dead", "No Thrust, or shut down"),
    check("rough", "Unsuitable ground: rough, sloped, built up, or too short"),
    check("dustOff", "The pilot has Dust-Off", (v) => on(v, "rough")),
    check("paved", "Paved landing area"),
    check("wind", "The pilot is a Wind Walker"),
    number("crew", "Crew hits", 0, 0, 1),
    roll2("roll", "2D6"),
  ],
  run: (v) => {
    const terms = landingTerms({ skill: num(v, "skill"), air: on(v, "air"), thruster: on(v, "thruster"), dead: on(v, "dead"), rough: on(v, "rough"), dustOff: on(v, "dustOff"), paved: on(v, "paved"), windWalker: on(v, "wind"), crew: num(v, "crew") });
    const tn = sum(terms).total;
    const roll = rolled(v, "roll");
    const lines = [targetLine(terms, "Landing: Target Number")];
    if (roll === undefined) lines.push("A miss is a crash: the unit and everything aboard is destroyed.");
    else if (roll < tn) lines.push(`${s(roll)}: it crashes and is destroyed with everything aboard. A DropShip leaves a 4" circle of ultra rubble, which burns on 6 or more on 2D6.`);
    else lines.push(`${s(roll)}: it lands.${on(v, "rough") ? ` The ground does ${s(num(v, "size"))} damage to its ${v.shape === "p" ? "rear" : "nose"}, with critical hits as usual.` : ""}`);
    if (v.shape === "a") lines.push(`Runway: ${on(v, "vstol") ? "4\" to land, 8\" to lift off" : "10\" to land, 14\" to lift off"}; 1" wide, 2" for LG, 4" for VLG. On the ground it taxis ${s(num(v, "thrust"))}" as a wheeled vehicle, but not in the turn it lifts off.`);
    else lines.push(v.shape === "p" ? "A spheroid lands on any level ground, wrecks woods and buildings under it, and cannot taxi. After lift-off it hovers in place." : "An airship needs clear or paved level ground its own size and cannot taxi. After lift-off it hovers in place.");
    const need = v.shape === "i" ? 1 : 2;
    lines.push(num(v, "thrust") >= need && !on(v, "dead") ? "It has the Thrust to lift off." : `It cannot lift off: that takes ${s(need)} Thrust.`);
    return lines;
  },
};

const capital: Calculator = {
  id: "capital-weapons",
  title: "Capital and sub-capital weapons",
  group: "air",
  cite: asceCite("87, 156-157"),
  hint: "Each of these specials is an attack of its own, on top of the unit's weapon attacks.",
  fields: [
    choice("weapon", "Weapon", [["cap", "Capital (CAP, SDS-C)"], ["scap", "Sub-capital (SCAP, SDS-SC)"], ["msl", "Capital missile (MSL, SDS-CM)"]]),
    choice("at", "Attack", [["air", "Air-to-air"], ["up", "Ground-to-air"], ["down", "Air-to-ground"], ["surface", "Surface-to-surface"]]),
    number("skill", "Skill", 4, 0, 8),
    choice("band", "Range", BANDS.map((b) => [b, BAND_NAME[b]] as const), (v) => v.at === "air"),
    check("large", "The target has LG, VLG or SLG", (v) => v.at === "air" || v.at === "up"),
    check("thin", "Thin air, trace air or vacuum", (v) => v.at !== "down"),
    number("pnt", "The target's point defense (PNT#)", 0, 0, 9, (v) => v.weapon === "msl" && (v.at === "air" || v.at === "up")),
    check("moving", "Fired by a mobile structure or another moving unit", (v) => v.at === "surface"),
    check("tag", "A friendly TAG marks the target", (v) => v.at === "down" || v.at === "surface"),
    number("damage", "Damage of the special at this range", 4, 0, 99),
    number("other", "Other modifiers", 0, -9, 20),
  ],
  run: (v) => {
    const skill: [string, number] = ["Skill", num(v, "skill")];
    const damage = num(v, "damage");
    if (v.at === "down" || v.at === "surface") {
      if (v.at === "surface" && v.weapon !== "msl") return ["From the ground at a ground target only capital missiles (MSL, SDS-CM) can fire."];
      return [targetLine([skill, ["artillery", v.at === "surface" ? 4 : 0], ["area effect", 1], ["in an atmosphere", v.at === "surface" && !on(v, "thin") ? 2 : 0], ["launcher not stationary", v.at === "surface" && on(v, "moving") ? 2 : 0], ["TAG", on(v, "tag") ? -2 : 0], ["other", num(v, "other")]]), `${s(damage)} damage within 4" of the point, ${s(Math.floor(damage / 2))} from there to 6". A miss scatters as artillery does.`, ...(v.at === "surface" ? ["Off the table it flies as a Cruise Missile 120: use the off-board artillery calculator."] : [])];
    }
    if (v.weapon === "msl" && num(v, "pnt") >= 2) return ["The target's point defense stops the missile."];
    const band: Band = v.at === "up" ? "S" : (shiftBand((v.band ?? "S") as Band, -1) ?? "S");
    const small = on(v, "large") ? 0 : v.weapon === "cap" ? 5 : v.weapon === "scap" ? 3 : 0;
    const defended = v.weapon === "msl" && num(v, "pnt") === 1;
    return [
      `It counts as ${BAND_NAME[band]} range${v.at === "up" ? "" : ", one closer than the fight"}.`,
      targetLine([skill, [`${BAND_NAME[band]} range`, BAND_MODIFIER[band]], ["in an atmosphere", on(v, "thin") ? 0 : 2], ["small target", small], ["point defense", defended ? 1 : 0], ["other", num(v, "other")]]),
      `A hit does ${s(defended ? Math.floor(damage / 2) : damage)} damage${defended ? ", half for the point defense" : ""}.`,
    ];
  },
};

const vtol: Calculator = {
  id: "vtol-runs",
  title: "VTOL strafing and bombing",
  group: "air",
  cite: asceCite("173-174"),
  hint: "A VTOL may strafe or dive bomb as a fighter does, along the path it flew this turn.",
  fields: [choice("run", "Run", [["strafing", "Strafing"], ["dive-bombing", "Dive bombing"]]), number("skill", "Skill", 4, 0, 8), number("height", "Height above the target in inches", 4, 1, 60), number("move", "Inches flown this turn", 12, 0, 60), number("cards", "Bombs carried", 0, 0, 20, (v) => v.run === "dive-bombing"), number("damage", "Damage on the card at that range", 2, 0, 20, (v) => v.run === "strafing"), check("ene", "It has ENE", (v) => v.run === "strafing"), number("tmm", "Target movement modifier", 1, -4, 9, (v) => v.run === "strafing"), number("other", "Other modifiers", 0, -9, 20)],
  run: (v) => {
    const band = bandOf(num(v, "height", 1));
    if (band === null) return ["Too high to attack."];
    const bombing = v.run === "dive-bombing";
    return [
      targetLine([["Skill", num(v, "skill")], [`${BAND_NAME[band]} range`, BAND_MODIFIER[band]], ["strafing", bombing ? 0 : 3], ["area effect", bombing ? 1 : 0], ["target movement", bombing ? 0 : num(v, "tmm")], ["other", num(v, "other")]]),
      bombing ? `One point on its path, with a roll for each bomb. Each bomb aboard takes 2" off its Move: ${s(2 * num(v, "cards"))}" now.` : `${s(strafeDamage(num(v, "damage"), on(v, "ene")))} damage to each unit it hits, along at most ${s(Math.min(10, num(v, "move")))}" of its path.`,
    ];
  },
};

export const AERO_CALCULATORS: readonly Calculator[] = [groundCalc, bombLoad, airAir, antiAir, landing, capital, vtol];
