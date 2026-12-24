import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { weights } from "../mech";
import { remlabFile } from "./fixtures";
import { fromBuilderFile } from "./index";
import { remlabItem, remlabName } from "./remlab";
import { rowFinder } from "./skunkworks";

const catalog = await loadCatalog();
let id = 0;
function opened(file: Uint8Array) {
  const result = fromBuilderFile(file, catalog, "total-warfare", "2026-12-23T00:00:00.000Z", () => `id-${String(++id)}`);
  if (!result?.ok) throw new Error(result ? result.message : "not read");
  return result;
}
type Options = Parameters<typeof remlabFile>[0];
const mountsOf = (o: Options) => opened(remlabFile(o)).record.mounts.map((m) => `${m.name} ${String(m.location)}${m.rear ? " rear" : ""}`);

describe("RemLab's 'Mech files", () => {
  it("reads the name, the parts, the write-up and each item in its location", () => {
    const { record, notes } = opened(
      remlabFile({
        engine: "Fusion XL",
        sinks: ["Double", 12],
        structure: "Endo Steel",
        jump: 2,
        arms: ["Hatchet", "No Hand"],
        overview: "A test design.<br />\nIt has <b>two</b> lines &amp; an R&D mark.",
        items: [["ER Laser (Large)", "RA"], ["Medium Laser", "LTR"], ["LRM 10", "LT"], ["Ammo (LRM 10) 12", "LT"], ["Artemis IV FCS", "LT"], ["Ammo (MG) 100", "RT"], ["Machine Gun", "H"], ["Jump Jet", "LL"], ["Jump Jet", "RL"], ["Double Heat Sink", "RT"], ["Double Heat Sink", "LA"]],
      }),
    );
    expect(record.name).toMatchObject({ chassis: "Test Walker", model: "TW-1" });
    expect(record).toMatchObject({ tons: 50, year: 3058, techBase: "inner-sphere", chassis: { engine: { type: "xl", rating: 250 }, heatSinks: { type: "double", count: 12 } } });
    expect(record.armor.CT).toMatchObject({ front: 9, rear: 3 });
    const mounts = record.mounts.map((m) => `${m.name} ${String(m.location)}${m.rear ? " rear" : ""}`);
    expect(mounts).toEqual(expect.arrayContaining(["ER Large Laser RA", "Medium Laser LT rear", "LRM 10 LT", "LRM 10 Ammo LT", "Artemis IV LT", "Machine Gun Ammo (Half Ton) RT", "Machine Gun HD", "Jump Jet LL", "Jump Jet RL", "Hatchet LA"]));
    expect(JSON.stringify(record.notes)).toContain("A test design. It has two lines & an R&D mark.");
    expect(notes.join(" ")).toMatch(/file of RemLab/);
    expect(notes.join(" ")).not.toMatch(/no free slot|left out|not in our equipment/);
  });

  it("splits a weapon over two locations, and leaves out what has no room or no place", () => {
    expect(mountsOf({ items: [["AC/20", "RTRA"]] }).join()).toMatch(/Autocannon\/20 (?:RT|RA)/);
    const { record, notes } = opened(remlabFile({ items: [["AC/20", "HR"], ["Medium Laser", ""]] }));
    expect(record.mounts.filter((m) => /Laser|20/.test(m.name))).toEqual([]);
    expect(notes.join(" ")).toMatch(/Autocannon\/20 does not fit where the file puts it \(HR\).*does not say where the Medium Laser is/);
  });

  it("gives a compact engine back the ten heat sinks the export forgets", () => {
    expect(opened(remlabFile({ engine: "Compact", sinks: ["Single", 1] })).record.chassis).toMatchObject({ engine: { type: "compact" }, heatSinks: { count: 11 } });
  });

  it("reads a Clan OmniMech on four legs with pods, MASC and a targeting computer", () => {
    const { record, notes } = opened(remlabFile({ tech: "Clan", kind: "OmniMech", legs: 4, engine: "Fusion XL", advanced: "MASC", aim: "Targeting Computer", items: [["ER PPC", "RT"], ["Targeting Computer", "RT"], ["MASC", "LT"]] }));
    expect(record).toMatchObject({ techBase: "clan", configuration: "quad" });
    expect(record.mounts.map((m) => `${m.name} ${String(m.location)}`)).toEqual(expect.arrayContaining(["ER PPC RT", "Targeting Computer RT", "MASC LT"]));
    expect(notes.join(" ")).toMatch(/what is in a pod/);
  });

  it.each([
    [{ armor: "Stealth" }, "stealth"],
    [{ armor: "Heavy Ferro-Fibrous" }, "heavy-ferro-fibrous"],
    [{ armor: "Ferro-Fiberous" }, "ferro-fibrous"],
    [{ armor: "Hardened" }, "hardened"],
    [{ armor: "Reactive" }, "reactive"],
  ] as [Options, string][])("knows the armor %j", (o, type) => {
    expect(opened(remlabFile(o)).record.chassis.armorType).toBe(type);
  });

  it("reads the odd cockpits, gyros and Triple-Strength Myomer", () => {
    const of = (o: Options) => opened(remlabFile(o)).record.chassis;
    expect(of({ cockpit: "Torso Mounted" }).cockpit).toMatch(/torso/);
    expect(of({ cockpit: "Small Cockpit" }).cockpit).toBe("small");
    expect(mountsOf({ cockpit: "Command Console" })).toContain("Cockpit Command Console HD");
    expect([of({ gyro: "Extra-Light" }).gyro, of({ gyro: "Heavy-duty" }).gyro, of({ gyro: "Compact" }).gyro]).toEqual(["xl", "heavy-duty", "compact"]);
    expect(of({ advanced: "Triple Strength" }).myomer).toBe("tsm");
  });

  it("says when an endo steel structure has no free slots", () => {
    const { notes } = opened(remlabFile({ structure: "Endo Steel", armor: "Heavy Ferro-Fibrous", items: [["AC/20", "RT"], ["AC/20", "LT"]] }));
    expect(notes.join(" ")).toMatch(/no free slot for \d+ of the 21 slots of its Heavy Ferro-Fibrous armor/);
  });

  it("tells the player of a file that holds another kind of unit", () => {
    expect(fromBuilderFile(remlabFile({ root: "fighter" }), catalog, "total-warfare", "", () => "x")).toEqual({ ok: false, message: expect.stringMatching(/RemLab file .* of a fighter/) as string });
  });

  it("weighs the design as our rules do", () => {
    const { record } = opened(remlabFile());
    expect(weights(record, catalog.factsOf).total).toBeGreaterThan(20);
  });

  it.each([
    ["Test Walker TW-1", "Test Walker", "TW-1"],
    ["TW-1X Test Walker", "Test Walker", "TW-1X"],
    ["Walker II", "Walker II", ""],
    ["Untitled", "", ""],
  ])("splits the name %s", (name, chassis, model) => {
    expect(remlabName(name)).toEqual({ chassis, model });
  });

  it.each([
    ["inner-sphere", ["ER Laser (Large)", "Pulse Laser (Medium)", "X-Pulse Laser (Small)", "PPC [Capacitor]", "Flamer (Vehicle)", "AC/2", "Ultra AC/20", "LB 5-X AC", "Rotary AC/5", "Light AC/2", "Multi-Missile Launcher 7", "Rocket Launcher 15", "Thunderbolt 10", "ELRM 15", "Arrow IV System", "Long Tom Cannon", "C3 Computer", "C3 Slave", "C3i Slave", "Guardian ECM Suite", "CASE II", "Ammo (uAC/5) 20", "Ammo (LB 10-X) 10", "Ammo (rAC/2) 45", "Ammo (LAC/5) 20", "Ammo (H-Gauss) 4", "Ammo (AMS) 12", "Ammo (Plasma) 10", "Ammo (SSRM 4) 25", "Ammo (T-Bolt 20) 3", "Ammo (Sniper-C) 10", "Ammo (Narc) 6"]],
    ["clan", ["Heavy Laser (Large)", "ER Pulse Laser (Small)", "ER Laser (Micro)", "Plasma Cannon", "Anti-Personel Gauss Rifle", "Hyper-Assault Gauss 30", "Streak LRM 15", "ATM 9", "Artemis V FCS", "Watchdog System", "Light TAG", "Anti-Personel Pod", "Ammo (AP Gauss) 40", "Ammo (HA Gauss 40) 3", "Ammo (Plasma) 10", "Ammo (SLRM 5) 24", "Ammo (LMG) 100", "Ammo (ATM 3) 20"]],
  ] as const)("finds a row of ours for every item it names, %s", (tech, names) => {
    const row = rowFinder(catalog, 0);
    expect(names.filter((name) => remlabItem(name, tech).some((tries) => !row(tries, tech)))).toEqual([]);
  });
});
