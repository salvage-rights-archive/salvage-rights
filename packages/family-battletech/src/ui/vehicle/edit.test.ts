import { describe, expect, it } from "vitest";
import { turretShare } from "./edit";

describe("the share of a turret's capacity that its weight is", () => {
  it("is said as a tenth for ten and as 1/N of it for any other, never as an ordinal", () => {
    expect(turretShare(10)).toBe("a tenth");
    expect(turretShare(8)).toBe("1/8");
    expect(turretShare(12)).toBe("1/12");
  });
});
