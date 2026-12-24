// The designs of the Combined Unit List that the naming rule (rules/layout-match.ts) compares a 'Mech with before it is saved: the player's own
// designs saved on this device and our builds of fans' designs of the same chassis. Only designs of the same chassis name are read, so a save opens
// at most the few digests that chassis is in. A digest that cannot be read is passed over: the rule then says less, never more.
import { loadDigest } from "@salvage-rights/shared";
import { BCG3025, BCG3025_MECHS } from "../../data/bcg3025";
import { DRAGONS_HOBBIES } from "../../data/dragons-hobbies";
import { DRAGONS_HOBBIES_UNITS } from "../../data/dragons-hobbies-units";
import { SOLARIS7_UNITS } from "../../data/solaris7-units";
import type { Catalog } from "../../rules/catalog";
import { fanMechOf } from "../../rules/fan-mechs";
import { sameChassis } from "../../rules/layout-match";
import type { ListedDesign } from "../../rules/layout-match";
import type { MechRecord } from "../../rules/mech";
import type { FamilyStorage } from "../storage";

export const SAVED_HERE = "saved on this device";
export const SOLARIS7_SOURCE = "Solaris7 armories";

export async function listedDesigns(chassis: string, storage: FamilyStorage, catalog: Catalog): Promise<ListedDesign[]> {
  const out: ListedDesign[] = [];
  for (const entry of await storage.list().catch(() => [])) {
    const record = entry.record as MechRecord | undefined;
    if (record?.name !== undefined && sameChassis(record.name.chassis, chassis)) out.push({ id: record.id, chassis: record.name.chassis, model: record.name.model, source: SAVED_HERE, record });
  }
  const built = [...SOLARIS7_UNITS.map((row) => ({ row, source: SOLARIS7_SOURCE })), ...DRAGONS_HOBBIES_UNITS.map((row) => ({ row, source: DRAGONS_HOBBIES })), ...BCG3025_MECHS.map((row) => ({ row, source: BCG3025 }))];
  for (const { row, source } of built) {
    if (!sameChassis(row[1], chassis)) continue;
    const record = await fanMechOf(row[0], catalog, loadDigest).catch(() => undefined);
    if (record) out.push({ id: row[0], chassis: row[1], model: row[2], source, record });
  }
  return out;
}
