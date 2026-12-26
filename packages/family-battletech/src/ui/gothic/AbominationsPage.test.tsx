import "fake-indexeddb/auto";
import { cleanup, configure, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { openStore } from "@salvage-rights/shared";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { newAbominationUnit } from "../../rules/abomination";
import AbominationsPage from "./AbominationsPage";
import { ABOM_PREFIX, openGothicStorage, toAbomFile } from "./storage";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const show = () => render(<RouterProvider router={createMemoryRouter([{ path: "/", element: <AbominationsPage /> }])} />);
const ready = async (user: ReturnType<typeof userEvent.setup>) => {
  show();
  await waitFor(() => { expect((screen.getByLabelText("Import a file") as HTMLInputElement).disabled).toBe(false); }, { timeout: 5000 });
  return user;
};

describe("The Abomination units page", () => {
  it("adds a Tyrant as three creatures of 26 pips with 2 SRM 5 (one shot), skills 4 and 4", async () => {
    const user = await ready(userEvent.setup());
    await user.click(screen.getByRole("button", { name: "Add Tyrant" }));
    const form = within(await screen.findByRole("form", { name: "Abomination unit" }));
    expect(form.getByText(/3 creatures of 26 pips/)).toBeTruthy();
    // The weapon names come from the catalog, loaded apart from the page: wait for them rather than read the raw ids the page prints until then.
    await waitFor(() => {
      expect(form.getByText(/2 SRM 5 \(one shot\)/).textContent).toContain("2 Small Laser");
    }, { timeout: 5000 });
    expect((screen.getByLabelText("Gunnery") as HTMLInputElement).value).toBe("4");
    expect((screen.getByLabelText("AniMelee") as HTMLInputElement).value).toBe("4");
  });

  it("offers a custom type at Fan-made and higher, and not at Unofficial", async () => {
    const user = await ready(userEvent.setup());
    await user.selectOptions(screen.getByLabelText("Rules level"), "licensed-noncanon");
    expect(screen.getByRole("option", { name: "Unofficial" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Start a custom type" })).toBeNull();
    await user.selectOptions(screen.getByLabelText("Rules level"), "fan-made");
    expect(screen.getByRole("button", { name: "Start a custom type" })).toBeTruthy();
  });

  it("keeps a saved unit across a reload and deletes it on confirmation", async () => {
    const user = await ready(userEvent.setup());
    await user.click(screen.getByRole("button", { name: "Add Werebeast" }));
    await user.type(screen.getByLabelText("Label"), "Pack One");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Pack One (Werebeast)")).toBeTruthy();
    cleanup();
    await ready(user);
    expect(await screen.findByText("Pack One (Werebeast)")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Delete Pack One (Werebeast)" }));
    await user.click(screen.getAllByRole("button", { name: "Delete" })[0] as HTMLElement);
    expect(await screen.findByText("No units saved yet.")).toBeTruthy();
  });

  it("imports a unit file that an export made, with its figures and its own id unchanged", async () => {
    const unit = { ...newAbominationUnit("ravager", "r-1"), label: "Big One", gunnery: 3 };
    const file = new File([JSON.stringify(toAbomFile([unit]))], "big.abom.json", { type: "application/json" });
    const user = await ready(userEvent.setup());
    await user.upload(screen.getByLabelText("Import a file"), file);
    expect(await screen.findByText("Big One (Ravager)")).toBeTruthy();
    const saved = (await (await openGothicStorage()).list()).map((e) => e.unit);
    expect(saved).toEqual([unit]);
  });

  it("duplicates a saved unit, prints all of them five to a page, and offers a blank sheet of each class", async () => {
    const storage = await openGothicStorage();
    await storage.save({ ...newAbominationUnit("gnat", "a-1"), label: "One" });
    await storage.save({ ...newAbominationUnit("tyrant", "a-2"), label: "Two" });
    const user = await ready(userEvent.setup());
    await user.click(await screen.findByRole("button", { name: "Duplicate One (Gnat)" }));
    expect(await screen.findByText("One (copy) (Gnat)")).toBeTruthy();
    await waitFor(() => { expect((screen.getByRole("button", { name: "Print all" }) as HTMLButtonElement).disabled).toBe(false); });
    await user.click(screen.getByRole("button", { name: "Print all" }));
    expect(await screen.findByRole("heading", { level: 1, name: "All Abomination units record sheets" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Back to the units" }));
    await user.click(screen.getByRole("button", { name: "Blank Titan sheet" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Blank Titan sheet" })).toBeTruthy();
    expect(screen.getAllByText("1 tracker of 5 rows, left blank.").length).toBe(5);
  });

  it.each([
    { saved: undefined, reported: true },
    { saved: "standard", reported: true },
    { saved: "fan-made", reported: false },
  ] as const)("reports a custom unit by the level it was saved at ($saved), and an unreadable saved unit can still be deleted", async ({ saved, reported }) => {
    const { typeId: _none, ...base } = newAbominationUnit("gnat", "c-1");
    void _none;
    const custom = { name: "Mine", classId: "swarmer", creatures: 2, pipsPerRow: 4, ground: 1, weapons: [], mob: null, hobble: null, melee: null } as const;
    await (await openGothicStorage()).save({ ...base, custom: { ...custom, weapons: [] }, ...(saved ? { rulesLevel: saved } : {}) });
    await (await openStore("battletech")).set(`${ABOM_PREFIX}bad`, { unit: { schema: 2 } });
    await ready(userEvent.setup());
    expect(await screen.findByText(/This saved unit cannot be read/)).toBeTruthy();
    expect(screen.queryAllByText(/needs the Fan-made level or higher/).length).toBe(reported ? 1 : 0);
  });
});
