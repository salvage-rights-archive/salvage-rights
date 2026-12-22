// The Fan-made ProtoMech rules built from Solaris7 Custom Weaponry pages: the ProtoLAM (page 676), the Inner Sphere ProtoMech link
// that came before the official interface cockpit (page 703) and the hardened armor (page 1026). docs/solaris7-weapons-figures.md says which figures are the page's and which are ours.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { tally } from "./build";
import { checkProto, protoLowestLevel } from "./checks";
import { protoLamFighter } from "./config";
import { armorChoices, cockpitChoices, configChoices } from "./options";
import { isMixed } from "./offered";
import { protoBattleValue, protoCost } from "./rating";
import { newProtoRecord } from "./record";
import type { ProtoRecord } from "./record";
import { PROTO_PROTOLAM } from "../../data/protomech";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A 6 ton ProtoMech, Walking MP 4, with 10 armor points, at Fan-made rules in 3067. */
const proto = (extra: Partial<ProtoRecord> = {}): ProtoRecord => {
  const record = { ...newProtoRecord({ chassis: "Fan", model: "1", tons: 6, walk: 4, year: 3067 }), rulesLevel: "fan-made" as const, ...extra };
  record.armor = { ...record.armor, t: 10 };
  return record;
};
const kgOf = (record: ProtoRecord, label: string) => tally(record, catalog).lines.find((l) => l.label === label)?.kg;
const errors = (record: ProtoRecord, check: string) => checkProto(record, catalog).filter((f) => f.check === check && f.level === "error");

describe("the ProtoLAM (Solaris7 page 676)", () => {
  it("weighs, prices and flies as the page says", () => {
    const plain = proto();
    const lapm = proto({ configuration: "protolam" });
    // conversion equipment of a tenth of the tonnage: 600 kg on 6 tons
    expect(kgOf(lapm, "LAM conversion equipment")).toBe(600);
    expect(kgOf(plain, "LAM conversion equipment")).toBeUndefined();
    // priced as a Land-Air 'Mech's conversion: 0.75 of the structure and equipment, before the multiplier
    const [a, b] = [protoCost(plain, catalog), protoCost(lapm, catalog)];
    expect(b.conversion).toBeCloseTo(PROTO_PROTOLAM.costShare * (b.structural + b.equipment), 6);
    expect(b.total).toBeGreaterThan(a.total);
    expect(a.conversion).toBe(0);
    // thrust equals the Walking MP; 30 fuel points
    expect(protoLamFighter(lapm)).toEqual({ safe: 4, max: 6, fuel: 30 });
    expect(protoBattleValue(lapm, catalog).total).toBe(protoBattleValue(plain, catalog).total);
  });

  it("is offered only at Fan-made rules: a prototype from 3060, in production from 3065", () => {
    const ids = (r: ProtoRecord) => configChoices(r).map((c) => c.id);
    expect(ids(proto())).toContain("protolam");
    expect(ids(proto({ rulesLevel: "experimental" }))).not.toContain("protolam");
    // its prototype years are Fan-made too, not Experimental
    expect(ids(proto({ year: 3062 }))).toContain("protolam");
    expect(ids(proto({ year: 3062, rulesLevel: "experimental" }))).not.toContain("protolam");
    expect(ids(proto({ year: 3059 }))).not.toContain("protolam");
    expect(protoLowestLevel(proto({ configuration: "protolam" }), catalog)).toBe("fan-made");
    expect(protoLowestLevel(proto({ configuration: "protolam", year: 3062 }), catalog)).toBe("fan-made");
  });
});

describe("the hardened ProtoMech armor (Solaris7 page 1026)", () => {
  it("weighs, costs and counts a third more than standard armor, at Fan-made rules only", () => {
    const [plain, hard] = [proto(), proto({ armorType: "hardened" })];
    const placed = kgOf(plain, "Standard ProtoMech armor") ?? 0;
    expect(placed).toBeGreaterThan(0);
    expect(kgOf(hard, "Hardened ProtoMech armor")).toBeCloseTo((placed * 4) / 3, 6);
    expect(protoCost(hard, catalog).lines.find((l) => l.label === "Hardened ProtoMech armor")?.cost).toBeCloseTo(((protoCost(plain, catalog).lines.find((l) => l.label === "Standard ProtoMech armor")?.cost ?? 0) * 4) / 3, 6);
    expect(protoBattleValue(hard, catalog).defensive.armor).toBeCloseTo((protoBattleValue(plain, catalog).defensive.armor * 4) / 3, 6);
    const ids = (r: ProtoRecord) => armorChoices(r).map((c) => c.id);
    expect(ids(plain)).toContain("hardened");
    expect(ids(proto({ rulesLevel: "experimental" }))).not.toContain("hardened");
    expect(protoLowestLevel(hard, catalog)).toBe("fan-made");
  });
});

describe("the Inner Sphere ProtoMech link (Solaris7 page 703)", () => {
  it("is built as the interface cockpit is, and makes the unit Mixed Technology", () => {
    const link = proto({ cockpit: "is-link", techBase: "mixed" });
    expect(kgOf(link, "Cockpit")).toBe(500);
    expect(protoCost(link, catalog).lines.find((l) => l.label.startsWith("Inner Sphere ProtoMech link"))?.cost).toBe(1_000_000);
    expect(isMixed({ techBase: "clan", cockpit: "is-link" })).toBe(true);
    expect(errors(proto({ cockpit: "is-link" }), "tech-base")).toHaveLength(1);
    expect(errors(link, "tech-base")).toHaveLength(0);
    expect(protoLowestLevel(link, catalog)).toBe("fan-made");
  });

  it("is a prototype from 3058, in production from 3060, and gives way to the interface cockpit in 3071", () => {
    const ids = (r: ProtoRecord) => cockpitChoices(r).map((c) => c.id);
    expect(ids(proto({ year: 3062 }))).toEqual(["standard", "is-link"]);
    expect(ids(proto({ year: 3062, rulesLevel: "experimental" }))).toEqual(["standard"]);
    expect(ids(proto({ year: 3059 }))).toEqual(["standard", "is-link"]);
    expect(ids(proto({ year: 3059, rulesLevel: "experimental" }))).toEqual(["standard"]);
    expect(ids(proto({ year: 3057 }))).toEqual(["standard"]);
    expect(ids(proto({ year: 3072 }))).toEqual(["standard", "interface"]);
  });
});
