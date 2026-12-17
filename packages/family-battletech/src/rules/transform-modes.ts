// A transformable unit's one record sheet (docs/fan-tro-transformables.md sections 1.2 and 5): what the sheet prints for
// the modes it is not drawn in. A unit built once as a 'Mech is played on its 'Mech sheet in every mode, as a Land-Air
// 'Mech is under the rules of the sheet's edition (the Manual pp. 74-75, the Compendium pp. 104-105, Interstellar
// Operations: Alternate Eras pp. 100-109), and a ground vehicle mode as a QuadVee's Vehicle mode (IO:AE p. 127). Two
// vehicle modes share one vehicle sheet. Nothing here moves a unit: it only says what the sheet holds.
import { LAM } from "../data/chassis";
import type { EditionLamTable } from "../data/master-rules";
import { rulesetOf } from "../data/rulesets";
import { TEAM_SAMPLES } from "../data/team-samples";
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import { teamSampleRecordOf } from "./team-samples";
import type { VehicleRecord } from "./vehicle/vehicle";

type Spec = (typeof TEAM_SAMPLES)[number];

export interface ModeFigures {
  mode: string;
  figures: { label: string; value: string; how?: string }[];
}
export interface SheetTable {
  title: string;
  head: string[];
  rows: string[][];
  notes: string[];
}
export interface TransformModes {
  /** "flight" for a VTOL or shuttle mode, played as a Land-Air 'Mech is; "ground" for a tracked mode, as a QuadVee. */
  kind: "vtol" | "fighter" | "ground";
  /** Where the play rules come from, in a sentence. */
  source: string;
  modes: ModeFigures[];
  tables: SheetTable[];
  /** The mode change and what stops it. */
  limits: string[];
}

const LEGS_AFT = "Leg weapons fire aft, as a Land-Air 'Mech's in fighter mode";
const up15 = (n: number): number => Math.ceil(n * 1.5);
const motiveWord = (motive: string): string => ({ vtol: "VTOL", tracked: "Tracked", wheeled: "Wheeled", hover: "Hover", wige: "WiGE", hydrofoil: "Hydrofoil", submarine: "Submarine" })[motive] ?? motive;

/** The other modes of a team sample: the records of the same unit, by the build's id or by chassis and model. */
function otherModes(id: string, chassis: string, model: string): Spec[] {
  const own = TEAM_SAMPLES.find((s) => s.id === id);
  return TEAM_SAMPLES.filter((s) => s.id !== id && (own !== undefined ? s.unitId === own.unitId : s.chassis === chassis && s.model === model));
}

/** The Land-Air 'Mech rules of the record's edition, borrowed from an older book where it prints none (rules/lam-modes.ts). */
function lamRulesOf(editionId: string): { book: string; borrowed: boolean; tables: readonly EditionLamTable[] } {
  const rules = rulesetOf(editionId).rules;
  const own = rules?.lam;
  const book = own === undefined ? LAM.cite.book : (own.borrowedFrom ?? rules?.book ?? LAM.cite.book);
  return { book, borrowed: own?.borrowedFrom !== undefined, tables: own?.tables ?? LAM.tables };
}

const tableOf = (tables: readonly EditionLamTable[], pattern: RegExp): EditionLamTable | undefined => tables.find((t) => pattern.test(t.title));
const asSheet = (table: EditionLamTable, title?: string): SheetTable => ({ title: `${title ?? table.title} (p. ${String(table.page)})`, head: [...table.head], rows: table.rows.map((r) => [...r]), notes: [...(table.notes ?? [])] });
/** The table with only the columns named, the first kept. */
const columns = (table: EditionLamTable, keep: readonly string[], rename: Record<string, string>): EditionLamTable => {
  const idx = [0, ...keep.map((k) => table.head.indexOf(k)).filter((i) => i > 0)];
  return { ...table, head: idx.map((i) => rename[table.head[i] ?? ""] ?? table.head[i] ?? ""), rows: table.rows.map((r) => idx.map((i) => r[i] ?? "")) };
};

const VTOL_HITS: SheetTable = {
  title: "Hits in VTOL mode (Salvage Rights Archive Team: Transformable Units, section 5.1)",
  head: ["VTOL Hit Location Table result", "Marked on this sheet"],
  rows: [
    ["2 (any column)", "Head, with a critical chance"],
    ["Front", "1D6: 1-2 left torso, 3-4 center torso, 5-6 right torso"],
    ["Left side", "1D6: 1-2 left arm, 3-4 left leg, 5-6 left torso"],
    ["Right side", "1D6: 1-2 right arm, 3-4 right leg, 5-6 right torso"],
    ["Rear", "1D6: 1-2 left torso, 3-4 center torso, 5-6 right torso, on the rear armor"],
    ["Turret", "1D6: 1-3 right arm, 4-6 left arm"],
    ["Rotor", "The rotor box: a tenth of the damage, rounded up, and -1 Cruising MP"],
  ],
  notes: [
    "Roll the attack on the VTOL Hit Location Table and mark the result here; a critical mark on the table is a critical chance on the location struck.",
    "A destroyed rotor brings the unit down: it takes falling damage as a 'Mech and may not return to VTOL mode until the rotor is repaired.",
  ],
};

/** The rotor box's armor on a VTOL mode's record, or 0 where the edition does not build it. */
function rotorArmor(id: string, editionId: string, catalog: Catalog): number {
  try {
    return (teamSampleRecordOf(id, editionId, catalog) as VehicleRecord).armor.points.rot ?? 0;
  } catch {
    return 0;
  }
}

/** What the 'Mech sheet of a transformable unit prints for its other modes; undefined for any other 'Mech. */
export function transformModes(record: MechRecord, catalog: Catalog): TransformModes | undefined {
  const others = otherModes(record.id, record.name.chassis, record.name.model).filter((s) => s.family !== "mech");
  if (others.length === 0) return undefined;
  const lam = lamRulesOf(record.editionId);
  const modes: ModeFigures[] = [];
  const tables: SheetTable[] = [];
  const limits: string[] = [];
  let kind: TransformModes["kind"] = "ground";
  for (const other of others) {
    if (other.family === "vehicle") {
      const figures: ModeFigures["figures"] = [
        { label: "Motive", value: motiveWord(other.motive) },
        { label: "Cruising MP", value: String(other.cruise) },
        { label: "Flanking MP", value: String(up15(other.cruise)), how: "Cruising MP times 1.5, rounded up" },
        { label: "Jumping MP", value: "0", how: "no mode but the 'Mech's jumps" },
      ];
      if (other.motive === "vtol") {
        kind = "vtol";
        const armor = rotorArmor(other.id, record.editionId, catalog);
        figures.push({ label: "Rotor box", value: `${String(armor)} armor, ${String(Math.ceil(record.tons / 10))} structure`, how: "used only in VTOL mode" });
      }
      modes.push({ mode: other.mode, figures });
    } else if (other.family === "aero") {
      kind = "fighter";
      const safe = other.safeThrust;
      modes.push({
        mode: other.mode,
        figures: [
          { label: "Safe Thrust", value: String(safe) },
          { label: "Maximum Thrust", value: String(up15(safe)), how: "Safe Thrust times 1.5, rounded up" },
          { label: "Structural Integrity", value: String(other.si), how: "the center torso's internal structure, as a Land-Air 'Mech's (IO:AE p. 102)" },
          { label: "Armor", value: "this sheet's", how: "the Small Craft's free armor is the frame, this sheet's internal structure; the plating is the same in both modes" },
          { label: "Fuel", value: `${String(other.fuelTons)} tons` },
        ],
      });
    }
  }

  const source =
    kind === "ground"
      ? "One record sheet in both modes. Vehicle mode is played as a QuadVee's (Interstellar Operations: Alternate Eras p. 127): the 'Mech combat rules on this sheet."
      : `One record sheet in every mode, played as a Land-Air 'Mech under the rules of ${lam.book}.${lam.borrowed ? " This edition prints no Land-Air 'Mech rules of its own and borrows them." : ""}`;

  if (kind === "ground") {
    tables.push({
      title: "Vehicle mode on this sheet (QuadVee, IO:AE p. 127)",
      head: ["Rule", "In vehicle mode"],
      rows: [
        ["Hit location", "The 'Mech Hit Location Table, by the side struck"],
        ["Critical hits", "The 'Mech rules, on this sheet's slots"],
        ["Leg actuators", "Their movement modifiers have no effect"],
        ["Jump jets", "No Jumping MP"],
        ["Heat", "Tracked as in 'Mech mode"],
        ["Firing arcs", "The 'Mech's arcs, with no torso twist"],
        ["Falls", "No Piloting Skill Rolls to avoid falls; skids and collisions as a vehicle"],
      ],
      notes: [],
    });
    limits.push("A Conversion Gear hit jams the current mode until repaired, and a critical hit during a change fails it. A destroyed leg locks the mode.");
  } else {
    if (kind === "vtol") tables.push(VTOL_HITS);
    if (kind === "fighter") {
      const hits = tableOf(lam.tables, /Fighter Hit Location|Damage Locations/);
      if (hits) tables.push(asSheet(hits, `${hits.title}, in shuttle mode`));
      const arcs = tableOf(lam.tables, /Firing Arcs/);
      if (arcs) tables.push(asSheet(arcs, `${arcs.title}, in shuttle mode`));
    } else {
      tables.push({
        title: "Firing arcs in VTOL mode (section 5.1)",
        head: ["Weapon location", "Arc"],
        rows: [
          ["Head, torsos", "Front"],
          ["Arms", "Front and the arm's own side"],
          ["Rear-mounted", "Rear"],
          ["Legs", "Rear"],
        ],
        notes: [`No torso twist and no arm flip in VTOL mode. ${LEGS_AFT} (IO:AE p. 106).`],
      });
    }
    const crits = tableOf(lam.tables, /Critical Hit Table$/);
    if (crits) {
      const column = kind === "vtol" ? "AirMech Mode" : "Fighter Mode";
      const named = kind === "vtol" ? "VTOL mode (read as the LAM's AirMech Mode)" : "Shuttle mode (read as the LAM's Fighter Mode)";
      tables.push(asSheet(columns(crits, ["BattleMech Mode", column], { "BattleMech Mode": "'Mech mode", [column]: named }), "Critical hits by mode"));
    } else {
      const old = tableOf(lam.tables, /Conversion (Limitation|Restrictions)/);
      if (old) tables.push(asSheet(old, `${old.title}, read for the change to and from ${kind === "vtol" ? "VTOL" : "shuttle"} mode`));
      limits.push("Every other critical hit has its 'Mech effect in every mode; leg actuator hits cost no movement in a flying mode.");
    }
    if (crits) limits.push("A gyro hit stops every change; an arm actuator other than the hand, or a leg actuator other than the foot, stops a change to or from flight (IO:AE p. 104).");
    limits.push("A Conversion Gear hit jams the current mode until repaired, and a critical hit during a change fails it. A destroyed leg locks the mode.");
  }
  limits.unshift("The change takes one full turn on the ground: no movement and no fire, in the old mode; at the end of the turn the unit is in the new mode in the same hex and facing.");
  return { kind, source, modes, tables, limits };
}

/** What a vehicle sheet prints for the other modes of a two-mode vehicle (one sheet, as the 'Mech-built units have). */
export function vehicleModes(record: Pick<VehicleRecord, "id" | "name" | "motive">): { modes: ModeFigures[]; notes: string[] } | undefined {
  const others = otherModes(record.id, record.name.chassis, record.name.model).filter((s) => s.family === "vehicle");
  if (others.length === 0) return undefined;
  const modes = others.map((other) => ({
    mode: other.mode,
    figures: [
      { label: "Motive", value: motiveWord("motive" in other ? other.motive : "") },
      { label: "Cruising MP", value: String("cruise" in other ? other.cruise : 0) },
      { label: "Flanking MP", value: String(up15("cruise" in other ? other.cruise : 0)), how: "Cruising MP times 1.5, rounded up" },
    ],
  }));
  const rotor = record.motive === "vtol" || others.some((o) => "motive" in o && o.motive === "vtol");
  return {
    modes,
    notes: [
      "One record sheet in every mode: armor, structure, criticals and motive results are marked here and stay whatever the mode.",
      "The change takes one full turn: no movement and no fire, in the old mode; at the end of the turn the unit is in the new mode in the same place and facing.",
      ...(rotor ? ["The rotor box is used only in VTOL mode; no other mode's hit table strikes it. The rotor is one assembly with the other mode's lift, so a destroyed rotor brings the craft down and locks it in its mode until repaired: it cannot change or fly in either mode."] : []),
      "A Conversion Gear hit jams the current mode until repaired, and a critical hit during a change fails it.",
    ],
  };
}
