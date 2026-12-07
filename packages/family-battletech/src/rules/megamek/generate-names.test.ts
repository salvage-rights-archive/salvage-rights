// Builds data/megamek-names.ts from a local checkout of MegaMek's equipment sources (megamek/src/megamek/common/weapons and
// .../equipment). Runs only where MM_SRC names that "common" folder: MM_SRC=<checkout>/megamek/src/megamek/common. Nothing of MegaMek's
// code is kept: only the names MegaMek gives each item (its internal name and lookup names), tied to our catalog row through the item's
// display name. Kept are the names our reader cannot already match, and, for writing files, the internal name of each row.
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog, EquipmentRow } from "../catalog";
import type { TechBase } from "../mech";
import { altRow } from "../alt-names";
import { matchSpelling, spellings } from "./names";

const src = process.env["MM_SRC"];

interface Entry {
  name: string;
  internal?: string;
  short?: string;
  lookups: string[];
  tech?: "IS" | "CLAN" | "ALL";
}

function javaFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? javaFiles(p) : n.endsWith(".java") ? [p] : [];
  });
}

/** Each item a source file declares: a `name = "..."` starts one; the internal name, lookups, short name and tech base that follow are its. A name
 * set any other way (the structure and armor types: `name = EquipmentType.getStructureTypeName(...)`) starts an item we cannot name, whose lookups are
 * skipped: they are not the item before it. */
function entriesOf(text: string, constants: ReadonlyMap<string, string>): Entry[] {
  const out: Entry[] = [];
  let at: Entry | undefined;
  // setInternalName takes a literal, the item's own name (misc.name), or a string constant of another class
  // (EquipmentTypeLookup.SALVAGE_ARM), read from the sources.
  const token =
    /(?:\b(?:this|misc|ammo|weapon|\w+)\.)?\bname\s*=\s*(?:"([^"]*)"|(?!")(\S))|setInternalName\(\s*(?:"([^"]*)"|((?:\w+\.)?name)|([A-Z]\w*\.[A-Z][A-Z0-9_]*))\s*\)|addLookupName\(\s*"([^"]*)"\s*\)|shortName\s*=\s*"([^"]*)"|TechBase\.(IS|CLAN|ALL)\b/g;
  for (const raw of text.matchAll(token)) {
    // Group 2 is the unnamed item's mark, group 5 a constant's name; the rest keep the numbering they had before them.
    if (raw[2] !== undefined) {
      at = undefined;
      continue;
    }
    if (raw[5] !== undefined) {
      const value = constants.get(raw[5]);
      if (at && value !== undefined) at.internal ??= value;
      continue;
    }
    const m = [raw[0], raw[1], raw[3], raw[4], raw[6], raw[7], raw[8]];
    if (m[1] !== undefined) {
      at = { name: m[1], lookups: [] };
      out.push(at);
    } else if (!at) continue;
    else if (m[2] !== undefined) at.internal ??= m[2];
    else if (m[3] !== undefined) at.internal ??= at.name;
    else if (m[4] !== undefined) at.lookups.push(m[4]);
    else if (m[5] !== undefined) at.short ??= m[5];
    else if (m[6] !== undefined) at.tech ??= m[6] as Entry["tech"];
  }
  return out;
}

const techsOf = (e: Entry): TechBase[] => {
  // One item can carry the other base's names among its lookups ("ISAngelECMSuite" also answers to "CLAngelECMSuite"): that base is its too.
  const named = new Set([e.internal, ...e.lookups].flatMap((n) => (n ? [spellings(n).tech] : [])));
  const own: TechBase | undefined =
    e.tech === "IS" ? "inner-sphere" : e.tech === "CLAN" ? "clan" : /^(CL|Clan)/.test(e.internal ?? "") ? "clan" : /^IS/.test(e.internal ?? "") ? "inner-sphere" : undefined;
  if (own === undefined) return ["inner-sphere", "clan"];
  const other: TechBase = own === "clan" ? "inner-sphere" : "clan";
  return named.has(other) ? [own, other] : [own];
};

function rowOf(e: Entry, tech: TechBase, catalog: Catalog): EquipmentRow | undefined {
  for (const n of [e.name, e.short, ...e.lookups, e.internal]) {
    if (!n) continue;
    // The hand-kept table of MegaMek's names comes first, as in the reader: its "Thumper" is the artillery piece, a record sheet's the cannon.
    const kept = spellings(n).names.map((s) => altRow("megamek", s, tech, catalog)).find((r) => r !== undefined);
    const row = kept ?? catalog.match(n, tech) ?? matchSpelling(n, tech, catalog);
    if (row) return row;
  }
  return undefined;
}

describe.runIf(src !== undefined)("MegaMek's equipment names", () => {
  it("writes data/megamek-names.ts", async () => {
    const catalog = await loadCatalog();
    const root = src ?? "";
    const files = [...javaFiles(join(root, "weapons")), ...javaFiles(join(root, "equipment"))];
    /** Names our reader does not match by itself, to the row they are. */
    const aliases = new Map<string, string>();
    /** The internal name MegaMek writes for a row, the first entry naming it. */
    const written = new Map<string, string>();
    let entries = 0;
    let tied = 0;
    /** Every name MegaMek has for a row: the one written is the one its unit files use most (MM_DATA), else the first internal name. */
    const candidates = new Map<string, string[]>();
    // Every string constant in the sources, as "Class.NAME" (a class is its file's name).
    const constants = new Map<string, string>();
    for (const file of javaFiles(root)) {
      const cls = (file.split(/[\\/]/).pop() ?? "").replace(/\.java$/, "");
      for (const c of readFileSync(file, "utf8").matchAll(/static\s+final\s+String\s+([A-Z][A-Z0-9_]*)\s*=\s*"([^"]*)"\s*;/g)) constants.set(`${cls}.${c[1] ?? ""}`, c[2] ?? "");
    }
    for (const file of files) {
      const ammoFile = /AmmoType\.java$/.test(file);
      // A battle armor or infantry item ("ISBAMediumLaser") may read as our row, but a 'Mech file must never be written with its name.
      const baFile = /[\\/]weapons[\\/]battleArmor[\\/]/i.test(file);
      const infantryFile = /[\\/]weapons[\\/]infantry[\\/]/i.test(file);
      for (const e of entriesOf(readFileSync(file, "utf8"), constants)) {
        entries += 1;
        for (const tech of techsOf(e)) {
          const row = rowOf(e, tech, catalog);
          // An ammunition entry is an ammunition row and nothing else is ("iNarc Pods" is the launcher's ammunition, not the launcher).
          if (!row || (row.kind === "ammunition") !== ammoFile) continue;
          tied += 1;
          // A trooper's item names only a row a 'Mech cannot mount, and a battle armor item only one battle armor can: the infantry light
          // machine gun is written "Machine Gun (Light)", not the battle armor's "ISBALightMachineGun".
          const ba = baFile || /^(IS|CL|Clan)?\s*BA[A-Z]/.test(e.internal ?? "");
          const mechRow = row.infantry === undefined && (row.units === undefined || row.units.includes("mech"));
          const allowed = !(ba || infantryFile) || (!mechRow && (!ba || (row.units ?? []).includes("battlearmor")));
          if (e.internal && allowed) candidates.set(row.id, [...(candidates.get(row.id) ?? []), e.internal, ...e.lookups]);
          for (const n of [e.internal, e.name, ...e.lookups]) {
            if (!n || matchSpelling(n, tech, catalog)?.id === row.id) continue;
            const key = `${tech}|${n}`;
            if (!aliases.has(key)) aliases.set(key, row.id);
          }
        }
      }
    }
    // How often each slot line appears in MegaMek's own 'Mech files, marks taken off: the names written are for 'Mech files.
    const used = new Map<string, number>();
    const data = process.env["MM_DATA"];
    if (data) {
      const unitFiles = (dir: string): string[] =>
        readdirSync(dir).flatMap((n) => {
          const p = join(dir, n);
          return statSync(p).isDirectory() ? unitFiles(p) : /\.mtf$/i.test(n) ? [p] : [];
        });
      for (const f of unitFiles(join(data, "data", "mekfiles"))) {
        for (const raw of readFileSync(f, "utf8").split(/\r?\n/)) {
          const line = raw.replace(/\s*\((?:R|T|OMNIPOD|ARMORED)\)/gi, "").replace(/:.*$/, "").trim();
          if (line) used.set(line, (used.get(line) ?? 0) + 1);
        }
      }
    }
    for (const [id, all] of candidates) {
      // A name that says the row's own tech base (ISxxx, CLxxx) reads back right on any unit; a bare one only where that base is the unit's.
      const tech = catalog.byId(id)?.techBase;
      const prefixed = all.filter((n) => spellings(n).tech === tech);
      const names = prefixed.length > 0 ? prefixed : all;
      const best = [...names].sort((a, b) => (used.get(b) ?? 0) - (used.get(a) ?? 0))[0];
      if (best) written.set(id, (used.get(best) ?? 0) > 0 ? best : (names[0] ?? best));
    }
    // A name MegaMek's sources build in code (the ATM's ammunition, the Arrow IV) is in none of its literals, so a row may have no MegaMek name at all:
    // the line its own 'Mech files use most for the row is written, one with a tech prefix first (it reads back right on a unit of either base).
    let learned = 0;
    const prefixFirst = (line: string) => (spellings(line).tech === undefined ? 1 : 0);
    for (const [line, count] of [...used].sort((a, b) => prefixFirst(a[0]) - prefixFirst(b[0]) || b[1] - a[1])) {
      if (count === 0 || line.includes(":") || line.includes(",") || line.includes("|")) continue;
      const said = spellings(line).tech;
      for (const tech of said ? [said] : (["inner-sphere", "clan"] as const)) {
        const row =
          spellings(line).names.map((s) => altRow("megamek", s, tech, catalog)).find((r) => r !== undefined) ?? matchSpelling(line, tech, catalog) ?? catalog.byId(aliases.get(`${tech}|${line}`) ?? "");
        if (!row || row.techBase !== tech || written.has(row.id)) continue;
        written.set(row.id, line);
        learned += 1;
      }
    }
    const q = (s: string) => JSON.stringify(s);
    const lines = [
      "// Generated by rules/megamek/generate-names.test.ts from MegaMek's equipment sources; do not edit by hand. MegaMek's names for items",
      "// (internal and lookup names) that our reader does not match by itself, and the internal name MegaMek writes for each of our rows.",
      `// ${String(entries)} items read, ${String(tied)} tied to a row; ${String(learned)} written names learned from MegaMek's own 'Mech files.`,
      "",
      "/** `<tech>|<MegaMek name>` to our catalog id; tech is inner-sphere or clan. */",
      "export const MEGAMEK_ALIASES: Readonly<Record<string, string>> = {",
      ...[...aliases].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `  ${q(k)}: ${q(v)},`),
      "};",
      "",
      "/** Our catalog id to the internal name MegaMek writes in a unit file. */",
      "export const MEGAMEK_INTERNAL: Readonly<Record<string, string>> = {",
      ...[...written].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `  ${q(k)}: ${q(v)},`),
      "};",
      "",
    ];
    writeFileSync(join(__dirname, "..", "..", "data", "megamek-names.ts"), lines.join("\n"));
  }, 600_000);
});
