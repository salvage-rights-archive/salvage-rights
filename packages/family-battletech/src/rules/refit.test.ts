import { describe, expect, it } from "vitest";
import { bipedRecord, factsOf, mount } from "./fixtures";
import { CUSTOMIZATION_TABLE, REFIT_CITES, classifyRefit, refitSubjectOf, type RefitItem, type RefitSubject } from "./refit";

// The worked examples are Campaign Operations printed pp. 211-212 (and the revised customization sheet that carries the same three, with the
// minutes of each step). Figures here are the book's; the items are our own short names.
const base = (patch: Partial<RefitSubject> = {}): RefitSubject => ({
  tons: 50,
  configuration: "biped",
  techBase: "inner-sphere",
  unitType: "battlemech",
  engine: { type: "standard", rating: 200 },
  gyro: "standard",
  cockpit: "standard",
  structure: "standard",
  myomer: "standard",
  armorTypes: { CT: "standard" },
  armor: { CT: 100 },
  omni: false,
  items: [],
  ...patch,
});
const item = (key: string, location: string, kind: RefitItem["kind"] = "weapon", extra: Partial<RefitItem> = {}): RefitItem => ({ key, name: key, location, kind, slots: 1, ...extra });
const many = (n: number, make: () => RefitItem): RefitItem[] => Array.from({ length: n }, make);
const refit = (beforeItems: RefitItem[], afterItems: RefitItem[], patch: Partial<RefitSubject> = {}, afterPatch: Partial<RefitSubject> = {}, kit = false) =>
  classifyRefit(base({ items: beforeItems, ...patch }), base({ items: afterItems, ...patch, ...afterPatch }), { kit });
const classes = (r: ReturnType<typeof classifyRefit>) => r.works.map((w) => `${w.label}=${w.cls}`);

describe("the Customization Table", () => {
  it("holds the book's six rows", () => {
    expect(CUSTOMIZATION_TABLE).toEqual({
      A: { type: "Field", multiplier: 2, modifier: 2 },
      B: { type: "Field", multiplier: 3, modifier: 3 },
      C: { type: "Facility", multiplier: 5, modifier: 3 },
      D: { type: "Facility", multiplier: 8, modifier: 4 },
      E: { type: "Factory", multiplier: 9, modifier: 4 },
      F: { type: "Factory", multiplier: 10, modifier: 5 },
    });
    expect(REFIT_CITES.table).toEqual({ book: "Campaign Operations", page: 211 });
  });
});

describe("the book's worked examples", () => {
  it("Wolverine, WVR-6R to WVR-6M: Class C, 1,100 minutes, 5,500 with the multiplier, 2,750 with a kit", () => {
    const ac5 = item("ac-5", "RA");
    const ac5Ammo = item("ac-5-ammo", "RA", "ammunition");
    const srmAmmo = item("srm-6-ammo", "RT", "ammunition");
    const jets = (loc: string, n: number) => many(n, () => item("jump-jet", loc, "jump-jet"));
    const beforeItems = [ac5, ac5Ammo, srmAmmo, ...jets("LL", 2), ...jets("RL", 2)];
    const afterItems = [
      item("large-laser", "RA"),
      item("medium-laser", "RA"),
      item("srm-6-ammo", "LT", "ammunition"),
      ...jets("LT", 2),
      ...jets("RT", 2),
      item("heat-sink", "LL", "heat-sink"),
      item("heat-sink", "RL", "heat-sink"),
    ];
    const r = refit(beforeItems, afterItems, {}, { armor: { CT: 116 } });
    expect(r.cls).toBe("C");
    expect(r.baseMinutes).toBe(1100);
    expect(r.minutes).toBe(5500);
    expect(r.type).toBe("Facility");
    expect(refit(beforeItems, afterItems, {}, { armor: { CT: 116 } }, true).minutes).toBe(2750);
    // The class of each step as the book lists them: armor A, the right-arm weapons B, the heat sinks elsewhere C, the moves C.
    expect(r.works.find((w) => w.id === "armor")?.cls).toBe("A");
    expect(r.works.find((w) => w.id.startsWith("add:large-laser"))?.cls).toBe("B");
    expect(r.works.find((w) => w.id === "add:heat-sink:LL")?.cls).toBe("C");
    expect(r.works.filter((w) => w.id.startsWith("move:")).map((w) => w.cls)).toEqual(["C", "C", "C", "C", "C"]);
  });

  it("Javelin, JVN-10N to JVN-11A: Class C, 2,625 minutes, 13,125 with the multiplier", () => {
    const rt = [item("srm-6", "RT"), item("srm-6-ammo", "RT", "ammunition"), item("heat-sink", "RT", "heat-sink")];
    const lt = [item("srm-6", "LT"), item("srm-6-ammo", "LT", "ammunition"), item("heat-sink", "LT", "heat-sink")];
    const engineSinks = many(2, () => item("heat-sink:single", "ENG", "heat-sink"));
    const afterItems = [
      ...many(3, () => item("medium-laser", "RA")),
      ...many(2, () => item("medium-laser", "RT")),
      ...many(2, () => item("medium-laser", "LT")),
      item("double-heat-sink", "RT", "heat-sink"),
      item("double-heat-sink", "LT", "heat-sink"),
      ...many(2, () => item("heat-sink:double", "ENG", "heat-sink")),
    ];
    const r = classifyRefit(
      base({ armor: { CT: 64 }, items: [...rt, ...lt, ...engineSinks] }),
      base({ armor: { CT: 89 }, armorTypes: { CT: "ferro-fibrous" }, items: afterItems }),
    );
    expect(r.cls).toBe("C");
    expect(r.baseMinutes).toBe(2625);
    expect(r.minutes).toBe(13125);
    // Three lasers to an arm where nothing was removed are Class C; the torsos, where the SRMs came out, are B; switching armor type stays Class A.
    expect(r.works.find((w) => w.id === "add:medium-laser:RA")?.cls).toBe("C");
    expect(r.works.find((w) => w.id === "add:medium-laser:RT")?.cls).toBe("B");
    expect(r.works.find((w) => w.id === "armor")?.cls).toBe("A");
  });

  // The book's own total (3,020 minutes) leaves the Streak SRM-2 and its ammunition out of the step list, so the test does too.
  const marauderBefore = [
    item("ac-5", "RT"),
    item("ac-5-ammo", "LT", "ammunition"),
    item("ppc", "RA"),
    item("ppc", "LA"),
    item("medium-laser", "RA"),
    item("medium-laser", "LA"),
    item("heat-sink", "RL", "heat-sink"),
    item("heat-sink", "LL", "heat-sink"),
    ...many(2, () => item("heat-sink:single", "ENG", "heat-sink")),
  ];
  const marauderAfter = [
    item("er-ppc", "RA"),
    item("er-ppc", "LA"),
    item("medium-pulse-laser", "RA"),
    item("medium-pulse-laser", "LA"),
    item("large-pulse-laser", "RT"),
    ...many(2, () => item("jump-jet", "RL", "jump-jet")),
    ...many(2, () => item("jump-jet", "LL", "jump-jet")),
    item("double-heat-sink", "RT", "heat-sink"),
    item("double-heat-sink", "LT", "heat-sink"),
    ...many(2, () => item("heat-sink:double", "ENG", "heat-sink")),
  ];
  const marauder = (kit: boolean) =>
    classifyRefit(
      base({ armor: { CT: 100 }, engine: { type: "standard", rating: 285 }, items: marauderBefore }),
      base({ armor: { CT: 140 }, engine: { type: "xl", rating: 300 }, items: marauderAfter }),
      { kit },
    );

  it("reads the book's Marauder examples, with and without a refit kit", () => {
    {
      // Marauder, MAD-3R to MAD-5D, with a refit kit: the engine drops to Class D, 3,020 minutes at times 4 is 12,080
      const r = marauder(true);
      expect(r.cls).toBe("D");
      expect(r.baseMinutes).toBe(3020);
      expect(r.multiplier).toBe(4);
      expect(r.minutes).toBe(12080);
    }
    {
      // the same Marauder without a kit is Class E: 3,020 minutes at times 9
      const r = marauder(false);
      expect(r.cls).toBe("E");
      expect(r.minutes).toBe(27180);
      expect(r.type).toBe("Factory");
    }
  });

});

describe("the class of each kind of change", () => {
  it("classes each kind of change A to C, and the exceptions (moves, put-backs, power amplifier errata)", () => {
    {
      // Class A: armor changed, or something removed and nothing added
      expect(refit([], [], {}, { armor: { CT: 120 } }).cls).toBe("A");
      expect(classes(refit([item("medium-laser", "RA")], []))).toEqual(["Removed medium-laser from RA=A"]);
    }
    {
      // Class B: a component added where one was removed; a weapon turned to the other facing; an engine heat sink changed
      expect(refit([item("ac-5", "RT")], [item("large-laser", "RT")]).cls).toBe("B");
      const turned = refit([item("medium-laser", "CT")], [item("medium-laser", "CT", "weapon", { rear: true })]);
      expect(turned.cls).toBe("B");
      expect(turned.works).toHaveLength(1);
      expect(refit([], [item("heat-sink:single", "ENG", "heat-sink")]).cls).toBe("B");
    }
    {
      // Class C: added where nothing was removed; a move, which beats Class B
      expect(refit([], [item("medium-laser", "LA")]).cls).toBe("C");
      // The laser is moved while another item is removed from where it lands: still a move.
      const r = refit([item("medium-laser", "LA"), item("machine-gun", "RA")], [item("medium-laser", "RA")]);
      expect(r.cls).toBe("C");
      expect(classes(r)).toContain("Moved medium-laser from LA to RA=C");
    }
    {
      // an item taken out and put back in the same place is no change; a location only emptied by moves is not cleared
      expect(refit([item("medium-laser", "LA")], [item("medium-laser", "LA")]).changed).toBe(false);
      const r = refit([item("jump-jet", "LL", "jump-jet")], [item("jump-jet", "LT", "jump-jet"), item("heat-sink", "LL", "heat-sink")]);
      expect(r.works.find((w) => w.id === "add:heat-sink:LL")?.cls).toBe("C");
    }
    {
      // Class C: a first power amplifier is Class C even where something was removed (errata)
      const r = refit([item("ac-5", "RT")], [item("power-amplifier", "RT", "other")]);
      expect(r.cls).toBe("C");
      expect(refit([item("power-amplifier", "LT", "other")], [item("power-amplifier", "LT", "other"), item("power-amplifier", "RT", "other")]).cls).toBe("C");
    }
  });

  it("classes the heavy changes D to F, and the highest class of the work is the refit's", () => {
    {
      // Class D: CASE where the location had none, not where it had CASE already; a 13-slot item; the null-signature system; a gyro
      expect(refit([], [item("case-is", "RT", "case")]).cls).toBe("D");
      expect(refit([item("case-ii-is", "RT", "case")], [item("case-ii-is", "RT", "case"), item("case-is", "RT", "case")]).cls).toBe("C");
      expect(refit([], [item("big-gun", "RT", "weapon", { slots: 14 })]).cls).toBe("D");
      expect(refit([], [item("null-signature-system-is", "CT", "other")]).cls).toBe("D");
      expect(classifyRefit(base(), base({ gyro: "xl" })).cls).toBe("D");
      // CASE moved to a location with none is Class D as well.
      expect(refit([item("case-is", "LT", "case")], [item("case-is", "RT", "case")]).cls).toBe("D");
    }
    {
      // Class E: cockpit or engine; with a refit kit the engine is Class D
      expect(classifyRefit(base(), base({ cockpit: "small" })).cls).toBe("E");
      const engine = base({ engine: { type: "xl", rating: 200 } });
      expect(classifyRefit(base(), engine).cls).toBe("E");
      expect(classifyRefit(base(), engine, { kit: true }).cls).toBe("D");
      // The kit does not lower a cockpit change.
      expect(classifyRefit(base(), base({ cockpit: "small" }), { kit: true }).cls).toBe("E");
    }
    {
      // Class F: internal structure, myomer and fixed OmniMech equipment, which beats everything else
      expect(classifyRefit(base(), base({ structure: "endo-steel" })).cls).toBe("F");
      expect(classifyRefit(base(), base({ myomer: "triple-strength" })).cls).toBe("F");
      const omniBefore = base({ omni: true, items: [item("medium-laser", "RA", "weapon", { fixed: true })] });
      expect(classifyRefit(omniBefore, base({ omni: true, items: [] })).cls).toBe("F");
      const pod = base({ omni: true, items: [item("medium-laser", "RA", "weapon")] });
      expect(classifyRefit(pod, base({ omni: true, items: [] })).cls).toBe("A");
    }
    {
      // the highest class of all the work is the class of the refit
      const r = classifyRefit(base(), base({ structure: "endo-steel", armor: { CT: 110 }, items: [item("medium-laser", "LA")] }));
      expect(r.cls).toBe("F");
      expect(r.multiplier).toBe(10);
    }
  });

});

describe("modifiers, quality and time", () => {
  it("gives the skill modifier, quality and time of a refit", () => {
    {
      // gives the table's skill modifier, with 2 off for a kit, and no quality drop up to Class B
      const b = refit([item("ac-5", "RT")], [item("large-laser", "RT")]);
      expect([b.cls, b.modifier, b.multiplier, b.qualityDrop]).toEqual(["B", 3, 3, 0]);
      const c = refit([], [item("medium-laser", "LA")]);
      expect([c.modifier, c.qualityDrop]).toEqual([3, 1]);
      const kit = refit([], [item("medium-laser", "LA")], {}, {}, true);
      expect([kit.modifier, kit.multiplier, kit.qualityDrop]).toEqual([1, 2.5, 0]);
    }
    {
      // doubles the time when the skill check fails, and times a heat sink once per location however many
      const r = refit([], many(3, () => item("heat-sink", "LL", "heat-sink")));
      expect(r.baseMinutes).toBe(90);
      expect(r.minutesOnFailure).toBe(2 * (r.minutes ?? 0));
    }
    {
      // times armor at 5 minutes a point, every old and new point when the type changes
      expect(classifyRefit(base({ armor: { CT: 10 } }), base({ armor: { CT: 14 } })).baseMinutes).toBe(20);
      expect(classifyRefit(base({ armor: { CT: 10 } }), base({ armor: { CT: 14 }, armorTypes: { CT: "ferro-fibrous" } })).baseMinutes).toBe(120);
    }
  });

});

describe("what the book leaves to the players", () => {
  it("leaves tonnage and body to the players, and cites the page of each class", () => {
    {
      // says so for a change of tonnage or body instead of guessing, and notes the Mixed technology base
      const r = classifyRefit(base(), base({ tons: 55, configuration: "quad", techBase: "mixed" }));
      expect(r.changed).toBe(false);
      expect(r.leftToPlayers).toHaveLength(2);
      expect(r.leftToPlayers.join(" ")).toMatch(/leaves this to the players/);
      const mixed = classifyRefit(base(), base({ techBase: "mixed", items: [item("medium-laser", "LA")] }));
      expect(mixed.notes.join(" ")).toMatch(/Mixed/);
    }
    {
      // cites the page of each class
      const r = classifyRefit(base(), base({ gyro: "xl", items: [item("medium-laser", "LA")] }));
      expect(r.works.map((w) => `${w.cls}:${w.cite.page}`).sort()).toEqual(["C:211", "D:212"]);
      expect(r.works.every((w) => w.cite.book === "Campaign Operations")).toBe(true);
    }
  });

});

describe("reading a record", () => {
  const catalog = { byId: () => undefined, factsOf };
  it("reads a record against itself and against a changed version", () => {
    {
      // finds no refit between a record and itself
      const record = bipedRecord();
      expect(classifyRefit(refitSubjectOf(record, catalog), refitSubjectOf(record, catalog)).changed).toBe(false);
    }
    {
      // reads a moved weapon, a changed armor type and a removed jump jet from two versions of a record
      const before = bipedRecord();
      const after = bipedRecord({
        chassis: { ...before.chassis, armorType: "ferro-fibrous" },
        mounts: before.mounts.filter((m) => m.id !== "jj-1").map((m) => (m.id === "laser-l" ? mount("laser-l", "medium-laser", "LT", 4) : m)),
      });
      const r = classifyRefit(refitSubjectOf(before, catalog), refitSubjectOf(after, catalog));
      expect(r.cls).toBe("C");
      expect(classes(r).sort()).toEqual(["Armor type changed=A", "Moved laser-l from LA to LT=C", "Removed jj-1 from CT=A"].sort());
    }
  });

  it("counts the engine-held heat sinks, so a lighter engine that holds fewer is a heat sink change", () => {
    const before = bipedRecord();
    const after = bipedRecord({ chassis: { ...before.chassis, heatSinks: { type: "double", count: 10 } } });
    const r = classifyRefit(refitSubjectOf(before, catalog), refitSubjectOf(after, catalog));
    expect(r.cls).toBe("B");
    expect(r.works.map((w) => w.label)).toEqual(["Removed 8 × Heat Sink from the engine", "Added 8 × Heat Sink to the engine"]);
  });
});
