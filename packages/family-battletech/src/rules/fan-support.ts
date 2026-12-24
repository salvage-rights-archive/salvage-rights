// Every fan Support Vehicle, whichever site it is from: the pages that open one ask here (rules/fan-vehicles.ts is the Combat Vehicles).
import type { Catalog } from "./catalog";
import { liveSupportOf } from "./live-support";
import { solaris7SupportOf } from "./solaris7-support";
import type { SupportVehicleRecord } from "./support-vehicle/sv";

/** Undefined for an id that is not one of them. */
export const fanSupportOf = (id: string, catalog: Catalog): SupportVehicleRecord | undefined => liveSupportOf(id, catalog) ?? solaris7SupportOf(id, catalog);
