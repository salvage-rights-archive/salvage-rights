import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createCharacter } from "../data/rpg";
import RpgCampaignPage from "./RpgCampaignPage";
import { openTkfStorage } from "./storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});

afterEach(cleanup);

describe("the campaign page", () => {
  it("starts the arc, reads a story beat, rolls a scene and persists the run", async () => {
    const user = userEvent.setup();
    const storage = await openTkfStorage();
    await storage.saveCharacter(
      createCharacter({
        id: "hero",
        name: "Vee",
        raceId: "human",
        backgroundId: "cadet",
        xp: 0,
      }),
    );

    render(
      <MemoryRouter initialEntries={["/?id=hero"]}>
        <RpgCampaignPage />
      </MemoryRouter>,
    );

    await user.click(
      await screen.findByRole("button", { name: "Start Hard Burn" }),
    );

    expect(
      await screen.findByRole("heading", { name: "The drop" }),
    ).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(
      await screen.findByRole("heading", { name: "The gorge" }),
    ).toBeDefined();
    expect(
      screen.getByText(/Cross the gorge with the squad's gear/),
    ).toBeDefined();

    const athletics = screen.getByRole("button", { name: /Athletics/ });
    await user.click(athletics);

    const result = await screen.findByText(
      /Rolled \d+ \+ \d+ = \d+ against \d+/,
    );
    expect(result).toBeDefined();

    await waitFor(async () => {
      const state = await storage.getCampaign("hero");
      expect(state?.sceneIndex).toBe(2);
      expect(state?.log).toHaveLength(2);
    });
  });
});
