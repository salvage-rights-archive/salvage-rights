import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { newAsForce } from "../../rules/as-force";
import { newAsUnit, parseSpecials } from "../../rules/as-unit";
import type { AsCard } from "../../rules/as-unit";
import AsTablePage from "../as/AsTablePage";
import { openAsStorage } from "../as/storage";
import AsCampaignPage from "./AsCampaignPage";
import AsCampaignsPage from "./AsCampaignsPage";
import CampaignHomePage from "./CampaignHomePage";
import { openAsCampaignStorage, readAsCampaignFile } from "./storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

const open = (path: string) => {
  const router = createMemoryRouter(
    [
      { path: "/battletech/campaign-play/home", Component: CampaignHomePage },
      { path: "/battletech/campaign-play/alpha-strike", Component: AsCampaignsPage },
      { path: "/battletech/campaign-play/alpha-strike/campaign", Component: AsCampaignPage },
      { path: "/battletech/alpha-strike/table", Component: AsTablePage },
      { path: "*", element: <p>elsewhere</p> },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return router;
};

async function seed() {
  const storage = await openAsStorage();
  const save = async (id: string, chassis: string, card: Partial<AsCard>) => {
    const unit = newAsUnit(id);
    unit.name = { chassis, model: "" };
    unit.card = { ...unit.card, size: 2, armor: 4, structure: 3, move: [{ mode: "", inches: 8 }], tmm: 2, damage: { s: { value: 2 }, m: { value: 2 }, l: { value: 1 } }, ...card };
    await storage.save(unit);
  };
  await save("u1", "Test Walker", { specials: parseSpecials("IF1") });
  await save("u2", "Far Strider", {});
  await storage.saveForce({ ...newAsForce("f1", "Lance"), members: [{ unitId: "u1", skill: 4, pilot: "Ace" }, { unitId: "u2", skill: 4 }] });
}

describe("Campaign play", () => {
  it("has a card for the Alpha Strike campaign and one for the Aces campaigns", async () => {
    open("/battletech/campaign-play/home");
    expect(screen.getByRole("link", { name: "Open Alpha Strike campaigns" }).getAttribute("href")).toBe("/battletech/campaign-play/alpha-strike");
    expect(screen.getByRole("link", { name: "Open Aces campaigns" }).getAttribute("href")).toBe("/battletech/aces/campaigns");
    expect((await screen.findAllByText(/None saved yet/)).length).toBe(2);
  });

  it("asks for a force when none is saved", async () => {
    open("/battletech/campaign-play/alpha-strike");
    expect(await screen.findByRole("link", { name: "Build a force first." })).toBeTruthy();
    expect(screen.getByText("No campaigns yet.")).toBeTruthy();
  });

  it("runs a round: start, field the force, carry the result home, repair, and go on", async () => {
    await seed();
    const user = userEvent.setup();
    const router = open("/battletech/campaign-play/alpha-strike");
    expect(await screen.findByText(/2 units, 2000 SP to start with, Regular technicians \(target 7\), 16 man-hours a day/)).toBeTruthy();
    await user.click(screen.getByRole("checkbox", { name: /Mercenary/ }));
    expect(screen.getByText(/2 units, 1000 SP/)).toBeTruthy();
    await user.type(screen.getByLabelText("Name"), "Long March");
    await user.click(screen.getByRole("button", { name: "Start the campaign" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Long March" })).toBeTruthy();

    await user.click(screen.getByRole("checkbox", { name: /Far Strider/ }));
    await user.click(screen.getByRole("button", { name: "Start the scenario" }));
    expect(await screen.findByRole("heading", { name: "Scenario 1 is being fought" })).toBeTruthy();
    const campaignUrl = router.state.location.pathname + router.state.location.search;
    await user.click(screen.getByRole("link", { name: "Open the scenario's table" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Long March: scenario 1: turn 1" })).toBeTruthy();
    expect(screen.queryByText(/Far Strider/)).toBeNull();

    await router.navigate(campaignUrl);
    const group = await screen.findByRole("group", { name: "Test Walker" });
    await user.clear(within(group).getByLabelText(/Armor left/));
    await user.type(within(group).getByLabelText(/Armor left/), "1");
    await user.type(screen.getByLabelText(/Your own 2D6 rolls/), "3, 12");
    await user.click(screen.getByRole("button", { name: "End the scenario and roll for crews and salvage" }));
    expect(await screen.findByRole("heading", { name: "Recovery after scenario 1" })).toBeTruthy();
    // Skill 4, -2 for a 'Mech, +2 for three quarters of its armor: 3 misses 4.
    expect(screen.getAllByText(/Crew of Test Walker: 3 against 4, wounded/).length).toBeGreaterThan(0);
    const unit = screen.getByRole("listitem", { name: "Test Walker" });
    expect(within(unit).getByText(/Skill 5, wounded/)).toBeTruthy();

    // The second typed roll is still there, and mends the armor.
    await user.click(within(unit).getByRole("button", { name: /Repair armor, 3 points/ }));
    expect(within(unit).getByText(/Armor 4 of 4/)).toBeTruthy();
    expect((screen.getByLabelText(/Your own 2D6 rolls/) as HTMLInputElement).value).toBe("");
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(within(unit).getByText(/Armor 1 of 4/)).toBeTruthy();
    await user.click(within(unit).getByRole("button", { name: "Rearm Test Walker with standard ammunition" }));
    await user.click(screen.getByRole("button", { name: "End the recovery" }));
    expect(await screen.findByRole("heading", { name: "Scenario 2: who goes in" })).toBeTruthy();

    // The next table opens with the damage it still carries.
    await user.click(screen.getByRole("button", { name: "Start the scenario" }));
    await screen.findByRole("heading", { name: "Scenario 2 is being fought" });
    const [entry] = await (await openAsCampaignStorage()).list();
    const table = await (await openAsCampaignStorage()).table(entry!.campaign!);
    expect(table?.units.map((u) => u.play.armor)).toEqual([1, 4]);
  });

  it("deletes a campaign with its force, and takes only a campaign file", async () => {
    await seed();
    const user = userEvent.setup();
    open("/battletech/campaign-play/alpha-strike");
    await user.click(await screen.findByRole("button", { name: "Start the campaign" }));
    await user.click(await screen.findByRole("button", { name: "Start the scenario" }));
    await screen.findByRole("heading", { name: "Scenario 1 is being fought" });
    expect(await (await openAsStorage()).listForces()).toHaveLength(2);
    await user.click(screen.getByRole("link", { name: "Alpha Strike campaigns" }));
    await user.click(await screen.findByRole("button", { name: "Delete Lance campaign" }));
    await user.click(within(screen.getByRole("group", { name: "Confirm delete" })).getByRole("button", { name: "Delete" }));
    expect(await screen.findByText("Deleted.")).toBeTruthy();
    await waitFor(async () => {
      expect(await (await openAsStorage()).listForces()).toHaveLength(1);
    });
    expect(readAsCampaignFile({ app: "salvage-rights", kind: "as-unit", version: 1 }).ok).toBe(false);
  });
});
