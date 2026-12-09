// Capital, sub-capital and screen ammunition: weights a shot, prices and Battle Values, read against the page images (Tactical Operations: AUE,
// corrected seventh printing, pp. 196 and 220-223; TechManual pp. 296, 318 and 342). Every unit here is made up.
import { beforeAll, describe, expect, it } from "vitest";
import { CAPITAL_AMMO_PRICE } from "../data/cost";
import { newAeroRecord, vessel } from "./aero";
import type { AeroMount, AeroRecord } from "./aero";
import { aeroBattleValue } from "./aero-bv";
import { fromAeroBlk, toAeroBlk } from "./aero-blk";
import { ammoBvEntryOf } from "./bv";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

// [stem, tons a shot, C-bills, "ton" | "shot" the price is for, Battle Value, "ton" | "shot" it is for, MegaMek's name, tech bases]
type Figures = [stem: string, tonsPerShot: number, price: number, priced: "ton" | "shot", bv: number, valued: "ton" | "shot", name: string, techs: string];
const BOTH = "is clan";
const FIGURES: Figures[] = [
  ["nac-10", 0.2, 30_000, "ton", 237, "ton", "Ammo NAC/10", BOTH],
  ["nac-20", 0.4, 60_000, "ton", 474, "ton", "Ammo NAC/20", BOTH],
  ["nac-25", 0.6, 75_000, "ton", 593, "ton", "Ammo NAC/25", BOTH],
  ["nac-30", 0.8, 90_000, "ton", 711, "ton", "Ammo NAC/30", BOTH],
  ["nac-35", 1, 105_000, "ton", 620, "ton", "Ammo NAC/35", BOTH],
  ["nac-40", 1.2, 120_000, "ton", 708, "ton", "Ammo NAC/40", BOTH],
  ["light-n-gauss", 0.2, 45_000, "ton", 378, "ton", "Ammo Light N-Gauss", BOTH],
  ["medium-n-gauss", 0.4, 75_000, "ton", 630, "ton", "Ammo Medium N-Gauss", BOTH],
  ["heavy-n-gauss", 0.5, 90_000, "ton", 756, "ton", "Ammo Heavy N-Gauss", BOTH],
  ["light-scc", 0.5, 10_000, "ton", 47, "ton", "Ammo Light SCC", BOTH],
  ["medium-scc", 1, 18_000, "ton", 89, "ton", "Ammo Medium SCC", BOTH],
  ["heavy-scc", 2, 25_000, "ton", 124, "ton", "Ammo Heavy SCC", BOTH],
  ["light-mass-driver", 30, 150_000, "ton", 882, "ton", "Ammo Light Mass Driver", "is"],
  ["medium-mass-driver", 60, 300_000, "ton", 1470, "ton", "Ammo Medium Mass Driver", "is"],
  ["heavy-mass-driver", 90, 600_000, "ton", 2058, "ton", "Ammo Heavy Mass Driver", "is"],
  ["piranha", 10, 15_000, "ton", 71, "shot", "Ammo Piranha", BOTH],
  ["stingray", 12, 19_000, "ton", 62, "shot", "Ammo Stingray", BOTH],
  ["swordfish", 15, 25_000, "ton", 40, "shot", "Ammo Swordfish", BOTH],
  ["manta-ray", 18, 30_000, "ton", 50, "shot", "Ammo Manta Ray", BOTH],
  ["killer-whale", 50, 20_000, "shot", 96, "shot", "Ammo Killer Whale", BOTH],
  ["white-shark", 40, 14_000, "shot", 72, "shot", "Ammo White Shark", BOTH],
  ["barracuda", 30, 8_000, "shot", 65, "shot", "Ammo Barracuda", BOTH],
  ["ar-10-killer-whale", 50, 20_000, "shot", 96, "shot", "Ammo AR10 Killer Whale", BOTH],
  ["ar-10-white-shark", 40, 14_000, "shot", 72, "shot", "Ammo AR10 White Shark", BOTH],
  ["ar-10-barracuda", 30, 8_000, "shot", 65, "shot", "Ammo AR10 Barracuda", BOTH],
  ["kraken-t", 100, 55_000, "shot", 288, "shot", "Ammo KrakenT", "is"],
  ["killer-whale-t", 50, 17_000, "shot", 115, "shot", "Ammo Killer Whale-T", "is"],
  ["white-shark-t", 40, 12_000, "shot", 86, "shot", "Ammo White Shark-T", "is"],
  ["barracuda-t", 30, 7_000, "shot", 58, "shot", "Ammo Barracuda-T", "is"],
  ["screen-launcher", 10, 10_000, "shot", 20, "shot", "Ammo Screen", "is"],
];
const ROWS = FIGURES.flatMap((f) => f[7].split(" ").map((tech) => ({ id: `ammo-${f[0]}-${tech}`, tech, f })));

describe("the capital ammunition rows", () => {
  it("are one-ton, one-slot ammunition that weighs what a shot of its weapon does", () => {
    for (const { id, tech, f } of ROWS) {
      const row = catalog.byId(id);
      expect([id, row?.kind, row?.tons, row?.slots, row?.tonsPerShot, row?.techBase]).toEqual([id, "ammunition", 1, 1, f[1], tech === "is" ? "inner-sphere" : "clan"]);
      const launcher = catalog.byId(f[0].startsWith("ar-10-") ? `ar-10-launcher-${tech}` : `${f[0]}-${tech}`);
      expect([id, row?.units]).toEqual([id, launcher?.units]);
      if (launcher?.tonsPerShot !== undefined) expect([id, launcher.tonsPerShot]).toEqual([id, f[1]]);
    }
  });

  it("have the printed reload price, a ton or a shot as the book prints it", () => {
    for (const { id, f } of ROWS) {
      const found = CAPITAL_AMMO_PRICE.filter((g) => Object.hasOwn(g.prices, `ammo-${f[0]}`));
      expect([id, found.length, found[0]?.per, found[0]?.prices[`ammo-${f[0]}`]]).toEqual([id, 1, f[3], f[2]]);
    }
  });

  it("have the printed Battle Value, except the Clan sub-capital cannons, which no table lists", () => {
    for (const { id, tech, f } of ROWS) {
      const entry = ammoBvEntryOf(id);
      if (tech === "clan" && f[0].endsWith("-scc")) expect([id, entry?.ammoBv]).toEqual([id, undefined]);
      else expect([id, entry?.ammoBv, entry?.options.perShot === true]).toEqual([id, f[4], f[5] === "shot"]);
    }
  });
});

const warship = (mounts: AeroMount[], unitType: "warship" | "dropship" = "warship"): AeroRecord => ({
  ...newAeroRecord({ id: "w", chassis: "Made Up", model: "W-1", unitType, techBase: "inner-sphere", year: 3070, tons: unitType === "warship" ? 500_000 : 5000, safeThrust: 3 }, "tw-tm-so"),
  mounts,
});
const mount = (id: string, equipmentId: string, amount?: number): AeroMount => ({ id, equipmentId, name: equipmentId, arc: "NO", ...(amount === undefined ? {} : { amount }) });
const ammoLine = (record: AeroRecord): number | undefined => {
  const bv = aeroBattleValue(record, catalog);
  expect(bv?.unvalued).toEqual([]);
  return [...(bv?.offensive.lines ?? [])].find((l) => l.label.startsWith("NO"))?.value;
};

describe("Battle Value of capital ammunition", () => {
  const arc = (launcher: string, ammo: string, tons: number) => ammoLine(warship([mount("a", launcher), mount("b", ammo, tons)]))! - ammoLine(warship([mount("a", launcher)]))!;

  it("counts a capital missile by the shot, not by the ton", () => {
    expect(arc("killer-whale-is", "ammo-killer-whale-is", 100)).toBe(2 * 96);
  });
  it("counts naval autocannon ammunition by the ton", () => {
    expect(arc("nac-10-is", "ammo-nac-10-is", 4)).toBe(4 * 237);
  });
  it("holds AR10 ammunition to the AR10 launchers, whatever missile it is", () => {
    expect(arc("ar-10-launcher-is", "ammo-ar-10-barracuda-is", 90)).toBe(3 * 65);
    // Twenty missiles are worth 1,300; one launcher caps them at 961.
    expect(arc("ar-10-launcher-is", "ammo-ar-10-barracuda-is", 600)).toBe(961);
  });
  it("counts screen ammunition by the shot, as defensive", () => {
    const bare = aeroBattleValue(warship([mount("a", "screen-launcher-is")], "dropship"), catalog)!;
    const loaded = aeroBattleValue(warship([mount("a", "screen-launcher-is"), mount("b", "ammo-screen-launcher-is", 30)], "dropship"), catalog)!;
    expect(loaded.defensive.subtotal - bare.defensive.subtotal).toBe(60);
  });
});

describe("capital ammunition in a MegaMek file", () => {
  const names = ROWS.map(({ f, tech }) => ({ name: f[6], tech }));
  it("is read as its row, weighed by the shots, and written back the same", () => {
    for (const tech of ["is", "clan"]) {
      const lines = names.filter((n) => n.tech === tech).map((n) => `${n.name}:10`);
      const text = ["<UnitType>\nWarship\n</UnitType>", "<Name>\nMade Up\n</Name>", `<type>\n${tech === "is" ? "IS Level 3" : "Clan Level 3"}\n</type>`, "<year>\n3100\n</year>", "<SafeThrust>\n3\n</SafeThrust>", `<Hull Equipment>\n${lines.join("\n")}\n</Hull Equipment>`, "<tonnage>\n500000\n</tonnage>"].join("\n\n");
      let n = 0;
      const made = fromAeroBlk(text, catalog, "tw-tm-so", "", () => `id${String((n += 1))}`);
      if (!made.ok) throw new Error(made.message);
      const expected = ROWS.filter((r) => r.tech === tech);
      expect(made.record.mounts.map((m) => [m.equipmentId, m.shots, m.amount])).toEqual(expected.map((r) => [r.id, 10, Math.round(r.f[1] * 10 * 1000) / 1000]));
      const written = toAeroBlk(made.record, catalog).text;
      for (const line of lines) expect(written).toContain(`\n${line}\n`);
    }
  });
  it("weighs the ammunition in the tally", () => {
    const tally = vessel(warship([mount("b", "ammo-barracuda-is", 300)]), catalog)?.tally;
    expect(tally?.lines.find((l) => l.label === "Ammunition")?.tons).toBe(300);
  });
});
