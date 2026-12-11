// Battle Value 1 of infantry at Level Three under Master Rules, Revised (Maximum Tech, Revised, FanPro 35013, printed pp. 92-93, read against the page images; plan 9, task 12): the engineers and LRM platoons of the two
// tables of p. 93, the +1 and +14 of the special equipment, field guns at the weapon's figure, and the squad's share. Each figure carries its arithmetic. The price of each is task 9's.
import { beforeAll, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_UNITS as U } from "../data/master-rules-units";
import { newListedBattleArmor, newListedInfantry, listedInfantryBv1, listedSuitBv1 } from "./listed-units";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import type { BaRecord } from "./battlearmor/record";
import { infantryBv } from "./infantry/platoon";
import type { InfantryRecord } from "./infantry/platoon";

const MR = "master-rules-revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const entry = (id: string) => [...U.platoons.entries, ...U.levelThree!.platoons].find((e) => e.id === id)!;
const platoon = (id: string, patch: Partial<InfantryRecord> = {}, listed: Partial<NonNullable<InfantryRecord["listed"]>> = {}): InfantryRecord => ({
  ...newListedInfantry(MR, entry(id), "inner-sphere", false),
  rulesLevel: "experimental",
  ...patch,
  listed: { entry: id, ...listed },
});
const bv = (record: InfantryRecord) => listedInfantryBv1(record, U);

describe("the platoon types of Level Three (p. 93)", () => {
  it("are the LRM Infantry Battle Values Table's: foot 56, motorized 75, jump 87 (and 2 more checks, each labelled in the body)", () => {
    // are the LRM Infantry Battle Values Table's: foot 56, motorized 75, jump 87
    expect(["foot-lrm", "motorized-lrm", "jump-lrm"].map((id) => bv(platoon(id)).bv)).toEqual([56, 75, 87]);
    // print no anti-'Mech figure for an LRM platoon, so none is shown and the page says so
    {
      const found = bv(platoon("foot-lrm", { antiMech: true }));
      expect(found.bv).toBeUndefined();
      expect(found.unvalued).toMatch(/anti-'Mech/);
    }
    // are the engineers' 42, or 63 when trained against 'Mechs (the Level 3 Infantry Battle Values Table)
    expect([bv(platoon("motorized-engineers")).bv, bv(platoon("motorized-engineers", { antiMech: true })).bv]).toEqual([42, 63]);
  });
});

describe("special equipment adds to the platoon's figure before the skill multiplier (p. 93)", () => {
  it("adds 1 for camo suits, ECM suits, paratroops, submersible units and TAG, and 1 for each Narc launcher (and 4 more checks, each labelled in the body)", () => {
    // adds 1 for camo suits, ECM suits, paratroops, submersible units and TAG, and 1 for each Narc launcher
    {
      // A foot rifle platoon is 23.
      const foot = (options: string[], narc?: number) => bv(platoon("foot-rifle", {}, { options, ...(narc === undefined ? {} : { narc }) })).bv;
      expect([foot(["camo"]), foot(["ecm"]), foot(["paratroops"]), foot(["submersible"]), foot(["camo", "ecm", "paratroops", "submersible"])]).toEqual([24, 24, 24, 24, 27]);
      expect([foot(["narc"], 1), foot(["narc"], 3)]).toEqual([24, 26]);
      // A foot laser platoon is 37 and TAG makes 38.
      expect(bv(platoon("foot-laser", {}, { options: ["tag"] })).bv).toBe(38);
    }
    // adds 14 for heavy armor, and the anti-'Mech column adds the same 1 for what it has an entry for
    expect(bv(platoon("foot-rifle", {}, { options: ["heavy-armor"] })).bv).toBe(37);
    // A foot rifle platoon trained against 'Mechs is 32; ECM suits make 33.
    expect(bv(platoon("foot-rifle", { antiMech: true }, { options: ["ecm"] })).bv).toBe(33);
    // adds the BV of each field gun's weapon and not its ammunition: two AC/5 at 70 each
    // A motorized rifle platoon is 28; 28 + 2 x 70 = 168.
    expect(bv(platoon("motorized-rifle", { fieldGun: { weapon: "ac-5-is", count: 2 } }, { options: ["field-gun"] })).bv).toBe(168);
    // is read at the Gunnery: (23 + 1) x 1.2 at Gunnery 3 is 28.8, 29
    expect(bv(platoon("foot-rifle", { skills: { gunnery: 3, antiMech: 5 } }, { options: ["ecm"] })).bv).toBe(29);
    // leaves a platoon with none of it as it was
    expect(bv(platoon("foot-rifle", { rulesLevel: "standard" })).bv).toBe(23);
  });
});

describe("a squad's share (p. 93)", () => {
  it("is the platoon's figure over its squads, rounded up: 23 over 4 squads is 6, a jump platoon's 29 over 3 is 10 (and 2 more checks, each labelled in the body)", () => {
    // is the platoon's figure over its squads, rounded up: 23 over 4 squads is 6, a jump platoon's 29 over 3 is 10
    expect(bv(platoon("foot-rifle")).perSquad).toEqual({ squads: 4, bv: 6 });
    expect(bv(platoon("jump-rifle")).perSquad).toEqual({ squads: 3, bv: 10 });
    // is shown only at Level Three, where the page prints it
    expect(bv(platoon("foot-rifle", { rulesLevel: "standard" })).perSquad).toBeUndefined();
    // is read through the record's own reader too
    expect(infantryBv(platoon("foot-lrm"), catalog).bv).toBe(56);
  });
});

describe("a submersible suit (p. 93)", () => {
  const suit = U.suits!.entries.find((s) => s.id === "standard-is")!;
  const unit = (troopers: number, options: string[] = []): BaRecord => ({ ...newListedBattleArmor(MR, suit, suit.options[0]), rulesLevel: "experimental", troopers, listed: { entry: suit.id, option: suit.options[0]!.id, ...(options.length > 0 ? { options } : {}) } });
  it("adds 1 to the suit's figure, after it is scaled to the troopers present (our reading of p. 93, which prints it with the infantry rows)", () => {
    // The standard suit with a small laser is 177 for 4 troopers: 177 + 1 = 178; for 3 troopers 177 x 3 / 4 = 132.75, + 1 = 133.75, 134.
    expect([listedSuitBv1(unit(4), U).bv, listedSuitBv1(unit(4, ["submersible"]), U).bv, listedSuitBv1(unit(3, ["submersible"]), U).bv]).toEqual([177, 178, 134]);
  });
});
