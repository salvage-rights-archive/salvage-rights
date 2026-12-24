// Every fan vehicle kept in the Dig Digests, whichever site it is from: the pages that open one ask here (rules/fan-mechs.ts is the 'Mechs').
import { aberVehicleOf, isAberVehicle } from "./aber-tro";
import type { Catalog } from "./catalog";
import { clan2830Row, clan2830VehicleOf } from "./clan-2830";
import type { DigestReader } from "./solaris7-sheets";
import { solaris7VehicleOf, solaris7VehicleRow } from "./solaris7-vehicles";
import type { VehicleRecord } from "./vehicle/vehicle";

export const isFanVehicle = (id: string): boolean => solaris7VehicleRow(id) !== undefined || clan2830Row(id) !== undefined || isAberVehicle(id);
/** Undefined for an id that is not one of them. */
export const fanVehicleOf = async (id: string, catalog: Catalog, read: DigestReader): Promise<VehicleRecord | undefined> => (await solaris7VehicleOf(id, catalog, read)) ?? (await clan2830VehicleOf(id, catalog, read)) ?? aberVehicleOf(id, catalog, read);
