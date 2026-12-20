import { describe, expect, it } from "vitest";
import { capitalMaxThrust, capitalSI, capitalSiRange, capitalTally, craftSiTons, craftTally, jumpSail, kfDrive, newAeroRecord, withDefaults } from "./aero";
import type { AeroRecord } from "./aero";
import type { AeroType } from "../data/aero";
import { aeroCost } from "./aero-bv";
import { checkAero } from "./aero-checks";
import { loadCatalog } from "./catalog";
import { eachRow } from "./each-row";

const catalog = await loadCatalog();

type Mounts = [arc: string, id: string, bay?: string, amount?: number][];
function unit(editionId: string, f: Partial<AeroRecord> & { unitType: string; tons: number }, mounts: Mounts = []): AeroRecord {
  const base = newAeroRecord({ id: "v", unitType: f.unitType as AeroType, tons: f.tons, safeThrust: f.thrust?.safe ?? 5, year: 3070, shape: f.shape ?? "aerodyne", use: f.use ?? "military" }, editionId);
  return {
    ...base,
    ...f,
    mounts: mounts.map(([arc, equipmentId, bay, amount], i) => ({ id: `m${i}`, equipmentId, name: equipmentId, arc, ...(bay === undefined ? {} : { bay }), ...(amount === undefined ? {} : { amount }) })),
  };
}
const kinds = (record: AeroRecord) => checkAero(record, catalog).map((f) => `${f.check}:${f.level}`);
const lasers: Mounts = [["NO", "medium-laser-is"], ["NO", "large-laser-is"]];

describe("small craft and DropShip rules check", () => {
  eachRow([
    ["structural integrity under the range", "tw-tm-so", { unitType: "dropship", tons: 3000, si: 2 }, [], "si:error"],
    ["structural integrity over the range", "tw-tm-so", { unitType: "dropship", tons: 3000, si: 400 }, [], "si:error"],
    ["armor points over what the armor and free points give", "aerotech2", { unitType: "dropship", tons: 3000, armor: { type: "standard", tons: 1, points: { NO: 900 } } }, [], "vessel-armor:error"],
    ["armor tons over the limit", "tw-tm-so", { unitType: "dropship", tons: 3000, armor: { type: "standard", tons: 900, points: {} } }, [], "vessel-armor:error"],
    ["fore sides that differ", "tw-tm-so", { unitType: "dropship", shape: "spheroid", tons: 3000 }, [["FL", "large-laser-is"], ["FR", "medium-laser-is"]], "vessel-arcs:error"],
    ["more weapons in an arc than it holds", "tw-tm-so", { unitType: "dropship", tons: 3000 }, Array.from({ length: 13 }, () => ["NO", "medium-laser-is"]), "vessel-arcs:note"],
    ["a named bay over the attack limit", "tw-tm-so", { unitType: "dropship", tons: 3000 }, Array.from({ length: 8 }, () => ["NO", "nac-10-is", "b1"]), "bays:error"],
    ["a named bay mixing weapon classes", "tw-tm-so", { unitType: "dropship", tons: 3000 }, [["NO", "medium-laser-is", "b1"], ["NO", "ac-10-is", "b1"]], "bays:error"],
    ["a named bay mixing sizes where the edition asks one", "aerotech2", { unitType: "dropship", tons: 3000 }, [["NO", "medium-laser-is", "b1"], ["NO", "large-laser-is", "b1"]], "bays:error"],
    ["not enough ammunition", "tw-tm-so", { unitType: "dropship", tons: 3000 }, [["NO", "ac-10-is", "b1"], ["NO", "ac-10-is", "b1"], ["NO", "ammo-ac-10-is", "b1"]], "ammo:warning"],
    ["a crew under the least", "tw-tm-so", { unitType: "dropship", tons: 3000, crew: 1 }, [], "crew:error"],
    ["more doors than the edition allows", "aerotech2-revised", { unitType: "dropship", tons: 3000, bays: [{ kind: "fighter", capacity: 6, doors: 9 }] }, [], "doors:error"],
    ["an arc that makes more heat than the sinks take away", "tw-tm-so", { unitType: "dropship", tons: 3000 }, Array.from({ length: 12 }, () => ["NO", "large-laser-is", "b1"]), "zero-heat:warning"],
    ["a bay hotter than the sinks, on the current rules", "tw-tm-so", { unitType: "dropship", tons: 3000 }, Array.from({ length: 12 }, () => ["NO", "large-laser-is", "b1"]), "hottest-bay:error"],
    ["Clan armor on an Inner Sphere unit", "tw-tm-so", { unitType: "dropship", tons: 3000, armor: { type: "ferro-aluminum-clan", tons: 5, points: {} } }, [], "armor-tech:warning"],
    ["ship systems over the most the unit may carry", "tw-tm-so", { unitType: "warship", tons: 100000, systems: { "docking-hardpoint": 50 } }, [], "systems:error"],
    ["capital armor tons over the limit", "aerotech2-revised", { unitType: "warship", tons: 100000, thrust: { safe: 3 }, armor: { type: "standard", tons: 90000, points: {} } }, [], "vessel-armor:error"],
    ["a part the edition does not offer", "aerotech2", { unitType: "small-craft", tons: 100, armor: { type: "light-ferro-aluminum", tons: 1, points: {} } }, [], "engine:warning"],
  ] as [string, string, Partial<AeroRecord> & { unitType: string; tons: number }, Mounts, string][])("%s", (_label, editionId, build, mounts, expected) => {
    expect(kinds(unit(editionId, build, mounts))).toContain(expected);
  });

  it("a sound DropShip raises no error or warning, and its leftover weight is cargo", () => {
    const ok = unit("tw-tm-so", { unitType: "dropship", tons: 3000, crew: 10 }, lasers);
    expect(kinds(ok).filter((k) => !k.endsWith(":note"))).toEqual([]);
  });

  it("each edition's check names its own page", () => {
    const record = (editionId: string) => unit(editionId, { unitType: "dropship", tons: 3000, si: 2 });
    const cite = (editionId: string) => checkAero(record(editionId), catalog).find((f) => f.check === "si")?.cite;
    expect([cite("aerotech2"), cite("aerotech2-revised"), cite("tw-tm-so")]).toEqual(["AeroTech 2, p. 44", "AeroTech 2: Revised Edition, p. 62", "TechManual, p. 187"]);
  });

  it("holds every large craft in every edition to its sinks arc by arc, a warning with that edition's page", () => {
    const lasers = (arc: string, n: number): Mounts => Array.from({ length: n }, () => [arc, "large-laser-is"]);
    const cites = [
      ["aerotech2", "AeroTech 2, p. 12"],
      ["aerotech2-revised", "AeroTech 2: Revised Edition, p. 22"],
      ["tw-tm-so", "Strategic Operations: Advanced Aerospace Rules, pp. 11, 139"],
    ];
    for (const [edition, cite] of cites) {
      for (const [unitType, tons] of [["dropship", 3000], ["warship", 500000]] as const) {
        const found = checkAero(unit(edition ?? "", { unitType, tons }, lasers("NO", 600)), catalog).filter((f) => f.check === "zero-heat");
        expect(found, `${edition ?? ""} ${unitType}`).toMatchObject([{ level: "warning", cite }]);
      }
    }
    expect(checkAero(unit("tw-tm-so", { unitType: "dropship", tons: 3000 }, lasers("NO", 2)), catalog).filter((f) => f.check === "zero-heat")).toEqual([]);
  });

  it("checks the other tech base's armor only where we have the page, the current edition's TechManual", () => {
    const clanArmor = (edition: string) => unit(edition, { unitType: "dropship", tons: 3000, armor: { type: "ferro-aluminum-clan", tons: 5, points: {} } });
    expect(checkAero(clanArmor("tw-tm-so"), catalog).find((f) => f.check === "armor-tech")).toMatchObject({ cite: "TechManual, p. 191" });
    expect(checkAero(clanArmor("aerotech2"), catalog).map((f) => f.check)).not.toContain("armor-tech");
  });

  it("the Inner Sphere weapons of AeroTech 2 are not for a Clan unit, but its capital weapons serve both", () => {
    const clan = (mounts: Mounts) => unit("aerotech2", { unitType: "dropship", tons: 3000, techBase: "clan" }, mounts);
    expect(checkAero(clan([["NO", "medium-laser-is"]]), catalog).map((f) => f.check)).toContain("equipment");
    expect(checkAero(clan([["NO", "nac-10-is"]]), catalog).filter((f) => f.check === "equipment" && f.level === "warning")).toEqual([]);
  });
});

describe("a vessel built to tow", () => {
  it("adds a tenth to the mass of its structure under AeroTech 2 only, and the check notes the book's other reading", () => {
    const tow = (editionId: string) => unit(editionId, { unitType: "dropship", tons: 3000, si: 10, towing: true });
    expect([craftSiTons(tow("aerotech2")), craftSiTons(tow("tw-tm-so")), craftSiTons({ ...tow("aerotech2"), towing: false })]).toEqual([165, 150, 150]);
    expect(checkAero(tow("aerotech2"), catalog).map((f) => f.check)).toContain("towing");
    expect(checkAero(tow("tw-tm-so"), catalog).map((f) => f.check)).not.toContain("towing");
  });

  it("weighs the 100-ton towing adapter the record carries, names the footnote's page, and keeps the flag through a save", () => {
    const tug = { ...unit("aerotech2", { unitType: "dropship", tons: 3000, towing: true }), systems: { "towing-adapter": 1 } };
    expect(craftTally(tug).lines).toContainEqual({ label: "Towing adapter", tons: 100 });
    expect(checkAero(tug, catalog).find((f) => f.check === "towing")?.message).toContain("p. 47");
    expect(withDefaults(JSON.parse(JSON.stringify(tug)) as unknown)?.towing).toBe(true);
  });
});

describe("WarShip drive", () => {
  const warship = (editionId: string, engine: string, safe: number) => unit(editionId, { unitType: "warship", tons: 500000, engine: { type: engine }, thrust: { safe } });

  it("under Strategic Operations a station-keeping WarShip has Max Thrust 1 and Structural Integrity 1 to 30, with a note that the book prints no range", () => {
    const ship = warship("tw-tm-so", "station-keeping", 0);
    expect([capitalMaxThrust(ship), capitalSiRange(ship), capitalSI(ship)]).toEqual([1, { min: 1, max: 30 }, 1]);
    expect(checkAero(ship, catalog).find((f) => f.check === "si")).toMatchObject({ level: "note", cite: "Strategic Operations: Advanced Aerospace Rules, p. 135" });
  });

  eachRow([
    ["aerotech2", "AeroTech 2, p. 44"],
    ["aerotech2-revised", "AeroTech 2: Revised Edition, p. 61"],
  ])("%s refuses it with the page: choose a Safe Thrust of 1 or more", (editionId, cite) => {
    const found = checkAero(warship(editionId, "station-keeping", 0), catalog).find((f) => f.check === "si");
    expect(found).toMatchObject({ level: "error", cite });
    expect(found?.message).toContain("Safe Thrust of 1 or more");
  });
});

describe("a ship kept as its designer made it", () => {
  const ship = (asDesigned?: AeroRecord["asDesigned"]) => unit("aerotech2-revised", { unitType: "warship", tons: 100000, si: 30, thrust: { safe: 2 }, ...(asDesigned ? { asDesigned } : {}) });
  const lineOf = (record: AeroRecord, label: string) => capitalTally(record, catalog).lines.find((l) => l.label === label)?.tons;
  const costOf = (record: AeroRecord) => (aeroCost(record, catalog)?.lines ?? []).map((l) => l.label).filter((label) => /^K-F|^Jump sail/.test(label));

  it("has the K-F drive and sail its record gives, or none, and pays for what it has", () => {
    expect([lineOf(ship(), "K-F drive"), (lineOf(ship(), "Jump sail") ?? 0) > 0]).toEqual([45250, true]);
    const none = ship({ kfTons: 0, sail: false });
    expect([kfDrive(none), jumpSail(none), lineOf(none, "K-F drive"), lineOf(none, "Jump sail"), costOf(none)]).toEqual([null, null, 0, 0, []]);
    const own = ship({ kfTons: 1100, sail: false });
    expect([kfDrive(own)?.tons, jumpSail(own), costOf(own).includes("Jump sail"), costOf(own).includes("K-F drive coil")]).toEqual([1100, null, false, true]);
    expect(checkAero(none, catalog).map((f) => f.message).join(" ")).toContain("no K-F drive, so it cannot jump by itself, and no jump sail");
  });

  it("may weigh over its tonnage by the tons its record gives, as a note, and no more", () => {
    const heavy = (overTons: number) => checkAero({ ...ship({ overTons }), fuelTons: 90000 }, catalog).find((f) => f.check === "weight");
    const over = -capitalTally({ ...ship(), fuelTons: 90000 }, catalog).remaining;
    expect(over).toBeGreaterThan(0);
    expect([heavy(over)?.level, heavy(over - 1)?.level]).toEqual(["note", "error"]);
    expect(heavy(over)?.message).toContain("as designed");
  });

  it("is read back from storage", () => {
    expect(withDefaults(JSON.parse(JSON.stringify(ship({ overTons: 2, kfTons: 0, sail: false }))))?.asDesigned).toEqual({ overTons: 2, kfTons: 0, sail: false });
  });
});
