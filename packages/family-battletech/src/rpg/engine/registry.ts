// The editions whose module is ready. A new edition is ready in the app the moment its module is listed here.
import type { RpgEditionId } from "../types";
import { MW1 } from "../mw1/module";
import type { RpgModule } from "./module";

export const MODULES: Partial<Record<RpgEditionId, RpgModule>> = { mw1: MW1 };

export const moduleOf = (id: RpgEditionId): RpgModule | undefined => MODULES[id];
