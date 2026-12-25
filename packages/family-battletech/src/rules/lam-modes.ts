// The Land-Air 'Mech's three modes, worked out from the BattleMech's figures by the rules of the book the 'Mech is built under: The BattleTech Manual (pp. 74-75),
// The BattleTech Compendium (pp. 104-105), or Interstellar Operations: Alternate Eras (pp. 100-109). A later book with no Land-Air 'Mech rules of its own
// borrows the Compendium's, and the 'Mech is apocryphal there (owner ruling 2026-12-10). Nothing here moves a unit: it only says what each mode is.
import { LAM } from "../data/chassis";
import type { HexapodRule } from "../data/hexapod";
import { LAM_ALPHA_RULES } from "../data/lam-alpha";
import type { LamAlphaRule } from "../data/lam-alpha";
import { LAM_ORDNANCE } from "../data/lam-tables";
import type { EditionLamMode, EditionLamTable, LamMovement } from "../data/master-rules";
import { QUAD_LAM, QUAD_LAM_MODE_RULES, quadLamTables } from "../data/quad-lam";
import { apocryphalIn, rulesetOf } from "../data/rulesets";
import { SPACE_LAM, SPACE_LAM_BOOK, SPACE_LAM_FUEL, SPACE_LAM_FUEL_PER_TON, SPACE_LAM_RULES, SPACE_LAM_TABLES } from "../data/space-lam";
import type { Catalog } from "./catalog";
import { structurePoints, walkMP } from "./mech";
import type { MechRecord } from "./mech";
import { equipmentItems, jumpMP, movementPenalty, penalisedMovement } from "./walk";

export interface LamFigure {
  label: string;
  value: string;
  /** Where the figure comes from, in a few words. */
  how?: string;
}
export interface LamModeBlock {
  mode: "BattleMech" | "AirMech" | "Fighter";
  figures: LamFigure[];
  /** The printed page of the figures; absent for a fan-made body's own. */
  page?: number;
}
/** A table of a book, or of a fan-made body, which has no page. */
export type LamTable = Omit<EditionLamTable, "page"> & { readonly page?: number };
export interface LamModes {
  /** The book whose rules these are (the Compendium where the edition borrows them). */
  book: string;
  /** Whether the edition prints no rules of its own and the 'Mech is apocryphal there. */
  apocryphal: boolean;
  borrowed: boolean;
  bimodal: boolean;
  /** The BattleMech's Walking, Running and Jumping MP. */
  walk: number;
  run: number;
  jump: number;
  /** Absent for a bimodal LAM. `flank` is absent where the book has no such speed. */
  airMech?: { walk: number; run: number; cruise: number; flank?: number };
  fighter: { safeThrust: number; maxThrust: number; fuel: number; structuralIntegrity: number; bombs: "none" | "bays"; bombBays: number; bombBayMax: number };
  blocks: LamModeBlock[];
  /** What the book prints for the modes, as play text. */
  text: readonly EditionLamMode[];
  /** The tables the book prints (conversion limits, critical hits, hit locations, bombs, skills). */
  tables: readonly LamTable[];
  /** The fan-made rules a four-legged or a space one adds (data/quad-lam.ts, data/space-lam.ts); empty for any other. */
  houseRules: readonly HexapodRule[];
  /** What the book does not print, in words, so the page can say so. */
  notPrinted: readonly string[];
  /** Whether the pilot has two skill sets, one for BattleMech and one for aerospace (only the current book prints them, p. 100). */
  twoSkills: boolean;
  /** Each bomb bay, what it carries and what a critical hit does to it (IO:AE p. 105). Empty where the book has no bays. */
  bays: { mountId: string; name: string; ordnance: string; effect: string }[];
  /** The Alpha Strike and BattleForce rules for LAMs (current books only), and what they leave unprinted. */
  alpha: readonly LamAlphaRule[];
}

const PILOT = " (2 points to the pilot as well)";
/** What a critical hit does to a bay carrying `ordnanceId` (IO:AE p. 105): an empty bay is destroyed alone; an unlisted bomb counts as 10 points. */
export function bayEffect(ordnanceId: string | undefined): { ordnance: string; effect: string } {
  if (ordnanceId === undefined) return { ordnance: "Empty", effect: "A critical hit destroys the bay and does nothing more" };
  const bomb = LAM_ORDNANCE.find((o) => o.id === ordnanceId);
  if (bomb === undefined) return { ordnance: ordnanceId, effect: `Not on the ordnance table, so it explodes for 10 points of damage, as an internal ammunition explosion${PILOT}` };
  if (bomb.explodes !== undefined) return { ordnance: bomb.name, effect: `Explodes for ${String(bomb.explodes)} points of damage, as an internal ammunition explosion${PILOT}` };
  if (bomb.fuelPoints !== undefined) return { ordnance: bomb.name, effect: "Explodes on a 2D6 roll of 10 or more, for 1 point of damage per point of fuel remaining" };
  if (bomb.heat !== undefined) return { ordnance: bomb.name, effect: `The LAM adds ${String(bomb.heat)} heat points in the current turn` };
  return { ordnance: bomb.name, effect: `Destroys the ${bomb.name}` };
}

/** The movement lines a Land-Air Mech sheet prints: the AirMech figures (absent for a bimodal LAM) and the fighter's, each as "Label value, ..." from the mode's own block. */
export function lamMovementLines(modes: LamModes): { airMech?: string; fighter: string } {
  const line = (mode: "AirMech" | "Fighter", count: number): string =>
    (modes.blocks.find((b) => b.mode === mode)?.figures ?? [])
      .slice(0, count)
      .map((f) => `${f.label} ${f.value}`)
      .join(", ");
  return { ...(modes.airMech === undefined ? {} : { airMech: line("AirMech", 4) }), fighter: line("Fighter", 2) };
}

/** A product rounded up, with float noise taken off first (6 x 0.33 is 1.98, 3 x 0.33 is 0.99). */
const up = (x: number): number => Math.ceil(Math.round(x * 1e6) / 1e6);

/** A body with Land-Air modes: the book's two kinds, the fan-made four-legged one (data/quad-lam.ts) and the fan-made space one (data/space-lam.ts). */
export const isLandAir = (configuration: string): boolean => configuration === "lam" || configuration === "bimodal-lam" || configuration === QUAD_LAM || configuration === SPACE_LAM;

/** The fan-made Space Land-Air 'Mech: two forms, the same in every edition, by its author's article (data/space-lam.ts). */
function spaceLamModes(record: MechRecord, catalog: Catalog): LamModes {
  const { items } = equipmentItems(record, catalog);
  const { walk, run } = penalisedMovement(walkMP(record) ?? 0, movementPenalty(record, catalog));
  const jump = jumpMP(items, record);
  const safeThrust = walk + 1;
  const maxThrust = up(safeThrust * 1.5);
  const fuel = items.filter((i) => i.row.id === SPACE_LAM_FUEL).length * SPACE_LAM_FUEL_PER_TON;
  return {
    book: SPACE_LAM_BOOK,
    apocryphal: false,
    borrowed: false,
    bimodal: true,
    walk,
    run,
    jump,
    fighter: { safeThrust, maxThrust, fuel, structuralIntegrity: 0, bombs: "none", bombBays: 0, bombBayMax: 0 },
    blocks: [
      { mode: "BattleMech", figures: [{ label: "Walking", value: String(walk) }, { label: "Running", value: String(run) }, { label: "Jumping", value: String(jump), how: "the Walking MP, without jump jets" }] },
      {
        mode: "Fighter",
        figures: [
          { label: "Safe Thrust", value: String(safeThrust), how: "the Walking MP and 1" },
          { label: "Maximum Thrust", value: String(maxThrust), how: "1.5 times Safe Thrust, rounded up" },
          { label: "Fuel points", value: String(fuel), how: `${String(SPACE_LAM_FUEL_PER_TON)} for each ton, used only in vacuum` },
          { label: "Damage", value: "structure", how: "it uses its 'Mech armor and internal structure, not structural integrity" },
        ],
      },
    ],
    text: [],
    tables: SPACE_LAM_TABLES,
    houseRules: SPACE_LAM_RULES,
    notPrinted: [],
    twoSkills: false,
    bays: [],
    alpha: [],
  };
}

export function lamModes(record: MechRecord, catalog: Catalog): LamModes | undefined {
  if (!isLandAir(record.configuration)) return undefined;
  if (record.configuration === SPACE_LAM) return spaceLamModes(record, catalog);
  const quad = record.configuration === QUAD_LAM;
  const bimodal = record.configuration === "bimodal-lam";
  const rules = rulesetOf(record.editionId).rules;
  const own = rules?.lam;
  const movement: LamMovement = own?.movement ?? LAM.movement;
  const text: readonly EditionLamMode[] = own?.modes ?? LAM.modes;
  const book = own === undefined ? LAM.cite.book : (own.borrowedFrom ?? rules?.book ?? LAM.cite.book);
  const apocryphal = apocryphalIn(record.editionId).has("configuration:lam");

  // The BattleMech's own movement, as the record sheet reckons it.
  const penalty = movementPenalty(record, catalog);
  const base = walkMP(record) ?? 0;
  const moved = penalisedMovement(base, penalty);
  const { items } = equipmentItems(record, catalog);
  const jump = jumpMP(items, record);
  const { walk, run } = moved;

  const amWalk = up(walk * movement.airMechWalk);
  const amRun = movement.airMechRun === "third-of-run" ? up(run * movement.airMechWalk) : up(amWalk * 1.5);
  const cruise = jump * movement.cruisePerJump;
  const flank = movement.flankFactor === undefined ? undefined : up(cruise * movement.flankFactor);

  const fighterRules = movement.fighter;
  const safeThrust = fighterRules.thrust === "walk" ? walk : jump;
  const maxThrust = fighterRules.maxThrust === "run" ? run : up(safeThrust * 1.5);
  const idsOf = (ids: readonly string[]) => items.filter((i) => ids.includes(i.row.id)).length;
  const extraTons = fighterRules.fuelPerTon === undefined ? 0 : idsOf(LAM.fuelTank.ids);
  const bayMounts = fighterRules.bombs === "bays" ? items.filter((i) => LAM.bombBays.ids.includes(i.row.id)) : [];
  const bombBays = bayMounts.length;
  const fuelBays = bayMounts.filter((i) => i.mount.ordnance === "fuel").length;
  const bays = bayMounts.map((i) => ({ mountId: i.mount.id, name: i.row.name, ...bayEffect(i.mount.ordnance) }));
  const fuel = fighterRules.fuel + extraTons * (fighterRules.fuelPerTon ?? 0) + fuelBays * (LAM_ORDNANCE.find((o) => o.id === "fuel")?.fuelPoints ?? 0);
  const structuralIntegrity = fighterRules.structuralIntegrity === "center-torso" ? (structurePoints(record).CT ?? 0) : Math.max(record.tons / 10 - 1, safeThrust);

  const blocks: LamModeBlock[] = [
    { mode: "BattleMech", page: text.find((t) => t.mode === "BattleMech")?.page ?? movement.page, figures: [{ label: "Walking", value: String(walk) }, { label: "Running", value: String(run) }, { label: "Jumping", value: String(jump) }] },
  ];
  if (!bimodal) {
    const figures: LamFigure[] = [
      { label: "Walking", value: String(amWalk), how: `BattleMech Walking times ${movement.airMechWalk === 1 / 3 ? "one-third" : String(movement.airMechWalk)}, rounded up` },
      { label: "Running", value: String(amRun), how: movement.airMechRun === "third-of-run" ? "BattleMech Running times one-third, rounded up" : "1.5 times the AirMech Walking, rounded up" },
      { label: flank === undefined ? "Jumping" : "Cruise", value: String(cruise), how: `${String(movement.cruisePerJump)} times the Jumping MP` },
    ];
    if (flank !== undefined) figures.push({ label: "Flank", value: String(flank), how: `${String(movement.flankFactor)} times Cruise, rounded up` });
    blocks.push({ mode: "AirMech", page: movement.page, figures });
  }
  blocks.push({
    mode: "Fighter",
    page: movement.page,
    figures: [
      { label: fighterRules.maxThrust === "run" ? "Thrust" : "Safe Thrust", value: String(safeThrust), how: fighterRules.thrust === "walk" ? "the BattleMech Walking MP" : "the Jumping MP" },
      { label: fighterRules.maxThrust === "run" ? "OverThrust" : "Maximum Thrust", value: String(maxThrust), how: fighterRules.maxThrust === "run" ? "the BattleMech Running MP" : "1.5 times Safe Thrust, rounded up" },
      { label: "Structural integrity", value: String(structuralIntegrity), how: fighterRules.structuralIntegrity === "center-torso" ? "the center torso's internal structure points" : "tonnage over 10, less 1, or the Thrust, whichever is greater" },
      { label: "Fuel points", value: String(fuel), how: fighterRules.fuelPerTon === undefined ? "at the start of the game" : `${String(fighterRules.fuel)} free, ${String(fighterRules.fuelPerTon)} for each extra ton` },
      { label: "Bombs", value: fighterRules.bombs === "none" ? "none" : `${String(bombBays)} of ${String(LAM.bombBays.max)} bays`, how: fighterRules.bombs === "none" ? "a LAM may not carry bombs" : "internal bays of 1 ton, one single-slot item each" },
    ],
  });
  return {
    book,
    apocryphal,
    borrowed: own?.borrowedFrom !== undefined,
    bimodal,
    walk,
    run,
    jump,
    ...(bimodal ? {} : { airMech: { walk: amWalk, run: amRun, cruise, ...(flank === undefined ? {} : { flank }) } }),
    fighter: { safeThrust, maxThrust, fuel, structuralIntegrity, bombs: fighterRules.bombs, bombBays, bombBayMax: LAM.bombBays.max },
    blocks,
    text,
    tables: quad ? quadLamTables(own?.tables ?? LAM.tables) : (own?.tables ?? LAM.tables),
    houseRules: quad ? QUAD_LAM_MODE_RULES : [],
    notPrinted: own === undefined ? LAM.notPrinted : (own.notPrinted ?? []),
    twoSkills: own === undefined,
    bays,
    alpha: own === undefined ? LAM_ALPHA_RULES : [],
  };
}
