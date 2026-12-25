// The gear shared by every RPG edition: personal equipment printed in magazines and sourcebooks, one record each, with its source and year, and players' own.
// A data slice adds its file here; the canon table (rpg/engine/canon.ts) decides in which editions each record is shown.
import type { ItemDef } from "../engine/module";
import { LASER_PISTOLS_0101 } from "./bt-0101-laser-pistols";
import { UNDERWATER_WEAPONS_12 } from "./bt-12-underwater-weapons";
import { SOLARIS7_ARTICLE_GEAR, SOLARIS7_PERSONAL } from "./solaris7-personal";
import { STARDATE_BODY_ARMOR } from "./stardate-body-armor";

export const SHARED_GEAR: readonly ItemDef[] = [...LASER_PISTOLS_0101, ...UNDERWATER_WEAPONS_12, ...STARDATE_BODY_ARMOR, ...SOLARIS7_PERSONAL, ...SOLARIS7_ARTICLE_GEAR];
