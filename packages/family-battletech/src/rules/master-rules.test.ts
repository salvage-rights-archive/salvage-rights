// What the Master Rules, Revised edition lists: its equipment (data/equipment/master-rules.ts) against the one catalog.
import { beforeAll, describe, expect, it } from "vitest";
import { ARMOR, COCKPITS, ENGINE_TYPES, GYROS, HEAT_SINKS, MYOMER, PARTS_IN_EDITION, SHEET, STRUCTURE_TYPES } from "../data/chassis";
import { PROTO_COCKPITS, PROTO_CONFIGS } from "../data/protomech";
import { MASTER_RULES_REVISED_LIST } from "../data/equipment/master-rules";
import { CLASSIC, MASTER_RULES_REVISED, partListed, rowListed } from "../data/rulesets";
import { configurationChoices, partChoices } from "./availability";
import type { PartKind } from "./availability";
import { bipedRecord } from "./fixtures";
import { patchworkOffered } from "./levels";
import { armorChoices, cockpitChoices, configChoices, jumpChoices, tonnageChoices, wingOffered } from "./protomech/options";
import { offeredEquipment } from "./protomech/offered";
import { newProtoRecord } from "./protomech/record";
import type { ProtoRecord } from "./protomech/record";
import { createCatalog, loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";

const EDITION = "master-rules-revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("the Master Rules, Revised equipment list", () => {
  it("names only catalog rows, each once, each with the printed page it is listed on (and 3 more checks, each labelled in the body)", () => {
    // names only catalog rows, each once, each with the printed page it is listed on
    {
      const ids = MASTER_RULES_REVISED_LIST.map(([id]) => id);
      expect(ids.filter((id) => !catalog.byId(id))).toEqual([]);
      expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
      // Printed pages: the Special Case Rules' Arrow IV rounds (76, 77), the construction text and equipment chapters (115 to 148).
      expect(MASTER_RULES_REVISED_LIST.filter(([, page]) => page !== 76 && page !== 77 && (page < 115 || page > 148))).toEqual([]);
    }
    // lists what the book prints and nothing later, and a current edition lists everything
    expect(rowListed("medium-laser-is", MASTER_RULES_REVISED)).toBe(true);
    expect(rowListed("ammo-ac-10-is", MASTER_RULES_REVISED)).toBe(true);
    expect(rowListed("jump-jet-clan", MASTER_RULES_REVISED)).toBe(true);
    expect(rowListed("light-ppc-is", MASTER_RULES_REVISED)).toBe(false);
    // The book's Arrow IV fires its standard round (and a homing one); the cluster round is a later book's.
    expect(rowListed("ammo-arrow-iv-is", MASTER_RULES_REVISED)).toBe(true);
    expect(MASTER_RULES_REVISED_LIST.map(([id]) => id).filter((id) => id.includes("cluster") && !id.startsWith("ammo-lb-"))).toEqual([]);
    expect(rowListed("medium-laser-is", CLASSIC)).toBe(true);
    expect(rowListed("light-ppc-is", CLASSIC)).toBe(true);
    // offers only listed rows under the edition, whatever the level
    {
      const offered = catalog.offered(EDITION, { techBase: "inner-sphere", year: null, level: "experimental" }).map((r) => r.id);
      expect(offered).toContain("medium-laser-is");
      expect(offered.filter((id) => !rowListed(id, MASTER_RULES_REVISED))).toEqual([]);
      expect(catalog.offered("total-warfare", { techBase: "inner-sphere", year: null, level: "experimental" }).map((r) => r.id)).toContain("light-ppc-is");
    }
    // reads the artillery damage the book prints, and the current editions keep theirs
    expect(["thumper-artillery-is", "sniper-artillery-is", "thumper-artillery-clan", "sniper-artillery-clan"].map((id) => catalog.rowFor(id, EDITION)?.damage)).toEqual(["5/2", "10/5", "5/2", "10/5"]);
    expect(catalog.rowFor("thumper-artillery-is", "total-warfare")?.damage).toBe("15A");
  });
});

describe("the Master Rules, Revised chassis parts", () => {
  // Level Two is the Master Rules book (Maximum Tech's parts are Level Three, tested with its list in data/equipment/maximum-tech.test.ts).
  const record = (techBase: "inner-sphere" | "clan") => bipedRecord({ editionId: EDITION, techBase, year: null, rulesLevel: "standard" });
  const keys = (kind: PartKind, techBase: "inner-sphere" | "clan") => partChoices(kind, record(techBase), "").map(([key]) => key).sort();
  it("lists the parts the book has and not the later ones, and a current edition lists every part (and 3 more checks, each labelled in the body)", () => {
    // lists the parts the book has and not the later ones, and a current edition lists every part
    expect(partListed("engine", "xl", MASTER_RULES_REVISED)).toBe(true);
    expect(partListed("gyro", "superheavy", MASTER_RULES_REVISED)).toBe(false);
    expect(partListed("gyro", "xl", MASTER_RULES_REVISED)).toBe(true); // Maximum Tech's list (p. 62), Level Three
    expect(partListed("engine", "prototype-xl", MASTER_RULES_REVISED)).toBe(false);
    expect(partListed("engine", "compact", MASTER_RULES_REVISED)).toBe(true); // Maximum Tech's list (p. 58), Level Three
    expect(partListed("configuration", "quad", MASTER_RULES_REVISED)).toBe(true);
    expect(partListed("configuration", "tripod", MASTER_RULES_REVISED)).toBe(false);
    expect(partListed("gyro", "xl", CLASSIC)).toBe(true);
    // names only parts, body types and options the tables have, so a renamed key fails here
    {
      const tables: Record<string, object> = { engine: ENGINE_TYPES.types, gyro: GYROS.types, cockpit: COCKPITS.types, structure: STRUCTURE_TYPES.types, armor: ARMOR.types, heatSink: HEAT_SINKS.types, myomer: MYOMER.types, configuration: SHEET.configurations, protomech: { ...PROTO_COCKPITS, ...PROTO_CONFIGS } };
      const unknown = Object.values(PARTS_IN_EDITION).flatMap((list) => list.map(([part]) => part)).filter((part) => {
        const [kind = "", key = ""] = part.split(":");
        return !(kind in tables) || !Object.hasOwn(tables[kind] ?? {}, key);
      });
      expect(unknown).toEqual([]);
    }
    // offers an Inner Sphere 'Mech only the book's parts at Level Two
    expect(keys("engine", "inner-sphere")).toEqual(["light", "standard", "xl"]);
    expect(keys("gyro", "inner-sphere")).toEqual(["standard"]);
    expect(keys("cockpit", "inner-sphere")).toEqual(["standard"]);
    expect(keys("structure", "inner-sphere")).toEqual(["endo-steel", "standard"]);
    expect(keys("armor", "inner-sphere")).toEqual(["ferro-fibrous", "standard", "stealth"]);
    expect(keys("heatSink", "inner-sphere")).toEqual(["double", "single"]);
    expect(configurationChoices(record("inner-sphere"), "").map(([key]) => key).sort()).toEqual(["biped", "quad"]);
    // offers a Clan 'Mech the Clan makes of them
    expect(keys("engine", "clan")).toEqual(["standard", "xl-clan"]);
    expect(keys("gyro", "clan")).toEqual(["standard"]);
    expect(keys("cockpit", "clan")).toEqual(["standard"]);
    expect(keys("structure", "clan")).toEqual(["endo-steel-clan", "standard"]);
    expect(keys("armor", "clan")).toEqual(["ferro-fibrous-clan", "standard"]);
    expect(keys("heatSink", "clan")).toEqual(["double-clan", "single"]);
  });
});

describe("options the Master Rules, Revised book does not have", () => {
  it("offers patchwork armor from Level Three (Maximum Tech p. 75) and not at Level Two, where the current editions offer it at Advanced from 3075 (and 1 more checks, each labelled in the body)", () => {
    // offers patchwork armor from Level Three (Maximum Tech p. 75) and not at Level Two, where the current editions offer it at Advanced from 3075
    {
      const at = (editionId: string, rulesLevel: "standard" | "experimental" = "experimental") => patchworkOffered(bipedRecord({ editionId, year: 3080, rulesLevel }));
      expect(at("total-warfare")).toBe(true);
      expect([at(EDITION), at(EDITION, "standard")]).toEqual([true, false]);
    }
    // offers a ProtoMech only the standard cockpit, armor, jump jets and biped body, no wing, and no more than 9 tons
    {
      const proto = (editionId: string) => ({ ...newProtoRecord({ editionId }), tons: 9, year: 3140, rulesLevel: "experimental" as const });
      const ids = (choices: { id: string }[]) => choices.map((c) => c.id);
      const old = proto(EDITION);
      expect([ids(cockpitChoices(old)), ids(armorChoices(old)), ids(jumpChoices(old)), ids(configChoices(old))]).toEqual([["standard"], ["standard"], ["standard"], ["biped"]]);
      // Equipment goes by the book's list alone: no rules level hides what it lists, and the Clan unit is not lent Star League Inner Sphere items.
      const offered = (record: ProtoRecord, cat: Catalog) => offeredEquipment(record, cat).map((r) => r.id);
      expect(offered({ ...old, rulesLevel: "introductory" }, catalog)).toContain("gauss-rifle-clan");
      expect(offered({ ...proto("total-warfare"), rulesLevel: "introductory" }, catalog)).not.toContain("gauss-rifle-clan");
      const lent = createCatalog(catalog.all().map((r) => (r.id === "medium-laser-is" ? { ...r, units: [...(r.units ?? ["mech", "industrialmech"]), "protomech" as const] } : r)));
      expect([offered(old, lent), offered(proto("total-warfare"), lent)].map((ids) => ids.includes("medium-laser-is"))).toEqual([false, true]);
      expect(wingOffered(old)).toBe(false);
      expect(Math.max(...tonnageChoices(old))).toBe(9);
      const now = proto("total-warfare");
      expect(ids(configChoices(now)).length).toBeGreaterThan(1);
      expect(Math.max(...tonnageChoices(now))).toBeGreaterThan(9);
    }
  });
});
