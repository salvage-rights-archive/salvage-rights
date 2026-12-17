import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import FanTroHomePage from "./FanTroHomePage";

afterEach(cleanup);

describe("The Archaeology-TRO tab", () => {
  it("lists each contributing site as a subcard with its provenance and catalog rows", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <FanTroHomePage />
      </MemoryRouter>,
    );
    const tab = screen.getByRole("button", { name: /^Archaeology-TRO/ });
    expect(tab.getAttribute("aria-expanded")).toBe("false");
    await user.click(tab);
    expect(tab.getAttribute("aria-expanded")).toBe("true");
    expect(document.querySelectorAll(".ft-site")).toHaveLength(3);
    expect(screen.getByText("Sampson Mechanized Industries (Nic's BattleTech Page)")).toBeTruthy();
    expect(screen.getByText("Pryde Rock Industries / The Human Sphere")).toBeTruthy();
    expect(screen.getByText("Ultra PPC")).toBeTruthy();
    expect(screen.getAllByText("Blazer Armor").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Glazed Armor").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Posted by").length).toBe(2);
    expect(screen.getAllByText("Rights").length).toBe(3);
    const solaris7 = document.querySelector<HTMLDetailsElement>(".ft-solaris7");
    expect(solaris7).toBeTruthy();
    expect(solaris7?.open).toBe(false);
    expect(solaris7?.querySelectorAll(".ft-bay")).toHaveLength(29);
    expect(solaris7?.textContent).toContain("Dead site · 29 author bays · 141 works");
    expect(solaris7?.textContent).toContain("Author bays (29)");
    expect(solaris7?.textContent).toContain("Snowjeepney");
    expect(screen.getByText("Author bays (29)")).toBeTruthy();
  });
});
