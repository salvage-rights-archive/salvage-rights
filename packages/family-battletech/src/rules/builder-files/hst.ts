// The Drawing Board's history file (.hst): the write-up of a design, in a file of its own beside the design's (.dbm), which names it. After its first words come thirteen
// texts, then the makes of the weapons, each under the number the design's file has for it. Worked out from 121 saved files, all of which read to that point.
import { DBM } from "./dbm-codes";
import { Bytes } from "./mech";
import type { BuilderMech } from "./mech";

const HEAD = "Drawing Board History File";
export const isHst = (head: string): boolean => head.startsWith(HEAD);

const KEYS = ["maker", "factory", "engine", "armor", "chassis", "communications", "jumpJets", "targeting", "overview", "capabilities", "deployment", "history", "variants"] as const;
export type WriteUp = Record<(typeof KEYS)[number], string> & { weapons: string[] };

/** A field left as it was, or filled in with a word for nothing. */
const said = (text: string): string => (/^(?:unknown|unbekannt|none|-*)$/i.test(text.trim()) ? "" : text.replace(/\s+/g, " ").trim());

/** The write-up a file holds. Throws on a damaged file. */
export function readHst(data: Uint8Array): WriteUp {
  const r = new Bytes(data);
  r.skip(32); // the first words, padded, and the layout's number
  const texts = Object.fromEntries(KEYS.map((key) => [key, said(r.text())])) as Record<(typeof KEYS)[number], string>;
  const weapons: string[] = [];
  try {
    r.skip(2);
    const count = r.u16();
    r.skip(6);
    for (let i = 0; i < count && i < 100; i += 1) {
      const code = r.u16();
      const number = r.u16();
      const make = said(r.text());
      const item = DBM.get(code)?.name;
      if (make && item) weapons.push(`${number > 1 ? `${String(number)} ` : ""}${item} (${make})`);
    }
  } catch {
    // Old text can fill the rest of a file; the write-up itself is whole.
  }
  return { ...texts, weapons };
}

/** Puts a write-up in the design. The makes have no fields of their own here, so they lead the overview, as a Technical Readout's page does. */
export function addWriteUp(mech: BuilderMech, w: WriteUp): void {
  const makes = [
    w.maker || w.factory ? `Manufacturer: ${[w.maker || "unknown", w.factory].filter(Boolean).join(", ")}.` : "",
    ...([["Chassis", w.chassis], ["Engine", w.engine], ["Jump jets", w.jumpJets], ["Armor", w.armor], ["Armament", w.weapons.join(", ")], ["Communications", w.communications], ["Targeting and tracking", w.targeting]] as const).map(([name, value]) => (value ? `${name}: ${value}.` : "")),
  ].filter(Boolean);
  const overview = [...makes, w.overview].filter(Boolean).join(" ");
  if (overview) mech.overview = overview;
  // The history of its battles has no field here either; it follows the capabilities.
  mech.fluff = { capabilities: [w.capabilities, w.history].filter(Boolean).join(" "), deployment: w.deployment, variants: w.variants };
}
