import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { newAeroRecord } from "../../rules/aero";
import type { AeroRecord } from "../../rules/aero";
import AeroEditorPage from "./AeroEditorPage";
import { AERO_EDITOR } from "./routes";
import { openAeroStorage } from "./storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const fighter = (id: string, extra: Partial<AeroRecord> = {}): AeroRecord => ({
  ...newAeroRecord({ id, chassis: "Test Dart", model: "TD-1", unitType: "aerospace-fighter", tons: 50, safeThrust: 6, year: 3075 }, "tw-tm-so"),
  rulesLevel: "advanced",
  ...extra,
});
async function open(record: AeroRecord) {
  await (await openAeroStorage()).save(record);
  render(<RouterProvider router={createMemoryRouter([{ path: AERO_EDITOR, element: <AeroEditorPage /> }], { initialEntries: [`${AERO_EDITOR}?id=${record.id}`] })} />);
  await screen.findByLabelText("Engine type");
}

describe("the cockpit choice of the aerospace editor", () => {
  it("offers a small cockpit, which saves a ton", async () => {
    const user = userEvent.setup();
    await open(fighter("a"));
    expect(screen.getByText(/Cockpit and controls 3 tons/)).toBeTruthy();
    await user.selectOptions(screen.getByLabelText("Cockpit"), "small");
    expect(screen.getByText(/Cockpit and controls 2 tons/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(async () => { expect((await (await openAeroStorage()).get("a"))?.record?.cockpit).toBe("small"); });
    await user.selectOptions(screen.getByLabelText("Cockpit"), "standard");
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(async () => { expect((await (await openAeroStorage()).get("a"))?.record?.cockpit).toBeUndefined(); });
  });

  it("shows no choice where the fighter cannot have one", async () => {
    await open(fighter("b", { year: 3050 }));
    expect(screen.queryByLabelText("Cockpit")).toBeNull();
  });
});
