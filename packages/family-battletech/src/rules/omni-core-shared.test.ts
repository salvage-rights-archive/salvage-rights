// The pieces of the Omni model that the vehicle, fighter and OmniMech adapters each used to write for themselves, now in rules/omni-core.ts and proved on a toy family that is none of them: its
// record is a name, a weight and some mounts, so the core is shown to need nothing from a 'Mech, a vehicle or a fighter.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_EDITION } from "../data/editions";
import { fixedMountsAfter, identityOf, isObject, omniMarkRefused, omniTechnologyMessage, overlayOf, readChassis, same, stripPod, writeConfigurationEdit, writeIdentity } from "./omni-core";
import type { ChassisCore, ChassisReading, ConfigurationCore, OmniMount } from "./omni-core";

interface ToyMount extends OmniMount {
  weight: number;
}
type ToyBase = { fixed: number; mounts: ToyMount[] };
type ToyConfiguration = ConfigurationCore<ToyMount> & { sinks?: number };
type ToyChassis = ChassisCore<ToyBase, ToyConfiguration>;
interface ToyRecord {
  id: string;
  editionId: string;
  name: { chassis: string; model: string };
  techBase: "inner-sphere" | "clan";
  year: number | null;
  era?: string;
  rulesLevel?: "introductory" | "standard" | "advanced";
  tons: number;
  notes: Record<string, string>;
  picture?: { dataUrl: string };
  official?: ToyChassis["official"];
  mounts: ToyMount[];
}

const mount = (id: string, extra: Partial<ToyMount> = {}): ToyMount => ({ id, weight: 1, ...extra });
const chassis = (over: Partial<ToyChassis> = {}): ToyChassis => ({
  schema: 1,
  id: "toy",
  editionId: DEFAULT_EDITION,
  name: { chassis: "Toy" },
  techBase: "inner-sphere",
  year: 3050,
  tons: 20,
  base: { fixed: 2, mounts: [mount("f1")] },
  configurations: [
    { id: "p", code: "Prime", mounts: [mount("m1", { pod: true })] },
    { id: "a", code: "A", mounts: [] },
  ],
  primaryId: "p",
  notes: { overview: "base notes" },
  ...over,
});

describe("the small helpers", () => {
  it("tell a plain object from an array, null and a scalar (and 2 more checks, each labelled in the body)", () => {
    // tell a plain object from an array, null and a scalar
    expect([isObject({}), isObject([]), isObject(null), isObject("x")]).toEqual([true, false, false, false]);
    // compare by value, so equal notes are the same and a changed one is not
    expect([same({ a: [1] }, { a: [1] }), same({ a: 1 }, { a: 2 })]).toEqual([true, false]);
    // strip the pod mark from a mount and leave the original alone
    {
      const pod = mount("m", { pod: true });
      expect(stripPod(pod)).toEqual({ id: "m", weight: 1 });
      expect("pod" in stripPod(pod)).toBe(false);
      expect(pod.pod).toBe(true);
    }
  });
});

describe("what a configuration has of its own and what it takes from the chassis", () => {
  it("is the chassis's year, level, notes and picture unless the configuration has its own, and its own OFFICIAL mark only (and 3 more checks, each labelled in the body)", () => {
    // is the chassis's year, level, notes and picture unless the configuration has its own, and its own OFFICIAL mark only
    {
      const base = chassis({ rulesLevel: "standard", picture: { dataUrl: "data:chassis" }, official: { status: "official", book: "B", design: "d" } });
      expect(overlayOf(base, undefined)).toMatchObject({ year: 3050, rulesLevel: "standard", notes: { overview: "base notes" }, picture: { dataUrl: "data:chassis" }, official: { book: "B" } });
      const plain = overlayOf(base, base.configurations[1]);
      expect(plain).toMatchObject({ year: 3050, rulesLevel: "standard", picture: { dataUrl: "data:chassis" } });
      expect(plain.official).toBeUndefined(); // the base's mark is the base's alone
      const own = overlayOf(base, { id: "x", code: "X", mounts: [], year: null, rulesLevel: "advanced", notes: { overview: "mine" }, picture: { dataUrl: "data:own" }, official: { status: "official", book: "C", design: "e" } });
      expect(own).toMatchObject({ year: null, rulesLevel: "advanced", notes: { overview: "mine" }, picture: { dataUrl: "data:own" }, official: { book: "C" } });
    }
    // hands back copies, so changing the overlay never changes the chassis
    {
      const base = chassis();
      overlayOf(base, undefined).notes["overview"] = "changed";
      expect(base.notes["overview"]).toBe("base notes");
    }
    // is written back only where it differs from what the chassis would give, so a configuration that agrees keeps none of its own
    {
      const base = chassis({ rulesLevel: "standard" });
      const configuration: ToyConfiguration = { id: "x", code: "X", mounts: [], year: 3060, rulesLevel: "advanced", notes: { overview: "mine" }, picture: { dataUrl: "d" }, official: { status: "official", book: "C", design: "e" } };
      // An edit that restores the chassis's own values drops the configuration's.
      writeConfigurationEdit(base, configuration, { year: 3050, rulesLevel: "standard", notes: { overview: "base notes" }, picture: undefined });
      expect(configuration).toEqual({ id: "x", code: "X", mounts: [], year: 3050, notes: { overview: "base notes" } });
    }
    // keeps a year, level, notes, picture and mark that differ, and never the chassis's own values twice
    {
      const base = chassis({ rulesLevel: "standard" });
      const configuration: ToyConfiguration = { id: "x", code: "X", mounts: [] };
      writeConfigurationEdit(base, configuration, { year: 3055, rulesLevel: "advanced", notes: { overview: "edited" }, picture: { dataUrl: "p" }, official: { status: "official", book: "B", design: "d" } });
      expect(configuration).toMatchObject({ year: 3055, rulesLevel: "advanced", notes: { overview: "edited" }, picture: { dataUrl: "p" }, official: { book: "B" } });
      const same3050: ToyConfiguration = { id: "y", code: "Y", mounts: [] };
      writeConfigurationEdit(base, same3050, { year: 3050, rulesLevel: "standard", notes: base.notes });
      expect(same3050).toEqual({ id: "y", code: "Y", mounts: [] });
    }
  });
});

describe("the chassis's own identity, read from a record and written back", () => {
  const record: ToyRecord = { id: "rec", editionId: DEFAULT_EDITION, name: { chassis: "Edited", model: "Prime" }, techBase: "clan", year: 3070, era: "clan-invasion", rulesLevel: "advanced", tons: 35, notes: { overview: "n" }, picture: { dataUrl: "p" }, official: { status: "official", book: "B", design: "d" }, mounts: [] };
  it("reads the identity fields of a record, leaving off an era, level or picture it has none of (and 1 more checks, each labelled in the body)", () => {
    // reads the identity fields of a record, leaving off an era, level or picture it has none of
    {
      expect(identityOf(record)).toEqual({ id: "rec", editionId: DEFAULT_EDITION, name: { chassis: "Edited" }, techBase: "clan", year: 3070, era: "clan-invasion", rulesLevel: "advanced", tons: 35, notes: { overview: "n" }, picture: { dataUrl: "p" } });
      const bare = identityOf({ ...record, era: undefined, rulesLevel: undefined, picture: undefined });
      expect(Object.keys(bare).sort()).toEqual(["editionId", "id", "name", "notes", "techBase", "tons", "year"]);
    }
    // writes the identity back into a chassis, deleting what the record no longer has and keeping the chassis's other name part
    {
      const next = chassis({ era: "star-league", rulesLevel: "standard", picture: { dataUrl: "old" }, official: { status: "official", book: "B", design: "d" }, name: { chassis: "Toy", alternate: "Alt" } });
      writeIdentity(next, { ...record, era: undefined, rulesLevel: undefined, picture: undefined, official: undefined });
      expect(next).toMatchObject({ name: { chassis: "Edited", alternate: "Alt" }, techBase: "clan", year: 3070, tons: 35, notes: { overview: "n" } });
      expect(["era", "rulesLevel", "picture", "official"].filter((k) => k in next)).toEqual([]);
      writeIdentity(next, record);
      expect(next).toMatchObject({ era: "clan-invasion", rulesLevel: "advanced", picture: { dataUrl: "p" }, official: { book: "B" } });
    }
  });
});

describe("the fixed mounts after a base edit", () => {
  it("renames a new fixed mount whose id a pod already holds, and the mount that points at it, and clears the pod mark", () => {
    const base = chassis();
    // "m1" is a pod of the Prime; the edit puts a new fixed mount of that id in the base, and a fixed mount linked to it.
    const edited = [mount("f1"), mount("m1"), mount("l", { linkedTo: "m1", pod: true })];
    const fixed = fixedMountsAfter(base, edited);
    expect(fixed.map((m) => m.id)).toEqual(["f1", "m1-base-1", "l"]);
    expect(fixed.map((m) => m.linkedTo)).toEqual([undefined, undefined, "m1-base-1"]);
    expect(fixed.some((m) => m.pod !== undefined)).toBe(false);
    // The edit's own mounts are not changed.
    expect(edited[1]?.id).toBe("m1");
  });
  it("takes the next free suffix when that name is taken too", () => {
    const base = chassis();
    const fixed = fixedMountsAfter(base, [mount("m1"), mount("m1-base-1")]);
    expect(fixed.map((m) => m.id)).toEqual(["m1-base-2", "m1-base-1"]);
  });
  it("leaves a mount that was fixed before, or whose id no pod holds, as it is", () => {
    expect(fixedMountsAfter(chassis(), [mount("f1"), mount("fresh")]).map((m) => m.id)).toEqual(["f1", "fresh"]);
  });
});

describe("reading a stored chassis leniently", () => {
  const reading: ChassisReading<ToyBase, ToyConfiguration, ToyRecord> = {
    asRecord: (v) => ({
      id: "",
      editionId: typeof v.editionId === "string" ? v.editionId : DEFAULT_EDITION,
      name: { chassis: "", model: "" },
      techBase: v.techBase === "clan" ? "clan" : "inner-sphere",
      year: null,
      tons: typeof v.tons === "number" ? v.tons : 0,
      notes: isObject(v.notes) ? (Object.fromEntries(Object.entries(v.notes).filter(([, n]) => typeof n === "string")) as Record<string, string>) : {},
      mounts: Array.isArray(v.mounts) ? v.mounts.filter(isObject).map((m, i) => ({ id: typeof m.id === "string" ? m.id : `m${String(i)}`, weight: typeof m.weight === "number" ? m.weight : 0, ...(m.pod === true ? { pod: true as const } : {}) })) : [],
      ...(isObject(v.picture) && typeof v.picture.dataUrl === "string" ? { picture: { dataUrl: v.picture.dataUrl } } : {}),
    }),
    baseKeys: ["fixed", "mounts"],
    base: (read, stored) => ({ fixed: typeof stored.fixed === "number" ? stored.fixed : 0, mounts: read.mounts }),
    configurationExtraKeys: ["sinks"],
    configuration: (stored, into) => {
      if (typeof stored.sinks === "number") into.sinks = stored.sinks;
    },
  };
  it("is undefined for what is not a chassis (and 1 more checks, each labelled in the body)", () => {
    // is undefined for what is not a chassis
    expect([readChassis(null, reading), readChassis({}, reading), readChassis({ schema: 1, id: "x" }, reading)]).toEqual([undefined, undefined, undefined]);
    // fills what is missing, keeps unknown keys on the chassis, the base, each configuration and the name, and keeps what the family reads
    {
      const read = readChassis(
        {
          schema: 1,
          id: "toy",
          primaryId: "p",
          name: { chassis: "Toy", x: 1 },
          future: "kept",
          tons: 30,
          year: "not a year",
          base: { fixed: 4, extra: true, mounts: [{ id: "f1", weight: 2 }, "junk"] },
          configurations: [{ id: "p", code: "Prime", note: "kept", mounts: [{ id: "m1", weight: 1, pod: true }], sinks: 3, name: "Name", year: null, rulesLevel: "advanced", notes: { overview: "n", bad: 2 } }, 7, { code: "Q" }],
          notes: { overview: "top" },
          picture: { dataUrl: "pic" },
        },
        reading,
      );
      expect(read).toMatchObject({
        schema: 1,
        id: "toy",
        editionId: DEFAULT_EDITION,
        name: { chassis: "Toy", x: 1 },
        future: "kept",
        techBase: "inner-sphere",
        year: null,
        tons: 30,
        primaryId: "p",
        notes: { overview: "top" },
        picture: { dataUrl: "pic" },
        base: { fixed: 4, extra: true, mounts: [{ id: "f1", weight: 2 }] },
      });
      // The non-object configuration is dropped; the one with no id gets a numbered one and the one with no code an empty code; extra keys, the family's own fields and the shared ones all read.
      expect(read?.configurations).toEqual([
        { id: "p", code: "Prime", note: "kept", mounts: [{ id: "m1", weight: 1, pod: true }], sinks: 3, name: "Name", year: null, rulesLevel: "advanced", notes: { overview: "n" } },
        { id: "configuration-2", code: "Q", mounts: [] },
      ]);
    }
  });
});

describe("the Omni technology date, said once for every family", () => {
  const unit = (over: Record<string, unknown> = {}) => ({ editionId: DEFAULT_EDITION, techBase: "inner-sphere", year: 3060 as number | null, rulesLevel: "standard" as const, ...over });
  it("is nothing from the year Inner Sphere Omni technology is produced (3052), and when no year is set (and 2 more checks, each labelled in the body)", () => {
    // is nothing from the year Inner Sphere Omni technology is produced (3052), and when no year is set
    expect(omniTechnologyMessage(unit({ year: 3052 }))).toBeUndefined();
    expect(omniTechnologyMessage(unit({ year: null }))).toBeUndefined();
    // says Omni technology is not available before it, with its dates
    expect(omniTechnologyMessage(unit({ year: 3040 }))).toBe("Omni technology is not available in this year (Inner Sphere 3052).");
    expect(omniTechnologyMessage(unit({ year: 2800, techBase: "clan" }))).toBe("Omni technology is not available in this year (Clan 2856, prototypes about 2854).");
    // calls the Clan years before production a prototype, which needs Experimental rules, and not at Experimental
    expect(omniTechnologyMessage(unit({ year: 2855, techBase: "clan" }))).toBe("Before production Omni technology is a prototype, which needs Experimental rules (Clan 2856, prototypes about 2854).");
    expect(omniTechnologyMessage(unit({ year: 2855, techBase: "clan", rulesLevel: "experimental" }))).toBeUndefined();
  });
});

describe("a mark the books refuse", () => {
  it("is a mark on a record the family does not allow, and nothing else", () => {
    const refuse = () => ({ ok: false as const, why: "no" });
    const allow = () => ({ ok: true as const });
    expect([omniMarkRefused(refuse, { omni: {} }), omniMarkRefused(refuse, {}), omniMarkRefused(allow, { omni: {} })]).toEqual([true, false, false]);
  });
});

describe("what the core loads", () => {
  it("is no module of the 'Mech: it takes its copy helpers from the small shared module", () => {
    const source = readFileSync(resolve(process.cwd(), "packages/family-battletech/src/rules/omni-core.ts"), "utf8");
    const imports = [...source.matchAll(/^import (?!type)[^\n]* from "([^"]+)";$/gm)].map((m) => m[1]);
    expect(imports).not.toContain("./copy-edition");
    expect(imports.filter((path) => /mech|omni"|checks|copy-edition/.test(path ?? "") && path !== "./omni-core")).toEqual([]);
    expect(imports).toContain("./edition-fit");
  });
});
