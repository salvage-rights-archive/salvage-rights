// The infantry of sites still online (data/live-infantry.ts) as records of the current rules, not saved until the player saves one.
import { liveCredit } from "./live-credit";
import { LIVE_INFANTRY } from "../data/live-infantry";
import { newInfantryRecord } from "./infantry/platoon";
import type { InfantryRecord } from "./infantry/platoon";
import { solaris7InfantryOf } from "./solaris7-infantry";

function liveInfantryOf(id: string): InfantryRecord | undefined {
  const design = LIVE_INFANTRY.find((one) => one.id === id);
  if (design === undefined) return undefined;
  const { name, model, build, site, page, remark } = design;
  const record: InfantryRecord = { ...newInfantryRecord({ name, model, motive: build.motive, rulesLevel: "fan-made" }, id), ...structuredClone(build) };
  record.notes = [`${liveCredit(site.maker, undefined)}, and its story is there: ${page} Built here under Total Warfare.`, ...(remark === undefined ? [] : [remark])].join(" ");
  return record;
}

/** A fan-made platoon built into the app, whoever made it; undefined for any other id. */
export const fanInfantryOf = (id: string): InfantryRecord | undefined => solaris7InfantryOf(id) ?? liveInfantryOf(id);
