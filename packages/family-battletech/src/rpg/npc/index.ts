// The NPC blocks that ship with the app, one file per source. A data slice adds its file here.
import type { RpgEditionId } from "../types";
import { NIGHTSHADOW_NPCS } from "./blocks/bt-0102-nightshadow";
import type { Npc } from "./npc";

export const NPC_BLOCKS: readonly Npc[] = [...NIGHTSHADOW_NPCS];

export const npcBlocksFor = (edition: RpgEditionId): Npc[] => NPC_BLOCKS.filter((n) => n.edition === edition);
