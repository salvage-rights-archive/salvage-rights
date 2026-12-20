// The printable battle armor record sheet: one SVG of 1700 by 2200 units (Letter proportions, the Classic sheet's own), our own drawing in the
// arrangement of the Total Warfare Battle Armor Record Sheet (the publisher's blank, marked for personal reproduction: one block for the squad or
// Point with its type, skills, movement, weapons, the four capability boxes, a row for each trooper with its own point then its armor points, and the
// armor line), with the Leg Attacks and Swarm Attacks tables beside it. No logo or art. Pure: it reads nothing but its props; the sheet is paper.
import { armorTypeOf, unitWord, weightClassOf } from "../../data/battlearmor";
import { build, figuresOf, isApWeapon, locationName, shotsOf, carriesShots } from "../../rules/battlearmor/construct";
import { officialState } from "../../rules/battlearmor/checks";
import { battleValue } from "../../rules/battlearmor/bv";
import type { BaMount, BaRecord } from "../../rules/battlearmor/record";
import type { Catalog } from "../../rules/catalog";
import { nameWithMunition } from "../../rules/munitions";
import { officialLabel } from "../../rules/official";
import { tidy } from "../../rules/walk";
import Frame from "../sheet/Frame";
import { TRADEMARK_LINE } from "../sheet/RecordSheet";
import { INK, squeeze } from "../sheet/text";
import WrappedText, { wrappedLines } from "../sheet/WrappedText";
import BaSheetTroopers from "./BaSheetTroopers";
import { bvWord } from "../../data/editions";

export const SHEET_WIDTH = 1700;
export const SHEET_HEIGHT = 2200;

interface Line {
  label: string;
  damage: string;
  range: string[];
}
const dash = (n: number) => (n === 0 ? "-" : String(n));

interface Lines {
  weapons: Line[];
  items: string[];
}

/** The weapons the sheet lists, each with its damage and the four range bands, and the other items by name: what every suit carries (the squad
 * support weapon among it, marked), then what is one trooper's, by trooper. */
export function linesOf(record: BaRecord, catalog: Catalog): Lines & { own: (Lines & { trooper: number })[] } {
  const isOwn = (m: BaMount) => m.trooper !== undefined && !m.squadSupport;
  const troopers = [...new Set(record.mounts.filter(isOwn).map((m) => m.trooper ?? 0))].sort((a, b) => a - b);
  return {
    ...linesFor(record, record.mounts.filter((m) => !isOwn(m)), catalog),
    own: troopers.map((trooper) => ({ trooper, ...linesFor(record, record.mounts.filter((m) => isOwn(m) && m.trooper === trooper), catalog) })),
  };
}

function linesFor(record: BaRecord, mounts: BaMount[], catalog: Catalog): Lines {
  const weapons: Line[] = [];
  const items: string[] = [];
  for (const mount of mounts) {
    const mark = mount.squadSupport ? " (squad support weapon)" : "";
    const figures = figuresOf(mount, catalog, record.editionId, record.weightClass);
    if (!figures) {
      items.push(`${mount.name || "Unknown item"}${mark} (${locationName(mount.location)})`);
      continue;
    }
    const { row } = figures;
    const name = `${nameWithMunition(row.name.replace(/ \(Battle Armor\)$/, ""), row, mount.munition, catalog, record.editionId)}${mark}`;
    const where = locationName(mount.location);
    if (isApWeapon(mount, row)) {
      items.push(`${name} (anti-personnel)${mount.location === "" ? "" : `, ${where}`}`);
    } else if (row.kind === "weapon") {
      const label = carriesShots(row) ? `${name} (${String(shotsOf(mount))} shots), ${where}` : `${name}, ${where}`;
      weapons.push({ label, damage: row.damage ?? "-", range: (row.range ?? [0, 0, 0, 0]).map(dash) });
    } else items.push(`${name}${mount.size === undefined ? "" : ` (${String(mount.size)} kg)`}, ${where}`);
  }
  return { weapons, items };
}

/** "2 x Extra magazine": the same item twice is named once. */
const counted = (items: readonly string[]): string[] =>
  [...new Set(items)].map((item) => {
    const n = items.filter((one) => one === item).length;
    return n === 1 ? item : `${String(n)} x ${item}`;
  });

/** The largest of `sizes` at which the text takes no more than `height`, with its lines; undefined where it takes more at all of them. */
function fitText(text: string, sizes: readonly number[], width: number, height: number): { size: number; lines: number } | undefined {
  return sizes.map((size) => ({ size, lines: wrappedLines(text, size, width).length })).find((one) => one.lines * one.size * 1.2 <= height);
}

const CHECKS = (b: ReturnType<typeof build>) => [
  ["Mechanized", b.capabilities.mechanized],
  ["Swarm", b.capabilities.swarm],
  ["Leg", b.capabilities.leg],
] as const;

export default function BaSheet({ record, catalog }: { record: BaRecord; catalog: Catalog }) {
  const b = build(record, catalog);
  const cls = weightClassOf(record.weightClass);
  const armor = armorTypeOf(record.armor.type);
  const { weapons, items, own } = linesOf(record, catalog);
  // The table's rows: every suit's weapons, then under each trooper's number what is that trooper's alone.
  const rows: (Line | { heading: string })[] = [
    ...weapons.slice(0, 8),
    ...own.flatMap((o) => [{ heading: `Trooper ${String(o.trooper)} only:${o.items.length ? ` ${o.items.join("; ")}` : ""}` }, ...o.weapons]),
  ];
  // Eight rows fit at full height; more are set closer.
  const step = Math.min(38, Math.floor(304 / Math.max(1, rows.length - 1)));
  const size = Math.min(24, step - 2);
  // The other items take the room the weapons leave above them, on as many lines as they need.
  const itemText = items.length === 0 ? "Other equipment: none" : `Other equipment: ${counted(items).join("; ")}`;
  const itemFit = fitText(itemText, [24, 22, 20, 18, 16], 1040, Math.max(30, 310 - Math.max(0, rows.length - 1) * step));
  const bv = battleValue(record, catalog);
  const official = officialLabel(officialState(record));
  const name = `${record.name.chassis} ${record.name.model}`.trim() || "Unnamed battle armor";
  const nameSize = Math.min(84, Math.floor(1020 / (Math.max(name.length, 1) * 0.62)));
  const word = unitWord(record.techBase);
  const other = [b.moves.jump > 0 && `Jump ${String(b.moves.jump)}`, b.moves.vtol > 0 && `VTOL ${String(b.moves.vtol)}`, b.moves.umu > 0 && `UMU ${String(b.moves.umu)}`].filter(Boolean).join(", ");
  const mods = [
    armor?.rangeMods && `To-hit against it at short, medium, long: +${armor.rangeMods.join("/+")}`,
    armor?.moveMods && `To-hit by hexes moved 0, 1, 2, 3 or more: +${armor.moveMods.slice(0, 3).join("/+")}/+0`,
    armor?.invisibleToProbes && "Not seen by active probes",
    armor?.ignoresHeat && "Ignores damage from heat-causing weapons",
  ].filter(Boolean) as string[];
  const troopersH = Math.ceil(Math.max(1, Math.min(6, record.troopers)) / 3) * 300;
  const unitTop = 240;
  const troopersTop = unitTop + 760;
  const height = troopersTop + troopersH + 150 - unitTop;
  const x = 60;
  // The unit's own note (whose design it is, what was kept of it) goes under the squad.
  const note = record.notes["notes"] ?? "";
  const noteTop = unitTop + height + 60;
  const noteFit = fitText(note, [24, 22, 20, 18, 16, 14], 1580, SHEET_HEIGHT - 100 - (noteTop + 60)) ?? { size: 14, lines: wrappedLines(note, 14, 1580).length };
  const cols = [560, 760, 860, 960, 1060];
  return (
    <svg className="bt-sheet" viewBox={`0 0 ${String(SHEET_WIDTH)} ${String(SHEET_HEIGHT)}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={`${name} record sheet`}>
      <rect width={SHEET_WIDTH} height={SHEET_HEIGHT} fill="#fff" />
      <text className="bt-sheet__head" x={40} y={30 + nameSize * 0.8} fontSize={nameSize} fill={INK} {...squeeze(name, nameSize, 1100)}>
        {name}
      </text>
      <text x={42} y={170} fontSize={34} fontWeight={700} fill={INK}>
        Battle armor record sheet
      </text>
      <text x={42} y={204} fontSize={22} fill={INK}>
        {`${cls?.label ?? record.weightClass} ${record.body}, ${record.techBase === "clan" ? "Clan" : "Inner Sphere"}, ${String(record.troopers)} troopers. ${bvWord(record.editionId, "battlearmor")} ${String(bv.total)}.`}
      </text>
      <text className="bt-sheet__head" x={1670} y={170} fontSize={24} textAnchor="end" letterSpacing={3} fill={INK}>
        SALVAGE RIGHTS
      </text>
      <text x={1670} y={142} fontSize={26} fontWeight={700} textAnchor="end" fill={INK} data-official={official.badge === "OFFICIAL"} {...squeeze(`${official.badge} ${official.detail}`.trim(), 26, 560, true)}>
        {`${official.badge} ${official.detail}`.trim()}
      </text>

      <Frame rect={{ x: 30, y: unitTop, w: 1130, h: height }} title={`BATTLE ARMOR: ${word.toUpperCase()}`}>
        <text x={x} y={unitTop + 80} fontSize={28} fill={INK}>{`Type: ${name}`}</text>
        <text x={x} y={unitTop + 128} fontSize={28} fill={INK}>{`Gunnery skill: ${String(record.skills.gunnery)}      Anti-'Mech skill: ${String(record.skills.antiMech)}`}</text>
        <text x={x} y={unitTop + 176} fontSize={28} fill={INK}>{`Ground MP: ${String(b.moves.ground)}      Other MP: ${other || "none"}`}</text>
        <text x={x} y={unitTop + 240} fontSize={26} fontWeight={700} fill={INK}>Weapons and equipment</text>
        {["Dmg", "Min", "Sht", "Med", "Lng"].map((h, i) => (
          <text key={h} x={cols[i] ?? 0} y={unitTop + 240} fontSize={24} fontWeight={700} fill={INK}>{h}</text>
        ))}
        {rows.map((w, i) =>
          "heading" in w ? (
            <text key={`${w.heading}-${String(i)}`} x={x} y={unitTop + 280 + i * step} fontSize={size} fontWeight={700} fill={INK} {...squeeze(w.heading, size, 1040, true)}>{w.heading}</text>
          ) : (
            <g key={`${w.label}-${String(i)}`}>
              <text x={x} y={unitTop + 280 + i * step} fontSize={size} fill={INK} {...squeeze(w.label, size, 480)}>{w.label}</text>
              {[w.damage, ...w.range].map((v, c) => (
                <text key={c} x={cols[c] ?? 0} y={unitTop + 280 + i * step} fontSize={size} fill={INK}>{v}</text>
              ))}
            </g>
          ),
        )}
        {itemFit === undefined ? (
          <text x={x} y={unitTop + 600} fontSize={16} fill={INK} {...squeeze(itemText, 16, 1040)}>{itemText}</text>
        ) : (
          <WrappedText x={x} y={unitTop + 600 - (itemFit.lines - 1) * itemFit.size * 1.2} size={itemFit.size} max={1040} lineHeight={itemFit.size * 1.2} text={itemText} />
        )}
        {CHECKS(b).map(([label, on], i) => (
          <g key={label}>
            <rect x={x + i * 300} y={unitTop + 650} width={34} height={34} fill={on ? INK : "#fff"} stroke={INK} strokeWidth={3} />
            <text x={x + i * 300 + 48} y={unitTop + 678} fontSize={26} fill={INK}>{`${label}: ${on ? "yes" : "no"}`}</text>
          </g>
        ))}
        <BaSheetTroopers record={record} rect={{ x, y: troopersTop, w: 1010, h: troopersH }} />
        <text x={x} y={troopersTop + troopersH + 50} fontSize={26} fill={INK} {...squeeze(`Armor: ${armor?.label ?? record.armor.type}${mods.length ? `. ${mods.join(". ")}` : ""}`, 26, 1040)}>
          {`Armor: ${armor?.label ?? record.armor.type}${mods.length ? `. ${mods.join(". ")}` : ""}`}
        </text>
        <text x={x} y={troopersTop + troopersH + 96} fontSize={24} fill={INK}>
          {`${b.suits ? "Heaviest suit" : "Weight"} ${String(tidy(b.totalKg))} kg of ${String(cls?.maxKg ?? 0)}. Each suit has ${String(record.armor.points)} armor points and the trooper.`}
        </text>
      </Frame>

      <Frame rect={{ x: 1190, y: 240, w: 480, h: 300 }} title="LEG ATTACKS">
        <text x={1220} y={320} fontSize={24} fontWeight={700} fill={INK}>Troopers active: to-hit</text>
        {[["4 to 6", "+0"], ["3", "+2"], ["2", "+5"], ["1", "+7"]].map(([n, m], i) => (
          <text key={n} x={1220} y={364 + i * 40} fontSize={26} fill={INK}>{`${n ?? ""}: ${m ?? ""}`}</text>
        ))}
      </Frame>
      <Frame rect={{ x: 1190, y: 600, w: 480, h: 220 }} title="SWARM ATTACKS">
        <text x={1220} y={680} fontSize={24} fontWeight={700} fill={INK}>Troopers active: to-hit</text>
        {[["4 to 6", "+2"], ["1 to 3", "+5"]].map(([n, m], i) => (
          <text key={n} x={1220} y={724 + i * 40} fontSize={26} fill={INK}>{`${n ?? ""}: ${m ?? ""}`}</text>
        ))}
      </Frame>

      {note !== "" && (
        <Frame rect={{ x: 30, y: noteTop, w: 1640, h: 70 + noteFit.lines * noteFit.size * 1.2 }} title="NOTES">
          <WrappedText x={x} y={noteTop + 66} size={noteFit.size} max={1580} lineHeight={noteFit.size * 1.2} text={note} data-testid="sheet-note" />
        </Frame>
      )}

      <text x={40} y={SHEET_HEIGHT - 40} fontSize={18} fill={INK} {...squeeze(TRADEMARK_LINE, 18, 1620)}>
        {TRADEMARK_LINE}
      </text>
    </svg>
  );
}
