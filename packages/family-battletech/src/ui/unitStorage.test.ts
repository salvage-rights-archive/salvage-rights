import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { openStore } from "@salvage-rights/shared";
import { isChassis } from "../rules/omni-core";
import type { ChassisCore, ConfigurationCore } from "../rules/omni-core";
import { unitStore } from "./unitStorage";

/** A key the store will not delete while it is set: the failure Make Omni must undo its first write for. */
const failing = vi.hoisted(() => ({ deleteKey: undefined as string | undefined }));
vi.mock("@salvage-rights/shared", async (original) => {
  const actual = await original<typeof import("@salvage-rights/shared")>();
  return {
    ...actual,
    openStore: async (...args: Parameters<typeof actual.openStore>) => {
      const real = await actual.openStore(...args);
      return Object.assign(Object.create(real) as typeof real, {
        delete: async (key: string) => {
          if (key === failing.deleteKey) throw new Error("the store would not delete");
          return real.delete(key);
        },
      });
    },
  };
});

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  failing.deleteKey = undefined;
});

// A toy unit and a toy chassis: the store must need nothing from any one unit type.
interface Toy {
  id: string;
  name: { chassis: string; model: string };
  picture?: unknown;
}
type ToyChassis = ChassisCore<{ fixed: number }, ConfigurationCore<number>> & { x?: number };

const toy = (id: string): Toy => ({ id, name: { chassis: "Toy", model: id } });
const toyChassis = (id: string): ToyChassis => ({
  schema: 1,
  id,
  editionId: "e",
  name: { chassis: "Toy Chassis" },
  techBase: "inner-sphere",
  year: 3050,
  tons: 20,
  base: { fixed: 1 },
  configurations: [{ id: "p", code: "Prime", mounts: [] }],
  primaryId: "p",
  notes: {},
});

const withDefaults = (value: unknown, fallbackId: string): Toy | undefined => (typeof value === "object" && value !== null && "name" in value ? ({ ...(value as Toy), id: (value as Toy).id ?? fallbackId } as Toy) : undefined);
const spec = {
  kind: "toy-unit",
  withDefaults,
  aUnit: "a toy",
  fileName: "toy",
  extension: "toy",
  chassis: { kind: "toy-omni", fileKind: "toy-omni", withDefaults: (value: unknown): ToyChassis | undefined => (isChassis(value) ? (value as ToyChassis) : undefined) },
} as const;
const store = unitStore<Toy, "toy-unit", ToyChassis>(spec);

describe("a unit store with a chassis kind", () => {
  it("writes a chassis under <kind>:<id>", async () => {
    const storage = await store.open();
    await storage.saveChassis(toyChassis("c1"));
    const raw = await openStore("battletech");
    expect(await raw.keys()).toContain("toy-omni:c1");
    expect(await raw.get("toy-omni:c1")).toMatchObject({ chassis: { id: "c1" } });
  });

  it("lists plain units and chassis, each once, and reads each by id", async () => {
    const storage = await store.open();
    await storage.save(toy("u1"));
    await storage.saveChassis(toyChassis("c1"));
    const list = await storage.list();
    expect(list.map((e) => [e.id, e.record !== undefined, e.chassis !== undefined]).sort()).toEqual([["c1", false, true], ["u1", true, false]]);
    expect((await storage.get("c1"))?.chassis?.id).toBe("c1");
    expect((await storage.get("u1"))?.record?.id).toBe("u1");
    expect(await storage.getChassis("c1")).toMatchObject({ id: "c1" });
    expect(await storage.getChassis("u1")).toBeUndefined();
  });

  it("keeps a key it does not know on a chassis", async () => {
    const storage = await store.open();
    await storage.saveChassis({ ...toyChassis("c1"), x: 1 });
    expect((await storage.getChassis("c1"))?.x).toBe(1);
  });

  it("lists unreadable JSON under the chassis prefix as unreadable and throws nothing", async () => {
    const raw = await openStore("battletech");
    await raw.set("toy-omni:bad", "just a string");
    await raw.set("toy-omni:worse", { chassis: { schema: 1 } });
    const list = await (await store.open()).list();
    expect(list.find((e) => e.id === "bad")?.unreadable).toMatch(/not in a form/);
    expect(list.find((e) => e.id === "worse")?.unreadable).toMatch(/damaged|later/);
  });

  it("round-trips a chassis through its file, kind toy-omni", () => {
    const file = store.toFile(toyChassis("c1"));
    expect(file).toMatchObject({ app: "salvage-rights", kind: "toy-omni", version: 1 });
    const back = store.fromFile(JSON.parse(JSON.stringify(file)));
    expect(back).toEqual({ ok: true, chassis: toyChassis("c1") });
  });

  it("still reads a plain unit file, and refuses a file of another kind", () => {
    expect(store.fromFile(store.toFile(toy("u1")))).toEqual({ ok: true, record: toy("u1") });
    expect(store.fromFile({ app: "salvage-rights", kind: "other", version: 1, record: toy("u1") })).toEqual({ ok: false, message: "This file does not hold a toy." });
  });

  it("converts a saved plain unit into a chassis under the same id", async () => {
    const storage = await store.open();
    await storage.save(toy("same"));
    await storage.convertToChassis(toyChassis("same"));
    const list = await storage.list();
    expect(list.filter((e) => e.id === "same").map((e) => e.chassis !== undefined)).toEqual([true]);
  });

  it("takes the core's own test for a chassis: a plain unit that merely has a base and configurations is still a plain unit", () => {
    const lookalike = { ...toy("u2"), schema: 1, base: {}, configurations: [] } as unknown as Toy;
    expect(store.toFile(lookalike)).toMatchObject({ kind: "toy-unit", record: { id: "u2" } });
  });

  it("leaves no second copy when Make Omni cannot delete the plain unit: the chassis is taken out again and the failure is thrown", async () => {
    const storage = await store.open();
    await storage.save(toy("half"));
    failing.deleteKey = "toy-unit:half";
    await expect(storage.convertToChassis(toyChassis("half"))).rejects.toThrow("the store would not delete");
    failing.deleteKey = undefined;
    // The plain unit is as it was and no chassis is left beside it: one entry under the id.
    const list = await storage.list();
    expect(list.filter((e) => e.id === "half").map((e) => [e.record !== undefined, e.chassis !== undefined])).toEqual([[true, false]]);
    expect(await (await openStore("battletech")).keys()).not.toContain("toy-omni:half");
  });

  it("removes whichever is saved under the id", async () => {
    const storage = await store.open();
    await storage.saveChassis(toyChassis("c1"));
    await storage.remove("c1");
    expect(await storage.list()).toEqual([]);
  });
});

describe("a unit store with no chassis kind", () => {
  const plain = unitStore<Toy, "toy-unit">({ kind: "toy-unit", withDefaults, aUnit: "a toy", fileName: "toy", extension: "toy" });
  it("behaves as before: no chassis keys, a plain file", async () => {
    const storage = await plain.open();
    await storage.save(toy("u1"));
    const raw = await openStore("battletech");
    await raw.set("toy-omni:c1", { chassis: toyChassis("c1") });
    expect((await storage.list()).map((e) => e.id)).toEqual(["u1"]);
    expect(plain.fromFile(plain.toFile(toy("u1")))).toEqual({ ok: true, record: toy("u1") });
  });
});
