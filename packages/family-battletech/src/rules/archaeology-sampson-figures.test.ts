// The Sampson equipment's C-bill prices, BV1 and BV2: the page prints none, so they are ours (data/archaeology-sampson-figures.ts), and every cost and Battle Value the
// app works out takes them, cited to the site's card, in each edition that offers the row.
import { beforeAll, describe, expect, it } from "vitest";
import { GROUND_EFFECT_JETS_ID, SAMPSON_AMMO_PRICES, SAMPSON_FIGURES_BOOK, SAMPSON_PRICES, SAMPSON_VALUES, STEALTH_CLOAK_ID, sampsonFigureFields } from "../data/archaeology-sampson-figures";
import { ARCHAEOLOGY_EQUIPMENT } from "../data/archaeology-tro";
import { bv1AmmoEntry, bv1Entry } from "../data/bv1";
import { SAMPSON_FIGHTERS } from "../data/sampson-aero";
import { SAMPSON_SPECS, sampsonDesignId } from "../data/sampson-designs";
import { aeroBattleValue, aeroCost } from "./aero-bv";
import { battleValue } from "./bv";
import { battleValue1 } from "./bv1";
import { bvEntryOf } from "./bv";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { ammoPriceOf, priceOf, unitCost } from "./cost";
import { sampsonFighterRecord } from "./sampson-aero";
import { sampsonDesignOf } from "./sampson-designs";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const ROWS = ARCHAEOLOGY_EQUIPMENT.flatMap((group) => group.items.map((item) => ({ ...group.defaults, ...item })));
const sampson = (name: string) => {
  const spec = SAMPSON_SPECS.find((one) => one.name === name);
  if (spec === undefined) throw new Error(`no spec ${name}`);
  return sampsonDesignId(spec);
};
const mechOf = (name: string, edition: string) => {
  const unit = sampsonDesignOf(sampson(name), edition, catalog);
  if ("motive" in unit) throw new Error(`${name} is a vehicle`);
  return unit;
};
const fighter = (name: string) => {
  const spec = SAMPSON_FIGHTERS.find((one) => one.name === name);
  if (spec === undefined) throw new Error(`no fighter ${name}`);
  return spec;
};

describe("the Sampson figures", () => {
  it("give every one of the 22 catalog rows a BV1, a BV2 and a price, the ammunition bins through their weapon or as a round", () => {
    for (const row of ROWS) {
      const weapon = row.id.startsWith("ammo-") ? SAMPSON_VALUES[row.id.slice("ammo-".length)] : undefined;
      const own = SAMPSON_VALUES[row.id];
      expect([row.id, own !== undefined || weapon !== undefined]).toEqual([row.id, true]);
      if (row.kind === "ammunition") {
        expect([row.id, bv1AmmoEntry(row.id)?.ammoBv]).toEqual([row.id, own?.ammoBv1 ?? weapon?.ammoBv1]);
        expect([row.id, Object.hasOwn(SAMPSON_AMMO_PRICES, row.id.replace(/-is$/, ""))]).toEqual([row.id, true]);
      } else {
        expect([row.id, bv1Entry(row.id)?.bv]).toEqual([row.id, own?.bv]);
        const catalogRow = catalog.byId(row.id);
        if (catalogRow === undefined) throw new Error(`no row ${row.id}`);
        expect([row.id, priceOf(catalogRow)?.cite.book]).toEqual([row.id, SAMPSON_FIGURES_BOOK]);
      }
      expect([row.id, sampsonFigureFields(row.id).map((field) => field.label)]).toEqual([row.id, ["C-bills (ours)", "BV1 (ours)", "BV2 (ours)", "How we worked them"]]);
    }
  });

  it("work them by the stated method: damage times long range, the converted CVs, and the Ultra PPC at a quarter for its recharge", () => {
    expect(SAMPSON_VALUES["ultra-ppc-is"]?.bv).toBe(Math.round((50 * 23) / 4)); // 287.5, half up
    expect([SAMPSON_VALUES["medium-flamer-is"]?.bv, SAMPSON_VALUES["sampson-heavy-flamer-is"]?.bv, SAMPSON_VALUES["block-clearer-ultra-heavy-flamer-is"]?.bv]).toEqual([6 * 6, 10 * 12, 20 * 9]);
    expect([SAMPSON_VALUES["small-emp-cannon-is"]?.bv, SAMPSON_VALUES["medium-emp-cannon-is"]?.bv, SAMPSON_VALUES["large-emp-cannon-is"]?.bv]).toEqual([5 * 9, 8 * 15, 12 * 21]);
    // The CVs the page prints, at the like canon group's ratio: probes 0.2, artillery 0.42, ECM 1.0.
    expect([10, 80, 21, 14, 4, 320]).toEqual([50 * 0.2, 400 * 0.2, Math.round(50 * 0.42), 70 * 0.2, 20 * 0.2, 320].map(Math.round));
    expect(["basic-spider-drone-is", "advanced-spider-drone-is", "spider-drone-bomb-module-is", "spider-drone-sensor-module-is", "spider-drone-courier-module-is", STEALTH_CLOAK_ID].map((id) => SAMPSON_VALUES[id]?.bv)).toEqual([10, 80, 21, 14, 4, 320]);
    // The printed multipliers: three NARC pods' price and BV, the jets' C-bills twice, the fighter's cost twice.
    expect(SAMPSON_AMMO_PRICES["ammo-screamer-narc-pods"]).toEqual({ perTon: 18_000 });
    expect([SAMPSON_PRICES["ground-effect-jump-jets"], SAMPSON_PRICES["stealth-cloak"]]).toEqual([0, 0]);
  });

  it("are BV2's figures too, the cloak defensive and the ground-effect jets of no value of their own", () => {
    expect(bvEntryOf("ultra-ppc-is")?.bv).toBe(288);
    expect(bvEntryOf("mech-buster-heavy-is")).toMatchObject({ bv: 642, ammoBv: 80 });
    expect(bvEntryOf(STEALTH_CLOAK_ID)).toMatchObject({ bv: 320, options: { defensive: true } });
    expect(bvEntryOf(GROUND_EFFECT_JETS_ID)?.options).toMatchObject({ none: true });
  });

  it("value and price the Gunslinger's two Ultra PPCs under Total Warfare, cited to the site's card", () => {
    const unit = mechOf("Gunslinger GUN-3R", "total-warfare");
    const cost = unitCost(unit, catalog);
    expect(cost.unpriced).toEqual([]);
    const lines = cost.lines.filter((line) => line.label === "Ultra PPC");
    expect(lines.map((line) => [line.cost, line.cite.book])).toEqual([[1_000_000, SAMPSON_FIGURES_BOOK], [1_000_000, SAMPSON_FIGURES_BOOK]]);
    expect(battleValue(unit, catalog).complete).toBe(true);
    expect(battleValue1(unit, catalog).complete).toBe(true);
  });

  it("price the rounds only where the edition buys ammunition: not a current book (TechManual p. 282), the Master Rules at our figure (ruling 13)", () => {
    const light = catalog.byId("ammo-mech-buster-light-is");
    if (light === undefined) throw new Error("no Mech Buster round");
    expect(ammoPriceOf(light, "total-warfare")).toBeUndefined();
    for (const edition of ["master-rules-1998", "master-rules-revised"]) {
      expect([edition, ammoPriceOf(light, edition)]).toEqual([edition, { price: { perTon: 7_500 }, cite: { book: SAMPSON_FIGURES_BOOK, page: 1 }, checked: "text" }]);
    }
    expect(sampsonFigureFields("ammo-mech-buster-light-is")[0]?.value).toBe("7,500 a ton, where the edition prices ammunition");
  });

  it("price the Gunslinger's Ultra PPCs under the Master Rules too: a Fan-made work goes to every edition at its own figures, which the book's list never borrows for canon rows", () => {
    for (const edition of ["master-rules-1998", "master-rules-revised"]) {
      const cost = unitCost(mechOf("Gunslinger GUN-3R", edition), catalog);
      expect([edition, cost.unpriced.map((u) => u.name)]).toEqual([edition, []]);
      expect([edition, cost.lines.filter((line) => line.label === "Ultra PPC").map((line) => [line.cost, line.cite.book])]).toEqual([edition, [[1_000_000, SAMPSON_FIGURES_BOOK], [1_000_000, SAMPSON_FIGURES_BOOK]]]);
    }
    // A canon row the Master Rules do not list still has no price there.
    const canon = catalog.byId("improved-heavy-gauss-is");
    expect(canon).toBeDefined();
    expect(priceOf(canon!, "master-rules-revised")).toBeUndefined();
  });

  it("add the jump jets' cost once more for ground-effect jets", () => {
    const unit = mechOf("Gargoyle GRG-83", "total-warfare");
    const jet = unit.mounts.find((mount) => catalog.byId(mount.equipmentId ?? "")?.kind === "jump-jet");
    if (jet === undefined) throw new Error("the Gargoyle has no jump jets");
    const plain = unitCost(unit, catalog);
    const modified = unitCost({ ...unit, mounts: [...unit.mounts, { ...jet, id: "gejj-1", equipmentId: GROUND_EFFECT_JETS_ID, name: "Ground-Effect Jump Jets" }] }, catalog);
    const jets = plain.lines.find((line) => line.label.startsWith("Jump jets"));
    const again = modified.lines.find((line) => line.label.startsWith("Ground-effect modification"));
    expect(again?.cost).toBe(jets?.cost);
    expect(again?.cite.book).toBe(SAMPSON_FIGURES_BOOK);
    expect(modified.unpriced).toEqual(plain.unpriced);
  });

  it("double a cloaked fighter's cost and count the cloak's 320 in its Battle Value, in every AeroTech book", () => {
    const arrow = fighter("Arrow II AV-RO3");
    for (const edition of ["aerotech2", "aerotech2-revised", "tw-tm-so"]) {
      const unit = sampsonFighterRecord(arrow, catalog, edition);
      const bare = { ...unit, mounts: unit.mounts.filter((mount) => mount.equipmentId !== STEALTH_CLOAK_ID) };
      const cloaked = aeroCost(unit, catalog);
      const plain = aeroCost(bare, catalog);
      expect([edition, cloaked?.unpriced]).toEqual([edition, []]);
      expect([edition, cloaked?.multiplierFor]).toEqual([edition, expect.stringContaining("Stealth Cloak")]);
      expect([edition, Math.abs((cloaked?.total ?? 0) - 2 * (plain?.total ?? 0)) <= 1]).toEqual([edition, true]);
      expect([edition, aeroBattleValue(unit, catalog)?.unvalued]).toEqual([edition, []]);
    }
  });
});
