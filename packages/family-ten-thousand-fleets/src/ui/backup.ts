// A device backup is the whole family, not one game. It carries saved units, the current force, the current battle,
// characters and campaign runs. The format is deliberately plain JSON so a table can inspect it before restoring it.
import type { CampaignState } from "../rules/campaign";
import type { Character } from "../data/rpg";
import type {
  PlayState,
  SavedCharacter,
  SavedForce,
  SavedUnit,
  TkfStorage,
} from "./storage";

export const BACKUP_VERSION = 1;

export interface TkfBackup {
  readonly version: number;
  readonly exportedAt: string;
  readonly units: readonly SavedUnit[];
  readonly force?: SavedForce;
  readonly play?: PlayState;
  readonly characters: readonly SavedCharacter[];
  readonly campaigns: readonly CampaignState[];
}

export const createBackup = async (
  storage: TkfStorage,
): Promise<TkfBackup> => {
  const [units, force, play, characters, campaigns] = await Promise.all([
    storage.listUnits(),
    storage.getForce(),
    storage.getPlay(),
    storage.listCharacters(),
    storage.listCampaigns(),
  ]);
  return {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    units,
    ...(force === undefined ? {} : { force }),
    ...(play === undefined ? {} : { play }),
    characters,
    campaigns,
  };
};

const isCharacter = (value: unknown): value is Character =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as Partial<Character>).id === "string" &&
  typeof (value as Partial<Character>).name === "string";

const isSavedUnit = (value: unknown): value is SavedUnit =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as Partial<SavedUnit>).id === "string" &&
  typeof (value as Partial<SavedUnit>).design === "object" &&
  (value as Partial<SavedUnit>).design !== null;

const isSavedCharacter = (value: unknown): value is SavedCharacter =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as Partial<SavedCharacter>).id === "string" &&
  isCharacter((value as Partial<SavedCharacter>).character);

const isCampaign = (value: unknown): value is CampaignState =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as Partial<CampaignState>).characterId === "string" &&
  typeof (value as Partial<CampaignState>).arcId === "string" &&
  typeof (value as Partial<CampaignState>).missionId === "string" &&
  typeof (value as Partial<CampaignState>).sceneIndex === "number" &&
  Array.isArray((value as Partial<CampaignState>).log);

export const parseBackup = (text: string): TkfBackup | undefined => {
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value !== "object" || value === null) return undefined;
    const candidate = value as Partial<TkfBackup>;
    if (candidate.version !== BACKUP_VERSION) return undefined;
    if (!Array.isArray(candidate.units) || !candidate.units.every(isSavedUnit))
      return undefined;
    if (
      !Array.isArray(candidate.characters) ||
      !candidate.characters.every(isSavedCharacter)
    )
      return undefined;
    if (
      !Array.isArray(candidate.campaigns) ||
      !candidate.campaigns.every(isCampaign)
    )
      return undefined;
    return {
      version: candidate.version,
      exportedAt:
        typeof candidate.exportedAt === "string"
          ? candidate.exportedAt
          : new Date(0).toISOString(),
      units: candidate.units,
      ...(candidate.force === undefined ? {} : { force: candidate.force }),
      ...(candidate.play === undefined ? {} : { play: candidate.play }),
      characters: candidate.characters,
      campaigns: candidate.campaigns,
    };
  } catch {
    return undefined;
  }
};

export const restoreBackup = async (
  storage: TkfStorage,
  backup: TkfBackup,
): Promise<void> => {
  for (const unit of backup.units) {
    await storage.saveUnit(unit.design, unit.pilot);
  }
  if (backup.force !== undefined) await storage.saveForce(backup.force);
  if (backup.play !== undefined) await storage.savePlay(backup.play);
  for (const character of backup.characters) {
    await storage.saveCharacter(character.character);
  }
  for (const campaign of backup.campaigns) {
    await storage.saveCampaign(campaign);
  }
};

/** Download the JSON. Kept outside React so the Home page only has to call it. */
export const downloadBackup = (backup: TkfBackup): void => {
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `ten-thousand-fleets-${backup.exportedAt.slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
};
