import { describe, expect, it } from "vitest";
import { sampleUnitById } from "../rules/data";
import type { TkfStorage } from "./storage";
import {
  BACKUP_VERSION,
  createBackup,
  parseBackup,
  restoreBackup,
} from "./backup";

const saved = {
  id: "t3-tyro",
  design: sampleUnitById("t3-tyro")!,
  savedAt: "2026-11-30T00:00:00.000Z",
};

const fakeStorage = (): TkfStorage => {
  const written: string[] = [];
  return {
    persistent: true,
    listUnits: async () => [saved],
    getUnit: async () => saved,
    saveUnit: async (design) => {
      written.push(design.id);
    },
    removeUnit: async () => undefined,
    getForce: async () => undefined,
    saveForce: async () => undefined,
    getPlay: async () => undefined,
    savePlay: async () => undefined,
    listCharacters: async () => [],
    getCharacter: async () => undefined,
    saveCharacter: async () => undefined,
    removeCharacter: async () => undefined,
    getCampaign: async () => undefined,
    listCampaigns: async () => [],
    saveCampaign: async () => undefined,
    removeCampaign: async () => undefined,
    __written: written,
  } as TkfStorage & { __written: string[] };
};

describe("device backup", () => {
  it("creates a complete versioned backup and parses it back", async () => {
    const storage = fakeStorage();
    const backup = await createBackup(storage);
    expect(backup.version).toBe(BACKUP_VERSION);
    expect(backup.units).toHaveLength(1);
    expect(backup.units[0]?.id).toBe("t3-tyro");
    const restored = parseBackup(JSON.stringify(backup));
    expect(restored?.units[0]?.design.name).toBe("T-3 Tyro");
  });

  it("refuses a file that is not the current backup version", () => {
    expect(parseBackup(JSON.stringify({ version: 99, units: [] }))).toBeUndefined();
    expect(parseBackup("not json")).toBeUndefined();
  });

  it("writes every unit back through the store", async () => {
    const storage = fakeStorage();
    const backup = await createBackup(storage);
    await restoreBackup(storage, backup);
    const written = (storage as TkfStorage & { __written: string[] }).__written;
    expect(written).toContain("t3-tyro");
  });
});
