// Saved NPCs: kept under `rpg-npc:` in the family store, in a file of kind `rpg-npc` (rpg/npc/npc.ts). Read leniently like characters.
import { readNpc } from "../../rpg/npc/npc";
import type { Npc } from "../../rpg/npc/npc";
import { unitStore } from "../unitStorage";
import type { UnitEntry, UnitStorage } from "../unitStorage";

export type NpcEntry = UnitEntry<Npc>;
export type NpcStorage = UnitStorage<Npc>;

export const { download: downloadNpc, open: openNpcStorage, fromFile: fromNpcFile } = unitStore<Npc, "rpg-npc">({
  kind: "rpg-npc",
  withDefaults: readNpc,
  aUnit: "an NPC",
  saved: "NPC",
  fileName: "npc",
  extension: "npc",
  nameOf: (n) => n.name,
  pictures: false,
});
