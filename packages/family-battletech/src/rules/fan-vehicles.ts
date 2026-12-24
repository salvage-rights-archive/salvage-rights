// Every fan vehicle kept in the Dig Digests, whichever site it is from: the pages that open one ask here (rules/fan-mechs.ts is the 'Mechs').
import { aberVehicleOf, isAberVehicle } from "./aber-tro";
import { bcg3025VehicleOf, isBcg3025Vehicle } from "./bcg3025";
import type { Catalog } from "./catalog";
import { clan2830Row, clan2830VehicleOf } from "./clan-2830";
import { isLiveVehicle, liveVehicleOf } from "./live-vehicles";
import { solaris7OmniVehicleOf } from "./solaris7-omnis";
import type { Solaris7Omni } from "./solaris7-omnis";
import type { DigestReader } from "./solaris7-sheets";
import { solaris7VehicleOf, solaris7VehicleRow } from "./solaris7-vehicles";
import type { VehicleChassis } from "./vehicle/omni";
import type { VehicleRecord } from "./vehicle/vehicle";

export const isFanVehicle = (id: string): boolean => solaris7VehicleRow(id) !== undefined || clan2830Row(id) !== undefined || isAberVehicle(id) || isBcg3025Vehicle(id) || isLiveVehicle(id);
/** Each is undefined for an id that is not one of them. */
export const fanOmniVehicleOf = (id: string, read: DigestReader): Promise<Solaris7Omni<VehicleChassis> | undefined> => solaris7OmniVehicleOf(id, read);
export const fanVehicleOf = async (id: string, catalog: Catalog, read: DigestReader): Promise<VehicleRecord | undefined> => (await solaris7VehicleOf(id, catalog, read)) ?? (await clan2830VehicleOf(id, catalog, read)) ?? (await aberVehicleOf(id, catalog, read)) ?? (await bcg3025VehicleOf(id, catalog, read)) ?? liveVehicleOf(id, catalog, read);
