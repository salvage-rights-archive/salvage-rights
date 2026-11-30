// What the family keeps on the device: saved units (with their pilot), the current force, and the current play
// record. One namespace, three kinds of key. Nothing here logs, and a record that cannot be read is reported, never
// thrown or dropped.
import { openStore } from "@salvage-rights/shared";
import type { Store } from "@salvage-rights/shared";
import type { Pilot } from "../data/pilots";
import { playUnitFor, type PlayUnit } from "../data/counters";
import type { StarClassId, TerrainId } from "../data/terrain";
import type { UnitDesign } from "../rules/types";

export const STORAGE_READ_FAILED = "This browser did not let us read your saved records.";
export const STORAGE_WRITE_FAILED = "This browser did not let us save. Your changes are still on this page.";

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

export interface PlayState {
  readonly turn: number;
  readonly terrainId: TerrainId;
  readonly starClass: StarClassId;
  readonly units: Readonly<Record<string, PlayUnit>>;
}

export const DEFAULT_PLAY: PlayState = { turn: 1, terrainId: "countryside", starClass: "m", units: {} };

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
}

const UNIT_PREFIX = "unit:";
const FORCE_KEY = "force:current";
const PLAY_KEY = "play:current";

const isSavedUnit = (value: unknown): value is SavedUnit => {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<SavedUnit>;
  return typeof candidate.id === "string" && typeof candidate.design === "object" && candidate.design !== null;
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
  return {
    persistent: store.persistent,
    async listUnits() {
      const keys = (await store.keys()).filter((key) => key.startsWith(UNIT_PREFIX));
      const units = await Promise.all(keys.map((key) => readUnit(key)));
      return units.filter((unit): unit is SavedUnit => unit !== undefined).sort((a, b) => a.savedAt.localeCompare(b.savedAt));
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
  };
}

/** A play record for a force: keeps any counters already marked, starts the rest full. */
export const playFor = (units: readonly SavedUnit[], existing?: PlayState): PlayState => {
  const kept = existing ?? DEFAULT_PLAY;
  const tracks: Record<string, PlayUnit> = {};
  for (const unit of units) tracks[unit.id] = kept.units[unit.id] ?? playUnitFor(unit.design);
  return { ...kept, units: tracks };
};
