// ReggNet's C4 network: what it weighs, takes and costs in a 'Mech.
import { describe, expect, it } from "vitest";
import { C4_MASTER_ID, C4_SLAVE_ID } from "../data/dark-phoenix";
import { loadCatalog } from "./catalog";
import { bipedRecord, mount } from "./fixtures";
import { layout, weights } from "./mech";

const catalog = await loadCatalog();

describe("the C4 network", () => {
  it("weighs what its page says, and the slave takes no slot", () => {
    const bare = bipedRecord({ mounts: [] });
    const tons = (record: typeof bare) => weights(record, catalog.factsOf).total ?? 0;
    const slave = { ...bare, mounts: [mount("a", `${C4_SLAVE_ID}-is`, "HD", 3)] };
    const master = { ...bare, mounts: [mount("a", `${C4_MASTER_ID}-is`, "LT", 0)] };
    expect(tons(slave) - tons(bare)).toBe(1);
    expect(tons(master) - tons(bare)).toBe(4);
    for (const record of [slave, master]) {
      const made = layout(record, catalog.factsOf);
      expect(made.conflicts).toEqual([]);
      expect(made.unplaced).toEqual([]);
    }
  });
  it("is Fan-made, so a book's own game does not offer it", () => {
    for (const id of [C4_MASTER_ID, C4_SLAVE_ID]) expect(catalog.byId(`${id}-is`)?.rulesLevel).toBe("fan-made");
  });
});
