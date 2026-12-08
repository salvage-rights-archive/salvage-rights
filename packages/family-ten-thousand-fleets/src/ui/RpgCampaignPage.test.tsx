import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCharacter } from "../data/rpg";
import RpgCampaignPage from "./RpgCampaignPage";
import { openTkfStorage } from "./storage";

// Holds back the read of the saved run, as a slow device does, until a test lets it go.
const held = vi.hoisted(() => ({ read: Promise.resolve() }));
vi.mock("./storage", async (original) => {
  const real = await original<typeof import("./storage")>();
  return {
    ...real,
    openTkfStorage: async () => {
      const storage = await real.openTkfStorage();
      return {
        ...storage,
        getCampaign: async (id: string) => {
          await held.read;
          return storage.getCampaign(id);
        },
      };
    },
  };
});

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  held.read = Promise.resolve();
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

    const start = await screen.findByRole("button", {
      name: "Start Hard Burn",
    });
    await waitFor(() => {
      expect(start.hasAttribute("disabled")).toBe(false);
    });
    await user.click(start);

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

  it("does not offer to start a run until it has read the saved one", async () => {
    let letGo = (): void => undefined;
    held.read = new Promise<void>((resolve) => {
      letGo = resolve;
    });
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

    const start = await screen.findByRole("button", {
      name: "Start Hard Burn",
    });
    expect(start.hasAttribute("disabled")).toBe(true);
    letGo();
    await waitFor(() => {
      expect(start.hasAttribute("disabled")).toBe(false);
    });
  });
});
