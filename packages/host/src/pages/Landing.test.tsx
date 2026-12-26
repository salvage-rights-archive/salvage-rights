import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { setGameStates } from "../games";
import type { GameState } from "../games";
import { testGame } from "../test-games";
import { Landing } from "./Landing";

const alpha = testGame("alpha", { picture: { src: "a.jpg", alt: "A yard.", credit: "Us" }, pictureFile: "pictures/alpha-1.2.0.jpg" });
const beta = testGame("beta");
const show = (copies: Record<string, GameState["copy"]>, modules = [alpha, beta]) => {
  setGameStates(Object.fromEntries(Object.entries(copies).map(([id, copy]) => [id, { copy, updateReady: false }])));
  render(
    <MemoryRouter>
      <Landing modules={modules} />
    </MemoryRouter>,
  );
};

afterEach(() => {
  cleanup();
  setGameStates();
});

describe("landing page", () => {
  it("offers every game to a visitor who has added none", () => {
    show({ alpha: "none", beta: "none" });
    for (const name of ["Workshop", "Play", "Archive"]) expect(screen.getByRole("heading", { name })).toBeTruthy();
    expect(screen.getAllByTestId("game-card").map((card) => within(card).getByRole("heading").textContent)).toEqual(["Game alpha", "Game beta"]);
    expect(screen.getByRole("button", { name: "Add Game alpha" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Try Game alpha without adding it" }).getAttribute("href")).toBe("/alpha/");
    expect(screen.queryAllByTestId("game-tile")).toHaveLength(0);
  });

  it("shows a tile for each game on this device, and the way to the others", () => {
    show({ alpha: "added", beta: "none" });
    const tile = screen.getByTestId("game-tile");
    expect(tile.getAttribute("href")).toBe("/alpha/");
    expect(tile.getAttribute("data-size")).toBe("single");
    expect(within(tile).getByRole("img", { name: "A yard." }).getAttribute("src")).toContain("pictures/alpha-1.2.0.jpg");
    expect(screen.getByRole("link", { name: "Add more games" }).getAttribute("href")).toBe("/modules");
  });

  it("shows every game where the browser cannot keep one", () => {
    show({ alpha: "unavailable", beta: "unavailable" });
    expect(screen.getAllByTestId("game-tile")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Manage your games" })).toBeTruthy();
  });

  it("says nothing before the browser has answered, and says so when there is no game", () => {
    show({ alpha: "none" });
    expect(screen.queryAllByTestId(/^game-/)).toHaveLength(0);
    cleanup();
    show({}, []);
    expect(screen.getByText("The first game is on its way. There is nothing to open yet.")).toBeTruthy();
  });
});
