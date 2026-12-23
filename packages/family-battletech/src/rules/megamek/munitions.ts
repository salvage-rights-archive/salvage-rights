// Special munitions in MegaMek's files. A ton of a special munition carries the shots of the standard ammunition of the launcher it is loaded for
// (Total Warfare p. 140), so the catalog has one row for the munition whatever the launcher (Artemis-capable rounds, ER ATM rounds, shaped-charge
// mortar rounds). MegaMek has one item for each launcher size instead ("IS Ammo LRM-15 Artemis-capable", "Clan Ammo ATM-12 ER", "Clan Ammo SC
// Mortar-8"). Reading, the line's launcher gives the bin's `loadedAs` (the standard ammunition row it stands for); writing, `loadedAs`, or else
// the one launcher on the unit the munition fits, gives the name back.
import { MUNITION_WORDS } from "../../data/alt-names";
import { MEGAMEK_ALIASES, MEGAMEK_INTERNAL } from "../../data/megamek-names";
import type { Catalog, EquipmentRow } from "../catalog";
import { megamekName } from "./names";

/** The launcher families a MegaMek ammunition name can name, the stem of their standard ammunition rows (`ammo-<stem>-<size>-<is|clan>`), and the words
 * that tell them apart in a name. More particular families come first. `mode`: the multi-missile launcher, whose rows are by mode as well. */
const FAMILIES: { feed: string; stem: string; word: RegExp; not?: RegExp; mode?: true }[] = [
  { feed: "lrm", stem: "enhanced-lrm", word: /enhanced\s*lrm|\bnlrm/i },
  { feed: "lrm", stem: "improved-lrm", word: /improved\s*lrm/i },
  { feed: "lrm", stem: "lrt", word: /lr\s*torpedo|\blrt\b/i },
  { feed: "srm", stem: "srt", word: /sr\s*torpedo|\bsrt\b/i },
  { feed: "mml", stem: "mml", word: /mml/i, mode: true },
  { feed: "lrm", stem: "lrm", word: /lrm/i, not: /enhanced|improved|mml|torpedo/i },
  { feed: "srm", stem: "srm", word: /srm/i, not: /mml|streak|torpedo/i },
  // The iATM fires the ATM's ER and HE rounds (IO:AE p. 59): "Clan Ammo iATM-6 ER" is an ER round loaded as the iATM's ammunition.
  { feed: "atm", stem: "improved-atm", word: /iatm|improved\s*atm/i },
  { feed: "atm", stem: "atm", word: /atm/i, not: /iatm|improved\s*atm/i },
  { feed: "mortar", stem: "mech-mortar", word: /mortar/i },
];

const sideOf = (row: EquipmentRow) => (row.techBase === "clan" ? "clan" : "is");
const numbers = (text: string) => (text.match(/\d+/g) ?? []).map(Number);

/** The family and size a standard ammunition row is for, and its mode on a multi-missile launcher. */
function standardParts(standardId: string): { family: (typeof FAMILIES)[number]; size: number; mode?: string } | undefined {
  for (const family of FAMILIES) {
    const match = new RegExp(`^ammo-${family.stem}-(\\d+)(?:-(lrm|srm))?-(is|clan)$`).exec(standardId);
    if (match) return { family, size: Number(match[1]), ...(match[2] ? { mode: match[2] } : {}) };
  }
  return undefined;
}

/** Whether a name names a family (its word, and none of the words of a near one). */
const names = (family: (typeof FAMILIES)[number], text: string) => family.word.test(text) && !(family.not?.test(text) ?? false);

/** The standard ammunition row a MegaMek line for a special munition stands for: the launcher family and size the line names, among the families
 * the munition feeds (any family, for a munition the catalog gives no `feeds`). Undefined for any other row, or a line that names no launcher. */
export function standardAmmoOf(line: string, row: EquipmentRow, catalog: Catalog): EquipmentRow | undefined {
  if (row.kind !== "ammunition" || row.shotsPerTon !== undefined || row.shots !== undefined) return undefined;
  const feeds: readonly string[] | undefined = row.feeds;
  for (const family of FAMILIES) {
    if ((feeds && !feeds.includes(family.feed)) || !names(family, line)) continue;
    const mode = family.mode ? (/srm/i.test(line.replace(/mml/gi, "")) ? "srm" : "lrm") : undefined;
    for (const size of numbers(line)) {
      const standard = catalog.byId(`ammo-${family.stem}-${String(size)}${mode ? `-${mode}` : ""}-${sideOf(row)}`);
      if (standard) return standard;
    }
  }
  return undefined;
}

/** The standard ammunition a bin of a special munition is loaded as: its own `loadedAs`, else the one standard ammunition of the launchers on the unit it
 * fits (none or several: undefined). */
export function loadedAsOf(mount: { loadedAs?: string }, row: EquipmentRow, record: { mounts: readonly { equipmentId: string | null }[] }, catalog: Catalog): EquipmentRow | undefined {
  if (mount.loadedAs !== undefined) return catalog.byId(mount.loadedAs);
  const feeds: readonly string[] | undefined = row.feeds;
  if (!feeds) return undefined;
  const found = new Map<string, EquipmentRow>();
  for (const m of record.mounts) {
    for (const family of FAMILIES) {
      if (!feeds.includes(family.feed)) continue;
      const match = new RegExp(`^${family.stem}-(\\d+)-(is|clan)$`).exec(m.equipmentId ?? "");
      if (!match) continue;
      for (const mode of family.mode ? ["-lrm", "-srm"] : [""]) {
        const standard = catalog.byId(`ammo-${family.stem}-${match[1] ?? ""}${mode}-${sideOf(row)}`);
        if (standard) found.set(standard.id, standard);
      }
    }
  }
  return found.size === 1 ? [...found.values()][0] : undefined;
}

/** The rounds a bin of a special munition holds: its tons of the standard ammunition it is loaded as (Total Warfare p. 140), fewer where the munition says so. */
export function loadedShots(row: EquipmentRow, standard: EquipmentRow | undefined, tons: number): number {
  return (standard?.shotsPerTon ?? 0) * tons * (row.shotsFactor ?? 1);
}

/** The name MegaMek writes for a bin of a special munition loaded as `standard`: the standard ammunition's name and the munition's word
 * (data/alt-names.ts `MUNITION_WORDS`), or MegaMek's own name for the munition that names the same launcher and size. Undefined when neither
 * fits. */
export function munitionName(row: EquipmentRow, standard: EquipmentRow): string | undefined {
  const stem = row.id.replace(/-(is|clan)$/, "");
  const word = MUNITION_WORDS.megamek.find((entry) => entry.id === row.id || entry.id === stem);
  const parts = standardParts(standard.id);
  if (word) {
    const tagged = word.clanTag === true && row.techBase === "clan" && !(parts && word.untagged?.includes(parts.family.stem));
    return `${megamekName(standard)}${tagged ? " (Clan)" : ""} ${word.word}`;
  }
  if (!parts) return undefined;
  const tech = row.techBase === "clan" ? "clan" : "inner-sphere";
  const own = MEGAMEK_INTERNAL[row.id];
  const candidates = [...(own ? [own] : []), ...Object.keys(MEGAMEK_ALIASES).filter((key) => key.startsWith(`${tech}|`) && MEGAMEK_ALIASES[key] === row.id).map((key) => key.slice(tech.length + 1))];
  // MegaMek's written form ("Clan Ammo SC Mortar-8") before its other spellings ("CLSCMortarAmmo8", "Shaped Charge Mortar 8 Ammo").
  const written = (name: string) => (/^(IS|Clan) Ammo /.test(name) ? 0 : 1);
  return candidates.filter((name) => names(parts.family, name) && numbers(name).includes(parts.size)).sort((a, b) => written(a) - written(b))[0];
}
