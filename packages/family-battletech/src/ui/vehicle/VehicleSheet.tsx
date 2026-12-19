// The printable record sheet of a Combat Vehicle, one SVG of 1700 by 2200 units (Letter proportions, the Classic sheet's own): the vehicle data, the armor and
// structure diagrams, the weapons and equipment inventory, the ammunition and the notes. Our own drawing, with no logos or art; the arrangement of blocks
// follows the publisher's. The type never goes under 20 units. Pure: it reads nothing but its props. The sheet is paper: white, with black ink.
import { ARMOR, ENGINE_TYPES } from "../../data/chassis";
import { bookFormsOf } from "../../data/book-forms";
import type { VehicleSheetKind } from "../../data/book-forms";
import { bookName, bvLabel, bvWord } from "../../data/editions";
import { asksLevels, atLevelThree, listedLevel, namesEras, rulesetOf } from "../../data/rulesets";
import { DEFAULT_LEVEL, levelRow } from "../../rules/levels";
import { mapsheetsText } from "../../rules/catalog";
import type { Catalog, EquipmentRow } from "../../rules/catalog";
import { chosenMunition, nameWithMunition } from "../../rules/munitions";
import { officialLabel } from "../../rules/official";
import { quirkedHeat } from "../../rules/quirks";
import { vehicleBattleValue } from "../../rules/vehicle/battle-value";
import { bv1BesideVehicle } from "../../rules/bv-both";
import { vehicleOfficialState } from "../../rules/vehicle/checks";
import { vehicleCost } from "../../rules/vehicle/cost";
import { omniLinkOf } from "../../rules/omni-core";
import { spaceOfBase } from "../../rules/vehicle/omni";
import { armorLocations, armorTonsByType, crewOf, engineRating, isFlatbed, itemFacts, levelThreeOf, patchworkActive, motiveRowOf, playMovement, rowOf, structurePoints, turretOptions, vehicleLocationName, vehicleTally } from "../../rules/vehicle/vehicle";
import type { VehicleMount, VehicleRecord } from "../../rules/vehicle/vehicle";
import { own } from "../../rules/walk";
import { TRADEMARK_LINE } from "../sheet/RecordSheet";
import { FIXED_SHADE } from "../sheet/CriticalTable";
import { editionLine } from "../sheet/facts";
import { vehicleBookOf } from "./book";
import Frame from "../sheet/Frame";
import QuirkPage, { QuirkLine } from "../sheet/QuirkPage";
import { VehicleModesPage } from "../sheet/TransformPage";
import { HEAT_KEY, sheetQuirks } from "../sheet/quirks";
import type { SheetQuirks } from "../sheet/quirks";
import type { Rect } from "../sheet/Frame";
import { INK, squeeze, wrap } from "../sheet/text";
import VehicleDiagram from "./VehicleDiagram";
import BookVehicleSvg, { weaponLines } from "./BookVehicleSheet";
import { dollCodes, dollFittings, dollMotive } from "./edit";

export const SHEET_WIDTH = 1700;
export const SHEET_HEIGHT = 2200;
/** The strip between the subtitle and the frames' tabs; a quirked unit's subtitle sits a little higher to make the room. */
const QUIRK_ROOM = { x: 42, one: 200, two: [187, 209] as [number, number], widths: [1620, 1620] as [number, number] };
const RECTS = {
  data: { x: 30, y: 235, w: 800, h: 780 },
  armor: { x: 860, y: 235, w: 810, h: 780 },
  inventory: { x: 30, y: 1060, w: 1640, h: 760 },
  notes: { x: 30, y: 1865, w: 1640, h: 230 },
} satisfies Record<string, Rect>;

/** The inventory frame holds this many lines, each this far under the last. */
const INVENTORY_ROWS = 14;
const INVENTORY_ROW = 38;
/** The notes' type: the sheet's usual size, and the smallest the sheet prints for notes that the usual size has no room for. `first` is the first
 * baseline under the frame's top, `foot` the room kept under the last one. */
const NOTES_TYPE = { usual: { size: 24, pitch: 28, first: 62 }, small: { size: 20, pitch: 24, first: 58 }, width: 1560, foot: 12 } as const;

export interface NotesSetting {
  lines: string[];
  size: number;
  pitch: number;
  first: number;
  /** How far the notes frame's top rises into the inventory frame's unused lines, which closes up by as much. */
  lift: number;
}

/** How the notes are set in their frame. Six lines of the usual type fit it. Longer notes make the frame taller, upward, into the lines the inventory does
 * not use; an inventory with too few lines to spare has its notes set in the small type as well. A line is left out only when both run out of room. */
export function notesSetting(noteText: string[], inventoryLines: number): NotesSetting {
  const spare = Math.max(0, INVENTORY_ROWS - inventoryLines) * INVENTORY_ROW;
  // A setting in one type, and whether it holds every line.
  const set = (type: { size: number; pitch: number; first: number }): [NotesSetting, boolean] => {
    const lines = noteText.flatMap((t) => wrap(t, type.size, NOTES_TYPE.width));
    const holds = (lift: number): number => Math.floor((RECTS.notes.h + lift - type.first - NOTES_TYPE.foot) / type.pitch) + 1;
    const need = Math.max(0, lines.length - holds(0)) * type.pitch;
    const lift = Math.min(need, spare);
    return [{ lines: lines.slice(0, holds(lift)), size: type.size, pitch: type.pitch, first: type.first, lift }, need <= spare];
  };
  const [usual, whole] = set(NOTES_TYPE.usual);
  return whole ? usual : set(NOTES_TYPE.small)[0];
}

export interface InventoryRow {
  qty: string;
  name: string;
  location: string;
  heat: string;
  damage: string;
  range: [string, string, string, string];
  /** An item of an OmniVehicle that the base holds (shaded: our own aid, as on the 'Mech sheet). */
  fixed: boolean;
  /** Artillery the book gives its longest range in mapsheets (Master Rules, Revised pp. 122-123): printed across the four range columns, which are dashes here. */
  mapsheets?: number;
}

const dash = (n: number | undefined): string => (n === undefined || n === 0 ? "-" : String(n));
/** The four range columns run from Min (x 1235) to the end of Long (x 1650): the mapsheet reach is centred on them. */
const MAPSHEETS_AT = (1235 + 1650) / 2;
const MAPSHEETS_WIDTH = 1650 - 1235;

/** What an item sold by the ton holds (a cargo space), as the sheet says it after the name. */
const sizeText = (m: VehicleMount, row: EquipmentRow | undefined): string =>
  row?.amount?.unit !== "tons" || m.amount === undefined ? "" : ` (${String(m.amount)} ${m.amount === 1 ? "ton" : "tons"})`;

/** The weapons and equipment inventory, like items in a place together; ammunition is listed apart (`ammoLines`). */
export function inventoryRows(record: VehicleRecord, catalog: Catalog, quirksInPlay = false): InventoryRow[] {
  const rows = new Map<string, InventoryRow & { count: number }>();
  const link = omniLinkOf(record.omni);
  for (const m of record.mounts) {
    const facts = itemFacts(m, record, catalog);
    if (facts.ammo) continue;
    // On a chassis the base's items are fixed, and so is everything on the base's own sheet.
    const fixed = link !== undefined && (link.isBase === true || link.baseMountIds.includes(m.id));
    const printed = facts.weapon || facts.heat > 0 ? String(facts.heat) : "-";
    // With quirks in play a weapon whose heat a quirk changes is a line of its own.
    const heat = quirksInPlay ? quirkedHeat(printed, m.quirks) : printed;
    const size = sizeText(m, facts.row);
    const key = `${m.equipmentId ?? m.name}${size}|${m.location}|${fixed ? "fixed" : "pod"}|${chosenMunition(rowOf(m, record, catalog), m.munition, catalog, record.editionId)?.id ?? ""}|${heat}`;
    const found = rows.get(key);
    if (found) {
      found.count += 1;
      found.qty = String(found.count);
      continue;
    }
    const row = facts.row;
    const range = row?.by?.vehicle?.range ?? row?.range;
    rows.set(key, {
      count: 1,
      fixed,
      qty: "1",
      name: `${nameWithMunition(m.name || row?.name || "Item", row, m.munition, catalog, record.editionId)}${size}`,
      location: vehicleLocationName(m.location),
      heat,
      damage: row?.by?.vehicle?.damage ?? row?.damage ?? "-",
      range: row?.mapsheets === undefined ? [dash(range?.[0]), dash(range?.[1]), dash(range?.[2]), dash(range?.[3])] : ["", "", "", ""],
      ...(row?.mapsheets === undefined ? {} : { mapsheets: row.mapsheets }),
    });
  }
  return [...rows.values()];
}

/** Ammunition bins: name, location and shots (the shots a ton carries times the bin's tons). */
export function ammoLines(record: VehicleRecord, catalog: Catalog): string[] {
  return record.mounts.flatMap((m) => {
    const facts = itemFacts(m, record, catalog);
    if (!facts.ammo) return [];
    const shots = facts.row?.shotsPerTon === undefined ? undefined : Math.floor((facts.row.shotsPerTon * (facts.tons ?? 0) * 1e6) / 1e6);
    return [`${m.name}${shots === undefined ? "" : ` (${String(shots)})`}, ${vehicleLocationName(m.location)}`];
  });
}

/** TechManual p. 20: an OmniVehicle on the ground may carry mechanized battle armor with no loss; airborne and naval ones gain nothing from being Omni. Our reading: the sheet type "ground" (tracked, wheeled, hover, WiGE) is ground-based, since the page names only airships, fixed-wing, naval and VTOL vehicles as gaining nothing. */
const MECHANIZED_BA_NOTE = "A ground OmniVehicle may carry a squad of mechanized battle armor with no loss in performance (TechManual p. 20).";

export function sheetTitle(record: VehicleRecord): string {
  return `${record.name.chassis} ${record.name.model}`.trim() || "Unnamed vehicle";
}

/** What Level Three adds to the type line: a second turret, sponsons, a chin turret and the rotor arrangement (Maximum Tech pp. 65-66). */
function levelThreeTypeText(record: VehicleRecord): string {
  const turrets = turretOptions(record);
  const parts = [turrets.second === true ? "a second turret" : "", turrets.sponsons === true ? "sponson turrets" : "", turrets.chin === true ? "a chin turret" : "", record.levelThree?.rotors === "dual" ? "dual rotors" : record.levelThree?.rotors === "co-axial" ? "co-axial rotors" : ""].filter((p) => p !== "");
  return parts.length === 0 ? "" : `${record.turret ? " and " : ", with "}${parts.join(", ")}`;
}

/** The vehicle's quirks as its sheet words them, a weapon's with its name and location. */
export function vehicleSheetQuirks(record: VehicleRecord): SheetQuirks | undefined {
  return sheetQuirks(record, (m) => `${m.name}, ${vehicleLocationName(m.location)}`);
}

const TECH = { "inner-sphere": "Inner Sphere", clan: "Clan", mixed: "Mixed" } as const;

/** `quirksInPlay` marks the heat a quirk changes and adds the page of quirk effects. */
export default function VehicleSheet({ record, catalog, textHeading, quirksInPlay = false }: { record: VehicleRecord; catalog: Catalog; textHeading?: string; quirksInPlay?: boolean }) {
  const name = sheetTitle(record);
  const nameSize = Math.min(84, Math.floor(1020 / (Math.max(name.length, 1) * 0.62)));
  const motive = motiveRowOf(record);
  const rating = engineRating(record);
  const bv = vehicleBattleValue(record, catalog);
  const move = playMovement(record);
  const cost = vehicleCost(record, catalog);
  const tally = vehicleTally(record, catalog);
  const official = officialLabel(vehicleOfficialState(record));
  const mark = official.badge === "OFFICIAL" ? `OFFICIAL: ${official.detail}` : official.badge;
  const armorName = own(ARMOR.types, record.armor.type) ? (ARMOR.types[record.armor.type]?.name ?? record.armor.type) : record.armor.type;
  const sinks = Math.max(0, record.heatSinks.count);
  // Under an edition with a vehicle book of its own the sheet names the edition where a year would go (the book dates nothing) and says it was built from that book.
  const ruleset = rulesetOf(record.editionId);
  const book = vehicleBookOf(record.editionId);
  const link = omniLinkOf(record.omni);
  const onBase = link?.isBase === true;
  // The base is not a unit and has no Battle Value: where it would go the sheet says what the base leaves for pods, the body and the turret apart (TechManual p. 109).
  const space = onBase ? spaceOfBase(record, catalog) : undefined;
  const derived = (bv.derivedItems ?? []).join(", ");
  // A book that prints no Battle Value of any kind (BattleTech, Second Edition) has no row for one: no label, no figure and no stand-in.
  const bvRow: [string, string] | undefined =
    space !== undefined
      ? ["Pod space", `${String(space.tons)} tons${space.turretTons === undefined ? "" : ` (turret ${String(space.turretTons)} tons)`}, ${String(space.items)} items`]
      : bvLabel(record.editionId, "vehicle") === undefined
        ? undefined
        : [bvWord(record.editionId, "vehicle"), `${bv.total.toLocaleString("en-US")}${derived === "" ? "" : ` (derived: ${derived})`}`];
  // A vehicle carrying an older edition's item prints that edition's BV1 beside the BV2 (plan 1998, task 5).
  const beside = space === undefined ? bv1BesideVehicle(record, catalog) : undefined;
  const data: [string, string][] = [
    ["Type", `${motive?.label ?? record.motive}${record.turret ? ", with a turret" : ""}${levelThreeTypeText(record)}${isFlatbed(record) ? ", flatbed" : ""}`],
    ["Tonnage", `${String(record.tons)} tons`],
    ["Tech base", TECH[record.techBase]],
    namesEras(ruleset) ? ["Year", record.year === null ? "not set" : String(record.year)] : ["Rules edition", editionLine(record.editionId, ruleset)],
    // An edition that gives its levels by list (Level Two and Level Three) prints the unit's level beside its edition, as the 'Mech sheet does.
    ...(asksLevels(ruleset) && !namesEras(ruleset) ? [["Rules level", levelRow(record.rulesLevel ?? DEFAULT_LEVEL, ruleset).label] as [string, string]] : []),
    ["Cruising MP", String(move.cruise)],
    ["Flank MP", `${String(move.flank)}${move.boosted === undefined ? "" : ` (${String(move.boosted.flank)} boosted)`}`],
    ["Engine", `${own(ENGINE_TYPES.types, record.engine.type) ? (ENGINE_TYPES.types[record.engine.type]?.name ?? record.engine.type) : record.engine.type}${rating === null ? "" : `, rating ${String(rating)}`}`],
    ["Armor", patchworkActive(record) ? `Patchwork: ${Object.entries(armorTonsByType(record)).map(([type, t]) => `${own(ARMOR.types, type) ? (ARMOR.types[type]?.name ?? type) : type} ${String(t ?? 0)} ${t === 1 ? "ton" : "tons"}`).join(", ")}` : `${armorName}, ${String(record.armor.tons)} tons`],
    ["Structure", `${String(structurePoints(record))} points a location`],
    ["Heat sinks", String(sinks)],
    ["Crew", String(crewOf(record))],
    // A convertible's mode sheet is not weighed or priced on its own: its weight and cost are those of its one build.
    ["Weight used", record.modeSheetOf === undefined ? `${String(tally.total)} of ${String(record.tons)} tons` : `${String(record.tons)} tons, the build's`],
    ...(bvRow === undefined ? [] : [bvRow]),
    ...(beside === undefined ? [] : [["BV1", `${beside.atLeast ? "at least " : ""}${beside.total.toLocaleString("en-US")} (${beside.book})`] as [string, string]]),
    ["Cost", record.modeSheetOf !== undefined ? "the build's" : cost.none === true ? "not printed" : `${cost.total.toLocaleString("en-US")} C-bills`],
  ];
  // The data frame holds fourteen rows at 50 units; one more (the edition's level) takes them closer.
  const rowGap = data.length > 14 ? 46 : 50;
  const rows = inventoryRows(record, catalog, quirksInPlay);
  const quirks = vehicleSheetQuirks(record);
  const adjusted = rows.some((row) => row.heat.endsWith("*"));
  const ammo = ammoLines(record, catalog);
  const locations = armorLocations(record).map((code) => ({ code, name: vehicleLocationName(code), armor: record.armor.points[code] ?? 0, structure: structurePoints(record) }));
  const columns = [
    { x: 50, w: 70, label: "Qty" },
    { x: 125, w: 560, label: "Type" },
    { x: 690, w: 240, label: "Location" },
    { x: 935, w: 90, label: "Heat" },
    { x: 1030, w: 200, label: "Damage" },
    { x: 1235, w: 90, label: "Min" },
    { x: 1330, w: 100, label: "Short" },
    { x: 1435, w: 110, label: "Medium" },
    { x: 1550, w: 100, label: "Long" },
  ];
  const ground = motive?.sheet === "ground";
  // The mechanized battle armor rule is TechManual's (p. 20); the book of an older edition has none.
  const omniNotes = link === undefined ? [] : [...(ground && book === undefined ? [MECHANIZED_BA_NOTE] : [])];
  // A Level Three vehicle (or one that carries an item Maximum Tech lists) is built from that book too, and the book's name goes with the Master Rules book's.
  const three = levelThreeOf(record);
  const usesThree = three !== undefined && (atLevelThree(ruleset, record.rulesLevel) || record.mounts.some((m) => m.equipmentId !== null && listedLevel("equipment", m.equipmentId, ruleset)?.book === three.book));
  const builtFrom = book === undefined ? bookName("TechManual") : usesThree && three !== undefined ? `${book.name} and ${three.book}` : book.name;
  const noteText = [record.notes["notes"], ...omniNotes, ...move.notes, ...(bv.levelThreeNote === undefined ? [] : [bv.levelThreeNote]), `Not an official record sheet. Made with Salvage Rights, an unofficial fan project. Built from ${builtFrom}: combat vehicle construction.`].filter((t): t is string => t !== undefined && t !== "");
  const notes = notesSetting(noteText, rows.length);
  const inventoryRect: Rect = { ...RECTS.inventory, h: RECTS.inventory.h - notes.lift };
  const notesRect: Rect = { ...RECTS.notes, y: RECTS.notes.y - notes.lift, h: RECTS.notes.h + notes.lift };
  // The Manual and the Compendium print vehicle sheets of their own: their editions draw those, with the same text copy below.
  const bookForm = bookFormsOf(record.editionId)?.vehicle;
  const bookKind: VehicleSheetKind = motive?.sheet ?? "ground";
  return (
    <>
      {bookForm !== undefined ? (
        <BookVehicleSvg record={record} catalog={catalog} form={bookForm} kind={bookKind} name={name} mark={mark} markOfficial={official.badge === "OFFICIAL"} weapons={weaponLines(rows, ammo)} notes={noteText} />
      ) : (
      <svg className="bt-sheet" viewBox={`0 0 ${String(SHEET_WIDTH)} ${String(SHEET_HEIGHT)}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={`${name} record sheet`}>
        <rect width={SHEET_WIDTH} height={SHEET_HEIGHT} fill="#fff" />
        <text className="bt-sheet__head" x={40} y={40 + nameSize * 0.8} fontSize={nameSize} fill={INK}>
          {name}
        </text>
        <text x={42} y={quirks ? 164 : 170} fontSize={34} fontWeight={700} fill={INK}>
          {`Combat vehicle record sheet (${motive?.sheet ?? "ground"})`}
        </text>
        <text className="bt-sheet__head" x={1670} y={170} fontSize={24} textAnchor="end" letterSpacing={3} fill={INK}>
          SALVAGE RIGHTS
        </text>
        <text x={1670} y={142} fontSize={26} fontWeight={700} textAnchor="end" fill={INK} data-official={official.badge === "OFFICIAL"} {...squeeze(mark, 26, 600, true)}>
          {mark}
        </text>

        {quirks && <QuirkLine line={quirks.line} room={QUIRK_ROOM} />}

        <Frame rect={RECTS.data} title="VEHICLE DATA">
          {data.map(([label, value], i) => (
            <g key={label}>
              <text x={RECTS.data.x + 30} y={RECTS.data.y + 80 + i * rowGap} fontSize={30} fontWeight={700} fill={INK}>
                {label}
              </text>
              <text x={RECTS.data.x + 290} y={RECTS.data.y + 80 + i * rowGap} fontSize={30} fill={INK} {...squeeze(value, 30, RECTS.data.w - 320)}>
                {value}
              </text>
            </g>
          ))}
        </Frame>

        <Frame rect={RECTS.armor} title="ARMOR AND STRUCTURE">
          <VehicleDiagram locations={locations} use="armor" motive={dollMotive(record)} fittings={dollFittings(record)} codes={dollCodes(record)} ink={INK} label={`${name} armor points`} rect={{ x: RECTS.armor.x + 20, y: RECTS.armor.y + 40, w: RECTS.armor.w - 40, h: RECTS.armor.h - 60 }} />
        </Frame>

        <Frame rect={inventoryRect} title="WEAPONS AND EQUIPMENT INVENTORY">
          {columns.map((c) => (
            <text key={c.label} x={c.x} y={RECTS.inventory.y + 80} fontSize={24} fontWeight={700} fill={INK}>
              {c.label}
            </text>
          ))}
          <line x1={50} x2={1650} y1={RECTS.inventory.y + 92} y2={RECTS.inventory.y + 92} stroke={INK} strokeWidth={2} />
          {rows.slice(0, INVENTORY_ROWS).map((row, i) => {
            const y = RECTS.inventory.y + 130 + i * INVENTORY_ROW;
            // Artillery with a range in mapsheets prints it once, centred across the four range columns (as the 'Mech sheet does).
            const cells = row.mapsheets === undefined ? [row.qty, row.name, row.location, row.heat, row.damage, ...row.range] : [row.qty, row.name, row.location, row.heat, row.damage];
            const shade = row.fixed ? <rect key={`shade-${String(i)}`} data-fixed="" x={40} y={y - 28} width={1620} height={36} fill={FIXED_SHADE} /> : null;
            const reach = row.mapsheets === undefined ? null : mapsheetsText(row.mapsheets);
            return [shade, ...cells.map((cell, ci) => (
              <text key={`${String(i)}-${String(ci)}`} x={(columns[ci]?.x ?? 0)} y={y} fontSize={26} fill={INK} {...squeeze(cell, 26, columns[ci]?.w ?? 100)}>
                {cell}
              </text>
            )), reach === null ? null : (
              <text key={`${String(i)}-mapsheets`} x={MAPSHEETS_AT} y={y} fontSize={26} textAnchor="middle" fill={INK} {...squeeze(reach, 26, MAPSHEETS_WIDTH)}>
                {reach}
              </text>
            )];
          })}
          {link !== undefined && (
            <text x={50} y={RECTS.inventory.y + 745 - notes.lift} fontSize={22} fill={INK}>
              Shaded lines are fixed in the base (our own aid, not on the published sheet).
            </text>
          )}
          {adjusted && (
            <text x={1650} y={RECTS.inventory.y + 745 - notes.lift} fontSize={22} textAnchor="end" fill={INK}>
              {HEAT_KEY}
            </text>
          )}
          {rows.length > INVENTORY_ROWS && (
            <text x={50} y={RECTS.inventory.y + 130 + INVENTORY_ROWS * INVENTORY_ROW} fontSize={22} fill={INK}>{`and ${String(rows.length - INVENTORY_ROWS)} more lines, listed in the text copy`}</text>
          )}
          <text x={50} y={RECTS.inventory.y + 700 - notes.lift} fontSize={24} fontWeight={700} fill={INK}>
            Ammo:
          </text>
          {wrap(ammo.length === 0 ? "none" : ammo.join("; "), 24, 1480).slice(0, 2).map((line, i) => (
            <text key={line} x={150} y={RECTS.inventory.y + 700 - notes.lift + i * 30} fontSize={24} fill={INK}>
              {line}
            </text>
          ))}
        </Frame>

        <Frame rect={notesRect} title="NOTES">
          {notes.lines.map((line, i) => (
            <text key={`${String(i)}-${line}`} data-note-line="" x={50} y={notesRect.y + notes.first + i * notes.pitch} fontSize={notes.size} fill={INK}>
              {line}
            </text>
          ))}
        </Frame>

        <text x={SHEET_WIDTH / 2} y={2194} fontSize={20} textAnchor="middle" fill={INK} {...squeeze(TRADEMARK_LINE, 20, 1640)}>
          {TRADEMARK_LINE}
        </text>
      </svg>
      )}
      <section className="sr-visually-hidden bt-sheet-text" aria-labelledby={`sheet-text-${record.id}`}>
        <h2 id={`sheet-text-${record.id}`}>{textHeading ?? "The record sheet as text"}</h2>
        <dl>
          {data.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          <div>
            <dt>Official</dt>
            <dd>{official.detail ? `${official.badge}, ${official.detail}` : official.badge}</dd>
          </div>
          {quirks && (
            <div>
              <dt>Quirks</dt>
              <dd>{quirks.line}</dd>
            </div>
          )}
        </dl>
        <table>
          <caption>Weapons and equipment inventory</caption>
          <thead>
            <tr>
              {["Qty", "Type", "Location", "Heat", "Damage", "Min", "Short", "Medium", "Long"].map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                <td>{row.qty}</td>
                <td>{row.name}</td>
                <td>{row.location}</td>
                <td>{row.heat}</td>
                <td>{row.damage}</td>
                {row.mapsheets === undefined ? row.range.map((r, ri) => <td key={ri}>{r}</td>) : <td colSpan={4}>{mapsheetsText(row.mapsheets)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
        {adjusted && <p>{HEAT_KEY}</p>}
        <p>{`Ammo: ${ammo.length === 0 ? "none" : ammo.join("; ")}`}</p>
        {record.notes["notes"] !== undefined && record.notes["notes"] !== "" && <p>{record.notes["notes"]}</p>}
        {[...omniNotes, ...move.notes, ...(bv.levelThreeNote === undefined ? [] : [bv.levelThreeNote])].map((note) => (
          <p key={note}>{note}</p>
        ))}
        <h3>Armor and structure points</h3>
        <ul>
          {locations.map((l) => (
            <li key={l.code}>{`${l.name}: armor ${String(l.armor)}, structure ${String(l.structure)}`}</li>
          ))}
        </ul>
      </section>
      <VehicleModesPage record={record} title={name} />
      {quirksInPlay && quirks && <QuirkPage title={name} quirks={quirks} adjusted={adjusted} />}
    </>
  );
}
