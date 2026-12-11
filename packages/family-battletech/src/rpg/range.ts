// The limits a converted skill is held to when it goes onto a unit, and the words that say so.
//
// A book's rule can give a Gunnery of -2 or 12. A Classic unit's Battle Value tables stop at the edges (BV2, TechManual p. 315: Gunnery and
// Piloting 0 to 8; BV1, the older books' table, data/bv1.ts: 0 to 7), and Alpha Strike's Skill Rating Table runs 0 to 7
// (ASCE p. 29). The figure is kept at the edge and the player is told what it came out at before.
import { bvLabel } from "../data/editions";
import type { Figure } from "./types";
import { num } from "./types";

export interface Limit {
  min: 0;
  max: number;
  /** Where the top of the range comes from, for the note: "the BV2 table (TechManual p. 315), 0 to 8". */
  from: string;
}

/** The range of Gunnery and Piloting for a Classic unit of this edition and type. A book that prints no Battle Value (the Fourth Edition) has no
 * table to stop at, so the 0 to 8 the editor's fields take is used. */
export function classicLimit(editionId: string | undefined, unitType?: string): Limit {
  const label = bvLabel(editionId, unitType);
  if (label === "BV1") return { min: 0, max: 7, from: "the BV1 table, 0 to 7" };
  if (label === "BV2") return { min: 0, max: 8, from: "the BV2 table (TechManual p. 315), 0 to 8" };
  return { min: 0, max: 8, from: "the 0 to 8 the editor's fields take" };
}

export const ALPHA_STRIKE_LIMIT: Limit = { min: 0, max: 7, from: "the Skill Rating Table (Alpha Strike: Commander's Edition p. 29), 0 to 7" };

export interface Limited {
  value: number;
  /** Set when the figure had to change: "Gunnery 9 is held to 8: ...". */
  note?: string;
}

/** A figure held to a limit. */
export function limited(figure: Figure, limit: Limit, name: string): Limited {
  const value = Math.min(limit.max, Math.max(limit.min, figure.value));
  if (value === figure.value) return { value };
  return { value, note: `${name} came out at ${num(figure.value)}; it is held to ${String(value)}, the edge of ${limit.from}.` };
}
