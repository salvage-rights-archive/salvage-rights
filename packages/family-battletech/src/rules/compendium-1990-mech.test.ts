// The BattleTech Compendium (FASA 1640, Corrected Second Printing 1990): the 'Mechs its construction chapter builds, 10 to 100 tons (p. 111),
// the advanced parts of pp. 111-123 and the checks its book keeps. Figures from `edition-compendium-1990-audit.md` sections 3, 5 and 9 and
// design sections 2.2-2.4. Plan `compendium-1990-plan.md`, task 2.
import { beforeAll, describe, expect, it } from "vitest";
import { ENGINE_TYPES, ENGINE_WEIGHTS, INTERNAL_STRUCTURE, STRUCTURE_TYPES } from "../data/chassis";
import { listedLevel, rowOffered, rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord, mount } from "./fixtures";
import { armorPointsForTons, engineTons, maxArmor, mountCanFireRear, structureTons, totalHeatSinks } from "./mech";
import type { MechRecord, Mount } from "./mech";
import { mechOmni } from "./omni";

const EDITION = "compendium-1990";
const BOOK = "The BattleTech Compendium";
const THIRD = "third-edition";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const shell = (tons: number, patch: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard", tons }),
  armor: {
    HD: { front: 3 },
    CT: { front: 4, rear: 2 },
    LT: { front: 3, rear: 2 },
    RT: { front: 3, rear: 2 },
    LA: { front: 2 },
    RA: { front: 2 },
    LL: { front: 2 },
    RL: { front: 2 },
  },
  ...patch,
  chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: tons * 4 }, ...patch.chassis },
  mounts: patch.mounts ?? [],
});
const clan = (tons: number, patch: Partial<MechRecord> = {}) => shell(tons, { techBase: "clan", ...patch });
const findings = (record: MechRecord) => runChecks(record, catalog);
const errors = (record: MechRecord) => findings(record).filter((finding) => finding.level === "error");
const facts = (record: MechRecord, equipmentId: string, location: Mount["location"] = "LT", extra: Partial<Mount> = {}) =>
  catalog.factsOf({ ...mount(equipmentId, equipmentId, location, 0), ...extra }, record);
const listed = (key: string) => listedLevel("equipment", key, rulesetOf(EDITION));
const part = (key: string) => listedLevel("part", key, rulesetOf(EDITION));
const pages = () => rulesetOf(EDITION).rules?.checkPages ?? {};

describe("a 'Mech under The BattleTech Compendium", () => {
  it("weighs 10 to 100 tons in fives, so 10 and 15 are legal and 5 is not (p. 111)", () => {
    expect(rulesetOf(EDITION).rules?.tonnage).toEqual({ min: 10, max: 100, step: 5, page: 111 });
    for (const tons of [10, 15, 30, 100]) expect(errors(shell(tons)).filter((f) => f.check === "weight"), String(tons)).toEqual([]);
    const refused = errors(shell(5)).filter((f) => f.check === "weight");
    expect(refused.map((f) => f.cite)).toEqual([{ book: BOOK, page: 111 }]);
    expect(findings(shell(30)).filter((f) => f.check === "weight").map((f) => f.level)).toEqual(["note"]);
  });

  it("prints the Internal Structure Table's nineteen rows and keeps armor to twice the boxes (pp. 112-113)", () => {
    expect(Object.keys(INTERNAL_STRUCTURE.rows).map(Number).sort((a, b) => a - b)).toEqual(Array.from({ length: 19 }, (_, i) => (i + 2) * 5));
    const total = (tons: number) => Object.values(maxArmor(shell(tons))).reduce<number>((sum, n) => sum + (n ?? 0), 0);
    expect([total(10), total(15)]).toEqual([41, 55]);
    expect(maxArmor(shell(10)).HD).toBe(9);
    // Sixteen points a ton, in half-ton lots (p. 112).
    expect([armorPointsForTons(shell(30), 1), armorPointsForTons(shell(30), 0.5)]).toEqual([16, 8]);
  });

  it("weighs a jump jet half a ton from 10 to 55 tons and limits the jump to the walking speed (pp. 112-113)", () => {
    const jet = (tons: number) => facts(shell(tons), "jump-jet-is", "LL")?.tons;
    expect([10, 55, 60, 85, 90, 100].map(jet)).toEqual([0.5, 0.5, 1, 1, 2, 2]);
    const jumps = Array.from({ length: 7 }, (_, i) => mount(`jj-${String(i)}`, "jump-jet-is", "LL", i));
    const found = findings(shell(30, { mounts: jumps })).filter((finding) => finding.check === "jump");
    expect(found.map((finding) => [finding.level, finding.cite])).toEqual([["error", { book: BOOK, page: 112 }]]);
  });

  it("weighs an XL engine at half the standard weight, rounded up to the half ton (p. 122)", () => {
    expect([200, 300].map((rating) => engineTons("xl", rating))).toEqual([4.5, 9.5]);
    expect(ENGINE_WEIGHTS.rows[300]).toBe(19);
    // The Clan XL takes two slots in each side torso and the Inner Sphere one three; both have six in the center torso.
    expect([ENGINE_TYPES.types.xl?.side, ENGINE_TYPES.types["xl-clan"]?.side]).toEqual([3, 2]);
    expect([ENGINE_TYPES.types.xl?.ct, ENGINE_TYPES.types["xl-clan"]?.ct]).toEqual([6, 6]);
  });

  it("makes endo steel half the structure, rounded up, with 14 slots Inner Sphere and 7 Clan (pp. 112, 119)", () => {
    expect([structureTons("endo-steel", 25), structureTons("endo-steel", 30), structureTons("endo-steel-clan", 30)]).toEqual([1.5, 1.5, 1.5]);
    expect([STRUCTURE_TYPES.types["endo-steel"]?.slots, STRUCTURE_TYPES.types["endo-steel-clan"]?.slots]).toEqual([14, 7]);
    expect(part("structure:endo-steel")).toMatchObject({ level: "standard", page: 112 });
  });

  it("reads ferro-fibrous at x1.12 and x1.2 rounded to the nearest point, .5 down (p. 119)", () => {
    const armored = (type: string, base: MechRecord) => ({ ...base, chassis: { ...base.chassis, armorType: type } });
    expect([armorPointsForTons(armored("ferro-fibrous", shell(30)), 0.5), armorPointsForTons(armored("ferro-fibrous-clan", clan(30)), 0.5)]).toEqual([9, 10]);
    // The book rounds to the nearest point, .5 down; no half-ton lot of standard, ferro-fibrous or Clan ferro-fibrous armor lands on .5, so the
    // three readings (nearest, .5 down, the app's floor) meet on every figure the rules allow.
    const lots = Array.from({ length: 40 }, (_, i) => (i + 1) / 2);
    for (const [type, multiplier] of [["standard", 1], ["ferro-fibrous", 1.12], ["ferro-fibrous-clan", 1.2]] as const) {
      const exact = lots.map((tons) => tons * 16 * multiplier);
      expect(exact.filter((points) => Math.abs(points % 1 - 0.5) < 1e-9), type).toEqual([]);
    }
  });

  it("gives double heat sinks 3 slots Inner Sphere and 2 Clan, with 10 free and 8 held in a 210 engine (pp. 112-113, 119)", () => {
    expect([facts(shell(30), "double-heat-sink-is")?.slots, facts(clan(30), "double-heat-sink-clan")?.slots]).toEqual([3, 2]);
    expect(totalHeatSinks(shell(30).chassis.heatSinks)).toBe(10);
    const record = shell(30, { chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: 210 }, heatSinks: { type: "double", count: 15 } } });
    const held = findings(record).find((finding) => finding.check === "heat-sinks" && finding.level === "error");
    expect(held?.message).toContain("the engine can hold 8");
  });

  it("weighs MASC at tonnage/20 Inner Sphere and /25 Clan, and TSM at six slots and no weight (pp. 120, 122)", () => {
    for (const tons of [30, 55]) expect([tons, facts(shell(tons), "masc-is")?.tons, facts(clan(tons), "masc-clan")?.tons]).toEqual([tons, Math.round(tons / 20), Math.round(tons / 25)]);
    expect(facts(shell(30), "masc-is")).toMatchObject({ tons: 2, slots: 2 });
    expect(catalog.rowFor("tsm-is", EDITION)?.perMech).toBe(6);
    expect(facts(shell(30), "tsm-is")).toMatchObject({ tons: 0, slots: 1 });
    // MASC and TSM never share a chassis (p. 122); the myomer check runs here.
    const both = shell(30, { chassis: { ...bipedRecord().chassis, myomer: "masc" }, mounts: [mount("tsm", "tsm-is", "LT", 0)] });
    expect(errors(both).filter((finding) => finding.check === "myomer").map((finding) => finding.cite)).toEqual([{ book: BOOK, page: 120 }]);
    expect(rulesetOf(EDITION).rules?.checksOff).not.toContain("myomer");
  });

  it("lists Artemis, CASE, the targeting computer, the probes, the AMS, A-pods and C3 (pp. 115-122)", () => {
    expect(rulesetOf(EDITION).rules?.artemis).toEqual({ perClass: true, headServesCenterTorso: false, page: 118 });
    expect(listed("artemis-iv-is")).toMatchObject({ page: 116 });
    expect(listed("targeting-computer-clan")).toMatchObject({ page: 115 });
    // A ton and a slot for every 5 tons (or part) of direct-fire weapons: two Clan ER large lasers, 8 tons, make 2 tons and 2 slots (p. 121).
    const armed = clan(30, { mounts: [mount("l1", "er-large-laser-clan", "LT", 0), mount("l2", "er-large-laser-clan", "RT", 0)] });
    expect(facts(armed, "targeting-computer-clan")).toMatchObject({ tons: 2, slots: 2 });
    // A targeting computer is Clan technology only (p. 121).
    expect(rowOffered({ id: "targeting-computer-is" }, EDITION)).toBe(false);
    expect(rulesetOf(EDITION).rules?.unlistedWhy?.["targeting-computer"]).toEqual({ why: "Clan technology only", page: 121 });
    // CASE is half a ton and a slot in a torso for the Inner Sphere, and free anywhere for the Clan (pp. 118-119).
    expect(facts(shell(30), "case-is")).toMatchObject({ tons: 0.5, slots: 1 });
    expect(facts(clan(30), "case-clan")).toMatchObject({ tons: 0, slots: 0 });
    expect(catalog.byId("case-is")?.locations).toEqual(["CT", "LT", "RT"]);
    // A-pods are Clan technology and go in the legs only (p. 117).
    expect(catalog.byId("a-pods-clan")?.locations).toEqual(["LL", "RL", "FLL", "FRL", "RLL", "RRL"]);
    expect(rowOffered({ id: "a-pods-is" }, EDITION)).toBe(false);
    // The probes, the AMS and the C3 network are all listed; C3 is Inner Sphere technology (p. 118).
    expect([facts(shell(30), "guardian-ecm-suite-is")?.tons, facts(shell(30), "beagle-active-probe-is")?.tons, facts(shell(30), "ams-is")?.tons]).toEqual([1.5, 1.5, 0.5]);
    expect([listed("c3-computer-master-is"), listed("c3-computer-slave-is"), listed("guardian-ecm-suite-is")].map((row) => row?.page)).toEqual([116, 116, 116]);
    expect(rowOffered({ id: "c3-computer-master-clan" }, EDITION)).toBe(false);
  });

  it("splits only an AC/20-type, the Arrow IV and the three artillery pieces (p. 113)", () => {
    expect(rulesetOf(EDITION).rules?.splitOnly).toEqual(["ac-20", "lb-20-x-ac", "ultra-ac-20", "arrow-iv", "long-tom-artillery", "sniper-artillery", "thumper-artillery"]);
    // A split names a second place and the slots that go there, always fewer than the whole item takes.
    const splitMount = (id: string) => ({ ...mount(id, id, "LT", 0), split: { location: "CT" as const, slot: 3, slots: 3 } });
    const split = (id: string) => findings(shell(90, { mounts: [splitMount(id)] })).filter((finding) => finding.check === "split");
    for (const id of ["ac-20-is", "lb-20-x-ac-clan", "ultra-ac-20-clan", "arrow-iv-is", "long-tom-artillery-is", "sniper-artillery-is", "thumper-artillery-is"]) {
      expect([id, split(id)], id).toEqual([id, []]);
    }
    for (const id of ["gauss-rifle-is", "heavy-gauss-rifle-is", "lb-10-x-ac-is", "ultra-ac-10-is", "ac-10-is"]) {
      expect([id, split(id).map((finding) => finding.level)], id).toEqual([id, ["error"]]);
    }
  });

  it("lets an arm mount fire to the rear, which the Third Edition does not (p. 23)", () => {
    const rear: Mount = { ...mount("rear", "machine-gun-is", "LA", 1), rear: true };
    expect(mountCanFireRear(rear, rulesetOf(THIRD).rules)).toBe(false);
    expect(mountCanFireRear(rear, rulesetOf(EDITION).rules)).toBe(true);
    expect(pages()["placement-rear"]).toBe(23);
    expect(findings(shell(30, { mounts: [rear] })).filter((finding) => finding.message.includes("fire to the rear"))).toEqual([]);
  });

  it("builds two technology bases and no Mixed one, and an OmniMech only for the Clan (pp. 111, 122-123)", () => {
    const mixed = errors(shell(30, { techBase: "mixed" })).find((finding) => finding.message.includes("has no rules for a mixed technology"));
    expect(mixed?.cite).toEqual({ book: BOOK, page: 111 });
    expect(mechOmni.allowed(shell(30, { unitType: "omnimech", techBase: "clan" }))).toEqual({ ok: true });
    expect(mechOmni.allowed(shell(30, { unitType: "omnimech" }))).toEqual({
      ok: false,
      why: `Only a Clan 'Mech can be built as an OmniMech in ${BOOK}`,
      cite: { book: BOOK, page: 111 },
    });
    expect(rulesetOf(EDITION).rules?.omni).toEqual({ page: 122, alternateRequired: false, techBases: ["clan"], techBasePage: 111 });
  });

  it("refuses a pod the book bars, and actuators on an arm that carries a heavy weapon (p. 123)", () => {
    const base = clan(30, {
      unitType: "omnimech",
      omni: { chassisId: "c", configurationId: "p", code: "Prime", baseHeatSinks: 10, baseMountIds: [] },
    });
    const pod = (id: string, location: Mount["location"]) => ({ ...mount(id, id, location, 0), pod: true as const });
    const barred = errors({ ...base, mounts: [pod("masc-clan", "LT")] }).filter((finding) => finding.check === "omni-pod-forbidden");
    expect(barred.map((finding) => [finding.level, finding.cite])).toEqual([["error", { book: BOOK, page: 123 }]]);
    const armed = errors({ ...base, mounts: [pod("ppc-is", "LA")] }).filter((finding) => finding.check === "omni-arm-actuators");
    expect(armed.map((finding) => [finding.level, finding.cite])).toEqual([["error", { book: BOOK, page: 123 }]]);
    // The same PPC is legal once the lower arm and hand come off.
    expect(errors({ ...base, arms: { LA: { lowerArm: false, hand: false } }, mounts: [pod("ppc-is", "LA")] }).filter((finding) => finding.check === "omni-arm-actuators")).toEqual([]);
  });

  it("switches off only the checks the book has no rules for (design 2.2)", () => {
    expect(rulesetOf(EDITION).rules?.checksOff).toEqual([
      "era", "level", "shields", "superheavy", "primitive", "quadvee", "patchwork", "frankenmech", "stealth", "aes", "umu", "clan-case", "pairing",
    ]);
    // Its Land-Air 'Mech has rules of its own (p. 105), so the check is on and reads this book's figures.
    expect(rulesetOf(EDITION).rules?.checkPages?.lam).toBe(105);
  });

  it("cites the advanced rules to this book's own pages (pp. 111-123)", () => {
    expect(pages()).toMatchObject({
      weight: 111, engine: 111, "engine-rating": 111, "heat-sinks": 112, jump: 112, armor: 113, slots: 113,
      ammunition: 112, "minimum-ammo": 112, split: 113, "placement-rear": 23,
      "tech-base": 111, myomer: 120, artemis: 118, "placement-case": 118,
      "omni-pod-forbidden": 123, "omni-arm-actuators": 123, "omni-unit-type": 111,
    });
  });
});
