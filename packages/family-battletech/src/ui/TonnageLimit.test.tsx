import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import TonnageLimit, { tonnageTotal } from "./TonnageLimit";

afterEach(cleanup);

const unit = (editionId: string, tons: number) => ({ editionId, tons });

describe("Fourth Edition tonnage limit on the force list", () => {
  it("adds up only the Fourth Edition 'Mechs", () => {
    expect(tonnageTotal([unit("fourth-edition", 80), unit("fourth-edition", 55), unit("total-warfare", 100)])).toBe(135);
  });

  it("is absent when no Fourth Edition 'Mech is listed (the other books print no such limit)", () => {
    render(<TonnageLimit units={[unit("total-warfare", 50), unit("battledroids", 50), unit("manual-1987", 50), unit("compendium-1990", 50)]} />);
    expect(screen.queryByTestId("tonnage-limit")).toBeNull();
  });

  it("shows the total with the book and page, and a within-limit badge once the agreed limit is typed", async () => {
    const user = userEvent.setup();
    // The book's worked 200-ton side: Zeus 80, Dervish 55, Assassin 40, Commando 25.
    render(<TonnageLimit units={[unit("fourth-edition", 80), unit("fourth-edition", 55), unit("fourth-edition", 40), unit("fourth-edition", 25)]} />);
    const box = screen.getByTestId("tonnage-limit");
    expect(box.textContent).toMatch(/Fourth Edition tonnage limit \(BattleTech \(Fourth Edition\), p\. 38\)/);
    expect(box.textContent).toMatch(/Listed: 200 tons/);
    expect(screen.queryByTestId("tonnage-badge")).toBeNull();
    await user.type(screen.getByLabelText("Agreed tonnage limit"), "200");
    expect(screen.getByTestId("tonnage-badge").textContent).toBe("Within limit");
    await user.clear(screen.getByLabelText("Agreed tonnage limit"));
    await user.type(screen.getByLabelText("Agreed tonnage limit"), "150");
    expect(screen.getByTestId("tonnage-badge").textContent).toBe("Over limit by 50 tons");
  });
});
