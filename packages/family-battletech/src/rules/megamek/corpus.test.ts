// The MegaMek unit files (mm-data's data/mekfiles) read by our readers: how many read, what they leave unmatched, and whether what we write
// reads back the same. Runs only where MM_DATA names a local copy of mm-data (the files are not ours to ship, so the test carries none);
// MM_REPORT names the file the tally is written to; MM_EXAMPLES how many differences of each kind it shows (12).
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { MechRecord } from "../mech";
import { fromMtf } from "../mordel-files";
import { MEGAMEK_ALIASES, MEGAMEK_INTERNAL } from "../../data/megamek-names";
import { toMtf } from "./mtf-write";
import { quirkRow } from "../quirks";
import { readQuirkLines, unitQuirkOf, weaponQuirkOf } from "./quirks";
import type { WeaponQuirkLine } from "./quirks";
import type { UnitQuirk } from "../../data/quirks";
import { fromBlk, toBlk } from "../vehicle/blk";
import { importVehicleOmniSingle } from "../vehicle/mordel";
import type { VehicleMordelImport } from "../vehicle/mordel";
import { vehicleOmni } from "../vehicle/omni";
import type { VehicleRecord } from "../vehicle/vehicle";
import type { Catalog } from "../catalog";
import { fromSvBlk, isSvBlk, toSvBlk } from "../support-vehicle/blk";
import type { SupportVehicleRecord } from "../support-vehicle/sv";

const root = process.env["MM_DATA"];

/** What a round trip must keep: identity, chassis, armor, and each mount by row, place, facing, size and the ammunition a munition is loaded as. */
const shape = (r: MechRecord) => ({
  name: `${r.name.chassis} | ${r.name.model}`,
  basics: `${String(r.tons)} ${r.techBase} ${r.configuration} ${String(r.year)} ${String(r.rulesLevel)} ${String(r.unitType)}`,
  chassis: JSON.stringify(r.chassis),
  armor: JSON.stringify(Object.entries(r.armor).sort()),
  parts: JSON.stringify({ patchwork: r.patchwork, frankenmech: r.frankenmech }),
  quirks: JSON.stringify([r.quirks ?? [], r.mounts.flatMap((m) => (m.quirks ?? []).map((q) => `${q}@${String(m.location)}:${String(m.slot)}`)).sort()]),
  mounts: r.mounts
    .map((m) => {
      const turret = r.mounts.find((t) => t.id === m.linkedTo)?.equipmentId?.startsWith("battlemech-turret-") ? "T" : "";
      return `${m.part ?? m.equipmentId ?? `?${m.name}`}@${String(m.location)}:${String(m.slot)}${m.rear ? "R" : ""}${turret}${m.amount === undefined ? "" : `x${String(m.amount)}`}${m.loadedAs === undefined ? "" : ` as ${m.loadedAs}`}${m.split ? `+${m.split.location}:${String(m.split.slot)}` : ""}`;
    })
    .sort()
    .join(", "),
});
const report = process.env["MM_REPORT"];

/** A file's slot lines, marks and sizes taken off, in lower case: the item names it writes. A "key:value" line is not one, nor a line of the weapons
 * list ("Medium Laser, Left Arm"). */
const slotNames = (text: string): string[] =>
  text
    .split(/\r?\n/)
    .flatMap((raw) => raw.split("|"))
    .map((raw) => raw.replace(/\s*\((?:R|T|OMNIPOD|ARMORED)\)/gi, "").replace(/:SIZE:[\d.]+/i, "").trim())
    .filter((line) => line !== "" && !line.includes(":") && !/,\s*(left|right|center|front|rear|head)\b/i.test(line))
    .map((line) => line.toLowerCase());

/** What a vehicle's round trip must keep: identity, chassis parts, turrets and their fixed weights, armor, heat sinks, and each mount by row, place, size, munition and pod. */
const vehicleShape = (r: VehicleRecord) => ({
  name: `${r.name.chassis} | ${r.name.model}`,
  basics: `${r.motive} ${String(r.tons)} ${String(r.cruise)} ${r.techBase} ${String(r.year)} ${String(r.rulesLevel)}`,
  parts: `${r.engine.type} ${r.armor.type} turret ${String(r.turret)} ${String(r.turretTons)} ${String(r.turret2Tons)} sinks ${String(r.heatSinks.count)}`,
  armor: JSON.stringify(Object.entries(r.armor.points).sort()),
  quirks: JSON.stringify([r.quirks ?? [], r.mounts.flatMap((m) => (m.quirks ?? []).map((q) => `${q}@${m.location}:${m.equipmentId ?? m.name}`)).sort()]),
  mounts: r.mounts
    .map((m) => `${m.equipmentId ?? `?${m.name}`}@${m.location}${m.amount === undefined ? "" : `x${String(m.amount)}`}${m.loadedAs === undefined ? "" : ` as ${m.loadedAs}`}${m.pod ? " pod" : ""}`)
    .sort()
    .join(", "),
});

/** An imported file as the app holds it: an OmniVehicle's file is a chassis of one configuration, resolved. */
function asHeld(made: VehicleMordelImport & { ok: true }, catalog: Catalog): VehicleRecord {
  if (!made.fixedIds) return made.record;
  const { chassis } = importVehicleOmniSingle(made.record, catalog, () => "omni", "corpus", made.fixedIds);
  const config = chassis.configurations[0];
  return (config && vehicleOmni.resolve(chassis, config.id)) ?? made.record;
}

/** What a Support Vehicle's round trip must keep: everything but the ids. */
const svShape = (r: SupportVehicleRecord) => ({
  name: `${r.name.chassis} | ${r.name.model}`,
  basics: `${r.motive} ${String(r.tons)} ${String(r.cruise)} ${r.techBase} ${String(r.year)} ${String(r.rulesLevel)} ${r.structure.rating} ${r.structure.mods.join("+")}`,
  parts: `${JSON.stringify(r.engine)} fuel ${String(r.fuelTons)} ${String(r.listedFuelPoints)} turret ${String(r.turret)} ${r.fireControl} sinks ${String(r.heatSinks.count)} ${JSON.stringify(r.omniBase ?? null)}`,
  armor: `${String(r.armor.bar)} ${r.armor.rating} ${JSON.stringify(Object.entries(r.armor.points).sort())}`,
  quirks: JSON.stringify([r.quirks ?? [], r.mounts.flatMap((m) => (m.quirks ?? []).map((q) => `${q}@${m.location}:${m.equipmentId ?? m.name}`)).sort()]),
  mounts: r.mounts.map((m) => JSON.stringify(Object.entries(m).filter(([key]) => key !== "id" && key !== "quirks").sort())).sort().join(" "),
});

/** A vehicle file's item names, marks and sizes taken off, in lower case. */
const blkNames = (text: string): string[] =>
  [...text.matchAll(/^<([^/>]* Equipment)>\r?\n([\s\S]*?)^<\/\1>/gim)]
    .flatMap((m) => (m[2] ?? "").split(/\r?\n/))
    .map((line) => line.replace(/\((?:ST|PT|R)\)/gi, "").replace(/:OMNI/i, "").replace(/:SIZE:[\d.]+/i, "").trim().toLowerCase())
    .filter((line) => line !== "");

function filesUnder(dir: string, ext: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path, ext) : name.toLowerCase().endsWith(ext) ? [path] : [];
  });
}

/** The quirks a file names: unit quirks whole; weapon quirks by code and location, since a slot or a spelling may be written another way. */
const quirkWords = (q: { unit: UnitQuirk[]; weapon: WeaponQuirkLine[] }): string[] => [...q.unit.map((u) => `${u.id}:${u.detail ?? ""}`), ...q.weapon.map((w) => `${w.id}@${w.location.toUpperCase()}`)];
const blkQuirks = (text: string) => {
  const block = (tag: string) => (new RegExp(`^<${tag}>\\r?\\n([\\s\\S]*?)^</${tag}>`, "im").exec(text)?.[1] ?? "").split(/\r?\n/).filter((l) => l.trim() !== "");
  return { unit: block("quirks").flatMap((l) => unitQuirkOf(l) ?? []), weapon: block("weaponQuirks").flatMap((l) => weaponQuirkOf(l) ?? []) };
};

/** Tallies the quirks of one file: how many it names, which are lost on the rewrite (said or not said by the import) and which codes the table lacks. */
function quirkTally() {
  const tally = { files: 0, named: 0, noted: 0, lost: new Map<string, number>(), unknown: new Map<string, number>() };
  return {
    add(file: string, original: { unit: UnitQuirk[]; weapon: WeaponQuirkLine[] }, back: { unit: UnitQuirk[]; weapon: WeaponQuirkLine[] }, notes: readonly string[]) {
      const had = quirkWords(original);
      if (had.length === 0) return;
      tally.files += 1;
      tally.named += had.length;
      const left = quirkWords(back);
      let missing = 0;
      const gone: string[] = [];
      for (const word of had) {
        const at = left.indexOf(word);
        if (at >= 0) left.splice(at, 1);
        else {
          missing += 1;
          gone.push(word);
        }
      }
      const said = notes.filter((n) => n.startsWith("A weapon quirk (")).length;
      tally.noted += Math.min(missing, said);
      if (missing > said) for (const word of gone) tally.lost.set(`${word} (${file.split(/[\\/]/).pop() ?? ""})`, 1);
      for (const u of original.unit) if (!quirkRow(u.id, "unit")) tally.unknown.set(`unit ${u.id}`, (tally.unknown.get(`unit ${u.id}`) ?? 0) + 1);
      for (const w of original.weapon) if (!quirkRow(w.id, "weapon")) tally.unknown.set(`weapon ${w.id}`, (tally.unknown.get(`weapon ${w.id}`) ?? 0) + 1);
    },
    lines: (): string[] => [
      `quirks: ${String(tally.named)} in ${String(tally.files)} files; ${String(tally.noted)} left out with a note; ${String(tally.lost.size)} lost without one; codes not in the table: ${String(tally.unknown.size)}`,
      ...[...tally.lost.keys()].slice(0, 30).map((k) => `  lost ${k}`),
      ...[...tally.unknown].map(([k, v]) => `  unknown ${String(v)}  ${k}`),
    ],
  };
}

describe.runIf(root !== undefined)("the MegaMek unit files", () => {
  it("'Mech files (.mtf)", async () => {
    const catalog = await loadCatalog();
    const files = filesUnder(join(root ?? "", "data", "mekfiles"), ".mtf");
    let ok = 0;
    let mounts = 0;
    let missed = 0;
    let omni = 0;
    let omniSplit = 0;
    const failed = new Map<string, number>();
    const unmatched = new Map<string, number>();
    const partNotes = new Map<string, number>();
    const diffs = new Map<string, number>();
    const examples = new Map<string, string[]>();
    let same = 0;
    // The names MegaMek knows: every slot line of its own files, and every name of its equipment list. A name we write that is none of these is one
    // MegaMek may not read.
    const known = new Set([...Object.keys(MEGAMEK_ALIASES).map((k) => k.slice(k.indexOf("|") + 1).toLowerCase()), ...Object.values(MEGAMEK_INTERNAL).map((n) => n.toLowerCase())]);
    const texts = files.map((file) => readFileSync(file, "utf8"));
    for (const text of texts) for (const n of slotNames(text)) known.add(n);
    const strangers = new Map<string, number>();
    let munitions = 0;
    let loadedAs = 0;
    const unloaded = new Map<string, number>();
    let writtenLines = 0;
    const quirks = quirkTally();
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      const made = fromMtf(text, catalog, "total-warfare", "2026-12-06T00:00:00.000Z", () => "id");
      if (!made.ok) {
        failed.set(`${made.message} (${file.split(/[\\/]/).pop() ?? ""})`, (failed.get(made.message) ?? 0) + 1);
        continue;
      }
      ok += 1;
      for (const n of made.notes) if (/is not one this tool knows|is not one a/.test(n)) partNotes.set(n, (partNotes.get(n) ?? 0) + 1);
      // Written and read back, the record is the same. MM_DUMP names a file whose rewrite is saved beside the report, to compare by eye.
      const written = toMtf(made.record, catalog).text;
      for (const n of slotNames(written)) {
        writtenLines += 1;
        if (!known.has(n)) strangers.set(n, (strangers.get(n) ?? 0) + 1);
      }
      if (report && process.env["MM_DUMP"] && file.endsWith(process.env["MM_DUMP"])) writeFileSync(`${report}.dump.mtf`, written);
      quirks.add(file, readQuirkLines(text), readQuirkLines(written), made.notes);
      const again = fromMtf(written, catalog, "total-warfare", "2026-12-06T00:00:00.000Z", () => "id");
      if (!again.ok) diffs.set(`rewrite failed: ${again.message}`, (diffs.get(`rewrite failed: ${again.message}`) ?? 0) + 1);
      else {
        const a = shape(made.record);
        const b = shape(again.record);
        const differs = (Object.keys(a) as (keyof typeof a)[]).filter((k) => a[k] !== b[k]);
        if (differs.length === 0) same += 1;
        for (const k of differs) {
          diffs.set(k, (diffs.get(k) ?? 0) + 1);
          // For the mounts, only what one side has and the other lacks.
          // Counted, so one copy more or less of a mount shows.
          const shown = (x: string, y: string) => {
            if (k !== "mounts") return x;
            const left = y.split(", ");
            return x
              .split(", ")
              .filter((t) => {
                const at = left.indexOf(t);
                if (at < 0) return true;
                left.splice(at, 1);
                return false;
              })
              .join(", ");
          };
          if ((examples.get(k)?.length ?? 0) < Number(process.env["MM_EXAMPLES"] ?? 12)) examples.set(k, [...(examples.get(k) ?? []), `${file.split(/[\\/]/).pop() ?? ""}: ${shown(a[k], b[k])}  ->  ${shown(b[k], a[k])}`]);
        }
      }
      if (/^config:.*omni/im.test(text)) {
        omni += 1;
        if (made.fixedIds) omniSplit += 1;
      }
      for (const m of made.record.mounts) {
        if (m.part) continue;
        mounts += 1;
        // A special munition (a bin with no shots of its own) should be loaded as the standard ammunition of the launcher its line names.
        const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
        if (row?.kind === "ammunition" && row.shotsPerTon === undefined && row.shots === undefined) {
          munitions += 1;
          if (m.loadedAs !== undefined) loadedAs += 1;
          else unloaded.set(row.id, (unloaded.get(row.id) ?? 0) + 1);
        }
        if (m.equipmentId === null) {
          missed += 1;
          unmatched.set(m.name, (unmatched.get(m.name) ?? 0) + 1);
        }
      }
    }
    const top = (m: Map<string, number>) => [...m].sort((a, b) => b[1] - a[1]).map(([k, v]) => `  ${String(v)}  ${k}`);
    const lines = [
      `mtf: ${String(ok)} of ${String(files.length)} read; ${String(missed)} of ${String(mounts)} mounts unmatched (${((100 * missed) / Math.max(1, mounts)).toFixed(2)}%); OmniMechs ${String(omniSplit)} of ${String(omni)} split into base and pods`,
      `names written that MegaMek does not know: ${String([...strangers.values()].reduce((a, b) => a + b, 0))} of ${String(writtenLines)} slot lines (${String(strangers.size)} names)`,
      ...top(strangers).slice(0, 40),
      `special munition bins loaded as their launcher's ammunition: ${String(loadedAs)} of ${String(munitions)}; not loaded, by row:`,
      ...top(unloaded),
      ...quirks.lines(),
      `round trip: ${String(same)} of ${String(ok)} the same after writing and reading back; fields that differ:`,
      ...top(diffs),
      ...[...examples].flatMap(([k, v]) => [`  e.g. ${k}:`, ...v.map((x) => `    ${x}`)]),
      "part words the reader did not know:",
      ...top(partNotes).slice(0, 30),
      "failures:",
      ...top(failed),
      `unmatched names (${String(unmatched.size)}):`,
      ...top(unmatched),
    ];
    if (report) writeFileSync(report, lines.join("\n"));
  }, 600_000);

  // Combat vehicles (MegaMek's Tank and VTOL) in data/mekfiles/vehicles; the support vehicles there are another family's.
  it("combat vehicle files (.blk)", async () => {
    const catalog = await loadCatalog();
    const files = filesUnder(join(root ?? "", "data", "mekfiles", "vehicles"), ".blk").filter((file) => /<UnitType>\s*(Tank|VTOL)\s*<\/UnitType>/i.test(readFileSync(file, "utf8")));
    let ok = 0;
    let mounts = 0;
    let missed = 0;
    const failed = new Map<string, number>();
    const unmatched = new Map<string, number>();
    const notes = new Map<string, number>();
    const read = (text: string) => fromBlk(text, catalog, "total-warfare", "2026-12-07T00:00:00.000Z", () => "id");
    const texts = files.map((file) => readFileSync(file, "utf8"));
    const known = new Set([...Object.keys(MEGAMEK_ALIASES).map((k) => k.slice(k.indexOf("|") + 1).toLowerCase()), ...Object.values(MEGAMEK_INTERNAL).map((n) => n.toLowerCase()), ...texts.flatMap(blkNames)]);
    const strangers = new Map<string, number>();
    const diffs = new Map<string, number>();
    const examples = new Map<string, string[]>();
    let writtenLines = 0;
    let same = 0;
    const quirks = quirkTally();
    for (const [at, file] of files.entries()) {
      const made = read(texts[at] ?? "");
      if (!made.ok) {
        failed.set(made.message, (failed.get(made.message) ?? 0) + 1);
        continue;
      }
      ok += 1;
      const held = asHeld(made, catalog);
      const written = toBlk(held, catalog).text;
      for (const n of blkNames(written)) {
        writtenLines += 1;
        if (!known.has(n)) strangers.set(n, (strangers.get(n) ?? 0) + 1);
      }
      if (report && process.env["MM_DUMP"] && file.endsWith(process.env["MM_DUMP"])) writeFileSync(`${report}.dump.blk`, written);
      quirks.add(file, blkQuirks(texts[at] ?? ""), blkQuirks(written), made.notes);
      const back = read(written);
      if (!back.ok) diffs.set(`rewrite failed: ${back.message}`, (diffs.get(`rewrite failed: ${back.message}`) ?? 0) + 1);
      else {
        const a = vehicleShape(held);
        const b = vehicleShape(asHeld(back, catalog));
        const differs = (Object.keys(a) as (keyof typeof a)[]).filter((k) => a[k] !== b[k]);
        if (differs.length === 0) same += 1;
        for (const k of differs) {
          diffs.set(k, (diffs.get(k) ?? 0) + 1);
          // For the mounts, only what one side has and the other lacks.
          const only = (x: string, y: string) => {
            if (k !== "mounts") return x;
            const left = y.split(", ");
            return x
              .split(", ")
              .filter((t) => {
                const found = left.indexOf(t);
                if (found < 0) return true;
                left.splice(found, 1);
                return false;
              })
              .join(", ");
          };
          if ((examples.get(k)?.length ?? 0) < Number(process.env["MM_EXAMPLES"] ?? 12)) examples.set(k, [...(examples.get(k) ?? []), `${file.split(/[\\/]/).pop() ?? ""}: ${only(a[k], b[k])}  ->  ${only(b[k], a[k])}`]);
        }
      }
      // A note's own words, its numbers and quoted names taken out, so like notes count together.
      for (const n of made.notes) {
        const kind = n.replace(/\d+(\.\d+)?/g, "N");
        notes.set(kind, (notes.get(kind) ?? 0) + 1);
      }
      for (const m of made.record.mounts) {
        mounts += 1;
        if (m.equipmentId === null) {
          missed += 1;
          unmatched.set(m.name, (unmatched.get(m.name) ?? 0) + 1);
        }
      }
    }
    const top = (m: Map<string, number>) => [...m].sort((a, b) => b[1] - a[1]).map(([k, v]) => `  ${String(v)}  ${k}`);
    const lines = [
      `blk: ${String(ok)} of ${String(files.length)} read; ${String(missed)} of ${String(mounts)} mounts unmatched (${((100 * missed) / Math.max(1, mounts)).toFixed(2)}%)`,
      `names written that MegaMek does not know: ${String([...strangers.values()].reduce((a, b) => a + b, 0))} of ${String(writtenLines)} lines (${String(strangers.size)} names)`,
      ...top(strangers).slice(0, 60),
      ...quirks.lines(),
      `round trip: ${String(same)} of ${String(ok)} the same after writing and reading back; fields that differ:`,
      ...top(diffs),
      ...[...examples].flatMap(([k, v]) => [`  e.g. ${k}:`, ...v.map((x) => `    ${x}`)]),
      "failures:",
      ...top(failed),
      `unmatched names (${String(unmatched.size)}):`,
      ...top(unmatched),
      "notes, by kind:",
      ...top(notes).slice(0, 80),
    ];
    if (report) writeFileSync(`${report}.blk.txt`, lines.join("\n"));
  }, 600_000);

  it("Support Vehicle files (.blk)", async () => {
    const catalog = await loadCatalog();
    const files = ["vehicles", "convfighter"].flatMap((dir) => filesUnder(join(root ?? "", "data", "mekfiles", dir), ".blk")).filter((file) => isSvBlk(readFileSync(file, "utf8")));
    const read = (text: string) => fromSvBlk(text, catalog, "total-warfare", "2026-12-08T00:00:00.000Z", () => "id");
    const texts = files.map((file) => readFileSync(file, "utf8"));
    const known = new Set([...Object.keys(MEGAMEK_ALIASES).map((k) => k.slice(k.indexOf("|") + 1).toLowerCase()), ...Object.values(MEGAMEK_INTERNAL).map((n) => n.toLowerCase()), ...texts.flatMap(blkNames)]);
    let ok = 0;
    let same = 0;
    let mounts = 0;
    let missed = 0;
    let writtenLines = 0;
    const [failed, unmatched, strangers, diffs, notes, warnings] = [0, 1, 2, 3, 4, 5].map(() => new Map<string, number>()) as [Map<string, number>, Map<string, number>, Map<string, number>, Map<string, number>, Map<string, number>, Map<string, number>];
    const examples = new Map<string, string[]>();
    const count = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);
    const quirks = quirkTally();
    for (const [at, file] of files.entries()) {
      const made = read(texts[at] ?? "");
      if (!made.ok) {
        count(failed, made.message);
        continue;
      }
      ok += 1;
      for (const n of made.notes) count(notes, n.replace(/\d+(\.\d+)?/g, "N"));
      for (const m of made.record.mounts) {
        mounts += 1;
        if (m.equipmentId === null) {
          missed += 1;
          count(unmatched, m.name);
        }
      }
      const out = toSvBlk(made.record, catalog);
      for (const w of out.warnings) count(warnings, w.replace(/\d+(\.\d+)?/g, "N"));
      for (const n of blkNames(out.text)) {
        writtenLines += 1;
        if (!known.has(n)) count(strangers, n);
      }
      if (report && process.env["MM_DUMP"] && file.endsWith(process.env["MM_DUMP"])) writeFileSync(`${report}.dump.sv.blk`, out.text);
      quirks.add(file, blkQuirks(texts[at] ?? ""), blkQuirks(out.text), made.notes);
      const back = read(out.text);
      if (!back.ok) {
        count(diffs, `rewrite failed: ${back.message}`);
        continue;
      }
      const a = svShape(made.record);
      const b = svShape(back.record);
      const differs = (Object.keys(a) as (keyof typeof a)[]).filter((k) => a[k] !== b[k]);
      if (differs.length === 0) same += 1;
      for (const k of differs) {
        count(diffs, k);
        if ((examples.get(k)?.length ?? 0) < Number(process.env["MM_EXAMPLES"] ?? 12)) examples.set(k, [...(examples.get(k) ?? []), `${file.split(/[\\/]/).pop() ?? ""}: ${a[k]}  ->  ${b[k]}`]);
      }
    }
    const top = (m: Map<string, number>) => [...m].sort((a, b) => b[1] - a[1]).map(([k, v]) => `  ${String(v)}  ${k}`);
    const lines = [
      `support vehicles: ${String(ok)} of ${String(files.length)} read; ${String(missed)} of ${String(mounts)} mounts unmatched`,
      `names written that MegaMek does not know: ${String([...strangers.values()].reduce((a, b) => a + b, 0))} of ${String(writtenLines)} lines (${String(strangers.size)} names)`,
      ...top(strangers).slice(0, 40),
      ...quirks.lines(),
      `round trip: ${String(same)} of ${String(ok)} the same after writing and reading back; fields that differ:`,
      ...top(diffs),
      ...[...examples].flatMap(([k, v]) => [`  e.g. ${k}:`, ...v.map((x) => `    ${x}`)]),
      "failures:",
      ...top(failed),
      `unmatched names (${String(unmatched.size)}):`,
      ...top(unmatched),
      "notes, by kind:",
      ...top(notes).slice(0, 60),
      "warnings on writing, by kind:",
      ...top(warnings).slice(0, 60),
    ];
    if (report) writeFileSync(`${report}.sv.txt`, lines.join("\n"));
  }, 600_000);
});
