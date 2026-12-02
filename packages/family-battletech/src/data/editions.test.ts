import { describe, expect, it } from "vitest";
import { bvLabel } from "./editions";

describe("bvLabel", () => {
  it("calls the TechManual figure BV2 for every edition but the Master Rules, Revised", () => {
    for (const id of ["total-warfare", "bcr-tm", "gothic", undefined, "no-such-edition"]) expect(bvLabel(id)).toBe("BV2");
  });
  it("calls the Master Rules, Revised figure BV1", () => {
    expect(bvLabel("master-rules-revised")).toBe("BV1");
  });
});
