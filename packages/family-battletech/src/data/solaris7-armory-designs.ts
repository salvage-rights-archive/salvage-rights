// What an armory's digest holds: the designs its page listed, and the sheets built from them (rules/solaris7-sheets.ts).
import type { Solaris7FighterFile, Solaris7OmniFile } from "./solaris7-fighter-files";
import type { Solaris7ProtoFile } from "./solaris7-proto-files";
import type { Solaris7SuitFile } from "./solaris7-suit-files";
import type { Solaris7UnitFile } from "./solaris7-unit-files";
import type { Solaris7VehicleFile } from "./solaris7-vehicle-files";

export type ArmoryDesign = readonly [name: string, tons: string, tech: string];
export interface SheetsDigest {
  readonly mechs: Readonly<Record<string, Solaris7UnitFile>>;
  readonly vehicles: Readonly<Record<string, Solaris7VehicleFile>>;
  /** These came later: a digest has them only where it has any. */
  readonly fighters?: Readonly<Record<string, Solaris7FighterFile>>;
  readonly omnis?: Readonly<Record<string, Solaris7OmniFile>>;
  readonly suits?: Readonly<Record<string, Solaris7SuitFile>>;
  readonly protos?: Readonly<Record<string, Solaris7ProtoFile>>;
}
export interface ArmoryDigest extends SheetsDigest {
  /** For each type of ARMORY_TYPES, the armory's designs. */
  readonly designs: readonly (readonly ArmoryDesign[])[];
}
export const armoryDigest = (key: string): string => `armory/${key}`;
