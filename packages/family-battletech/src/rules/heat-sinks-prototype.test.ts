import { describe, expect, it } from "vitest";
import { loadCatalog, heatSinkTypeOf } from "./catalog";
import { runChecks } from "./checks";
import { unitCost } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import { heatSinkMixAllowed } from "./levels";
import { weights, type MechRecord } from "./mech";
import { heatSinkCapacity } from "./walk";

const catalog = await loadCatalog();
// The prototype double heat sink: IO:AE printed p.65 (rules), p.211 (Age of War, 18,000) and p.213 (Late Succession Wars, 30,000).
const ROWS: Record<string, string> = { "double-prototype": "double-heat-sink-prototype-is", "double-recovered": "double-heat-sink-recovered-is", single: "heat-sink-is" };

/** A 50-ton biped (200 engine) whose heat sinks are the groups given; every sink beyond the free ten of a single group is placed as a mount. */
function withSinks(main: [string, number], extra: [string, number][] = []): MechRecord {
  const base = bipedRecord();
  const mounts = base.mounts.filter((m) => m.equipmentId !== "heat-sink-is");
  const groups: [string, number][] = [main, ...extra];
  for (const [type, count] of groups) {
    const held = type === "single" && groups[0]?.[0] === "single" ? Math.min(count, 8) : 0;
    for (let n = 0; n < count - held; n += 1) mounts.push({ ...mount(`${type}-${n}`, ROWS[type] ?? type, null, null) });
  }
  const heatSinks = { type: main[0], count: main[1], ...(extra.length > 0 ? { extra: extra.map(([type, count]) => ({ type, count })) } : {}) };
  return { ...base, year: 2560, rulesLevel: "experimental", chassis: { ...base.chassis, heatSinks }, mounts };
}
const line = (record: MechRecord, label: string) => unitCost(record, catalog).lines.find((l) => l.label.startsWith(label))?.cost;

describe("the prototype double heat sink (Interstellar Operations: Alternate Eras pp.65, 211, 213)", () => {
  it("is priced at 18,000 (Age of War) or 30,000 (Late Succession Wars) each, none of them free with the engine", () => {
    expect(line(withSinks(["double-prototype", 10]), "Heat sinks")).toBe(180_000);
    expect(line(withSinks(["double-recovered", 12]), "Heat sinks")).toBe(360_000);
    expect(unitCost(withSinks(["double-prototype", 10]), catalog).unpriced.filter((u) => u.name.startsWith("Heat sinks"))).toEqual([]);
  });

  it("takes every sink's weight and 3 slots, dissipates 2 a sink and has a catalog row of its own type", () => {
    const record = withSinks(["double-prototype", 10]);
    expect(weights(record, catalog.factsOf).lines.find((l) => l.label === "Heat sinks")?.tons).toBe(10);
    expect(heatSinkCapacity(record)).toBe(20);
    const row = catalog.byId("double-heat-sink-prototype-is");
    expect(row && heatSinkTypeOf(row)).toBe("double-prototype");
    expect(catalog.factsOf(record.mounts.find((m) => m.id === "double-prototype-0")!, record)?.slots).toBe(3);
    expect(runChecks(record, catalog).filter((f) => f.check === "heat-sinks")).toEqual([]);
  });

  it("may share a 'Mech with single sinks, whose first ten the engine holds, but not with a production double", () => {
    const record = withSinks(["single", 12], [["double-prototype", 4]]);
    expect(heatSinkMixAllowed(record, "single", "double-prototype")).toBe(true);
    expect(heatSinkMixAllowed(record, "double", "double-prototype")).toBe(false);
    expect(runChecks(record, catalog).filter((f) => f.check === "heat-sinks" && f.level === "error")).toEqual([]);
    expect(unitCost(record, catalog).lines.filter((l) => l.label.startsWith("Heat sinks")).map((l) => l.cost)).toEqual([4_000, 72_000]); // two singles over ten, four prototypes
  });
});
