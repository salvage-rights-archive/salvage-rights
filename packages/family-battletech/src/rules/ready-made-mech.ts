// What every edition's ready-made 'Mech has in common: an ordinary biped of standard gyro, cockpit and myomer, undated and at Standard level, its
// printed price (where the book prints one) kept in `source`, and marked OFFICIAL as printed (owner rulings 15 and 29). Each edition's builder
// (rules/*-ready-made.ts) places the mounts and reads its own sheet's figures; the record itself is made here, once.
import type { MechRecord, Mount } from "./mech";
import { markOfficial } from "./official";

/** One location's armor as a sheet prints it: a front figure alone, or front and rear. */
export type PrintedPlate = number | { front: number; rear?: number };

/** The figures of one ready-made 'Mech. */
export interface ReadyMech {
  id: string;
  editionId: string;
  chassis: string;
  model: string;
  techBase: MechRecord["techBase"];
  tons: number;
  engine: MechRecord["chassis"]["engine"];
  structure?: MechRecord["chassis"]["structure"];
  armorType?: MechRecord["chassis"]["armorType"];
  heatSinks: MechRecord["chassis"]["heatSinks"];
  armor: Readonly<Partial<Record<keyof MechRecord["armor"], PrintedPlate | undefined>>>;
  arms?: MechRecord["arms"];
  /** The body: a biped unless the sheet is a four-legged one (Battledroids' kit box back). */
  configuration?: string;
  mounts: Mount[];
  /** The page the design is printed on, and the price that page prints. */
  cite: { book: string; page: number };
  cost?: number;
  /** What the OFFICIAL mark names: the book and page, or a note in place of a book (the Fourth Edition's unnumbered sheets) and no page. */
  official: { book: string; page?: number };
}

/** A sheet's armor as the record keeps it, location by location. */
export function armorOf(printed: ReadyMech["armor"]): MechRecord["armor"] {
  const armor: MechRecord["armor"] = {};
  for (const [location, points] of Object.entries(printed) as [keyof MechRecord["armor"], PrintedPlate | undefined][]) {
    if (points === undefined) continue;
    armor[location] = typeof points === "number" ? { front: points } : { front: points.front, ...(points.rear === undefined ? {} : { rear: points.rear }) };
  }
  return armor;
}

/** Mount ids as the builders number them: the item's id and its count so far (`medium-laser-is-1`, `medium-laser-is-2`). */
export function mountIds(): (equipmentId: string) => string {
  const made = new Map<string, number>();
  return (equipmentId) => {
    const n = (made.get(equipmentId) ?? 0) + 1;
    made.set(equipmentId, n);
    return `${equipmentId}-${String(n)}`;
  };
}

/** The record of one ready-made 'Mech, marked OFFICIAL as printed. */
export function readyMadeMech(spec: ReadyMech): MechRecord {
  const record: MechRecord = {
    schema: 1,
    id: spec.id,
    editionId: spec.editionId,
    name: { chassis: spec.chassis, model: spec.model },
    techBase: spec.techBase,
    // No book dates these designs as a rule the availability check reads (ruling 29): a printed year sorts the edition's list and is not a field of the design.
    year: null,
    rulesLevel: "standard",
    tons: spec.tons,
    configuration: spec.configuration ?? "biped",
    chassis: {
      engine: { ...spec.engine },
      gyro: "standard",
      cockpit: "standard",
      structure: spec.structure ?? "standard",
      armorType: spec.armorType ?? "standard",
      myomer: "standard",
      heatSinks: { ...spec.heatSinks },
    },
    armor: armorOf(spec.armor),
    ...(spec.arms === undefined ? {} : { arms: structuredClone(spec.arms) }),
    mounts: spec.mounts,
    notes: {},
    source: { kind: "book", cite: { ...spec.cite }, values: spec.cost === undefined ? {} : { cost: spec.cost } },
  };
  markOfficial(record, spec.official.book, spec.official.page);
  return record;
}
