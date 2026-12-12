import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { SUCCESSION_WAR_PACKS } from "./SuccessionHomePage";
import { WAR_PACK_FACTIONS, WAR_PACK_PIECE_LABEL, WAR_PACK_PIECE_ORDER } from "./war-pack-counters";
import WarPackCountersPage from "./WarPackCountersPage";

afterEach(cleanup);

function renderPage() {
  render(
    <MemoryRouter>
      <WarPackCountersPage />
    </MemoryRouter>,
  );
}

describe("the war pack counter sheet", () => {
  it("shows every added faction with a counter and a token", () => {
    renderPage();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("War pack counters and tokens");
    expect(WAR_PACK_FACTIONS.map((faction) => faction.id)).toEqual([
      "star-league",
      "smoke-jaguar",
      "clan-jade-falcon",
      "wolf-empire",
      "clan-wolf-in-exile",
      "clan-protectorate",
      "buena-collective",
      "republic",
      "clan-wolf",
      "isle-of-skye",
    ]);
    expect(WAR_PACK_FACTIONS.find((faction) => faction.id === "star-league")?.packs).toEqual([
      "Operation Serpent",
      "The ilClan Trial",
    ]);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(10);
    expect(screen.getAllByRole("figure")).toHaveLength(70);
    for (const faction of WAR_PACK_FACTIONS) {
      expect(screen.getByRole("heading", { level: 3, name: faction.name })).toBeTruthy();
      for (const kind of WAR_PACK_PIECE_ORDER) {
        expect(
          screen.getByRole("figure", { name: `${faction.name} ${WAR_PACK_PIECE_LABEL[kind]}` }),
        ).toBeTruthy();
      }
    }
    for (const house of [
      "Federated Suns",
      "Lyran Commonwealth",
      "Draconis Combine",
      "Free Worlds League",
      "Capellan Confederation",
    ]) {
      expect(screen.queryByRole("heading", { level: 3, name: house })).toBeNull();
    }
    expect(screen.getByText(/One of each kind per faction/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Print this sheet" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "War packs" }).getAttribute("href")).toBe(SUCCESSION_WAR_PACKS);
  });
});
