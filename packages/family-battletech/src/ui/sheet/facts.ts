// The words and figures the record sheet prints for a 'Mech, worked out once so the drawing and the screen reader's copy
// of the sheet say the same thing.
import { ALL_EDITIONS, bvLabel, editionName } from "../../data/editions";
import { DAZZLE, HANDLER } from "../../data/gothic";
import { SHEET_HEAT_SINKS, TECH_BASE_NAMES } from "../../data/sheet";
import { ammoLines, ammoSlotLabels, inventoryLines } from "../../rules/catalog";
import type { Catalog, InventoryLine } from "../../rules/catalog";
import { battleValueOf } from "../../rules/battle-value";
import { bv1Beside } from "../../rules/bv-both";
import { BV_METHOD } from "../../data/bv";
import { unitCost } from "../../rules/cost";
import { changedSinceImport } from "../../rules/mordel";
import { levelOfRecord, levelRow, ratedLevel } from "../../rules/levels";
import { runChecks } from "../../rules/checks";
import { heavierStructureOf } from "../../data/heavier-structure";
import { asksLevels, rulesetOf } from "../../data/rulesets";
import type { GameId } from "../../data/rulesets";
import { alternativeRulesUsed } from "../../data/alternative-rules";
import { POWER_PACK_BOOK, installedPack } from "../../rules/power-packs";
import { magazineRuleBook, magazineRuleLevel, magazineRulesUsed } from "../../data/battletechnology-rules";
import { basicStatisticsOf, tierOf } from "../../data/battledroids-tiers";
import { jumpPackMP } from "../../rules/bv1";
import { ARMOR, ENGINE_TYPES } from "../../data/chassis";
import { armorTypeAt, layout as buildLayout, locationName, mechTypeOf, patchworkActive, structurePoints, totalHeatSinks, walkMP, weights } from "../../rules/mech";
import { configurationLevel } from "../../rules/omni";
import { equipmentItems, heatSinkCapacity, mascOf, movementPenalty, penalisedMovement, stemOf, tidy, tsmOf } from "../../rules/walk";
import type { Layout, LocationCode, MechRecord } from "../../rules/mech";
import { lamModes, lamMovementLines } from "../../rules/lam-modes";
import { quirkedHeat } from "../../rules/quirks";
import { HEAT_KEY, sheetQuirks } from "./quirks";
import type { SheetQuirks } from "./quirks";

export const DASH = "—";

export interface HeatSinkFacts {
  /** `Single Heat Sinks: 10 (10)`. */
  line: string;
  /** `Single, 10 (10)`: for the text copy of the sheet. */
  summary: string;
  /** The circles to draw. */
  count: number;
}

export interface LocationPoints {
  code: LocationCode;
  name: string;
  front: number | undefined;
  rear: number | undefined;
  structure: number | undefined;
  /** The armor type of this location, set only when armor is patchwork (each location then says its own). */
  armorType: string | undefined;
}

/** What Gothic adds to the sheet (absent in Classic). */
export interface GothicFacts {
  /** Heavier than the Handler line: 40 tons and up (medium, heavy, assault), rulebook p. 80. */
  handler: boolean;
  searchlight: boolean;
  /** Dazzle lines are in the inventory. */
  dazzle: boolean;
}

export interface SheetFacts {
  /** The unit's design quirks, where it has any. */
  quirks?: SheetQuirks;
  /** Set where a heat figure of the inventory is a quirk's, saying what its mark means. */
  heatKey?: string;
  game: GameId;
  gothic: GothicFacts | undefined;
  title: string;
  walk: string;
  run: string;
  jump: string;
  /** The most the myomer or a supercharger can give, printed in brackets after the figure (`Running: 6 [8]`); absent when there is none. */
  walkBest: string | undefined;
  runBest: string | undefined;
  /** What armor or a shield takes off the movement above, in a few words; absent when nothing does. */
  movementNote: string | undefined;
  /** A Land-Air Mech: the AirMech and fighter movement lines (absent for another Mech). */
  lamMovement?: { airMech?: string; fighter: string };
  /** A Land-Air Mech under the current rules: the second skill set and the sheet's extra boxes, with the structural integrity points to draw. */
  lamSheet?: { structuralIntegrity: number };
  tons: string;
  /** True for a FrankenMech: the sheet says so beside the rules level. */
  frankenmech: boolean;
  /** Absent where the book's sheet prints no technology base box (The BattleTech Compendium, p. 140). */
  techBase?: string;
  /** The unused tons the book's sheet prints under "Pod Space" for an OmniMech (The BattleTech Compendium, p. 140). */
  podSpace?: string;
  edition: string;
  /** The rules level, or none where the edition's book marks no levels: the sheet prints no level line then. */
  level: string | undefined;
  year: string | undefined;
  /** The manufacturer and rating the book's engine table prints, `GM 150`; absent where its table has no manufacturer column (the Fourth Edition's does, r.p41). */
  engine?: string;
  inventory: InventoryLine[];
  /** `(LRM 5) 24, (AC/10) 10`, or "" when there is no ammunition. */
  ammo: string;
  /** What the sheet calls the figure: BV2 or BV1, by the record's edition. Absent where the book prints no Battle Value (the Fourth Edition), and the sheet
   * prints no line: no label, no figure and no stand-in for one. */
  bvLabel?: "BV1" | "BV2";
  battleValue?: string;
  /** The BV1 an older edition works on the fitted record, when it carries one of that edition's items (plan 1998, task 5). */
  battleValueBeside?: string;
  /** The items whose BV2 is derived from the older book's rule rather than printed. */
  battleValueDerived?: string;
  /** Where the Battle Value came from: Mordel gave it, or we worked it out with the default pilot (Gunnery 4, Piloting 5). */
  battleValueFrom?: string;
  /** The line the book prints in place of a Battle Value, where it has one (the Rules of Warfare: its record sheet's Combat Value, and the Cost
   * line under it). `value` is the figure the player typed, empty until one is: nothing is worked out for it. Absent where the book prints a
   * Battle Value, or no figure at all. */
  combat?: { label: string; value: string; cost: string };
  /** Under an edition with its own book, how the engine runs where its rules say it makes heat of its own (the extra-extralight engine, Maximum Tech p. 58), with the page. */
  engineHeatNote?: string;
  /** Under an edition with Level Three rules, when one changes the figure: why the book's unit tables print another (Level Two's), and the short form for the sheet's own line. */
  battleValueNote?: { full: string; short: string };
  /** The alternative rules the design uses (data/alternative-rules.ts), one line each with the earlier book and page and the level it is used at; `short` is the line under the armor diagram. Absent: none. */
  alternativeRules?: { full: string; short: string }[];
  /** Under an edition whose book grades its game in tiers: the tier the design is built at, with its pages, and for a Basic droid the book table lists, its figures. Absent: no tiers. */
  tier?: string;
  /** Under an edition that prints special rules for a four-legged walker, on a quad: the source's name and the rules in our words. Absent: none. */
  specialRules?: { title: string; lines: string[] };
  heatSinks: HeatSinkFacts;
  layout: Layout;
  /** What each ammunition slot of the critical table prints, by mount id. */
  ammoSlots: ReadonlyMap<string, string>;
  /** The mounts of an OmniMech base chassis: shaded in the critical table. */
  fixedMounts: ReadonlySet<string>;
  points: LocationPoints[];
  designer: string | undefined;
}

/** The unit's name as the sheet's title. */
export const sheetTitle = (record: MechRecord) => `${record.name.chassis} ${record.name.model}`.trim() || "Unnamed 'Mech";

function safeLayout(record: MechRecord, catalog: Catalog): Layout {
  try {
    return buildLayout(record, catalog.factsOf);
  } catch {
    return { supported: false, locations: [], slots: {}, unplaced: [], conflicts: [], overflow: [], partSlots: [] };
  }
}

/** Whether the record carries a Searchlight (Gothic rulebook p. 90). Read defensively until the editor lands the `gothic` field on the record. */
export const hasSearchlight = (record: MechRecord): boolean => record.gothic?.searchlight === true;

/** Lasers the Dazzle Mode setting halves (rulebook p. 79): every laser including Blazers, none of the defensive or infantry kinds. */
const isLaser = (line: InventoryLine) => !line.sub && /laser|blazer/i.test(line.name) && !/anti-missile|retrofit/i.test(line.name);

/** A Dazzle line under each laser: heat and damage halved, rounded down, heat at least 0 and damage at least 1; the ranges stay. */
export function withDazzle(lines: InventoryLine[]): InventoryLine[] {
  return lines.flatMap((line) => {
    const heat = Number(line.heat);
    const damage = Number(line.damage);
    if (!isLaser(line) || !Number.isInteger(heat) || !Number.isInteger(damage)) return [line];
    return [line, { ...line, qty: 0, name: "Dazzle", location: "", heat: String(Math.max(DAZZLE.minHeat, Math.floor(heat / DAZZLE.heatDivisor))), damage: String(Math.max(DAZZLE.minDamage, Math.floor(damage / DAZZLE.damageDivisor))), sub: true as const }];
  });
}

/** The edition's line on the sheet: its name, and, under an edition with a book of its own, the book's printing too. */
export function editionLine(editionId: string, ruleset: ReturnType<typeof rulesetOf>): string {
  const printing = ruleset.rules === undefined ? undefined : ALL_EDITIONS.find((e) => e.id === editionId)?.books.find((b) => b.role === "play")?.printing;
  return printing === undefined ? editionName(editionId) : `${editionName(editionId)} (${printing})`;
}

export function sheetFacts(record: MechRecord, catalog: Catalog, options: { dazzle?: boolean; quirksInPlay?: boolean } = {}): SheetFacts {
  const quirks = mechSheetQuirks(record, catalog);
  const lines = inventoryLines(record, catalog, options.quirksInPlay ? (mount, printed) => quirkedHeat(printed, mount.quirks) : undefined);
  const ruleset = rulesetOf(record.editionId);
  const gothic = ruleset.game === "gothic";
  const walk = walkMP(record);
  const jumpJets = record.mounts.filter((m) => m.equipmentId !== null && catalog.byId(m.equipmentId)?.kind === "jump-jet").length;
  const penalty = movementPenalty(record, catalog);
  const moved = walk === null ? null : penalisedMovement(walk, penalty);
  const taken = (mp: number, by: number) => String(Math.max(0, mp - by));
  // The sheet brackets what MASC or a Supercharger (double the Walking MP; both, 2.5 times, rounded up: TO:AUE p. 157) and TSM (+1 Walking MP once the heat
  // scale has taken its 1) can give, as the Battle Value counts them.
  const { items } = equipmentItems(record, catalog);
  const tsm = tsmOf(record, items) !== undefined;
  const masc = mascOf(record, items).mounts.length > 0;
  const supercharger = items.some((item) => stemOf(item.row.id) === "supercharger");
  const walkMost = moved === null ? 0 : tsm ? moved.walk + BV_METHOD.tsmWalkBonus : moved.walk;
  const runMost = moved === null ? 0 : Math.max(0, (masc && supercharger ? Math.ceil(walkMost * 2.5) : supercharger ? walkMost * 2 : masc ? moved.walk * 2 : Math.ceil(walkMost * 1.5)) - penalty.run);
  const sinks = record.chassis.heatSinks;
  const more = sinks.extra ?? [];
  const capacity = heatSinkCapacity(record);
  const dissipation = capacity === null ? DASH : String(capacity);
  // A mixed record prints each kind with its count, `Double Heat Sinks: 10 IS + 4 Clan (28)`; the two doubles are told apart by their tech base.
  const labelOf = (type: string) => (Object.hasOwn(SHEET_HEAT_SINKS, type) ? SHEET_HEAT_SINKS[type]?.label : undefined) ?? type;
  const origin = (type: string) => (type === "double" ? "IS" : type === "double-clan" ? "Clan" : labelOf(type));
  const counts = more.length > 0 ? [sinks, ...more].map((g) => `${String(g.count)} ${origin(g.type)}`).join(" + ") : String(sinks.count);
  const label = [...new Set([sinks, ...more].map((g) => labelOf(g.type)))].join(" and ");
  const sinkTotal = totalHeatSinks(sinks);
  const ammo = ammoLines(record, catalog)
    .map((line) => {
      const name = line.name.replace(/ Ammo\b/, "");
      // A special munition names its launcher, `(LRM 15 Artemis-capable) 8`, one entry for each launcher it could feed.
      if (line.choices && line.short) return line.choices.map((c) => `(${c.launcher} ${line.short ?? ""}) ${String(c.shots)}`).join(" or ");
      return line.shots === null ? `(${name})` : `(${name}) ${String(line.shots)}`;
    })
    .join(", ");
  const layout = safeLayout(record, catalog);
  const structure = structurePoints(record);
  const codes = layout.supported ? layout.locations : (Object.keys(record.armor) as LocationCode[]);
  // A book that prints no Battle Value of any kind (the Fourth Edition) has no label and no figure: the sheet prints no line, and nothing stands in for one.
  const figureLabel = bvLabel(record.editionId, mechTypeOf(record).id);
  // A box design keeps its printed value only until it is changed; after that the figure is ours. mordel.net imports always keep theirs.
  // A source's figure (mordel.net, a printed sheet) is always BV2: under a BV1 label it is not the unit's figure, so the sheet prints ours.
  const printed = figureLabel === "BV2" ? record.source?.values.battleValue : undefined;
  const imported = record.source?.kind === "book" && changedSinceImport(record).size > 0 ? undefined : printed;
  const isBase = record.omni?.isBase === true;
  const enginePart = Object.hasOwn(ENGINE_TYPES.types, record.chassis.engine.type) ? ENGINE_TYPES.types[record.chassis.engine.type] : undefined;
  // A large engine's heat rule is the edition's second book's (Maximum Tech p. 58 in 1998): the note names this edition's Level Three book and the
  // engine page its rules carry, never the title of the edition it derives from. An engine the second book does not own keeps its own cite (the
  // plain XXL's, Tactical Operations p. 121).
  const levelThree = ruleset.rules?.levelThree;
  const heatCite =
    levelThree !== undefined && levelThree.largeEngines.types.includes(record.chassis.engine.type)
      ? { book: levelThree.book, page: levelThree.largeEngines.page }
      : enginePart?.rulesCite;
  const engineHeat = ruleset.rules === undefined || enginePart?.rules === undefined ? undefined : `${enginePart.rules}${heatCite === undefined ? "" : ` (${heatCite.book}, p. ${String(heatCite.page)})`}`;
  // The manufacturer the book's engine table prints beside the rating (Fourth Edition r.p41); a table with no such column has none.
  const makers = ruleset.rules?.engineMakers;
  const maker = makers === undefined ? undefined : makers[record.chassis.engine.rating];
  const engine = maker === undefined ? undefined : `${maker} ${String(record.chassis.engine.rating)}`;
  // A design of the box carries the year its sheet prints beside "Technology Base" (ruling 29). The record cites the sheet it came from, so the edition's own
  // list names the year; a copy into another edition finds no such design there and prints none. It is not the record's date: `year` alone decides that.
  // The sheet **and** its book are read: two editions can number their sheets alike (the Third Edition's 1 to 14 and the Fourth Edition's 2 to 29), so a
  // copy keeps its own cite and no other book's year is printed for it.
  const cite = record.source?.kind === "book" ? record.source.cite : undefined;
  const design = cite?.page === undefined ? undefined : ruleset.rules?.readyMade?.find((row) => row.sheet === cite.page && row.book === cite.book);
  const printedYear = record.year === null ? design?.year : record.year;
  const computed = figureLabel === undefined || imported !== undefined || isBase ? undefined : battleValueOf(record, catalog);
  // A book with a Combat Value on its sheet and no Battle Value (the Rules of Warfare): the typed figure, blank until one is, and the price
  // on the Cost line under it. Nothing is worked out for the Combat Value: the book prints no method (design s.5).
  const balance = ruleset.rules?.balance;
  const combat =
    balance?.kind !== "combat-value"
      ? undefined
      : (() => {
          const price = unitCost(record, catalog);
          return {
            label: "Combat Value",
            value: record.combatValue === undefined ? "" : String(record.combatValue),
            cost: `${price.unpriced.length > 0 ? "at least " : ""}${price.total.toLocaleString("en-US")}`,
          };
        })();
  const beside = computed === undefined ? undefined : bv1Beside(record, catalog);
  // An alternative rule the design switched on is printed with the earlier book it comes from and the level it stands at there (owner ruling 2026-12-02: apocryphal is Licensed non-canon).
  const alternative = [
    ...alternativeRulesUsed(ruleset, record).map((rule) => ({
      full: `${rule.label} (${rule.book}, p. ${String(rule.page)}; ${levelRow(rule.level, ruleset).label})`,
      short: `Alternative rule: ${rule.short} (${levelRow(rule.level, ruleset).label})`,
    })),
    // The magazine's optional rules (data/battletechnology-rules.ts), named the same way with the issue and the level they stand at in the edition.
    ...magazineRulesUsed(ruleset, record).map((rule) => ({
      full: `${rule.label} (${magazineRuleBook(rule)}, p. ${String(rule.page)}; ${levelRow(magazineRuleLevel(rule, ruleset), ruleset).label})`,
      short: `Optional rule: ${rule.short} (${levelRow(magazineRuleLevel(rule, ruleset), ruleset).label})`,
    })),
  ];
  // The installed power pack of a reverse OmniMech (rules/power-packs.ts), named with the other rules the design is built by.
  const pack = installedPack(record);
  if (pack !== undefined) {
    const fan = levelRow("fan-made", ruleset).label;
    alternative.push({
      full: `Reverse OmniMech, power pack installed: ${pack.name}, one of ${String(record.powerPacks?.length ?? 1)} (${POWER_PACK_BOOK}; ${fan}). With that play option on, add 1 to its piloting skill rolls in a turn it jumps`,
      short: `Power pack: ${pack.name} (reverse OmniMech, ${fan})`,
    });
  }
  // A fan-made Heavier Internal Structure: the sheet names its piloting penalty.
  const heavier = heavierStructureOf(record);
  if (heavier > 0) {
    const fan = levelRow("fan-made", ruleset).label;
    alternative.push({ full: `Heavier Internal Structure, ${String(heavier)}% of the tonnage (by Coalition, Solaris7; ${fan}): add 1 to every piloting skill roll`, short: `Heavier Internal Structure: +1 piloting (${fan})` });
  }
  const quadRules = ruleset.rules?.quad;
  const specialRules = quadRules === undefined || record.configuration !== "quad" ? undefined : {
    title: `Four-legged walkers (${quadRules.cite.book}, p. ${String(quadRules.cite.page)})`,
    lines: [
      "Arm hits and arm critical hits count as leg hits and leg critical hits.",
      "It may not jump or punch.",
      `It takes a bonus of ${String(quadRules.fallingBonus)} on the Falling and Standing Table.`,
      ...(quadRules.booklet === undefined ? [] : [`More in ${quadRules.booklet.cite.book}, p. ${String(quadRules.booklet.cite.page)}:`, ...quadRules.booklet.lines]),
    ],
  };
  const tiers = ruleset.rules?.tiers;
  const tierRow = tiers?.rows.find((row) => row.id === tierOf(record, tiers));
  const basic = tierRow?.id === "basic" ? basicStatisticsOf(record.name.chassis) : undefined;
  const tier = tiers === undefined || tierRow === undefined ? undefined
    : `Tier: ${tierRow.label} (${tierRow.pages})${basic === undefined ? "" : `. Basic Game Statistics, p. ${String(tiers.statistics.page)}: move ${String(basic.move)}, jump ${String(basic.jump ?? 0)}, armor ${String(basic.armor)}, damage ${String(basic.contact)} contact, ${String(basic.short)} short, ${String(basic.medium)} medium, ${basic.long === null ? "none" : String(basic.long)} long`}`;
  // An OmniMech configuration prints the level of its contents, never below Standard; the base prints its pod space where a Battle Value would go.
  const total = isBase ? weights(record, catalog.factsOf).total : null;
  // The sheet's Pod Space line: the tons an OmniMech base leaves for its pods, where the book prints one (p. 140).
  const unused = isBase && total !== null ? record.tons - total : undefined;
  const podSpace = unused === undefined || ruleset.rules?.sheetPodSpace !== true ? undefined : `${String(tidy(unused))} tons`;
  return {
    game: ruleset.game,
    gothic: gothic ? { handler: record.tons >= HANDLER.minMechTons, searchlight: hasSearchlight(record), dazzle: options.dazzle === true } : undefined,
    title: sheetTitle(record),
    walk: moved === null ? DASH : String(moved.walk),
    run: moved === null ? DASH : String(moved.run),
    walkBest: moved !== null && walkMost > moved.walk ? String(walkMost) : undefined,
    runBest: moved !== null && runMost > moved.run ? String(runMost) : undefined,
    jump: `${penalty.noJump ? "0" : taken(jumpJets, jumpJets > 0 ? penalty.jump : 0)}${jumpPackMP(record, catalog) > 0 ? ` (${String(jumpPackMP(record, catalog))} with the jump pack)` : ""}`,
    movementNote: [...(moved === null || record.configuration !== "quadvee" ? [] : [quadveeVehicleMode(record, moved.walk, moved.run)]), ...penalty.short].join("; ") || undefined,
    ...lamMovementFact(record, catalog),
    tons: String(record.tons),
    frankenmech: record.frankenmech !== undefined,
    ...(ruleset.rules?.sheetTechBase === false ? {} : { techBase: Object.hasOwn(TECH_BASE_NAMES, record.techBase) ? (TECH_BASE_NAMES[record.techBase] ?? record.techBase) : record.techBase }),
    ...(podSpace === undefined ? {} : { podSpace }),
    edition: editionLine(record.editionId, ruleset),
    ...(figureLabel === undefined ? {} : { bvLabel: figureLabel }),
    level: asksLevels(ruleset) ? levelRow(record.omni ? configurationLevel(record, catalog) : ratedLevel(levelOfRecord(record, catalog), runChecks(record, catalog)), ruleset).label : undefined,
    year: printedYear === undefined ? undefined : String(printedYear),
    ...(engine === undefined ? {} : { engine }),
    inventory: gothic && options.dazzle === true ? withDazzle(lines) : lines,
    ...(quirks === undefined ? {} : { quirks }),
    ...(lines.some((line) => line.heat.endsWith("*")) ? { heatKey: HEAT_KEY } : {}),
    ammo,
    ...(figureLabel === undefined ? {} : {
      battleValue: isBase ? DASH : imported !== undefined ? imported.toLocaleString("en-US") : `${computed?.complete === false ? "at least " : ""}${(computed?.total ?? 0).toLocaleString("en-US")}`,
      battleValueFrom: isBase ? (total === null ? "the base has none" : `the base has none; pod space ${String(Math.round((record.tons - total) * 1000) / 1000)} tons`) : imported !== undefined ? (record.source?.kind === "book" ? "as printed on the sheet" : "mordel.net") : "calculated, pilot 4/5",
    }),
    ...(combat === undefined ? {} : { combat }),
    ...(beside === undefined ? {} : { battleValueBeside: `BV1 ${beside.atLeast ? "at least " : ""}${beside.total.toLocaleString("en-US")} (${beside.book})` }),
    ...(computed?.derivedItems === undefined || computed.derivedItems.length === 0 ? {} : { battleValueDerived: computed.derivedItems.join(", ") }),
    ...(computed?.levelThreeNote === undefined || computed.levelTwoTotal === undefined ? {} : { battleValueNote: { full: computed.levelThreeNote, short: `At Level Two ${computed.levelTwoTotal.toLocaleString("en-US")}` } }),
    ...(engineHeat === undefined ? {} : { engineHeatNote: engineHeat }),
    ...(alternative.length === 0 ? {} : { alternativeRules: alternative }),
    ...(tier === undefined ? {} : { tier }),
    ...(specialRules === undefined ? {} : { specialRules }),
    heatSinks: {
      line: `${label} Heat Sinks: ${counts} (${dissipation})`,
      summary: `${label}, ${counts} (${dissipation})`,
      count: Number.isFinite(sinkTotal) ? Math.max(0, Math.floor(sinkTotal)) : 0,
    },
    layout,
    ammoSlots: ammoSlotLabels(record, catalog),
    fixedMounts: new Set(record.omni?.baseMountIds ?? []),
    points: codes.map((code) => ({
      code,
      name: locationName(code),
      front: record.armor[code]?.front,
      rear: record.armor[code]?.rear,
      structure: structure[code],
      armorType: patchworkActive(record) ? (Object.hasOwn(ARMOR.types, armorTypeAt(record, code)) ? ARMOR.types[armorTypeAt(record, code)]?.name : armorTypeAt(record, code)) : undefined,
    })),
    designer: record.source?.kind === "mordel" ? record.source.designer || "an unnamed designer" : undefined,
  };
}

function lamMovementFact(record: MechRecord, catalog: Catalog): { lamMovement?: { airMech?: string; fighter: string }; lamSheet?: { structuralIntegrity: number } } {
  const modes = lamModes(record, catalog);
  if (modes === undefined) return {};
  return { lamMovement: lamMovementLines(modes), ...(modes.twoSkills ? { lamSheet: { structuralIntegrity: modes.fighter.structuralIntegrity } } : {}) };
}

/** A QuadVee's vehicle mode movement (IO:AE printed p.127): tracks turn Walking and Running MP into Cruising and Flank, wheels add 1 Cruising MP and take Flank as normal. */
function quadveeVehicleMode(record: MechRecord, walk: number, run: number): string {
  const wheels = record.mounts.some((m) => m.equipmentId === "wheels-clan");
  const cruise = wheels ? walk + 1 : walk;
  return `Vehicle mode: Cruising ${cruise}, Flank ${wheels ? Math.ceil(cruise * 1.5) : run}`;
}

/** A movement figure with its best case in brackets, `8 [10]`, when the myomer gives one. */
export const bracketed = (value: string, best: string | undefined) => (best === undefined ? value : `${value} [${best}]`);

/** The 'Mech's quirks as its sheet words them, a weapon's with its name and location code. */
export function mechSheetQuirks(record: MechRecord, catalog: Catalog): SheetQuirks | undefined {
  return sheetQuirks(record, (mount) => {
    const name = (mount.equipmentId === null ? undefined : catalog.rowFor(mount.equipmentId, record.editionId)?.name) ?? mount.name;
    return mount.location === null ? name : `${name}, ${mount.location}`;
  });
}
