// Importing a vehicle file on the shelf: a plain vehicle or an OmniVehicle chassis, as Export makes them, fitted to the edition it was saved under as 'Mech imports are.
import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import { bipedRecord } from "../../rules/fixtures";
import { HEPHAESTUS_FIXED, hephaestusChassis, hephaestusPrime, mountOf } from "../../rules/vehicle/fixtures";
import { vehicleOmni } from "../../rules/vehicle/omni";
import { newVehicleRecord } from "../../rules/vehicle/vehicle";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";
import { toMechFile } from "../storage";
import VehicleShelf from "./VehicleShelf";
import { openVehicleStorage, toVehicleFile } from "./storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const catalog = await loadCatalog();
const file = (value: unknown, size?: number): File => {
  const made = new File([typeof value === "string" ? value : JSON.stringify(value)], "x.json", { type: "application/json" });
  if (size !== undefined) Object.defineProperty(made, "size", { value: size });
  return made;
};
const shelf = () => render(<MemoryRouter><VehicleShelf /></MemoryRouter>);
/** The file field, once the shelf has opened its storage (until then the field is off). */
const input = async () => {
  const field = (await screen.findByLabelText("Import a vehicle file")) as HTMLInputElement;
  await waitFor(() => { expect(field.disabled).toBe(false); });
  return field;
};
const ids = async () => (await (await openVehicleStorage()).list()).map((e) => e.id).sort();

describe("the vehicle shelf's Import a vehicle file", () => {
  it("is there with no vehicle saved, so a deleted vehicle can be brought back", async () => {
    shelf();
    expect((await input()).accept).toContain("json");
    expect(screen.getByRole("heading", { name: "Your vehicles" })).toBeTruthy();
  });

  it("reads a plain vehicle file, saves it under its own id and lists it", async () => {
    const user = userEvent.setup();
    shelf();
    await user.upload(await input(), file(toVehicleFile(hephaestusPrime())));
    await waitFor(async () => expect(await ids()).toEqual(["heph"]));
    expect((await screen.findByRole("status")).textContent).toBe("Vehicle imported.");
    expect(await screen.findByText(/Hephaestus/)).toBeTruthy();
  });

  it("reads an OmniVehicle chassis file whole, every configuration with it", async () => {
    const user = userEvent.setup();
    shelf();
    await user.upload(await input(), file(toVehicleFile(hephaestusChassis(catalog, () => "prime"))));
    await waitFor(async () => expect(await ids()).toEqual(["heph"]));
    const entry = await (await openVehicleStorage()).get("heph");
    expect(entry?.chassis?.configurations.map((c) => c.code)).toEqual(["Prime"]);
    expect(entry?.chassis?.base.turretTons).toBe(0.5);
    expect((await screen.findByRole("status")).textContent).toBe("OmniVehicle imported.");
  });

  it("adds a design whose id is already saved as a new one, and leaves the saved one as it is", async () => {
    const user = userEvent.setup();
    await (await openVehicleStorage()).save(hephaestusPrime());
    shelf();
    await user.upload(await input(), file(toVehicleFile(hephaestusPrime())));
    await waitFor(async () => expect((await ids()).length).toBe(2));
    expect(await ids()).toContain("heph");
  });

  it("fits what it reads to the edition it was saved under: no year or era where the edition names none, and a level its ladder has (Advanced reads as Level Three)", async () => {
    const user = userEvent.setup();
    shelf();
    const dated = newVehicleRecord({ id: "mr", chassis: "Anvil", model: "A1", editionId: "master-rules-revised", motive: "tracked", tons: 50, cruise: 3, year: 3060, rulesLevel: "advanced" });
    await user.upload(await input(), file(toVehicleFile(dated)));
    await waitFor(async () => expect(await ids()).toEqual(["mr"]));
    const saved = (await (await openVehicleStorage()).get("mr"))?.record;
    expect([saved?.year, saved?.rulesLevel]).toEqual([null, "experimental"]);
  });

  // A Rotary AC/5 is on no list of Master Rules (1998): both a plain vehicle and an OmniVehicle chassis imported under that edition say so (plan 1998, task 13).
  const withRotary = (): VehicleRecord => ({ ...hephaestusPrime(), editionId: "master-rules-1998", mounts: [...hephaestusPrime().mounts, mountOf("rac", "rotary-ac-5-is", "t")] });

  it("says what Master Rules (1998) lacks of a plain vehicle it imports", async () => {
    const user = userEvent.setup();
    shelf();
    await user.upload(await input(), file(toVehicleFile(withRotary())));
    await waitFor(async () => expect(await ids()).toEqual(["heph"]));
    expect((await screen.findByRole("status")).textContent).toMatch(/^Vehicle imported\. .*Not in Master Rules \(1998\): Rotary AC\/5\./);
  });

  it("says what Master Rules (1998) lacks of an OmniVehicle chassis it imports, from its configurations, each lack once", async () => {
    const user = userEvent.setup();
    shelf();
    await user.upload(await input(), file(toVehicleFile(vehicleOmni.split(withRotary(), HEPHAESTUS_FIXED, () => "prime", catalog))));
    await waitFor(async () => expect(await ids()).toEqual(["heph"]));
    const status = (await screen.findByRole("status")).textContent ?? "";
    expect(status).toMatch(/^OmniVehicle imported\. .*Not in Master Rules \(1998\): Rotary AC\/5\./);
    expect(status.split("Rotary AC/5").length - 1).toBe(1);
  });

  it("says plainly what it cannot read, and saves nothing", async () => {
    const user = userEvent.setup();
    shelf();
    await user.upload(await input(), file("this is not json"));
    expect((await screen.findByRole("alert")).textContent).toBe("That file is not a vehicle file.");
    await user.upload(await input(), file(toMechFile(bipedRecord())));
    expect((await screen.findByRole("alert")).textContent).toBe("This file does not hold a vehicle.");
    expect(await ids()).toEqual([]);
  });

  it("refuses a file over the size cap without reading it", async () => {
    const user = userEvent.setup();
    shelf();
    await user.upload(await input(), file(toVehicleFile(hephaestusPrime()), 2 * 1024 * 1024));
    expect((await screen.findByRole("alert")).textContent).toBe("That file is too large to be a vehicle file.");
    expect(await ids()).toEqual([]);
  });

  it("refuses a Gothic file here, as the Classic page does for every file", async () => {
    const user = userEvent.setup();
    shelf();
    await user.upload(await input(), file(toVehicleFile({ ...hephaestusPrime(), editionId: "gothic" })));
    expect((await screen.findByRole("alert")).textContent).toBe("That is a Gothic file. Import it on the Gothic page.");
    expect(await ids()).toEqual([]);
  });
});
