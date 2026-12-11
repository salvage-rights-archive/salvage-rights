// Items one trooper carries and the squad support weapon (TechManual p. 270, with the errata v2.2 entries for pp. 171 and 270), on made-up suits.
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { checkBa } from "./checks";
import { build, squadShareKg } from "./construct";
import { newBaRecord } from "./record";
import type { BaMount, BaRecord, BaTechBase } from "./record";
import { eachRow } from "../each-row";

const catalog = await loadCatalog();
let n = 0;
const item = (id: string, extra: Partial<BaMount> = {}): BaMount => ({ id: `m${String((n += 1))}`, equipmentId: id, name: id, location: "body", ...extra });
const suit = (mounts: BaMount[], techBase: BaTechBase = "inner-sphere", troopers = 4): BaRecord => ({ ...newBaRecord({ weightClass: "heavy", techBase, year: 3070, troopers }), mounts });
const bareKg = (techBase: BaTechBase = "inner-sphere") => build(suit([], techBase), catalog).totalKg;
const errors = (record: BaRecord) => checkBa(record, catalog).filter((f) => f.level === "error");
const messages = (record: BaRecord) => errors(record).map((f) => f.message).join("\n");

describe("the squad support weapon's weight", () => {
  it("adds half the weapon to every Inner Sphere suit and two fifths to every Clan one", () => {
    expect(build(suit([item("ba-small-laser-is", { squadSupport: true })]), catalog).totalKg).toBe(bareKg() + 100);
    expect(build(suit([item("ba-small-laser-clan", { squadSupport: true })], "clan"), catalog).totalKg).toBe(bareKg("clan") + 80);
  });

  it("rounds the share up to a whole kilogram", () => {
    expect(squadShareKg(101, "inner-sphere")).toBe(51);
    expect(squadShareKg(35, "clan")).toBe(14);
    expect(squadShareKg(200, "clan")).toBe(80);
    expect(build(suit([item("ba-magshot-gauss-rifle-is", { squadSupport: true })]), catalog).totalKg).toBe(bareKg() + 88);
  });

  it("shares the ammunition's weight too", () => {
    // 60 kg of launcher and 5 missiles of 8.3 kg: half of 101.5 kg, rounded up.
    const b = build(suit([item("ba-lrm-1-is", { squadSupport: true, shots: 5 })]), catalog);
    expect(b.totalKg).toBe(bareKg() + 51);
    expect(b.lines.filter((l) => l.label.includes("LRM")).map((l) => l.kg)).toEqual([51]);
  });

  it("takes the slots of the whole weapon and ammunition in one location, and counts as a weapon there", () => {
    const b = build(suit([item("ba-lrm-1-is", { squadSupport: true, shots: 5 })]), catalog);
    expect(b.slots.body).toMatchObject({ items: 2, ammo: 2 });
    expect(b.weapons.body).toBe(1);
    // A light TAG is not a weapon in the table, but the mount counts as one (errata v2.2 to p. 270).
    expect(build(suit([item("ba-light-tag-is", { squadSupport: true, location: "la" })]), catalog).weapons.la).toBe(1);
  });

  it("is over its weapon limit like any weapon", () => {
    const record = suit([item("ba-small-laser-is", { location: "ra" }), item("ba-light-tag-is", { squadSupport: true, location: "ra" })]);
    expect(messages(record)).toContain("limit");
  });
});

describe("what a squad support mount may not be", () => {
  it("is not for a quad", () => {
    const quad = { ...suit([item("ba-small-laser-is", { squadSupport: true })]), body: "quad" as const, ground: 2 };
    expect(messages(quad)).toContain("quad suit may not");
  });

  it("is one to a suit", () => {
    const two = suit([item("ba-small-laser-is", { squadSupport: true }), item("ba-flamer-is", { squadSupport: true })]);
    expect(messages(two)).toContain("one squad support weapon");
    expect(build(two, catalog).totalKg).toBe(bareKg() + 100 + 75);
  });

  eachRow(["ba-camo-system-is", "ba-extended-life-support-is", "ba-jump-booster-is", "ba-magnetic-clamps-is", "ba-mission-equipment-is", "ba-space-operations-adaptation-is"])("may not hold %s", (id) => {
    expect(errors(suit([item(id, { squadSupport: true })])).some((f) => f.message.includes("squad support mount may not hold"))).toBe(true);
  });

  it("may hold a light TAG", () => {
    expect(errors(suit([item("ba-light-tag-is", { squadSupport: true, location: "la" })])).some((f) => f.check === "squad")).toBe(false);
  });
});

describe("one trooper's items", () => {
  it("count only for that trooper, and the suit's weight is the heaviest", () => {
    const b = build(suit([item("ba-small-laser-is", { trooper: 3 })]), catalog);
    expect(b.suits?.map((s) => s.totalKg)).toEqual([bareKg(), bareKg(), bareKg() + 200, bareKg()]);
    expect(b.totalKg).toBe(bareKg() + 200);
    expect(b.lines.reduce((sum, l) => sum + l.kg, 0)).toBe(b.totalKg);
  });

  it("are listed nowhere when every suit is alike", () => {
    expect(build(suit([item("ba-small-laser-is")]), catalog).suits).toBeUndefined();
  });

  it("show the fullest suit's slots, not the sum of them all", () => {
    const b = build(suit([item("ba-small-laser-is", { trooper: 1 }), item("ba-small-laser-is", { trooper: 2 })]), catalog);
    expect(b.slots.body?.items).toBe(1);
    expect(b.weapons.body).toBe(1);
  });

  it("make the over-weight finding name the trooper", () => {
    const record = suit([item("ba-heavy-medium-laser-clan", { trooper: 3, location: "body" })]);
    const over = errors({ ...record, mixed: true, ground: 3, armor: { type: "standard", points: 10 } }).filter((f) => f.check === "weight");
    expect(over).toHaveLength(1);
    expect(over[0]?.message).toMatch(/^Trooper 3: /);
  });

  it("check slots and the weapon limit suit by suit", () => {
    const apart = suit([1, 2, 3, 4].map((trooper) => item("ba-small-laser-is", { trooper, location: "ra" })));
    expect(errors(apart).filter((f) => f.check === "slots")).toEqual([]);
    const together = suit([item("ba-small-laser-is", { trooper: 2, location: "ra" }), item("ba-small-laser-is", { location: "ra" })]);
    expect(errors(together).filter((f) => f.check === "slots").map((f) => f.message)).toEqual([expect.stringMatching(/^Trooper 2: .*limit/)]);
  });

  it("may each be one of a kind the suit has one of", () => {
    const apart = suit([item("ba-parafoil-is", { trooper: 1 }), item("ba-parafoil-is", { trooper: 2 })]);
    expect(errors(apart).filter((f) => f.check === "equipment")).toEqual([]);
    const twice = suit([item("ba-parafoil-is", { trooper: 1 }), item("ba-parafoil-is")]);
    expect(errors(twice).filter((f) => f.check === "equipment")).toHaveLength(1);
  });

  it("say that the tournament rules want every trooper alike", () => {
    expect(checkBa(suit([item("ba-small-laser-is", { trooper: 1 })]), catalog).some((f) => f.check === "squad" && f.level === "note")).toBe(true);
  });

  it("name a trooper the squad no longer has, and keep the item", () => {
    const record = suit([item("ba-small-laser-is", { trooper: 5 })]);
    const found = errors(record).filter((f) => f.check === "squad");
    expect(found.map((f) => f.message)).toEqual([expect.stringContaining("trooper 5")]);
    expect(found[0]?.where?.mountId).toBe(record.mounts[0]?.id);
    expect(build(record, catalog).totalKg).toBe(bareKg());
  });

  it("hold for a squad of one", () => {
    const record = suit([item("ba-small-laser-is", { trooper: 1 }), item("ba-flamer-is", { squadSupport: true, location: "la" })], "inner-sphere", 1);
    expect(build(record, catalog).totalKg).toBe(bareKg() + 200 + 75);
    expect(errors(record).filter((f) => f.check === "squad")).toEqual([]);
  });
});
