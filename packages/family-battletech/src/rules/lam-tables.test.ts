// The Land-Air 'Mech's printed tables, per edition: the Manual (pp. 74-75), the Compendium (pp. 104-105) and Interstellar Operations: Alternate Eras (pp. 100-106),
// the bomb bay ordnance and its explosions (p. 105), and the second set of pilot skills (p. 100). A book that prints no such table says "not printed".
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { eachRow } from "./each-row";
import { bipedRecord, mount } from "./fixtures";
import { lamModes } from "./lam-modes";
import type { MechRecord } from "./mech";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const lam = (editionId: string | undefined, extra: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ ...(editionId === undefined ? {} : { editionId }), techBase: "inner-sphere", tons: 50, configuration: "lam" }),
  chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: 250 } },
  mounts: Array.from({ length: 5 }, (_, i) => mount(`jj${String(i)}`, "jump-jet-is", "LL", i + 1)),
  ...extra,
});
const table = (record: MechRecord, title: string) => lamModes(record, catalog)?.tables.find((t) => t.title === title);
const cell = (record: MechRecord, title: string, row: string, column: string): string | undefined => {
  const t = table(record, title);
  const at = t?.head.indexOf(column) ?? -1;
  return t?.rows.find((r) => r[0] === row)?.[at];
};

describe("Interstellar Operations: Alternate Eras", () => {
  const record = lam(undefined);
  eachRow<[string, () => void | Promise<void>]>([
    ["prints the LAM Critical Hit Table by mode (p. 104)", () => {
      const t = "LAM Critical Hit Table";
      expect(table(record, t)?.page).toBe(104);
      expect(cell(record, t, "Avionics, third hit", "AirMech Mode")).toBe("+5 Piloting Modifier");
      expect(cell(record, t, "Avionics, third hit", "BattleMech Mode")).toBe("No Effect");
      expect(cell(record, t, "Engine, first hit", "Fighter Mode")).toBe("+2 Heat per turn");
      expect(cell(record, t, "Gyro, second hit", "Fighter Mode")).toBe("+6 Piloting Modifier");
      expect(cell(record, t, "Landing Gear, second hit", "Fighter Mode")).toBe("+2 Piloting to Land");
      expect(cell(record, t, "Jump Jets", "AirMech Mode")).toBe("-1 AirMech Cruise MP* (each hit)");
      expect(cell(record, t, "Cockpit", "BattleMech Mode")).toBe("Pilot Killed");
    }],
    ["prints the bomb bay ordnance and its critical hit effects (p. 105)", () => {
      expect(table(record, "LAM Bomb Bay Ordnance Table")?.rows).toHaveLength(16);
      expect(cell(record, "LAM Bomb Bay Critical Hit Table", "Anti-Ship Missile", "Critical hit effect")).toBe("Explodes for 30 points of damage");
      expect(cell(record, "LAM Bomb Bay Critical Hit Table", "Inferno", "Critical hit effect")).toBe("LAM adds 10 heat points in the current turn");
    }],
    ["prints the fighter hit location and firing arc tables and the AirMech attacker modifiers (p. 106)", () => {
      expect(cell(record, "LAM Fighter Hit Location Table", "7", "Nose")).toBe("Center Torso *");
      expect(cell(record, "LAM Fighter Hit Location Table", "2", "Side")).toBe("Head");
      expect(cell(record, "LAM Fighter Hit Location Table", "12", "Above/Below")).toBe("Left Torso");
      expect(cell(record, "LAM Fighter Firing Arcs Table", "Left Torso (Rear)", "Fighter firing arc")).toBe("Left Wing (Aft)");
      expect(cell(record, "AirMech Attacker Modifiers Table", "AirMech Flank", "Modifier")).toBe("+4");
    }],
    ["prints the LAM Skill Table (p. 100) and has two skill sets", () => {
      expect(cell(record, "LAM Skill Table", "AirMech Expending AirMech MP", "Piloting")).toBe("Aerospace");
      expect(cell(record, "LAM Skill Table", "AirMech Expending AirMech MP", "Gunnery")).toBe("BattleMech");
      expect(lamModes(record, catalog)?.twoSkills).toBe(true);
    }],
  ])("Interstellar Operations: Alternate Eras: %s", (_name, run) => run());
});

describe("a bomb bay's ordnance (p. 105)", () => {
  const bays = (ordnance: (string | undefined)[]) =>
    lam(undefined, {
      mounts: [
        ...Array.from({ length: 5 }, (_, i) => mount(`jj${String(i)}`, "jump-jet-is", "LL", i + 1)),
        ...ordnance.map((o, i) => ({ ...mount(`b${String(i)}`, "lam-bomb-bay-is", "LT", i + 1), ...(o === undefined ? {} : { ordnance: o }) })),
      ],
    });
  eachRow<[string, () => void | Promise<void>]>([
    ["lists each bay with what a critical hit does to it", () => {
      const modes = lamModes(bays(["high-explosive", "inferno", "tag", "fuel", undefined]), catalog);
      expect(modes?.bays.map((b) => [b.ordnance, b.effect])).toEqual([
        ["High Explosive", "Explodes for 10 points of damage, as an internal ammunition explosion (2 points to the pilot as well)"],
        ["Inferno", "The LAM adds 10 heat points in the current turn"],
        ["TAG", "Destroys the TAG"],
        ["Fuel", "Explodes on a 2D6 roll of 10 or more, for 1 point of damage per point of fuel remaining"],
        ["Empty", "A critical hit destroys the bay and does nothing more"],
      ]);
    }],
    ["a bay of Fuel adds 40 fuel points to the fighter's allotment", () => {
      expect(lamModes(bays(["fuel", "fuel", "cluster"]), catalog)?.fighter.fuel).toBe(80 + 80);
    }],
    ["a bomb that is not listed is taken to explode for 10 points", () => {
      expect(lamModes(bays(["made-up-bomb"]), catalog)?.bays[0]).toMatchObject({ ordnance: "made-up-bomb", effect: expect.stringContaining("10 points") });
    }],
  ])("a bomb bay's ordnance (p. 105): %s", (_name, run) => run());
});

describe("The BattleTech Compendium (pp. 104-105)", () => {
  const record = lam("compendium-1990");
  eachRow<[string, () => void | Promise<void>]>([
    ["prints the restrictions while converting and the critical hit conversion restrictions (p. 104)", () => {
      expect(table(record, "Restrictions While Converting")?.page).toBe(104);
      expect(cell(record, "Restrictions While Converting", "AirMech to Fighter", "Combat restriction")).toBe("Not allowed");
      expect(cell(record, "Critical Hit Conversion Restrictions", "Gyro or Hip", "Conversion disallowed")).toBe("BattleMech to AirMech; AirMech to BattleMech");
    }],
    ["prints the damage locations (p. 105) and says what it does not print", () => {
      expect(cell(record, "Damage Locations (fighter mode)", "Wings", "BattleMech location")).toBe("Side Torsos");
      const modes = lamModes(record, catalog);
      expect(modes?.notPrinted.join("|")).toContain("bomb");
      expect(modes?.twoSkills).toBe(false);
      expect(modes?.bays).toEqual([]);
      expect(modes?.tables.map((t) => t.title)).not.toContain("LAM Critical Hit Table");
    }],
  ])("The BattleTech Compendium (pp. 104-105): %s", (_name, run) => run());
});

describe("The BattleTech Manual (pp. 74-75)", () => {
  const record = lam("manual-1987");
  eachRow<[string, () => void | Promise<void>]>([
    ["prints the conversion restriction table and the critical hit conversion limits (p. 74)", () => {
      expect(cell(record, "Conversion Restriction Table", "BattleMech to AirMech, and AirMech to BattleMech", "Combat while converting")).toBe("+3 To-Hit modifier");
      expect(cell(record, "Critical Hit Conversion Limitation Table", "Upper Leg Actuator", "Conversion disallowed")).toBe("No conversions allowed");
      expect(cell(record, "Damage Locations (fighter mode)", "Engine", "LAM BattleMech location")).toBe("Legs");
    }],
    ["has one skill set and no bay ordnance", () => {
      const modes = lamModes(record, catalog);
      expect(modes?.twoSkills).toBe(false);
      expect(modes?.notPrinted).toContain("Bomb bays and bomb ordnance: a LAM may not carry bombs");
    }],
  ])("The BattleTech Manual (pp. 74-75): %s", (_name, run) => run());
});

describe("an edition after the Compendium that prints none (apocryphal, borrowed)", () => {
  it("shows the Compendium's tables and no second skill set", () => {
    const modes = lamModes(lam("fourth-edition"), catalog);
    expect(modes).toMatchObject({ borrowed: true, apocryphal: true, twoSkills: false });
    expect(modes?.tables.map((t) => t.title)).toEqual(["Restrictions While Converting", "Critical Hit Conversion Restrictions", "Damage Locations (fighter mode)"]);
  });
});

describe("the Alpha Strike and BattleForce LAM rules", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["under the current rules lists the printed rules with their pages and the printed conversion of the LAM and BIM numbers", () => {
      const modes = lamModes(lam(undefined), catalog);
      expect(modes?.alpha.map((r) => r.title)).toEqual(["The special", "Converting the numbers", "Mode switches and movement", "Attacks in AirMech mode", "Target movement modifiers", "Arcs, control rolls, damage", "Bimodal LAMs", "Unit transport"]);
      expect(modes?.alpha.find((r) => r.title === "Attacks in AirMech mode")).toMatchObject({ cite: "ASCE p. 177", game: "Alpha Strike", text: expect.stringContaining("+2") });
      expect(modes?.alpha.find((r) => r.title === "The special")?.cite).toContain("IO:BF p. 144");
      expect(modes?.alpha.find((r) => r.title === "Converting the numbers")).toMatchObject({ cite: "ASC pp. 120, 125", text: expect.stringContaining("LAM(30") });
    }],
    ["older books carry none", () => {
      expect(lamModes(lam("manual-1987"), catalog)?.alpha).toEqual([]);
      expect(lamModes(lam("fourth-edition"), catalog)?.alpha).toEqual([]);
    }],
  ])("the Alpha Strike and BattleForce LAM rules: %s", (_name, run) => run());
});
