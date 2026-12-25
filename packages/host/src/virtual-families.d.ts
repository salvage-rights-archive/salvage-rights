declare module "virtual:families" {
  import type { FamilyManifest } from "@salvage-rights/shared";

  export const families: FamilyManifest[];
  export const editionId: string;
}

declare module "virtual:modules" {
  import type { ModuleDescription } from "@salvage-rights/shared";

  /** The games that are apps of their own, placed in folders beside this one. */
  export const modules: ModuleDescription[];
}
