import { describe, expect, it } from "vitest";
import type { Rng } from "./dice";
import { initiativeFor } from "./initiative";

const scripted = (values: readonly number[]): Rng => {
  let index = 0;
  return () => values[index++] ?? 0;
};

describe("initiative", () => {
  it("adds quality and gives the higher total the first action", () => {
    const result = initiativeFor(
      {
        blue: { quality: "veteran" },
        red: { quality: "green" },
      },
      scripted([0.9, 0.9, 0.1, 0.1]),
    );
    expect(result).toMatchObject({
      dieBlue: 12,
      dieRed: 2,
      blue: 13,
      red: 1,
      active: "blue",
    });
  });

  it("keeps the current side on a tie", () => {
    const result = initiativeFor(
      {
        blue: { quality: "regular" },
        red: { quality: "regular" },
        current: "red",
      },
      scripted([0.4, 0.4, 0.4, 0.4]),
    );
    expect(result.blue).toBe(result.red);
    expect(result.active).toBe("red");
  });
});
