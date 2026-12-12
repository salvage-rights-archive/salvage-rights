import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { SUCCESSION_WAR_PACK_COUNTERS } from "./SuccessionHomePage";
import { afterEach, describe, expect, it } from "vitest";
import WarPacksPage from "./WarPacksPage";

afterEach(cleanup);

function renderPage() {
  render(
    <MemoryRouter>
      <WarPacksPage />
    </MemoryRouter>,
  );
}

describe("the war packs page", () => {
  it("picks Operation Serpent, selects Huntress and ends the turn", async () => {
    const user = userEvent.setup();
    renderPage();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("BattleTech war packs");
    expect(screen.getByRole("link", { name: "Counters and tokens" }).getAttribute("href")).toBe(
      SUCCESSION_WAR_PACK_COUNTERS,
    );
    await user.click(screen.getByRole("button", { name: "Start Operation Serpent" }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Operation Serpent");
    expect(screen.getByRole("group", { name: "Operation Serpent map" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Counters and tokens" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Huntress/ }));
    expect(screen.getByRole("heading", { level: 3, name: "Huntress" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Attack with all units" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "End turn" }));
    expect(screen.getByRole("status").textContent).toContain("Smoke Jaguar");
    await user.click(screen.getByRole("button", { name: "3060 map" }));
    expect(screen.getByText("The 3060 map — the historical end.")).toBeTruthy();
  });

  it("takes the attack from a world you click on the map", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("button", { name: "Start The Reunification War" }));
    await user.click(screen.getByRole("button", { name: /Terra, Star League/ }));
    await user.click(screen.getByRole("button", { name: "Mobilize one" }));
    const source = screen.getByLabelText("Attack from") as HTMLSelectElement;
    expect(source.value).toBe("Terra");
    expect(source.options[0]?.textContent).toContain("Off-map pool");
    await user.click(screen.getByRole("button", { name: /Taurus, Taurian Concordat/ }));
    const attack = screen.getByRole("button", { name: "Attack with all units" });
    expect((attack as HTMLButtonElement).disabled).toBe(false);
    await user.click(attack);
    expect(screen.getAllByText(/attacks Taurus/).some((node) => node.textContent?.includes("hits to"))).toBe(true);
  });

  it("shows the 3145 and 3150 maps of The Shattered Fortress", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("button", { name: "Start The Shattered Fortress" }));
    expect(screen.getByRole("button", { name: "3145 map" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "3150 map" }));
    expect(screen.getByText("The 3150 map — the historical end.")).toBeTruthy();
    expect(screen.getByRole("button", { name: /New Avalon, Draconis Combine/ })).toBeTruthy();
  });

  it("shows the 3151 map of The ilClan Trial and returns to the picker", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("button", { name: "Start The ilClan Trial" }));
    expect(screen.getByRole("button", { name: "3151 map" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Terra, Republic of the Sphere/ })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Choose another pack" }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("BattleTech war packs");
  });
});
