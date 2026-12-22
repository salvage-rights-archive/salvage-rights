// The designs of the Combined Unit List that the naming rule (rules/layout-match.ts) compares a 'Mech with before it is saved: the player's own
// designs saved on this device and the Solaris7 builds of the same chassis. Only designs of the same chassis name are read, so a save opens
// at most the few digests that chassis is in. A digest that cannot be read is passed over: the rule then says less, never more.
import { loadDigest } from "@salvage-rights/shared";
import { SOLARIS7_UNITS } from "../../data/solaris7-units";
import type { Catalog } from "../../rules/catalog";
import { sameChassis } from "../../rules/layout-match";
import type { ListedDesign } from "../../rules/layout-match";
import type { MechRecord } from "../../rules/mech";
import { solaris7MechOf } from "../../rules/solaris7-units";
import type { FamilyStorage } from "../storage";

export const SAVED_HERE = "saved on this device";
export const SOLARIS7_SOURCE = "Solaris7 armories";

export async function listedDesigns(chassis: string, storage: FamilyStorage, catalog: Catalog): Promise<ListedDesign[]> {
  const out: ListedDesign[] = [];
  for (const entry of await storage.list().catch(() => [])) {
    const record = entry.record as MechRecord | undefined;
    if (record?.name !== undefined && sameChassis(record.name.chassis, chassis)) out.push({ id: record.id, chassis: record.name.chassis, model: record.name.model, source: SAVED_HERE, record });
  }
  for (const row of SOLARIS7_UNITS) {
    if (!sameChassis(row[1], chassis)) continue;
    const record = await solaris7MechOf(row[0], catalog, loadDigest).catch(() => undefined);
    if (record) out.push({ id: row[0], chassis: row[1], model: row[2], source: SOLARIS7_SOURCE, record });
  }
  return out;
}
