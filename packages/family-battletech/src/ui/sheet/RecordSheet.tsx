// The printable record sheet of a 'Mech, laid out in the arrangement players know from the published sheets: title, 'Mech
// data, warrior data, unit picture and armor diagram across the top; critical table, internal structure and heat data
// below. One SVG of 1700 by 2200 units (Letter proportions); the type never goes under 20 units, 6.6 pt at Letter width.
// Pure: it reads nothing but its props, so it can be tested and reused. The sheet is paper: white, with black ink.
import type { Catalog } from "../../rules/catalog";
import { SHEET_HEAT } from "../../data/sheet";
import { rulesetOf } from "../../data/rulesets";
import { officialLabel, officialState, standardCompliance, verifiedLine } from "../../rules/official";
import { printCorrectionsOf } from "../../rules/ready-made-print-corrections";
import { mechTypeOf } from "../../rules/mech";
import { spaLabel, spaShort } from "../../rules/co-spas";
import type { MechRecord } from "../../rules/mech";
import { ArmorDiagram, StructureDiagram } from "./Diagrams";
import CriticalTable from "./CriticalTable";
import { HeatData, HeatScale } from "./HeatData";
import LamPage from "./LamPage";
import TransformPage from "./TransformPage";
import MechData from "./MechData";
import QuirkPage, { QuirkLine } from "./QuirkPage";
import SheetText from "./SheetText";
import UnitPicture from "./UnitPicture";
import WarriorData, { spaExtra } from "./WarriorData";
import type { SheetPilot } from "./WarriorData";
import { editionLine, sheetFacts } from "./facts";
import { INK, squeeze } from "./text";

export const SHEET_WIDTH = 1700;
export const SHEET_HEIGHT = 2200;

/** A quirked unit's subtitle sits higher, leaving the strip over the frames' tabs to the quirks; the first of two lines stops short of the credit at the right. */
const QUIRK_ROOM = { x: 42, one: 189, two: [167, 189] as [number, number], widths: [750, 1040] as [number, number] };

/** A QuadVee's crew is two warriors, so the warrior block is taller and the picture shorter. */
const QUADVEE_RECTS = { warrior: { x: 700, y: 215, w: 390, h: 470 }, picture: { x: 700, y: 705, w: 390, h: 405 } };
const RECTS = {
  mech: { x: 30, y: 215, w: 640, h: 895 },
  warrior: { x: 700, y: 215, w: 390, h: 360 },
  picture: { x: 700, y: 600, w: 390, h: 510 },
  armor: { x: 1110, y: 40, w: 560, h: 900 },
  structure: { x: 1110, y: 990, w: 465, h: 520 },
  scale: { x: 1592, y: 968, w: 78, h: 1163 },
  heat: { x: 1110, y: 1550, w: 465, h: 581 },
  critical: { x: 30, y: 1150, w: 1060, h: 981 },
};

export const TRADEMARK_LINE =
  "BattleTech, 'Mech, BattleMech, and MechWarrior are registered trademarks and/or trademarks of The Topps Company, Inc. Unofficial, non-commercial fan project, not affiliated with or endorsed by Topps or Catalyst Game Labs.";

/** `checkedOn` is the date the verified line names (year-month-day); it defaults to today on this device. */
/** `quirksInPlay` marks the heat a quirk changes and adds the page of quirk effects. `dazzle` (Gothic only) adds the Dazzle Mode lines under each laser. `pilot` (the force page) fills in the Warrior Data; without it they stay blank. */
export default function RecordSheet({ record, catalog, checkedOn, dazzle = false, quirksInPlay = false, pilot: given, textHeading }: { record: MechRecord; catalog: Catalog; checkedOn?: string; dazzle?: boolean; quirksInPlay?: boolean; pilot?: SheetPilot; textHeading?: string }) {
  // A pilot handed in (the force page) wins; else the one saved with the unit (the Character to pilot page), skills only; else the block stays blank.
  const pilot: SheetPilot | undefined = given ?? (record.pilot ? { name: record.pilot.name ?? "", gunnery: record.pilot.gunnery, piloting: record.pilot.piloting, frayed: false, handler: false } : undefined);
  const facts = sheetFacts(record, catalog, { dazzle, quirksInPlay });
  const subtitle = facts.quirks ? 148 : 170;
  // The heat scale the record's edition prints: the Fourth Edition's stops at 30 with no Overflow box (r.p32).
  const heat = rulesetOf(record.editionId).rules?.heat ?? SHEET_HEAT;
  // A book with a sheet of its own (Battledroids) names and lays out the warrior block, the heat sink boxes and the critical chart its way.
  const own = rulesetOf(record.editionId).rules?.sheetOwn;
  const name = facts.title;
  const nameSize = Math.min(84, Math.floor(1020 / (Math.max(name.length, 1) * 0.62)));
  const official = officialLabel(officialState(record));
  // The Gothic books name no Official mark and no tournament check, so a Gothic sheet carries neither.
  const gothic = facts.gothic !== undefined;
  const mark = gothic ? "" : official.badge === "OFFICIAL" ? `OFFICIAL: ${official.detail}` : official.badge;
  const quadvee = record.configuration === "quadvee";
  const compliance = standardCompliance(record, catalog);
  const verified = !gothic && compliance.verified ? verifiedLine(compliance.edition, checkedOn ?? new Date().toLocaleDateString("en-CA")) : undefined;
  const credit = facts.designer === undefined ? "" : ` Designed by ${facts.designer} on mordel.net.`;
  // The pilot's special pilot abilities (Campaign Operations): short names in the warrior block, which grows a line or two to carry them (a QuadVee's has the room already), the choices in the text.
  const spaNames = (record.pilotSpas ?? []).map(spaShort);
  const grow = quadvee ? 0 : spaExtra(spaNames, RECTS.warrior.w);
  const warriorRect = quadvee ? QUADVEE_RECTS.warrior : { ...RECTS.warrior, h: RECTS.warrior.h + grow };
  const pictureRect = quadvee ? QUADVEE_RECTS.picture : { ...RECTS.picture, y: RECTS.picture.y + grow, h: RECTS.picture.h - grow };
  const marks: [string, string][] = [
    ...(spaNames.length > 0 ? [["Pilot abilities", (record.pilotSpas ?? []).map(spaLabel).join(", ")] as [string, string]] : []),
    ...(pilot ? [["Pilot", `${pilot.name.trim() || "unnamed"}, Gunnery ${String(pilot.gunnery)}, Piloting ${String(pilot.piloting)}${pilot.frayed ? ", Frayed" : ""}${pilot.handler ? `, Handler aboard${pilot.carries ? ` for ${pilot.carries}` : ""}` : ""}`] as [string, string]] : []),
    ...(gothic ? [] : [["Official", official.detail ? `${official.badge}, ${official.detail}` : official.badge] as [string, string]]),
    ...printCorrectionsOf(record).map((line) => ["Print", line] as [string, string]),
    ...(verified === undefined ? [] : [["Verified", verified] as [string, string]]),
  ];
  return (
    <>
      <svg
        className="bt-sheet"
        viewBox={`0 0 ${String(SHEET_WIDTH)} ${String(SHEET_HEIGHT)}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`${name} record sheet`}
      >
        <rect width={SHEET_WIDTH} height={SHEET_HEIGHT} fill="#fff" />
        <text className="bt-sheet__head" x={40} y={40 + nameSize * 0.8} fontSize={nameSize} fill={INK}>
          {name}
        </text>
        <text x={42} y={subtitle} fontSize={34} fontWeight={700} fill={INK}>
          {`${mechTypeOf(record).label}${record.omni?.isBase ? " base chassis" : ""} record sheet`}
        </text>
        {facts.game === "gothic" && (
          <text className="bt-sheet__head" x={560} y={subtitle} fontSize={34} fontWeight={700} letterSpacing={4} fill={INK}>
            GOTHIC
          </text>
        )}
        <text className="bt-sheet__head" x={1090} y={170} fontSize={24} textAnchor="end" letterSpacing={3} fill={INK}>
          SALVAGE RIGHTS
        </text>

        <text x={1090} y={142} fontSize={26} fontWeight={700} textAnchor="end" fill={INK} data-official={official.badge === "OFFICIAL"} {...squeeze(mark, 26, 380, true)}>
          {mark}
        </text>

        {facts.tier !== undefined && (
          <text x={817} y={159} fontSize={22} textAnchor="end" fill={INK} data-tier="" {...squeeze(facts.tier, 22, 290)}>
            {facts.tier}
          </text>
        )}

        {facts.quirks && <QuirkLine line={facts.quirks.line} room={QUIRK_ROOM} />}

        <MechData rect={RECTS.mech} facts={facts} />
        <WarriorData rect={warriorRect} spas={spaNames}{...(facts.lamSheet ? { lam: true } : {})} {...(own ? { own } : {})} {...(quadvee ? { gunner: true } : {})} {...(facts.gothic ? { gothic: facts.gothic } : {})} {...(pilot ? { pilot } : {})} />
        <UnitPicture rect={pictureRect}record={record} label={`${name}, unit picture`} />
        <ArmorDiagram rect={RECTS.armor} record={record} catalog={catalog} points={facts.points} {...(facts.alternativeRules === undefined ? {} : { notes: facts.alternativeRules.map((rule) => rule.short) })} />
        <CriticalTable rect={RECTS.critical} {...(facts.lamSheet ? { lam: facts.lamSheet } : {})} {...(own ? { own } : {})} record={record} layout={facts.layout} labels={facts.ammoSlots} fixed={facts.fixedMounts} {...(facts.combat === undefined ? {} : { combat: facts.combat })} />
        <StructureDiagram rect={RECTS.structure} record={record} catalog={catalog} points={facts.points} />
        <HeatScale rect={RECTS.scale} heat={heat} />
        <HeatData rect={RECTS.heat} facts={facts} heat={heat} {...(own ? { own } : {})} />

        {verified !== undefined && (
          <text x={SHEET_WIDTH / 2} y={2152} fontSize={20} fontWeight={700} textAnchor="middle" fill={INK} data-verified="" {...squeeze(verified, 20, 1640, true)}>
            {verified}
          </text>
        )}
        <text x={SHEET_WIDTH / 2} y={2173} fontSize={20} textAnchor="middle" fill={INK} {...squeeze(`Not an official record sheet. Made with Salvage Rights, an unofficial fan project.${credit}`, 20, 1640)}>
          {`Not an official record sheet. Made with Salvage Rights, an unofficial fan project.${credit}`}
        </text>
        <text x={SHEET_WIDTH / 2} y={2194} fontSize={20} textAnchor="middle" fill={INK} {...squeeze(TRADEMARK_LINE, 20, 1640)}>
          {TRADEMARK_LINE}
        </text>
      </svg>
      <SheetText facts={facts} record={record} marks={marks} {...(textHeading ? { heading: textHeading } : {})} />
      <LamPage record={record} catalog={catalog} title={name} editionName={editionLine(record.editionId, rulesetOf(record.editionId))} />
      <TransformPage record={record} catalog={catalog} title={name} />
      {quirksInPlay && facts.quirks && <QuirkPage title={name} quirks={facts.quirks} adjusted={facts.heatKey !== undefined} />}
    </>
  );
}
