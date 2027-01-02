import "fake-indexeddb/auto";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as games from "../games";
import type { GameState } from "../games";
import { testGame } from "../test-games";
import { GameCopy } from "./GameCopy";

const game = testGame("mek", { name: "Mek" });
const show = (state: Partial<GameState>) => {
  games.setGameStates({ mek: { copy: "added", updateReady: false, ...state } });
  return render(<GameCopy game={game} modules={[game]} />);
};
const actions = () => [...screen.queryAllByRole("button"), ...screen.queryAllByRole("link")].map((one) => one.textContent);

vi.mock("../games", async (original) => ({ ...(await original<typeof games>()), addGame: vi.fn(), updateGame: vi.fn(), removeGame: vi.fn() }));
vi.mock("../backup", () => ({ downloadBackup: () => Promise.resolve() }));

afterEach(() => {
  cleanup();
  games.setGameStates();
  vi.clearAllMocks();
});

describe("what a player can do with a game", () => {
  it.each<[Partial<GameState>, string, string[]]>([
    [{ copy: "none" }, "Not on this device. It needs 11 MB of space.", ["Add Mek", "Try Mek without adding it"]],
    [{ copy: "adding" }, "Adding Mek…", ["Add Mek", "Try Mek without adding it"]],
    [{}, "On this device. Works without a connection.", ["Remove Mek", "Open Mek"]],
    [{ updateReady: true }, "A new version is ready.", ["Update Mek", "Remove Mek", "Open Mek"]],
    [{ copy: "unavailable" }, "This browser cannot keep games, so it needs a connection here.", ["Open Mek"]],
  ])("%j: %s", (state, words, offered) => {
    show(state);
    expect(screen.getByRole("status").textContent).toBe(words);
    expect(actions()).toEqual(offered);
    expect(screen.getByRole("link").getAttribute("href")).toBe("/mek/");
  });

  it("shows how far a download is, outside the words a screen reader reads out", () => {
    show({ copy: "adding", progress: { done: 371, total: 742 } });
    expect(screen.getByText("Downloading Mek: 50%")).toBeTruthy();
    expect(screen.getByRole("progressbar", { name: "Downloading Mek" }).getAttribute("value")).toBe("50");
    expect(screen.getByRole("status").textContent).toBe("Adding Mek…");
  });

  it("asks before it removes, and keeps the saved work unless told otherwise", async () => {
    show({});
    await userEvent.click(screen.getByRole("button", { name: "Remove Mek" }));
    expect(screen.getByRole("group", { name: "Remove Mek from this device?" }).textContent).toContain("Your saved work stays");
    expect(games.removeGame).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(games.removeGame).toHaveBeenCalledWith(game, { savedWork: false });
  });

  it("offers a backup before it deletes the saved work", async () => {
    show({});
    await userEvent.click(screen.getByRole("button", { name: "Remove Mek" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Delete my saved work too" }));
    await userEvent.click(screen.getByRole("button", { name: "Back up everything first" }));
    expect(await screen.findByText("Backup started.")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Remove and delete my work" }));
    expect(games.removeGame).toHaveBeenCalledWith(game, { savedWork: true });
  });

  it("says what went wrong", () => {
    show({ copy: "none", failed: "add" });
    expect(screen.getByRole("alert").textContent).toContain("We could not add Mek: part of the download did not arrive.");
    act(() => {
      games.setGameStates({ mek: { copy: "none", updateReady: false, failed: "delete" } });
    });
    expect(screen.getByRole("alert").textContent).toContain("kept its saved data in use");
  });
});
