// The MegaMek conventional infantry files (mm-data's data/mekfiles/infantry) read by our reader and written back: how many read, what has no row of
// ours, whether what we write reads back the same, and whether the written blocks say what the file's did. Runs only where MM_DATA names a local copy
// of mm-data (the files are not ours to ship, so the test carries none); MM_REPORT names the file the tally is written to, with ".infantry.txt" added.
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MEGAMEK_ALIASES, MEGAMEK_INTERNAL } from "../../data/megamek-names";
import { loadCatalog } from "../catalog";
import { fromInfantryBlk, isInfantryBlk, toInfantryBlk } from "../infantry/blk";
import { readBlocks } from "./blocks";

const root = process.env["MM_DATA"];
const report = process.env["MM_REPORT"];

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : name.toLowerCase().endsWith(".blk") ? [path] : [];
  });
}

/** The tags that say what the platoon is. Names, fluff, source and the like are not part of the record. */
const TAGS = ["year", "type", "motion_type", "squad_size", "squadn", "secondn", "primary", "secondary", "troopers equipment", "field guns equipment", "armordivisor", "encumberingarmor", "spacesuit", "dest", "sneakcamo", "sneakir", "sneakecm", "specialization", "augmentation", "prostheticenhancement1", "prostheticenhancement1count", "prostheticenhancement2", "prostheticenhancement2count", "originalbuildyear", "availability"];
/** The blocks whose item names MegaMek must know. */
const NAME_TAGS = ["primary", "secondary", "troopers equipment", "field guns equipment"];

describe.runIf(root !== undefined)("the MegaMek infantry files", () => {
  it("conventional infantry files (.blk)", async () => {
    const catalog = await loadCatalog();
    const files = filesUnder(join(root ?? "", "data", "mekfiles", "infantry"));
    const texts = files.map((file) => readFileSync(file, "utf8")).filter(isInfantryBlk);
    const read = (text: string) => fromInfantryBlk(text, catalog, "total-warfare", "2026-12-08T00:00:00.000Z", () => "id");
    const namesOf = (text: string) => {
      const blocks = readBlocks(text);
      return NAME_TAGS.flatMap((tag) => blocks.get(tag) ?? []);
    };
    const known = new Set([...Object.keys(MEGAMEK_ALIASES).map((k) => k.slice(k.indexOf("|") + 1)), ...Object.values(MEGAMEK_INTERNAL), ...texts.flatMap(namesOf)].map((n) => n.toLowerCase()));
    const tally = (m: Map<string, number>, key: string) => m.set(key, (m.get(key) ?? 0) + 1);
    const failed = new Map<string, number>();
    const unmatched = new Map<string, number>();
    const strangers = new Map<string, number>();
    const diffs = new Map<string, number>();
    const changed = new Map<string, number>();
    const examples = new Map<string, string>();
    const notes = new Map<string, number>();
    const warnings = new Map<string, number>();
    let ok = 0;
    let same = 0;
    let weapons = 0;
    let written = 0;
    for (const text of texts) {
      const made = read(text);
      if (!made.ok) {
        tally(failed, made.message);
        continue;
      }
      ok += 1;
      const record = made.record;
      const before = readBlocks(text);
      for (const [tag, id] of [["primary", record.primary], ["secondary", record.secondary.weapon]] as const) {
        const name = before.get(tag)?.[0];
        if (name === undefined || name === "InfantryTAG") continue;
        weapons += 1;
        if (id === null) tally(unmatched, name);
      }
      if ((before.get("field guns equipment")?.length ?? 0) > 0 && record.fieldGun.weapon === null && record.fieldArtillery === null) tally(unmatched, "field guns");
      for (const n of made.notes) tally(notes, n.replace(/\d+(\.\d+)?/g, "N"));
      const out = toInfantryBlk(record, catalog);
      for (const w of out.warnings) tally(warnings, w);
      for (const name of namesOf(out.text)) {
        written += 1;
        if (!known.has(name.toLowerCase())) tally(strangers, name);
      }
      const back = read(out.text);
      if (back.ok && JSON.stringify(back.record) === JSON.stringify(record)) same += 1;
      else tally(diffs, back.ok ? "record" : back.message);
      const after = readBlocks(out.text);
      for (const tag of TAGS) {
        // Order within a block does not matter.
        const words = (m: Map<string, string[]>) => [...(m.get(tag) ?? [])].sort().join(" + ");
        if (words(before) !== words(after)) {
          tally(changed, tag);
          if (!examples.has(tag)) examples.set(tag, `${words(before)}  ->  ${words(after)}  (${record.name.chassis} ${record.name.model})`);
        }
      }
    }
    const top = (m: Map<string, number>) => [...m].sort((a, b) => b[1] - a[1]).map(([k, v]) => `  ${String(v)}  ${k}`);
    const total = (m: Map<string, number>) => String([...m.values()].reduce((a, b) => a + b, 0));
    const lines = [
      `infantry: ${String(ok)} of ${String(texts.length)} read; ${total(unmatched)} of ${String(weapons)} weapons unmatched`,
      `round trip: ${String(same)} of ${String(ok)} the same after writing and reading back`,
      `names written that MegaMek does not know: ${total(strangers)} of ${String(written)} lines`,
      ...top(strangers),
      "unmatched names:",
      ...top(unmatched),
      "failures:",
      ...top(failed),
      ...top(diffs),
      "blocks written otherwise than the file had them:",
      ...top(changed),
      ...[...examples].map(([k, v]) => `  e.g. ${k}: ${v}`),
      "notes, by kind:",
      ...top(notes),
      "warnings:",
      ...top(warnings),
    ];
    if (report) writeFileSync(`${report}.infantry.txt`, lines.join("\n"));
    expect(ok).toBe(texts.length);
    expect(same).toBe(ok);
    expect(strangers.size).toBe(0);
  }, 600_000);
});
