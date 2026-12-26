import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter } from "react-router";
import { DEFAULT_SETTINGS, openStore, saveSettings } from "@salvage-rights/shared";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import manifest from "../../index";
import { AREAS, FAN_PARTS, areaOf } from "./areas";
import BattletechFrame from "./BattletechFrame";
import FrontPage from "./FrontPage";
import RolePlayingPage from "./RolePlayingPage";
import RulesAreaPage from "./RulesAreaPage";
import WorkshopPage from "./WorkshopPage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

/** Every page there is, of the section and of its games. */
const PAGES = new Set([...manifest.routes.map((route) => `/battletech/${route.path}`), ...manifest.games.flatMap((game) => game.routes.map((route) => `/battletech/${game.id}/${route.path}`))]);
const inRouter = (page: React.JSX.Element, at = "/battletech/home") => render(<MemoryRouter initialEntries={[at]}>{page}</MemoryRouter>);
const leadNowhere = () => screen.getAllByRole("link").map((link) => link.getAttribute("href") ?? "").filter((href) => !PAGES.has(href.replace(/[?#].*$/, "")));

describe("the areas", () => {
  it("lead to pages there are, each in its own area", () => {
    for (const { id, to } of AREAS) {
      expect(PAGES.has(to), to).toBe(true);
      expect(areaOf(to)).toBe(id);
    }
    for (const { to } of FAN_PARTS) expect(PAGES.has(to), to).toBe(true);
  });

  it("put a page in the area a player looks for it in", () => {
    expect(["classic/home", "classic/map-board", "classic/shared-table", "alpha-strike/home", "gothic/home"].map((path) => areaOf(`/battletech/${path}`))).toEqual(["games", "games", "games", "games", "games"]);
    expect(["gothic/editor", "gothic/sheet"].map((path) => areaOf(`/battletech/${path}`))).toEqual(["workshop", "workshop"]);
    expect(["alpha-strike/aids", "gothic/aids", "fan-tros/rules"].map((path) => areaOf(`/battletech/${path}`))).toEqual(["rules", "rules", "rules"]);
    expect(["mechwarrior-rpg/home", "campaign-play/home"].map((path) => areaOf(`/battletech/${path}`))).toEqual(["role-playing", "role-playing"]);
    expect(areaOf("/battletech/fan-tros/units/unit")).toBe("fan-tros");
  });
});

describe("the bar", () => {
  it("marks the open area and part, and shows the parts of the Fan TROs only there", () => {
    inRouter(<BattletechFrame>page</BattletechFrame>, "/battletech/fan-tros/units");
    expect([...document.querySelectorAll("[aria-current]")].map((link) => link.textContent)).toEqual(["Fan TROs", "Units"]);
    cleanup();
    inRouter(<BattletechFrame>page</BattletechFrame>, "/battletech/classic/home");
    expect([...document.querySelectorAll("[aria-current]")].map((link) => link.textContent)).toEqual(["Games"]);
    expect(screen.queryByRole("link", { name: "Equipment" })).toBeNull();
  });
});

describe("the area pages", () => {
  it.each([
    ["the front page", FrontPage],
    ["Workshop", WorkshopPage],
    ["Role-playing", RolePlayingPage],
    ["Rules", RulesAreaPage],
  ])("%s: every link leads to a page there is", (_name, Page) => {
    inRouter(<Page />);
    expect(screen.getAllByRole("link").length).toBeGreaterThan(1);
    expect(leadNowhere()).toEqual([]);
  });

  it("the front page has every ready game, on its own or in an area", () => {
    inRouter(<FrontPage />);
    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href") ?? "");
    expect(manifest.games.filter((game) => game.ready && !hrefs.some((href) => href.startsWith(`/battletech/${game.id}/`))).map((game) => game.id)).toEqual([]);
  });

  it("the front page leaves out a game that is hidden in Settings", async () => {
    const store = await openStore("host");
    await saveSettings(store, { ...DEFAULT_SETTINGS, hiddenGames: ["battletech/gothic", "battletech/fan-tros"] });
    inRouter(<FrontPage />);
    await waitFor(() => {
      expect(screen.queryByRole("link", { name: /^Gothic/ })).toBeNull();
    });
    expect(within(screen.getByRole("list", { name: "Games" })).getAllByRole("link")).toHaveLength(5);
    expect(screen.queryByRole("heading", { name: "Fan TROs" })).toBeNull();
    expect(screen.getByRole("heading", { name: "Rules" })).toBeTruthy();
  });
});
