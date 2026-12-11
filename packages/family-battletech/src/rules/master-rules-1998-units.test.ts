// Infantry and battle armor under BattleTech Master Rules (FASA 1707, 1998): the fifteen platoon types and eleven suits of its own chapter (printed
// pp. 59-68), their prices (Infantry Costs Table, p. 137) and Battle Values (Infantry Battle Values, p. 142), and the nine suits only the Revised book
// prints. Every figure is read on the page images (audit C section 1, and the infantry pages read for this task); the book's errata are applied in full.
import { beforeAll, describe, expect, it } from "vitest";
import { BV1_UNITS } from "../data/bv1";
import { bvLabel } from "../data/editions";
import { MASTER_RULES_REVISED_UNITS } from "../data/master-rules-units";
import { MASTER_RULES_1998 as DIFF } from "../data/master-rules-1998";
import { listedUnits, rulesetOf } from "../data/rulesets";
import { battleValue as baBv, unitCost as baCost } from "./battlearmor/bv";
import { checkBa } from "./battlearmor/checks";
import type { BaRecord } from "./battlearmor/record";
import { loadCatalog } from "./catalog";
import { eachRow } from "./each-row";
import type { Catalog } from "./catalog";
import { copyTargets } from "./copy-edition";
import { checkInfantry } from "./infantry/checks";
import { infantryBv, infantryCost } from "./infantry/platoon";
import type { InfantryRecord } from "./infantry/platoon";
import { listedInfantryBv1, listedPages, listedSuitBv1, newListedBattleArmor, newListedInfantry, platoonEntriesOffered, platoonEntryOf, platoonMoveText, suitEntryOf } from "./listed-units";
import { MASTER_RULES_1998 } from "./master-rules-1998-fixtures";

const EDITION = MASTER_RULES_1998;
const MR = "master-rules-revised";
const BOOK = "BattleTech Master Rules";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const units = () => {
  const found = listedUnits(rulesetOf(EDITION));
  if (found === undefined) throw new Error("the 1998 edition lists no infantry or battle armor");
  return found;
};

const platoon = (id: string): InfantryRecord => {
  const entry = units().platoons.entries.find((e) => e.id === id);
  if (entry === undefined) throw new Error(`the 1998 book lists no ${id} platoon`);
  return newListedInfantry(EDITION, entry, "inner-sphere", false);
};

const suitOf = (id: string, option?: string): BaRecord => {
  const entry = units().suits!.entries.find((e) => e.id === id);
  if (entry === undefined) throw new Error(`the 1998 book lists no ${id} suit`);
  return newListedBattleArmor(EDITION, entry, option === undefined ? undefined : entry.options.find((o) => o.id === option));
};

const infantry = (record: InfantryRecord) => ({ cost: infantryCost(record, catalog), bv: infantryBv(record, catalog) });
const suit = (record: BaRecord) => ({ cost: baCost(record, catalog), bv: baBv(record, catalog) });

describe("the platoons the 1998 book prints (p. 137, p. 142)", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["prices a foot rifle platoon at 600,000, worth 23 or 32 trained against 'Mechs", () => {
      const foot = platoon("foot-rifle");
      const plain = infantry(foot);
      expect(plain.cost.total).toBe(600_000);
      expect(plain.cost.cite).toEqual({ book: BOOK, page: 137 });
      expect(plain.bv.bv).toBe(23);
      const trained = infantry({ ...foot, antiMech: true });
      // Anti-'Mech training costs five times the price (p. 137) and takes the second column of the table (p. 142).
      expect(trained.cost.total).toBe(3_000_000);
      expect(trained.bv.bv).toBe(32);
    }],

    ["prices a motorized laser platoon at 1,920,000, worth 42 or 70", () => {
      const motorized = platoon("motorized-laser");
      expect(infantry(motorized).cost.total).toBe(1_920_000);
      expect(infantry(motorized).bv.bv).toBe(42);
      expect(infantry({ ...motorized, antiMech: true }).bv.bv).toBe(70);
    }],

    ["prices a jump SRM platoon at 2,800,000, worth 71 either way", () => {
      const jump = platoon("jump-srm");
      expect(infantry(jump).cost.total).toBe(2_800_000);
      expect(infantry(jump).bv.bv).toBe(71);
      expect(infantry({ ...jump, antiMech: true }).bv.bv).toBe(71);
      // The book's own pages are where these figures are: the cost table p. 137 and the Battle Value table p. 142.
      expect(listedInfantryBv1(jump, units()).cites).toEqual([
        { book: BOOK, page: 142 },
        { book: BOOK, page: 144 },
      ]);
    }],

    ["gives the screens the book's own Battle Value page, 142, not Revised's 155", () => {
      expect(listedPages(rulesetOf(EDITION))).toMatchObject({ cost: 137, bv: 142, antiMech: [67, 68] });
    }],

    ["records a jump platoon's jump MP, and the book's foot figure of 1", () => {
      // p. 59 prints a bare "3" in the MP column of the jump rows; the FASA erratum (one and three daggers) reads "3 Jump" and "2 Jump". The book's foot platoons walk 1, and
      // jump infantry move by the BattleMech jumping rules, so the platoon walks 1 as well (the figure kept in `mp`), but this edition words it as its errata do.
      const entry = platoonEntryOf(platoon("jump-rifle"));
      expect(entry?.mp).toEqual({ ground: 1, jump: 3 });
      expect(entry === undefined ? "" : platoonMoveText(entry)).toBe("3 Jump");
    }],

    ["words every jump row of the Infantry Units Table as Master Rules errata, FASA printings, as of 1 October 2000, p. 59 gives it, and leaves Revised its FanPro wording", () => {
      // The "3 Jump / 1 Ground" form is the later FanPro errata's (2004, p. 61), made for the Revised book, not for this one.
      const wording = (entries: readonly { id: string }[], id: string) => {
        const found = entries.find((e) => e.id === id);
        return found === undefined ? "" : platoonMoveText(found as Parameters<typeof platoonMoveText>[0]);
      };
      for (const [id, text] of [["jump-rifle", "3 Jump"], ["jump-machine-gun", "3 Jump"], ["jump-flamer", "3 Jump"], ["jump-laser", "2 Jump"], ["jump-srm", "2 Jump"]] as const) {
        expect(wording(units().platoons.entries, id), id).toBe(text);
      }
      expect(wording(MASTER_RULES_REVISED_UNITS.platoons.entries, "jump-laser")).toBe("2 Jump / 1 Ground");
      expect(wording(units().platoons.entries, "foot-rifle")).toBe("1 Ground");
    }],

    ["has no LRM platoon and no LRM row on its Battle Value table", () => {
      // The scan's p. 142 prints three LRM rows (foot 56/56, jump 87/87, motorized 75/75). The FASA erratum for the third printing (two daggers) cuts them,
      // and the errata are applied in full, so 1998 has no LRM platoon at any level and the table keeps no such row.
      expect(platoonEntriesOffered(units(), rulesetOf(EDITION), "unlimited").map((e) => e.id).filter((id) => id.includes("lrm"))).toEqual([]);
      expect(Object.keys(BV1_UNITS.platoons).filter((id) => id.includes("lrm"))).toEqual([]);
      // The two tables that carry the fifteen types and their damage are the book's pp. 59 and 60.
      expect([units().platoons.unitsPage, units().platoons.tablesPage]).toEqual([59, 60]);
    }],
  ])("the platoons the 1998 book prints (p. 137, p. 142): %s", (_name, run) => run());
});

describe("the eleven suits the 1998 book prints (pp. 62-66)", () => {
  it("lists the book's own suits and none of the nine a later book adds", () => {
    expect(units().suits!.entries.map((e) => e.id)).toEqual([
      "elemental",
      "gnome",
      "salamander",
      "standard-is",
      "achileus",
      "gray-death-light-scout",
      "infiltrator-stealth",
      "kage",
      "kanazuchi",
      "longinus",
      "sloth",
    ]);
    // The Sylph, Undine, Cavalier, Fa Shih, Fenrir, Gray Death Standard, Infiltrator Mk. II, Raiden and Purifier are the Revised book's: their entries,
    // their prices and their Battle Value rows are not in the 1998 book, so it holds none of them (audit-gaps Q13).
    for (const id of ["sylph", "undine", "cavalier", "fa-shih", "fenrir", "gray-death-standard", "infiltrator-mk-ii", "raiden", "purifier"]) {
      expect(units().suits!.entries.some((e) => e.id === id), id).toBe(false);
      expect(rulesetOf(EDITION).parts?.has(`suit:${id}`), id).toBe(false);
    }
    expect(rulesetOf(EDITION).rules?.cost.units?.suits).toBeDefined();
    expect(Object.keys(rulesetOf(EDITION).rules?.cost.units?.suits ?? {}).sort()).toEqual(units().suits!.entries.map((e) => e.id).sort());
  });

  const printed: [string, string | undefined, number, number][] = [
    ["elemental", "small-laser", 3_500_000, 279],
    ["gnome", undefined, 5_250_000, 360],
    ["salamander", undefined, 3_325_000, 247],
    ["standard-is", "small-laser", 2_400_000, 177],
    ["kage", "tag", 1_850_000, 63],
    ["kanazuchi", undefined, 3_300_000, 251],
    ["longinus", "small-laser", 2_550_000, 195],
    ["achileus", "small-laser", 1_920_000, 95],
    ["gray-death-light-scout", "rifle", 1_650_000, 63],
    ["infiltrator-stealth", undefined, 1_800_000, 60],
    ["sloth", undefined, 1_800_000, 109],
  ];

  eachRow(printed)("prices each suit the book prints and gives its Battle Value: %s", (id, option, price, bv) => {
    const record = suitOf(id, option);
    const found = suit(record);
    expect(found.cost.total).toBe(price);
    expect(found.cost.cite).toEqual({ book: BOOK, page: 137 });
    expect(found.bv.total).toBe(bv);
    expect(listedSuitBv1(record, units()).cites).toEqual([
      { book: BOOK, page: 142 },
      { book: BOOK, page: 144 },
    ]);
  });

  eachRow<[string, () => void | Promise<void>]>([
    ["gives the Gray Death Light Scout's three Battle Value rows their own figures", () => {
      // The table prints one row for the rifle and the flamer (63), one for the machine gun (65) and one for the laser and the SRM (74).
      expect(["rifle", "flamer", "machine-gun", "laser", "srm"].map((option) => suit(suitOf("gray-death-light-scout", option)).bv.total)).toEqual([63, 63, 65, 74, 74]);
    }],

    ["cites each entry's own pages, and lists it where its entry begins", () => {
      // Read on the images: the Clan suits on pp. 62-63, the Inner Sphere ones on pp. 63-66, and the Elemental's rules on the book's battle armor pages.
      const pages: [string, number[]][] = [
        ["elemental", [59, 61]],
        ["gnome", [62]],
        ["salamander", [62, 63]],
        ["standard-is", [63]],
        ["achileus", [65, 66]],
        ["gray-death-light-scout", [63, 64]],
        ["infiltrator-stealth", [66]],
        ["kage", [64, 65]],
        ["kanazuchi", [64, 65]],
        ["longinus", [65]],
        ["sloth", [66]],
      ];
      for (const [id, entryPages] of pages) {
        const entry = units().suits!.entries.find((e) => e.id === id);
        expect(entry?.pages, id).toEqual(entryPages);
        expect(rulesetOf(EDITION).parts?.get(`suit:${id}`), id).toEqual({ level: "standard", book: BOOK, page: entryPages[0] });
      }
      // The battle armor tables are the book's p. 61 and the last suit's entry is on p. 66.
      expect([units().suits!.tablesPage, units().suits!.lastPage]).toEqual([61, 66]);
    }],

    ["names the Raiden and the Gray Death Legion's standard suit as the standard suit's examples (p. 63)", () => {
      const standard = units().suits!.entries.find((e) => e.id === "standard-is");
      expect(standard?.notes.map((note) => [note.text, note.page])).toEqual([
        ["One anti-'Mech weapon a trooper and no heavy SRM launcher. The Draconis Combine's Raiden and the Gray Death Legion's standard-issue power armor are named as examples.", 63],
      ]);
    }],

    ["records the Infiltrator as the book prints it, with no four-shot limit", () => {
      // The 1998 entry gives the suit 2 MP, stealth at +3 and +6, and no limit on its grenade launcher; the note about a four-shot limit is the Revised
      // book's Rules Changes (p. 161), which the 1998 book does not have, so the entry carries it neither as a note nor as a page.
      const infiltrator = units().suits!.entries.find((e) => e.id === "infiltrator-stealth");
      expect(infiltrator?.pages).toEqual([66]);
      expect(infiltrator?.notes.some((note) => note.text.includes("four shots"))).toBe(false);
      expect(infiltrator?.notes.every((note) => note.page === 66)).toBe(true);
    }],

    ["reads the anti-'Mech rules from pp. 67-68", () => {
      // The leg and swarm tables on p. 67, the Swarm Hit Location Table on p. 68, all rows 2 to 12 as the book prints them.
      expect(units().antiMech.pages).toEqual([67, 68]);
      expect(units().antiMech.swarmHits).toHaveLength(11);
      expect([units().antiMech.swarmHits[0], units().antiMech.swarmHits[10]]).toEqual(["HD", "HD"]);
    }],
  ])("the eleven suits the 1998 book prints (pp. 62-66): %s", (_name, run) => run());
});

describe("infantry and battle armor as a unit of the edition", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["checks the book's own entries clean", () => {
      expect(checkInfantry(platoon("foot-rifle"), catalog).filter((f) => f.level === "error")).toEqual([]);
      expect(checkBa(suitOf("elemental", "small-laser"), catalog).filter((f) => f.level === "error")).toEqual([]);
      expect(suitEntryOf(suitOf("elemental", "small-laser"))?.suit.id).toBe("elemental");
    }],

    ["calls their Battle Value BV1 and offers the edition as a copy target", () => {
      expect(bvLabel(EDITION, "infantry")).toBe("BV1");
      expect(bvLabel(EDITION, "battlearmor")).toBe("BV1");
      expect(copyTargets(MR, "battlearmor").map((e) => e.id)).toContain(EDITION);
      expect(copyTargets(EDITION, "battlearmor").map((e) => e.id)).toContain(MR);
      expect(copyTargets(MR, "infantry").map((e) => e.id)).toContain(EDITION);
    }],

    ["cites the 1998 page of the Battle Value scaling rule for a Clan platoon, not the Revised book's p. 156", () => {
      const entry = units().platoons.entries.find((e) => e.id === "foot-rifle");
      if (entry === undefined) throw new Error("the 1998 book lists no foot rifle platoon");
      const clan = newListedInfantry(EDITION, entry, "clan", false);
      const bv = listedInfantryBv1(clan, units());
      // The 1998 book prints the infantry Battle Value system on pp. 139-145, the scaling rule on p. 143 (its page map); Revised's p. 156 is not its page.
      expect(bv.notes[0]).toContain("(our reading of p. 143");
      expect(bv.notes[0]).not.toContain("156");
      // The screens read the same page for the troopers' scaling hint.
      expect(listedPages(rulesetOf(EDITION))?.bvScale).toBe(143);
    }],

    ["declares no entry that repeats the Revised book's", () => {
      // An overlay holds only what the 1998 book puts elsewhere (the Achileus's, Kanazuchi's and Infiltrator's pages, the standard suit's note).
      const overlays = DIFF.unitOverlays ?? {};
      expect(Object.keys(overlays).sort()).toEqual(["achileus", "infiltrator-stealth", "jump-flamer", "jump-laser", "jump-machine-gun", "jump-rifle", "jump-srm", "kanazuchi", "standard-is"]);
      // (The five jump rows word their movement as the FASA errata do, p. 59; the rest are the suits' pages and notes.)
      for (const [id, patch] of Object.entries(overlays)) {
        const base = [...MASTER_RULES_REVISED_UNITS.suits!.entries, ...MASTER_RULES_REVISED_UNITS.platoons.entries].find((e) => e.id === id) as Record<string, unknown> | undefined;
        const derived = [...units().suits!.entries, ...units().platoons.entries].find((e) => e.id === id) as Record<string, unknown> | undefined;
        expect(Object.keys(patch).length, id).toBeGreaterThan(0);
        for (const key of Object.keys(patch)) expect(derived?.[key], `${id}.${key}`).not.toEqual(base?.[key]);
      }
    }],
  ])("infantry and battle armor as a unit of the edition: %s", (_name, run) => run());
});
