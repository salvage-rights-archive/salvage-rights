// What the family keeps on the device: saved units (with their pilot), the current force, the current play record,
// and the roleplaying game's characters and campaign runs. One namespace, five kinds of key. Nothing here logs, and a
// record that cannot be read is reported, never thrown or dropped.
import { openStore } from "@salvage-rights/shared";
import type { Store } from "@salvage-rights/shared";
import type { Pilot } from "../data/pilots";
import type { Character } from "../data/rpg";
import type { CampaignState } from "../rules/campaign";
import type { Minefield } from "../rules/mines";
import { playUnitFor, type PlayUnit } from "../data/counters";
import type { StarClassId, TerrainId } from "../data/terrain";
import type { UnitDesign } from "../rules/types";

export const STORAGE_READ_FAILED =
  "This browser did not let us read your saved records.";
export const STORAGE_WRITE_FAILED =
  "This browser did not let us save. Your changes are still on this page.";

export interface SavedUnit {
  readonly id: string;
  readonly design: UnitDesign;
  readonly pilot?: Pilot;
  readonly savedAt: string;
}

export interface SavedForce {
  readonly id: string;
  readonly name: string;
  readonly unitIds: readonly string[];
}

export type PlayPhase = "command" | "movement" | "attack" | "end";

export interface PlayState {
  readonly turn: number;
  readonly phase: PlayPhase;
  readonly terrainId: TerrainId;
  readonly starClass: StarClassId;
  readonly units: Readonly<Record<string, PlayUnit>>;
  /** Minefields laid on the table; absent in records saved before mines existed. */
  readonly minefields?: readonly Minefield[];
}

export const DEFAULT_PLAY: PlayState = {
  turn: 1,
  phase: "command",
  terrainId: "countryside",
  starClass: "m",
  units: {},
  minefields: [],
};

export interface SavedCharacter {
  readonly id: string;
  readonly character: Character;
  readonly savedAt: string;
}

export interface TkfStorage {
  readonly persistent: boolean;
  listUnits(): Promise<SavedUnit[]>;
  getUnit(id: string): Promise<SavedUnit | undefined>;
  saveUnit(design: UnitDesign, pilot?: Pilot): Promise<void>;
  removeUnit(id: string): Promise<void>;
  getForce(): Promise<SavedForce | undefined>;
  saveForce(force: SavedForce): Promise<void>;
  getPlay(): Promise<PlayState | undefined>;
  savePlay(play: PlayState): Promise<void>;
  listCharacters(): Promise<SavedCharacter[]>;
  getCharacter(id: string): Promise<SavedCharacter | undefined>;
  saveCharacter(character: Character): Promise<void>;
  removeCharacter(id: string): Promise<void>;
  getCampaign(characterId: string): Promise<CampaignState | undefined>;
  saveCampaign(state: CampaignState): Promise<void>;
  removeCampaign(characterId: string): Promise<void>;
}

const UNIT_PREFIX = "unit:";
const FORCE_KEY = "force:current";
const PLAY_KEY = "play:current";
const CHARACTER_PREFIX = "character:";
const CAMPAIGN_PREFIX = "campaign:";

const isSavedUnit = (value: unknown): value is SavedUnit => {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<SavedUnit>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.design === "object" &&
    candidate.design !== null
  );
};

const isSavedCharacter = (value: unknown): value is SavedCharacter => {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<SavedCharacter>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.character === "object" &&
    candidate.character !== null
  );
};

/** A campaign record is only useful if it names a character and an arc; anything else is reported as absent. */
const isCampaignState = (value: unknown): value is CampaignState => {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<CampaignState>;
  return (
    typeof candidate.characterId === "string" &&
    typeof candidate.arcId === "string" &&
    typeof candidate.missionId === "string" &&
    typeof candidate.sceneIndex === "number" &&
    Array.isArray(candidate.log)
  );
};

/** Opens the family's store. Falls back to memory, as the host's does, and says so through `persistent`. */
export async function openTkfStorage(): Promise<TkfStorage> {
  const store: Store = await openStore("ten-thousand-fleets");
  const readUnit = async (key: string): Promise<SavedUnit | undefined> => {
    try {
      const value = await store.get<unknown>(key);
      return isSavedUnit(value) ? value : undefined;
    } catch {
      return undefined;
    }
  };
  const readCharacter = async (
    id: string,
  ): Promise<SavedCharacter | undefined> => {
    try {
      const value = await store.get<unknown>(`${CHARACTER_PREFIX}${id}`);
      return isSavedCharacter(value) ? value : undefined;
    } catch {
      return undefined;
    }
  };
  return {
    persistent: store.persistent,
    async listUnits() {
      const keys = (await store.keys()).filter((key) =>
        key.startsWith(UNIT_PREFIX),
      );
      const units = await Promise.all(keys.map((key) => readUnit(key)));
      return units
        .filter((unit): unit is SavedUnit => unit !== undefined)
        .sort((a, b) => a.savedAt.localeCompare(b.savedAt));
    },
    getUnit: (id) => readUnit(`${UNIT_PREFIX}${id}`),
    async saveUnit(design, pilot) {
      const saved: SavedUnit = {
        id: design.id,
        design,
        ...(pilot === undefined ? {} : { pilot }),
        savedAt: new Date().toISOString(),
      };
      await store.set(`${UNIT_PREFIX}${design.id}`, saved);
    },
    removeUnit: (id) => store.delete(`${UNIT_PREFIX}${id}`),
    getForce: () => store.get<SavedForce>(FORCE_KEY),
    saveForce: (force) => store.set(FORCE_KEY, force),
    getPlay: () => store.get<PlayState>(PLAY_KEY),
    savePlay: (play) => store.set(PLAY_KEY, play),
    async listCharacters() {
      const keys = (await store.keys()).filter((key) =>
        key.startsWith(CHARACTER_PREFIX),
      );
      const characters = await Promise.all(
        keys.map((key) => readCharacter(key.slice(CHARACTER_PREFIX.length))),
      );
      return characters
        .filter((entry): entry is SavedCharacter => entry !== undefined)
        .sort((a, b) => a.savedAt.localeCompare(b.savedAt));
    },
    getCharacter: (id) => readCharacter(id),
    async saveCharacter(character) {
      await store.set(`${CHARACTER_PREFIX}${character.id}`, {
        id: character.id,
        character,
        savedAt: new Date().toISOString(),
      } satisfies SavedCharacter);
    },
    removeCharacter: (id) => store.delete(`${CHARACTER_PREFIX}${id}`),
    async getCampaign(characterId) {
      try {
        const value = await store.get<unknown>(
          `${CAMPAIGN_PREFIX}${characterId}`,
        );
        return isCampaignState(value) ? value : undefined;
      } catch {
        return undefined;
      }
    },
    saveCampaign: (state) =>
      store.set(`${CAMPAIGN_PREFIX}${state.characterId}`, state),
    removeCampaign: (characterId) =>
      store.delete(`${CAMPAIGN_PREFIX}${characterId}`),
  };
}

/** A play record for a force: keeps any counters already marked, starts the rest full. */
export const playFor = (
  units: readonly SavedUnit[],
  existing?: PlayState,
): PlayState => {
  const kept = existing ?? DEFAULT_PLAY;
  const tracks: Record<string, PlayUnit> = {};
  for (const unit of units) {
    const fresh = playUnitFor(unit.design);
    const old = kept.units[unit.id];
    // Records saved before unit nerve existed have no `morale`; a unit starts steady rather than undefined.
    tracks[unit.id] =
      old === undefined ? fresh : { ...fresh, ...old, morale: old.morale ?? "steady" };
  }
  return {
    ...kept,
    phase: kept.phase ?? "command",
    minefields: kept.minefields ?? [],
    units: tracks,
  };
};
