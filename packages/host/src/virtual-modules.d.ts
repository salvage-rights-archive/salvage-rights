declare module "virtual:modules" {
  import type { PlacedGame } from "@salvage-rights/shared";

  /** The games placed in folders beside this app. */
  export const modules: PlacedGame[];
}
