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
import BuilderPage from "./BuilderPage";
import { openTkfStorage } from "./storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});

afterEach(cleanup);

describe("unit builder", () => {
  it("shows findings but still saves an illegal design", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <BuilderPage />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole("heading", { name: "Build a unit" }),
    ).toBeTruthy();
    const save = screen.getByRole("button", {
      name: "Save unit",
    }) as HTMLButtonElement;
    await waitFor(() => {
      expect(save.disabled).toBe(false);
    });

    await user.type(screen.getByLabelText("Name"), "Test Walker");
    fireEvent.change(screen.getByLabelText("Mass budget (t)"), {
      target: { value: "1" },
    });

    expect(await screen.findByText(/The parts use/)).toBeTruthy();
    expect(save.disabled).toBe(false);

    await user.click(save);
    expect(await screen.findByText("Saved Test Walker.")).toBeTruthy();

    const storage = await openTkfStorage();
    const units = await storage.listUnits();
    expect(units).toHaveLength(1);
    expect(units[0]?.design.name).toBe("Test Walker");
    expect(units[0]?.design.mass).toBe(1);
  });
});
