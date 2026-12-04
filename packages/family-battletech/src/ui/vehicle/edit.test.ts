import { describe, expect, it } from "vitest";
import { readSize, sizeAllowed, turretShare } from "./edit";

describe("the size an item sold by size may be given", () => {
  const cargo = { unit: "tons", min: 0.5, step: 0.5 };
  const tenths = { unit: "tons", min: 0.1, step: 0.1 };
  it("is said as a least and a step where there is no most, and as a range where there is one", () => {
    expect(sizeAllowed(cargo)).toBe("0.5 tons or more, in steps of 0.5");
    expect(sizeAllowed({ unit: "meters", min: 1, max: 100, step: 1 })).toBe("1 to 100 meters, in steps of 1");
  });
  it("takes a size on the step and at least the least, and calls it complete once it has the step's decimals", () => {
    expect(readSize("2.5", cargo)).toEqual({ kind: "size", value: 2.5, complete: true });
    expect(readSize("2", cargo)).toEqual({ kind: "size", value: 2, complete: false });
    expect(readSize("2.", cargo)).toEqual({ kind: "size", value: 2, complete: false });
    expect(readSize("0.3", tenths)).toEqual({ kind: "size", value: 0.3, complete: true });
    expect(readSize("12", { unit: "meters", min: 1, max: 100, step: 1 })).toEqual({ kind: "size", value: 12, complete: true });
  });
  it("refuses a size below the least, off the step, over the most or not a number, naming a number it could read", () => {
    expect(readSize("0.3", cargo)).toEqual({ kind: "refused", typed: 0.3 });
    expect(readSize("0", cargo)).toEqual({ kind: "refused", typed: 0 });
    expect(readSize("2.3", cargo)).toEqual({ kind: "refused", typed: 2.3 });
    expect(readSize("101", { unit: "meters", min: 1, max: 100, step: 1 })).toEqual({ kind: "refused", typed: 101 });
    expect(readSize("abc", cargo)).toEqual({ kind: "refused", typed: undefined });
    expect(readSize("", cargo)).toEqual({ kind: "refused", typed: undefined });
  });
});

describe("the share of a turret's capacity that its weight is", () => {
  it("is said as a tenth for ten and as 1/N of it for any other, never as an ordinal", () => {
    expect(turretShare(10)).toBe("a tenth");
    expect(turretShare(8)).toBe("1/8");
    expect(turretShare(12)).toBe("1/12");
  });
});
