import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter, useNavigate } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { sampleUnitById } from "../rules/data";
import type { UnitDesign } from "../rules/types";
import SheetPage from "./SheetPage";
import { openTkfStorage } from "./storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});

afterEach(cleanup);

const tyro = (id: string, name: string): UnitDesign => {
  const found = sampleUnitById("t3-tyro");
  if (!found) throw new Error("Missing Tyro");
  return { ...found, id, name };
};

function OpenBeta() {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => {
        navigate("/?unit=beta");
      }}
    >
      Open beta
    </button>
  );
}

describe("record sheet pilots", () => {
  it("keeps an edit on the unit it was typed on when another sheet is opened", async () => {
    const user = userEvent.setup();
    const storage = await openTkfStorage();
    await storage.saveUnit(tyro("alpha", "Alpha"));
    await storage.saveUnit(tyro("beta", "Beta"));

    render(
      <MemoryRouter initialEntries={["/?unit=alpha"]}>
        <SheetPage />
        <OpenBeta />
      </MemoryRouter>,
    );

    const alphaName = await screen.findByLabelText("Pilot name");
    await user.type(alphaName, "Arc Sandhurst");
    await waitFor(async () => {
      const units = await storage.listUnits();
      expect(units.find((unit) => unit.id === "alpha")?.pilot?.name).toBe(
        "Arc Sandhurst",
      );
    });

    await user.click(screen.getByRole("button", { name: "Open beta" }));

    const betaName = (await screen.findByLabelText(
      "Pilot name",
    )) as HTMLInputElement;
    expect(betaName.value).toBe("");
    expect((await storage.getUnit("beta"))?.pilot).toBeUndefined();

    await user.type(betaName, "Pika");
    await waitFor(async () => {
      const units = await storage.listUnits();
      expect(units.find((unit) => unit.id === "alpha")?.pilot?.name).toBe(
        "Arc Sandhurst",
      );
      expect(units.find((unit) => unit.id === "beta")?.pilot?.name).toBe(
        "Pika",
      );
    });
  });
});
