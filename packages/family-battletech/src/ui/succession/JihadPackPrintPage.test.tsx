import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { warPackById } from "../../table/games/war-pack-data";
import { warPackCounterSides, warPackTransportMarkers } from "./war-pack-counters";
import JihadPackPrintPage from "./JihadPackPrintPage";

afterEach(cleanup);

const NAMES = [
  "Word of Blake",
  "ComStar",
  "Federated Suns",
  "Lyran Commonwealth",
  "Draconis Combine",
  "Free Worlds League",
  "Capellan Confederation",
];

describe("the printable Jihad set", () => {
  it("shows the 3067 map, the seven sides, the fronts and their counters", () => {
    const { container } = render(
      <MemoryRouter>
        <JihadPackPrintPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("The Jihad — printable set");
    expect(container.querySelector('[aria-label="The Jihad map"]')).not.toBeNull();
    expect(container.querySelector('[aria-label="The Jihad map"]')?.querySelector('[role="button"]')).toBeNull();
    expect(screen.getByRole("button", { name: "Print the set" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "The fronts" })).toBeTruthy();
    expect(screen.getAllByText(/The Word attacks New Avalon/).length).toBeGreaterThan(0);

    for (const name of NAMES) {
      expect(screen.getByRole("heading", { level: 3, name })).toBeTruthy();
    }
    expect(screen.getAllByRole("article")).toHaveLength(7);

    const pack = warPackById("jihad");
    const sides = warPackCounterSides(pack, true);
    expect(sides.map((side) => side.name)).toEqual(NAMES);
    for (const side of sides) {
      const card = screen.getByRole("article", { name: side.name });
      const units = side.counts.mech + side.counts.conventional + side.counts.militia;
      const transports = warPackTransportMarkers(side.counts);
      expect(within(card).getAllByRole("figure"), side.name).toHaveLength(units + 4 + transports);
    }

    const word = screen.getByRole("article", { name: "Word of Blake" });
    expect(within(word).getByText(/12 'Mechs/)).toBeTruthy();
    expect(within(word).getByText(/7 JumpShip markers/)).toBeTruthy();
    expect(within(word).getAllByRole("figure", { name: /JumpShip transport marker/ })).toHaveLength(7);

    const fedSuns = screen.getByRole("article", { name: "Federated Suns" });
    expect(within(fedSuns).getByText(/6 JumpShip markers/)).toBeTruthy();
  });

  it("names every colour of the map next to its swatch", () => {
    const { container } = render(
      <MemoryRouter>
        <JihadPackPrintPage />
      </MemoryRouter>,
    );
    const key = screen.getByRole("list", { name: "The colours on the map" });
    const items = within(key).getAllByRole("listitem");
    expect(items.map((item) => item.textContent?.trim())).toEqual(NAMES);
    const swatches = [...key.querySelectorAll(".bt-jihad-print__swatch")];
    expect(swatches).toHaveLength(NAMES.length);
    for (const swatch of swatches) {
      expect(swatch.getAttribute("style")).toContain("background");
    }
    expect(container.querySelector(".bt-jihad-print__key")).toBeTruthy();
  });
});
