import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TO_SAVE_THE_DRAGON } from "../../scenarios/library/bt-0102";
import { scenarioEditions } from "../../scenarios/editions";
import ScenarioCard from "./ScenarioCard";

afterEach(cleanup);

describe("the scenario card", () => {
  it("names the print, how the edition treats it, the forces, the special rules and each side's ways to win with their points", () => {
    const canon = scenarioEditions(TO_SAVE_THE_DRAGON).canon[0] ?? "";
    const { container } = render(<ScenarioCard scenario={TO_SAVE_THE_DRAGON} edition={canon} />);
    expect(screen.getByRole("heading", { name: "To Save the Dragon" })).toBeTruthy();
    expect(within(container).getByText(/BattleTechnology Issue 0102, pp\. 54-55 \(1987\)/)).toBeTruthy();
    expect(within(container).getByRole("status").textContent).toMatch(/^Canon in /);
    expect(within(container).getByRole("heading", { name: "Kurita (Daggers of Death) (Defender)" })).toBeTruthy();
    expect(within(container).getByText(/At most one Davion 'Mech may start within 3 hexes/)).toBeTruthy();
    expect(within(container).getByText(/Spectacular victory \(Kurita\), 3 points: Rodgers rescued/)).toBeTruthy();
  });

  it("flags every unit the app does not hold, with the card's own warning, and says apocryphal in a later edition", () => {
    const { container } = render(<ScenarioCard scenario={TO_SAVE_THE_DRAGON} edition="total-warfare" />);
    expect(within(container).getByRole("status").textContent).toMatch(/^Apocryphal \(Licensed non-canon\) in /);
    expect(within(container).getAllByText(/Not in the app yet \(unresolved\)/)).toHaveLength(2);
    expect(within(container).getByRole("note").textContent).toContain("2 of the units named here are not in the app yet");
  });
});
