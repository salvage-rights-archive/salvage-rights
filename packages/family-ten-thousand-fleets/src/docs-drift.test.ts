import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { personalGearById } from "./data/kit";
import { armourTypeById, equipmentById, weaponById } from "./rules/catalog";
import { sampleUnitById } from "./rules/data";

/**
 * Drift guard between the design record and the built catalogues.
 *
 * `07-equipment.md` marks an entry as built with "statted as `id`". If the doc
 * promises an id no catalogue carries, the app cannot deliver what the doc
 * says it does; if the doc stops marking entries the test stops finding
 * anything, so the count is asserted too.
 *
 * The four lookups are the four places an id can live: weapons, armour,
 * fitted equipment, personal gear, and the sample unit designs (ships).
 */

const here = dirname(fileURLToPath(import.meta.url));
const equipmentDoc = resolve(
  here,
  "../../../docs/ten-thousand-fleets/07-equipment.md",
);

const statted = (text: string): string[] =>
  [...text.matchAll(/statted as `([a-z0-9-]+)`/g)].map((match) => match[1] ?? "");

describe("docs drift: equipment", () => {
  const text = readFileSync(equipmentDoc, "utf8");
  const ids = statted(text);

  it("still marks the catalogue entries as statted", () => {
    expect(new Set(ids).size).toBeGreaterThanOrEqual(20);
  });

  it("names only ids the built catalogues carry", () => {
    const missing = [...new Set(ids)].filter(
      (id) =>
        !equipmentById(id) &&
        !weaponById(id) &&
        !armourTypeById(id) &&
        !personalGearById(id) &&
        !sampleUnitById(id),
    );
    expect(missing).toEqual([]);
  });
});
