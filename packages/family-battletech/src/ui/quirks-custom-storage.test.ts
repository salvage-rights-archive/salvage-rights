import { describe, expect, it } from "vitest";
import type { CustomQuirk } from "../data/quirks";
import { bipedRecord } from "../rules/fixtures";
import { openQuirkStorage } from "./quirkStorage";
import { fromMechFile, toMechFile } from "./storage";

const lucky: CustomQuirk = { id: "custom_1", name: "Lucky Charm", kind: "positive", scope: "unit", points: 2, effect: "Reroll one die a game." };

describe("custom quirks kept on the device", () => {
  it("survive the unit file with their definitions", () => {
    const record = { ...bipedRecord(), quirks: [{ id: lucky.id }], customQuirks: [lucky] };
    const read = fromMechFile(JSON.parse(JSON.stringify(toMechFile(record))));
    expect(read.ok && read.record.customQuirks).toEqual([lucky]);
  });

  it("are listed, saved and deleted in the device's own list", async () => {
    const storage = await openQuirkStorage();
    await storage.save(lucky);
    await storage.save({ ...lucky, name: "Luckier" });
    expect(await storage.list()).toEqual([{ ...lucky, name: "Luckier" }]);
    await storage.remove(lucky.id);
    expect(await storage.list()).toEqual([]);
  });
});
