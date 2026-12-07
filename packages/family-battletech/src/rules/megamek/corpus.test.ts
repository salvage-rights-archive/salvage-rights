// The MegaMek unit files (mm-data's data/mekfiles) read by our readers: how many read, what they leave unmatched, and whether what we write
// reads back the same. Runs only where MM_DATA names a local copy of mm-data (the files are not ours to ship, so the test carries none);
// MM_REPORT names the file the tally is written to.
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { MechRecord } from "../mech";
import { fromMtf } from "../mordel-files";
import { toMtf } from "./mtf-write";

const root = process.env["MM_DATA"];

/** What a round trip must keep: identity, chassis, armor, and each mount by row, place, facing and size. */
const shape = (r: MechRecord) => ({
  name: `${r.name.chassis} | ${r.name.model}`,
  basics: `${String(r.tons)} ${r.techBase} ${r.configuration} ${String(r.year)} ${String(r.rulesLevel)} ${String(r.unitType)}`,
  chassis: JSON.stringify(r.chassis),
  armor: JSON.stringify(Object.entries(r.armor).sort()),
  mounts: r.mounts
    .map((m) => `${m.part ?? m.equipmentId ?? `?${m.name}`}@${String(m.location)}:${String(m.slot)}${m.rear ? "R" : ""}${m.amount === undefined ? "" : `x${String(m.amount)}`}${m.split ? `+${m.split.location}:${String(m.split.slot)}` : ""}`)
    .sort()
    .join(", "),
});
const report = process.env["MM_REPORT"];

function filesUnder(dir: string, ext: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path, ext) : name.toLowerCase().endsWith(ext) ? [path] : [];
  });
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
      if (report && process.env["MM_DUMP"] && file.endsWith(process.env["MM_DUMP"])) writeFileSync(`${report}.dump.mtf`, written);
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
          const shown = (x: string, y: string) => (k === "mounts" ? x.split(", ").filter((t) => !y.split(", ").includes(t)).join(", ") : x);
          if ((examples.get(k)?.length ?? 0) < 12) examples.set(k, [...(examples.get(k) ?? []), `${file.split(/[\\/]/).pop() ?? ""}: ${shown(a[k], b[k])}  ->  ${shown(b[k], a[k])}`]);
        }
      }
      if (/^config:.*omni/im.test(text)) {
        omni += 1;
        if (made.fixedIds) omniSplit += 1;
      }
      for (const m of made.record.mounts) {
        if (m.part) continue;
        mounts += 1;
        if (m.equipmentId === null) {
          missed += 1;
          unmatched.set(m.name, (unmatched.get(m.name) ?? 0) + 1);
        }
      }
    }
    const top = (m: Map<string, number>) => [...m].sort((a, b) => b[1] - a[1]).map(([k, v]) => `  ${String(v)}  ${k}`);
    const lines = [
      `mtf: ${String(ok)} of ${String(files.length)} read; ${String(missed)} of ${String(mounts)} mounts unmatched (${((100 * missed) / Math.max(1, mounts)).toFixed(2)}%); OmniMechs ${String(omniSplit)} of ${String(omni)} split into base and pods`,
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
});
