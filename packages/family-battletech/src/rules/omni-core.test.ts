import { describe, expect, it, vi } from "vitest";
import { DEFAULT_EDITION } from "../data/editions";
import type { Catalog } from "./catalog";
import type { Finding } from "./checks";
import { BASE, applyEditToDoc, brokenBy, chassisFindings, copyChassisToEdition, deleteConfiguration, isChassis, nextCode, omniLinkOf } from "./omni-core";
import type { ChassisCore, ConfigurationCore, OmniFamily } from "./omni-core";

// A toy family of two-field records, so the core proves it needs nothing from 'Mechs: a record's weight is the base's fixed tons plus its pods.
interface Toy {
  id: string;
  editionId: string;
  tons: number;
  weight: number;
}
type ToyChassis = ChassisCore<{ fixed: number }, ConfigurationCore<number>>;

const catalog = {} as Catalog;
const chassisOf = (fixed: number, pods: Record<string, number[]>): ToyChassis => ({
  schema: 1,
  id: "toy",
  editionId: DEFAULT_EDITION,
  name: { chassis: "Toy" },
  techBase: "inner-sphere",
  year: 3050,
  tons: 20,
  base: { fixed },
  configurations: Object.entries(pods).map(([code, mounts]) => ({ id: code, code, mounts })),
  primaryId: Object.keys(pods)[0] as string,
  notes: {},
});

const toyFamily = (over: Partial<OmniFamily<Toy, ToyChassis>> = {}): OmniFamily<Toy, ToyChassis> => ({
  label: "OmniVehicle",
  resolve(chassis, configurationId) {
    if (configurationId === BASE) return { id: `${chassis.id}:${BASE}`, editionId: chassis.editionId, tons: chassis.tons, weight: chassis.base.fixed };
    const configuration = chassis.configurations.find((c) => c.id === configurationId);
    return configuration && { id: `${chassis.id}:${configuration.id}`, editionId: chassis.editionId, tons: chassis.tons, weight: chassis.base.fixed + configuration.mounts.reduce((a, b) => a + b, 0) };
  },
  applyBaseEdit: (chassis, edited) => ({ ...chassis, base: { fixed: edited.weight } }),
  applyConfigurationEdit: (chassis) => chassis,
  split: () => chassisOf(0, { Prime: [] }),
  defaultFixed: () => [],
  allowed: () => ({ ok: true }),
  check: (record): Finding[] => (record.weight > record.tons ? [{ check: "weight", level: "error", message: `Over by ${String(record.weight - record.tons)}.` }] : []),
  lacksOf: () => ["x"],
  alternateCite: () => undefined,
  ...over,
});

describe("nextCode", () => {
  it("takes the first letter no configuration uses (and 1 more checks, each labelled in the body)", () => {
    // takes the first letter no configuration uses
    expect(nextCode([{ code: "Prime" }, { code: "A" }, { code: "B" }])).toBe("C");
    // names a code past Z from the source code
    {
      const all = Array.from({ length: 26 }, (_, i) => ({ code: String.fromCharCode(65 + i) }));
      expect(nextCode(all, "Q")).toBe("Q 2");
    }
  });
});

describe("deleteConfiguration", () => {
  it("hands the Primary's place to newPrimaryId", () => {
    const next = deleteConfiguration(chassisOf(10, { Prime: [], A: [1], B: [2] }), "Prime", "A");
    expect(next.primaryId).toBe("A");
    expect(next.configurations.map((c) => c.id)).toEqual(["A", "B"]);
  });
});

describe("applyEditToDoc", () => {
  const edited = { id: "e", editionId: DEFAULT_EDITION, tons: 20, weight: 12 };
  it("sends an edit made on the base to applyBaseEdit alone (and 2 more checks, each labelled in the body)", () => {
    // sends an edit made on the base to applyBaseEdit alone
    {
      const applyBaseEdit = vi.fn((chassis: ToyChassis) => chassis);
      const applyConfigurationEdit = vi.fn<OmniFamily<Toy, ToyChassis>["applyConfigurationEdit"]>((chassis) => chassis);
      applyEditToDoc(toyFamily({ applyBaseEdit, applyConfigurationEdit }), chassisOf(10, { Prime: [], A: [1] }), BASE, () => edited, catalog);
      expect(applyBaseEdit).toHaveBeenCalledTimes(1);
      expect(applyConfigurationEdit).not.toHaveBeenCalled();
    }
    // sends an edit made on a configuration to applyConfigurationEdit alone
    {
      const applyBaseEdit = vi.fn((chassis: ToyChassis) => chassis);
      const applyConfigurationEdit = vi.fn<OmniFamily<Toy, ToyChassis>["applyConfigurationEdit"]>((chassis) => chassis);
      applyEditToDoc(toyFamily({ applyBaseEdit, applyConfigurationEdit }), chassisOf(10, { Prime: [], A: [1] }), "A", () => edited, catalog);
      expect(applyConfigurationEdit).toHaveBeenCalledTimes(1);
      expect(applyConfigurationEdit.mock.calls[0]?.[1]).toBe("A");
      expect(applyBaseEdit).not.toHaveBeenCalled();
    }
    // applies the change to a plain record as it is
    {
      const plain: Toy = { id: "p", editionId: DEFAULT_EDITION, tons: 20, weight: 1 };
      expect(applyEditToDoc(toyFamily(), plain, "", (r) => ({ ...r, weight: 2 }), catalog)).toEqual({ ...plain, weight: 2 });
    }
  });
});

describe("copyChassisToEdition", () => {
  const source = { ...chassisOf(10, { Prime: [], A: [1] }), official: {} as never };
  source.configurations.forEach((c) => void (c.official = {} as never));
  it("gives a new id, the name with (copy) and no OFFICIAL mark (and 1 more checks, each labelled in the body)", () => {
    // gives a new id, the name with (copy) and no OFFICIAL mark
    {
      const { chassis } = copyChassisToEdition(toyFamily(), source, DEFAULT_EDITION, catalog, () => "fresh");
      expect(chassis.id).toBe("fresh");
      expect(chassis.name.chassis).toBe("Toy (copy)");
      expect(chassis.official).toBeUndefined();
      expect(chassis.configurations.every((c) => c.official === undefined)).toBe(true);
      expect(source.official).toBeDefined();
    }
    // says what the base and every configuration lack once
    expect(copyChassisToEdition(toyFamily(), source, DEFAULT_EDITION, catalog, () => "fresh").lacks).toEqual(["x"]);
  });
});

describe("omniLinkOf", () => {
  it("reads nothing from an empty object (and 1 more checks, each labelled in the body)", () => {
    // reads nothing from an empty object
    expect(omniLinkOf({})).toBeUndefined();
    expect(omniLinkOf(undefined)).toBeUndefined();
    // returns a full link
    {
      const link = { chassisId: "c", configurationId: "p", code: "Prime", baseMountIds: ["a"], baseHeatSinks: 10 };
      expect(omniLinkOf(link)).toEqual(link);
    }
  });
});

describe("isChassis", () => {
  it("tells a chassis from a plain record", () => {
    expect(isChassis(chassisOf(1, { Prime: [] }))).toBe(true);
    expect(isChassis({ id: "p", editionId: "x" })).toBe(false);
  });
});

describe("chassisFindings", () => {
  const one = chassisOf(10, { Prime: [] });
  it("notes a single configuration with the page the family names for the Alternate", () => {
    const family = toyFamily({ alternateCite: () => ({ book: "TechManual", page: 20 }) });
    const found = chassisFindings(one, family).find((f) => f.check === "omni-configurations");
    expect(found).toMatchObject({ level: "note", cite: { book: "TechManual", page: 20 } });
    expect(found?.message).toContain("OmniVehicle");
  });
  it("cites the family's own page, not a fixed one", () => {
    const family = toyFamily({ alternateCite: () => ({ book: "Other Book", page: 7 }) });
    expect(chassisFindings(one, family).find((f) => f.check === "omni-configurations")?.cite).toEqual({ book: "Other Book", page: 7 });
  });
  it("leaves it unremarked where the family's book asks no Alternate", () => {
    expect(chassisFindings(one, toyFamily({ alternateCite: () => undefined })).some((f) => f.check === "omni-configurations")).toBe(false);
  });
});

describe("brokenBy", () => {
  it("names the configuration whose pods the base's growth no longer fits", () => {
    const before = chassisOf(10, { Prime: [], A: [10] });
    const after = { ...before, base: { fixed: 12 } };
    const broken = brokenBy(toyFamily(), before, after, catalog);
    expect(broken.map((b) => b.code)).toEqual(["A"]);
    expect(broken[0]?.added[0]?.check).toBe("weight");
  });
});
