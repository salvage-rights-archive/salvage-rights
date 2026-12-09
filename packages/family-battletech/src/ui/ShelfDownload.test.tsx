// "Download for MegaMekLab" on the saved lists of the Classic home: a saved unit as a MegaMek file without opening it. The units are made up.
import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadCatalog } from "../rules/catalog";
import { bipedRecord, mount } from "../rules/fixtures";
import { splitRecord } from "../rules/omni";
import { newSvRecord } from "../rules/support-vehicle/sv";
import { hephaestusChassis, hephaestusPrime } from "../rules/vehicle/fixtures";
import HomePage from "./HomePage";
import { openFamilyStorage } from "./storage";
import SvShelf from "./support-vehicle/SvShelf";
import { openSvStorage } from "./support-vehicle/storage";
import VehicleShelf from "./vehicle/VehicleShelf";
import { openVehicleStorage } from "./vehicle/storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const catalog = await loadCatalog();
const walker = (year: number | null) => bipedRecord({ id: "walker", editionId: "total-warfare", name: { chassis: "Test Walker", model: "TW-1" }, year, mounts: [] });
const barge = (year: number | null) => newSvRecord({ id: "barge", chassis: "Testbed Barge", model: "N-1", motive: "naval", tons: 40, year });

/** Shows the list, presses the named buttons in turn and gives back the file made: its name and text. */
async function download(page: React.ReactElement, ...buttons: string[]): Promise<{ fileName: string; text: string }> {
  const texts: string[] = [];
  const names: string[] = [];
  vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
    void (blob as Blob).text().then((t) => texts.push(t));
    return "blob:x";
  });
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
    names.push(this.download);
  });
  render(<MemoryRouter>{page}</MemoryRouter>);
  const user = userEvent.setup();
  for (const name of buttons) await user.click(await screen.findByRole("button", { name }));
  await waitFor(() => {
    expect(texts).toHaveLength(1);
  });
  return { fileName: names[0] ?? "", text: texts[0] ?? "" };
}

const said = () => screen.getAllByRole("status").map((e) => e.textContent).join("");
const alerted = () => screen.queryAllByRole("alert").map((e) => e.textContent).join("");

describe("the saved 'Mechs on the Classic home", () => {
  it("downloads a 'Mech as a .mtf file and says the download started", async () => {
    await (await openFamilyStorage()).save(walker(3025));
    const file = await download(<HomePage />, "Download for MegaMekLab (.mtf): Test Walker TW-1");
    expect(file.fileName).toMatch(/\.mtf$/);
    expect(file.text).toMatch(/^chassis:Test Walker$/m);
    await waitFor(() => {
      expect(said()).toContain("Download for MegaMekLab started.");
    });
    expect(alerted()).toBe("");
  });

  it("alerts the player to a 'Mech that will not convert cleanly, and still downloads it", async () => {
    await (await openFamilyStorage()).save(walker(null));
    expect((await download(<HomePage />, "Download for MegaMekLab (.mtf): Test Walker TW-1")).text).toMatch(/^chassis:/m);
    await waitFor(() => {
      expect(alerted()).toMatch(/^This unit does not convert cleanly\. .*the file says 3150/);
    });
  });

  it("downloads one configuration of an OmniMech with its pods marked", async () => {
    const chassis = splitRecord({ ...walker(3060), unitType: "omnimech", rulesLevel: "standard", mounts: [mount("m1", "medium-laser-is", "LA", 4)] }, [], () => "prime");
    await (await openFamilyStorage()).saveOmni(chassis);
    const file = await download(<HomePage />, "Configurations of Test Walker", "Download for MegaMekLab (.mtf): Test Walker Prime TW-1");
    expect(file.text).toMatch(/^Config:Biped OmniMek$/m);
    expect(file.text).toMatch(/\(OMNIPOD\)/);
  });

  it("says so when the equipment list cannot be used to make the file", async () => {
    await (await openFamilyStorage()).save(walker(3025));
    vi.spyOn(URL, "createObjectURL").mockImplementation(() => {
      throw new Error("no");
    });
    render(<MemoryRouter><HomePage /></MemoryRouter>);
    await userEvent.setup().click(await screen.findByRole("button", { name: "Download for MegaMekLab (.mtf): Test Walker TW-1" }));
    await waitFor(() => {
      expect(alerted()).toBe("We could not make the MegaMekLab file. Open the unit and try there.");
    });
  });

  it("names the file field for both programs", async () => {
    render(<MemoryRouter><HomePage /></MemoryRouter>);
    expect(await screen.findByLabelText("Import a MegaMekLab or Mordel file")).toBeTruthy();
  });
});

describe("the vehicle shelf", () => {
  it("downloads a vehicle as a .blk file and says the download started", async () => {
    await (await openVehicleStorage()).save(hephaestusPrime());
    const file = await download(<VehicleShelf />, `Download for MegaMekLab (.blk): ${`${hephaestusPrime().name.chassis} ${hephaestusPrime().name.model}`.trim()}`);
    expect(file.fileName).toMatch(/\.blk$/);
    expect(file.text).toMatch(/<UnitType>\n(Tank|VTOL)\n<\/UnitType>/);
    await waitFor(() => {
      expect(said()).toContain("Download for MegaMekLab started.");
    });
  });

  it("alerts the player to a vehicle that will not convert cleanly", async () => {
    await (await openVehicleStorage()).save({ ...hephaestusPrime(), year: null });
    await download(<VehicleShelf />, `Download for MegaMekLab (.blk): ${`${hephaestusPrime().name.chassis} ${hephaestusPrime().name.model}`.trim()}`);
    await waitFor(() => {
      expect(alerted()).toMatch(/^This unit does not convert cleanly\. .*the file says 3150/);
    });
  });

  it("downloads one configuration of an OmniVehicle with its pods marked", async () => {
    const chassis = hephaestusChassis(catalog, () => "prime");
    await (await openVehicleStorage()).saveChassis(chassis);
    render(<MemoryRouter><VehicleShelf /></MemoryRouter>);
    await userEvent.setup().click(await screen.findByRole("button", { name: `Configurations of ${chassis.name.chassis}` }));
    const label = screen.getByRole("button", { name: new RegExp(`^Download for MegaMekLab \\(\\.blk\\): ${chassis.name.chassis}`) }).getAttribute("aria-label") ?? "";
    cleanup();
    const file = await download(<VehicleShelf />, `Configurations of ${chassis.name.chassis}`, label);
    expect(file.text).toMatch(/<omni>\n1\n<\/omni>/);
    expect(file.text).toMatch(/:OMNI$/m);
  });
});

describe("the Support Vehicle shelf", () => {
  it("downloads a Support Vehicle as a .blk file and says the download started", async () => {
    await (await openSvStorage()).save(barge(3000));
    const file = await download(<SvShelf />, "Download for MegaMekLab (.blk): Testbed Barge N-1");
    expect(file.fileName).toMatch(/\.blk$/);
    expect(file.text).toMatch(/<UnitType>\nSupportTank\n<\/UnitType>/);
    await waitFor(() => {
      expect(said()).toContain("Download for MegaMekLab started.");
    });
    expect(alerted()).toBe("");
  });

  it("alerts the player to a Support Vehicle that will not convert cleanly", async () => {
    await (await openSvStorage()).save(barge(null));
    await download(<SvShelf />, "Download for MegaMekLab (.blk): Testbed Barge N-1");
    await waitFor(() => {
      expect(alerted()).toMatch(/^This unit does not convert cleanly\. .*the file says 3150/);
    });
  });
});
