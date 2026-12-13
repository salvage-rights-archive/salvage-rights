// The vehicle shelf says it is loading until the saved list is read, so an empty shelf never shows before the read is done.
import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import VehicleShelf from "./VehicleShelf";
import type { VehicleStorage } from "./storage";

/** The shelf's storage opener, held open until the test lets it finish. */
const held = vi.hoisted(() => {
  let release: (open: unknown) => void = () => undefined;
  const opened = new Promise<unknown>((resolve) => {
    release = resolve;
  });
  return { opened, release };
});

vi.mock("./storage", async (importOriginal) => {
  const real = await importOriginal<typeof import("./storage")>();
  return { ...real, openVehicleStorage: async () => (await held.opened) as VehicleStorage };
});

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

describe("the vehicle shelf while its storage opens", () => {
  it("says it is loading, then shows the shelf once the list is read", async () => {
    render(
      <MemoryRouter>
        <VehicleShelf />
      </MemoryRouter>,
    );
    expect((await screen.findByText("Loading your vehicles.")).textContent).toBe("Loading your vehicles.");

    const { openVehicleStorage } = await vi.importActual<typeof import("./storage")>("./storage");
    held.release(await openVehicleStorage());

    await waitFor(() => {
      expect(screen.queryByText("Loading your vehicles.")).toBeNull();
    });
    const field = (await screen.findByLabelText("Import a vehicle file")) as HTMLInputElement;
    await waitFor(() => {
      expect(field.disabled).toBe(false);
    });
  });
});
