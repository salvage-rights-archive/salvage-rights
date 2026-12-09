// The simplified fighter's file, made by the shared unit store as every other unit type's is (../../unitStorage.ts).
import { describe, expect, it } from "vitest";
import { newSimplifiedFighter } from "../../../rules/simplified-fighter";
import { fromFighterFile, toFighterFile } from "./storage";

describe("the simplified fighter's file", () => {
  it("round-trips a fighter, and refuses a file of another unit type", () => {
    const record = newSimplifiedFighter({ id: "f1", chassis: "Sabre", model: "SB-27", classId: "medium", bombs: 3, mounts: [{ equipmentId: "ppc-is" }] }, "rules-of-warfare");
    const file = toFighterFile(record);
    expect(file.kind).toBe("fighter");
    expect(fromFighterFile(JSON.parse(JSON.stringify(file)))).toEqual({ ok: true, record });
    expect(fromFighterFile({ ...file, kind: "aero-unit" })).toEqual({ ok: false, message: "This file does not hold a fighter." });
  });
});
