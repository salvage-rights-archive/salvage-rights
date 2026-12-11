// Design quirks on Support Vehicles: what is kept, what the rules check says, what they leave alone and what a file takes. The units are
// made up. Who may take what is Campaign Operations' quirk tables (p. 228 and p. 232): "Vehicle" takes in Support Vehicles, and the
// fighter column takes in fixed-wing units and, for the positive quirks, airships. An airship's negative quirks are our own choice.
import { beforeAll, describe, expect, it } from "vitest";
import { QUIRKS } from "../../data/quirks";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { fromSvBlk, toSvBlk } from "./blk";
import { checkSv, markSvOfficial, svOfficialState } from "./checks";
import { svBv } from "./bv";
import { svCost } from "./cost";
import { svOffersQuirk, svQuirkTotals, svQuirkUnit, svQuirkWeapons } from "./quirks";
import { newSvRecord, svTally, withDefaults } from "./sv";
import type { SupportVehicleRecord, SvMount } from "./sv";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const gun = (id: string, equipmentId: string, more: Partial<SvMount> = {}): SvMount => ({ id, equipmentId, name: catalog.byId(equipmentId)?.name ?? id, location: "f", ...more });
const truck = (more: Partial<SupportVehicleRecord> = {}): SupportVehicleRecord => ({ ...newSvRecord({ id: "t", chassis: "Testbed Truck", model: "T-1", motive: "wheeled", tons: 10, year: 3000 }), ...more });
const flyer = (more: Partial<SupportVehicleRecord> = {}): SupportVehicleRecord => ({ ...newSvRecord({ id: "f", chassis: "Testbed Kite", model: "K-1", motive: "fixed-wing", tons: 20, year: 3000 }), ...more });
const said = (record: SupportVehicleRecord) => checkSv(record, catalog).filter((f) => f.check === "quirks");
const messages = (record: SupportVehicleRecord) => said(record).map((f) => f.message);
const custom = { id: "custom_a", name: "Cup Holders", kind: "positive" as const, scope: "unit" as const, effect: "Holds cups." };

describe("keeping a Support Vehicle's quirks", () => {
  it("keeps unit, weapon and custom quirks, and drops damaged ones without losing the item", () => {
    const kept = withDefaults(truck({ quirks: [{ id: "rugged_1" }], customQuirks: [custom], mounts: [gun("a", "machine-gun-is", { quirks: ["accurate"] })] }));
    expect(kept?.quirks).toEqual([{ id: "rugged_1" }]);
    expect(kept?.customQuirks).toEqual([custom]);
    expect(kept?.mounts[0]?.quirks).toEqual(["accurate"]);
    const damaged = withDefaults({ ...truck(), quirks: "rugged_1", customQuirks: [{ id: "x" }], mounts: [{ ...gun("a", "machine-gun-is"), quirks: 4 }] });
    expect(damaged?.quirks).toBeUndefined();
    expect(damaged?.customQuirks).toBeUndefined();
    expect(damaged?.mounts).toHaveLength(1);
    expect(damaged?.mounts[0]?.quirks).toBeUndefined();
  });
});

describe("the rules check of a Support Vehicle's quirks", () => {
  it("judges a quirk against the vehicle column", () => {
    {
      // says nothing of a quirk the vehicle column allows
      expect(messages(truck({ quirks: [{ id: "easy_maintain" }, { id: "hard_pilot" }] }))).toEqual([]);
    }
    {
      // warns of a 'Mech quirk, never as an error
      const found = said(truck({ quirks: [{ id: "cowl" }] }));
      expect(found.map((f) => f.message)).toContain("Cowl cannot be taken by this kind of unit.");
      expect(found.some((f) => f.level === "error")).toBe(false);
    }
    {
      // warns of the quirks the books keep for Combat Vehicles
      for (const [id, name] of [["searchlight", "Searchlight"], ["power_reverse", "Power Reverse"], ["scout_bike", "Scout Bike"], ["trailer_hitch", "Trailer Hitch"]] as const) {
        expect(messages(truck({ quirks: [{ id }] })), id).toEqual([`${name} is for Combat Vehicles only; a Support Vehicle cannot take it.`, ...(id === "power_reverse" ? ["Positive quirks are worth 3 points and negative ones 0. The book recommends balancing them, and leaves it to the group."] : []), ...(id === "scout_bike" || id === "trailer_hitch" ? [`Positive quirks are worth ${id === "scout_bike" ? "2" : "1"} points and negative ones 0. The book recommends balancing them, and leaves it to the group.`] : [])]);
      }
    }
    {
      // holds Gas Hog back from fusion and fission only, naval units too
      const hog = (type: string, motive = "wheeled") => messages(truck({ motive, quirks: [{ id: "gas_hog" }], engine: { type, rating: "D" } }));
      expect(hog("steam")).toEqual([]);
      expect(hog("battery")).toEqual([]);
      expect(hog("fusion")).toEqual(["Gas Hog cannot be taken by a fusion or fission powered ground or naval unit."]);
      expect(hog("fission", "naval")).toEqual(["Gas Hog cannot be taken by a fusion or fission powered ground or naval unit."]);
      expect(hog("fusion", "vtol")).toEqual([]);
    }
    {
      // keeps the other restrictions of vehicles
      expect(messages(truck({ quirks: [{ id: "vtol_rotor_dual" }] }))).toContain("Dual Rotors is for VTOLs only.");
      expect(messages(truck({ quirks: [{ id: "fragile_fuel" }], engine: { type: "fusion", rating: "E" } }))).toContain("Fragile Fuel Tank is for vehicles with a combustion engine.");
      expect(messages(truck({ quirks: [{ id: "oversized" }] }))).toContain("Oversized is for units of 60 tons or more.");
      // The books' "light weight class" is not a Support Vehicle size, so nothing is said.
      expect(messages(truck({ quirks: [{ id: "rumble_seat" }] }))).toEqual([]);
    }
  });

  it("counts weapons, points findings and prices aerospace quirks", () => {
    {
      // counts a row of identical weapons as that many weapons
      const lasers = (qty: number) => messages(truck({ quirks: [{ id: "em_inter_whole" }], mounts: [gun("a", "medium-laser-is", { qty })] }));
      expect(lasers(1)).toContain("EM Interference of the whole unit needs more than one energy weapon.");
      expect(lasers(2)).not.toContain("EM Interference of the whole unit needs more than one energy weapon.");
      const record = truck({ quirks: [{ id: "anti_air" }], mounts: [gun("a", "medium-laser-is", { qty: 3 })] });
      // 15 damage in all: 1 point per 7, up.
      expect(svQuirkTotals(record, catalog)).toEqual({ positive: 3, negative: 0 });
      expect(svQuirkWeapons(record, catalog).map((w) => w.id)).toEqual(["a"]);
    }
    {
      // takes an infantry weapon of a Small unit as a weapon
      const rifle = catalog.all().find((r) => r.infantry !== undefined && r.infantry.mode !== "Melee");
      expect(rifle).toBeDefined();
      const record = truck({ tons: 3, mounts: [gun("a", rifle?.id ?? "", { quirks: ["accurate"] })] });
      expect(messages(record).filter((m) => m.includes("not a weapon"))).toEqual([]);
      expect(svQuirkWeapons(record, catalog).map((w) => w.id)).toEqual(["a"]);
    }
    {
      // points a weapon's finding at the item
      const found = said(truck({ mounts: [gun("a", "machine-gun-is", { quirks: ["em_interference"] })] }));
      expect(found[0]?.where).toEqual({ mountId: "a" });
    }
    {
      // judges an airship and a fixed-wing unit by their own column
      expect(messages(flyer({ quirks: [{ id: "atmo_instability" }, { id: "weak_undercarriage" }] }))).toEqual([]);
      expect(messages(flyer({ quirks: [{ id: "searchlight" }] }))).toContain("Searchlight cannot be taken by this kind of unit.");
      expect(messages(flyer({ motive: "airship", quirks: [{ id: "weak_undercarriage" }] }))).toContain("Weak Undercarriage cannot be taken by this kind of unit.");
      // The combustion engine and ground-power bars are the vehicle column's, not the fighters'.
      expect(messages(flyer({ quirks: [{ id: "fragile_fuel" }, { id: "gas_hog" }], engine: { type: "fusion", rating: "E" } })).filter((m) => !m.startsWith("Positive"))).toEqual([]);
    }
    {
      // asks an airship for the fuel or the ejection seat a quirk is about
      const solar = flyer({ motive: "airship", engine: { type: "solar", rating: "D" }, quirks: [{ id: "gas_hog" }, { id: "fragile_fuel" }] });
      expect(messages(solar)).toEqual(expect.arrayContaining(["Gas Hog is for a unit that burns fuel; this one burns none.", "Fragile Fuel Tank is for a unit that burns fuel; this one burns none."]));
      expect(messages(flyer({ motive: "airship", quirks: [{ id: "gas_hog" }, { id: "fragile_fuel" }] }))).toEqual([]);
      const eject = (mounts: SvMount[]) => messages(flyer({ motive: "airship", quirks: [{ id: "difficult_eject" }], mounts }));
      expect(eject([])).toEqual(["Difficult Ejection needs an ejection seat on an airship."]);
      expect(eject([gun("s", "ejection-seat-is", { location: "body" })])).toEqual([]);
    }
    {
      // prices the aerospace quirks
      expect(svQuirkTotals(flyer({ quirks: [{ id: "atmo_flyer" }, { id: "internal_bomb" }, { id: "atmo_instability" }, { id: "weak_undercarriage" }] }), catalog)).toEqual({ positive: 6, negative: 3 });
    }
  });

});

describe("what a Support Vehicle is offered", () => {
  const offered = (record: SupportVehicleRecord, kind: "positive" | "negative", scope: "unit" | "weapon") =>
    QUIRKS.filter((q) => q.kind === kind && q.scope === scope && q.units.includes(svQuirkUnit(record)) && !q.legacy && svOffersQuirk(record, q)).map((q) => q.id).sort();
  const airship = () => flyer({ motive: "airship" });
  const sorted = (words: string) => words.split(" ").sort();
  const POSITIVE = sorted("atmo_flyer combat_computer easy_maintain easy_pilot fast_reload good_rep_1 good_rep_2 imp_com imp_life_support imp_target_long imp_target_med imp_target_short internal_bomb rugged_1 rugged_2 rumble_seat ubiquitous_clan ubiquitous_is");
  const POSITIVE_WEAPON = sorted("accurate fast_reload imp_cooling mod_weapons");
  const AIRSHIP = sorted("atmo_instability bad_rep_clan bad_rep_is difficult_eject difficult_maintain em_inter_whole fragile_fuel gas_hog hard_pilot illegal_design non_standard obsolete poor_performance poor_target_long poor_target_med poor_target_short poor_work prototype ramshackle sensor_ghosts");
  const AIRSHIP_WEAPON = sorted("ammo_feed_problems em_interference inaccurate non_functional");

  it("offers quirks by vehicle kind", () => {
    {
      // offers a ground unit the vehicle column less the Combat Vehicle quirks
      const ids = [...offered(truck(), "positive", "unit"), ...offered(truck(), "negative", "unit")];
      expect(ids).toContain("easy_maintain");
      expect(ids).toContain("vtol_rotor_dual");
      for (const id of ["searchlight", "power_reverse", "scout_bike", "trailer_hitch", "atmo_flyer"]) expect(ids).not.toContain(id);
    }
    {
      // offers a fixed-wing unit the fighter column, less Un-streamlined
      expect(offered(flyer(), "positive", "unit")).toEqual(POSITIVE);
      expect(offered(flyer(), "positive", "weapon")).toEqual(POSITIVE_WEAPON);
      expect(offered(flyer(), "negative", "unit")).toEqual([...AIRSHIP, ...sorted("cramped_cockpit no_eject poor_life_support weak_undercarriage")].sort());
      expect(offered(flyer(), "negative", "weapon")).toEqual([...AIRSHIP_WEAPON, "no_cooling", "poor_cooling"].sort());
    }
    {
      // offers an airship the same positive quirks, and the negative ones that fit an airship
      expect(offered(airship(), "positive", "unit")).toEqual(POSITIVE);
      expect(offered(airship(), "positive", "weapon")).toEqual(POSITIVE_WEAPON);
      expect(offered(airship(), "negative", "unit")).toEqual(AIRSHIP);
      expect(offered(airship(), "negative", "weapon")).toEqual(AIRSHIP_WEAPON);
    }
  });

});

describe("quirks and the figures", () => {
  it("leaves the figures and the Official mark alone", () => {
    {
      // leave weight and Battle Value alone, and only Good Reputation changes cost
      const plain = truck({ mounts: [gun("a", "machine-gun-is")] });
      const quirked = truck({ quirks: [{ id: "easy_maintain" }], customQuirks: [custom], mounts: [gun("a", "machine-gun-is", { quirks: ["accurate"] })] });
      expect(svTally(quirked, catalog)).toEqual(svTally(plain, catalog));
      expect(svBv(quirked, catalog).total).toBe(svBv(plain, catalog).total);
      expect(svCost(quirked, catalog).total).toBe(svCost(plain, catalog).total);
      const liked = svCost({ ...plain, quirks: [{ id: "good_rep_1" }] }, catalog);
      expect(liked.total).toBeCloseTo(svCost(plain, catalog).total * 1.1, 1);
      expect(liked.lines.map((l) => l.label)).toContain("Good Reputation");
      expect(svCost({ ...plain, techBase: "clan", quirks: [{ id: "good_rep_1" }] }, catalog).total).toBe(svCost({ ...plain, techBase: "clan" }, catalog).total);
    }
    {
      // do not take the Official mark away
      const record = truck({ mounts: [gun("a", "machine-gun-is")] });
      markSvOfficial(record, "Technical Readout");
      record.quirks = [{ id: "easy_maintain" }];
      record.customQuirks = [custom];
      const mount = record.mounts[0];
      if (mount) mount.quirks = ["accurate"];
      expect(svOfficialState(record)).toEqual({ official: true, book: "Technical Readout" });
      record.tons += 1;
      expect(svOfficialState(record).official).toBe(false);
    }
  });

});

describe("quirks in a Support Vehicle file", () => {
  const back = (record: SupportVehicleRecord) => {
    const made = fromSvBlk(toSvBlk(record, catalog).text, catalog, "total-warfare", "2026-12-08T00:00:00.000Z", () => crypto.randomUUID());
    if (!made.ok) throw new Error(made.message);
    return made;
  };

  it("writes quirks into a Support Vehicle file", () => {
    {
      // writes them, one line for each weapon of a row, and reads them back with no note
      const read = back(truck({ quirks: [{ id: "rugged_1" }], mounts: [gun("a", "machine-gun-is", { qty: 2, quirks: ["accurate"] })] }));
      expect(read.record.quirks).toEqual([{ id: "rugged_1" }]);
      expect(read.record.mounts.map((m) => m.quirks)).toEqual([["accurate"], ["accurate"]]);
      expect(read.notes.filter((n) => /quirk/i.test(n))).toEqual([]);
    }
    {
      // warns by name of a custom quirk it cannot write
      const file = toSvBlk(truck({ quirks: [{ id: "custom_a" }], customQuirks: [custom] }), catalog);
      expect(file.warnings).toContain("Cup Holders has no MegaMek code, so it is not in the file.");
      expect(file.text).not.toContain("custom_a");
    }
  });

});
