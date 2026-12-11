// Battledroids designs printed outside the book's ten listings: the Merlin, the book's own worked example (pp. 23-25); the SPI-5R Spider of
// Game News #3 (May 1985, p. 13); and the six biped sheets on the backs of the 1984 TCI Battledroids kit boxes (Griffin GRF-2N, Shadow Hawk
// SHD-3H, Thunderbolt THN-8T, Battlemaster BTL-5R and the Wolverine WLV-3Nb and WLV-3Nc). Every figure is read on the page image: the box backs
// are photographs, the Spider's page is rendered from the magazine, and the Merlin's figures are the book's pp. 23-25. The Goliath GOL-1H is a
// four-legged droid with its own test file (battledroids-quad.test.ts). Slips are in our words.
import { beforeAll, describe, expect, it } from "vitest";
import { BATTLEDROIDS_MAGAZINE, BATTLEDROIDS_OTHER_DESIGNS, BATTLEDROIDS_SHEETS, otherDesignId } from "../data/battledroids-units";
import { rulesetOf } from "../data/rulesets";
import { battledroidsOtherMechs, otherMechOf } from "./battledroids-extra";
import { readyMadeBuilder } from "./ready-made";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import type { MechRecord } from "./mech";
import { weights } from "./mech";
import { officialState } from "./official";

const EDITION = "battledroids";

const mechOf = (mechs: MechRecord[], model: string): MechRecord => {
  const mech = mechs.find((one) => one.name.model === model);
  if (mech === undefined) throw new Error(`${model} is not one of the other designs`);
  return mech;
};

let catalog: Catalog;
let mechs: MechRecord[];
beforeAll(async () => {
  catalog = await loadCatalog();
  mechs = battledroidsOtherMechs(catalog);
});

describe("the Battledroids printed outside the book's ten listings", () => {
  it("offers the Merlin, the Spider, the six box-back bipeds and the box-back quad, each with its source, and leaves the book's ten listings alone", () => {
    expect(BATTLEDROIDS_OTHER_DESIGNS.map((design) => [design.id, design.model, design.book, design.page])).toEqual([
      [otherDesignId("merlin"), "Merlin", BATTLEDROIDS_SHEETS, 25],
      [otherDesignId("spider"), "SPI-5R", BATTLEDROIDS_MAGAZINE, 13],
      [otherDesignId("griffin-grf-2n"), "GRF-2N", "TCI Battledroids kit backs", 1],
      [otherDesignId("shadow-hawk-shd-3h"), "SHD-3H", "TCI Battledroids kit backs", 1],
      [otherDesignId("thunderbolt-thn-8t"), "THN-8T", "TCI Battledroids kit backs", 1],
      [otherDesignId("battlemaster-btl-5r"), "BTL-5R", "TCI Battledroids kit backs", 1],
      [otherDesignId("wolverine-wlv-3nb"), "WLV-3Nb", "TCI Battledroids kit backs", 1],
      [otherDesignId("wolverine-wlv-3nc"), "WLV-3Nc", "TCI Battledroids kit backs", 1],
      [otherDesignId("goliath-gol-1h"), "GOL-1H", "TCI Battledroids kit backs", 1],
      [otherDesignId("locust-lct-1v"), "LCT-1V", "TCI kit set booklets", 1],
      [otherDesignId("griffin-grf-1n-set-2"), "GRF-1N", "TCI kit set booklets", 1],
      [otherDesignId("scorpion-scp-1n"), "SCP-1N", "TCI kit set booklets", 1],
      [otherDesignId("shadow-hawk-shd-2h-set-1"), "SHD-2H", "TCI kit set booklets", 1],
      [otherDesignId("thunderbolt-tdr-5s"), "TDR-5S", "TCI kit labels (our reconstruction: not printed)", 1],
      [otherDesignId("battlemaster-blr-1g"), "BLR-1G", "TCI kit labels (our reconstruction: not printed)", 1],
    ]);
    // The book's own ready-made list stays the ten of pp. 16-17, and no other edition offers these.
    expect(rulesetOf(EDITION).rules?.readyMade).toHaveLength(10);
    expect(rulesetOf(EDITION).rules?.readyMade?.some((design) => design.name.includes("Merlin"))).toBe(false);
    for (const other of ["second-edition", "fourth-edition"]) expect(rulesetOf(other).rules?.readyMade?.some((design) => design.name.includes("Merlin")), other).not.toBe(true);
    expect(BATTLEDROIDS_MAGAZINE).toBe("Game News #3");
  });

  it("offers them on the edition's own list, apart from the book's ten, each with its page and its mark", () => {
    const rows = rulesetOf(EDITION).rules?.otherDesigns ?? [];
    expect(rows.map((row) => [row.id, row.name, row.book, row.sheet, row.official])).toEqual([
      [otherDesignId("merlin"), "Merlin", BATTLEDROIDS_SHEETS, 25, true],
      [otherDesignId("spider"), "SPI-5R Spider", BATTLEDROIDS_MAGAZINE, 13, false],
      [otherDesignId("griffin-grf-2n"), "GRF-2N Griffin", "TCI Battledroids kit backs", 1, false],
      [otherDesignId("shadow-hawk-shd-3h"), "SHD-3H Shadow Hawk", "TCI Battledroids kit backs", 1, false],
      [otherDesignId("thunderbolt-thn-8t"), "THN-8T Thunderbolt", "TCI Battledroids kit backs", 1, false],
      [otherDesignId("battlemaster-btl-5r"), "BTL-5R Battlemaster", "TCI Battledroids kit backs", 1, false],
      [otherDesignId("wolverine-wlv-3nb"), "WLV-3Nb Wolverine", "TCI Battledroids kit backs", 1, false],
      [otherDesignId("wolverine-wlv-3nc"), "WLV-3Nc Wolverine", "TCI Battledroids kit backs", 1, false],
      [otherDesignId("goliath-gol-1h"), "GOL-1H Goliath", "TCI Battledroids kit backs", 1, false],
      [otherDesignId("locust-lct-1v"), "LCT-1V Locust", "TCI kit set booklets", 1, false],
      [otherDesignId("griffin-grf-1n-set-2"), "GRF-1N Griffin", "TCI kit set booklets", 1, false],
      [otherDesignId("scorpion-scp-1n"), "SCP-1N Scorpion", "TCI kit set booklets", 1, false],
      [otherDesignId("shadow-hawk-shd-2h-set-1"), "SHD-2H Shadow Hawk", "TCI kit set booklets", 1, false],
      [otherDesignId("thunderbolt-tdr-5s"), "TDR-5S Thunderbolt", "TCI kit labels (our reconstruction: not printed)", 1, false],
      [otherDesignId("battlemaster-blr-1g"), "BLR-1G Battlemaster", "TCI kit labels (our reconstruction: not printed)", 1, false],
    ]);
    // No year and no price on any of them, and no other edition lists them.
    for (const row of rows) expect([row.id, row.year, row.cost]).toEqual([row.id, undefined, undefined]);
    for (const other of ["second-edition", "fourth-edition", "rules-of-warfare"]) expect(rulesetOf(other).rules?.otherDesigns, other).toBeUndefined();
  });

  it("builds an other design through the edition's one builder, beside the book's ten", () => {
    const build = readyMadeBuilder(EDITION);
    if (build === undefined) throw new Error("the edition offers no builder");
    const mech = (id: string): MechRecord => build(id, catalog) as MechRecord;
    expect([mech(otherDesignId("spider")).editionId, mech("battledroids-listing-stg-3r").name.model]).toEqual([EDITION, "STG-3R"]);
    expect((rulesetOf(EDITION).rules?.otherDesigns ?? []).map((row) => mech(row.id).name.model)).toEqual(
      ["Merlin", "SPI-5R", "GRF-2N", "SHD-3H", "THN-8T", "BTL-5R", "WLV-3Nb", "WLV-3Nc", "GOL-1H", "LCT-1V", "GRF-1N", "SCP-1N", "SHD-2H", "TDR-5S", "BLR-1G"],
    );
  });

  it("builds each at its printed tonnage, engine, movement, jump jets and heat sinks", () => {
    const figures = BATTLEDROIDS_OTHER_DESIGNS.map((design) => {
      const mech = mechOf(mechs, design.model);
      const jets = mech.mounts.filter((mount) => mount.equipmentId === "jump-jet-is").length;
      const line = weights(mech, catalog.factsOf).lines;
      return [design.model, mech.tons, mech.chassis.engine.rating, Math.round(mech.chassis.engine.rating / mech.tons), jets, mech.chassis.heatSinks?.count,
        line.find((row) => row.label === "Engine")?.tons];
    });
    expect(figures).toEqual([
      ["Merlin", 60, 240, 4, 4, 18, 11.5],
      ["SPI-5R", 30, 180, 6, 8, 13, 7],
      ["GRF-2N", 55, 275, 5, 6, 13, 15.5],
      ["SHD-3H", 55, 275, 5, 3, 12, 15.5],
      ["THN-8T", 65, 260, 4, 0, 15, 13.5],
      ["BTL-5R", 85, 340, 4, 0, 18, 27],
      ["WLV-3Nb", 55, 275, 5, 5, 12, 15.5],
      ["WLV-3Nc", 55, 275, 5, 5, 12, 15.5],
      ["GOL-1H", 80, 320, 4, 0, 13, 22.5],
      ["LCT-1V", 20, 160, 8, 0, 10, 6],
      ["GRF-1N", 55, 275, 5, 5, 12, 15.5],
      ["SCP-1N", 55, 330, 6, 0, 10, 24.5],
      ["SHD-2H", 55, 275, 5, 3, 12, 15.5],
      ["TDR-5S", 65, 260, 4, 0, 15, 13.5],
      ["BLR-1G", 85, 340, 4, 0, 18, 27],
    ]);
  });

  it("keeps each sheet's armor box by box, and says where the boxes and the printed factor disagree", () => {
    const armor: Record<string, [number, number, MechRecord["armor"]]> = Object.fromEntries(BATTLEDROIDS_OTHER_DESIGNS.map((design) => {
      const mech = mechOf(mechs, design.model);
      const points = Object.values(mech.armor).reduce((sum, plate) => sum + (plate?.front ?? 0) + (plate?.rear ?? 0), 0);
      return [design.model, [points, design.armor.factor, mech.armor]];
    }));
    const row = (model: string): [number, number, MechRecord["armor"]] => {
      const found = armor[model];
      if (found === undefined) throw new Error(`${model} has no armor row`);
      return found;
    };
    // The Merlin's own chart leaves the head's 9 open and puts 28 on each arm, over the 20 its 10 boxes allow: the record uses 20, which with the
    // head's 9 gives the 192 points the book allots (see the slip).
    expect(row("Merlin").slice(0, 2)).toEqual([192, 192]);
    expect(row("SPI-5R").slice(0, 2)).toEqual([64, 64]);
    expect(row("GRF-2N").slice(0, 2)).toEqual([143, 144]);
    expect(row("SHD-3H").slice(0, 2)).toEqual([152, 152]);
    expect(row("THN-8T").slice(0, 2)).toEqual([208, 208]);
    expect(row("BTL-5R").slice(0, 2)).toEqual([232, 232]);
    expect(row("WLV-3Nb").slice(0, 2)).toEqual([156, 168]);
    expect(row("WLV-3Nc").slice(0, 2)).toEqual([160, 188]);
    expect(row("GOL-1H").slice(0, 2)).toEqual([293, 293]); // printed 296 with a head of 12; the head is corrected to 9
    expect(row("LCT-1V").slice(0, 2)).toEqual([64, 64]);
    expect(row("GRF-1N").slice(0, 2)).toEqual([152, 152]);
    expect(row("SCP-1N").slice(0, 2)).toEqual([112, 112]);
    expect(row("SHD-2H").slice(0, 2)).toEqual([152, 152]);
    expect(row("TDR-5S").slice(0, 2)).toEqual([208, 208]);
    expect(row("BLR-1G").slice(0, 2)).toEqual([232, 232]);
    expect(row("Merlin")[2]).toEqual({
      HD: { front: 9 }, CT: { front: 26, rear: 13 }, LT: { front: 19, rear: 9 }, RT: { front: 19, rear: 9 },
      LA: { front: 20 }, RA: { front: 20 }, LL: { front: 24 }, RL: { front: 24 },
    });
    expect(row("WLV-3Nc")[2]).toEqual({
      HD: { front: 8 }, CT: { front: 24, rear: 8 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 },
      LA: { front: 16 }, RA: { front: 16 }, LL: { front: 18 }, RL: { front: 18 },
    });
  });

  it("carries each sheet's weapons in its locations, rear mounts included", () => {
    const carried = Object.fromEntries(BATTLEDROIDS_OTHER_DESIGNS.map((design) => [
      design.model,
      mechOf(mechs, design.model).mounts
        .filter((mount) => mount.equipmentId !== "heat-sink-is" && mount.equipmentId !== "jump-jet-is")
        .map((mount) => `${mount.equipmentId ?? ""}@${mount.location ?? ""}${mount.rear === true ? "-rear" : ""}`)
        .sort(),
    ]));
    expect(carried.Merlin).toEqual(["ammo-lrm-5-is@RT", "ammo-machine-gun-is@LT", "flamer-is@LT", "lrm-5-is@RT", "machine-gun-is@LT",
      "medium-laser-is@LA", "medium-laser-is@RA", "ppc-is@RT"].sort());
    expect(carried["SPI-5R"]).toEqual(["medium-laser-is@CT", "medium-laser-is@HD", "medium-laser-is@LA", "medium-laser-is@RA"].sort());
    expect(carried["GRF-2N"]).toEqual(["ammo-lrm-10-is@RT", "ammo-lrm-10-is@RT", "lrm-10-is@RA", "ppc-is@RA"].sort());
    expect(carried["SHD-3H"]).toEqual(["ac-5-is@LT", "ammo-ac-5-is@LT", "ammo-lrm-10-is@RT", "ammo-lrm-10-is@RT", "ammo-machine-gun-is@LT",
      "lrm-10-is@RT", "machine-gun-is@HD", "medium-laser-is@RA"].sort());
    expect(carried["THN-8T"]).toEqual(["ammo-lrm-15-is@RT", "ammo-lrm-15-is@RT", "ammo-machine-gun-is@RT", "ammo-srm-2-is@RT", "large-laser-is@RA",
      "lrm-15-is@LT", "machine-gun-is@RT-rear", "machine-gun-is@RT-rear", "medium-laser-is@LT", "medium-laser-is@LT", "srm-2-is@RT"].sort());
    expect(carried["BTL-5R"]).toEqual(["ammo-machine-gun-is@LA", "ammo-srm-2-is@LT", "machine-gun-is@LA", "machine-gun-is@LA", "medium-laser-is@LT",
      "medium-laser-is@LT", "medium-laser-is@LT-rear", "medium-laser-is@RT", "medium-laser-is@RT", "medium-laser-is@RT-rear", "ppc-is@RA",
      "srm-2-is@LT", "srm-2-is@LT", "srm-2-is@LT"].sort());
    expect(carried["WLV-3Nb"]).toEqual(["ac-5-is@RA", "ammo-ac-5-is@RT", "ammo-srm-2-is@LT", "medium-laser-is@HD", "srm-2-is@LT", "srm-2-is@LT", "srm-2-is@LT"].sort());
    expect(carried["WLV-3Nc"]).toEqual(carried["WLV-3Nb"]);
    expect(carried["LCT-1V"]).toEqual(["ammo-machine-gun-is@CT", "machine-gun-is@LA", "machine-gun-is@RA", "medium-laser-is@CT"].sort());
    expect(carried["GRF-1N"]).toEqual(["ammo-lrm-10-is@RT", "ammo-lrm-10-is@RT", "lrm-10-is@RT", "ppc-is@RA"].sort());
    expect(carried["SCP-1N"]).toEqual(["ammo-srm-6-is@LT", "ppc-is@RT", "srm-6-is@RT"].sort());
    expect(carried["SHD-2H"]).toEqual(["ac-5-is@LT", "ammo-ac-5-is@LT", "ammo-lrm-5-is@RT", "ammo-srm-2-is@CT", "lrm-5-is@RT", "medium-laser-is@RA", "srm-2-is@HD"].sort());
    expect(carried["TDR-5S"]?.length).toBe(12);
    expect(carried["BLR-1G"]?.length).toBe(13);
    expect(carried["GOL-1H"]).toEqual(["ammo-lrm-10-is@CT", "ammo-lrm-10-is@CT", "ammo-machine-gun-is@CT", "lrm-10-is@LT", "lrm-10-is@RT", "machine-gun-is@CT", "machine-gun-is@CT", "ppc-is@CT"].sort());
  });

  it("adds up to the printed tonnage, or says where the page's own figures do not", () => {
    const totals = Object.fromEntries(BATTLEDROIDS_OTHER_DESIGNS.map((design) => [design.model, weights(mechOf(mechs, design.model), catalog.factsOf).total]));
    expect(totals).toEqual({
      // The two whose own figures add to their tonnage.
      Merlin: 60, "SPI-5R": 30,
      // The box backs' own figures: the Griffin is 56 against 55, the Shadow Hawk 58.5 against 55, the Thunderbolt 64 against 65, the
      // Battlemaster 84.5 against 85, and both Wolverines 55.5 against 55 (their armor boxes total less than the factor they print).
      "GRF-2N": 56, "SHD-3H": 58.5, "THN-8T": 64, "BTL-5R": 84, "WLV-3Nb": 55.5, "WLV-3Nc": 55.5,
      // The Goliath's own figures add to its 80 tons; its slips are the head's armor and the center torso's boxes.
      "GOL-1H": 80,
      // The booklet's two add to their tonnage, and so do the three reconstructions (built to).
      "LCT-1V": 20, "GRF-1N": 55, "SCP-1N": 55, "SHD-2H": 55, "TDR-5S": 65, "BLR-1G": 85,
    });
    const slip = (model: string) => (BATTLEDROIDS_OTHER_DESIGNS.find((design) => design.model === model)?.slips ?? []).join(" ");
    expect(slip("Merlin")).toContain("28");
    expect(slip("Merlin")).toContain("20");
    expect(slip("Merlin")).toContain("192");
    expect(slip("GRF-2N")).toContain("56");
    expect(slip("GRF-2N")).toContain("55");
    expect(slip("SHD-3H")).toContain("58.5");
    expect(slip("THN-8T")).toContain("64");
    expect(slip("THN-8T")).toContain("65");
    expect(slip("BTL-5R")).toContain("84");
    expect(slip("BTL-5R")).toContain("85");
    expect(slip("WLV-3Nb")).toContain("156");
    expect(slip("WLV-3Nb")).toContain("168");
    expect(slip("WLV-3Nc")).toContain("160");
    expect(slip("WLV-3Nc")).toContain("188");
    // The Spider's page adds up, so it has no slip.
    expect(BATTLEDROIDS_OTHER_DESIGNS.find((design) => design.model === "SPI-5R")?.slips).toBeUndefined();
  });

  it("marks the Merlin OFFICIAL in the book, the others not official, and gives none a price or a year", () => {
    const merlin = mechOf(mechs, "Merlin");
    expect(officialState(merlin)).toEqual({ official: true, book: BATTLEDROIDS_SHEETS, page: 25 });
    expect(merlin.source?.kind === "book" ? merlin.source.cite : undefined).toEqual({ book: BATTLEDROIDS_SHEETS, page: 25 });
    for (const design of BATTLEDROIDS_OTHER_DESIGNS.filter((one) => one.model !== "Merlin")) {
      const mech = mechOf(mechs, design.model);
      expect([design.model, officialState(mech)], design.model).toEqual([design.model, { official: false }]);
      expect([design.model, mech.source?.kind === "book" ? mech.source.cite : undefined], design.model).toEqual([design.model, { book: design.book, page: design.page }]);
    }
    for (const design of BATTLEDROIDS_OTHER_DESIGNS) {
      const mech = mechOf(mechs, design.model);
      expect([design.model, mech.year, mech.source?.kind === "book" ? mech.source.values : undefined], design.model).toEqual([design.model, null, {}]);
    }
    // The Merlin and the Spider follow the edition's rules; only the book's example and the magazine's page do.
    expect(mechOf(mechs, "SPI-5R").editionId).toBe(EDITION);
    expect(runChecks(mechOf(mechs, "Merlin"), catalog).filter((finding) => finding.level === "error")).toEqual([]);
  });

  it("builds one design by the id its row names, and refuses an id that is not one of them", () => {
    expect(otherMechOf(otherDesignId("spider"), catalog).name.chassis).toBe("Spider");
    expect(() => otherMechOf("battledroids-listing-stg-3r", catalog)).toThrow();
  });
});
