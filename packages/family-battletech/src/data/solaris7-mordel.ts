// The Solaris7 works whose design is on mordel.net too. Checked on 2026-12-18 against Mordel's whole list (57,534 'Mechs, vehicles and ProtoMechs): a design is here only
// where the same person holds it there, and its cost and Battle Value, or its whole build, agree; a design that only shares a name is not. `note` says where the two differ.
// The figures stay on Mordel: the entry links its page and opens our import, which loads it with the player's own key.

import { SOLARIS7_POSTED } from "./solaris7-posted";
import type { Solaris7UnitRow } from "./solaris7-units";

export interface MordelRef {
  readonly unitType: "bm" | "im" | "cv" | "pm";
  readonly id: number;
  readonly name: string;
  readonly designer: string;
  readonly note?: string;
}

const OMNI = "The import brings its configurations along.";

/** By `author/work id`. */
export const SOLARIS7_MORDEL: Readonly<Record<string, readonly MordelRef[]>> = {
  "Snowjeepney/francisca": [{ unitType: "bm", id: 5308, name: "Francisca FRC-5A", designer: "Snowjeepney" }],
  "Snowjeepney/marshall-msh-2l": [{ unitType: "bm", id: 6973, name: "Marshall MSH-2L", designer: "Snowjeepney" }],
  "Original_Lucho/painting-the-town-red-blockbuster-bb-001": [{ unitType: "bm", id: 5246, name: "Blockbuster BB-001", designer: "lucho" }],
  "Original_Lucho/another-heavy-battlemech": [
    { unitType: "bm", id: 5319, name: "Hyena HN-001", designer: "lucho" },
    { unitType: "bm", id: 5320, name: "Hyena HN-002", designer: "lucho", note: "A later version: 65 tons on Mordel, 60 tons in the thread." },
  ],
  "Thunder/obsidian-idol": [{ unitType: "bm", id: 38977, name: "Obsidian Idol", designer: "Thunder", note: OMNI }],
  "Thunder/suncrusher": [{ unitType: "bm", id: 39160, name: "Sun Crusher", designer: "Thunder", note: OMNI }],
  "Thunder/omni-vehicles-with-14-tons-of-pod-space": [{ unitType: "cv", id: 1041, name: "Perun", designer: "Thunder", note: OMNI }],
  "Thunder/bolo-fluff": [{ unitType: "cv", id: 883, name: "Bolo", designer: "Thunder", note: `${OMNI} The thread is Thunder's copy of the text written for it there.` }],
  "Thunder/dire-wooly-dire-o": [{ unitType: "bm", id: 40262, name: "Dire Wooly Dire Okami DWDO-2", designer: "Thunder", note: "The thread gives its 200 tons and its name, but no other figures." }],
  "Thunder/nb1-p232": [{ unitType: "bm", id: 54140, name: "OKS Reaper", designer: "Thunder", note: "The same build as the book's OKS-1. A few armor points sit in other places." }],
  "Fabrizo/list-of-other-people-s-designs-i-have-from-the-old-solaris-7": [{ unitType: "bm", id: 55655, name: "Battle Mallet BMT-17", designer: "Thunder" }],
};

/** A design of the old site that Mordel holds. We keep its name and where it stood, and no sheet or card: the import loads it from Mordel with the player's own key. */
export interface Solaris7Served {
  readonly row: Solaris7UnitRow;
  readonly ref: MordelRef;
  /** "layout": our reading of its page and Mordel's sheet agree in tonnage, chassis, model and every item by location. "name": no page of ours tells the design; the name,
   * tonnage, tech base and designer agree. "posted": the team put our build of it on Mordel, and read it back there. */
  readonly by: "layout" | "name" | "posted";
  /** An Omni: the ids its layouts had here before Mordel served it. */
  readonly layouts?: readonly string[];
}

/** Checked on 2026-12-22 against Mordel's whole list (57,655 units). The owner's rule: what Mordel holds, Mordel serves. */
const FOUND_THERE: readonly Solaris7Served[] = [
  { row: ["solaris7-10038", "Axman", "AXM-2N", 65, "Crumb", ["new-1930"], 1], ref: { unitType: "bm", id: 363, name: "Axman AXM-2N", designer: "Catalyst Game Labs" }, by: "layout" },
  { row: ["solaris7-10013", "BlackFoot", "GZT-BLF-91", 95, "Fang", ["new-1591"], 1], ref: { unitType: "bm", id: 2222, name: "Blackfoot GZT-BLF-91", designer: "Fang" }, by: "layout" },
  { row: ["solaris7-9731", "Fiery Rose", "GZT-FRR-3D", 25, "Fang", ["new-1591"], 1], ref: { unitType: "bm", id: 2185, name: "Fiery Rose GZT-FRR-3D", designer: "Fang" }, by: "layout" },
  { row: ["solaris7-10025", "Reliant", "GZT-REL-2C", 75, "Fang", ["new-1591"], 1], ref: { unitType: "bm", id: 2224, name: "Reliant GZT-REL-2C", designer: "Fang", note: "On Mordel both tons of LRM ammunition are in the left torso; the old page has one in the left arm." }, by: "layout" },
  { row: ["solaris7-2416", "Night Hawk", "NTK-2Q", 35, "Dark Vampire", [], 1], ref: { unitType: "bm", id: 505, name: "Night Hawk NTK-2Q", designer: "Catalyst Game Labs" }, by: "layout" },
  { row: ["solaris7-bay-francisca", "Francisca", "FRC-5A", 35, "Snowjeepney", [], 1], ref: { unitType: "bm", id: 5308, name: "Francisca FRC-5A", designer: "Snowjeepney" }, by: "layout" },
  { row: ["solaris7-bay-marshall-msh-2l", "Marshall", "MSH-2L", 55, "Snowjeepney", [], 1], ref: { unitType: "bm", id: 6973, name: "Marshall MSH-2L", designer: "Snowjeepney" }, by: "layout" },
  { row: ["solaris7-2896", "Devastator", "IIC", 100, "Lars", ["new-348"], 1], ref: { unitType: "bm", id: 2284, name: "Devastator IIC", designer: "Lars" }, by: "name" },
  { row: ["solaris7-9809", "Atlas", "AS7-U", 100, "Thunder", ["new-53"], 1], ref: { unitType: "bm", id: 55656, name: "Atlas AS7-U", designer: "Thunder" }, by: "name" },
  { row: ["solaris7-3052", "Battle Mallet", "BMT-17", 40, "Thunder", ["new-53"], 1], ref: { unitType: "bm", id: 55655, name: "Battle Mallet BMT-17", designer: "Thunder" }, by: "name" },
  { row: ["solaris7-18563", "Hwacha", "HCH-8IPD", 75, "Thunder", ["new-53"], 1], ref: { unitType: "bm", id: 40086, name: "Hwacha HCH-8IPD", designer: "Thunder" }, by: "name" },
  { row: ["solaris7-18844", "Light Bringer", "LB-X-IPD", 100, "Thunder", ["new-53"], 1], ref: { unitType: "bm", id: 39454, name: "Light Bringer LB-X-IPD", designer: "Thunder" }, by: "name" },
  { row: ["solaris7-vehicle-257", "Bolo", "Prime", 50, "Thunder", ["new-53", "old-1335"], 1], ref: { unitType: "cv", id: 884, name: "Bolo Prime", designer: "Thunder" }, by: "name" },
  { row: ["solaris7-vehicle-1732", "Stooge Pigeon", "STP-30", 13, "Thunder", ["new-53"], 1], ref: { unitType: "cv", id: 3529, name: "Stooge Pigeon STP-30", designer: "Thunder" }, by: "name" },
  { row: ["solaris7-vehicle-1599", "Ankt", "", 30, "Thunder", ["new-58"], 1], ref: { unitType: "cv", id: 3362, name: "Ankt", designer: "Thunder" }, by: "name" },
];
/** All that Mordel serves: what its players had there already, and what the team put there for the old site's designers (./solaris7-posted.ts). */
export const SOLARIS7_SERVED: readonly Solaris7Served[] = [
  ...FOUND_THERE,
  ...SOLARIS7_POSTED.map(([row, unitType, id, layouts]): Solaris7Served => ({ row, ref: { unitType, id, name: `${row[1]} ${row[2]}`.trim(), designer: row[4] }, by: "posted", ...(layouts === undefined ? {} : { layouts }) })),
];
const SERVED_BY_ID = new Map(SOLARIS7_SERVED.flatMap((one) => [one.row[0], ...(one.layouts ?? [])].map((id) => [id, one] as const)));
/** The served design that has this id, or had it as one of its layouts. */
export const servedOf = (id: string): Solaris7Served | undefined => SERVED_BY_ID.get(id);

export const mordelPage = (ref: MordelRef): string => `https://www.mordel.net/tro.php?a=vt&ut=${ref.unitType}&id=${String(ref.id)}`;

/** Our import page with a Mordel unit filled in. */
export const mordelRefImport = (ref: MordelRef): string => `/battletech/classic/import?${new URLSearchParams({ ...(ref.unitType === "cv" ? { type: "vehicle" } : ref.unitType === "pm" ? { type: "protomech" } : {}), ref: `${ref.unitType} ${String(ref.id)}` }).toString()}`;
