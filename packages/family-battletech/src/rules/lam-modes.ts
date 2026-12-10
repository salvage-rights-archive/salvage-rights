// The Land-Air 'Mech's three modes, worked out from the BattleMech's figures by the rules of the book the 'Mech is built under: The BattleTech Manual (pp. 74-75),
// The BattleTech Compendium (pp. 104-105), or Interstellar Operations: Alternate Eras (pp. 100-109). A later book with no Land-Air 'Mech rules of its own
// borrows the Compendium's, and the 'Mech is apocryphal there (owner ruling 2026-12-10). Nothing here moves a unit: it only says what each mode is.
import { LAM } from "../data/chassis";
import type { EditionLamMode, LamMovement } from "../data/master-rules";
import { apocryphalIn, rulesetOf } from "../data/rulesets";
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
  /** The printed page of the figures. */
  page: number;
}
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
}

/** The sheet's one-line note under Movement Points: the AirMech (Walking/Running/Cruise/Flank) and fighter (Safe/Maximum Thrust) figures a Land-Air 'Mech adds to its BattleMech ones; none for another 'Mech. */
export function lamModeNote(record: MechRecord, catalog: Catalog): string[] {
  const modes = lamModes(record, catalog);
  if (modes === undefined) return [];
  const air = modes.airMech;
  const thrust = `Fighter ${String(modes.fighter.safeThrust)}/${String(modes.fighter.maxThrust)}`;
  if (air === undefined) return [thrust];
  return [`AirMech ${String(air.walk)}/${String(air.run)}/${String(air.cruise)}${air.flank === undefined ? "" : `/${String(air.flank)}`}`, thrust];
}

/** A product rounded up, with float noise taken off first (6 x 0.33 is 1.98, 3 x 0.33 is 0.99). */
const up = (x: number): number => Math.ceil(Math.round(x * 1e6) / 1e6);

export function lamModes(record: MechRecord, catalog: Catalog): LamModes | undefined {
  if (record.configuration !== "lam" && record.configuration !== "bimodal-lam") return undefined;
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
  const jump = jumpMP(items);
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
  const fuel = fighterRules.fuel + extraTons * (fighterRules.fuelPerTon ?? 0);
  const bombBays = fighterRules.bombs === "bays" ? idsOf(LAM.bombBays.ids) : 0;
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
  };
}
