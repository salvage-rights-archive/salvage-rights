// BattleTechnology's two large craft (data/battletechnology-large.ts): the printed figures with their page cites, the split between BattleSpace (canon, as printed) and the later
// editions (apocryphal, converted), the bays of a converted craft, and the export that is not built for them.
import { describe, expect, it } from "vitest";
import { AERO_EDITIONS } from "../data/aero";
import { MAGAZINE_LARGE_DESIGNS } from "../data/battletechnology-large";
import type { MagazineLargeSpec } from "../data/battletechnology-large";
import { isPrintCorrection } from "../data/print-correction";
import { magazineDesignId } from "../data/battletechnology-designs";
import { bsWeaponById } from "../data/battlespace-weapons";
import { capitalArmor, capitalWeaponBays } from "./aero";
import { aeroOfficialState } from "./aero-checks";
import { toAeroBlk } from "./aero-blk";
import { aeroMagazineList, aeroReadyMadeBuilder } from "./aero-ready-made";
import { bsBayFigures } from "./battlespace-bays";
import { checkBattleSpace } from "./battlespace-checks";
import { magazineLargeBsBays, magazineLargeEditionsOf } from "./battletechnology-large";
import { loadCatalog } from "./catalog";

const catalog = await loadCatalog();
const spec = (issue: string): MagazineLargeSpec => MAGAZINE_LARGE_DESIGNS.find((one) => one.issue === issue)!;
const lorelei = spec("20");
const falconhurst = spec("12");
const build = (edition: string, one: MagazineLargeSpec) => aeroReadyMadeBuilder(edition)!(magazineDesignId(one), catalog);
const count = (one: MagazineLargeSpec): Record<string, number> => {
  const totals: Record<string, number> = {};
  for (const location of one.locations) for (const [id, n] of location.weapons) totals[bsWeaponById(id)!.name] = (totals[bsWeaponById(id)!.name] ?? 0) + n;
  return totals;
};
const sum = (values: readonly (readonly [string, number])[]): number => values.reduce((total, [, n]) => total + n, 0);

describe("the printed figures", () => {
  it("holds Lorelei's Hope as issue 20 p. 21 prints it: its sections and weapons add to the page's totals", () => {
    expect(lorelei).toMatchObject({ page: 21, tons: 210_000, length: 600, sailDiameter: 1140, kfDriveIntegrity: 5, sailIntegrity: 4, fuelTons: 500, tonsPerBurnDay: 39.52, crew: 32, dockingCollars: 4, dropShips: 4, introduced: 2695 });
    expect(sum(lorelei.armor)).toBe(800);
    expect(lorelei.armorTons * lorelei.armorPointsPerTon).toBe(800);
    // Gauss 1, LRM-20 5, AC/20 4, AC/5 4, large laser 3, PPC 4, medium laser 34, AMS 3.
    expect(count(lorelei)).toEqual({ "Gauss Rifle": 1, "LRM 20": 5, "AC/20": 4, "AC/5": 4, "Large Laser": 3, PPC: 4, "Medium Laser": 34, "Anti-Missile System": 3 });
    const record = build("battlespace", lorelei);
    expect(record.bs?.armor).toEqual({ "Command Nose": 120, "Command Right": 100, "Command Left": 100, "Cargo Right": 100, "Cargo Left": 100, "Engine Right": 100, "Engine Left": 100, "Engine (Aft)": 80 });
    expect(record.thrust.safe).toBe(0);
    expect(record.bs?.heatSinks).toBe(250);
    expect(record.bs?.fuelPoints).toBe(500);
    expect(record.year).toBe(3053);
    expect(record.notes.printed).toContain("about Safe Thrust 2");
    // The page's fire factors: every location but the Command sides agrees with the Master Weapons Table (their bay gives 6, the page 7).
    const short = (arc: string): number => magazineLargeBsBays(lorelei).filter((line) => line.arc === arc).reduce((total, line) => total + (line.s ?? 0), 0);
    const printed = Object.fromEntries(lorelei.locations.map((location) => [location.arc, location.fireFactor]));
    const differing = Object.keys(printed).filter((arc) => short(arc) !== printed[arc]);
    expect(differing.sort()).toEqual(["FL", "FR"]);
    expect(short("FR")).toBe(6);
  });

  it("holds the Falconhurst as issue 12 p. 29 prints it: armor 6,520, the listed weapons, NL/4S read as NL/45, and its totals kept", () => {
    expect(falconhurst).toMatchObject({ page: 29, tons: 811_000, safeThrust: 3, overthrust: 5, si: 80, kfDriveIntegrity: 20, sailIntegrity: 5, fuelTons: 650, crew: 205, dockingCollars: 4, introduced: 3045, length: 792, sailDiameter: 1352 });
    expect(sum(falconhurst.armor)).toBe(6520);
    expect(falconhurst.armorTons * falconhurst.armorPointsPerTon).toBe(6520);
    expect(count(falconhurst)).toEqual({ "NAC/20": 6, "White Shark": 1, "NL/45": 4, "NAC/30": 1, "Medium NPPC": 3, Barracuda: 2 });
    const slips = falconhurst.slips;
    expect(slips.filter(isPrintCorrection)).toHaveLength(1);
    expect(slips.find(isPrintCorrection)).toContain("NL/4S");
    const record = build("battlespace", falconhurst);
    expect(record.notes.armamentTotals).toContain("22 autocannons type 20");
    expect(record.si).toBe(80);
    expect(record.bs?.maxThrust).toBe(5);
    expect(record.name.chassis).toContain("armed merchantman, Q-ship");
    // The Command nose: two NAC/20 and an NAC/30 fill one capital bay of 70 Fire Factors, as the table works it out.
    expect(bsBayFigures([{ weapon: "naval-nac-20", count: 2 }, { weapon: "naval-nac-30", count: 1 }]).s).toBe(70);
  });
});

describe("which editions offer them", () => {
  it("is canon and OFFICIAL in the FASA-era books printed from the issue year (BattleSpace as printed, AeroTech 2 converted), apocryphal in the later ones, and absent from the books before", () => {
    for (const one of [lorelei, falconhurst]) {
      const { canon, apocryphal } = magazineLargeEditionsOf(one);
      expect(canon).toEqual(["battlespace", "aerotech2"]);
      expect(apocryphal).toEqual(["aerotech2-revised", "tw-tm-so"]);
      const at2 = build("aerotech2", one);
      expect(aeroOfficialState(at2)).toMatchObject({ official: true, page: one.page });
      expect(at2.rulesLevel).toBeUndefined();
      expect(aeroMagazineList("aerotech2").find((design) => design.id === magazineDesignId(one))).not.toMatchObject({ apocryphal: true });
      const official = build("battlespace", one);
      expect(aeroOfficialState(official)).toMatchObject({ official: true, page: one.page });
      expect(official.official?.book).toContain("BattleTechnology");
      for (const edition of apocryphal) {
        const row = aeroMagazineList(edition).find((design) => design.id === magazineDesignId(one))!;
        expect(row).toMatchObject({ official: false, apocryphal: true });
        const converted = build(edition, one);
        expect(converted.official).toBeUndefined();
        expect(converted.rulesLevel).toBe("licensed-noncanon");
        expect(converted.notes.notHeld).toContain("flagged as printed on the BattleSpace section");
      }
    }
    for (const edition of AERO_EDITIONS.filter((e) => ["aerotech-1986", "manual-1987", "compendium-1990"].includes(e.id))) {
      expect(aeroMagazineList(edition.id).some((design) => design.id === magazineDesignId(lorelei) || design.id === magazineDesignId(falconhurst))).toBe(false);
    }
  });

  it("offers the magazine's fighters and DropShip in BattleSpace as canon, and the conventional Striga only where a conventional fighter is built", () => {
    const names = (edition: string) => aeroMagazineList(edition).map((design) => design.id);
    expect(names("battlespace")).toEqual(expect.arrayContaining(["battletechnology-10-at-1b", "battletechnology-10-cbr-6s", "battletechnology-12-srk"]));
    expect(names("battlespace")).not.toContain("battletechnology-12-stc-13");
    // All canon but the 15-ton Gadfly of Stardate, under the 20 tons a BattleSpace fighter starts at.
    expect(aeroMagazineList("battlespace").filter((design) => design.apocryphal === true).map((design) => design.name)).toEqual(["GDF-L4 Gadfly"]);
    // The Compendium (1990) and AeroTech 2 print after issue 12 and build conventional fighters; the Manual (1987) is earlier; the later books make it Licensed non-canon.
    expect(names("compendium-1990")).toContain("battletechnology-12-stc-13");
    expect(names("aerotech2")).toContain("battletechnology-12-stc-13");
    expect(names("manual-1987")).not.toContain("battletechnology-12-stc-13");
    for (const edition of ["aerotech2-revised", "tw-tm-so"]) expect(aeroMagazineList(edition).find((design) => design.id === "battletechnology-12-stc-13")).toMatchObject({ apocryphal: true });
  });

  it("converts them by BattleSpace pp. 78-79: Overthrust as Maximum Thrust, one Armor Value, bays from the Master Weapons Table; the DropShip's three armor values", () => {
    const make = (id: string) => aeroReadyMadeBuilder("battlespace")!(id, catalog);
    const wildcat = make("battletechnology-10-at-1b");
    expect(aeroOfficialState(wildcat)).toMatchObject({ official: true, page: 29 });
    // Safe Thrust 5; the page's Overthrust 7 is corrected to 8 as in the AeroTech editions (aero-apoc); 155 armor points but the cockpit's, over 4 and 10.
    expect(wildcat.bs).toMatchObject({ kind: "fighter", maxThrust: 8, armorValue: 4, fuelPoints: 675 });
    expect(wildcat.bs?.weapons.map((line) => line.arc)).toEqual(["Nose", "Aft"]);
    const shrike = make("battletechnology-12-srk");
    expect(shrike.bs).toMatchObject({ kind: "dropship", maxThrust: 6, armor: { Fore: 13, Side: 12, Aft: 9 }, heatSinks: 100 });
    expect(shrike.notes.conversion).not.toContain("no armor value is converted");
  });
});

describe("the later editions' conversion", () => {
  it("converts the armor by the Armor Facing Table and the weapons into bays of one class in the arcs of the Weapon Location Table, in every edition", () => {
    const out: string[] = [];
    for (const edition of ["aerotech2", "aerotech2-revised", "tw-tm-so"]) {
      const jump = build(edition, lorelei);
      // Nose (120 + 100/3 + 1) / 10, the Command sides (100 + 100/3 + 1) / 10, the Engine sides the same, the aft (80 + 100/3 + 1) / 10, fractions up.
      expect(jump.armor.points).toEqual({ NO: 16, FR: 14, FL: 14, AR: 14, AL: 14, AF: 12 });
      expect(jump.mounts).toHaveLength(46);
      // The Cargo sections' broadsides have no arc on a JumpShip: their 12 weapons are named in the notes, not placed.
      expect(jump.notes.notHeld).toContain("Cargo Right");
      expect(jump.mounts.map((mount) => mount.arc)).not.toContain("RB");
      expect(jump.thrust.safe).toBe(0.2);
      const war = build(edition, falconhurst);
      // (1000 + 800/3 + 80) / 10 and so on, fractions up; Right Side and Left Side are the broadsides.
      expect(war.armor.points).toEqual({ NO: 135, FR: 115, FL: 115, AR: 115, AL: 115, AF: 107 });
      expect([...new Set(war.mounts.map((mount) => mount.arc))].sort()).toEqual(["LB", "NO", "RB"]);
      expect(war.mounts.filter((mount) => mount.name.includes("45"))).toHaveLength(4);
      expect(war.si).toBe(80);
      for (const record of [jump, war]) {
        const bays = capitalWeaponBays(record, catalog);
        expect(bays.some((bay) => bay.over), `${edition} ${record.name.chassis}`).toBe(false);
        // One class in each bay, and where the edition does not let sizes mix, one size.
        expect(bays.every((bay) => bay.classes.length === 1)).toBe(true);
        expect(capitalArmor(record)?.allocated).toBe(Object.values(record.armor.points).reduce((a, b) => a + b, 0));
        out.push(`${edition} ${record.name.chassis} ${String(bays.length)} bays`);
      }
    }
    // AeroTech 2 (with its errata) keeps sizes apart in a bay, so its Nose carries one more bay than the later books for the Falconhurst.
    expect(out).toEqual(expect.arrayContaining(["aerotech2 FST 13 bays".replace("FST", falconhurst.chassis), "tw-tm-so Lorelei's Hope 20 bays"]));
  });
});

describe("export", () => {
  it("has none built for them: BattleSpace holds the craft on its own section, so the generic .blk writer finds no weapons or armor to carry", () => {
    const record = build("battlespace", lorelei);
    expect(record.mounts).toEqual([]);
    expect(checkBattleSpace(record).filter((finding) => finding.check === "bs-armor")).toEqual([]);
    const file = toAeroBlk(record, catalog);
    expect(file.text).not.toMatch(/laser|gauss|ppc|lrm/i);
    expect(file.text).toContain("<armor>\n0\n0\n0\n0\n0\n0\n</armor>");
  });
});

describe("the Falconhurst sides", () => {
  it("reads the Right Side and Left Side lists as broadsides: the page's 2 NAC/20, Barracuda, NL/45 and medium naval PPC on each side, in the RBS and LBS arcs", () => {
    const bs = build("battlespace", falconhurst).bs!;
    for (const arc of ["RBS", "LBS"]) {
      const bays = bs.weapons.filter((bay) => bay.arc === arc);
      expect(bays.length, arc).toBeGreaterThan(0);
    }
    expect(bs.weapons.some((bay) => bay.arc === "FR" || bay.arc === "FL")).toBe(false);
    const sides = falconhurst.locations.filter((location) => location.arc === "RBS" || location.arc === "LBS");
    expect(sides.map((location) => sum(location.weapons))).toEqual([5, 5]);
  });
});

describe("the record year", () => {
  it("is never null: every magazine aero design in every edition that offers it carries the in-universe year of its issue", () => {
    const seen: string[] = [];
    for (const edition of AERO_EDITIONS) {
      const builder = aeroReadyMadeBuilder(edition.id);
      for (const design of aeroMagazineList(edition.id)) {
        const record = builder!(design.id, catalog);
        expect(record.year, `${edition.id} ${design.id}`).not.toBeNull();
        seen.push(`${edition.id}/${design.id}`);
      }
    }
    expect(seen.some((id) => id.startsWith("aerotech2/") && id.endsWith("-12-stc-13"))).toBe(true);
    expect(seen.some((id) => id.startsWith("battlespace/") && id.includes("-12-"))).toBe(true);
    expect(build("battlespace", falconhurst).year).toBe(3046);
  });
});
