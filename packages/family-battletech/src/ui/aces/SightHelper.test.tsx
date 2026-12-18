// The sight calculator on the Aces attack form: it works out woods and partial cover from heights and ticks the terrain boxes.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { defaults } from "../../rules/as-calc";
import { sightCalc } from "../../rules/as-sight";
import { SightHelper, terrainFromSight } from "./AttackForm";

afterEach(cleanup);

describe("the Aces sight helper", () => {
  it("replaces woods and partial cover with the answer, and keeps hull-down", () => {
    const covered = { ...defaults(sightCalc), ntKind: "hill", ntLevel: "1" };
    expect(terrainFromSight(["woods", "target-hull-down"], covered)).toEqual(["target-hull-down", "partial-cover"]);
    expect(terrainFromSight(["partial-cover"], { ...defaults(sightCalc), midKind: "hill", midLevel: "3" })).toEqual([]);
  });

  it("opens, answers, and hands the answers to the form", () => {
    const onUse = vi.fn();
    const { container } = render(<SightHelper onUse={onUse} />);
    const card = container.querySelector("details");
    if (card === null) throw new Error("no card");
    card.open = true;
    fireEvent(card, new Event("toggle"));
    fireEvent.change(screen.getByLabelText("Next to the target on the line"), { target: { value: "hill" } });
    expect(screen.getByRole("status").textContent).toMatch(/partial cover/);
    fireEvent.click(screen.getByRole("button", { name: "Tick the terrain boxes from this" }));
    expect(onUse).toHaveBeenCalledWith(expect.objectContaining({ ntKind: "hill", ntLevel: "1" }));
  });
});
