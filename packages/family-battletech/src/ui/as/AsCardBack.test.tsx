import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { printCard } from "../../rules/as-print";
import { newAsUnit, parseSpecials } from "../../rules/as-unit";
import type { AsArc } from "../../rules/as-unit";
import AsArcsTable from "./AsArcsTable";
import AsCardBack, { backLabel } from "./AsCardBack";

afterEach(cleanup);

const d = (n: number) => ({ value: n });
const arc = (name: string, std: number | null, extra: Partial<AsArc> = {}): AsArc => ({ name, classes: std === null ? {} : { std: { s: d(std), m: d(std), l: null, e: null } }, ...extra });

function ship(type: string, arcs: AsArc[], fanMade = false) {
  const unit = newAsUnit("u");
  unit.card = { ...unit.card, type, size: 2, thrust: 4, threshold: 3, armor: 30, structure: 9, arcs };
  unit.name = { chassis: "Test", model: "TST-1" };
  if (fanMade) unit.rulesLevel = "fan-made";
  return printCard(unit, 4);
}

describe("the back of a large aerospace card (ASCE p. 215 layout, drawn by us)", () => {
  it("draws a box for each arc with its classes, and says it all in the label", () => {
    const card = ship("DS", [
      arc("Nose", 3, { classes: { std: { s: d(3), m: d(3), l: null, e: null }, cap: { s: d(20), m: d(20), l: d(20), e: null } }, specials: parseSpecials("AC3/3/-") }),
      arc("Left Side", 2),
      arc("Right Side", 2),
      arc("Aft", null),
    ]);
    const { container } = render(<AsCardBack card={card} />);
    expect(container.querySelectorAll(".as-cardback__arc")).toHaveLength(4);
    const label = screen.getByRole("img").getAttribute("aria-label") ?? "";
    expect(label).toContain("Nose: STD 3/3/-/-, CAP 20/20/20/-, special AC3/3/-");
    expect(label).toContain("Aft: no weapons");
    expect(container.textContent).toContain("NOTES");
    expect(label).toBe(backLabel(card));
  });

  it("a space station has six arcs, drawn in three rows without the notes line", () => {
    const card = ship("SS", ["Front", "Fore-Left", "Fore-Right", "Aft-Left", "Aft-Right", "Aft"].map((n) => arc(n, 1)));
    const { container } = render(<AsCardBack card={card} />);
    expect(container.querySelectorAll(".as-cardback__arc")).toHaveLength(6);
    expect(container.textContent).not.toContain("NOTES");
  });

  it("the arcs table gives an arc's special abilities a row of its own", () => {
    const card = ship("DS", [arc("Nose", 3, { specials: parseSpecials("AC3/3/-, FLK1/1/1") })]);
    render(<AsArcsTable arcs={card.arcs} title="Firing arcs" />);
    expect(screen.getByRole("cell", { name: "AC3/3/-, FLK1/1/1" })).toBeTruthy();
    expect(screen.getByRole("rowheader", { name: "Nose" })).toBeTruthy();
  });

  it("prints UNOFFICIAL on the back of a small craft fan-made card, not on an official card", () => {
    const fan = ship("SC", [arc("Nose", 2)], true);
    const { container } = render(<AsCardBack card={fan} />);
    expect(fan.unofficial).toBe(true);
    expect(container.querySelector(".as-cardback__unofficial")?.textContent).toBe("UNOFFICIAL");
    expect(backLabel(fan)).toContain("UNOFFICIAL");
    cleanup();
    const plain = ship("SC", [arc("Nose", 2)]);
    const plainRender = render(<AsCardBack card={plain} />).container;
    expect(plainRender.querySelector(".as-cardback__unofficial")).toBeNull();
  });
});
