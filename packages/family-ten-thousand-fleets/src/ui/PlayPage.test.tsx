import "fake-indexeddb/auto";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { IDBFactory } from "fake-indexeddb";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import PlayPage from "./PlayPage";
import { openTkfStorage } from "./storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});

afterEach(cleanup);

describe("battle tracker", () => {
  it("loads a starter scenario, gives both sides positions and logs an attack", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PlayPage />
      </MemoryRouter>,
    );

    await screen.findByRole("heading", { name: "Play" });
    await user.click(
      await screen.findByRole("button", { name: "Load starter battle" }),
    );

    expect(await screen.findByText(/Academy Duel is set up/)).toBeTruthy();
    expect(await screen.findByRole("heading", { name: "Battle map" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Attack" })).toBeTruthy();

    const storage = await openTkfStorage();
    const play = await storage.getPlay();
    expect(play?.scenarioId).toBe("academy-duel");
    expect(Object.keys(play?.units ?? {})).toHaveLength(2);
    expect(Object.values(play?.units ?? {}).every((unit) => unit.position)).toBe(true);

    await user.click(screen.getByRole("button", { name: "Resolve attack" }));
    expect(
      (await screen.findAllByText(/fires Light Laser/)).length,
    ).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: "Roll initiative" }));
    expect((await screen.findAllByText(/acts first/)).length).toBeGreaterThan(0);

    const attackPanel = screen.getByRole("region", { name: "Attack" });
    const wasTyro = attackPanel.textContent?.includes("T-3 Tyro") === true;
    await user.click(screen.getByRole("button", { name: "Pass initiative" }));
    await waitFor(() => {
      expect(attackPanel.textContent).toContain(
        wasTyro ? "A-3 Culverin" : "T-3 Tyro",
      );
    });
  });

  it("refuses a shot whose line of sight is blocked, and names the hex", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PlayPage />
      </MemoryRouter>,
    );

    await screen.findByRole("heading", { name: "Scenario" });
    fireEvent.change(screen.getByLabelText("Starter"), {
      target: { value: "convoy-raid" },
    });
    await user.click(
      await screen.findByRole("button", { name: "Load starter battle" }),
    );
    expect(await screen.findByText(/Convoy Raid is set up/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Resolve attack" }));
    expect(
      (await screen.findAllByText(/No line of sight/)).length,
    ).toBeGreaterThan(0);
    expect(screen.getByText(/Line of sight blocked by/)).toBeTruthy();
  });

  it("loads the hive starter with the Na'xir seeded on the red side", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PlayPage />
      </MemoryRouter>,
    );

    await screen.findByRole("heading", { name: "Scenario" });
    fireEvent.change(screen.getByLabelText("Starter"), {
      target: { value: "hive-breach" },
    });
    await user.click(
      await screen.findByRole("button", { name: "Load starter battle" }),
    );

    expect(await screen.findByText(/Hive Breach is set up/)).toBeTruthy();
    const play = await (await openTkfStorage()).getPlay();
    expect(play?.scenarioId).toBe("hive-breach");
    expect(play?.sides).toMatchObject({
      "marine-squad": "blue",
      "threat-naxir-heavy": "red",
    });
    expect(Object.keys(play?.units ?? {})).toHaveLength(5);
  });

  it("loads the space starter with spacecraft on both sides", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PlayPage />
      </MemoryRouter>,
    );

    await screen.findByRole("heading", { name: "Scenario" });
    fireEvent.change(screen.getByLabelText("Starter"), {
      target: { value: "fleet-action" },
    });
    await user.click(
      await screen.findByRole("button", { name: "Load starter battle" }),
    );

    expect(await screen.findByText(/Fleet Action is set up/)).toBeTruthy();
    const play = await (await openTkfStorage()).getPlay();
    expect(play?.scenarioId).toBe("fleet-action");
    expect(play?.sides).toMatchObject({
      "assault-shuttle": "blue",
      "fs3-kestrel": "red",
    });
  });
});
