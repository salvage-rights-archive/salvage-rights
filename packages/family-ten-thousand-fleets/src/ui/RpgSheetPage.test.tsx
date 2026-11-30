import "fake-indexeddb/auto";
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createCharacter } from "../data/rpg";
import RpgSheetPage from "./RpgSheetPage";
import { openTkfStorage } from "./storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});

afterEach(cleanup);

describe("the character sheet", () => {
  it("buys an improvement with experience and saves it on the character", async () => {
    const user = userEvent.setup();
    const storage = await openTkfStorage();
    await storage.saveCharacter(
      createCharacter({
        id: "hero",
        name: "Vee",
        raceId: "human",
        backgroundId: "cadet",
        xp: 10,
      }),
    );

    render(
      <MemoryRouter initialEntries={["/?id=hero"]}>
        <RpgSheetPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "Vee" })).toBeDefined();
    expect(screen.getByText(/10 XP to spend/)).toBeDefined();

    const ready = screen.getByRole("table", { name: "Ready to buy" });
    const row = within(ready).getByRole("row", { name: /Fitness 3 → 4/ });
    await user.click(within(row).getByRole("button", { name: "Buy" }));

    // The page recomputes from the edited record, before it is saved.
    expect(
      within(screen.getByRole("table", { name: "Ready to buy" })).getByRole(
        "row",
        { name: /Fitness 4 → 5/ },
      ),
    ).toBeDefined();
    expect(screen.getByText(/7 XP to spend/)).toBeDefined();

    await user.click(screen.getByRole("button", { name: "Save character" }));

    await waitFor(async () => {
      const stored = await storage.getCharacter("hero");
      expect(stored?.character.characteristics.fitness).toBe(4);
      expect(stored?.character.xp).toBe(7);
    });
  });

  it("refuses an improvement the experience cannot cover", async () => {
    const storage = await openTkfStorage();
    await storage.saveCharacter(
      createCharacter({
        id: "broke",
        name: "Broke",
        raceId: "human",
        backgroundId: "cadet",
        xp: 0,
      }),
    );

    render(
      <MemoryRouter initialEntries={["/?id=broke"]}>
        <RpgSheetPage />
      </MemoryRouter>,
    );

    const all = await screen.findByRole("table", {
      name: "What experience buys",
    });
    const row = within(all).getByRole("row", { name: /Fitness 3 → 4/ });
    expect(within(row).getByText("Needs 3 XP.")).toBeDefined();
    expect(within(row).queryByRole("button")).toBeNull();
  });
});
