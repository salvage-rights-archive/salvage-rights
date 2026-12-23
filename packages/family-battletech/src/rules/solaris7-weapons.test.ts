// The old Solaris7 site's Custom Weaponry (data/solaris7-weapons.ts, data/solaris7-weapon-figures.ts, the digest list/solaris7-weapons): the rows the
// team built from the saved pages, offered at Fan-made, with Battle Value, price and Alpha Strike rows of ours (docs/solaris7-weapons-figures.md).
import { beforeAll, describe, expect, it } from "vitest";
import { FAN_AS_WEAPON_TABLE, FAN_WEAPON_ROW_OF } from "../data/as-convert-fan";
import { SOLARIS7_WEAPONS } from "../data/solaris7-weapons";
import { SOLARIS7_MUNITIONS, SOLARIS7_AS_ROW_OF, SOLARIS7_WEAPONS_BOOK, SOLARIS7_WEAPONS_DIGEST, SOLARIS7_WEAPON_BUILT, SOLARIS7_WEAPON_LOST, SOLARIS7_WEAPON_PAGES, SOLARIS7_WEAPON_PRICES, SOLARIS7_WEAPON_VALUES } from "../data/solaris7-weapon-figures";
import { convertClassicMech } from "./as-convert-all";
import { bvEntryOf } from "./bv";
import { ammoLines, expand, groupOf, loadCatalog } from "./catalog";
import { levelIn, lowestLevelFor } from "./levels";
import { battleValue } from "./bv";
import type { Catalog } from "./catalog";
import { priceOf } from "./cost";
import { homebrewDesignOf } from "./homebrew-designs";
import type { MechRecord } from "./mech";
import { choicesFor } from "./munitions";
import { stemOf } from "./walk";
import { readDigest } from "./testdata/read-digest";
import { tally } from "./protomech/build";
import { offeredEquipment } from "./protomech/offered";
import { solaris7ProtoOf } from "./solaris7-protos";
import { SOLARIS7_PROTOS } from "../data/solaris7-units";

interface ListedPage {
  id: number;
  name: string | null;
  status: { kind: "built" | "lost" | "not-playable" | "later" | "official"; row?: string; noCard?: string; level?: string; why?: string };
}

let catalog: Catalog;
let pages: ListedPage[];
beforeAll(async () => {
  catalog = await loadCatalog();
  pages = await readDigest<ListedPage[]>(SOLARIS7_WEAPONS_DIGEST);
});

const ROWS = expand(SOLARIS7_WEAPONS);
const GEAR = ROWS.filter((row) => row.kind !== "ammunition");
const UNLIMITED = ROWS.filter((row) => row.rulesLevel === "unlimited");
// A grenade is a choice for its launcher, never offered by itself.
const FOR_MECH = ROWS.filter((row) => row.choiceFor === undefined && (row.units?.includes("mech") ?? true) && row.rulesLevel !== "unlimited");
const FOR_PROTO = GEAR.filter((row) => row.units?.includes("protomech") === true && row.rulesLevel !== "unlimited");
const mechOf = (...ids: string[]): MechRecord => {
  const base = homebrewDesignOf("sampson-hudson-hud-5q", "total-warfare", catalog) as MechRecord;
  return { ...base, mounts: ids.map((id, i) => ({ ...base.mounts[0]!, id: `m-${String(i)}`, equipmentId: id, name: catalog.byId(id)?.name ?? id, location: "CT" as const })) };
};
const card = (...ids: string[]) => convertClassicMech(mechOf(...ids), catalog).weapons?.subtotal;

describe("batch 7: the pages whose rules are in their text", () => {
  it("weighs the scaled items by the pages' rules", () => {
    const tonsOf = (id: string, tons: number) => {
      const record = { ...mechOf(id), tons };
      return catalog.factsOf(record.mounts[0]!, record)?.tons;
    };
    // Katana II: 7 percent, to the half ton; Heat Lance: 1.5 tons a 10 tons or part; the drill by weight class; the Ram-fist four jump jets (1 ton each from 60 tons)
    expect([tonsOf("katana-ii-is", 100), tonsOf("katana-ii-is", 55), tonsOf("heat-lance-is", 55), tonsOf("mech-drill-is", 40), tonsOf("mech-drill-is", 80), tonsOf("ram-fist-is", 60)]).toEqual([7, 4, 9, 2, 5, 4]);
  });

  it("values a munition as the ammunition of the launcher it fits", () => {
    const plain = battleValue(mechOf("srm-6-is", "ammo-srm-6-is"), catalog);
    const arctic = battleValue(mechOf("srm-6-is", "ammo-arctic-srm-is"), catalog);
    expect(arctic.unvalued.map((u) => u.name)).toEqual(plain.unvalued.map((u) => u.name));
    expect(arctic.total).toBe(plain.total);
    expect(catalog.byId("ammo-chainshot-ac-is")?.shotsFactor).toBe(0.5);
  });

  it("has the two rounds of the site's articles, each ton worth a ton of the standard ones", () => {
    const total = (weapon: string, ammo: string) => battleValue(mechOf(weapon, ammo), catalog).total;
    expect(total("gauss-rifle-is", "ammo-gauss-rifle-penetrator-is")).toBe(total("gauss-rifle-is", "ammo-gauss-rifle-is"));
    expect(total("lrm-20-is", "ammo-hyper-velocity-lrm-is")).toBe(total("lrm-20-is", "ammo-lrm-20-is"));
    // Pleiades' boosted rounds have a figure of their own, which counts in full.
    expect(battleValue(mechOf("ac-20-is", "ammo-boosted-ac-20-is"), catalog).total).toBeGreaterThan(total("ac-20-is", "ammo-ac-20-is"));
    const shots = (weapon: string, ammo: string) => ammoLines(mechOf(weapon, ammo), catalog)[0]?.shots;
    expect(shots("gauss-rifle-is", "ammo-gauss-rifle-penetrator-is")).toBe(4);
    expect([5, 10, 15, 20].map((n) => shots(`lrm-${String(n)}-is`, "ammo-hyper-velocity-lrm-is"))).toEqual([12, 6, 4, 3]);
  });
  it("files three pages as official gear under a maker's name", () => {
    expect(pages.filter((page) => [2206, 2208, 2227].includes(page.id)).map((page) => page.status.kind)).toEqual(["official", "official", "official"]);
  });
});

describe("batch 9: the pages that waited for a rule of ours", () => {
  it("gives armor-piercing machine-gun rounds half the machine gun's shots, its Battle Value, and the gun's minimum ammunition", () => {
    const record = mechOf("machine-gun-is", "ammo-mg-armor-piercing-is");
    expect(ammoLines(record, catalog).map((line) => line.shots)).toEqual([100]);
    const [plain, pierce] = [battleValue(mechOf("machine-gun-is", "ammo-machine-gun-is"), catalog), battleValue(record, catalog)];
    expect(pierce.total).toBe(plain.total);
    expect(pierce.unvalued).toEqual(plain.unvalued);
    // a light machine gun is another weapon: the round is not for it
    expect(ammoLines(mechOf("light-machine-gun-is", "ammo-mg-armor-piercing-is"), catalog).map((line) => line.shots)).toEqual([null]);
  });

  it("offers the HE round as a choice of the vehicular grenade launcher, never as an item to mount", () => {
    const launcher = catalog.byId("vehicular-grenade-launcher-is");
    expect(choicesFor(launcher, catalog, "total-warfare").map((row) => row.id)).toContain("grenade-he-is");
    expect(catalog.offered("total-warfare", { techBase: "inner-sphere", year: 3075, unit: "mech", level: "fan-made" }).map((row) => row.id)).not.toContain("grenade-he-is");
  });

  it("offers the Torpedo-2 to battle armor and the naval gear to ships", () => {
    const to = (unit: "battlearmor" | "ship", level: "fan-made" | "unlimited") => catalog.offered("total-warfare", { techBase: "inner-sphere", year: 3075, unit, level }).map((row) => row.id);
    expect(to("battlearmor", "fan-made")).toContain("ba-torpedo-2-is");
    expect(to("ship", "unlimited")).toEqual(expect.arrayContaining(["nac-splitter-is", "nac-nicwiss-is", "thunderbolt-kf-leech-mine-is", "n-gauss-tractor-beam-is", "quantum-jump-engine-is", "bopper-transit-drive-is", "overheater-is"]));
  });

  it("counts the Annihilator at the average of its 2D6 rounds", () => {
    expect(SOLARIS7_WEAPON_VALUES["annihilator-autocannon-is"]).toMatchObject({ bv: 207, ammoBv: 26 });
    expect(card("annihilator-autocannon-is", "ammo-annihilator-autocannon-is")?.medium).toBeGreaterThan(1);
  });
});

describe("Fan-made prototypes", () => {
  it("stay at their own level in their prototype years: Experimental is below Fan-made", () => {
    expect([levelIn("fan-made", "prototype"), levelIn("unlimited", "prototype"), levelIn("standard", "prototype"), levelIn("advanced", "prototype", "advanced")]).toEqual(["fan-made", "unlimited", "experimental", "advanced"]);
    // the Pulse Cannon is a prototype from 3060, in production from 3062: a 'Mech carrying it in 3061 is still a Fan-made design
    const pulse = ROWS.find((row) => row.id === "pulse-cannon-is");
    expect([pulse?.prototypeYear, pulse?.prototypeLevel]).toEqual([3060, "fan-made"]);
    const mech = { ...mechOf("pulse-cannon-is"), year: 3061, rulesLevel: "fan-made" as const };
    expect(lowestLevelFor(mech, catalog)).toBe("fan-made");
  });
});

describe("the Custom Weaponry rows", () => {
  it("are offered at Fan-made under the current rules and Master Rules, Revised, and not below it there", () => {
    for (const edition of ["total-warfare", "master-rules-revised"]) {
      const offered = (level: "fan-made" | "experimental") =>
        new Set((["inner-sphere", "clan"] as const).flatMap((techBase) => catalog.offered(edition, { techBase, year: 3075, unit: "mech", level }).map((row) => row.id)));
      const fan = offered("fan-made");
      const below = offered("experimental");
      expect([edition, FOR_MECH.filter((row) => !fan.has(row.id)).map((row) => row.id)]).toEqual([edition, []]);
      // Master Rules, Revised keeps a list, so below Fan-made it offers none of them; the current rules list every row and leave the level to the record's check.
      if (edition === "master-rules-revised") expect([edition, FOR_MECH.filter((row) => below.has(row.id)).map((row) => row.id)]).toEqual([edition, []]);
    }
  });

  it("puts the jokes and the unbalanced at Unlimited: Master Rules, Revised offers them there and not at Fan-made", () => {
    const mr = (level: "fan-made" | "unlimited") =>
      new Set((["inner-sphere", "clan"] as const).flatMap((techBase) => (["mech", "vehicle", "protomech", "ship"] as const).flatMap((unit) => catalog.offered("master-rules-revised", { techBase, year: 3075, unit, level }).map((row) => row.id))));
    const fan = mr("fan-made");
    const top = mr("unlimited");
    expect(UNLIMITED.filter((row) => row.kind !== "ammunition").length).toBe(47);
    expect(UNLIMITED.filter((row) => fan.has(row.id)).map((row) => row.id)).toEqual([]);
    expect(UNLIMITED.filter((row) => !top.has(row.id) && !(row.units?.includes("protomech") ?? false) && !(row.units?.includes("ship") ?? false) && !(row.units?.includes("aero") ?? false)).map((row) => row.id)).toEqual([]);
    const why = new Map(pages.filter((page) => page.status.level === "unlimited").map((page) => [page.status.row, page.status.why]));
    expect(UNLIMITED.filter((row) => row.kind !== "ammunition" && why.get(row.id) === undefined).map((row) => row.id)).toEqual([]);
    expect(catalog.byId("elf-cannon-is")).toMatchObject({ damage: "16-C", bayClass: "Capital PPC", units: ["ship"] });
  });

  it("credit the old site and its armory, never an address, and print the page's rule in our words", () => {
    for (const row of GEAR) {
      expect([row.id, row.credit?.includes("old Solaris7 site's Custom Weaponry"), /@/.test(`${row.credit ?? ""} ${row.printedNote ?? ""}`), row.printedNote?.endsWith("(fan-made)")]).toEqual([row.id, true, false, true]);
    }
    expect(catalog.byId("light-lrm-20-is")?.credit).toContain("the armory Little Dragon Tech");
  });

  it("have a Battle Value and a price of ours, cited to the Custom Weaponry", () => {
    for (const row of GEAR) {
      expect([row.id, bvEntryOf(row.id)?.cite.book, bvEntryOf(row.id)?.bv]).toEqual([row.id, SOLARIS7_WEAPONS_BOOK, SOLARIS7_WEAPON_VALUES[row.id]?.bv]);
      expect([row.id, priceOf(row)?.cite.book, SOLARIS7_WEAPON_PRICES[stemOf(row.id)] !== undefined]).toEqual([row.id, SOLARIS7_WEAPONS_BOOK, true]);
    }
    // The pages that print a Battle Value keep it: the High-Focus lasers.
    expect(["high-focus-large-laser-is", "high-focus-medium-laser-is", "high-focus-small-laser-is"].map((id) => bvEntryOf(id)?.bv)).toEqual([185, 72, 24]);
    // A Light LRM 20 is the LRM 20's 181 for its 20 hexes against 21; a ton of its rounds is an eighth of that.
    expect(bvEntryOf("light-lrm-20-is")).toMatchObject({ bv: 172, ammoBv: 22 });
  });
});

describe("the Custom Weaponry on ships and fighters", () => {
  const offeredTo = (unit: "vehicle" | "aero") => new Set(catalog.offered("total-warfare", { techBase: "inner-sphere", year: 3075, unit, level: "fan-made" }).map((row) => row.id));

  it("offers the naval pages' weapons to vehicles and the fighter lasers to fighters, and not to 'Mechs", () => {
    const vehicle = offeredTo("vehicle");
    const aero = offeredTo("aero");
    expect(["naval-lightning-ppc-is", "focused-plasma-laser-is", "arrow-iv-vertical-launcher-is", "ammo-arrow-iv-vertical-launcher-is", "particle-projection-torpedo-is"].filter((id) => !vehicle.has(id))).toEqual([]);
    expect(["dsi-65-laser-cannon-is", "dsi-100-dual-laser-cannon-is"].filter((id) => !aero.has(id))).toEqual([]);
    expect(FOR_MECH.map((row) => row.id)).not.toContain("naval-lightning-ppc-is");
  });

  it("makes the vertical launcher Arrow IV artillery of half the reach, at its page's price", () => {
    expect(catalog.byId("arrow-iv-vertical-launcher-is")).toMatchObject({ damage: "20A", mapsheets: 4, tons: 15, slots: 0 });
    expect(bvEntryOf("arrow-iv-vertical-launcher-is")).toMatchObject({ bv: 120, ammoBv: 15 });
    expect(priceOf(catalog.byId("arrow-iv-vertical-launcher-is")!)?.price).toBe(700_000);
  });
});

describe("the Custom Weaponry on a ProtoMech", () => {
  const proto = async () => {
    const record = await solaris7ProtoOf(SOLARIS7_PROTOS[0]![0], readDigest);
    if (record === undefined) throw new Error("no ProtoMech");
    return { ...record, rulesLevel: "fan-made" as const, year: 3075, era: undefined };
  };

  it("offers a Clan ProtoMech the Clan rows made for it, and a Mixed one the Inner Sphere missile too", async () => {
    const clan = await proto();
    const offered = new Set(offeredEquipment(clan, catalog).map((row) => row.id));
    const clanRows = FOR_PROTO.filter((row) => row.techBase === "clan").map((row) => row.id);
    expect(clanRows.filter((id) => !offered.has(id))).toEqual([]);
    expect(clanRows.length).toBe(13);
    expect(offeredEquipment({ ...clan, rulesLevel: "unlimited" }, catalog).some((row) => row.id === "super-ppc-clan")).toBe(true);
    expect(offered.has("anti-protomech-missile-is")).toBe(false);
    expect(offeredEquipment({ ...clan, techBase: "mixed" }, catalog).some((row) => row.id === "anti-protomech-missile-is")).toBe(true);
  });

  it("weighs a kilogram weapon and its rounds as the page prints them", async () => {
    const clan = await proto();
    const before = tally(clan, catalog).total;
    const armed = { ...clan, mounts: [...clan.mounts, { id: "s7w", equipmentId: "cc-ac-1-clan", name: "CC-AC/1", location: "t", shots: 10 }] };
    // 200 kg for the gun and 10 kg a round.
    expect(tally(armed, catalog).total - before).toBe(300);
  });
});

describe("the Custom Weaponry in the picker", () => {
  it("sorts every row into a group of its kind, the Sniper Rifle with the guns and not the artillery", () => {
    expect(ROWS.filter((row) => groupOf(row).id === "other").map((row) => row.id)).toEqual([]);
    expect(groupOf({ id: "elf-cannon-is", kind: "weapon" }).id).toBe("capital");
    // The odd rounds go with the machine guns and flamers; the launchers' and guns' rounds go with theirs.
    expect(ROWS.filter((row) => groupOf(row).id === "ammo-other").map((row) => row.id).sort()).toEqual(["ammo-mg-armor-piercing-is", "ammo-ecm-cloud-launcher-is", "ammo-plasma-ejector-is", "ammo-rail-machine-gun-is", "ammo-daisy-cutter-is", "ammo-mine-driver-is", "ammo-boom-mines-is", "ammo-event-horizon-cannon-is", "ammo-medium-naval-ion-cannon-is", "ammo-pdlm-is", "ammo-bbi-heavy-toaster-is", "ammo-fusion-torch-clan"].sort());
    expect([groupOf({ id: "sniper-rifle-is", kind: "weapon" }).id, groupOf({ id: "ammo-sniper-rifle-is", kind: "ammunition" }).id, groupOf({ id: "sniper-is", kind: "weapon" }).id]).toEqual(["ballistic", "ammo-ballistic", "artillery"]);
  });
});

describe("the Custom Weaponry in Alpha Strike", () => {
  it("gives each weapon a row of ours, or the list says why it has none", () => {
    const noCard = new Set(pages.filter((page) => page.status.noCard !== undefined).map((page) => page.status.row));
    for (const weapon of GEAR.filter((row) => row.kind === "weapon")) {
      const entry = FAN_WEAPON_ROW_OF.find((one) => one.id === weapon.id);
      const ours = FAN_AS_WEAPON_TABLE.find((row) => row.tech === entry?.tech && row.name === entry.name);
      expect([weapon.id, ours?.cite.book ?? (noCard.has(weapon.id) ? "none, said why" : "missing")]).toEqual([weapon.id, noCard.has(weapon.id) ? "none, said why" : SOLARIS7_WEAPONS_BOOK]);
    }
    expect(SOLARIS7_AS_ROW_OF.length).toBe(93);
  });

  it("converts a Light LRM 20 as the book's LRM 20 converts, and a Gigas AC/5 at three rounds", () => {
    // One ton of 6 rounds is under 10 shots: the book's x0.75 (p. 101), as for the LRM 20 (0.9).
    expect(card("light-lrm-20-is", "ammo-light-lrm-20-is")?.medium).toBeCloseTo(card("lrm-20-is", "ammo-lrm-20-is")?.medium ?? 0);
    expect(card("gigas-ac-5-is", "ammo-gigas-ac-5-is")?.short).toBeCloseTo(1.05);
    expect(card("high-focus-medium-laser-is")?.short).toBeCloseTo(0.7);
  });
});

describe("the list of saved pages", () => {
  it("has every saved page once, and every built one names a catalog row", () => {
    expect(new Set(pages.map((page) => page.id)).size).toBe(SOLARIS7_WEAPON_PAGES);
    const built = pages.filter((page) => page.status.kind === "built");
    expect([built.length, pages.filter((page) => page.status.kind === "lost").length]).toEqual([SOLARIS7_WEAPON_BUILT, SOLARIS7_WEAPON_LOST]);
    expect(built.filter((page) => catalog.byId(page.status.row ?? "") === undefined).map((page) => page.id)).toEqual([]);
    // One page repeats another (the beam saber, posted twice): both name the one row.
    // One page repeats another (one row for two pages) and one page has a balanced version of ours as well (two rows for one page).
    // Six pages are munitions (special ammunition for a launcher family, no weapon row of their own); three repeat another page and share its row
    // (752, 1265, 1548); one has a balanced version of ours as a second row (1126).
    expect(GEAR.length + SOLARIS7_MUNITIONS.length).toBe(SOLARIS7_WEAPON_BUILT - 3 + 1);
    expect(SOLARIS7_MUNITIONS.length).toBe(6);
    expect(catalog.byId("horizon-laser-is")?.rulesLevel).toBe("fan-made");
    expect(catalog.byId("artillery-laser-is")?.rulesLevel).toBe("unlimited");
    expect(built.filter((page) => page.status.row === "chaos-factor-beam-saber-clan").map((page) => page.id)).toEqual([751, 752]);
  });
});
