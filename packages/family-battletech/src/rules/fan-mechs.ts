// Every fan 'Mech kept as a unit file in the Dig Digests, whichever site it is from: the pages that open one ask here.
import { aberMechOf, isAberMech } from "./aber-tro";
import { bcg3025MechOf, isBcg3025Mech } from "./bcg3025";
import { builtForWarMechOf, builtForWarOmniMechOf, isBuiltForWarMech } from "./built-for-war";
import type { Catalog } from "./catalog";
import { dragonsHobbiesMechOf, dragonsHobbiesOmniOf, dragonsHobbiesRow } from "./dragons-hobbies";
import { isLiveMech, liveMechOf, liveOmniMechOf } from "./live-mechs";
import type { MechRecord } from "./mech";
import type { OmniChassis } from "./omni";
import { solaris7OmniMechOf } from "./solaris7-omnis";
import type { Solaris7Omni } from "./solaris7-omnis";
import type { DigestReader } from "./solaris7-sheets";
import { solaris7MechOf, solaris7UnitOf } from "./solaris7-units";

export const isFanMech = (id: string): boolean => solaris7UnitOf(id) !== undefined || dragonsHobbiesRow(id) !== undefined || isAberMech(id) || isLiveMech(id) || isBuiltForWarMech(id) || isBcg3025Mech(id);
/** Each is undefined for an id that is not one of them. */
export const fanOmniMechOf = async (id: string, catalog: Catalog, read: DigestReader): Promise<Solaris7Omni<OmniChassis> | undefined> => (await solaris7OmniMechOf(id, read)) ?? (await dragonsHobbiesOmniOf(id, catalog, read)) ?? (await liveOmniMechOf(id, catalog, read)) ?? builtForWarOmniMechOf(id, catalog, read);
export const fanMechOf = async (id: string, catalog: Catalog, read: DigestReader): Promise<MechRecord | undefined> => (await solaris7MechOf(id, catalog, read)) ?? (await dragonsHobbiesMechOf(id, catalog, read)) ?? (await aberMechOf(id, catalog, read)) ?? (await liveMechOf(id, catalog, read)) ?? (await builtForWarMechOf(id, catalog, read)) ?? bcg3025MechOf(id, catalog, read);
