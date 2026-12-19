// Sampson Mechanized Industries' designs (the Archaeology-TRO entry): rebuilt from the archived 1998 site as custom, Fan-made units, at the printed figures, with a slip wherever a
// page does not add up. Each is offered by the book of its game in force when its page was published (the first capture, December 1998 to February 1999) and every later one:
// 'Mechs and vehicles under the Master Rules (1998 and Revised), Total Warfare and the Core Rulebook; the fighters and large craft under BattleSpace, AeroTech 2 (and Revised) and
// the current AeroTech rules.
import { beforeAll, describe, expect, it } from "vitest";
import { homebrewSpecOf } from "../data/homebrew-designs";
import { PLEIADES_DESIGNS, pleiadesDesignId } from "../data/pleiades-designs";
import { SAMPSON_FIGHTERS, SAMPSON_LARGE } from "../data/sampson-aero";
import { MASTER_RULES_SLIPS, SAMPSON_SPECS, offersSampsonDesigns, sampsonDesignId, sampsonEditionsOf, sampsonListFor, sampsonSlipsIn, sampsonSpecOf, sampsonYearOf } from "../data/sampson-designs";
import { editionsFrom, sampsonEntryOf, sampsonPublished } from "../data/sampson-editions";
import { checkAero } from "./aero-checks";
import { aeroReadyMadeBuilder } from "./aero-ready-made";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { homebrewDesignOf } from "./homebrew-designs";
import { officialState } from "./official";
import { sampsonBuilder } from "./ready-made";
import { sampsonAeroEditionsOf, sampsonAeroListFor, sampsonAeroOf, sampsonFighterId, sampsonFighterRecord, sampsonLargeId, sampsonLargeRecord } from "./sampson-aero";
import { sampsonDesignOf } from "./sampson-designs";
import { checkVehicle, vehicleOfficialState } from "./vehicle/checks";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const CLASSIC = ["bcr-tm", "total-warfare", "master-rules-revised", "master-rules-1998"];
const AERO = ["battlespace", "aerotech2", "aerotech2-revised", "tw-tm-so"];
const LATER_AERO = ["aerotech2", "aerotech2-revised", "tw-tm-so"];
const findingsOf = (designId: string, edition: string) => {
  const unit = sampsonDesignOf(designId, edition, catalog);
  return ("motive" in unit ? checkVehicle(unit, catalog) : runChecks(unit, catalog)).filter((finding) => finding.level === "error" || finding.level === "warning");
};
const specNamed = (name: string) => {
  const spec = SAMPSON_SPECS.find((one) => one.name === name);
  if (spec === undefined) throw new Error(`no spec ${name}`);
  return spec;
};

describe("when the pages were published, and so which editions offer them", () => {
  it("dates each design by the date its page prints, or else by its first capture (December 1998 or February 1999)", () => {
    for (const spec of SAMPSON_SPECS) {
      const published = sampsonPublished(sampsonEntryOf(spec));
      expect([spec.name, published?.printed, [1998, 1999].includes(sampsonYearOf(spec))]).toEqual([spec.name, false, true]);
    }
    expect(sampsonPublished("halifax")).toEqual({ page: "halifax.html", when: "16 September 1996", printed: true, year: 1996 });
  });

  it("offers a design by the book in force in its year and every later book, never an older one", () => {
    const books = [
      { id: "old", books: [{ role: "play", title: "BattleTech (Fourth Edition)" }] },
      { id: "in-force", books: [{ role: "play", title: "BattleTech Master Rules" }] },
      { id: "later", books: [{ role: "play", title: "Total Warfare" }] },
    ];
    expect(editionsFrom(1998, books)).toEqual(["in-force", "later"]);
    expect(editionsFrom(1999, books)).toEqual(["in-force", "later"]);
    expect(editionsFrom(1996, books)).toEqual(["old", "in-force", "later"]);
    for (const spec of SAMPSON_SPECS) expect([spec.name, sampsonEditionsOf(spec)]).toEqual([spec.name, CLASSIC]);
    for (const spec of [...SAMPSON_FIGHTERS, ...SAMPSON_LARGE]) expect([spec.name, sampsonAeroEditionsOf(spec.entry)]).toEqual([spec.name, AERO]);
  });
});

describe("where the 'Mechs and vehicles are offered", () => {
  it("offers all thirty (twenty-four 'Mechs, the five Avengers and the Paranoia) to the Master Rules books and the two current Classic editions, and none to an older book", () => {
    expect(SAMPSON_SPECS).toHaveLength(30);
    expect([SAMPSON_SPECS.filter((spec) => spec.family === "mech").length, SAMPSON_SPECS.filter((spec) => spec.family === "vehicle").length]).toEqual([24, 6]);
    const ids = SAMPSON_SPECS.map(sampsonDesignId);
    expect(new Set(ids).size).toBe(30);
    expect(ids.every((id) => id.startsWith("sampson-"))).toBe(true);
    expect(ids.filter((id) => PLEIADES_DESIGNS.some((spec) => pleiadesDesignId(spec) === id))).toEqual([]);
    for (const edition of CLASSIC) {
      expect(sampsonListFor(edition), edition).toHaveLength(30);
      expect(sampsonBuilder(edition), edition).toBeDefined();
      expect(offersSampsonDesigns(edition)).toBe(true);
    }
    for (const edition of ["fourth-edition", "rules-of-warfare", "battledroids"]) {
      expect([edition, sampsonListFor(edition).length, sampsonBuilder(edition)]).toEqual([edition, 0, undefined]);
    }
  });

  it("lists each one at page 1 of the Archaeology-TRO entry, never OFFICIAL, Fan-made", () => {
    for (const edition of CLASSIC) {
      for (const design of sampsonListFor(edition)) {
        expect([design.official, design.fanMade, design.sheet, design.book]).toEqual([false, true, 1, "Archaeology-TRO: Sampson Mechanized Industries"]);
        expect(sampsonSpecOf(design.id)?.name).toBe(design.name);
      }
    }
  });

  it("is found by the homebrew lookup the editors and sheets use, beside Pleiades Mechworks' designs", () => {
    const sampson = sampsonDesignId(SAMPSON_SPECS[0] ?? { name: "" });
    const pleiades = pleiadesDesignId(PLEIADES_DESIGNS[0] ?? { name: "" });
    expect(homebrewSpecOf(sampson)?.name).toBe(SAMPSON_SPECS[0]?.name);
    expect(homebrewSpecOf(pleiades)?.name).toBe(PLEIADES_DESIGNS[0]?.name);
    expect(homebrewDesignOf(sampson, "total-warfare", catalog).id).toBe(sampson);
    expect(homebrewDesignOf(sampson, "master-rules-1998", catalog).editionId).toBe("master-rules-1998");
    expect(homebrewSpecOf("sampson-no-such-design")).toBeUndefined();
    expect(() => sampsonDesignOf(sampson, "fourth-edition", catalog)).toThrow(/does not offer/);
  });
});

describe("the 'Mechs and vehicles as units", () => {
  it("builds every design under every edition that offers it, never OFFICIAL, at Fan-made level (the Gunslinger at Unlimited, for its equipment)", () => {
    for (const edition of CLASSIC) {
      for (const spec of SAMPSON_SPECS) {
        const unit = sampsonDesignOf(sampsonDesignId(spec), edition, catalog);
        const state = "motive" in unit ? vehicleOfficialState(unit) : officialState(unit);
        expect([edition, spec.name, unit.editionId, unit.rulesLevel, state.official]).toEqual([edition, spec.name, edition, spec.name.startsWith("Gunslinger") ? "unlimited" : "fan-made", false]);
      }
    }
  });

  it("gives every design whose page does not add up a slip in each edition, and the four that add up none to find", () => {
    for (const edition of CLASSIC) {
      for (const spec of SAMPSON_SPECS) {
        const found = findingsOf(sampsonDesignId(spec), edition);
        if (found.length > 0) expect([edition, spec.name, (sampsonSlipsIn(spec, edition) ?? []).length > 0], found.map((finding) => finding.message).join(" | ")).toEqual([edition, spec.name, true]);
      }
    }
    for (const name of ["War Axe WH-7AX", "Hunter HNT-03H", "Valhalla VLH-34A", "Bull Dog"]) {
      for (const edition of CLASSIC) expect([edition, name, findingsOf(sampsonDesignId(specNamed(name)), edition)]).toEqual([edition, name, []]);
    }
  });

  it("says, for each design the Master Rules books read otherwise than the current rules, what they make of it, and no more", () => {
    for (const spec of SAMPSON_SPECS) {
      const current = findingsOf(sampsonDesignId(spec), "total-warfare").map((finding) => finding.message);
      for (const edition of ["master-rules-1998", "master-rules-revised"]) {
        const more = findingsOf(sampsonDesignId(spec), edition).filter((finding) => !current.includes(finding.message));
        expect([edition, spec.name, more.length > 0], more.map((finding) => finding.message).join(" | ")).toEqual([edition, spec.name, Object.hasOwn(MASTER_RULES_SLIPS, spec.name)]);
      }
    }
    const pillager = specNamed("Pillager-2");
    expect(sampsonSlipsIn(pillager, "total-warfare")).toEqual(pillager.slips);
    expect(sampsonSlipsIn(pillager, "master-rules-1998")).toEqual([...(pillager.slips ?? []), ...(MASTER_RULES_SLIPS["Pillager-2"] ?? [])]);
  });

  it("gives a Clan design Clan jump jets in every edition", () => {
    for (const edition of CLASSIC) {
      const unit = sampsonDesignOf(sampsonDesignId(specNamed("SL-Black Widow")), edition, catalog);
      const jets = "motive" in unit ? [] : unit.mounts.filter((mount) => mount.equipmentId?.startsWith("jump-jet")).map((mount) => mount.equipmentId);
      expect([edition, jets.length, [...new Set(jets)]]).toEqual([edition, 7, ["jump-jet-clan"]]);
    }
  });

  it("keeps the printed tons of each 'Mech", () => {
    for (const spec of SAMPSON_SPECS) {
      if (spec.family !== "mech") continue;
      const unit = sampsonDesignOf(sampsonDesignId(spec), "total-warfare", catalog);
      expect([spec.name, unit.tons]).toEqual([spec.name, spec.tons]);
    }
  });
});

describe("the aerospace designs", () => {
  it("offers the four fighters and the four large craft (the Conqueror and its two variants, the Halifax) under BattleSpace and every later AeroTech book, never an older one", () => {
    const names = ["Star Fire STR-FR3", "Star Scream STR-SCR2", "Arrow II AV-RO3", "Arrow II AV-RO3 Heavy Assault", "Conqueror Space Control DropShip", "Conqueror Space Bombardment Version", "Conqueror VTOL Version", "Halifax Exploratory Cruiser"];
    for (const edition of AERO) expect([edition, sampsonAeroListFor(edition).map((row) => row.name)]).toEqual([edition, names]);
    for (const edition of ["aerotech-1986", "manual-1987", "compendium-1990"]) expect([edition, sampsonAeroListFor(edition)]).toEqual([edition, []]);
    for (const edition of AERO) for (const row of sampsonAeroListFor(edition)) expect([edition, row.name, row.official, row.fanMade, (row.slips ?? []).length > 0]).toEqual([edition, row.name, false, true, true]);
    const build = aeroReadyMadeBuilder("tw-tm-so");
    expect(build?.(sampsonFighterId(SAMPSON_FIGHTERS[0] ?? { name: "" }), catalog).id).toBe(sampsonFighterId(SAMPSON_FIGHTERS[0] ?? { name: "" }));
    expect(aeroReadyMadeBuilder("battlespace")?.(sampsonLargeId(SAMPSON_LARGE[3] ?? { name: "" }), catalog).unitType).toBe("warship");
    expect(aeroReadyMadeBuilder("aerotech2")?.(sampsonLargeId(SAMPSON_LARGE[3] ?? { name: "" }), catalog).editionId).toBe("aerotech2");
    expect(sampsonAeroOf("sampson-no-such-design", catalog)).toBeUndefined();
  });

  it("builds the fighters in the later books as Fan-made units (Unlimited for the heavy assault Arrow II), the six armor areas on four facings cut to what the armor buys, with no armor or weight finding", () => {
    for (const edition of LATER_AERO) {
      for (const spec of SAMPSON_FIGHTERS) {
        const unit = sampsonFighterRecord(spec, catalog, edition);
        const level = edition === "tw-tm-so" ? (spec.rulesLevel ?? "fan-made") : undefined;
        expect([edition, spec.name, unit.editionId, unit.rulesLevel, unit.official, Object.keys(unit.armor.points).sort()]).toEqual([edition, spec.name, edition, level, undefined, ["AF", "LW", "NO", "RW"]]);
        const found = checkAero(unit, catalog).filter((finding) => finding.level === "error" || finding.level === "warning").map((finding) => finding.check);
        // Our corrections (facings cut to what the armor buys, the Arrow II's armor a ton lighter) leave no armor or weight finding; the heavy assault Arrow II's Ultra PPC is
        // a ground unit's row that only the current rules' Unlimited level takes, so the older books name it.
        const expected = spec.name.endsWith("Heavy Assault") && edition !== "tw-tm-so" ? found.filter((check) => check !== "armor" && check !== "weight") : [];
        expect([edition, spec.name, [...found].sort()]).toEqual([edition, spec.name, [...expected].sort()]);
        expect(unit.notes.slips).toContain("six armor areas");
      }
    }
  });

  it("carries the site's own Stealth Cloak on both Arrow IIs and its Ultra PPC on the heavy assault one, which then weighs exactly its 50 tons", () => {
    const arrow = SAMPSON_FIGHTERS.find((spec) => spec.name === "Arrow II AV-RO3");
    const heavy = SAMPSON_FIGHTERS.find((spec) => spec.name === "Arrow II AV-RO3 Heavy Assault");
    if (arrow === undefined || heavy === undefined) throw new Error("no Arrow II");
    expect(sampsonFighterRecord(arrow, catalog).mounts.map((mount) => mount.equipmentId)).toContain("stealth-cloak-is");
    expect(sampsonFighterRecord(heavy, catalog).mounts.map((mount) => mount.equipmentId)).toEqual(expect.arrayContaining(["stealth-cloak-is", "ultra-ppc-is"]));
    expect(checkAero(sampsonFighterRecord(heavy, catalog), catalog).filter((finding) => finding.check === "weight" && finding.level !== "note")).toEqual([]);
  });

  it("converts the fighters into BattleSpace by its own rules, with no error", () => {
    for (const spec of SAMPSON_FIGHTERS) {
      const unit = sampsonFighterRecord(spec, catalog, "battlespace");
      expect([spec.name, unit.editionId, unit.bs?.kind, unit.mounts.length, unit.official]).toEqual([spec.name, "battlespace", "fighter", 0, undefined]);
      expect(unit.notes.conversion).toContain("BattleSpace pp. 78-79");
      expect(checkAero(unit, catalog).filter((finding) => finding.level === "error")).toEqual([]);
    }
  });

  it("holds the large craft as printed on the BattleSpace section, never OFFICIAL, with the page's lines and no error", () => {
    for (const spec of SAMPSON_LARGE) {
      const unit = sampsonLargeRecord(spec);
      expect([spec.name, unit.editionId, unit.official, unit.si, unit.bs?.weapons.length]).toEqual([spec.name, "battlespace", undefined, spec.si, spec.lines.length]);
      expect(checkAero(unit, catalog).filter((finding) => finding.level === "error")).toEqual([]);
    }
  });

  it("copies the large craft out of BattleSpace into the later books: the built lines as weapons, the page's armor cut to the structure's limit, its bays, systems and ammunition, and no error", () => {
    for (const edition of LATER_AERO) {
      for (const spec of SAMPSON_LARGE) {
        const unit = sampsonLargeRecord(spec, catalog, edition);
        expect([edition, spec.name, unit.editionId, unit.bs, unit.official, unit.rulesLevel]).toEqual([edition, spec.name, edition, undefined, undefined, edition === "tw-tm-so" ? "fan-made" : undefined]);
        const weapons = spec.lines.filter((line) => !line.parts.every((part) => part.weapon.includes("ar-10"))).reduce((sum, line) => sum + line.parts.reduce((n, part) => n + part.count, 0), 0);
        expect(unit.mounts.length).toBe(weapons + (spec.convert.ammo?.length ?? 0));
        // The armor read from the page, cut in proportion to what the structure lets the ship carry (our correction): the same facings, none above the page's.
        expect(Object.keys(unit.armor.points).sort()).toEqual(Object.keys(spec.convert.points).sort());
        for (const [facing, points] of Object.entries(unit.armor.points)) expect(points).toBeLessThanOrEqual(spec.convert.points[facing] ?? 0);
        expect(unit.bays?.find((bay) => bay.kind === "cargo")?.capacity).toBe(spec.cargoTons);
        const errors = checkAero(unit, catalog).filter((finding) => finding.level === "error").map((finding) => (/tons of armor are over/.test(finding.message) ? "armor" : /^A crew of/.test(finding.message) ? "crew" : finding.message));
        expect([edition, spec.name, [...new Set(errors)].sort()]).toEqual([edition, spec.name, []]);
        expect(sampsonAeroListFor(edition).find((row) => row.id === sampsonLargeId(spec))?.slips).toEqual(expect.arrayContaining([...spec.convert.slips]));
      }
    }
    const conqueror = sampsonLargeRecord(SAMPSON_LARGE[0] as (typeof SAMPSON_LARGE)[number], catalog, "tw-tm-so");
    const ammo = conqueror.mounts.filter((mount) => mount.equipmentId?.startsWith("ammo-") === true).reduce((sum, mount) => sum + (mount.amount ?? 0), 0);
    expect(ammo).toBe(245);
  });

  it("builds each weapon line from the Master Weapons Table, which agrees with the page except where a slip says it does not", () => {
    for (const spec of SAMPSON_LARGE) {
      const bays = sampsonLargeRecord(spec).bs?.weapons ?? [];
      spec.lines.forEach((line, i) => {
        const bay = bays[i];
        if (line.fireFactor === undefined || line.fireFactor === "as missile") return;
        const slipped = /HNPPC|AMS|UAC\/20/.test(line.printed);
        if (slipped) return;
        expect([line.printed, bay?.heat, bay?.s]).toEqual([line.printed, line.heat, line.fireFactor]);
      });
    }
    // The slipped ones really differ, so the slips are not stale.
    const halifax = sampsonLargeRecord(SAMPSON_LARGE[3] as (typeof SAMPSON_LARGE)[number]).bs?.weapons ?? [];
    expect([halifax[0]?.heat, halifax[0]?.s, halifax[4]?.s]).toEqual([450, 30, 3]);
  });
});
