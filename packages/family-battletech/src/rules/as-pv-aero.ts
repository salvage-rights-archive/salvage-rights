// The Point Value of a converted aerospace card, from the card alone: Alpha Strike Companion "Determining the Point Value of Alpha Strike
// Aerospace Units" (p. 142, with the errata v1.6 replacement of its defensive steps) for aerospace and conventional fighters, and "...Large
// Aerospace Craft" (p. 144, errata v1.6 for its Movement Factor) for Small Craft, DropShips, JumpShips, WarShips and space stations. The
// figures are in data/as-convert-aero.ts. Ground units are rules/as-pv.ts; nothing here reads a record.
import { AERO_ARTILLERY, AERO_PV_ARMOR, AERO_PV_BLANKET, AERO_PV_DEFENSE, AERO_PV_DEFENSE_MODIFIERS, AERO_PV_FORCE, AERO_PV_LARGE, AERO_PV_MOVEMENT, AERO_PV_OFFENSE, AERO_PV_PAGES } from "../data/as-convert-aero";
import type { AscCite } from "../data/as-convert";
import type { PointValue, PvFinding, PvLine } from "./as-pv";
import type { AsArc, AsCard, AsDamage, AsSpecial } from "./as-unit";
import { roundHalfUp, tidy } from "./walk";

const fmt = (x: number) => String(tidy(x));
/** Minimal damage (0*) counts as 0 here (p. 142 and p. 144). */
const num = (d: AsDamage | undefined): number => (d === null || d === undefined || d.minimal === true ? 0 : d.value);
const upToHalf = (x: number) => tidy(Math.ceil(tidy(x * 2)) / 2);
const find = (specials: AsSpecial[], code: string) => specials.find((s) => s.code === code);
const rating = (specials: AsSpecial[], code: string): number => {
  const s = find(specials, code);
  return s === undefined ? 0 : Number(s.values[0] ?? 0) || 0;
};
const LARGE_CODES = ["LG", "VLG", "SLG"];

/** The Movement Factor: 0.25 a point of Thrust, with the errata's 0.5 for 7 to 9 and 2 for 10 or more (errata v1.6 p. 144). */
function movementFactor(thrust: number): { value: number; detail: string; cite: AscCite } {
  const bonus = thrust >= AERO_PV_MOVEMENT.high.from ? AERO_PV_MOVEMENT.high.add : thrust >= AERO_PV_MOVEMENT.mid.from ? AERO_PV_MOVEMENT.mid.add : 0;
  return { value: tidy(thrust * AERO_PV_MOVEMENT.perThrust + bonus), detail: `${fmt(thrust)} Thrust x ${fmt(AERO_PV_MOVEMENT.perThrust)}${bonus > 0 ? ` + ${fmt(bonus)}` : ""}`, cite: AERO_PV_PAGES.errataThrust };
}

/** Defensive special abilities: PNT# its rating, RCA one per 3 Armor (down), STL 2; the RCA and STL values halve with BAR (p. 143). */
function defensiveSpecials(card: AsCard, working: PvLine[]): number {
  const bar = find(card.specials, "BAR") !== undefined;
  let total = 0;
  const pnt = rating(card.specials, "PNT");
  if (pnt > 0) {
    total += pnt * AERO_PV_DEFENSE.PNT;
    working.push({ rule: "point defense factor", detail: `PNT${fmt(pnt)}: ${fmt(pnt)}`, cite: asc143 });
  }
  if (find(card.specials, "RCA")) {
    const v = Math.floor(card.armor / 3) * AERO_PV_DEFENSE.RCA * (bar ? 0.5 : 1);
    total += v;
    working.push({ rule: "reactive armor factor", detail: `1 per 3 Armor (${fmt(card.armor)}), down${bar ? ", halved by BAR" : ""}: ${fmt(v)}`, cite: asc143 });
  }
  if (find(card.specials, "STL")) {
    const v = AERO_PV_DEFENSE.STL * (bar ? 0.5 : 1);
    total += v;
    working.push({ rule: "stealth factor", detail: `${fmt(v)}${bar ? " (halved by BAR)" : ""}`, cite: asc143 });
  }
  return total;
}
const asc143: AscCite = AERO_PV_PAGES.offenseTable;

const FORCE_CITE = AERO_PV_PAGES.offenseTable;

/** The Point Value of a converted aerospace card (type AF, CF, SC, DS, DA, JS, WS or SS). Null where the card is not one of those or lacks a figure. */
export function aeroPointValue(card: AsCard): PointValue {
  const working: PvLine[] = [];
  const findings: PvFinding[] = [];
  const nothing = (code: string, message: string): PointValue => ({ value: null, offense: null, defense: null, subtotal: null, working, findings: [...findings, { code, message }] });
  const thrust = card.thrust;
  if (thrust === undefined) return nothing("pv-thrust", "The Point Value starts from the Thrust, which the card does not hold.");
  if (card.type === "AF" || card.type === "CF") return smallAero(card, thrust, working, findings);
  if (["SC", "DS", "DA", "JS", "WS", "SS"].includes(card.type)) return largeAero(card, thrust, working, findings);
  return nothing("pv-type", `The aerospace Point Value method does not cover type ${card.type}.`);
}

function smallAero(card: AsCard, thrust: number, working: PvLine[], findings: PvFinding[]): PointValue {
  const cite = AERO_PV_PAGES.fighter;
  const s = num(card.damage.s);
  const m = num(card.damage.m);
  const l = num(card.damage.l);
  // Step 1: offense.
  const adf = s + m + l + m;
  working.push({ rule: "attack damage factor: Short + Medium + Long + Medium again", detail: `${fmt(s)} + ${fmt(m)} + ${fmt(l)} + ${fmt(m)} = ${fmt(adf)}; 0* counts as 0`, cite });
  let ovf = card.ov <= 0 ? 0 : card.ov === 1 ? 1 : 1 + 0.5 * (card.ov - 1);
  const shortOnly = m === 0 && l === 0;
  if (ovf > 0 && shortOnly) ovf = ovf / 2;
  working.push({ rule: "overheat factor: 0 for none, 1 for OV 1, 1 plus 0.5 per OV past 1; halved if it damages only at Short range", detail: `OV ${fmt(card.ov)}${shortOnly ? ", Short only" : ""}: ${fmt(ovf)}`, cite });
  let special = 0;
  const ovl = find(card.specials, "OVL");
  if (ovl) {
    const v = card.ov * AERO_PV_OFFENSE.ovlPerOv;
    special += v;
    working.push({ rule: "offensive special: OVL", detail: `OV ${fmt(card.ov)} x ${fmt(AERO_PV_OFFENSE.ovlPerOv)} = ${fmt(v)}`, cite: AERO_PV_PAGES.offenseTable });
  }
  for (const [code, factor] of [["CNARC", AERO_PV_OFFENSE.cnarc], ["INARC", AERO_PV_OFFENSE.inarc], ["SNARC", AERO_PV_OFFENSE.snarc]] as const) {
    if (find(card.specials, code)) {
      special += factor;
      working.push({ rule: `offensive special: ${code}`, detail: fmt(factor), cite: AERO_PV_PAGES.offenseTable });
    }
  }
  const ht = find(card.specials, "HT");
  if (ht) {
    const values = ht.values.map((v) => Number(v) || 0);
    const v = Math.max(0, ...values) + ((values[1] ?? 0) > 0 ? AERO_PV_OFFENSE.htMediumBonus : 0);
    special += v;
    working.push({ rule: "offensive special: HT", detail: `highest rating${(values[1] ?? 0) > 0 ? " + 0.5 for Medium range" : ""}: ${fmt(v)}`, cite: AERO_PV_PAGES.offenseTable });
  }
  if (find(card.specials, "BT")) {
    const v = card.size * (thrust * AERO_PV_OFFENSE.btMoveFactor);
    special += v;
    working.push({ rule: "offensive special: BT", detail: `Size ${fmt(card.size)} x (Move ${fmt(thrust)} x ${fmt(AERO_PV_OFFENSE.btMoveFactor)}) = ${fmt(v)}`, cite: AERO_PV_PAGES.offenseTable });
  }
  // Artillery: the damage of each artillery weapon times 4 (p. 143). The damage is the errata table's single figure; a weapon the table gives two figures is not guessed.
  for (const art of card.specials.filter((x) => x.code.startsWith("ART"))) {
    const family = art.code.slice(3);
    const count = Number(art.values[0] ?? 1) || 1;
    const figures = Object.hasOwn(AERO_ARTILLERY, family) ? AERO_ARTILLERY[family] : undefined;
    if (figures === undefined) findings.push({ code: "pv-artillery-unknown", message: `The artillery ability ${art.raw} has no row in the artillery table we follow, so its Point Value factor is left out.`, cite: AERO_PV_PAGES.offenseTable });
    else if (figures.damage === null) findings.push({ code: "pv-artillery-two-figures", message: `The errata artillery table gives the weapon behind ${art.raw} two damage figures (impact point and mid-radius) and no page says which an aerospace unit uses, so its factor (damage times 4) is left out of the Point Value.`, cite: figures.cite });
    else {
      const v = count * figures.damage * AERO_PV_OFFENSE.artxPerDamage;
      special += v;
      working.push({ rule: `offensive special: ${art.raw}`, detail: `${fmt(count)} weapon${count === 1 ? "" : "s"} x damage ${fmt(figures.damage)} x ${fmt(AERO_PV_OFFENSE.artxPerDamage)} = ${fmt(v)}`, cite: figures.cite });
    }
  }
  let blanket = AERO_PV_BLANKET.base;
  for (const [code, plus] of Object.entries(AERO_PV_BLANKET.plus)) if (find(card.specials, code)) blanket += plus;
  for (const code of AERO_PV_BLANKET.minus.codes) if (find(card.specials, code)) blanket -= AERO_PV_BLANKET.minus.each;
  blanket = tidy(blanket);
  const offense = upToHalf((adf + ovf + special) * blanket);
  working.push({ rule: "offensive value: factors added, times the blanket multipliers, rounded up to the half point", detail: `(${fmt(adf)} + ${fmt(ovf)} + ${fmt(special)}) x ${fmt(blanket)} = ${fmt(offense)}`, cite: AERO_PV_PAGES.fighter });

  // Step 2: defense (errata v1.6, p. 142).
  const move = movementFactor(thrust);
  working.push({ rule: "movement factor", detail: `${move.detail} = ${fmt(move.value)}`, cite: move.cite });
  const specials = defensiveSpecials(card, working);
  const threshold = card.threshold ?? 0;
  const bar = find(card.specials, "BAR") !== undefined;
  const multiplier = Math.min(AERO_PV_ARMOR.fighterMax, AERO_PV_ARMOR.fighterBase + AERO_PV_ARMOR.fighterPerThreshold * threshold);
  const armorFactor = tidy(card.armor * multiplier * (bar ? 0.5 : 1));
  working.push({ rule: "armor factor: Armor x (1.3 + 0.1 x Threshold), at most 1.9; halved by BAR", detail: `${fmt(card.armor)} x ${fmt(multiplier)}${bar ? " / 2" : ""} = ${fmt(armorFactor)}`, cite: AERO_PV_PAGES.errataDefense });
  working.push({ rule: "structure factor", detail: fmt(card.structure), cite: AERO_PV_PAGES.errataDefense });
  let modifiers = AERO_PV_DEFENSE_MODIFIERS.thrust;
  if (find(card.specials, "STL")) modifiers += AERO_PV_DEFENSE_MODIFIERS.stealth;
  if (card.specials.some((x) => LARGE_CODES.includes(x.code))) modifiers += AERO_PV_DEFENSE_MODIFIERS.large;
  const factor = tidy(1 + Math.max(0, modifiers) / 10);
  const dir = upToHalf((armorFactor + card.structure) * factor);
  working.push({ rule: "defensive interaction rating: (armor + structure factors) x defense factor, rounded up to the half point", detail: `(${fmt(armorFactor)} + ${fmt(card.structure)}) x ${fmt(factor)} = ${fmt(dir)}`, cite: AERO_PV_PAGES.errataDefense });
  const defense = tidy(move.value + specials + dir);

  // Step 3: force bonuses and rounding.
  let bonus = 0;
  for (const [code, value] of Object.entries(AERO_PV_FORCE)) {
    if (find(card.specials, code)) {
      bonus += value;
      working.push({ rule: `force bonus: ${code}`, detail: fmt(value), cite: FORCE_CITE });
    }
  }
  const mhq = rating(card.specials, "MHQ");
  if (mhq > 0) {
    bonus += mhq;
    working.push({ rule: "force bonus: MHQ", detail: `rating ${fmt(mhq)}`, cite: FORCE_CITE });
  }
  const subtotal = tidy(offense + defense);
  const value = Math.max(1, roundHalfUp(subtotal + bonus));
  working.push({ rule: "Point Value: offense + defense + force bonuses, rounded normally, at least 1", detail: `${fmt(offense)} + ${fmt(defense)} + ${fmt(bonus)} = ${fmt(subtotal + bonus)} gives ${fmt(value)}`, cite: AERO_PV_PAGES.fighter });
  return { value, offense, defense, subtotal, working, findings };
}

type ArcClasses = AsArc["classes"][keyof AsArc["classes"]];
const sml = (c: ArcClasses): number => (c ? num(c.s) + num(c.m) + num(c.l) : 0);

function largeAero(card: AsCard, thrust: number, working: PvLine[], findings: PvFinding[]): PointValue {
  const cite = AERO_PV_PAGES.large;
  const arcs = card.arcs ?? [];
  if (arcs.length === 0) {
    findings.push({ code: "pv-arcs", message: "A large aerospace unit's Point Value is worked from its arcs, and the card holds none.", cite });
    return { value: null, offense: null, defense: null, subtotal: null, working, findings };
  }
  const aerodyne = card.type === "DA" || (card.type === "SC" && card.move[0]?.mode === "a");
  let offense: number;
  if (aerodyne) {
    const front = arcs.filter((a) => a.name === "Nose" || a.name === "Left Wing" || a.name === "Right Wing");
    const std = front.reduce((sum, a) => sum + sml(a.classes.std) + sml(a.classes.msl), 0);
    const cap = front.reduce((sum, a) => sum + sml(a.classes.cap) + sml(a.classes.scap), 0);
    const sub = tidy(std + cap * AERO_PV_LARGE.capShare.aerodyne);
    offense = sub;
    working.push({ rule: "aerodyne attack sub-total: standard and missile Short, Medium and Long in the Nose and Wing arcs, plus a quarter of the capital and sub-capital", detail: `${fmt(std)} + ${fmt(cap)} x 0.25 = ${fmt(sub)}; the offensive value is the sub-total`, cite });
  } else {
    const std = arcs.reduce((sum, a) => sum + sml(a.classes.std) + sml(a.classes.msl), 0);
    const cap = arcs.reduce((sum, a) => sum + sml(a.classes.cap) + sml(a.classes.scap), 0);
    const sub = tidy(std + cap * AERO_PV_LARGE.capShare.spheroid);
    const divisor = card.type === "JS" || card.type === "SS" ? AERO_PV_LARGE.divisor.jumpship : AERO_PV_LARGE.divisor.warship;
    offense = tidy(sub / divisor);
    working.push({ rule: `spheroid attack sub-total: standard and missile in every arc plus a fifth of the capital and sub-capital, divided by ${fmt(divisor)}`, detail: `(${fmt(std)} + ${fmt(cap)} x 0.2) / ${fmt(divisor)} = ${fmt(offense)}`, cite });
  }
  if (card.specials.some((x) => x.code.startsWith("ART"))) findings.push({ code: "pv-artillery-large", message: "The artillery factor (damage times 4) is in the offensive special table for aerospace units, but the large-craft steps (p. 144) have no offensive special step, so an artillery weapon adds nothing to a large craft's Point Value.", cite });
  const move = movementFactor(thrust);
  working.push({ rule: "movement factor", detail: `${move.detail} = ${fmt(move.value)}`, cite: move.cite });
  const specials = defensiveSpecials(card, working);
  const bar = find(card.specials, "BAR") !== undefined;
  const armorFactor = tidy(card.armor * AERO_PV_ARMOR.large * (bar ? 0.5 : 1));
  working.push({ rule: "armor factor: Armor x 1.5, halved by BAR", detail: `${fmt(card.armor)} x 1.5${bar ? " / 2" : ""} = ${fmt(armorFactor)}`, cite });
  working.push({ rule: "structure factor", detail: fmt(card.structure), cite });
  const thresholdFactor = tidy((card.threshold ?? 0) * (card.size / AERO_PV_LARGE.thresholdSizeDivisor));
  working.push({ rule: "threshold factor: Threshold x half the Size", detail: `${fmt(card.threshold ?? 0)} x ${fmt(card.size / 2)} = ${fmt(thresholdFactor)}`, cite });
  const defense = tidy(move.value + specials + armorFactor + card.structure + thresholdFactor);
  const subtotal = tidy(offense + defense);
  const value = Math.max(1, roundHalfUp(subtotal));
  working.push({ rule: "Point Value: offense + defense, rounded normally, at least 1", detail: `${fmt(offense)} + ${fmt(defense)} = ${fmt(subtotal)} gives ${fmt(value)}`, cite });
  findings.push({ code: "pv-large-errata", message: "The errata v1.6 rewrites the small aerospace defense (a defense factor with a DropShip modifier) but names only the Movement Factor for large craft; we used the printed large-craft steps.", cite: AERO_PV_PAGES.errataThrust });
  findings.push({ code: "pv-published", message: "The published card sets (CAT35AS001, CAT35AS002) print Point Values that differ from the printed steps (66 on the Leopard 3056 card against 68 by the book steps; 121 on the Achilles 3055 card against about 128). We follow the book as printed. MegaMek adds a flat 4 to the Movement Factor and reads the offense differently, which does not reproduce the published figures either (72 for the Leopard).", cite: AERO_PV_PAGES.errataThrust });
  return { value, offense, defense, subtotal, working, findings };
}
