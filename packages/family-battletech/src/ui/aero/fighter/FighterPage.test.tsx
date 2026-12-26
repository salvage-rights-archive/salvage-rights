// The simplified fighter's builder under AeroTech (Rules of Warfare pp. 70-75, plan rules-of-warfare task 9): a fighter is a name and one of the
// book's three classes, a list of the rows its tables print (a ton of ammunition with each weapon that uses any) and its bombs; the page shows
// the one-page sheet and the system's findings as they change, keeps a saved fighter on the device, and asks before leaving unsaved work.
import "fake-indexeddb/auto";
import { cleanup, configure, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AERO_FIGHTER, AERO_HOME } from "../routes";
import { newSimplifiedFighter } from "../../../rules/simplified-fighter";
import FighterPage from "./FighterPage";
import { toFighterFile } from "./storage";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

function open() {
  const router = createMemoryRouter(
    [
      { path: AERO_FIGHTER, element: <FighterPage /> },
      { path: AERO_HOME, element: <h1>AeroTech home</h1> },
    ],
    { initialEntries: [AERO_FIGHTER] },
  );
  render(<RouterProvider router={router} />);
  return router;
}
const sheet = () => screen.getByRole("region", { name: /^Sabre simplified fighter$/ });
const addItem = async (user: ReturnType<typeof userEvent.setup>, search: string, name: string) => {
  await user.click(screen.getByRole("button", { name: "Add an item" }));
  const panel = screen.getByRole("region", { name: "Add an item" });
  await user.type(within(panel).getByLabelText("Search items"), search);
  await user.click(within(panel).getAllByRole("button", { name })[0] as HTMLElement);
};

describe("the simplified fighter's builder", () => {
  it("builds a fighter of the book's three classes and prints its one-page sheet", async () => {
    const user = userEvent.setup();
    open();
    await user.type(await screen.findByLabelText("Name"), "Sabre");
    const view = await screen.findByRole("region", { name: "Sabre simplified fighter" });
    expect(view.querySelectorAll(".sf-sheet__pips li")).toHaveLength(25);
    expect(view.textContent).toContain("up to 10 tons");
    expect(view.textContent).toContain("BattleTech Compendium: The Rules of Warfare, p. 70");
    await user.selectOptions(screen.getByLabelText("Class"), "heavy");
    expect(sheet().querySelectorAll(".sf-sheet__pips li")).toHaveLength(75);
    expect(sheet().textContent).toContain("up to 30 tons");
  });

  it("adds the items the book's tables list, with a ton of ammunition for a weapon that uses any, and shows a finding past the class", async () => {
    const user = userEvent.setup();
    open();
    await user.type(await screen.findByLabelText("Name"), "Sabre");
    await addItem(user, "LRM 10", "LRM 10");
    expect(sheet().textContent).toContain("LRM 10 Ammo");
    await addItem(user, "PPC", "PPC");
    await addItem(user, "PPC", "PPC");
    expect(sheet().textContent).toContain("PPC");
    expect(sheet().textContent).toContain("may mount 10 tons of weapons and equipment");
  });

  it("takes one weapon's ton of ammunition with it, and leaves the other weapon's", async () => {
    const user = userEvent.setup();
    open();
    await user.type(await screen.findByLabelText("Name"), "Sabre");
    await addItem(user, "LRM 10", "LRM 10");
    await addItem(user, "LRM 10", "LRM 10");
    expect(screen.getByText("The list weighs 12 tons.")).toBeTruthy();
    await user.click(screen.getAllByRole("button", { name: "Remove LRM 10" })[0] as HTMLElement);
    // One launcher and its ton of ammunition are left, and nothing is out of place.
    expect(sheet().textContent).toContain("LRM 10 Ammo");
    expect(screen.getByText("The list weighs 6 tons.")).toBeTruthy();
    expect(sheet().querySelectorAll(".sf-sheet__finding")).toHaveLength(0);
  });

  it("saves a fighter and lists it under the page's saved fighters", async () => {
    const user = userEvent.setup();
    open();
    await user.type(await screen.findByLabelText("Name"), "Sabre");
    await user.click(screen.getByRole("button", { name: "Save" }));
    const status = await screen.findByRole("status");
    await waitFor(() => { expect(status.textContent).toBe("Saved."); });
    const list = await screen.findByRole("region", { name: "Saved fighters" });
    expect(within(list).getByRole("link", { name: /Sabre/ })).toBeTruthy();
  });

  it("imports a fighter file, as Export makes it, and offers each saved fighter for export", async () => {
    const user = userEvent.setup();
    open();
    const record = newSimplifiedFighter({ id: "f9", chassis: "Lucifer", model: "LCF-R15", classId: "heavy" }, "rules-of-warfare");
    const file = new File([JSON.stringify(toFighterFile(record))], "lucifer.fighter.json", { type: "application/json" });
    await user.upload(await screen.findByLabelText("Import a file"), file);
    const list = await screen.findByRole("region", { name: "Saved fighters" });
    expect(await within(list).findByRole("link", { name: "Lucifer LCF-R15" })).toBeTruthy();
    expect(within(list).getByRole("button", { name: "Export Lucifer LCF-R15" })).toBeTruthy();
    // A file of another unit type is refused, with the reason.
    await user.upload(screen.getByLabelText("Import a file"), new File([JSON.stringify({ ...toFighterFile(record), kind: "aero-unit" })], "x.json", { type: "application/json" }));
    expect((await screen.findByRole("alert")).textContent).toBe("This file does not hold a fighter.");
  });

  it("asks before leaving with unsaved changes, and an untouched or a saved fighter leaves without a question", async () => {
    const user = userEvent.setup();
    const router = open();
    await screen.findByLabelText("Name");
    // Nothing is lost by leaving the blank fighter the page starts.
    void router.navigate(AERO_HOME);
    expect(await screen.findByRole("heading", { name: "AeroTech home" })).toBeTruthy();
    void router.navigate(AERO_FIGHTER);
    await user.type(await screen.findByLabelText("Name"), "Sabre");
    void router.navigate(AERO_HOME);
    const dialog = await screen.findByRole("alertdialog", { name: "You have unsaved changes." });
    await user.click(within(dialog).getByRole("button", { name: "Stay" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => { expect(screen.getByRole("status").textContent).toBe("Saved."); });
    void router.navigate(AERO_HOME);
    expect(await screen.findByRole("heading", { name: "AeroTech home" })).toBeTruthy();
  });
});
