import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { GREAT_HOUSES } from "../../table/games/war-pack-data";
import { SUCCESSION_WAR_PACKS } from "./SuccessionHomePage";
import { WAR_PACK_COUNTER_GROUPS } from "./war-pack-counters";
import WarPackCountersPage from "./WarPackCountersPage";

afterEach(cleanup);

function renderPage() {
  render(
    <MemoryRouter>
      <WarPackCountersPage />
    </MemoryRouter>,
  );
}

/** Every card in print order: the side name and the exact number of pieces on it. */
const EXPECTED_CARDS: readonly (readonly [string, number])[] = [
  ["Star League", 30],
  ["Taurian Concordat", 27],
  ["Magistracy of Canopus", 22],
  ["Outworlds Alliance", 22],
  ["Rim Worlds Republic", 22],
  ["Star League", 30],
  ["Amaris Empire", 35],
  ["Clan Wolf", 17],
  ["Clan Jade Falcon", 17],
  ["Clan Ghost Bear", 17],
  ["Smoke Jaguar", 17],
  ["Star League", 30],
  ["Smoke Jaguar", 22],
  ["Word of Blake", 37],
  ["ComStar", 32],
  ["Star Adder", 32],
  ["Ice Hellion", 22],
  ["Diamond Shark", 22],
  ["Republic of the Sphere", 27],
  ["Clan Jade Falcon", 17],
  ["Wolf Empire", 17],
  ["Clan Wolf-in-Exile", 12],
  ["Clan Protectorate", 12],
  ["Buena Collective", 15],
  ["Clan Wolf", 34],
  ["Clan Jade Falcon", 34],
  ["Republic of the Sphere", 37],
  ["Isle of Skye", 4],
  ["Star League", 4],
];

describe("the war pack counter sheet", () => {
  it("shows the full set for every added side", () => {
    renderPage();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("War pack counters and tokens");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("The full set");
    expect(WAR_PACK_COUNTER_GROUPS.map((group) => group.id)).toEqual([
      "reunification",
      "amaris-civil-war",
      "clan-invasion",
      "serpent",
      "jihad",
      "wars-of-reaving",
      "shatteredfortress",
      "ilclan",
    ]);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(8);
    expect(screen.getAllByRole("heading", { level: 4 })).toHaveLength(EXPECTED_CARDS.length);
    expect(screen.getAllByRole("article")).toHaveLength(EXPECTED_CARDS.length);
    expect(screen.getAllByRole("figure")).toHaveLength(666);
    for (const house of GREAT_HOUSES) {
      expect(screen.queryByRole("heading", { level: 4, name: house })).toBeNull();
    }

    const cards = screen.getAllByRole("article");
    cards.forEach((card, index) => {
      const expected = EXPECTED_CARDS[index];
      if (expected === undefined) throw new Error(`missing expected card ${index}`);
      expect(within(card).getByRole("heading", { level: 4 }).textContent).toBe(expected[0]);
      expect(within(card).getAllByRole("figure")).toHaveLength(expected[1]);
    });

    const starLeagueCards = screen.getAllByRole("article", { name: "Star League" });
    expect(starLeagueCards).toHaveLength(4);
    const [starReunification, starAmaris, starSerpent, starIlClan] = starLeagueCards;
    if (starReunification === undefined || starAmaris === undefined || starSerpent === undefined || starIlClan === undefined) {
      throw new Error("missing Star League cards");
    }
    expect(within(starReunification).getByText(/12 'Mechs/)).toBeTruthy();
    expect(within(starReunification).getAllByRole("figure")).toHaveLength(30);
    expect(within(starAmaris).getByText(/12 'Mechs/)).toBeTruthy();
    expect(within(starAmaris).getAllByRole("figure")).toHaveLength(30);
    expect(within(starSerpent).getByText(/12 'Mechs/)).toBeTruthy();
    expect(within(starSerpent).getAllByRole("figure")).toHaveLength(30);
    // Twelve 'Mechs and eight conventional units need 28 places of lift, so six JumpShip 5 markers.
    expect(within(starSerpent).getByText(/6 JumpShip markers/)).toBeTruthy();
    expect(within(starSerpent).getAllByRole("figure", { name: /JumpShip transport marker/ })).toHaveLength(6);
    const starMech = within(starSerpent).getAllByRole("figure", { name: /'Mech counter/ })[0];
    if (starMech === undefined) throw new Error("no Star League 'Mech counter");
    expect(within(starMech).getByText("5")).toBeTruthy();
    expect(within(starIlClan).getByText(/tokens only/)).toBeTruthy();
    expect(within(starIlClan).getByText(/Holds Terra in 3152/)).toBeTruthy();
    expect(within(starIlClan).getAllByRole("figure")).toHaveLength(4);

    const clanWolfCards = screen.getAllByRole("article", { name: "Clan Wolf" });
    expect(clanWolfCards).toHaveLength(2);
    const clanWolf = clanWolfCards[1];
    if (clanWolf === undefined) throw new Error("missing the ilClan Clan Wolf card");
    expect(within(clanWolf).getAllByRole("figure")).toHaveLength(34);
    // Eighteen 'Mechs and six conventional units need 30 places of lift.
    expect(within(clanWolf).getAllByRole("figure", { name: /JumpShip transport marker/ })).toHaveLength(6);
    const wolfMech = within(clanWolf).getAllByRole("figure", { name: /'Mech counter/ })[0];
    if (wolfMech === undefined) throw new Error("no Clan Wolf 'Mech counter");
    expect(within(wolfMech).getByText("6")).toBeTruthy();

    const republicCards = screen.getAllByRole("article", { name: "Republic of the Sphere" });
    expect(republicCards).toHaveLength(2);
    const [republicShattered, republicIlClan] = republicCards;
    if (republicShattered === undefined || republicIlClan === undefined) {
      throw new Error("missing Republic cards");
    }
    expect(within(republicShattered).getByText(/8 'Mechs/)).toBeTruthy();
    expect(within(republicShattered).getAllByRole("figure")).toHaveLength(27);
    expect(within(republicIlClan).getByText(/12 'Mechs/)).toBeTruthy();
    expect(within(republicIlClan).getAllByRole("figure")).toHaveLength(37);

    const isle = screen.getByRole("article", { name: "Isle of Skye" });
    expect(within(isle).getByText(/tokens only/)).toBeTruthy();
    expect(within(isle).getAllByRole("figure")).toHaveLength(4);
    expect(within(isle).queryAllByRole("figure", { name: /JumpShip transport marker/ })).toHaveLength(0);

    const taurian = screen.getByRole("article", { name: "Taurian Concordat" });
    expect(within(taurian).getAllByRole("figure")).toHaveLength(27);
    expect(taurian.querySelector("svg")).not.toBeNull();
    const taurianMech = within(taurian).getAllByRole("figure", { name: /'Mech counter/ })[0];
    if (taurianMech === undefined) throw new Error("no Taurian 'Mech counter");
    expect(within(taurianMech).getByText("5")).toBeTruthy();
    const word = screen.getByRole("article", { name: "Word of Blake" });
    const wordMech = within(word).getAllByRole("figure", { name: /'Mech counter/ })[0];
    if (wordMech === undefined) throw new Error("no Word of Blake 'Mech counter");
    expect(within(wordMech).getByText("6")).toBeTruthy();
    const adder = screen.getByRole("article", { name: "Star Adder" });
    expect(within(adder).getAllByRole("figure")).toHaveLength(32);

    expect(screen.getByText(/6 at start, 2 in turn 3/)).toBeTruthy();
    expect(screen.getByText(/666 pieces on 29 cards/)).toBeTruthy();
    expect(screen.getByText(/roll the piece hits on/)).toBeTruthy();
    expect(screen.getByText(/carries 5 places/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Print the full set" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "War packs" }).getAttribute("href")).toBe(SUCCESSION_WAR_PACKS);
  });
});
