// A 'Mech's sheet as text: the statistics block the technical readouts print, which Heavy Metal Pro, The Drawing Board and RemLab wrote too and players typed by hand
// on their pages and in the newsgroups (some saved it as .mch). It names each item's location but no slot, so the design is packed (./pack.ts). A saved web page is read
// as its text; one that gives every table cell a line of its own is joined back into rows first.
import { INTERNAL_STRUCTURE } from "../../data/chassis";
import type { Catalog, EquipmentRow } from "../catalog";
import { ARM_HEAVY } from "../checks";
import { fixed, tell } from "./mech";
import type { BuilderLocation, BuilderMech, Cell, Tech } from "./mech";
import { LIMBS_AND_SIDES, LIMBS_FIRST, PLACES, packer } from "./pack";
import { ours, rowFinder, slotCounter } from "./skunkworks";

const QUAD_LEGS: Record<string, BuilderLocation> = { FLL: "LA", LFL: "LA", FRL: "RA", RFL: "RA", RLL: "LL", LRL: "LL", RRL: "RL" };
const LOC = "(?:FLL|LFL|FRL|RFL|RLL|LRL|RRL|HD|CT|LT|RT|LA|RA|LL|RL|H)";
const NUMBER = String.raw`(?:[\d.,]+(?:[-\/][\d.,]+)*(?:\/[a-z]{1,3})?|[-*\u2013\u2014]{1,2}|N\/A)`;
/** A line that is only a table's cell: a location or a number. */
const BARE = new RegExp(String.raw`^(?:${LOC}(?: ?\((?:R|Rear)\))?|(?:${LOC}(?: ?\((?:R|Rear)\))?\s+)?${NUMBER}(?:\s+${NUMBER})*|\d* ?[([]\d+[)\]](?:\s+${NUMBER})*)$`);
const RULE = /^[-=_*~.\u2013\u2014 ]{3,}$/;
const WORDS: [RegExp, string][] = [
  [/\b(?:Front Left|Left Front) Leg\b/gi, "FLL"],
  [/\b(?:Front Right|Right Front) Leg\b/gi, "FRL"],
  [/\b(?:Rear Left|Left Rear) Leg\b/gi, "RLL"],
  [/\b(?:Rear Right|Right Rear) Leg\b/gi, "RRL"],
  [/\bCent(?:er|re) Torso\b/gi, "CT"],
  [/\bLeft (Arm|Torso|Leg)\b/gi, "L$1"],
  [/\bRight (Arm|Torso|Leg)\b/gi, "R$1"],
];
/** Location words as the short forms, in a weapon's row. */
const shortened = (line: string): string => WORDS.reduce((text, [from, to]) => text.replace(from, to), line).replace(/\b([LR])(Arm|Torso|Leg)\b/gi, (_, side: string, part: string) => `${side.toUpperCase()}${part.charAt(0).toUpperCase()}`);

const STATS = /^Int(?:ernal|\.)?\s*Struct(?:ure|\.)?\s*:?/i;
const ARMOR = /^(?:Total )?Armou?r(?: Factor|:.*\d+ pts)/i;
const WEAPONS = /^Weapons?(?:\s*(?:and|&|\/|,)\s*)(?:Ammo(?:unition|s)?|Ammunition|Equipment)/i;
const END = /^(?:\*{3} ?END|TOTALS?\b|Combat Value|CV\b|BattleForce|Specials|Alternate |Configuration:|Created|Sent by|Crits (?:&|and)|Calculated|User Reviews|Overview|Capabilities|Deployment|Battle History|Variants?\b|Notable|Notes?\b|Battle Value|BV\d?\b|B\.V\.|Cost\b|Source|Designer|Heat:|Type(?:\/Model)?\s*:|Description)/i;
const LABEL = /^[A-Z][\w .&/',-]{1,40}:$/;
/** A line with a label of its own, "Type: Kat": it does not finish the empty label above it. */
const LABELLED = /^[A-Z][\w .&/',-]{1,40}:(?: |$)/;

/** A sheet's bytes as text: today's pages are UTF-8, the old files Windows'. */
export function sheetText(data: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(data);
  } catch {
    return new TextDecoder("windows-1252").decode(data);
  }
}

const PAGE = /<(?:html|body|table|pre|br|p)\b/i;
/** A page or a text as its lines, with a table's cells joined into rows. */
export function sheetLines(text: string): string[] {
  const lines = linesOf(text);
  // Word broke the lines of its web pages anywhere, also inside a row. A browser takes such a break for a space; so do we where the page gives no sheet as it stands.
  if (!PAGE.test(text) || /<pre\b/i.test(text) || starts(lines).length > 0) return lines;
  const joined = linesOf(text.replace(/\s*[\r\n]+\s*/g, " ").replace(/<(?=(?:p|div|table|h\d|ul|ol|li|hr)\b)/gi, "<br><"));
  return starts(joined).length > 0 ? joined : lines;
}
function linesOf(text: string): string[] {
  const plain = PAGE.test(text)
    ? text
        .replace(/<(script|style|head)\b[\s\S]*?<\/\1>/gi, " ")
        .replace(/<\/t[dh]>/gi, " ")
        .replace(/<(?:br|\/p|\/tr|\/div|\/h\d|\/li|\/pre)\b[^>]*>/gi, "\n")
        .replace(/<[^>]+>/g, "")
    : text;
  const lines = plain
    .replace(/&nbsp;|\u00a0/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&[lr]squo;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\u2019/g, "'")
    .replace(/\u00b3|&sup3;|&#0*179;/g, "3")
    .split(/\r\n?|\n/)
    .map((line) => line.replace(/[|\t]/g, " ").replace(new RegExp(String.raw`\)(?=${LOC}\b)`), ") ").replace(/\s+/g, " ").trim());
  const out: string[] = [];
  for (const line of lines) {
    const last = out.at(-1);
    if (line === "") continue;
    const open = last !== undefined && /\([^)]*Loc[^)]*$/i.test(last);
    if (last !== undefined && !RULE.test(line) && !RULE.test(last) && (open || BARE.test(line) || (LABEL.test(last) && !LABELLED.test(line)))) out[out.length - 1] = `${last} ${line}`;
    else out.push(line);
  }
  return out;
}

/** Where each sheet of a text begins: its internal structure line, with an armor line and a weapons table after it. */
function starts(lines: string[]): number[] {
  return lines.flatMap((line, i) => {
    if (!STATS.test(line)) return [];
    const near = lines.slice(i + 1, i + 60);
    const next = near.findIndex((one) => STATS.test(one) && !/armou?r|value/i.test(one));
    const block = next < 0 ? near : near.slice(0, next);
    return block.some((one) => ARMOR.test(one)) && block.some((one) => WEAPONS.test(one)) && block.some((one) => /^Walking/i.test(one)) ? [i] : [];
  });
}
/** A line of a table's column titles. */
const HEADING = /^(?:(?:type|name|item|loc(?:ation)?\.?|heat|ammo|shots|dam(?:age)?\.?|min|[smle]|short|med(?:ium)?|long|crit(?:ical)?s?\.?|slots|mass|tonnage|tons?|weight)[ :]*)+$/i;
const FIXED_PARTS = /^Fixed (?:Equipment )?.*Spaces? Remaining/i;
const LAYOUT = /^(?:(Fixed|Base|Primary|Prime|Alternate|Alpha|Bravo|Charlie|Delta|Echo|Foxtrot|Golf|Hotel|(?!Weapons?\b|Standard\b|Omni|Pod\b|'?Mech\b|Tech)[a-z]{3,12}) )?Config(?:uration)?\b[ :]*(\w{0,12})$/i;
/** "Fixed Equipment Spaces Remaining": what the base has where, one line for each part, as the readouts print it. Its jump jets and heat sinks as lines the table's reader knows. */
function fixedParts(body: string[]): string[] {
  const from = body.findIndex((line) => FIXED_PARTS.test(line));
  if (from < 0) return [];
  const found: Record<"Jump Jet" | "Heat Sink", string[]> = { "Jump Jet": [], "Heat Sink": [] };
  let at = "";
  for (const raw of body.slice(from + 1)) {
    if (LAYOUT.test(raw) || WEAPONS.test(raw) || END.test(raw)) break;
    const line = shortened(raw).replace(/^Head\b/i, "HD");
    at = new RegExp(`^(${LOC})\\b`).exec(line)?.[1] ?? at;
    const part = /(?:^|\s)(\d+)? ?(?:Double |Single )?(Jump Jet|Heat Sink)s?\b/i.exec(line.replace(new RegExp(`^${LOC}\\b`), ""));
    if (part && at !== "") found[/jump/i.test(part[2] ?? "") ? "Jump Jet" : "Heat Sink"].push(`${part[1] ?? "1"} ${at}`);
  }
  return Object.entries(found).flatMap(([what, places]) => (places.length > 0 ? [`(${what} Loc: ${places.join(", ")})`] : []));
}
/** How many actuators each arm of the base has, by the free slots that table gives it. Nothing for an arm with other gear of the base in it, whose slots we cannot tell apart. */
function fixedArms(body: string[]): Partial<Record<BuilderLocation, number>> {
  const from = body.findIndex((line) => FIXED_PARTS.test(line));
  const after = from < 0 ? [] : body.slice(from + 1);
  const end = after.findIndex((line) => LAYOUT.test(line) || WEAPONS.test(line) || END.test(line));
  const lines = (end < 0 ? after : after.slice(0, end)).map(shortened);
  // Seven lines of a Clan base's endo steel are its seven slots; fewer lines do not say how many slots each has.
  const single = lines.filter((line) => /endo/i.test(line)).length === 7;
  return Object.fromEntries(
    (["LA", "RA"] as const).flatMap((loc) => {
      const m = new RegExp(String.raw`^${loc}( Endo[- ]?Steel)? (\d+)$`, "i").exec(lines.find((line) => line.startsWith(`${loc} `)) ?? "");
      const count = m && (!m[1] || single) ? 12 - Number(m[2]) - (m[1] ? 1 : 0) : 0;
      return count >= 2 && count <= 4 ? [[loc, count]] : [];
    }),
  );
}
/**
 * A layout's rows as Heavy Metal Pro's web pages have them, one row for each thing in a place. Its heat sinks and jump jets stand in lines of their own, with the base's
 * among them; those are the base's, and what is over is the layout's.
 */
function podRows(block: string[], base: string[]): string[] {
  const placed = (lines: string[], what: RegExp): [BuilderLocation, number][] => lines.flatMap((line) => (what.test(line) ? spots(line) : []));
  const own = (what: RegExp, row: string): string[] => {
    const left = placed(base, what);
    return placed(block, what).flatMap(([loc, count]) => {
      const mine = left.filter(([at]) => at === loc).reduce((sum, [, n]) => sum + n, 0);
      return Array<string>(Math.max(0, count - mine)).fill(row.replace("@", loc === "HD" ? "HD" : loc));
    });
  };
  const from = block.findIndex((line) => WEAPONS.test(line));
  const all = block.slice(from + 1);
  const end = all.findIndex((line) => END.test(line));
  const rows: string[] = [];
  let last = "";
  for (const line of end < 0 ? all : all.slice(0, end)) {
    const short = shortened(line);
    const cased = new RegExp(String.raw`^CASE Equipment:? (${LOC}(?:[/, ]+${LOC})*)`).exec(short);
    if (/^\(Ammo Loc/i.test(short)) for (const [loc, tons] of spots(short)) rows.push(`Ammo (${last}) ${loc} ${String(tons)} ${String(tons)}`);
    else if (cased) rows.push(...(cased[1] ?? "").split(/[/, ]+/).map((loc) => `CASE ${loc} 1 0.5`));
    else if (!HEADING.test(short) && !/^\((?:Jump Jet|Heat Sink) Loc/i.test(short) && (!JETS.test(short) || ROW.test(short))) {
      last = ROW.exec(short)?.[2] ?? last;
      rows.push(line);
    }
  }
  const jet = block.some((line) => /improved jump jet/i.test(line)) ? "Improved Jump Jet" : "Jump Jet";
  return [...rows, ...own(/^\(Heat Sink Loc/i, "Heat Sink @ 1 1"), ...own(/^\(Jump Jet Loc/i, `${jet} @ 1 1`)];
}
interface Layouts {
  /** The lines before the first weapons table. */
  head: string[];
  /** The rows every layout has, and each layout's own. */
  fixed: string[];
  /** How many actuators each arm has, where the sheet's free slots say it. */
  arms: Partial<Record<BuilderLocation, number>>;
  of: { name: string; rows: string[] }[];
}
/** An OmniMech's sheet with a weapons table for the base and one for each layout, as The Drawing Board and BattleMech Designer wrote their pages. Undefined for any other. */
function layoutsOf(lines: string[], start: number): Layouts | undefined {
  const next = starts(lines)[1];
  const body = lines.slice(start, next);
  const headed = body.some((line, i) => LAYOUT.test(line) && WEAPONS.test(body[i + 1] ?? ""));
  const titles = body.flatMap((line, i) => {
    const m = LAYOUT.exec(line);
    // Each title has a weapons table of its own under it; the readouts' one table with titles between its rows is another matter.
    if (!m) return [];
    const under = body.slice(i + 1, i + 9);
    const other = under.findIndex((one) => LAYOUT.test(one));
    const table = (other < 0 ? under : under.slice(0, other)).findIndex((one) => WEAPONS.test(one));
    // Heavy Metal Pro has the layout's heat sinks between the title and the table.
    const known = table >= 0 && (table < 3 || under.slice(0, table).some((one) => /^Heat Sinks:/i.test(one)));
    if (!known && !(headed && table < 0 && ROW.test(shortened(body[i + 1] ?? "")))) return [];
    const word = m[1] ?? "";
    return [{ i, fixed: /^(?:fixed|base)/i.test(word), name: /^prim/i.test(word) ? "Prime" : /^(?:alternate|fixed|base|)$/i.test(word) ? (m[2] ?? "") : word }];
  });
  if (!titles.some((title) => !title.fixed)) return undefined;
  const table = body.findIndex((line) => WEAPONS.test(line));
  const tables = titles.map((title, n) => {
    const under = body.slice(title.i + 1, titles[n + 1]?.i).findIndex((line) => WEAPONS.test(line));
    const from = under < 0 ? title.i : title.i + 1 + under;
    const part = body.slice(title.i + 1, titles[n + 1]?.i);
    if (part.slice(0, from - title.i).some((line) => /^Heat Sinks:/i.test(line))) return { ...title, rows: podRows(part, body.slice(0, titles[0]?.i)) };
    const rows = body.slice(from + 1, titles[n + 1]?.i);
    const end = rows.findIndex((line) => END.test(line));
    return { ...title, rows: end < 0 ? rows : rows.slice(0, end) };
  });
  const first = titles[0]?.i ?? 0;
  // The free slots of each location, "Right Arm 10", are not its armor.
  const spaces = body.findIndex((line) => FIXED_PARTS.test(line));
  // A base with a table of its own has its totals under it.
  const own = table < first ? body.slice(table + 1, first) : [];
  const total = own.findIndex((line) => END.test(line));
  return {
    head: [...lines.slice(0, start), ...body.slice(0, Math.min(first, table, spaces < 0 ? first : spaces)), body[table] ?? ""],
    fixed: [...fixedParts(body.slice(0, first)), ...(total < 0 ? own : own.slice(0, total)), ...tables.filter((one) => one.fixed).flatMap((one) => one.rows)],
    arms: fixedArms(body.slice(0, first)),
    of: tables.filter((one) => !one.fixed).map(({ name, rows }) => ({ name, rows })),
  };
}
/** The layouts of an OmniMech's sheet that has a table for each; none for any other sheet. */
export function sheetLayouts(text: string): string[] {
  const lines = sheetLines(text);
  const start = starts(lines)[0];
  return start === undefined ? [] : (layoutsOf(lines, start)?.of.map((one) => one.name) ?? []);
}
/** How many 'Mech sheets a text holds. */
export const sheetsIn = (text: string): number => starts(sheetLines(text)).length;

const SPELLINGS: [RegExp, string][] = [
  [/^\[Pod\] ?/i, ""],
  [/^[*\u00a7/]+|[ *]+$/g, ""],
  [/^Guass\b/, "Gauss"],
  [/^Laser \((\w+)\)$/, "$1 Laser"],
  [/\bLas\.?$/i, "Laser"],
  [/^(ER )?([SML])\.? ?Pulse$/, "$1$2. Pulse Laser"],
  [/^C\(3\)/, "C3"],
  [/^Ultra[ -]?(\d+)$/, "Ultra AC/$1"],
  [/^Targ(?:\.|et)? Comp(?:\.|uter)?$/, "Targeting Computer"],
  [/^(?:Lt|Light)\. ?/, "Light "],
  [/^(?:Hvy|Heavy)\. ?/, "Heavy "],
  [/^(ER )?L\.? (?=(?:Pulse )?Laser)/, "$1Large "],
  [/^(ER )?M\.? (?=(?:Pulse )?Laser)/, "$1Medium "],
  [/^(ER )?S\.? (?=(?:Pulse )?Laser)/, "$1Small "],
  [/^(Small|Medium|Large) ER Laser/, "ER $1 Laser"],
  [/(\d(?:-X)?(?: AC)?)s$/, "$1"],
  [/^Adv\. ?Tact\. ?Msl\.? ?(\d*)$/, "ATM $1"],
  [/^SRM Streak$/, "Streak SRM"],
  [/^(?:AC )?ultra$/i, "Ultra AC"],
  [/^([SL]RM|SRT|LRT)[ -]?(\d+) Streak$/, "Streak $1 $2"],
  [/^(?:AC|Autocannon)[ /-]?(\d+) Ultra$/, "Ultra AC/$1"],
  [/^LB-?X?[ /-]?(\d+)(?:-?X)?(?: ?AC)?$/, "LB $1-X AC"],
  [/\b(Laser|PPC|Gun|Rifle|Flamer|Launcher|Cannon|Pod|Hatchet)s\b/, "$1"],
  [/\bMed(?:\.|ium)?(?= )/, "Medium"],
  [/\bLg\.?(?= )/, "Large"],
  [/\bSm\.?(?= )/, "Small"],
  [/^Extended Range\b/, "ER"],
  [/^E\.R\. /, "ER "],
  [/^ER (Small|Medium|Large) Pulse(?: Laser)?$/, "ER Pulse Laser, $1"],
  [/^(Small|Medium|Large) (?:X-Pulse|X Pulse)(?: Laser)?$/, "$1 X-Pulse Laser"],
  [/^(Small|Medium|Large) Pulse$/, "$1 Pulse Laser"],
  [/^(ER )?(Small|Medium|Large)$/, "$1$2 Laser"],
  [/^Pulse Laser \((\w+)\)$/, "$1 Pulse Laser"],
  [/^(Small|Medium|Large) Heavy Laser$/, "Heavy $1 Laser"],
  [/^Autocannon[ -]?(\d+)$/, "Autocannon/$1"],
  [/^AC[ -]?(\d+)$/, "Autocannon/$1"],
  [/^Ultra (?:AC|Autocannon)[ /-]*(\d+)$/, "Ultra AC/$1"],
  [/^U(?:AC)[ /-]*(\d+)$/, "Ultra AC/$1"],
  [/^(?:Rotary (?:AC|Autocannon)|RAC)[ /-]*(\d+)$/, "Rotary AC/$1"],
  [/^(?:Light (?:AC|Autocannon)|LAC)[ /-]*(\d+)$/, "Light AC/$1"],
  [/^LB[ -]?(?:X )?(\d+)[ -]?X?(?: ?AC| Autocannon)?(?:\/\d+)?$/, "LB $1-X AC"],
  [/^(\d+)-X AC$/, "LB $1-X AC"],
  [/^(?:SSRM|Streak)[ -]?(?:SRM[ -]?)?(\d)$/, "Streak SRM $1"],
  [/^(LRM|SRM|MRM|ATM|MML|ELRM|LRT|SRT)[ -]*(\d+)(?:[ -]?(?:Rack|Pack))?$/, "$1 $2"],
  [/^MG$/, "Machine Gun"],
  [/^(?:AMS|Anti[- ]?Miss(?:ile|le|\.)?(?: Sys(?:tem|\.)?)?)$/i, "Anti-Missile System"],
  [/^LAMS$/, "Laser Anti-Missile System"],
  [/^Gauss$/, "Gauss Rifle"],
  [/^(Light|Heavy) Gauss$/, "$1 Gauss Rifle"],
  [/^Arrow IV(?: (?:System|Artillery|Artillery System|Missile System|Launcher))?$/, "Arrow IV"],
  [/^(?:Narc|NARC)(?: (?:Missile )?(?:Beacon|Launcher|Pod|System|Missile Bea(?:con)?))?$/, "Narc Missile Beacon"],
  [/^(?:iNarc|Improved Narc)(?: .*)?$/i, "Improved Narc Launcher"],
  [/^(?:Beagle|Beagle Probe|BAP|Active Probe|Probe)$/, "Beagle Active Probe"],
  [/^Bloodhound(?: Probe)?$/, "Bloodhound Active Probe"],
  [/^(?:Guardian(?: ECM)?|ECM|ECM Suite)$/, "Guardian ECM Suite"],
  [/^Angel ECM(?: Suite)?$/, "Angel ECM"],
  [/^(?:C3 Slave|C3 Slave Unit|C3 Slave Computer|C3 Computer \(?Slave\)?|C3S)$/, "C3 Slave"],
  [/^(?:C3 Master|C3 Master Comp(?:uter)?\.?|C3 Computer \(?Master\)?|C3M|C3 Computer)$/, "C3 Master"],
  [/^(?:C3i|Improved C3|C3i? Computer|Improved C3 (?:Computer|CPU)|C3i CPU)$/, "C3i Computer"],
  [/^(?:TAG|Target Acquisition Gear|TAG System)$/, "TAG"],
  [/^(?:Artemis(?: IV)?(?: FCS| Fire Control System| System)?|Art\. IV FCS)$/, "Artemis IV"],
  [/^(?:C\.A\.S\.E\.?|CASE Equipment)$/, "CASE"],
  [/^(?:Targeting Comp(?:uter)?\.?|TC|T-?Comp|Targett?ing Computer.*)$/, "Targeting Computer"],
  [/^(?:TSM|(?:3x|Triple)[- ]?(?:Strength )?Myomers?|Myomers?)$/, "Triple-Strength Myomer"],
  [/^MASC(?: System)?$/, "MASC"],
  [/^A-Pod$/, "A-Pod"],
  [/^Vehicle Flamer$/, "Vehicle Flamer"],
  [/^Rocket Launcher[ -]*(\d+)$/, "Rocket Launcher $1"],
];
const swap = (name: string): string => SPELLINGS.reduce((text, [from, to]) => text.replace(from, to), name.trim());
/** An item's name as our tables may have it. */
export const sheetNames = (raw: string): string[] => {
  const name = raw.replace(/^\[Pod\] ?/i, "").replace(/^(?:IS|CL|Clan|Inner Sphere) /, "").replace(/\s+/g, " ").trim();
  const ourName = swap(name);
  return [...new Set([ours(ourName), ourName, ours(name), name])];
};

/** What a sheet says an ammunition row feeds, "Ammo (LRM-15) 16" or "@SRM-6 (30)": the name and the shots. Undefined for any other row. */
export function loadOf(raw: string): { feeds: string; shots?: number; half?: true; kind?: string } | undefined {
  const name = raw.replace(/^\[Pod\] ?/i, "").replace(/ ?\((?:C|CL|Clan|IS|Inner Sphere)\)/, "").trim();
  if (/^Anti-?Missile (?:Rounds|Ammo)$/i.test(name)) return { feeds: "Anti-Missile System" };
  if (!/^@|\bammo\b|\bammunition\b|\brounds\b/i.test(name)) return undefined;
  const half = /\b1\/2[ -]ton\b/i.test(name);
  const kind = / - (.+?) ammo$/i.exec(name)?.[1];
  const shots = half ? null : /\(?(?<![/\w-])(\d+)(?: (?:rounds|shots|rnds))?\)?$/i.exec(name) ?? /\((\d+)\)/.exec(name);
  const sized = shots && !/(?:LRM|SRM|MRM|ATM|MML|Streak|AC|LB|Gauss|Thunderbolt|Ultra|Rotary)[ -]?\d+\)?$/i.test(name) ? shots : undefined;
  const feeds = (sized ? name.replace(sized[0], "") : half ? name.replace(/ ?\(\d+\)$/, "") : name)
    .replace(/ - .+$/, "")
    .replace(/^@|\bammo(?:nition)?\b|\brounds\b|\b1\/2[ -]ton\b/gi, " ")
    .replace(/[():]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[- ]+|[- ]+$/g, "")
    .trim();
  return feeds === "" ? undefined : { feeds, ...(sized ? { shots: Number(sized[1]) } : {}), ...(half ? { half } : {}), ...(kind ? { kind } : {}) };
}

/** The rows that are jump jets or heat sinks, a pod's too. */
/** BattleMech Designer's star behind a name: an item of the other tech base. */
const STAR = / \*$/;
const JETS = /jump jets?\b|^(?:\[Pod\] ?)?JJs?$/i;
const SINKS = /heat ?sinks?\b|^(?:\[Pod\] ?)?DHS\b/i;
const plain = (text: string): string => text.toLowerCase().replace(/[^a-z0-9]/g, "");
const amount = (text: string | undefined): number => {
  const n = Number((text ?? "").replace(/,(?=\d{1,2}$)/, ".").replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};

/** "2 LA, 1 LT" as locations with their counts. */
function spots(text: string): [BuilderLocation, number][] {
  return [...shortened(text).matchAll(new RegExp(String.raw`(\d+) (${LOC})\b`, "g"))].flatMap((m) => {
    const loc = PLACES[m[2] ?? ""] ?? QUAD_LEGS[m[2] ?? ""];
    return loc ? [[loc, Number(m[1])] as [BuilderLocation, number]] : [];
  });
}

interface Row {
  name: string;
  at: string;
  count: number;
  crits: number;
  mass: number;
  /** Placed in a leg of a four-legged design by its own code. */
  legs?: boolean;
}
interface Table {
  rows: Row[];
  /** Heavy Metal Pro's lines in brackets: what is where. */
  jets: [BuilderLocation, number][];
  sinks: [BuilderLocation, number][];
  structure: [BuilderLocation, number][];
  armor: [BuilderLocation, number][];
  /** The armor's kind, where the table names it. */
  armorName?: string;
  odd: string[];
}

const ROW = new RegExp(String.raw`^(?:(\d+)x? )?(.+?) (${LOC})( ?\((?:R|Rear)\)|R)?((?: ?[/,&+] ?${LOC})*)((?: ${NUMBER})+)$`);

/** The weapons table's rows, and the lines in brackets anywhere in the block. */
function tableOf(block: string[]): Table {
  const table: Table = { rows: [], jets: [], sinks: [], structure: [], armor: [], odd: [] };
  const from = block.findIndex((line) => WEAPONS.test(line));
  let body = from + 1;
  while (body < block.length && (HEADING.test(block[body] ?? "") || WEAPONS.test(block[body] ?? "") || RULE.test(block[body] ?? ""))) body += 1;
  const columns = [...`${(block[from] ?? "").replace(WEAPONS, "")} ${block.slice(from + 1, body).join(" ")}`.matchAll(/heat|ammo|shots|dam|min|\b[smle]\b|crit|slots|mass|ton|weight/gi)].map((m) => m[0].toLowerCase());
  const critAt = columns.findIndex((column) => column === "crit" || column === "slots");
  const weighed = columns.some((column) => /mass|ton|weight/.test(column));
  let last: Row | undefined;
  for (const [i, raw] of block.entries()) {
    const line = shortened(raw);
    const inside = /^\((?:the )?(.*?) ?(?:Crit )?Loc(?:ations?|s)?\.?: ?(.*?)\)?$/i.exec(line);
    if (inside) {
      const [what, places] = [(inside[1] ?? "").toLowerCase(), spots(inside[2] ?? "")];
      if (/jump/.test(what)) table.jets.push(...places);
      else if (/sink/.test(what)) table.sinks.push(...places);
      else if (/endo|struct/.test(what)) table.structure.push(...places);
      else if (/armou?r|ferro/.test(what)) table.armor.push(...places);
      else if (/ammo/.test(what) && last) for (const [loc, tons] of places) table.rows.push({ name: `Ammo (${last.name})`, at: loc, count: 1, crits: tons, mass: tons });
      else if (/triple|myomer|tsm/.test(what)) for (const [loc, slots] of places) table.rows.push({ name: "Triple-Strength Myomer", at: loc, count: 1, crits: slots, mass: 0 });
      continue;
    }
    if (from < 0 || i < body) continue;
    const marks = /^\*{3} ?(HS|JJ|ES|FF|TSM|ACTUATORS|\w+ ARMOR) (.+)$/.exec(line);
    if (marks) {
      const spotted = [...(marks[2] ?? "").matchAll(new RegExp(String.raw`(${LOC})(\d+)`, "g"))].flatMap((m) => (PLACES[m[1] ?? ""] ? [[PLACES[m[1] ?? ""], Number(m[2])] as [BuilderLocation, number]] : []));
      if (marks[1] === "HS") table.sinks.push(...spotted);
      else if (marks[1] === "JJ") table.jets.push(...spotted);
      else if (marks[1] === "ES") table.structure.push(...spotted);
      else if (marks[1] === "FF" || / ARMOR$/.test(marks[1] ?? "")) {
        table.armor.push(...spotted);
        table.armorName = marks[1] === "FF" ? "ferro" : marks[1]?.toLowerCase();
      } else if (marks[1] === "TSM") for (const [loc, slots] of spotted) table.rows.push({ name: "Triple-Strength Myomer", at: loc, count: 1, crits: slots, mass: 0 });
      continue;
    }
    // Its hydraulics take weight and no slot; the design's own kind says it all.
    if (/^(?:LAM Conversion|Stealth Armor\b.*Heat|Primary (?:Weapons )?Configuration)/i.test(line)) continue;
    const jets = /^(\d+) (?:\w+ )?Jump Jets?:?(?: |$)/i.exec(line);
    if (jets && !ROW.test(line)) continue;
    const cased = new RegExp(String.raw`^C\.?A\.?S\.?E\.?( II)?(?: Equipment)?(?: \((?:IS|C|CL)\))?:? (${LOC}(?:[/, ]+${LOC})*)`, "i").exec(line);
    if (cased) {
      for (const loc of (cased[2] ?? "").split(/[/, ]+/)) table.rows.push({ name: cased[1] ? "CASE II" : "CASE", at: loc, count: 1, crits: 1, mass: 0.5 });
      continue;
    }
    // A pod's row may start with its count: "[Pod] 2 ER Medium Lasers".
    const pod = /^\[Pod\] ?/i.exec(line)?.[0] ?? "";
    const row = ROW.exec(line.slice(pod.length));
    if (row) {
      const tail = (row[6] ?? "").trim().split(" ").map(amount);
      const locs = [row[3] ?? "", ...(row[5] ?? "").split(/[/,&+ ]+/).filter(Boolean)].map((loc) => PLACES[loc] ?? QUAD_LEGS[loc] ?? loc);
      // "3 MASC" of three slots is one system: a 'Mech has one, and the number is its size.
      const one = /^(?:MASC|Supercharger|Targeting Computer)\b/i.test(row[2] ?? "");
      const rear = Boolean(row[4]) || /\((?:R|Rear)\)/i.test(row[2] ?? "");
      // Counted from the last column, as an item without heat or shots often leaves those out.
      const crits = tail.length === 1 ? 1 : (tail[Math.max(0, tail.length - (critAt >= 0 && weighed ? columns.length - critAt : 2))] ?? 1);
      last = { name: pod + (row[2] ?? "").replace(/ ?\((?:R|Rear)\)/i, "").replace(/:$/, "").trim(), at: `${locs.length === 2 ? [...locs].sort((a, b) => Number(/A$|CT/.test(a)) - Number(/A$|CT/.test(b))).join("") : (locs[0] ?? "")}${rear ? "R" : ""}`, count: one ? 1 : Number(row[1] ?? 1), crits, mass: tail.at(-1) ?? 0, ...((row[3] ?? "") in QUAD_LEGS ? { legs: true } : {}) };
      table.rows.push(last);
    } else if (/^(?:TSM|(?:3x|Triple)[- ]?(?:Strength )?Myomers?)(?: [\d.]+)*$/i.test(line)) table.rows.push({ name: "Triple-Strength Myomer", at: "", count: 1, crits: 6, mass: 0 });
    else if (!/^\W*$|^\(/.test(line) && !HEADING.test(line)) table.odd.push(raw);
  }
  return table;
}

const ARMORS: [RegExp, string, innerSphere: number, clan: number][] = [
  [/light ferro|\bLFF\b/i, "Light Ferro-Fibrous", 7, 7],
  [/heavy ferro|\bHFF\b/i, "Heavy Ferro-Fibrous", 21, 21],
  [/ferro|\bFF\b/i, "Ferro-Fibrous", 14, 7],
  [/hardened/i, "Hardened", 0, 0],
  [/laser[- ]?reflect|reflective/i, "Reflective", 10, 5],
  [/reactive/i, "Reactive", 14, 7],
  [/stealth/i, "Stealth", 12, 12],
];

/** The armor table: front, rear, left and right of every location. */
function armorOf(block: string[]): Pick<BuilderMech, "points" | "rear"> & { found: number; inside: Partial<Record<"CT" | "side" | "arm" | "leg", number>> } {
  const inside: Partial<Record<"CT" | "side" | "arm" | "leg", number>> = {};
  const points: BuilderMech["points"] = { HD: 0, CT: 0, LT: 0, RT: 0, LA: 0, RA: 0, LL: 0, RL: 0 };
  const rear = { LT: 0, RT: 0, CT: 0 };
  const from = block.findIndex((line) => ARMOR.test(line));
  const to = block.findIndex((line) => WEAPONS.test(line));
  const lines = block.slice(from + 1, to < from ? undefined : to);
  const behind = lines.some((line) => /torso.*\(?rear\)?/i.test(line));
  let found = 0;
  for (const line of lines) {
    const named = /^(.*?[A-Za-z)])[ :]+([\d/ ,+()-]+)$/.exec(line);
    const label = (named?.[1] ?? "").toLowerCase();
    if (!named || !/head|torso|\barm|\bleg/.test(label)) continue;
    const isRear = /rear|\(r\)/.test(label) && !/rear legs?\b/.test(label);
    const cells = (named[2] ?? "").replace(/[()]/g, " ").trim().split(/\s+/);
    // The internal structure stands first, but not on a line of its own rear armor.
    const own = isRear || cells.length < 2 ? cells.at(-1) : cells.slice(1).join("/");
    if (!isRear && cells.length >= 2 && !/head/.test(label)) inside[/cent/.test(label) ? "CT" : /torso/.test(label) ? "side" : /arm/.test(label) ? "arm" : "leg"] ??= Number.parseInt(cells[0] ?? "", 10);
    const [a = 0, b] = (own ?? "").split(/[/,+]/).filter(Boolean).map(Number);
    const both = /\b(?:r|rt\.?|right)\s*[/&]\s*(?:l|lt\.?|left)\b/.test(label) ? "right first" : /\b(?:l|lt\.?|left)\s*[/&]\s*(?:r|rt\.?|right)\b|\b(?:side torso|arms|legs|torsos)\b/.test(label) ? "left first" : undefined;
    const left = both === "right first" ? (b ?? a) : a;
    const right = both === "right first" ? a : (b ?? a);
    const side = both ? undefined : /^(?:l\b|lt|left|front left|rear left)/.test(label) ? "L" : /^(?:r\b|rt|right|front right|rear right)/.test(label) ? "R" : undefined;
    found += 1;
    if (/head/.test(label)) points.HD = a;
    else if (/cent/.test(label)) {
      if (isRear) rear.CT = a;
      else {
        points.CT = a;
        if (b !== undefined) rear.CT = b;
      }
    } else if (/torso/.test(label)) {
      const front = !isRear && !behind && b !== undefined;
      for (const s of ["L", "R"] as const) {
        if (side && side !== s) continue;
        const loc = s === "L" ? "LT" : "RT";
        const value = side || front ? a : s === "L" ? left : right;
        if (isRear) rear[loc] = value;
        else points[loc] = value;
        if (front) rear[loc] = b;
      }
    } else {
      const arm = /arm/.test(label) || /front/.test(label);
      for (const s of ["L", "R"] as const) {
        if (side && side !== s) continue;
        const value = side ? a : s === "L" ? left : right;
        // A four-legged design's one line of legs stands for all four.
        if (arm) points[s === "L" ? "LA" : "RA"] = value;
        else points[s === "L" ? "LL" : "RL"] = value;
        if (!arm && /all/.test(label)) points[s === "L" ? "LA" : "RA"] = value;
      }
    }
  }
  return { points, rear, found, inside };
}

const HEADINGS: [RegExp, "overview" | "capabilities" | "deployment" | "variants" | "notables" | ""][] = [
  [/^=*(?:Overview|Description)\s*[:=]*/i, "overview"],
  [/^=*Capabilities\s*[:=]*/i, "capabilities"],
  [/^=*(?:Deployment|Battle History)\s*[:=]*/i, "deployment"],
  [/^=*Variants?\s*[:=]*/i, "variants"],
  [/^=*Notable\b[^:=]*[:=]*/i, "notables"],
  [/^(?:-{5,}|={5,}|_{5,}|Type(?:\/Model)?:|Equipment\b|Technology Base)/i, ""],
];
/** The write-up before the statistics, by its headings. */
function writeUp(lines: string[]): Pick<BuilderMech, "overview" | "fluff"> {
  const parts: Partial<Record<"overview" | "capabilities" | "deployment" | "variants" | "notables", string[]>> = {};
  let at: keyof typeof parts | "" = "";
  for (const line of lines) {
    const heading = HEADINGS.find(([pattern]) => pattern.test(line) && (line.length < 40 || /^=*\w[\w' &]{3,30}:/.test(line) || /^[-=_]/.test(line)));
    const rest = heading ? line.replace(heading[0], "").trim() : line;
    if (heading) at = heading[1];
    if (at !== "" && rest !== "") (parts[at] ??= []).push(rest);
  }
  const { overview, ...fluff } = Object.fromEntries(Object.entries(parts).map(([key, text]) => [key, text.join(" ")])) as Partial<Record<keyof typeof parts, string>>;
  return { ...(overview ? { overview } : {}), fluff };
}

// Not "K90-Mad Kow": a word after the hyphen is part of a name.
const CODE = String.raw`(?=\S*[A-Z])(?=\S*\d)[A-Z0-9]{1,6}-(?![A-Z][a-z]{2})\S+`;
/** "Atlas AS7-D", "AS7-D Atlas" or "Archer - 2KM" as chassis and model. */
export function sheetName(text: string): { chassis: string; model: string } {
  const name = text.replace(/\s+/g, " ").replace(/^["']|["']$/g, "").trim();
  const last = new RegExp(`^(.+?)(?: -)? (${CODE}.*)$`).exec(name);
  if (last) return { chassis: last[1] ?? name, model: last[2] ?? "" };
  const first = new RegExp(`^(${CODE}) (.+)$`).exec(name);
  if (first) return { chassis: first[2] ?? name, model: first[1] ?? "" };
  const dash = /^(.+?) - (\S+)$/.exec(name);
  return dash ? { chassis: dash[1] ?? name, model: dash[2] ?? "" } : { chassis: name, model: "" };
}

/** The tonnage whose internal structure a sheet prints; undefined when no tonnage has it. */
function tonsOf(inside: Partial<Record<"CT" | "side" | "arm" | "leg", number>>): number | undefined {
  if (inside.CT === undefined || inside.side === undefined) return undefined;
  const found = Object.entries(INTERNAL_STRUCTURE.rows).filter(([, row]) => row.ct === inside.CT && row.side === inside.side && (inside.leg === undefined || row.leg === inside.leg));
  return found.length === 1 ? Number(found[0]?.[0]) : undefined;
}
/** Whose each part is where the line says so, "Endo Steel (IS)". */
function partTechs(lines: Record<"structure" | "engine" | "sinks" | "armor", string>): NonNullable<BuilderMech["partTech"]> {
  return Object.fromEntries(Object.entries(lines).flatMap(([part, line]): [string, Tech][] => (/\((?:C|CL|Clan)\)/.test(line) ? [[part, "clan"]] : /\((?:IS|Inner Sphere)\)/.test(line) ? [[part, "inner-sphere"]] : [])));
}

/** `which`: a layout of an OmniMech's sheet that has a table for each (`sheetLayouts`), or its base alone. */
export function readSheet(text: string, catalog: Catalog, which?: number | "base"): BuilderMech {
  const short = (mech: BuilderMech): boolean => mech.notes.some((note) => /found no free slots|has no free slot for|does not fit where/.test(note));
  const count = which === undefined ? 0 : sheetLayouts(text).length;
  // An OmniMech's endo steel and ferro-fibrous armor belong to its base: they go where every layout leaves room.
  const shared = (without: Packing["without"]): Packing["shared"] => {
    if (count === 0) return undefined;
    const every = (["base", ...Array(count).keys()] as const).map((one) => packedSheet(text, catalog, one, { without, measure: true }).slots);
    return Object.fromEntries(LIMBS_FIRST.map((loc) => [loc, Math.min(...every.map((slots) => slots[loc].filter((cell) => cell === null).length))])) as Packing["shared"];
  };
  const pack = (without: Packing["without"]): BuilderMech => packedSheet(text, catalog, which, { without, shared: shared(without) });
  const made = pack([]);
  if (!short(made)) return made;
  // A sheet without a line for the actuators may have left some out: a design that fits only so did.
  for (const without of [["hand"], ["hand", "lower arm"]] as const) {
    const bare = pack(without);
    if (short(bare)) continue;
    tell(bare, `The design fits only without ${without.join(" and ")} actuators, which the sheet does not mention, so its arms have none.`);
    return bare;
  }
  return made;
}

interface Packing {
  /** The actuators to leave out of both arms where the sheet does not list them. */
  without: readonly ("hand" | "lower arm")[];
  /** The free slots at the end of each location that every layout has. */
  shared?: Record<BuilderLocation, number> | undefined;
  /** Only the items, to see what stays free. */
  measure?: true;
}
function packedSheet(text: string, catalog: Catalog, which: number | "base" | undefined, { without, shared, measure }: Packing): BuilderMech {
  const whole = sheetLines(text);
  const first = starts(whole)[0];
  const layouts = which === undefined || first === undefined ? undefined : layoutsOf(whole, first);
  const layout = typeof which === "number" ? layouts?.of[which] : undefined;
  // One layout's table: the base's rows, and its own marked as pods.
  const lines = layouts ? [...layouts.head, ...layouts.fixed, ...(layout?.rows ?? []).map((line) => `[Pod] ${line}`)] : whole;
  const all = starts(whole);
  const start = all[0];
  if (start === undefined) throw new RangeError("no sheet");
  const from = lines.slice(start);
  const weapons = from.findIndex((line) => WEAPONS.test(line));
  const stop = from.findIndex((line, i) => i > weapons + 1 && END.test(line));
  const block = from.slice(0, stop < 0 ? undefined : stop);
  const stats = block.slice(0, weapons);
  // What stands before the statistics: the nearest line of each kind counts, as a page may say it twice.
  const before = lines.slice(0, start);
  const near = (pattern: RegExp): RegExpExecArray | undefined => {
    for (const line of [...before].reverse()) {
      const found = pattern.exec(line);
      if (found) return found;
    }
    return undefined;
  };
  const stat = (pattern: RegExp): string => {
    const line = stats.find((one) => pattern.test(one));
    return line === undefined ? "" : line.replace(pattern, "").trim();
  };
  const armorTable = armorOf(block);
  const stated = amount(near(/^(?:Tonnage|Mass|Weight)\s*:?\s*(\d+(?:\.\d+)?)(?!\S*\/)/i)?.[1]) || amount(/^.{0,60}?\b(\d{2,3}) ?tons?\b/i.exec(before.slice(-8).join(" "))?.[1]);
  const byStructure = tonsOf(armorTable.inside);
  const tons = stated || byStructure || 0;
  const walk = amount(/\d+/.exec(stat(/^Walking(?: MP)?(?:'?s)?\s*:?/i))?.[0]);
  const named = (near(/^(?:Type\/Model|Type|Model|Class|Name|'?Mech Name)\s*:\s*(.+)$/i)?.[1] ?? near(new RegExp(`^(?!\\d+ |[^:]*:|.*(?<![A-Z])(?:E?LRM|S?SRM|MRM|ATM|LB|[URL]?AC)[- /]\\d)((?:${CODE} \\S.{0,40}|\\S.{0,40} ${CODE}))(?: +\\d{2,3} ?[Tt]ons?)?$`))?.[1] ?? "")
    .replace(/ Mass$/, "")
    .replace(/ +\d{2,3} ?tons?$/i, "")
    .trim();
  const techLine = near(/^Tech(?:nology)?(?: Base)?\s*:?[\s-]*(.+)$/i)?.[1] ?? "";
  const table = tableOf(block);
  const starred = !/mixed/i.test(techLine) && table.rows.some((one) => STAR.test(one.name));
  const mainTech: BuilderMech["tech"] = /mixed/i.test(techLine) ? "mixed" : /clan/i.test(techLine) || (techLine === "" && /^Clan /.test(named)) ? "clan" : "inner-sphere";
  const tech: BuilderMech["tech"] = starred ? "mixed" : mainTech;
  const unitTech: Tech = mainTech === "clan" ? "clan" : "inner-sphere";
  const year = /\b([23]\d{3})\b/.exec(techLine)?.[1];
  const config = `${near(/^Config(?:uration)?\s*:?\s*(.+)$/i)?.[1] ?? ""} ${techLine}`;
  const quad = /\bquad/i.test(config) || block.some((line) => /front legs?\b/i.test(line)) || table.rows.some((one) => one.legs) || (byStructure !== undefined && armorTable.inside.arm !== undefined && armorTable.inside.arm === armorTable.inside.leg);

  const engineLine = stat(/^Engine\s*:?/i);
  const engineNumbers = [...engineLine.matchAll(/(?<![\d.])\d{2,3}(?![\d.])/g)].map((m) => Number(m[0]));
  const engine = /XXL/i.test(engineLine) ? "XXL" : /\bXL|\dXL|extra-?light/i.test(engineLine) ? "XL" : /\blight\b/i.test(engineLine) ? "Light" : /\bcompact\b/i.test(engineLine) ? "Compact" : /\bICE?\b|combustion/i.test(engineLine) ? "ICE" : "Fusion";
  const sinkLine = stat(/^(?:Total )?Heat ?Sinks?\s*:?/i);
  const ownSinks = amount(/\d+/.exec(sinkLine)?.[0]);
  const capacity = amount(/\d+ ?[([](\d+)[)\]]/.exec(sinkLine)?.[1]) || amount(/\d+/.exec(stat(/^Heat (?:Points|Capacity)\s*:?/i))?.[0]);
  const sinkKind = /laser/i.test(sinkLine) ? "Laser" : /compact/i.test(sinkLine) ? "Compact" : /double|DHS/i.test(sinkLine) || capacity === ownSinks * 2 ? "Double" : "Single";
  const gyroLine = stats.find((line) => /^(?:[\w-]+ ){0,2}Gyro\b/i.test(line)) ?? "";
  const cockpitLine = stat(/^Cockpit\b/i);
  const armorLine = block.find((line) => ARMOR.test(line)) ?? "";
  const armor = ARMORS.find(([pattern]) => pattern.test(armorLine) || stats.some((line) => /^Armou?r Type/i.test(line) && pattern.test(line)));
  // A layout's own heat sinks and jump jets come on top of the base's.
  const podsOf = (pattern: RegExp): number => (layout ? table.rows.filter((one) => /^\[Pod\]/i.test(one.name) && pattern.test(one.name)).reduce((sum, one) => sum + one.count, 0) : 0);
  const heatSinks = ownSinks + podsOf(SINKS);
  const structureLine = stat(STATS);
  // A weight half of what the standard structure has, 2.75 of 55 tons, is endo steel, named or not.
  const structureWeight = amount(/(?:^|\s)(\d*\.?\d+)$/.exec(structureLine)?.[1]);
  const light = tons > 0 && structureWeight > 0 && Math.abs(structureWeight - tons / 20) < 0.5 && structureWeight < tons * 0.08 && !/standard|composite|\bpts\b/i.test(structureLine);
  const endo = light || /endo|\bES\b/i.test(structureLine) || table.structure.length > 0 || table.rows.some((row) => /^endo/i.test(row.name));
  const ferro = armor ?? (table.rows.some((row) => /^ferro/i.test(row.name)) ? ARMORS.find(([, name]) => name === "Ferro-Fibrous") : table.armorName ? ARMORS.find(([pattern]) => pattern.test(table.armorName ?? "")) : undefined);
  const tsm = table.rows.some((row) => sheetNames(row.name).includes("Triple-Strength Myomer")) || /triple[- ]strength|\bTSM\b/i.test(stats.join(" "));

  const mech: BuilderMech = {
    tool: "a text sheet",
    opening: "We read this from a sheet typed as text. It is not saved until you save it. Check it against the sheet, and credit its designer if the page names one.",
    ...sheetName(named.replace(/^Clan (?=\S)/, "")),
    ...(layouts ? { model: [sheetName(named).model, layout?.name ?? ""].join(" ").trim() } : {}),
    tons,
    walk,
    jump: amount(/\d+/.exec(stat(/^Jump(?:ing)?(?: MP)?(?:'?s)?\s*:?/i))?.[0]) + podsOf(JETS),
    ...(year ? { year: Number(year) } : {}),
    tech,
    quad,
    ...(/\bLAM\b|land-?air/i.test(`${config} ${named}`) || block.some((line) => /^LAM Conversion/i.test(line)) ? { body: "LAM" as const, lam: "Standard" as const } : {}),
    omni: layouts !== undefined || /omni/i.test(config) || table.rows.some((one) => /^\[Pod\]/i.test(one.name)),
    engine,
    ...(engineNumbers.includes(tons * walk) || engineNumbers[0] === undefined ? {} : { rating: engineNumbers[0] }),
    ...(/compact/i.test(gyroLine) ? { gyro: "Compact" } : /\bXL\b|extra-?light/i.test(gyroLine) ? { gyro: "XL" } : /heavy/i.test(gyroLine) ? { gyro: "Heavy Duty" } : {}),
    structure: endo ? "Endo Steel" : /reinforced/i.test(structureLine) ? "Reinforced" : /composite/i.test(structureLine) ? "Composite" : "Standard",
    armor: ferro?.[1] ?? "Standard",
    ...(tsm ? { myomer: "Triple-Strength" } : {}),
    ...(/small/i.test(cockpitLine) ? { cockpit: "Small" } : /torso/i.test(cockpitLine) ? { cockpit: "Torso-Mounted" } : /command console/i.test(cockpitLine) ? { cockpit: "Command Console" } : {}),
    heatSinks,
    sinkKind,
    ...(starred ? { partTech: { structure: unitTech, engine: unitTech, sinks: unitTech, armor: unitTech } } : tech === "mixed" ? { partTech: partTechs({ structure: structureLine, engine: engineLine, sinks: sinkLine, armor: armorLine }) } : {}),
    points: armorTable.points,
    rear: armorTable.rear,
    slots: { HD: [], CT: [], LT: [], RT: [], LA: [], RA: [], LL: [], RL: [] },
    ...writeUp(before),
    notes: [],
  };
  if (quad && points4(mech)) tell(mech, "The sheet gives one armor value for the legs, so all four have it.");

  // Every row as our item: the weapons first, since a load is named by what it feeds and a targeting computer's size follows them.
  const row = rowFinder(catalog, mech.year ?? 0);
  const techOf = (name: string): Tech => (/^(?:CL|Clan) |\((?:C|CL|Clan)\)/.test(name) ? "clan" : /^(?:IS|Inner Sphere) |\((?:IS|Inner Sphere)\)| IS(?: Ammo)?$/.test(name) ? "inner-sphere" : unitTech);
  const bare = (name: string): string => name.replace(/^\[Pod\] ?/i, "").replace(/ ?\((?:C|CL|Clan|IS|Inner Sphere)\)| IS(?= Ammo$|$)/, "").trim();
  const podded = layouts !== undefined || table.rows.some((one) => /^\[Pod\]/i.test(one.name));
  const isPart = (name: string): boolean => /^(?:\[pod\] )?(?:(?:double |dbl\.? |laser |compact |single )?heat ?sinks?\b|(?:ammo \()?DHS\b|JJs?$|(?:improved |standard )?jump jets?\b|endo|ferro|engine|gyro|cockpit|actuators?|life support|sensors|total)/i.test(name);
  const otherTech: Tech = unitTech === "clan" ? "inner-sphere" : "clan";
  const items = table.rows.filter((one) => !isPart(one.name)).map((one) => ({ ...one, name: one.name.replace(STAR, ""), load: loadOf(one.name.replace(STAR, "")), tech: starred && STAR.test(one.name) ? otherTech : techOf(one.name), item: undefined as EquipmentRow | undefined }));
  for (const one of [...items]) {
    if (one.load) continue;
    const guided = / ?(?:w\/|with|\+|&) ?Artemis(?: IV)?(?: FCS)?$/i;
    if (guided.test(one.name)) {
      one.name = one.name.replace(guided, "");
      for (let i = 0; i < one.count; i += 1) items.push({ ...one, name: "Artemis IV", count: 1, crits: 1, item: row(["Artemis IV"], one.tech) });
    }
    one.item = row(sheetNames(bare(one.name)), one.tech);
    // "Medium Laser 2": the count stands behind the name.
    const counted = /^(.*\S) ?\(x?(\d)\)$/.exec(bare(one.name)) ?? (one.item ? null : /^(.*[A-Za-z.]) x?(\d)$/.exec(bare(one.name)));
    const many = counted ? row(sheetNames(counted[1] ?? ""), one.tech) : undefined;
    if (many) {
      one.item = many;
      one.count = Number(counted?.[2]);
    }
  }
  const guns = items.flatMap((one) => (one.item && !one.load ? [one.item] : []));
  const feedOf = (load: NonNullable<ReturnType<typeof loadOf>>, bins: number, itsTech: Tech): EquipmentRow | undefined => {
    const feeds = bare(load.feeds).replace(/ (?:Artemis(?: IV)?|w\/.*)$/i, "");
    const special = row(
      sheetNames(feeds).flatMap((name) => [...(load.half ? [`${name} Ammo (Half Ton)`] : []), ...(load.kind ? [`${name} (${load.kind}) Ammo`, `${name} ${load.kind} Ammo`, `${load.kind} ${name} Ammo`] : [])]),
      itsTech,
    );
    if (special) return special;
    // "Semi-Guided LRM-5": the special loads have one row for every size of launcher.
    const sized = /^((?:Semi-Guided|Swarm|Thunder|Incendiary|Fragmentation|Inferno|Harpoon|Narc|Artemis)\S*) ([LS]RM)[- ]?\d+$/i.exec(feeds);
    const kindly = sized ? row([`${sized[1] ?? ""} ${sized[2] ?? ""} Ammo`], itsTech) : undefined;
    if (kindly) return kindly;
    if (load.kind) tell(mech, `Load the ${feeds} with ${load.kind} ammunition in the editor; it is read as standard.`);
    const direct = row(sheetNames(feeds).flatMap((name) => [`${name} Ammo`]), itsTech);
    const fits = (gun: EquipmentRow) => [gun.name, ...(gun.aliases ?? [])].some((name) => plain(name).includes(plain(swap(feeds))) || plain(name).includes(plain(feeds)) || plain(name).startsWith(plain(sheetNames(feeds)[0] ?? "")));
    const fed = guns.filter(fits).flatMap((gun) => row([`${gun.name} Ammo`], gun.techBase === "clan" ? "clan" : "inner-sphere") ?? []);
    const byShots = fed.find((ammo) => load.shots !== undefined && ammo.shotsPerTon !== undefined && (ammo.shotsPerTon * bins === load.shots || ammo.shotsPerTon === load.shots));
    return (direct && (fed.length === 0 || fed.includes(direct)) ? direct : undefined) ?? byShots ?? fed[0] ?? direct;
  };
  for (const one of items) if (one.load) one.item = feedOf(one.load, Math.max(1, one.crits), one.tech);

  const counter = slotCounter(catalog, { tech: unitTech, tons, quad, engine, rating: mech.rating ?? tons * walk });
  for (const one of items) if (one.item) for (let i = 0; i < one.count; i += 1) counter.arm(one.item, one.tech);
  const sizeOf = (one: (typeof items)[number], itsTech: Tech): number => (one.item ? counter.slotsOf(one.item, itsTech) : Math.max(1, Math.round(one.crits / one.count)));

  const { put, place, spread, room } = packer(mech, "sheet");
  if (!quad) {
    const actuators = stats.find((line) => /^Actuators/i.test(line)) ?? "";
    for (const [loc, side] of [["LA", "L"], ["RA", "R"]] as const) {
      const listed = new RegExp(String.raw`\b${side}: ?([A-Za-z+]+)`).exec(actuators.replace(/^Actuators:?/i, ""))?.[1]?.toUpperCase();
      const needed = items.reduce((sum, one) => (one.at.startsWith(loc) ? sum + (one.load ? Math.max(1, one.crits) : one.count * sizeOf(one, one.tech)) : sum), 0);
      // On an OmniMech these weapons take the lower arm and the hand off (TechManual p.57).
      const heavy = mech.omni && items.some((one) => one.at.startsWith(loc) && !one.load && one.item !== undefined && ARM_HEAVY.test(one.item.id));
      const arm = layouts?.arms[loc];
      const lower = heavy ? false : listed ? /\+LA/.test(listed) : arm ? arm >= 3 : needed <= 9 && !without.includes("lower arm");
      const hand = heavy ? false : listed ? /\+H/.test(listed) : arm ? arm >= 4 : needed <= 8 && !without.includes("hand");
      for (const part of ["Shoulder", "Upper Arm Actuator", ...(lower ? ["Lower Arm Actuator"] : []), ...(hand ? ["Hand Actuator"] : [])]) put(loc, fixed(part));
    }
  }
  /** Where a weapon too big for its location goes on: from an arm to the torso beside it, from a side torso to the arm or the center. The sheets name only one of the two. */
  const splitOf = (at: string, length: number, name: string): string => {
    const loc = PLACES[at];
    if (quad || !loc || length < 8 || room(loc) >= length || room(loc) === 0) return at;
    const next = loc === "LA" ? "LT" : loc === "RA" ? "RT" : loc === "LT" || loc === "RT" ? ([loc === "LT" ? "LA" : "RA", "CT"] as const).find((one) => room(one) + room(loc) >= length) : undefined;
    if (!next || room(next) + room(loc) < length) return at;
    tell(mech, `The ${name} needs more slots than ${at} has, so it is split over ${at} and ${next}.`);
    return loc.endsWith("A") ? `${next}${loc}` : `${loc}${next}`;
  };
  const unknown = new Set<string>();
  // A layout's own items go in after everything of the base, so that the base has the same slots in each.
  const isPod = (one: { name: string }): boolean => layout !== undefined && /^\[Pod\]/i.test(one.name);
  const placeItem = (one: (typeof items)[number]): void => {
    const itsTech = one.item?.techBase === "clan" || one.item?.techBase === "inner-sphere" ? one.item.techBase : one.tech;
    // A special load has one row for every size of launcher; its name here says which size it is for.
    const launcher = one.load && one.item?.feeds && one.item.shotsPerTon === undefined ? /\b([LS]RM)[- ]?(\d+)$/.exec(one.load.feeds) : null;
    const name = one.item && launcher ? one.item.name.replace(/(?:[LS]RM|Missile) Ammo$/, `${launcher[1] ?? ""} ${launcher[2] ?? ""} Ammo`) : (one.item?.name ?? (one.load ? `${one.load.feeds} Ammo` : bare(one.name)));
    if (name === "Triple-Strength Myomer") {
      const loc = PLACES[one.at];
      if (loc) for (let i = 0; i < Math.max(1, one.crits); i += 1) put(loc, { kind: "item", name, tech: itsTech });
      return;
    }
    if (!one.item) unknown.add(name);
    const cell: Cell = { kind: "item", name, tech: itsTech, ...((podded ? /^\[Pod\]/i.test(one.name) : mech.omni && !/^(?:MASC|Supercharger)$/.test(name)) ? { pod: true } : {}) };
    const length = one.load ? 1 : sizeOf(one, itsTech);
    // A row of ammunition is as many bins as it has tons; half a ton is one bin.
    const times = one.load ? Math.max(1, Math.round(one.crits > 0 ? one.crits : one.mass)) : one.count;
    for (let i = 0; i < times; i += 1) place(name, splitOf(one.at, length, name), cell, length);
  };
  // What is split over two locations goes last: it takes what the others leave.
  items.sort((a, b) => Number(/^[LR]T(?:LA|RA|CT)/.test(a.at)) - Number(/^[LR]T(?:LA|RA|CT)/.test(b.at)));
  for (const one of items) if (!isPod(one)) placeItem(one);
  // What the statistics name with slots and weight but no place.
  for (const line of [...stats, ...block.slice(weapons + 1)]) {
    const part = /^(MASC|Supercharger|Targeting Computer)\b[^\d]*(\d+) +[\d.,]+$/i.exec(line);
    const found = part && !new RegExp(` ${LOC} `).test(line) ? row(sheetNames(part[1] ?? ""), unitTech) : undefined;
    if (!found || items.some((one) => one.item?.name === found.name)) continue;
    const length = counter.slotsOf(found, unitTech);
    const loc = (["RT", "LT", "CT", "RA", "LA"] as const).find((at) => room(at) >= length && (at !== "CT" || length <= 2));
    if (loc) place(found.name, loc, { kind: "item", name: found.name, tech: unitTech }, length);
    tell(mech, loc ? `The sheet does not say where the ${found.name} is, so we chose the ${loc === "CT" ? "center torso" : `${loc.startsWith("R") ? "right" : "left"} ${loc.endsWith("T") ? "torso" : "arm"}`}.` : `The sheet does not say where the ${found.name} is, and we found no room for it. Add it in the editor.`);
  }

  const boosted = /(\d+) ?\[(\d+)\]/.exec(stat(/^Walking(?: MP)?(?:'?s)?\s*:?/i));
  const masc = row(["MASC"], unitTech);
  if (boosted && walk > 0 && Number(boosted[2]) === walk * 2 && masc && !items.some((one) => /^(?:MASC|Supercharger)$/.test(one.item?.name ?? ""))) {
    const length = counter.slotsOf(masc, unitTech);
    const loc = (["CT", "RT", "LT"] as const).find((at) => room(at) >= length);
    if (loc) place(masc.name, loc, { kind: "item", name: masc.name, tech: unitTech }, length);
    tell(mech, `The sheet's walking speed doubles to ${boosted[2] ?? ""}, which takes MASC, but its table does not list it${loc ? `. We put it in the ${loc === "CT" ? "center" : loc === "RT" ? "right" : "left"} torso` : ", and we found no room for it"}.`);
  }

  // Jump jets and heat sinks: where the sheet has them, else where they usually go.
  const partRows = (pattern: RegExp) => table.rows.filter((one) => pattern.test(one.name));
  let jets = 0;
  const jet: Cell = { kind: "item", name: /improved/i.test(table.rows.find((one) => /jump jet/i.test(one.name))?.name ?? "") ? "Improved Jump Jet" : "Jump Jet", tech: unitTech };
  const jetRows = partRows(JETS).flatMap((one) => {
    const loc = PLACES[one.at];
    return loc ? [{ loc, n: Math.max(one.count, one.crits), pod: isPod(one) }] : [];
  });
  for (const { loc, n } of [...table.jets.map(([at, amount]) => ({ loc: at, n: amount })), ...jetRows.filter((one) => !one.pod)]) for (let i = 0; i < n; i += 1) if (put(loc, jet)) jets += 1;
  const fixedJump = mech.jump - podsOf(JETS);
  if (jets < fixedJump) {
    const left = fixedJump - jets;
    const order: BuilderLocation[] = [...(left % 2 === 1 ? (["CT"] as const) : []), "LL", "RL", "LT", "RT", "LT", "RT", "LT", "RT", "LL", "RL", "CT"];
    let more = left;
    for (const loc of order) if (more > 0 && put(loc, jet)) more -= 1;
    tell(mech, `The sheet does not say where ${jets === 0 ? "the jump jets are" : "every jump jet is"}, so ${left === 1 ? "one is" : `${String(left)} are`} where we found room. Move them as you like in the editor.`);
  }
  const sinkSlots = sinkKind === "Double" ? (unitTech === "clan" ? 2 : 3) : sinkKind === "Laser" ? 2 : 1;
  const sink: Cell = { kind: "sink", tech: unitTech };
  let sinks = 0;
  const sinkRows = partRows(SINKS).flatMap((one) => {
    const loc = PLACES[one.at];
    return loc && !loadOf(one.name) ? [{ loc, n: Math.max(one.count, Math.floor(one.crits / sinkSlots)), pod: isPod(one) }] : [];
  });
  for (const { loc, n } of [...table.sinks.map(([at, amount]) => ({ loc: at, n: amount })), ...sinkRows.filter((one) => !one.pod)]) for (let i = 0; i < n; i += 1) if (put(loc, sink, sinkSlots)) sinks += 1;
  const outside = ownSinks - Math.min(ownSinks, Math.floor((mech.rating ?? tons * walk) / 25)) - sinks;
  if (outside > 0) {
    let more = outside;
    for (const loc of ["LT", "RT", "LA", "RA", "LL", "RL", "CT", "HD"] as const) while (more > 0 && put(loc, sink, sinkSlots)) more -= 1;
    if (more < outside) tell(mech, `The sheet does not say where ${String(outside)} of the heat sinks ${outside === 1 ? "is" : "are"}, so we chose. Move them as you like in the editor.`);
    if (more > 0) tell(mech, `${String(more)} of the heat sinks found no free slots. Make room in the editor.`);
  }
  for (const one of items) if (isPod(one)) placeItem(one);
  for (const { loc, n } of jetRows.filter((one) => one.pod)) for (let i = 0; i < n; i += 1) if (!put(loc, { ...jet, pod: true })) tell(mech, "The design has no free slot for a pod's jump jet. Make room in the editor.");
  for (const { loc, n } of sinkRows.filter((one) => one.pod)) for (let i = 0; i < n; i += 1) if (!put(loc, { ...sink, pod: true }, sinkSlots)) tell(mech, "The design has no free slot for a pod's heat sink. Make room in the editor.");
  if (measure) return mech;

  // What a sheet names without a place, or with a count of slots for each location.
  const of = unitTech === "clan" ? 1 : 0;
  const lay = (what: string, cell: Cell, total: number, listed: [BuilderLocation, number][]) => {
    let left = total;
    // From the end of each location, where no layout has anything.
    if (shared) for (const loc of LIMBS_FIRST) while (left > 0 && shared[loc] > 0) {
      shared[loc] -= 1;
      left -= 1;
      mech.slots[loc][mech.slots[loc].lastIndexOf(null)] = cell;
    }
    else for (const [loc, n] of listed) for (let i = 0; i < n && left > 0; i += 1) if (put(loc, cell)) left -= 1;
    if (left > 0 && shared) tell(mech, `The design has no free slot for ${String(left)} of the ${String(total)} slots of its ${what} that every layout leaves open. Make room in the editor.`);
    if (left > 0) spread(what, cell, left);
  };
  const rowsOf = (pattern: RegExp) => partRows(pattern).flatMap((one) => (PLACES[one.at] ? [[PLACES[one.at], one.crits] as [BuilderLocation, number]] : []));
  if (tsm) {
    const have = Object.values(mech.slots).flat().filter((c) => c?.kind === "item" && c.name === "Triple-Strength Myomer").length;
    if (have < 6) spread("Triple-Strength Myomer", { kind: "item", name: "Triple-Strength Myomer", tech: unitTech }, 6 - have);
  }
  if (endo) lay("endo steel", { kind: "structure" }, unitTech === "clan" ? 7 : 14, [...table.structure, ...rowsOf(/^endo/i)]);
  if (ferro && ferro[2 + of] !== 0) {
    if (ferro[1] === "Stealth") spread("Stealth armor", { kind: "armor" }, 12, LIMBS_AND_SIDES, 2);
    else lay(`${ferro[1]} armor`, { kind: "armor" }, of === 1 ? ferro[3] : ferro[2], [...table.armor, ...rowsOf(/^ferro/i)]);
  }

  if (starred) tell(mech, "The sheet marks some items with a star. We read those as gear of the other tech base.");
  tell(mech, "The sheet gives each item its location but not its slot, so the slots are our choice; move them as you like in the editor.");
  if (all.length > 1) tell(mech, `The text holds ${String(all.length)} designs. This is the first; to read another, save it as a file of its own.`);
  if (armorTable.found < 5) tell(mech, "We could not read the whole armor table. Check every armor value against the sheet.");
  if (unknown.size > 0) tell(mech, `We do not know ${[...unknown].join(", ")}. ${unknown.size === 1 ? "It is" : "They are"} in the design under ${unknown.size === 1 ? "its" : "their"} own name; choose the right item in the editor.`);
  if (table.odd.length > 0) tell(mech, `We could not read ${table.odd.length === 1 ? "this line" : "these lines"} of the weapons table: ${table.odd.slice(0, 5).map((line) => `"${line.slice(0, 60)}"`).join(", ")}${table.odd.length > 5 ? ` and ${String(table.odd.length - 5)} more` : ""}.`);
  if (stated === 0 && tons > 0) tell(mech, `The sheet does not give the weight in words we know. Its internal structure is a ${String(tons)}-ton 'Mech's.`);
  if (mech.omni && !podded) tell(mech, "The sheet does not say what is in a pod. Its weapons, ammunition and equipment are read as pods, its jump jets and heat sinks as part of the base; change what differs in the editor.");
  return mech;
}

/** True when a four-legged design's front legs got no armor of their own; they then take the others'. */
function points4(mech: BuilderMech): boolean {
  if (mech.points.LA > 0 || mech.points.LL === 0) return false;
  mech.points.LA = mech.points.LL;
  mech.points.RA = mech.points.RL;
  return true;
}
