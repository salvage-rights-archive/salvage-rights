// The ProtoMech record sheet: a Point of up to five ProtoMechs on one page (Total Warfare), our own drawing on 1700 by 2200 units, the Classic sheet's
// proportions, with no logos or art. Each ProtoMech has its data, its armor and structure diagrams (the plain stand-in, ProtoDiagram) and its weapons
// inventory. Pure: it reads nothing but its props. The sheet is paper: white, with black ink. The type never goes under 20 units.
import { PROTO_GLIDER, PROTO_LOCATION_NAMES } from "../../data/protomech";
import type { Catalog } from "../../rules/catalog";
import { armorPoints, locationsOf, mountName, plainRun, rowOf, runMP, structurePoints, structureRow, takesPiercing } from "../../rules/protomech/build";
import { isGlider, isLapm, lapmFighter, speedLabels } from "../../rules/protomech/config";
import { jumpMP, jumpSystemOf, optionSummary, wingBonus } from "../../rules/protomech/options";
import { protoBattleValueFor } from "../../rules/protomech/battle-value";
import { protoCost } from "../../rules/protomech/rating";
import { protoOfficialState } from "../../rules/protomech/official";
import { officialLabel } from "../../rules/official";
import { protoTitle } from "../../rules/protomech/record";
import type { ProtoRecord } from "../../rules/protomech/record";
import Frame from "../sheet/Frame";
import { TRADEMARK_LINE } from "../sheet/RecordSheet";
import { INK, squeeze } from "../sheet/text";
import WrappedText, { fitText } from "../sheet/WrappedText";
import ProtoDiagram from "./ProtoDiagram";
import { bvLabel, bvWord } from "../../data/editions";
import { rulesetOf } from "../../data/rulesets";
import { editionLine } from "../sheet/facts";
import { protoBookOf } from "../../rules/protomech/edition";
import { protoSheetBook } from "./book";

export const SHEET_WIDTH = 1700;
export const SHEET_HEIGHT = 2200;
export const POINT_SIZE = 5;
const BLOCK_TOP = 250;
const BLOCK_HEIGHT = 376;
const BLOCK_GAP = 8;

/** The weapons inventory lines of one ProtoMech, as the sheet prints them. */
export function inventoryOf(record: ProtoRecord, catalog: Catalog): { location: string; name: string; damage: string; range: string; ammo: string; piercing: string }[] {
  const order = ["t", "la", "ra", "mg"];
  const rank = (code: string) => (order.includes(code) ? order.indexOf(code) : order.length);
  return [...record.mounts]
    .sort((a, b) => rank(a.location) - rank(b.location))
    .map((mount) => {
      const row = rowOf(catalog, record, mount);
      const range = row?.range;
      const location = mount.location === "t" ? (mount.rear === true ? "Torso (R)" : "Torso") : (PROTO_LOCATION_NAMES[mount.location] ?? mount.location);
      return {
        location,
        name: mountName(mount) || "Unnamed item",
        damage: row?.damage ?? "",
        range: range === undefined ? "" : `${String(range[1])}/${String(range[2])}/${String(range[3])}`,
        ammo: mount.shots !== undefined && mount.shots > 0 ? String(mount.shots) : "",
        piercing: takesPiercing(mount, record.editionId) && mount.shots !== undefined && mount.shots > 0 && (mount.apShots ?? 0) > 0 ? String(Math.min(mount.shots, mount.apShots ?? 0)) : "",
      };
    });
}

/** The facts of one block, in the sheet's words. */
/** The fighter mode of a Land-Air ProtoMech, for the sheet: "fighter Safe/Max Thrust 5/8, 30 fuel". */
export function fighterLine(record: ProtoRecord): string {
  const f = lapmFighter(record);
  return `fighter Safe/Max Thrust ${String(f.safe)}/${String(f.max)}, ${String(f.fuel)} fuel`;
}

export function protoFacts(record: ProtoRecord, catalog: Catalog) {
  const bv = protoBattleValueFor(record, catalog);
  const row = structureRow(record);
  const locations = locationsOf(record).map((code) => ({ code, name: PROTO_LOCATION_NAMES[code] ?? code, armor: record.armor[code] ?? 0, structure: row?.structure[code] }));
  return {
    title: protoTitle(record) || "Unnamed ProtoMech",
    tons: String(record.tons),
    body: record.configuration,
    walkLabel: speedLabels(record).walk,
    runLabel: speedLabels(record).run,
    walk: String(record.walk),
    run: record.booster && !isGlider(record) ? `${String(plainRun(record.walk))} (${String(runMP(record))})` : String(plainRun(record.walk)),
    // A glider moves 1 MP on the ground and does not jump (IO:AE p. 93).
    jumpLabel: isGlider(record) ? "Ground MP" : (jumpSystemOf(record)?.unit ?? "Jumping MP"),
    jump: isGlider(record) ? String(PROTO_GLIDER.groundMP) : wingBonus(record) > 0 ? `${String(record.jump)} (${String(jumpMP(record))} with wing)` : String(record.jump),
    // A Land-Air ProtoMech carries its fighter mode in the options line: there is no room for another row.
    options: [...optionSummary(record), ...(isLapm(record) ? [fighterLine(record)] : [])].join(", "),
    heatSinks: String(record.heatSinks),
    bv: String(bv.total),
    cost: protoCost(record, catalog).total.toLocaleString("en-US"),
    armorPoints: armorPoints(record),
    structurePoints: structurePoints(record) ?? 0,
    locations,
    inventory: inventoryOf(record, catalog),
    official: officialLabel(protoOfficialState(record)),
  };
}

function Block({ record, catalog, index, y, edition }: { record: ProtoRecord; catalog: Catalog; index: number; y: number; edition: boolean }) {
  const facts = protoFacts(record, catalog);
  const x = 30;
  const rect = { x, y, w: SHEET_WIDTH - 60, h: BLOCK_HEIGHT };
  const lines: [string, string][] = [
    ["Tonnage", facts.tons],
    [facts.walkLabel, facts.walk],
    [facts.runLabel, facts.run],
    [facts.jumpLabel, facts.jump],
    ["Heat sinks", facts.heatSinks],
    [bvWord(record.editionId, "protomech"), facts.bv],
  ];
  const inventoryX = x + 1000;
  return (
    <Frame rect={rect} title={`PROTOMECH ${String(index + 1)}`}>
      <text x={x + 24} y={y + 62} fontSize={34} fontWeight={700} fill={INK} {...squeeze(facts.title, 34, 370, true)}>
        {facts.title}
      </text>
      {edition && (
        <text x={x + 24} y={y + 88} fontSize={20} fill={INK} {...squeeze(editionLine(record.editionId, rulesetOf(record.editionId)), 20, 340)}>
          {editionLine(record.editionId, rulesetOf(record.editionId))}
        </text>
      )}
      {lines.map(([label, value], i) => (
        <g key={label}>
          <text x={x + 24} y={y + 118 + i * 36} fontSize={24} fill={INK}>{`${label}:`}</text>
          <text x={x + 220} y={y + 118 + i * 36} fontSize={24} fontWeight={700} fill={INK} data-testid={label === bvLabel(record.editionId, "protomech") ? `sheet-bv-${String(index)}` : undefined}>
            {value}
          </text>
        </g>
      ))}
      {facts.options !== "" && (
        <text x={x + 24} y={y + 322} fontSize={20} fill={INK} {...squeeze(facts.options, 20, 340)}>
          {facts.options}
        </text>
      )}
      <text x={x + 24} y={y + 346} fontSize={22} fill={INK}>{"Pilot: ______________________"}</text>
      <ProtoDiagram locations={facts.locations} use="armor" body={facts.body} frame={{ x: x + 380, y: y + 28, w: 540, h: 346 }} />
      <text x={inventoryX} y={y + 40} fontSize={24} fontWeight={700} fill={INK}>Weapons and equipment</text>
      {["Location", "Type", "Dmg", "S/M/L", "Ammo"].map((head, i) => (
        <text key={head} x={inventoryX + [0, 150, 400, 470, 570][i]!} y={y + 72} fontSize={20} fontWeight={700} fill={INK}>
          {head}
        </text>
      ))}
      {facts.inventory.slice(0, 6).map((line, i) => (
        <g key={`${line.name}-${String(i)}`}>
          <text x={inventoryX} y={y + 104 + i * 32} fontSize={22} fill={INK}>{line.location}</text>
          <text x={inventoryX + 150} y={y + 104 + i * 32} fontSize={22} fill={INK} {...squeeze(line.name, 22, 240)}>{line.name}</text>
          <text x={inventoryX + 400} y={y + 104 + i * 32} fontSize={22} fill={INK} {...squeeze(line.damage, 22, 64)}>{line.damage}</text>
          <text x={inventoryX + 470} y={y + 104 + i * 32} fontSize={22} fill={INK}>{line.range}</text>
          <text x={inventoryX + 570} y={y + 104 + i * 32} fontSize={22} fill={INK} {...squeeze(line.piercing === "" ? line.ammo : `${line.ammo} (${line.piercing}AP)`, 22, 66)}>{line.piercing === "" ? line.ammo : `${line.ammo} (${line.piercing}AP)`}</text>
        </g>
      ))}
      <ProtoDiagram locations={facts.locations} use="structure" body={facts.body} frame={{ x: inventoryX + 330, y: y + 196, w: 290, h: 176 }} />
      <text x={inventoryX} y={y + 340} fontSize={20} fill={INK}>{`Armor ${String(facts.armorPoints)}, structure ${String(facts.structurePoints)}`}</text>
      <text x={inventoryX} y={y + 366} fontSize={20} fill={INK}>{`${facts.official.badge}`}</text>
    </Frame>
  );
}

/** The notes of the Point's designs (whose design each is, what was kept), each once, under the name where the Point has more than one design. */
export function pointNotes(point: readonly ProtoRecord[]): string {
  const designs = [...new Map(point.map((r) => [r.id, r])).values()].filter((r) => (r.notes["notes"] ?? "") !== "");
  return designs.map((r) => (designs.length > 1 ? `${protoTitle(r) || "Unnamed ProtoMech"}: ${r.notes["notes"] ?? ""}` : (r.notes["notes"] ?? ""))).join("\n");
}

export default function ProtoSheet({ records, catalog }: { records: ProtoRecord[]; catalog: Catalog }) {
  const point = records.slice(0, POINT_SIZE);
  // The notes take the room the blocks leave, where they fit.
  const note = pointNotes(point);
  const noteTop = BLOCK_TOP + point.length * (BLOCK_HEIGHT + BLOCK_GAP) + 40;
  const noteFit = note === "" ? undefined : fitText(note, [24, 22, 20, 18, 16, 14], 1580, 2150 - noteTop - 90);
  const names = point.map((r) => protoTitle(r) || "Unnamed ProtoMech");
  // Under an edition with a ProtoMech book of its own the sheet names that book where TechManual stood, and each block names its edition when the Point holds more than one kind.
  const books = [...new Set(point.map((r) => protoSheetBook(r.editionId)))];
  const named = point.some((r) => protoBookOf(r.editionId) !== undefined);
  const headline = books.length === 1 && books[0] !== undefined ? `Built and played under ${books[0]}` : named ? "ProtoMechs of more than one edition: each block names its own" : "Built under TechManual construction, played under Total Warfare";
  return (
    <>
      <svg className="bt-sheet" viewBox={`0 0 ${String(SHEET_WIDTH)} ${String(SHEET_HEIGHT)}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={`ProtoMech Point record sheet: ${names.join(", ")}`}>
        <rect width={SHEET_WIDTH} height={SHEET_HEIGHT} fill="#fff" />
        <text className="bt-sheet__head" x={40} y={100} fontSize={80} fill={INK}>PROTOMECH POINT</text>
        <text x={42} y={150} fontSize={30} fontWeight={700} fill={INK}>{`${String(point.length)} ${point.length === 1 ? "ProtoMech" : "ProtoMechs"}`}</text>
        <text x={42} y={190} fontSize={22} fill={INK}>{headline}</text>
        <text className="bt-sheet__head" x={1670} y={100} fontSize={24} textAnchor="end" letterSpacing={3} fill={INK}>SALVAGE RIGHTS</text>
        {point.map((record, i) => (
          <Block key={`${record.id}-${String(i)}`} record={record} catalog={catalog} index={i} y={BLOCK_TOP + i * (BLOCK_HEIGHT + BLOCK_GAP)} edition={named && books.length !== 1} />
        ))}
        {noteFit !== undefined && (
          <Frame rect={{ x: 30, y: noteTop, w: SHEET_WIDTH - 60, h: 70 + noteFit.lines * noteFit.size * 1.2 }} title="NOTES">
            <WrappedText x={60} y={noteTop + 66} size={noteFit.size} max={1580} lineHeight={noteFit.size * 1.2} text={note} data-testid="sheet-note" />
          </Frame>
        )}
        <text x={SHEET_WIDTH / 2} y={2194} fontSize={20} textAnchor="middle" fill={INK} {...squeeze(TRADEMARK_LINE, 20, 1640)}>{TRADEMARK_LINE}</text>
      </svg>
      <section className="sr-visually-hidden bt-sheet-text" aria-labelledby="pm-sheet-text">
        <h2 id="pm-sheet-text">The record sheet as text</h2>
        {point.map((record, i) => {
          const facts = protoFacts(record, catalog);
          return (
            <div key={`${record.id}-${String(i)}`}>
              <h3>{`${String(i + 1)}. ${facts.title}`}</h3>
              <dl>
                {[["Tonnage", facts.tons], [facts.walkLabel, facts.walk], [facts.runLabel, facts.run], [facts.jumpLabel, facts.jump], ["Heat sinks", facts.heatSinks], [bvWord(record.editionId, "protomech"), facts.bv], ["Cost", `${facts.cost} C-bills`], ...(protoBookOf(record.editionId) === undefined ? [] : [["Rules edition", editionLine(record.editionId, rulesetOf(record.editionId))]]), ...(facts.options === "" ? [] : [["Options", facts.options]]), ["Armor", facts.locations.map((l) => `${l.name} ${String(l.armor)}`).join(", ")], ["Internal structure", facts.locations.map((l) => `${l.name} ${String(l.structure ?? 0)}`).join(", ")], ["Marked", facts.official.badge]].map(([term, value]) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <ul>
                {facts.inventory.map((line, j) => (
                  <li key={j}>{`${line.location}: ${line.name}, damage ${line.damage}, range ${line.range}${line.ammo === "" ? "" : `, ${line.ammo} shots${line.piercing === "" ? "" : ` (${line.piercing} armor-piercing)`}`}`}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>
    </>
  );
}
