// The Fourth Edition box's twenty-four ready-made 'Mechs as records: the figures of data/fourth-edition-ready-made.ts laid out as an
// ordinary standard biped of this edition, each marked OFFICIAL as printed with its sheet named (owner ruling 15), its printed price
// kept in `source` and its printed year left to the design list (ruling 29). Nothing of the sheet's text, art or wording is kept, and
// the catalog supplies each mount's name. A design the app cannot hold as printed keeps the table's figure; the slip is recorded on the
// design (data/fourth-edition-ready-made.ts `slips`).
import type { MechRecord, Mount } from "./mech";
import type { Catalog } from "./catalog";
import { FOURTH_EDITION_READY_MADE, FOURTH_EDITION_SHEETS, readyMadeId, sheetNote } from "../data/fourth-edition-ready-made";
import type { Place } from "../data/fourth-edition-ready-made";
import { markOfficial } from "./official";

/** One record from one sheet's figures: a standard biped of the edition, its printed price in `source`, OFFICIAL with the sheet named. */
export function readyMadeMech(spec: (typeof FOURTH_EDITION_READY_MADE)[number], catalog: Catalog): MechRecord {
  const mounts: Mount[] = [];
  const made = new Map<string, number>();
  for (const [location, places] of Object.entries(spec.mounts) as [Mount["location"], readonly Place[]][]) {
    for (const [id, first, count = 1, rear] of places) {
      for (let i = 0; i < count; i++) {
        const n = (made.get(id) ?? 0) + 1;
        made.set(id, n);
        mounts.push({
          id: `${id}-${String(n)}`,
          equipmentId: id,
          name: catalog.byId(id)?.name ?? id,
          techBase: "inner-sphere",
          location,
          slot: first + i,
          ...(rear ? { rear: true as const } : {}),
        });
      }
    }
  }
  const record: MechRecord = {
    schema: 1,
    id: readyMadeId(spec),
    editionId: "fourth-edition",
    name: { chassis: spec.chassis, model: spec.model },
    techBase: "inner-sphere",
    // The sheet's year is its "Technology Base", a field to sort by and not a date the availability check reads (ruling 29): the
    // record is dated by nothing, and carries the printed year on its own so a sheet of a design the player has taken still shows it.
    year: null,
    printedYear: spec.year,
    rulesLevel: "standard",
    tons: spec.tons,
    configuration: "biped",
    chassis: {
      engine: { type: "standard", rating: spec.engine },
      gyro: "standard",
      cockpit: "standard",
      structure: "standard",
      armorType: "standard",
      myomer: "standard",
      heatSinks: { type: "single", count: spec.heatSinks },
    },
    armor: structuredClone(spec.armor),
    ...(spec.arms ? { arms: structuredClone(spec.arms) } : {}),
    mounts,
    notes: {},
    source: { kind: "book", cite: { book: FOURTH_EDITION_SHEETS, page: spec.sheet }, values: { cost: spec.cost } },
  };
  markOfficial(record, sheetNote(spec.sheet));
  return record;
}

/** The box's twenty-four designs, in the sheets' order. */
export function fourthEditionReadyMechs(catalog: Catalog): MechRecord[] {
  return FOURTH_EDITION_READY_MADE.map((spec) => readyMadeMech(spec, catalog));
}

/** One design of the edition's list as a record, found by the id the list offers (never by a place in the list). */
export function readyMadeOf(designId: string, catalog: Catalog): MechRecord {
  const spec = FOURTH_EDITION_READY_MADE.find((one) => readyMadeId(one) === designId);
  if (spec === undefined) throw new Error(`${designId}: not one of the box's ready-made 'Mechs`);
  return readyMadeMech(spec, catalog);
}
