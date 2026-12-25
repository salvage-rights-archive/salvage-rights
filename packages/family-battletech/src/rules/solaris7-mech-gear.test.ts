// The gear and the "as designed" rule that the Solaris7 players' 'Mechs need (data/solaris7-mech-gear.ts, docs/house-rule-solaris7-mechs.md), tried on the designs that need them.
import { beforeAll, describe, expect, it } from "vitest";
import { SOLARIS7_MECH_GEAR, SOLARIS7_MECH_GEAR_BV, SOLARIS7_MECH_RULES } from "../data/solaris7-mech-gear";
import { SOLARIS7_FIGHTERS, SOLARIS7_SUITS, SOLARIS7_VEHICLES } from "../data/solaris7-units";
import { battleValueOf } from "./battle-value";
import { convertClassicMech } from "./as-convert-all";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import type { MechRecord } from "./mech";
import { solaris7Credit, solaris7Kept } from "./solaris7-notes";
import { solaris7MechOf } from "./solaris7-units";
import { readDigest } from "./testdata/read-digest";

const MR = "master-rules-revised";
const TW = "total-warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const open = async (id: string): Promise<MechRecord> => {
  const record = await solaris7MechOf(id, catalog, readDigest);
  if (record === undefined) throw new Error(id);
  return record;
};
const errors = (record: MechRecord) => runChecks(record, catalog).filter((f) => f.level === "error").map((f) => f.message);
const kept = (record: MechRecord) => runChecks(record, catalog).filter((f) => f.level === "note" && f.message.includes("house rule")).map((f) => f.message);

describe("the designs of the old forum", () => {
  it("open with the parts of Maximum Tech their file names, the Battle Values their posts print, and their poster's name", async () => {
    // A combustion engine under Master Rules, Revised is Maximum Tech's (p. 64): no free heat sinks.
    const besshi = await open("solaris7-article-besshi-bsi-1");
    expect([besshi.chassis.engine.type, errors(besshi), battleValueOf(besshi, catalog).total]).toEqual(["ice-low-tech", [], 514]);
    // The variable-range system is a row of Master Rules, Revised alone.
    const gunslinger = await open("solaris7-forum-gunslinger-gun-erd");
    expect(gunslinger.mounts.map((m) => m.equipmentId)).toContain("variable-range-targeting-is");
    expect(gunslinger.notes.overview).toContain("Designed by Rogue Mc Loud. From a thread of the old Solaris7 forum.");
    expect(besshi.notes.overview).toContain("Designed by Ice Hellion. From an article on the old Solaris7 site.");
  });
});

describe("the units of the old forum and of its story", () => {
  it("name their maker and where they stood, whatever kind of unit they are", () => {
    const credit = (id: string) => solaris7Credit([...SOLARIS7_VEHICLES, ...SOLARIS7_FIGHTERS, ...SOLARIS7_SUITS].find((row) => row[0] === id) ?? (() => { throw new Error(id); })());
    expect(credit("solaris7-suit-forum-hoplite")).toBe("Designed by Silent_Coyote. From a thread of the old Solaris7 forum.");
    expect(credit("solaris7-bay-forum-lone-wolf")).toContain("From a thread of the old Solaris7 forum.");
    for (const id of ["solaris7-vehicle-article-grizzly-avgp", "solaris7-bay-article-arsenal"]) expect(credit(id)).toContain("From an article on the old Solaris7 site.");
    expect(credit("solaris7-fighter-story-spad-moon-wyvern")).toContain('From the story "Clan Moon Wyvern"');
  });
});

describe("the fan-made gear", () => {
  it("is offered to 'Mechs only, but for the rounds of the site's articles, in both editions the designs use, with the old site's weights and slots", () => {
    const ids = SOLARIS7_MECH_GEAR.flatMap((group) => group.items.map((item) => item.id));
    for (const edition of [MR, TW]) {
      const offered = (unit: "vehicle" | "mech") => new Set((["inner-sphere", "clan"] as const).flatMap((techBase) => catalog.offered(edition, { techBase, year: 3080, unit, level: "unlimited" }).map((row) => row.id)));
      expect(ids.filter((id) => !offered("mech").has(id))).toEqual([]);
      expect(ids.filter((id) => offered("vehicle").has(id))).toEqual(["ammo-gauss-rifle-penetrator-is", "ammo-hyper-velocity-lrm-is", "ammo-arrow-iv-falcon-is", "ammo-arrow-iv-falcon-clan", "ammo-thunderbolt-5-falcon-is"]);
      const figures = (id: string) => [catalog.rowFor(id, edition)?.tons, catalog.rowFor(id, edition)?.slots];
      expect([figures("rotary-ac-10-clan"), figures("rotary-ac-20-clan"), figures("thunderbolt-5-one-shot-is"), figures("recon-pod-is")]).toEqual([[14, 7], [16, 10], [1, 1], [0.5, 1]]);
    }
  });
  it("has each item in the players' write-up", () => {
    expect(SOLARIS7_MECH_RULES.map((rule) => rule.title)).toEqual(["As designed", "Clan Rotary AC/10", "Clan Rotary AC/20", "Thunderbolt (OS)", "Recon Pod", "Torso Scabbard", "Rail Gun", "Anti-Air LRM", "Inner Sphere Heavy Laser", "Railgun", "Penetrator Gauss rounds", "Hyper-velocity LRMs", "Claws and combustion engines", "Narrow Hull", "Narrow Hull, second generation", "Heavier Internal Structure", "Falcon IV", "Falcon 5", "Modular Support Weapon Mount", "Protean Space Land-Air 'Mech: movement", "Protean Space Land-Air 'Mech: damage", "Protean Space Land-Air 'Mech: construction", "Protean Space Land-Air 'Mech: in the app"]);
  });
  it("has Captain's two weapons, the laser worth what the Clans' own of the same damage and range is", () => {
    const row = (id: string) => catalog.rowFor(id, "total-warfare");
    expect([row("inner-sphere-heavy-laser-is")?.damage, row("inner-sphere-heavy-laser-is")?.range]).toEqual([row("improved-heavy-laser-large-clan")?.damage, row("improved-heavy-laser-large-clan")?.range]);
    expect([row("captain-railgun-is")?.slots, row("captain-railgun-is")?.rulesLevel, row("ammo-captain-railgun-is")?.shotsPerTon]).toEqual([22, "unlimited", 2]);
    expect([SOLARIS7_MECH_GEAR_BV["inner-sphere-heavy-laser-is"], SOLARIS7_MECH_GEAR_BV["captain-railgun-is"]]).toEqual([[296], [1600, 200]]);
  });
  it("has Toby's mount for an infantry support weapon, a machine gun at half its damage", () => {
    const row = (id: string) => catalog.rowFor(id, TW);
    expect([row("support-weapon-mount-is")?.tons, row("support-weapon-mount-is")?.slots, row("support-weapon-mount-is")?.damage, row("ammo-support-weapon-mount-is")?.shotsPerTon]).toEqual([0.5, 1, "1", 200]);
    expect(row("support-weapon-mount-is")?.range).toEqual(row("machine-gun-is")?.range);
  });
  it("has the Rail Gun and the Anti-Air LRMs of Nuts & Bolts, with the book's own Battle Values", () => {
    const row = (id: string) => catalog.rowFor(id, MR);
    expect([row("rail-gun-is")?.damage, row("rail-gun-is")?.range, row("ammo-rail-gun-is")?.shotsPerTon]).toEqual(["14", [0, 5, 8, 12], 12]);
    for (const n of [5, 10, 15, 20]) {
      const figures = (id: string) => [row(id)?.tons, row(id)?.slots, row(id)?.heat, row(id)?.range];
      expect(figures(`anti-air-lrm-${String(n)}-is`)).toEqual(figures(`lrm-${String(n)}-is`));
    }
    expect([SOLARIS7_MECH_GEAR_BV["rail-gun-is"], SOLARIS7_MECH_GEAR_BV["anti-air-lrm-15-is"]]).toEqual([[145, 18], [193, 24]]);
  });
});

describe("the \"as designed\" rule", () => {
  it("keeps a design that is over its tonnage, by the tons it has and no more", async () => {
    const record = await open("solaris7-10023");
    expect([errors(record), kept(record).length]).toEqual([[], 1]);
    expect(errors({ ...record, asDesigned: { overTons: 3 } })).toEqual(["The parts weigh 53.5 tons, over the 50 tons this 'Mech may weigh."]);
    expect(record.notes["overview"]).toContain("it weighs 3.5 tons more than its tonnage");
  });
  it("keeps an item where its book bars it, and says so once for slots that are missing", async () => {
    const pods = await open("solaris7-6223");
    expect([errors(pods).filter((message) => message.startsWith("Coolant Pod")), kept(pods).some((message) => message.startsWith("Coolant Pod cannot go in"))]).toEqual([[], true]);
    const short = await open("solaris7-6272");
    expect([errors(short), kept(short).filter((message) => message.startsWith("Endo Steel")).length]).toEqual([[], 1]);
    const plain = { ...short };
    delete plain.asDesigned;
    expect(errors(plain).filter((message) => message.startsWith("Endo Steel")).length).toBeGreaterThan(1);
  });
  it("holds for a fan-made design only", async () => {
    const record = await open("solaris7-10023");
    expect(errors({ ...record, rulesLevel: "experimental" })).toContain("The parts weigh 53.5 tons, over the 50 tons this 'Mech may weigh.");
  });
  it("gives a Land-Air 'Mech of the older book its card, and no other one of that book", async () => {
    const record = await open("solaris7-2589");
    expect([record.editionId, record.configuration, errors(record)]).toEqual([MR, "lam", []]);
    const card = convertClassicMech(record, catalog).unit.card;
    expect(card.pv ?? 0).toBeGreaterThan(0);
    expect(card.specials?.map((special) => special.code)).toContain("LAM");
    const plain = { ...record };
    delete plain.asDesigned;
    expect(convertClassicMech(plain, catalog).findings.some((finding) => finding.code === "edition")).toBe(true);
    // A fan-made unit may have an older book's body, so the check does not refuse it; below Licensed non-canon it does.
    expect(errors(plain).some((message) => message.startsWith("The Land-Air 'Mech body is not in"))).toBe(false);
    expect(errors({ ...plain, rulesLevel: "standard" }).some((message) => message.startsWith("The Land-Air 'Mech body is not in"))).toBe(true);
  });
  it("is told in plain words, and not where nothing is kept", () => {
    expect(solaris7Kept({ over: 1, kept: ["CASE", "14 heat sinks are placed"] })).toBe("Our \"as designed\" house rule keeps what its book does not allow: it weighs 1 ton more than its tonnage, and it has CASE where the book does not allow it and heat sinks with no slots left.");
    expect(solaris7Kept({})).toBe("");
  });
});
