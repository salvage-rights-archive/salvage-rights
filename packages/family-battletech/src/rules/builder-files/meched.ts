// The files of MechEd, a Unix program of 1994 (not the DOS program of the same name): text, one thing to a line, with comment lines that start with "#". In order the name, the kinds of
// structure, heat sinks, armor and engine, the heat sinks beyond the engine's ten, the speed, the tons, the marks added up, eleven armor numbers, and then an item to a line, its
// location first. The order is the one the program saves in; the names are those of its lists, which a player could add to.
import type { Catalog } from "../catalog";
import { tell } from "./mech";
import type { BuilderMech, Tech } from "./mech";
import { MASC_NOTE, armOf, feeding, readPlain } from "./plain";
import type { ArmorPlace, PlainItem } from "./plain";
import { sheetName } from "./text-sheet";

const HEAD = /^\s*# Mech name\r?\n[^\n]*\n# Mech chasis\r?\n/;
const ARMOR: readonly ArmorPlace[] = ["HD", "LL", "RL", "LA", "RA", "CT", "RT", "LT", "RTR", "LTR", "CTR"];
/** The marks, each a power of two. */
const [MASC, LAM, CLAN_MASC, , LOWER, HANDS, MYOMER, CASE] = [1, 2, 4, 8, 16, 32, 64, 128] as const;
const ENGINE_SINKS = 10;

/** Its names that are not ours; a "C" behind a name is the Clans', which `itemOf` takes off first. */
const NAMES: readonly [RegExp, string][] = [
  [/^ER (large|medium|small)$/i, "ER $1 Laser"],
  [/^(?:large) pulse$/i, "Large Pulse Laser"],
  [/^(?:med|medium) pulse$/i, "Medium Pulse Laser"],
  [/^(?:sml|small) pulse$/i, "Small Pulse Laser"],
  [/^(?:ams|Anti-Missle)$/i, "Anti-Missile System"],
  [/^Laser AMS Gun$/i, "Laser Anti-Missile System"],
  [/^gauss rifle$/i, "Gauss Rifle"],
  [/^LB (\d+)-X$/i, "LB $1-X AC"],
  [/^(?:machine gun|MG)$/i, "Machine Gun"],
  [/^Ultra (?:AC)?(\d+)$/i, "Ultra AC/$1"],
  [/^Caseless AC-(\d+)$/i, "Caseless AC/$1"],
  [/^HV AC-(\d+)$/i, "Hyper-Velocity AC/$1"],
  [/^AC-(\d+)$/i, "Autocannon/$1"],
  [/^Mech Mortar (\d)$/i, "'Mech Mortar/$1"],
  [/^ELRM-(\d+)$/i, "Extended LRM $1"],
  [/^([LS]RM)-(\d+)$/i, "$1 $2"],
  [/^Streak (\d)$/i, "Streak SRM $1"],
  [/^Narc$/i, "Narc Missile Beacon"],
  [/^Beagle Probe$/i, "Beagle Active Probe"],
  [/^Guardian ECM$/i, "Guardian ECM Suite"],
  [/^Watchdog$/i, "Watchdog CEWS"],
  [/^Bloodhound$/i, "Bloodhound Active Probe"],
  [/^Case$/i, "CASE"],
  [/^Flamer Vehicle$/i, "Vehicle Flamer"],
  [/^(Long Tom|Sniper|Thumper)$/i, "$1 Artillery"],
  [/^Command (?:Head|CT)$/i, "Cockpit Command Console"],
  [/^Coolant Sys$/i, "Coolant System"],
];
/** What its ammunition is for, by the short names it has there; the shots behind the name are the ton's. */
const LOADS: readonly [RegExp, string][] = [
  [/^MG 100$/i, "1/2 ton Machine Gun"],
  [/^MG 200$/i, "Machine Gun"],
  [/^AC(\d+) \d+$/i, "Autocannon/$1"],
  [/^HV(\d+) \d+$/i, "Hyper-Velocity AC/$1"],
  [/^HV \d+$/i, "Hyper-Velocity AC/10"],
  [/^CLess (\d+) \d+$/i, "Caseless AC/$1"],
  [/^Mortar(\d) \d+$/i, "'Mech Mortar/$1"],
  [/^ELRM-15 4$/i, "Extended LRM 20"],
  [/^ELRM-(\d+) \d+$/i, "Extended LRM $1"],
  [/^([LS]RM)-(\d+) \d+$/i, "$1 $2"],
  [/^(Thunderbolt)-(\d+) \d+$/i, "$1 $2"],
  [/^NarcPods \d+$/i, "Narc Missile Beacon"],
  [/^(?:AMS C|IS Ams) \d+$/i, "Anti-Missile System"],
  [/^Flamer \d+$/i, "Vehicle Flamer"],
  [/^Gauss \d+$/i, "Gauss Rifle"],
  [/^Longtom \d+$/i, "Long Tom Artillery"],
  [/^(Sniper|Thumper) \d+$/i, "$1 Artillery"],
  [/^Arrow IV \d+$/i, "Arrow IV"],
];
const capital = (name: string): string => name.replace(/\b(large|medium|small)\b/g, (word) => word.charAt(0).toUpperCase() + word.slice(1));
/** Its dead-fire missiles are read as the usual ones. */
const DEAD_FIRE = /^(?:Ammo )?([LS])R DFM-(\d+)/;

interface Named {
  name: string;
  side?: Tech;
}
/** One of its items by our name, and whose it is where its own says so. */
function itemOf(raw: string): Named {
  const text = raw.replace(/\s+/g, " ").trim();
  const clan = / C$/.test(text) || /^Ammo AMS C\b/i.test(text);
  const inner = /^IS\b| IS$|^Ammo IS\b/i.test(text);
  const side = clan ? { side: "clan" as const } : inner ? { side: "inner-sphere" as const } : {};
  const find = (table: readonly [RegExp, string][], name: string): string | undefined => {
    const row = table.find(([pattern]) => pattern.test(name));
    return row && capital(name.replace(row[0], row[1]));
  };
  const load = /^Ammo (.+)$/i.exec(text)?.[1];
  if (load !== undefined) return { name: `${find(LOADS, load) ?? load} Ammo`, ...side };
  const bare = text.replace(/ C$/, "").replace(/^IS /i, "").replace(/ IS$/i, "");
  // The Clans' probe has a name of its own.
  return { name: clan && /^Active Probe$/i.test(bare) ? "Active Probe" : (find(NAMES, bare) ?? capital(bare.replace(/^flamer$/i, "Flamer"))), ...side };
}

export const isMechEd = (head: string): boolean => HEAD.test(head);

export function readMechEd(text: string, catalog: Catalog): BuilderMech {
  const lines = text.split(/\r?\n/).filter((line) => line !== "" && !line.startsWith("#"));
  const line = (i: number): string => (lines[i] ?? "").trim();
  const number = (i: number): number => {
    if (!/^\d+$/.test(line(i))) throw new RangeError("no number");
    return Number(line(i));
  };
  const [structure, sinks, armor, engine] = [line(1), line(2), line(3), line(4)];
  const [extra, walk, tons, marks] = [number(5), number(6), number(7), number(8)];
  const points = Object.fromEntries(ARMOR.map((place, i) => [place, number(9 + i)])) as Record<ArmorPlace, number>;
  const read = lines.slice(9 + ARMOR.length).flatMap((row) => {
    const m = /^(HD|CT|RT|LT|RA|LA|RL|LL) (.+)$/.exec(row);
    return m ? [{ at: m[1] ?? "CT", raw: m[2] ?? "" }] : [];
  });
  const dead = read.some((one) => DEAD_FIRE.test(one.raw));
  const items = read.map(({ at, raw }) => ({ at, ...itemOf(raw.replace(/([LS])R DFM-/, "$1RM-")) }));
  // The parts say whose the design is; one of plain parts goes by its weapons.
  const parts = `${structure}|${sinks}|${armor}|${engine}`;
  const count = (side: Tech): number => items.filter((one) => one.side === side).length;
  const clan = /clan/i.test(parts) || (!/inner sphere/i.test(parts) && ((marks & CLAN_MASC) !== 0 || count("clan") > count("inner-sphere")));
  const own: PlainItem[] = feeding(items);
  const arms = armOf((marks & LOWER) !== 0, (marks & HANDS) !== 0);
  const mech = readPlain(
    {
      tool: "MechEd",
      ...sheetName(line(0)),
      tons,
      walk,
      clan,
      body: marks & LAM ? "LAM" : "Biped",
      endo: /endo/i.test(structure),
      xl: /\bXL\b/i.test(engine),
      ferro: /^ferro/i.test(armor),
      sinks: ENGINE_SINKS + extra,
      double: /double/i.test(sinks),
      masc: (marks & (MASC | CLAN_MASC)) !== 0,
      myomer: (marks & MYOMER) !== 0,
      arms: { L: arms, R: arms },
      armor: points,
      items: own,
    },
    catalog,
  );
  if (marks & (MASC | CLAN_MASC)) tell(mech, MASC_NOTE);
  if (marks & CASE && !items.some((one) => one.name === "CASE")) tell(mech, "The file says the design has CASE but not where. Add it in the editor.");
  for (const [part, usual] of [[structure, /^(?:standard|.*endo)/i], [armor, /^(?:standard|ferro)/i], [engine, /^(?:standard|.*\bXL\b)/i], [sinks, /^(?:standard|.*double)/i]] as const)
    if (!usual.test(part)) tell(mech, `The file has "${part}", which we read as the standard kind. Choose the right one in the editor.`);
  if (dead) tell(mech, "The file has dead-fire missiles. We read the usual kind; choose the special one in the editor.");
  return mech;
}
