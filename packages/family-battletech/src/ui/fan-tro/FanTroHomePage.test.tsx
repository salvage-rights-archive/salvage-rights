import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { GAME_ART } from "../../artwork/games";
import { battletechImage } from "../../artwork/images";
import { PLEIADES_DESIGNS, pleiadesDesignId } from "../../data/pleiades-designs";
import { PLEIADES_EQUIPMENT } from "../../data/pleiades-mechworks";
import { SALVAGE_RIGHTS_PUBLISHER } from "../../data/fan-tro";
import manifest from "../../index";
import FanTroHomePage from "./FanTroHomePage";

afterEach(cleanup);

describe("Fan TROs home", () => {
  it("is a ready game on the BattleTech tile, with its picture and icon", () => {
    const game = manifest.games.find((candidate) => candidate.id === "fan-tros");
    expect(game?.shortName).toBe("Fan TROs");
    expect(game?.ready).toBe(true);
    expect(game?.routes[0]?.path).toBe("home");
    expect(GAME_ART["fan-tros"]?.icon).toBe(battletechImage("fan-tros-icon").src);
    expect(GAME_ART["fan-tros"]?.artwork.alt.endsWith("(AI-generated)")).toBe(true);
  });

  it("lists every Pleiades Mechworks design and equipment row, and the team's own units", () => {
    render(
      <MemoryRouter>
        <FanTroHomePage />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Fan TROs" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Pleiades Mechworks" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Salvage Rights Archive Team" })).toBeTruthy();

    const listed = [...document.querySelectorAll(".ft-entry__name")].map((node) => node.textContent);
    const equipment = PLEIADES_EQUIPMENT.flatMap((group) => group.items);
    expect(listed).toHaveLength(PLEIADES_DESIGNS.length + equipment.length);
    for (const spec of PLEIADES_DESIGNS) expect(listed).toContain(spec.name);
    for (const item of equipment) expect(listed).toContain(item.name);

    for (const unit of SALVAGE_RIGHTS_PUBLISHER.units) {
      expect(screen.getByRole("heading", { level: 3, name: unit.name })).toBeTruthy();
    }
    expect(screen.getByRole("heading", { level: 3, name: "Gabion GBN-2S" })).toBeTruthy();
    expect(screen.getAllByText(/Sniper artillery piece/).length).toBeGreaterThan(0);
    expect(screen.getByText(/320 XL fusion, 17\.5 tons/)).toBeTruthy();
    expect(screen.getByRole("heading", { level: 3, name: "Ravelin RVL-1" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 3, name: "Redoubt RDT-1" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 3, name: "Palisade PLS-1" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 3, name: "Bartizan BTZ-1" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 3, name: "Buttress BTS-1" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 3, name: "Moat DVB-1" })).toBeTruthy();
    expect(screen.getByText("90 standard fusion, 4.5 tons")).toBeTruthy();
    for (const name of ["Gabion", "Ravelin", "Redoubt", "Palisade", "Bartizan", "Buttress", "Moat"]) {
      expect(
        screen.getByText(`The name is checked: no canon unit called ${name} was found on Sarna, mech.guide or Mordel.Net.`),
      ).toBeTruthy();
    }
  });

  it("links every Pleiades design to its Classic build and every BattleMech to its Alpha Strike card", () => {
    render(
      <MemoryRouter>
        <FanTroHomePage />
      </MemoryRouter>,
    );
    for (const spec of PLEIADES_DESIGNS) {
      const id = encodeURIComponent(pleiadesDesignId(spec));
      const classic = screen.getByRole("link", { name: `${spec.name}: Open in Classic` });
      expect(classic.getAttribute("href")).toBe(`/battletech/classic/${spec.family === "mech" ? "editor" : "vehicle-editor"}?id=${id}`);
      const card = screen.queryByRole("link", { name: `${spec.name}: Alpha Strike card` });
      if (spec.family === "mech") expect(card?.getAttribute("href")).toBe(`/battletech/alpha-strike/unit?id=${id}`);
      else expect(card).toBeNull();
    }
  });
});
