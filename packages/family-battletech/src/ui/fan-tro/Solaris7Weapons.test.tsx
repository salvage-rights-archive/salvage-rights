import { cleanup, configure, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { SOLARIS7_WEAPON_BUILT, SOLARIS7_WEAPON_LOST, SOLARIS7_WEAPON_PAGES } from "../../data/solaris7-weapon-figures";
import { SOLARIS7_PERSONAL } from "../../rpg/gear/solaris7-personal";
import Solaris7Page from "./Solaris7Page";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

afterEach(cleanup);

describe("the Solaris7 page's custom weaponry", () => {
  it("lists every saved page once unfolded, the built ones with our rule and figures", async () => {
    render(
      <MemoryRouter>
        <Solaris7Page />
      </MemoryRouter>,
    );
    const section = screen.getByRole("region", { name: `Custom weaponry from the old site (${String(SOLARIS7_WEAPON_PAGES)})` });
    const toggle = within(section).getByText("Show the list").closest("details")!;
    toggle.open = true;
    fireEvent(toggle, new Event("toggle"));
    const built = await within(section).findByRole("region", { name: "Built" }, { timeout: 5000 });
    expect(within(built).getByRole("heading", { level: 3 }).textContent).toBe(`Built (${String(SOLARIS7_WEAPON_BUILT - 49)})`);
    expect(within(section).getByRole("heading", { name: "Built at Unlimited (49)" })).toBeTruthy();
    expect(within(section).getByRole("heading", { name: `Lost (${String(SOLARIS7_WEAPON_LOST)})` })).toBeTruthy();
    const lrm = within(built).getByText("Light LRM-20").closest("details")!;
    expect(lrm.textContent).toContain("Our rule:");
    expect(lrm.textContent).toContain("Battle Value172");
    // The jokes are built too, at Unlimited, each with why it is there.
    const top = within(section).getByRole("region", { name: "Built at Unlimited" });
    expect(within(top).getByText("Antimater Canon").closest("details")?.textContent).toContain("At Unlimited: 50 damage for 20 tons");
    const laser = within(top).getByText("Artillery Laser").closest("details")!;
    expect(laser.textContent).toContain("Our balanced version, Horizon Laser (Fan-made):");
    expect(within(section).getByRole("heading", { name: "Official gear under a maker's name (6)" })).toBeTruthy();
    // The three ProtoMech pages are construction rules in the ProtoMech editor.
    const rules = within(section).getByRole("region", { name: "Built as a rule" });
    expect(within(rules).getByRole("heading", { level: 3 }).textContent).toBe("Built as a rule (3)");
    expect(within(rules).getByText("L.A.M. Conversion Equipment").closest("details")?.textContent).toContain("Built as a rule: ProtoLAM (Fan-made)");
    // The personal pages are role-playing gear, one record each.
    const gear = within(section).getByRole("region", { name: "Built as role-playing gear" });
    expect(within(gear).getByRole("heading", { level: 3 }).textContent).toBe(`Built as role-playing gear (${String(SOLARIS7_PERSONAL.length)})`);
    expect(section.textContent).not.toMatch(/@/);
  });
});
