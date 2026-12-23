// The infantry of the Solaris7 forum (data/solaris7-infantry.ts) as records of the current rules, not saved until the player saves one.
import { newInfantryRecord } from "./infantry/platoon";
import type { InfantryRecord } from "./infantry/platoon";
import { solaris7Edition } from "./solaris7-notes";
import { SOLARIS7_INFANTRY } from "../data/solaris7-infantry";

export function solaris7InfantryOf(id: string): InfantryRecord | undefined {
  const design = SOLARIS7_INFANTRY.find((one) => one.row[0] === id);
  if (design === undefined) return undefined;
  const { row: [, name, model, , by], build, posted, url, remarks } = design;
  const record: InfantryRecord = { ...newInfantryRecord({ name, model, motive: build.motive, rulesLevel: "fan-made" }, id), ...structuredClone(build) };
  record.notes = [`Designed by ${by}. From a thread of the Solaris7 forum.`, solaris7Edition(posted, record.editionId), ...remarks, `Source: ${url}`].join(" ");
  return record;
}
