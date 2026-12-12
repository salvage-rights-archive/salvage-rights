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
import { advance, createMission, resultOf, seededRng } from "../contact/mission";
import PlayPage from "./PlayPage";
import { missionForContact } from "./contactIssue";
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

describe("the first-person hand-off", () => {
  it("issues a contact, refuses another fight's result, and applies its own", async () => {
    // Keeps the timer wait between actions that the other tests no longer have (tests/setup-user-event.ts). After "Load
    // starter battle" the page reloads the play record from storage (an effect on the library's units) and sets it over the
    // state, with nothing on the screen to say it has finished; an "Issue a contact" click that lands before that read
    // returns is overwritten by it, and the result is then refused as "Issue a contact before pasting a result".
    const user = userEvent.setup({ delay: 0 });
    render(
      <MemoryRouter>
        <PlayPage />
      </MemoryRouter>,
    );

    await screen.findByRole("heading", { name: "Play" });
    await user.click(
      await screen.findByRole("button", { name: "Load starter battle" }),
    );
    await screen.findByText(/Academy Duel is set up/);

    await user.click(screen.getByRole("button", { name: "Issue a contact here" }));
    const storage = await openTkfStorage();
    const issued = (await storage.getPlay())?.contact;
    expect(issued).toBeDefined();

    // Play the contact the way the yard page would: walk at the marker and fire, so the result carries spent rounds.
    const received = missionForContact(issued!);
    let yard = createMission(received.seed, received.setup);
    const rng = seededRng(received.seed);
    const weaponId = Object.keys(issued!.blue[0]!.counters.ammo)[0]!;
    const roundsBefore = issued!.blue[0]!.counters.ammo[weaponId]!;
    for (let tick = 0; tick < 400; tick += 1) {
      yard = advance(yard, { moveX: 0, moveZ: -1, fire: true }, 0.1, rng);
    }
    const answer = resultOf(yard, {
      battleId: issued!.battleId,
      hex: issued!.contact.hex,
    });
    expect(answer.ammo.length).toBeGreaterThan(0);
    const area = screen.getByLabelText("Contact result JSON");

    fireEvent.change(area, {
      target: { value: JSON.stringify({ ...answer, seed: answer.seed + 1 }) },
    });
    await user.click(screen.getByRole("button", { name: "Apply the result" }));
    expect(await screen.findByText(/answers a different contact/)).toBeTruthy();
    expect((await storage.getPlay())?.contact).toBeDefined();

    fireEvent.change(area, { target: { value: JSON.stringify(answer) } });
    await user.click(screen.getByRole("button", { name: "Apply the result" }));
    expect(await screen.findByText(/the log has the after-action/)).toBeTruthy();
    const after = await storage.getPlay();
    expect(after?.contact).toBeUndefined();
    expect(after?.units["t3-tyro"]?.counters.ammo[weaponId]).toBeLessThan(roundsBefore);
    expect(after?.log?.[0]?.text).toMatch(/resolved in the first-person layer/);
  });
});
