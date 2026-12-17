// An Alpha Strike campaign between its scenarios: the support points, the days and man-hours, what became of every unit and its crew, and the
// repairs, healing, salvage, replacements and training that follow. The rules are the "Expanded Repair and Salvage Rules" of the Alpha Strike
// Companion, pp. 168-179, with errata v1.6; the figures are in data/as-campaign.ts. Pure: the caller gives every 2D6 in, and each step returns
// a new campaign, so the page can undo.
import { AS_EDITION, AS_SKILL_NAMES } from "../data/alpha-strike";
import { AFFILIATIONS, CAMPAIGN_TYPES, CAPITAL_WEAPON_HOURS, CONSUMABLES, CREWS, HEAL_CONDITIONS, HIT_REPAIRS, INFANTRY_HIRE, INITIATIVE_BY_SKILL, REARM, REFUEL, REPAIR_CONDITIONS, SUPPORT_BY_SKILL } from "../data/as-campaign";
import type { AffiliationId, CrewKind, HitId } from "../data/as-campaign";
import { companionCite } from "../data/as-companion";
import type { AsForce, AsSpaPick } from "./as-force";
import { crippled, isAero, isImmobile, newPlayState } from "./as-play";
import type { PlayState } from "./as-play";
import { quirkIds } from "./as-quirks";
import { newTable, withQuirks } from "./as-table";
import type { TableState } from "./as-table";
import { formatSpecial, unitTitle } from "./as-unit";
import type { AsCard, AsDamage, AsSpecial, AsUnit } from "./as-unit";

// ---- The campaign ----------------------------------------------------------------------------------------------------------

export interface CampaignCrew {
  kind: CrewKind;
  skill: number;
  name?: string;
  spas?: AsSpaPick[];
  /** Wounded in action: +1 to its Skill until healed (p. 172). */
  wounded?: boolean;
  /** Days of recovery still to go, once a healing roll has succeeded. */
  recovering?: number;
  /** The last healing roll failed: the next try waits for the next scenario. */
  tried?: boolean;
}

/** The damage a unit carries from one scenario to the next. */
export type Carried = Pick<PlayState, "armor" | "structure" | "crits" | "moveHits" | "engineAfter">;

type ShipHit = "fuel" | "door" | "docking" | "kfBoom" | "kfDrive";
/** One repair activity: one entry of the repair table, however many points or hits it mends (errata v1.6, p. 174). */
export type JobId = "armor" | "structure" | HitId;
type PartialId = "armor" | "structure" | "engine" | "weapon" | "fireControl" | "mp";

export interface CampaignUnit {
  /** Its id in the campaign, and the saved unit it was made from. */
  id: string;
  unitId: string;
  name: string;
  /** The card as the unit left the factory; what partial repairs cost it is in `partial`. */
  card: AsCard;
  clan: boolean;
  quirks: string[];
  crew?: CampaignCrew;
  damage: Carried;
  /** Hits the play state does not count, entered by the player. */
  hits?: Partial<Record<ShipHit, number>>;
  /** Repairs that only half worked (p. 176), by how often. */
  partial?: Partial<Record<PartialId, number>>;
  /** Repairs that failed or half worked since the last scenario: no second try before the next. */
  tried?: JobId[];
  unfueled?: boolean;
  /** What it fired in the last scenario has not been replaced. */
  unarmed?: boolean;
  /** It carries alternate munitions into the next scenario (p. 175; errata v1.6, p. 176). */
  alternate?: boolean;
  /** It took part in the last scenario: training costs a third of what it costs a unit that did not (p. 179). */
  fought?: boolean;
  /** Its Skill has gone up in this Upgrade Sub-Phase already. */
  advanced?: boolean;
  /** Raised from a wreck: it stays home until all its damage is repaired. */
  raised?: boolean;
  /** Only scrap is left of it (p. 174). */
  wreck?: boolean;
}

export type Arrival = { id: string; missions: number } & ({ kind: "unit"; unit: CampaignUnit } | { kind: "crew"; crew: CampaignCrew });

export interface CampaignLog {
  scenario: number;
  text: string;
  cite?: string;
}

export interface AsCampaign {
  schema: 1;
  kind: "as-campaign";
  id: string;
  name: string;
  affiliations: AffiliationId[];
  /** Fighting a defensive campaign, and on its realm's home territory (p. 172). */
  defensive: boolean;
  home: boolean;
  /** The units' design quirks count in repairs and salvage. */
  quirks: boolean;
  sp: number;
  /** Units the force had at the start: each gives 8 man-hours a day (p. 170). */
  startUnits: number;
  /** The average Skill the support staff works at (p. 170). */
  support: number;
  /** Scenarios fought, and where we are in the round. */
  scenario: number;
  stage: "ready" | "battle" | "recovery";
  units: CampaignUnit[];
  /** Crews without a unit. */
  spare: CampaignCrew[];
  arrivals: Arrival[];
  /** The units in the scenario being fought, in the order they stand on the table. */
  deployed: string[];
  days: number;
  hours: number;
  upgrade: boolean;
  /** The campaign has ended and this is its last long recovery (p. 171). */
  closing?: boolean;
  log: CampaignLog[];
}

const at = (page: number | string): string => companionCite(page);
const typeRow = (card: Pick<AsCard, "type">) => CAMPAIGN_TYPES[card.type];
const hasSpecial = (card: AsCard, code: string): boolean => card.specials.some((s) => s.code === code || s.inner?.some((i) => i.code === code));
const plural = (n: number, one: string, many = `${one}s`): string => `${String(n)} ${n === 1 ? one : many}`;
/** A copy without these keys. */
function without<T extends object, K extends keyof T>(value: T, ...keys: K[]): Omit<T, K> {
  const copy = { ...value };
  for (const key of keys) Reflect.deleteProperty(copy, key);
  return copy;
}
const tidy = (n: number): number => Math.round(n * 100) / 100;

/** Whether a unit can be in a campaign: every type but a building, which the book's tables leave out. */
export const campaignable = (unit: Pick<AsUnit, "card">): boolean => typeRow(unit.card) !== undefined;

export const carriedOf = (play: Carried): Carried => ({
  armor: play.armor,
  structure: play.structure,
  crits: { engine: play.crits.engine, fireControl: play.crits.fireControl, weapon: play.crits.weapon, ...(play.crits.thruster ? { thruster: play.crits.thruster } : {}) },
  moveHits: [...play.moveHits],
  ...(play.engineAfter ? { engineAfter: { ...play.engineAfter } } : {}),
});

/** A unit for the campaign from a saved one, undamaged. */
export function campaignUnit(id: string, unit: AsUnit, crew?: CampaignCrew): CampaignUnit {
  return { id, unitId: unit.id, name: unitTitle(unit) || "Unnamed unit", card: structuredClone(unit.card), clan: unit.techBase === "clan", quirks: quirkIds(unit), ...(crew ? { crew } : {}), damage: carriedOf(newPlayState(unit.card)) };
}

// ---- Starting support ------------------------------------------------------------------------------------------------------

/** The affiliations that cannot stand together (p. 169), in plain words. A year is checked where one is given. */
export function affiliationProblems(ids: readonly AffiliationId[], year?: number): string[] {
  const rows = AFFILIATIONS.filter((a) => ids.includes(a.id));
  const out: string[] = [];
  rows.forEach((a, i) => {
    for (const b of rows.slice(i + 1)) if (!a.with.includes(b.id) || !b.with.includes(a.id)) out.push(`${a.name} does not combine with ${b.name}.`);
  });
  if (ids.includes("comstar") && !ids.includes("inner-sphere")) out.push("ComStar or Word of Blake always goes with Inner Sphere.");
  if (year !== undefined && ids.includes("clan") && ids.includes("inner-sphere") && year <= 3050) out.push("Clan with Inner Sphere is for Clans based there after 3050.");
  if (year !== undefined && ids.includes("star-league") && (year < 2570 || year > 2767)) out.push("Star League is for 2570 to 2767.");
  return out;
}

/** The average Skill of the crews, rounded normally; 4 without any. */
export function averageSkillOf(skills: readonly number[]): number {
  if (skills.length === 0) return 4;
  return Math.max(0, Math.min(7, Math.round(skills.reduce((a, b) => a + b, 0) / skills.length)));
}

/** Starting SP (p. 169): each type's allotment, times the average Skill's multiplier, times every affiliation's, rounded normally. */
export function startingSupport(units: readonly { type: string; skill: number }[], affiliations: readonly AffiliationId[]): { base: number; skill: number; times: number; sp: number } {
  const base = units.reduce((sum, u) => sum + (CAMPAIGN_TYPES[u.type]?.start ?? 0), 0);
  const skill = averageSkillOf(units.map((u) => u.skill));
  const times = (SUPPORT_BY_SKILL[skill] ?? 1) * AFFILIATIONS.filter((a) => affiliations.includes(a.id)).reduce((t, a) => t * a.times, 1);
  return { base, skill, times, sp: Math.round(base * times) };
}

/** The Tech Skill target number and its name, from the average Skill (p. 170). */
export function techSupport(skill: number): { name: string; target: number } {
  if (skill >= 5) return { name: "Green", target: 9 };
  if (skill === 4) return { name: "Regular", target: 7 };
  if (skill === 3) return { name: "Veteran", target: 6 };
  return { name: "Elite", target: 5 };
}

export interface CampaignSetup {
  id: string;
  name: string;
  affiliations: AffiliationId[];
  defensive: boolean;
  home: boolean;
  quirks: boolean;
}

/** A campaign from a force and the roster it names: every member whose unit is saved and is not a building. */
export function newCampaign(setup: CampaignSetup, force: Pick<AsForce, "members">, roster: readonly AsUnit[], newId: () => string): AsCampaign {
  const byId = new Map(roster.map((u) => [u.id, u]));
  const units = force.members.flatMap((m) => {
    const unit = byId.get(m.unitId);
    const row = unit && typeRow(unit.card);
    if (!unit || !row) return [];
    return [campaignUnit(newId(), unit, { kind: row.crew, skill: m.skill, ...(m.pilot ? { name: m.pilot } : {}), ...(m.spas?.length ? { spas: structuredClone(m.spas) } : {}) })];
  });
  const start = startingSupport(units.map((u) => ({ type: u.card.type, skill: u.crew?.skill ?? 4 })), setup.affiliations);
  return {
    schema: 1,
    kind: "as-campaign",
    ...setup,
    name: setup.name.trim() || "New campaign",
    sp: start.sp,
    startUnits: units.length,
    support: start.skill,
    scenario: 0,
    stage: "ready",
    units,
    spare: [],
    arrivals: [],
    deployed: [],
    days: 0,
    hours: 0,
    upgrade: false,
    log: [{ scenario: 0, text: `The campaign begins with ${plural(units.length, "unit")} and ${String(start.sp)} SP: ${String(start.base)} for the units, times ${String(tidy(start.times))} for Skill and affiliation.`, cite: at(169) }],
  };
}

export const manHoursADay = (c: Pick<AsCampaign, "startUnits">): number => 8 * c.startUnits;

// ---- A unit's state --------------------------------------------------------------------------------------------------------

const lessDamage = (d: AsDamage, by: number): AsDamage => (d === null || by <= 0 ? d : { value: d.minimal ? 0 : Math.max(0, d.value - by) });
const lessText = (v: string, by: number): string => (/^\d+\*?$/.test(v) && by > 0 ? String(v.endsWith("*") ? 0 : Math.max(0, Number.parseInt(v, 10) - by)) : v);
const consumable = (code: string): boolean => CONSUMABLES.includes(code) || /^ART[A-Z0-9]*$/.test(code);

/** Anything on the card that uses ammunition (p. 176), in its turret too. */
export const usesAmmo = (card: AsCard): boolean => card.specials.some((s) => consumable(s.code) || s.inner?.some((i) => consumable(i.code)) === true) || (card.arcs?.some((a) => a.classes.msl !== undefined || a.specials?.some((s) => consumable(s.code))) ?? false);

/** An aerospace unit, an airship or fixed-wing support vehicle, or a unit with EE or FC (p. 176). */
export const usesFuel = (card: AsCard): boolean => isAero(card) || ["JS", "WS", "SS"].includes(card.type) || card.move.some((m) => ["a", "p", "k", "i"].includes(m.mode)) || hasSpecial(card, "EE") || hasSpecial(card, "FC");

/** The card the unit fights with now: partial repairs (p. 176) and a missed rearming (errata v1.6, p. 176) taken off it. */
export function cardNow(unit: Pick<CampaignUnit, "card" | "partial" | "unarmed">): AsCard {
  const p = unit.partial ?? {};
  const dry = unit.unarmed === true;
  const mp = 2 * (p.mp ?? 0);
  const less = (p.engine ?? 0) + (p.weapon ?? 0) + (dry && !hasSpecial(unit.card, "ENE") ? 1 : 0);
  if (!dry && less === 0 && mp === 0 && !p.armor && !p.structure) return unit.card;
  const special = (s: AsSpecial): AsSpecial[] => {
    if (dry && consumable(s.code)) return [];
    if (s.code !== "TUR" && s.code !== "REAR") return [s];
    const values = s.values.map((v) => lessText(v, less));
    const inner = s.inner?.flatMap(special);
    const next: AsSpecial = { ...s, values, ...(inner ? { inner } : {}) };
    return [{ ...next, raw: formatSpecial(next) }];
  };
  const { damage } = unit.card;
  return {
    ...unit.card,
    armor: Math.max(0, unit.card.armor - (p.armor ?? 0)),
    structure: Math.max(1, unit.card.structure - (p.structure ?? 0)),
    move: unit.card.move.map((m) => (mp === 0 || m.inches <= 2 ? m : { ...m, inches: Math.max(2, m.inches - (m.mode === "a" || m.mode === "p" ? mp / 2 : mp)) })),
    damage: { s: lessDamage(damage.s, less), m: lessDamage(damage.m, less), l: lessDamage(damage.l, less), ...(damage.e === undefined ? {} : { e: lessDamage(damage.e, less) }) },
    specials: unit.card.specials.flatMap(special),
  };
}

/** The unit's play state as it goes onto the table: fresh, with the damage it still carries. */
export function playNow(unit: CampaignUnit): PlayState {
  const card = cardNow(unit);
  return { ...newPlayState(card), ...structuredClone(unit.damage), armor: Math.min(card.armor, unit.damage.armor), structure: Math.min(card.structure, unit.damage.structure) };
}

export const engineLimit = (card: Pick<AsCard, "type">): number => (["SC", "DS", "DA", "JS", "WS", "SS"].includes(card.type) ? 3 : 2);

const missing = (unit: CampaignUnit, what: "armor" | "structure"): number => Math.max(0, unit.card[what] - unit.damage[what]);
const hitCount = (unit: CampaignUnit, id: HitId): number => {
  if (id === "mp") return unit.damage.moveHits.length;
  if (id === "engine" || id === "fireControl" || id === "weapon") return unit.damage.crits[id];
  if (id === "thruster") return unit.damage.crits.thruster ?? 0;
  return unit.hits?.[id] ?? 0;
};

/** Damage still to mend, apart from what a partial repair has cost it for good. */
export const damaged = (unit: CampaignUnit): boolean => {
  const card = cardNow({ card: unit.card, partial: unit.partial });
  return unit.damage.armor < card.armor || unit.damage.structure < card.structure || (Object.keys(HIT_REPAIRS) as HitId[]).some((id) => hitCount(unit, id) > 0);
};

/** Why the unit cannot go into the next scenario, or null (pp. 174, 176). */
export function grounded(unit: CampaignUnit): string | null {
  if (unit.wreck) return "only scrap is left of it";
  if (!unit.crew) return "it has no crew";
  if (unit.raised && damaged(unit)) return "a salvaged wreck fights again only once all its damage is repaired";
  if (unit.card.structure <= 0) return "its card has no structure: fill it in on the unit's page before you start a campaign";
  if (unit.damage.structure <= 0) return "it has no structure left";
  if (unit.unfueled) return "it has not been refueled";
  if (unit.damage.crits.engine >= engineLimit(unit.card)) return "its engine is gone";
  const card = cardNow(unit);
  if (card.move.some((m) => m.inches > 0) && isImmobile(playNow(unit), card)) return "it cannot move";
  return null;
}

/** The Skill a crew fights with: 1 worse while wounded (p. 172). */
export const skillNow = (crew: Pick<CampaignCrew, "skill" | "wounded">): number => crew.skill + (crew.wounded ? 1 : 0);

/** A Fire Control Hit that was only half repaired adds 1 to every attack in the next scenario (p. 177). */
export const toHitNote = (unit: CampaignUnit): string | null => ((unit.partial?.fireControl ?? 0) > 0 ? "+1 to hit with every attack: its fire control was only partly repaired" : null);

// ---- To the table and back -------------------------------------------------------------------------------------------------

/** The id of the force the campaign keeps for its scenarios; the table is saved under the same id. */
export const campaignForceId = (c: Pick<AsCampaign, "id">): string => `campaign-${c.id}`;

/** The force and the table of the scenario about to be fought: the chosen units, their crews' Skills now, and the damage they carry. */
export function fieldForce(c: AsCampaign, ids: readonly string[], roster: readonly AsUnit[]): { campaign: AsCampaign; force: AsForce; table: TableState } {
  const units = ids.flatMap((id) => c.units.filter((u) => u.id === id && grounded(u) === null));
  const id = campaignForceId(c);
  const scenario = c.scenario + 1;
  const own = new Map(roster.map((u) => [u.id, u.card]));
  const cards = units.map(cardNow);
  const members = units.map((u) => {
    const notes = [u.crew?.wounded ? "wounded, +1 in its Skill" : "", toHitNote(u) ? "+1 to hit, fire control" : ""].filter(Boolean).join("; ");
    const pilot = [u.crew?.name ?? "", notes ? `(${notes})` : ""].filter(Boolean).join(" ");
    return { unitId: u.unitId, skill: u.crew ? skillNow(u.crew) : 4, ...(pilot ? { pilot } : {}), ...(u.crew?.spas ? { spas: structuredClone(u.crew.spas) } : {}) };
  });
  const base = newTable(id, cards);
  const table: TableState = {
    ...base,
    units: base.units.map((entry, i) => {
      const unit = units[i];
      const card = cards[i];
      if (!unit || !card) return entry;
      const same = JSON.stringify(own.get(unit.unitId)) === JSON.stringify(card);
      return { ...entry, play: playNow(unit), ...(same ? {} : { mode: { card, name: "campaign card" } }) };
    }),
  };
  return {
    campaign: { ...c, stage: "battle", deployed: units.map((u) => u.id), log: [...c.log, { scenario, text: `Scenario ${String(scenario)}: ${plural(units.length, "unit")} in the field.` }] },
    force: { schema: 1, kind: "as-force", id, editionId: AS_EDITION.id, name: `${c.name}: scenario ${String(scenario)}`, members },
    table: withQuirks(table, units.map((u) => u.quirks), c.quirks),
  };
}

/** How a unit ended the scenario: working, left crippled or abandoned on the field, or destroyed. */
export type UnitEnd = "working" | "fallen" | "destroyed";

export interface UnitReport {
  end: UnitEnd;
  damage: Carried;
  crewHits: number;
  ammoHit?: boolean;
  fuelHit?: boolean;
  /** It crashed, or was destroyed in the air. */
  crashed?: boolean;
  /** Its last structure went to artillery, bombs, fire, orbital fire or another area attack. */
  area?: boolean;
  /** Destroyed underwater or in vacuum. */
  drowned?: boolean;
}

/** What the table says became of a unit; the player corrects it. Without a table state it stands as it went in. */
export function reportOf(unit: CampaignUnit, play?: PlayState): UnitReport {
  if (!play) return { end: "working", damage: structuredClone(unit.damage), crewHits: 0 };
  const card = cardNow(unit);
  const down = !play.escaped && (play.abandoned === true || play.dead === true || crippled({ ...play, heat: 0 }, card, "asce"));
  return { end: play.destroyed ? "destroyed" : down ? "fallen" : "working", damage: carriedOf(play), crewHits: (play.crits.crew ?? 0) + (play.stunned ? 1 : 0) };
}

export interface EnemySalvage {
  unit: AsUnit;
  report: UnitReport;
}

export type Outcome = "victory" | "draw" | "defeat" | "wiped-out";
export const OUTCOMES: readonly { id: Outcome; label: string; initiative: number }[] = [
  { id: "victory", label: "Victory", initiative: 4 },
  { id: "draw", label: "Draw (one side at 90 to 110 percent of the other's score)", initiative: 0 },
  { id: "defeat", label: "Defeat, with survivors", initiative: -2 },
  { id: "wiped-out", label: "Defeat, with no survivors", initiative: -4 },
];

/** Campaign Initiative (p. 172): every term that counts for our side. Roll 2D6, add these, and the higher side sets the days. */
export function initiativeTerms(c: AsCampaign, outcome: Outcome): { label: string; value: number }[] {
  const units = c.units.filter((u) => !u.wreck && u.damage.structure > 0);
  const any = (test: (card: AsCard) => boolean): boolean => units.some((u) => test(u.card));
  const skill = averageSkillOf(c.units.flatMap((u) => (u.crew ? [u.crew.skill] : [])));
  const all: [string, number, boolean][] = [
    [`${AS_SKILL_NAMES[skill] ?? "Regular"} force`, INITIATIVE_BY_SKILL[skill] ?? 0, true],
    ["artillery support", 2, any((card) => card.specials.some((s) => /^ART[A-Z0-9]*$/.test(s.code)))],
    ["combat air support", 3, any((card) => ["AF", "CF", "SC"].includes(card.type) || (card.type === "CV" && card.move[0]?.mode === "v"))],
    ["a mobile headquarters (MHQ)", 2, any((card) => hasSpecial(card, "MHQ"))],
    ["DropShips", 2, any((card) => card.type === "DS" || card.type === "DA")],
    ["JumpShips", 3, any((card) => card.type === "JS")],
    ["WarShips", 5, any((card) => card.type === "WS")],
    ["a defensive campaign", 2, c.defensive],
    ["home territory", 2, c.home],
    [OUTCOMES.find((o) => o.id === outcome)?.label.split(" (")[0]?.toLowerCase() ?? outcome, OUTCOMES.find((o) => o.id === outcome)?.initiative ?? 0, true],
    ["a MASH", 2, any((card) => hasSpecial(card, "MASH"))],
    ["a Mobile Field Base (MFB)", 3, any((card) => hasSpecial(card, "MFB"))],
  ];
  return all.filter(([, value, on]) => on && value !== 0).map(([label, value]) => ({ label, value }));
}

/** Days to the next mission against a side nobody plays (p. 171): 3D6, and every 6 adds another die. */
export function daysAgainstNobody(die: () => number): { dice: number[]; days: number } {
  const dice: number[] = [];
  let left = 3;
  while (left > 0 && dice.length < 60) {
    const d = die();
    dice.push(d);
    left += d === 6 ? 0 : -1;
  }
  return { dice, days: dice.reduce((a, b) => a + b, 0) };
}

/** Whether this side gets an Upgrade Sub-Phase (p. 171): from 21 days both do; from 14 the initiative's winner, or a defender at home. */
export const upgradeAllowed = (days: number, won: boolean, defendsHome: boolean): boolean => days >= 21 || (days >= 14 && (won || defendsHome));

const halves = (lost: number, whole: number): number => (whole <= 0 || lost <= 0 ? 0 : Math.ceil((2 * Math.min(lost, whole)) / whole));

/** The target number of a Pilot and Crew Diagnostic roll, with its parts (p. 173). */
export function crewDiagnostic(unit: CampaignUnit, report: UnitReport): { label: string; value: number }[] {
  const card = cardNow(unit);
  const gone = report.end === "destroyed";
  const armor = halves(card.armor - report.damage.armor, card.armor);
  const structure = 2 * halves(card.structure - report.damage.structure, card.structure);
  const parts: [string, number][] = [
    ["Skill", unit.crew?.skill ?? 4],
    ["unit type", typeRow(unit.card)?.diagnostic ?? 0],
    ["destroyed", gone ? 2 : 0],
    ["armor lost", armor],
    ["structure lost", structure],
    ["already wounded", unit.crew?.wounded ? 2 : 0],
    ["crashed", report.crashed ? 4 : 0],
    ["crew hits", 2 * report.crewHits],
    ["Ammo Hit", report.ammoHit ? 3 : 0],
    ["Fuel Hit", report.fuelHit ? 1 : 0],
    ["area attack", gone && report.area ? 2 : 0],
    ["underwater or in vacuum", gone && report.drowned ? 2 : 0],
  ];
  return parts.filter(([label, value], i) => i === 0 || label === "unit type" || value !== 0).map(([label, value]) => ({ label, value }));
}

/** Unharmed on the target or better, wounded by a miss of 1 to 4, killed by 5 or more (p. 172). */
export const crewFate = (roll: number, target: number): "unharmed" | "wounded" | "killed" => (roll >= target ? "unharmed" : target - roll <= 4 ? "wounded" : "killed");

/** Why a destroyed unit can never be salvaged (p. 173, errata v1.6), or null. */
export function beyondSalvage(card: AsCard, report: UnitReport): string | null {
  if (card.type === "CI") return "conventional infantry leaves nothing to salvage";
  if (report.crashed && typeRow(card) && (isAero(card) || ["JS", "WS", "SS"].includes(card.type))) return "an aerospace unit lost in the air or in a crash cannot be salvaged";
  if ((report.ammoHit || report.fuelHit) && !["CASE", "CASEII", "CASEP"].some((code) => hasSpecial(card, code))) return "an Ammo or Fuel Hit without CASE leaves nothing to salvage";
  if (report.area) return "an area attack took its last structure";
  return null;
}

const quirkOn = (c: Pick<AsCampaign, "quirks">, unit: Pick<CampaignUnit, "quirks">, id: string): boolean => c.quirks && unit.quirks.includes(id);

/** What its quirks add to the salvage roll (p. 173; quirks pp. 62-66). */
export const salvageModifier = (c: Pick<AsCampaign, "quirks">, unit: Pick<CampaignUnit, "quirks">): number =>
  (quirkOn(c, unit, "easy-to-maintain") ? -1 : 0) + (quirkOn(c, unit, "difficult-to-maintain") ? 1 : 0) + (quirkOn(c, unit, "obsolete") ? 2 : 0);

export interface ScenarioEnd {
  outcome: Outcome;
  /** We hold the field: what lies on it, ours and theirs, is ours to salvage. */
  field: boolean;
  days: number;
  /** We won the Campaign Initiative. */
  won: boolean;
  reports: Readonly<Record<string, UnitReport>>;
  enemies: readonly EnemySalvage[];
}

/** The Post-Mission Sub-Phase (pp. 171-174): the crews' and the wrecks' rolls, what came home, and the days and man-hours for the work ahead. */
export function endScenario(c: AsCampaign, end: ScenarioEnd, roll: () => number, newId: () => string): AsCampaign {
  const scenario = c.scenario + 1;
  const log: CampaignLog[] = [];
  const say = (text: string, page?: number | string) => log.push({ scenario, text, ...(page === undefined ? {} : { cite: at(page) }) });
  const days = Math.max(0.5, Math.min(30, end.days || 0.5));
  const support = techSupport(c.support);
  const spare: CampaignCrew[] = c.spare.map((crew) => recover(crew, days));
  const units: CampaignUnit[] = [];
  say(`Scenario ${String(scenario)} ends: ${OUTCOMES.find((o) => o.id === end.outcome)?.label.split(" (")[0]?.toLowerCase() ?? ""}${end.field ? ", and the field is ours" : ", and the field is theirs"}. ${plural(days, "day")} to the next.`, 171);

  /** The wreck's roll: repairable, scrap, or nothing. */
  const raise = (unit: CampaignUnit, report: UnitReport): CampaignUnit | null => {
    const never = beyondSalvage(unit.card, report);
    if (never) {
      say(`${unit.name} is lost: ${never}.`, 173);
      return null;
    }
    if (days <= 1) {
      say(`${unit.name} is lost: a day or less is too short to recover a destroyed unit.`, 171);
      return null;
    }
    const target = support.target + salvageModifier(c, unit);
    const value = roll();
    const over = value - target;
    const what = over >= 2 ? "it can be repaired" : over >= 0 ? "only scrap is left" : "nothing is worth keeping";
    say(`Salvage of ${unit.name}: ${String(value)} against ${String(target)}, ${what}.`, 174);
    if (over < 0) return null;
    return over >= 2 ? { ...unit, raised: true } : { ...unit, wreck: true };
  };

  for (const before of c.units) {
    const took = c.deployed.includes(before.id);
    let unit: CampaignUnit = { ...without(before, "tried", "advanced", "fought"), ...(before.crew ? { crew: recover(before.crew, days) } : {}) };
    if (!took) {
      units.push(unit);
      continue;
    }
    const report = end.reports[before.id] ?? reportOf(before);
    const lostArmor = report.damage.armor < before.damage.armor || report.damage.structure < before.damage.structure;
    const hurt = report.end === "destroyed" || lostArmor || report.crewHits > 0 || report.ammoHit === true || report.fuelHit === true || report.crashed === true || JSON.stringify(carriedOf(report.damage)) !== JSON.stringify(carriedOf(before.damage));
    if (report.end !== "working" && !end.field) {
      say(`${before.name} is left on a field the enemy holds: unit and crew are lost.`, 172);
      continue;
    }
    let crew = unit.crew;
    if (hurt && crew) {
      const target = crewDiagnostic(before, report).reduce((sum, p) => sum + p.value, 0);
      const value = roll();
      const fate = crewFate(value, target);
      say(`Crew of ${before.name}: ${String(value)} against ${String(target)}, ${fate === "unharmed" ? "no new injuries" : fate}.`, 173);
      if (fate === "killed") crew = undefined;
      else if (fate === "wounded") {
        crew = { ...without(crew, "recovering", "tried"), wounded: true };
      }
    }
    const body = without(unit, "crew", "alternate");
    const partial = without(body.partial ?? {}, "fireControl");
    unit = {
      ...body,
      partial,
      damage: carriedOf(report.damage),
      ...(report.fuelHit ? { hits: { ...(body.hits ?? {}), fuel: (body.hits?.fuel ?? 0) + 1 } } : {}),
      ...(crew ? { crew } : {}),
      fought: true,
      ...(usesFuel(body.card) ? { unfueled: true } : {}),
      ...(usesAmmo(body.card) ? { unarmed: true } : {}),
    };
    if (report.end !== "destroyed") {
      units.push(unit);
      continue;
    }
    if (unit.card.type === "CI") {
      if (crew) units.push(unit);
      else say(`${unit.name} is wiped out.`, 174);
      continue;
    }
    const left = raise(unit, report);
    if (crew && (left === null || left.wreck)) {
      spare.push(crew);
      if (left) units.push(without(left, "crew"));
    } else if (left) units.push(left);
  }

  if (end.field) {
    for (const enemy of end.enemies) {
      const taken: CampaignUnit = { ...campaignUnit(newId(), enemy.unit), damage: carriedOf(enemy.report.damage), ...(usesFuel(enemy.unit.card) ? { unfueled: true } : {}), ...(usesAmmo(enemy.unit.card) ? { unarmed: true } : {}) };
      if (enemy.report.end !== "destroyed") {
        if (taken.card.type === "CI") continue;
        say(`${taken.name} is captured on the field.`, 173);
        units.push(taken);
        continue;
      }
      const left = raise(taken, enemy.report);
      if (left) units.push(left);
    }
  }

  let arrivals = c.arrivals;
  if (end.outcome === "defeat" || end.outcome === "wiped-out") {
    if (arrivals.length > 0) say(`The defeat turns back ${plural(arrivals.length, "replacement")} still on the way.`, 179);
    arrivals = [];
  } else {
    arrivals = c.arrivals.map((a) => ({ ...a, missions: a.missions - 1 }));
    for (const a of arrivals.filter((x) => x.missions <= 0)) {
      if (a.kind === "unit") units.push(a.unit);
      else spare.push(a.crew);
      say(`${a.kind === "unit" ? a.unit.name : `A new ${CREWS[a.crew.kind].name.toLowerCase()}`} arrives.`, 179);
    }
    arrivals = arrivals.filter((a) => a.missions > 0);
  }
  return { ...c, scenario, stage: "recovery", units, spare, arrivals, deployed: [], days, hours: days * manHoursADay(c), upgrade: upgradeAllowed(days, end.won, c.defensive && c.home), log: [...c.log, ...log] };
}

/** Days go by: a crew in recovery comes back when its time is up (p. 177). Another healing try is open again. */
function recover(crew: CampaignCrew, days: number): CampaignCrew {
  const rest = without(crew, "tried");
  if (rest.recovering === undefined) return rest;
  const left = rest.recovering - days;
  if (left > 0) return { ...rest, recovering: left };
  return without(rest, "wounded", "recovering");
}

// ---- Repairs ---------------------------------------------------------------------------------------------------------------

export interface Job {
  id: JobId;
  label: string;
  sp: number;
  hours: number;
  modifier: number;
  target: number;
  /** Tried since the last scenario: it waits for the next. */
  tried: boolean;
}

/** What works on this unit's repairs: its own design and quirks, and a Mobile Field Base in the force. */
export function repairConditions(c: AsCampaign, unit: CampaignUnit): (keyof typeof REPAIR_CONDITIONS)[] {
  const out: (keyof typeof REPAIR_CONDITIONS)[] = [];
  if (hasSpecial(unit.card, "OMNI")) out.push("omni");
  if (c.units.some((u) => hasSpecial(u.card, "MFB") && grounded(u) === null)) out.push("mfb");
  for (const id of ["easy-to-maintain", "modular-weapons", "difficult-to-maintain", "illegal-design", "obsolete"] as const) if (quirkOn(c, unit, id)) out.push(id);
  return out;
}

/** Everything there is to repair on a unit, with its cost (p. 175). Percentages add up on the base figure; time never falls below a tenth of it. */
export function repairJobs(c: AsCampaign, unit: CampaignUnit): Job[] {
  const row = typeRow(unit.card);
  if (!row || unit.wreck || unit.card.type === "CI") return [];
  const on = repairConditions(c, unit).map((id) => REPAIR_CONDITIONS[id]);
  const percent = (key: "sp" | "time"): number => 1 + on.reduce((sum, x) => sum + x[key], 0) / 100;
  const modifier = on.reduce((sum, x) => sum + x.modifier, 0);
  const job = (id: JobId, label: string, count: number, [sp, mod, hours]: readonly [number, number, number]): Job[] =>
    count <= 0
      ? []
      : [{ id, label, sp: Math.max(0, Math.round(count * sp * percent("sp"))), hours: tidy(count * hours * Math.max(0.1, percent("time"))), modifier: mod + modifier, target: techSupport(c.support).target + mod + modifier, tried: unit.tried?.includes(id) === true }];
  const armor = missing(unit, "armor");
  const structure = missing(unit, "structure");
  const capital = ["JS", "WS", "SS"].includes(unit.card.type) || unit.card.arcs?.some((a) => a.classes.cap !== undefined || a.classes.scap !== undefined) === true;
  return [
    ...job("armor", `armor, ${plural(armor, "point")}`, armor, row.armor),
    ...job("structure", `structure, ${plural(structure, "point")}`, structure, row.structure),
    ...(Object.keys(HIT_REPAIRS) as HitId[]).flatMap((id) => {
      const r = HIT_REPAIRS[id];
      const half = id === "engine" || id === "weapon" || id === "mp" ? (unit.partial?.[id] ?? 0) : 0;
      const count = hitCount(unit, id) + half;
      return job(id, `${r.name}${count > 1 ? `, ${String(count)} times` : ""}`, count, [r.sp, r.modifier, id === "weapon" && capital ? CAPITAL_WEAPON_HOURS : r.hours]);
    }),
  ];
}

export const repairTotal = (c: AsCampaign, unit: CampaignUnit): { sp: number; hours: number } => repairJobs(c, unit).reduce((sum, j) => ({ sp: sum.sp + j.sp, hours: tidy(sum.hours + j.hours) }), { sp: 0, hours: 0 });

const change = (c: AsCampaign, id: string, to: (u: CampaignUnit) => CampaignUnit): AsCampaign => ({ ...c, units: c.units.map((u) => (u.id === id ? to(u) : u)) });
const note = (c: AsCampaign, text: string, page?: number | string): AsCampaign => ({ ...c, log: [...c.log, { scenario: c.scenario, text, ...(page === undefined ? {} : { cite: at(page) }) }] });
const pay = (c: AsCampaign, sp: number, hours = 0): AsCampaign => ({ ...c, sp: c.sp - sp, hours: tidy(c.hours - hours) });

/** Why this much work cannot be paid for now, or null. */
export function cannotPay(c: AsCampaign, sp: number, hours = 0): string | null {
  if (c.stage !== "recovery") return "Support points are spent after a scenario, in the recovery.";
  if (c.sp < sp) return `It costs ${String(sp)} SP and there are ${String(c.sp)}.`;
  if (c.hours < hours) return `It takes ${String(hours)} man-hours and there are ${String(c.hours)}.`;
  return null;
}

function mended(unit: CampaignUnit, id: JobId): CampaignUnit {
  const partial = { ...(unit.partial ?? {}) };
  if (id === "armor" || id === "structure") {
    Reflect.deleteProperty(partial, id);
    return { ...unit, partial, damage: { ...unit.damage, [id]: unit.card[id] } };
  }
  if (id === "engine" || id === "weapon" || id === "mp" || id === "fireControl") Reflect.deleteProperty(partial, id);
  if (id === "mp") return { ...unit, partial, damage: without({ ...unit.damage, moveHits: [] }, "engineAfter") };
  if (id === "engine" || id === "fireControl" || id === "weapon" || id === "thruster") {
    const damage: Carried = { ...unit.damage, crits: { ...unit.damage.crits, [id]: 0 } };
    return { ...unit, partial, damage: id === "fireControl" || id === "thruster" ? damage : without(damage, "engineAfter") };
  }
  return { ...unit, partial, hits: without(unit.hits ?? {}, id) };
}

/** One repair activity (pp. 174-177): paid first, then 2D6 against its target. Short by 1 is a partial success, by more a failure. */
export function repair(c: AsCampaign, unitId: string, id: JobId, roll: number): AsCampaign {
  const unit = c.units.find((u) => u.id === unitId);
  const job = unit && repairJobs(c, unit).find((j) => j.id === id);
  if (!unit || !job || job.tried || cannotPay(c, job.sp, job.hours)) return c;
  const paid = pay(c, job.sp, job.hours);
  const line = `Repair of ${unit.name}, ${job.label}: ${String(roll)} against ${String(job.target)} for ${String(job.sp)} SP and ${String(job.hours)} man-hours, `;
  if (roll === 2 && quirkOn(c, unit, "illegal-design")) {
    return note({ ...paid, units: paid.units.filter((u) => u.id !== unitId), spare: unit.crew ? [...paid.spare, unit.crew] : paid.spare }, `${line}a natural 2 on an illegal design: the unit is destroyed for good.`, 65);
  }
  if (roll >= job.target) return note(change(paid, unitId, (u) => settled(mended(u, id))), `${line}done.`, 174);
  const tried = [...(unit.tried ?? []), id];
  if (roll < job.target - 1) return note(change(paid, unitId, (u) => ({ ...u, tried })), `${line}it fails. The next try waits for the next scenario.`, 176);
  // A partial success.
  const lost = (u: CampaignUnit, key: PartialId): CampaignUnit => ({ ...u, tried, partial: { ...(u.partial ?? {}), [key]: 1 } });
  if (id === "armor" || id === "structure") {
    return note(
      change(paid, unitId, (u) => {
        const next = lost(mended(u, id), id);
        return settled({ ...next, damage: { ...next.damage, [id]: cardNow(next)[id] } });
      }),
      `${line}a partial success: its highest ${id} is 1 less.`,
      176,
    );
  }
  if (id === "engine" || id === "weapon") return note(change(paid, unitId, (u) => settled(lost(mended(u, id), id))), `${line}a partial success: 1 less damage at every range.`, 176);
  if (id === "mp") return note(change(paid, unitId, (u) => settled(lost(mended(u, id), "mp"))), `${line}a partial success: 2" (or 1 Thrust) less Move.`, 177);
  if (id === "fireControl") return note(change(paid, unitId, (u) => settled(lost(mended(u, id), "fireControl"))), `${line}a partial success: +1 to hit in the next scenario.`, 177);
  if (paid.sp < job.sp) return note(change(paid, unitId, (u) => ({ ...u, tried })), `${line}a partial success would cost as much SP again, and it is not there.`, 177);
  return note(change(pay(paid, job.sp), unitId, (u) => settled(mended(u, id))), `${line}done, for twice the SP.`, 177);
}

const settled = (u: CampaignUnit): CampaignUnit => (u.raised && !damaged(u) ? without(u, "raised") : u);

/** The unit's damage put right by hand: a scenario played off the app, or a hit only the player saw. */
export function correctDamage(c: AsCampaign, unitId: string, to: { armor: number; structure: number; hits: Partial<Record<HitId, number>> }): AsCampaign {
  const n = (v: number | undefined, max = 99): number => Math.max(0, Math.min(max, Math.trunc(v ?? 0) || 0));
  return change(c, unitId, (u) => {
    const card = cardNow({ card: u.card, partial: u.partial });
    const thruster = n(to.hits.thruster, 9);
    const moves = n(to.hits.mp, 9);
    const hits: CampaignUnit["hits"] = {};
    for (const id of ["fuel", "door", "docking", "kfBoom", "kfDrive"] as const) if (n(to.hits[id], 9) > 0) hits[id] = n(to.hits[id], 9);
    return {
      ...u,
      hits,
      damage: {
        armor: n(to.armor, card.armor),
        structure: n(to.structure, card.structure),
        crits: { engine: n(to.hits.engine, 9), fireControl: n(to.hits.fireControl, 9), weapon: n(to.hits.weapon, 9), ...(thruster > 0 ? { thruster } : {}) },
        moveHits: [...u.damage.moveHits.slice(0, moves), ...Array.from({ length: Math.max(0, moves - u.damage.moveHits.length) }, () => "mp" as const)],
      },
    };
  });
}

export const hitsOf = (unit: CampaignUnit): Partial<Record<HitId, number>> => Object.fromEntries((Object.keys(HIT_REPAIRS) as HitId[]).map((id) => [id, hitCount(unit, id)]));

/** Refueling never fails (p. 176). */
export function refuel(c: AsCampaign, unitId: string): AsCampaign {
  const unit = c.units.find((u) => u.id === unitId);
  if (!unit?.unfueled || cannotPay(c, REFUEL.sp, REFUEL.hours)) return c;
  return note(change(pay(c, REFUEL.sp, REFUEL.hours), unitId, (u) => without(u, "unfueled")), `${unit.name} is refueled.`, 176);
}

/** Rearming with standard or alternate ammunition never fails (p. 176). */
export function rearm(c: AsCampaign, unitId: string, with_: "standard" | "alternate"): AsCampaign {
  const unit = c.units.find((u) => u.id === unitId);
  const cost = REARM[with_];
  if (!unit?.unarmed || cannotPay(c, cost.sp, cost.hours)) return c;
  return note(change(pay(c, cost.sp, cost.hours), unitId, (u) => ({ ...without(u, "unarmed"), ...(with_ === "alternate" ? { alternate: true } : {}) })), `${unit.name} is rearmed${with_ === "alternate" ? " with alternate munitions" : ""}.`, 176);
}

// ---- Healing ---------------------------------------------------------------------------------------------------------------

export interface Healing {
  sp: number;
  hours: number;
  days: number;
  target: number;
}

/** What healing this crew costs (p. 176). `unit` is absent for a crew without one. */
export function healing(c: AsCampaign, crew: CampaignCrew, unit?: CampaignUnit): Healing {
  const row = CREWS[crew.kind];
  const on = [
    ...(c.units.some((u) => hasSpecial(u.card, "MASH") && grounded(u) === null) ? [HEAL_CONDITIONS.mash] : []),
    ...(c.defensive && c.home ? [HEAL_CONDITIONS.home] : []),
    ...(c.affiliations.includes("clan") || c.affiliations.includes("star-league") ? [HEAL_CONDITIONS.medicine] : []),
  ];
  const crewSize = Number.parseInt(unit?.card.specials.find((s) => s.code === "CRW")?.values[0] ?? "1", 10) || 1;
  const lost = unit ? { structure: missing(unit, "structure"), damage: missing(unit, "armor") + missing(unit, "structure") } : { structure: 1, damage: 1 };
  // A wounded squad with no structure lost still costs one point's worth: the table counts points only.
  const count = row.per === "unit" ? 1 : row.per === "crew" ? Math.max(1, crewSize) : Math.max(1, lost[row.per]);
  const times = (key: "sp" | "time"): number => Math.max(0.1, 1 + on.reduce((sum, x) => sum + x[key], 0) / 100);
  return {
    sp: Math.max(0, Math.round(row.heal * count * Math.max(0, 1 + on.reduce((sum, x) => sum + x.sp, 0) / 100))),
    hours: tidy(row.hours * times("time")),
    days: tidy(row.days * times("time")),
    target: techSupport(c.support).target + row.modifier + on.reduce((sum, x) => sum + x.modifier, 0),
  };
}

/** A wounded crew not yet in recovery, or an infantry unit with losses (a wounded or unharmed one may heal, p. 174). */
export const needsHealing = (crew: CampaignCrew | undefined, unit?: CampaignUnit): boolean =>
  crew !== undefined && crew.recovering === undefined && (crew.wounded === true || (unit?.card.type === "CI" && damaged(unit)));

/** Healing (p. 177): paid first, then 2D6; a success starts the recovery, which takes its days however many work on it. `who` is a unit's id, or the place of a crew without a unit. */
export function heal(c: AsCampaign, who: string | number, roll: number): AsCampaign {
  const unit = typeof who === "string" ? c.units.find((u) => u.id === who) : undefined;
  const crew = typeof who === "string" ? unit?.crew : c.spare[who];
  if (!crew || crew.tried || !needsHealing(crew, unit)) return c;
  const cost = healing(c, crew, unit);
  if (cannotPay(c, cost.sp, cost.hours)) return c;
  const good = roll >= cost.target;
  const whole = good && cost.days <= c.days;
  const well = without(crew, "wounded");
  const next: CampaignCrew = !good ? { ...crew, tried: true } : whole ? well : { ...crew, wounded: true, recovering: tidy(cost.days - c.days) };
  const name = unit ? unit.name : (crew.name ?? CREWS[crew.kind].name);
  const paid = pay(c, cost.sp, cost.hours);
  const put =
    typeof who === "number"
      ? { ...paid, spare: paid.spare.map((x, i) => (i === who ? next : x)) }
      : change(paid, who, (u) => ({ ...u, crew: next, ...(good && u.card.type === "CI" ? { damage: carriedOf(newPlayState(u.card)) } : {}) }));
  return note(put, `Healing for ${name}: ${String(roll)} against ${String(cost.target)}, ${!good ? "no better. The next try waits for the next scenario" : whole ? `well again after ${plural(cost.days, "day")}` : `on the mend, ${plural(tidy(cost.days - c.days), "day")} still to go after this pause`}.`, 177);
}

// ---- Scrap, purchases, hiring, training ------------------------------------------------------------------------------------

const sizeOf = (card: AsCard): number => Math.max(1, card.size) * (hasSpecial(card, "SLG") ? 8 : hasSpecial(card, "VLG") ? 4 : hasSpecial(card, "LG") ? 2 : 1);

/** What a unit brings as scrap (pp. 177-178): its base value less its repairs; a destroyed wreck a fifth of the base, rounded up; infantry the base always. */
export function scrapValue(c: AsCampaign, unit: CampaignUnit): number {
  const row = typeRow(unit.card);
  if (!row) return 0;
  const base = row.scrap * (row.bySize || hasSpecial(unit.card, "LG") || hasSpecial(unit.card, "VLG") || hasSpecial(unit.card, "SLG") ? (row.bySize ? sizeOf(unit.card) : sizeOf({ ...unit.card, size: 1 })) : 1) * (row.clan && unit.clan ? 2 : 1);
  if (unit.card.type === "CI" || (unit.card.type === "BA" && !unit.wreck)) return base;
  return unit.wreck ? Math.ceil(base / 5) : Math.max(0, base - repairTotal(c, unit).sp);
}

/** Scrapping cannot be undone in the campaign (p. 177). The crew stays with the force, without a unit; infantry is disbanded. */
export function scrap(c: AsCampaign, unitId: string): AsCampaign {
  const unit = c.units.find((u) => u.id === unitId);
  if (!unit || c.stage !== "recovery") return c;
  const value = scrapValue(c, unit);
  const keep = unit.crew && unit.card.type !== "CI" && unit.card.type !== "BA" ? [...c.spare, unit.crew] : c.spare;
  return note({ ...c, sp: c.sp + value, units: c.units.filter((u) => u.id !== unitId), spare: keep }, `${unit.name} is scrapped for ${String(value)} SP.`, 177);
}

const infantryHire = (card: AsCard): number => (card.move.some((m) => m.mode === "j") ? INFANTRY_HIRE.jump : card.move.every((m) => m.mode === "f" || m.mode === "") ? INFANTRY_HIRE.foot : INFANTRY_HIRE.motorized);

/** What buying a unit costs (p. 178). Its crew is hired apart, but a conventional infantry unit is all crew. */
export function purchaseCost(c: Pick<AsCampaign, "quirks">, unit: Pick<AsUnit, "card" | "techBase" | "quirks">): number {
  const row = typeRow(unit.card);
  if (!row) return 0;
  if (unit.card.type === "CI") return infantryHire(unit.card);
  const ids = quirkIds(unit);
  const size = row.bySize ? sizeOf(unit.card) : sizeOf({ ...unit.card, size: 1 });
  return row.buy * size * (unit.techBase === "clan" ? 2 : 1) * (c.quirks && ids.includes("illegal-design") ? 5 : 1) * (c.quirks && ids.includes("obsolete") ? 3 : 1);
}

const ARRIVES = 2;
const cannotUpgrade = (c: AsCampaign, sp: number): string | null => cannotPay(c, sp) ?? (c.upgrade ? null : "This pause is too short for upgrades (p. 171).");

export function buyUnit(c: AsCampaign, unit: AsUnit, newId: () => string): AsCampaign {
  const sp = purchaseCost(c, unit);
  if (!campaignable(unit) || cannotUpgrade(c, sp)) return c;
  const bought = campaignUnit(newId(), unit, unit.card.type === "CI" ? { kind: "ci", skill: 5 } : undefined);
  return note({ ...pay(c, sp), arrivals: [...c.arrivals, { id: newId(), missions: ARRIVES, kind: "unit", unit: bought }] }, `${bought.name} is on order for ${String(sp)} SP. It arrives after two missions.`, "178-179");
}

/** Hiring a crew (pp. 178-179): Skill 5, or 4 for one step of training paid at once, at the price of a unit that did not fight. */
export const hireCost = (kind: CrewKind, regular: boolean): number => CREWS[kind].hire + (regular ? 3 * CREWS[kind].advance : 0);

export function hireCrew(c: AsCampaign, kind: CrewKind, regular: boolean, newId: () => string): AsCampaign {
  const sp = hireCost(kind, regular);
  if (cannotUpgrade(c, sp)) return c;
  return note({ ...pay(c, sp), arrivals: [...c.arrivals, { id: newId(), missions: ARRIVES, kind: "crew", crew: { kind, skill: regular ? 4 : 5 } }] }, `${CREWS[kind].name} hired for ${String(sp)} SP, Skill ${regular ? "4" : "5"}. They arrive after two missions.`, "178-179");
}

/** One step of Skill (p. 179): three times the price for a unit that sat out the last scenario. */
export const advanceCost = (unit: CampaignUnit): number => (unit.crew ? CREWS[unit.crew.kind].advance * (unit.fought ? 1 : 3) : 0);

export function advanceSkill(c: AsCampaign, unitId: string): AsCampaign {
  const unit = c.units.find((u) => u.id === unitId);
  if (!unit?.crew || unit.advanced || unit.crew.skill <= 0 || cannotUpgrade(c, advanceCost(unit))) return c;
  const skill = unit.crew.skill - 1;
  const next = change(pay(c, advanceCost(unit)), unitId, (u) => ({ ...u, advanced: true, ...(u.crew ? { crew: { ...u.crew, skill } } : {}) }));
  const support = averageSkillOf(next.units.flatMap((u) => (u.crew ? [u.crew.skill] : [])));
  const better = support === c.support ? "" : ` The support staff now works as ${techSupport(support).name}.`;
  return note({ ...next, support }, `${unit.name} goes up to Skill ${String(skill)}.${better}`, 179);
}

/** A crew without a unit takes over one without a crew, of its own kind. */
export function assignCrew(c: AsCampaign, spareIndex: number, unitId: string): AsCampaign {
  const crew = c.spare[spareIndex];
  const unit = c.units.find((u) => u.id === unitId);
  if (!crew || !unit || unit.crew || unit.wreck || typeRow(unit.card)?.crew !== crew.kind) return c;
  return note(change({ ...c, spare: c.spare.filter((_, i) => i !== spareIndex) }, unitId, (u) => ({ ...u, crew })), `${crew.name ?? CREWS[crew.kind].name} takes over ${unit.name}.`);
}

/** A crew steps out of its unit and is free for another. */
export function releaseCrew(c: AsCampaign, unitId: string): AsCampaign {
  const unit = c.units.find((u) => u.id === unitId);
  if (!unit?.crew || unit.card.type === "CI") return c;
  return { ...change(c, unitId, (u) => without(u, "crew")), spare: [...c.spare, unit.crew] };
}

// ---- Around the round ------------------------------------------------------------------------------------------------------

/** No support left for any work, and nothing to scrap: the campaign is over (p. 179). */
export const exhausted = (c: AsCampaign): boolean => c.sp <= 0 && c.units.every((u) => scrapValue(c, u) <= 0);

/** The recovery is done. A campaign that is closing takes its new support now and is ready for another (p. 171). */
export function finishRecovery(c: AsCampaign): AsCampaign {
  if (c.stage !== "recovery") return c;
  const { closing, ...rest } = c;
  if (!closing) return { ...rest, stage: "ready", upgrade: false, hours: 0 };
  const units = rest.units.filter((u) => !u.wreck);
  const start = startingSupport(units.map((u) => ({ type: u.card.type, skill: u.crew?.skill ?? 5 })), rest.affiliations);
  return note({ ...rest, units, stage: "ready", upgrade: false, hours: 0, days: 0, sp: start.sp, startUnits: units.length, support: start.skill }, `A new campaign begins for the force, with ${plural(units.length, "unit")} and ${String(start.sp)} SP.`, 171);
}

/** The campaign ends: repair and heal as in a pause of 30 days, then take new support for the next one (p. 171). */
export function closeCampaign(c: AsCampaign): AsCampaign {
  if (c.stage === "battle") return c;
  const days = 30;
  return note(
    { ...c, stage: "recovery", closing: true, days, hours: days * manHoursADay(c), upgrade: true, units: c.units.map((u) => ({ ...without(u, "tried"), ...(u.crew ? { crew: recover(u.crew, days) } : {}) })), spare: c.spare.map((x) => recover(x, days)) },
    "The campaign is over. The force has 30 days to put itself right.",
    171,
  );
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Whether a stored or imported value is a campaign this code can use. */
export function isAsCampaign(v: unknown): v is AsCampaign {
  if (!isObject(v)) return false;
  const numbers = ["sp", "startUnits", "support", "scenario", "days", "hours"].every((k) => typeof v[k] === "number" && Number.isFinite(v[k]));
  const unitOk = (u: unknown): boolean => {
    if (!isObject(u) || typeof u.id !== "string" || typeof u.unitId !== "string" || typeof u.name !== "string" || !Array.isArray(u.quirks)) return false;
    const { card, damage, crew } = u;
    if (!isObject(card) || typeof card.type !== "string" || !Array.isArray(card.move) || !Array.isArray(card.specials) || !isObject(card.damage)) return false;
    if (!isObject(damage) || typeof damage.armor !== "number" || typeof damage.structure !== "number" || !isObject(damage.crits) || !Array.isArray(damage.moveHits)) return false;
    return crew === undefined || crewOk(crew);
  };
  const crewOk = (x: unknown): boolean => isObject(x) && typeof x.skill === "number" && typeof x.kind === "string" && x.kind in CREWS;
  return (
    v.schema === 1 &&
    v.kind === "as-campaign" &&
    typeof v.id === "string" &&
    typeof v.name === "string" &&
    numbers &&
    ["ready", "battle", "recovery"].includes(String(v.stage)) &&
    Array.isArray(v.affiliations) &&
    Array.isArray(v.deployed) &&
    Array.isArray(v.log) &&
    Array.isArray(v.units) &&
    v.units.every(unitOk) &&
    Array.isArray(v.spare) &&
    v.spare.every(crewOk) &&
    Array.isArray(v.arrivals) &&
    v.arrivals.every((a) => isObject(a) && (a.kind === "unit" ? unitOk(a.unit) : a.kind === "crew" && crewOk(a.crew)))
  );
}
