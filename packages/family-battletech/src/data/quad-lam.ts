// The four-legged Land-Air 'Mech of PaleRider's UberUrbie Brigade (tro42.com), a Fan-made body (owner ruling 2026-12-24: Custom only). No book allows one.
// The Brigade's pages give two finished designs and two stories by Dave Wainio, but no rules text: what the designs and the stories show is theirs, and `ours` marks what we
// added so that it can be built and played. The site is still online, so the wording is ours and the pages are linked. docs/house-rule-quad-lam.md is this
// file for players.
import type { Cite } from "./chassis";
import type { HexapodRule } from "./hexapod";
import type { EditionLamTable } from "./master-rules";
import type { SiteRules } from "./site-rules";

export const QUAD_LAM = "quad-lam";
export const QUAD_LAM_NAME = "Quad Land-Air 'Mech";
export const QUAD_LAM_BOOK: `Fan-made: ${string}` = "Fan-made: Quad Land-Air 'Mech, an idea of PaleRider's UberUrbie Brigade; rules written by the Salvage Rights Archive Team";
export const QUAD_LAM_CITE: Cite = { book: QUAD_LAM_BOOK, page: 1 };

/** The one slot of its conversion gear, in the head (both of the Brigade's designs). */
export const QUAD_LAM_GEAR = { label: "Conversion Gear", location: "HD" } as const;
/** The price of its conversion gear in C-bills, before the final multiplier: what the printed costs of both of the Brigade's designs hold beyond their parts. */
export const QUAD_LAM_GEAR_COST = 140_600;
/** The fewest jump jets it may have: the Brigade's designs have two, under the three of the current book. */
export const QUAD_LAM_MIN_JETS = 2;

const rule = (title: string, text: string, ours?: string): HexapodRule => ({ letter: "", title, text, ...(ours === undefined ? {} : { ours }) });

/** The open air it needs under it to become a fighter in flight: 5 levels, the 30 meters of the drop in the Brigade's test flight. */
export const QUAD_LAM_DROP = 5;

export const QUAD_LAM_RULES: readonly HexapodRule[] = [
  rule("What it is", "A Land-Air 'Mech that walks on four legs. It has the three modes of a standard one: 'Mech, AirMech and fighter. In the air its legs fold into the body.", "It is Fan-made, and every edition offers it at that level. It takes Inner Sphere technology and the Brigade's year, 3050. It cannot be bimodal or an OmniMech."),
  rule("Construction", "Build it as a quad. Its conversion gear weighs a tenth of the 'Mech, rounded up to the half ton, and takes one slot in the head. It has no landing gear or avionics slots.", "For its weight limit, engine, gyro, structure, armor and barred equipment, use the Land-Air 'Mech rules of the edition you build under."),
  rule("Jump jets", "It needs at least two jump jets.", "The current book asks for three. The Brigade's designs have two, so we follow those."),
  rule("Moving in each mode", "Work out AirMech and fighter movement from its 'Mech movement, as for any Land-Air 'Mech of the edition.", "The Brigade's pages give no figures for the two modes."),
  rule("Flying as an AirMech", "In AirMech mode it stays close to the ground: it stalls if it tries to climb.", "The Brigade's story says a few meters, so we let it fly at most 1 level above the ground under it."),
  rule("Reaching fighter mode", "It becomes a fighter only when it takes off from an airfield or has a big drop under it. As a fighter it climbs and turns like any other. It may always change back.", `The drop is at least ${String(QUAD_LAM_DROP)} levels, the 30 meters of the Brigade's test flight. A drop from a DropShip counts.`),
  rule("Hits in fighter mode", "Where a Land-Air 'Mech table says arm, read front leg. Where it says leg, read rear leg.", "All of this rule is ours."),
  rule("Weapons in fighter mode", "Weapons in the front legs fire from the wing on their side. Weapons in the rear legs fire aft. The others fire as on any Land-Air 'Mech.", "All of this rule is ours."),
  rule("Critical hits", "A critical hit on the conversion gear stops every change of mode. A hit on a hip, or on an upper or lower leg actuator, of any leg stops changes to and from fighter mode. The gyro works as on any Land-Air 'Mech.", "All of this rule is ours. It has no arm actuators, so skip those lines of the book's tables."),
  rule("Battle Value and cost", "The conversion gear costs 140,600 C-bills before the final multiplier. It has no Battle Value of its own.", "We worked the price out from the costs of the Brigade's two designs, which weigh the same, and use it at every weight. Under the current rules the Battle Value counts the AirMech, as for any Land-Air 'Mech."),
  rule("Alpha Strike", "Its card has the LAM special, as a standard Land-Air 'Mech's does. The airfield rule holds there too.", "All of this rule is ours."),
  rule("On the map board", "The Classic map board plays it as a quad, in 'Mech mode only."),
];

/** Shown on the modes page of its record sheet. */
export const QUAD_LAM_MODE_RULES: readonly HexapodRule[] = QUAD_LAM_RULES.filter(({ title }) => ["Flying as an AirMech", "Reaching fighter mode", "Weapons in fighter mode", "Critical hits"].includes(title));

const ARM_ACTUATOR = /shoulder|upper arm|lower arm|^hand$/i;
const legged = (cell: string): string =>
  cell
    .replace(/\bleg\b/g, "rear leg")
    .replace(/\blegs\b/g, "rear legs")
    .replace(/\bLeg\b(?! Actuator)/g, "Rear Leg")
    .replace(/\bLegs\b/g, "Rear Legs")
    .replace(/\bArm\b/g, "Front Leg")
    .replace(/\bArms\b/g, "Front Legs")
    .replace(/\barm\b/g, "front leg");

/** A book's Land-Air 'Mech tables as a four-legged one reads them: front legs for arms and rear legs for legs, without the lines of parts it does not have. */
export const quadLamTables = (tables: readonly EditionLamTable[]): readonly EditionLamTable[] =>
  tables.map((table) => {
    const actuators = /critical hit/i.test(table.title) && !/bomb/i.test(table.title);
    if (actuators) {
      const notes = (table.notes ?? []).filter((note) => !note.startsWith("† Affects") && !note.startsWith("Actuators:"));
      return { ...table, rows: table.rows.filter(([what = ""]) => !ARM_ACTUATOR.test(what) && !/^(avionics|landing gear)/i.test(what)), ...(table.notes === undefined ? {} : { notes }) };
    }
    if (!/location|arcs/i.test(table.title)) return table;
    return { ...table, rows: table.rows.map((row) => row.map(legged)), ...(table.notes === undefined ? {} : { notes: table.notes.map(legged) }) };
  });

const PAGES = "http://www.tro42.com/PUB/";
export const QUAD_LAM_SITE_RULES: SiteRules = {
  id: "tro42",
  maker: "PaleRider's UberUrbie Brigade",
  name: "The four-legged Land-Air 'Mech",
  line: "A quad that flies, from the UberUrbies of PaleRider's Brigade.",
  credit:
    "The four-legged Land-Air 'Mech is the idea of PaleRider's UberUrbie Brigade, whose pages on tro42.com are still online. The Brigade shows two designs, and Dave Wainio tells two stories about them, but nobody wrote rules. We worked the rules out from those, and \"Our part\" says what we added.",
  pages: [
    ["UberUrbie", `${PAGES}uberurbie.html`],
    ["RAC of LAM", `${PAGES}rac_of_lam1.html`],
    ["Flight of the Quad LAM, a story", `${PAGES}urbie_legends.html`],
    ["The Trojan LAM Affair, a story", `${PAGES}Urban_Legends_2.html`],
  ],
  rules: QUAD_LAM_RULES,
};
