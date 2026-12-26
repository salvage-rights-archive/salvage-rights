import "fake-indexeddb/auto";
import { cleanup, configure, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter, Route, RouterProvider, Routes, createMemoryRouter, useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BLK, CRAWLER, STRIDER, TANK_BLK } from "../rules/mordel-files.fixtures";
import { btechDesign, dbmFile, hmvFile, hstFile, mekFile, remlabFile, remlabVehicle, SAW_OMNI, sawFile, SSW_OMNI, sswFile } from "../rules/builder-files/fixtures";
import { openVehicleStorage } from "./vehicle/storage";
import EditorPage from "./EditorPage";
import HomePage from "./HomePage";
import { openFamilyStorage } from "./storage";
import AsMordelFile from "./as/AsMordelFile";
import { openAsStorage } from "./as/storage";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const file = (text: string, name: string) => new File([text], name, { type: "text/plain" });

/** A made-up 'Mech in the layout of the technical readouts, as a web page would show it. */
const SHEET = `Type: Testbed TST-1A
Technology Base: Inner Sphere
Tonnage: 50 tons

Equipment                                Mass
Internal Structure:                      5
Engine:              200                 8.5
   Walking MP:       4
   Running MP:       6
   Jumping MP:       0
Heat Sinks:          10                  0
Gyro:                                    2
Cockpit:                                 3
Armor Factor:        128                 8
                  Internal    Armor
                  Structure   Value
Head              3           8
Center Torso      16          20
Center Torso (rear)           6
R/L Torso         12          16/15
R/L Torso (rear)              5
R/L Arm           8           12
R/L Leg           12          14/15

Weapons and Ammo     Location   Critical   Tonnage
PPC                  RA         3          7
Medium Laser         LA         1          1
`;

/** Stands in for the vehicle editor: where the page went, and the notes it was sent. */
function Where() {
  const location = useLocation();
  const state = location.state as { notes?: string[] } | null;
  return (
    <>
      <p data-testid="where">{location.pathname + location.search}</p>
      <p data-testid="notes">{(state?.notes ?? []).join(" | ")}</p>
    </>
  );
}

function renderClassic(search = "") {
  const router = createMemoryRouter(
    [
      { path: "/battletech/classic/home", element: <HomePage /> },
      { path: "/battletech/classic/editor", element: <EditorPage /> },
      { path: "/battletech/alpha-strike/home", element: <p>Alpha Strike home</p> },
      { path: "/battletech/classic/vehicle-editor", element: <Where /> },
    ],
    { initialEntries: [`/battletech/classic/home${search}`] },
  );
  render(<RouterProvider router={router} />);
}

describe("Importing a Mordel file on the Classic home", () => {
  it("opens a 'Mech file in the editor unsaved, credits the unnamed member, and keeps it only when Save is pressed", async () => {
    const user = userEvent.setup();
    renderClassic();
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), file(STRIDER, "Test_Strider_TS-1.mtf"));
    expect(await screen.findByRole("heading", { level: 1, name: "Test Strider TS-1" })).toBeTruthy();
    expect(screen.getByText("This 'Mech is not saved yet. Review it, then press Save.")).toBeTruthy();
    expect(screen.getByText("Designed by a mordel.net member on mordel.net")).toBeTruthy();
    expect(await (await openFamilyStorage()).list()).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(async () => {
      expect(await (await openFamilyStorage()).list()).toHaveLength(1);
    });
    await waitFor(() => {
      expect(screen.queryByText(/is not saved yet/)).toBeNull();
    });
  });

  it("opens an old 'Mech builder's file in the editor, with no credit to mordel.net", async () => {
    const user = userEvent.setup();
    renderClassic();
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), new File([mekFile()], "Walker123.mek"));
    expect(await screen.findByRole("heading", { level: 1, name: "Test Walker TW-1" })).toBeTruthy();
    expect(screen.getByText(/We read this from a file of MechWorks/)).toBeTruthy();
    expect(screen.queryByText(/on mordel\.net/)).toBeNull();
  });

  it("takes a Drawing Board design with its write-up, and no other two files", async () => {
    const user = userEvent.setup();
    renderClassic();
    const input = await screen.findByLabelText(/^Import a MegaMekLab or Mordel/);
    await user.upload(input, [new File([mekFile()], "One.mek"), new File([mekFile()], "Two.mek")]);
    expect(await screen.findByText(/^Choose one design at a time\./)).toBeTruthy();
    await user.upload(input, [new File([hstFile()], "Walker.HST"), new File([dbmFile()], "Walker.dbm")]);
    expect(await screen.findByRole("heading", { level: 1, name: "Test Walker TW-1" })).toBeTruthy();
    expect(screen.getByDisplayValue(/^Manufacturer: Test Yards, Testburg\./)).toBeTruthy();
  });

  it("opens a 'Mech sheet pasted as text, and says so when the text holds none", async () => {
    const user = userEvent.setup();
    renderClassic();
    const box = await screen.findByLabelText(/^Or paste a 'Mech sheet/);
    const read = screen.getByRole<HTMLButtonElement>("button", { name: "Read the sheet" });
    expect(read.disabled).toBe(true);
    await user.click(box);
    await user.paste("A story about a 'Mech, with no numbers in it.");
    await user.click(read);
    expect(await screen.findByText(/^We found no 'Mech sheet in that text\./)).toBeTruthy();
    await user.clear(box);
    await user.click(box);
    await user.paste(SHEET);
    await user.click(read);
    expect(await screen.findByRole("heading", { level: 1, name: "Testbed TST-1A" })).toBeTruthy();
    expect(screen.getByText("This 'Mech is not saved yet. Review it, then press Save.")).toBeTruthy();
    expect(screen.queryByText(/on mordel\.net/)).toBeNull();
  });

  it("saves an OmniMech's .ssw file as one chassis with every configuration", async () => {
    const user = userEvent.setup();
    renderClassic();
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), new File([sswFile(SSW_OMNI)], "Walker.ssw"));
    await waitFor(async () => {
      const saved = await (await openFamilyStorage()).list();
      expect(saved.map((s) => s.chassis?.configurations.map((v) => v.code))).toEqual([["TW-1 Prime", "TW-1 A"]]);
    });
    expect(screen.queryByText(/Mordel leaves out/)).toBeNull();
  });

  it("saves every design of a Btech library (.mec) and says how many", async () => {
    renderClassic();
    const library = Uint8Array.from([...btechDesign(), ...btechDesign({ name: "Second Walker SW-2" })]);
    await userEvent.setup().upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), new File([library], "MINE.MEC"));
    expect(await screen.findByText(/^2 designs imported\. We read these from a file of Btech/)).toBeTruthy();
    expect((await (await openFamilyStorage()).list()).map((entry) => ("name" in entry ? entry.name : ""))).toHaveLength(2);
  });

  it("saves an old vehicle builder's file (.hmv) and opens it in the vehicle editor", async () => {
    const user = userEvent.setup();
    renderClassic("?type=vehicle");
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), new File([hmvFile()], "Tank1.hmv"));
    const where = await screen.findByTestId("where");
    const saved = await (await openVehicleStorage()).list();
    expect(where.textContent).toBe(`/battletech/classic/vehicle-editor?id=${saved[0]?.id ?? ""}`);
    expect(saved[0]?.record).toMatchObject({ tons: 40, motive: "tracked", name: { chassis: "Test Crawler", model: "TC-1" } });
    expect(screen.getByTestId("notes").textContent).toContain("We read this from a file of Heavy Metal Vehicle.");
  });

  it("saves an OmniVehicle's .saw file as one chassis with every configuration", async () => {
    const user = userEvent.setup();
    renderClassic("?type=vehicle");
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), new File([sawFile(SAW_OMNI)], "Crawler.saw"));
    const where = await screen.findByTestId("where");
    const chassis = await (await openVehicleStorage()).getChassis(where.textContent.split("id=")[1] ?? "");
    expect(chassis?.configurations.map((c) => c.code)).toEqual(["Prime", "A"]);
    expect(screen.getByTestId("notes").textContent).toContain("We read this from a file of Solaris Armor Werks.");
  });

  it("saves a RemLab vehicle (.xml), and offers the buildings page for a RemLab building", async () => {
    const user = userEvent.setup();
    renderClassic("?type=vehicle");
    const input = await screen.findByLabelText(/^Import a MegaMekLab or Mordel/);
    await user.upload(input, new File([remlabFile({ root: "structure" })], "Bunker.xml"));
    expect(await screen.findByText(/This file holds a building or gun emplacement, and this page imports combat vehicles/)).toBeTruthy();
    await user.upload(input, new File([remlabVehicle()], "Crawler.xml"));
    expect((await screen.findByTestId("where")).textContent).toMatch(/^\/battletech\/classic\/vehicle-editor\?id=/);
    expect((await (await openVehicleStorage()).list())[0]?.record).toMatchObject({ tons: 40, name: { chassis: "Test Crawler", model: "TC-1" } });
    expect(screen.getByTestId("notes").textContent).toContain("We read this from a file of RemLab.");
  });

  it("opens an OmniVehicle's .hmv file as a chassis, and says which items are fixed is a guess", async () => {
    const user = userEvent.setup();
    renderClassic("?type=vehicle");
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), new File([hmvFile({ omni: true })], "Omni1.hmv"));
    const where = await screen.findByTestId("where");
    expect(await (await openVehicleStorage()).getChassis(where.textContent.split("id=")[1] ?? "")).toMatchObject({ name: { chassis: "Test Crawler" } });
    expect(screen.getByTestId("notes").textContent).toContain("which items are fixed in the base is a guess");
  });

  it("says where an old builder's file belongs when it is dropped on the other page", async () => {
    const user = userEvent.setup({ applyAccept: false });
    renderClassic("?type=vehicle");
    const input = await screen.findByLabelText(/^Import a MegaMekLab or Mordel/);
    await user.upload(input, file("V1.00\u0001 the rest of it", "Fighter1.hma"));
    expect(await screen.findByText(/This file holds an aerospace unit, and this page imports/)).toBeTruthy();
    await user.upload(input, new File([mekFile()], "Walker123.mek"));
    expect(await screen.findByText(/This file holds a 'Mech, and this page imports/)).toBeTruthy();
    cleanup();
    renderClassic();
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), new File([hmvFile()], "Tank1.hmv"));
    expect(await screen.findByText(/This file holds a combat vehicle, and this page imports/i)).toBeTruthy();
    expect(await (await openVehicleStorage()).list()).toEqual([]);
  });

  it("opens an OmniMek file that marks its pods as a saved chassis, and the editor offers it back as a MegaMekLab file", async () => {
    const user = userEvent.setup();
    const omni = STRIDER.replace("Config:Biped", "Config:Biped OmniMek").replace("Left Arm:\nShoulder\nUpper Arm Actuator\nLower Arm Actuator\nMedium Laser", "Left Arm:\nShoulder\nUpper Arm Actuator\nLower Arm Actuator\nMedium Laser (OMNIPOD)");
    renderClassic();
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), file(omni, "Test_Strider_TS-1.mtf"));
    expect(await screen.findByRole("heading", { level: 1, name: /Test Strider/ })).toBeTruthy();
    // The chassis is saved as the editor opens; wait for the store, as the test above does.
    await waitFor(async () => {
      expect(await (await openFamilyStorage()).list()).toHaveLength(1);
    });
    const saved = await (await openFamilyStorage()).list();
    expect(saved[0]?.chassis).toBeDefined();
    const made: string[] = [];
    const create = vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
      void (blob as Blob).text().then((t) => made.push(t));
      return "blob:x";
    });
    await user.click(screen.getByRole("button", { name: "Download for MegaMekLab (.mtf)" }));
    await waitFor(() => {
      expect(made.join("")).toMatch(/^Config:Biped OmniMek$/m);
    });
    expect(made.join("")).toMatch(/\(OMNIPOD\)/);
    create.mockRestore();
  });

  it("alerts the player when a 'Mech downloaded for MegaMekLab will not convert cleanly", async () => {
    const user = userEvent.setup();
    renderClassic();
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), file(STRIDER, "Test_Strider_TS-1.mtf"));
    expect(await screen.findByRole("heading", { level: 1, name: /Test Strider/ })).toBeTruthy();
    await user.clear(screen.getByLabelText("Year"));
    const create = vi.spyOn(URL, "createObjectURL").mockImplementation(() => "blob:x");
    await user.click(screen.getByRole("button", { name: "Download for MegaMekLab (.mtf)" }));
    expect(screen.getByText(/^This unit does not convert cleanly\./).textContent).toMatch(/the file says 3150/);
    create.mockRestore();
  });

  it("saves a vehicle file in the vehicle store and opens the vehicle editor with the import notes", async () => {
    const user = userEvent.setup();
    renderClassic("?type=vehicle");
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), file(TANK_BLK, "Test_Roller_TR-2.blk"));
    const where = await screen.findByTestId("where");
    const saved = await (await openVehicleStorage()).list();
    expect(saved).toHaveLength(1);
    expect(where.textContent).toBe(`/battletech/classic/vehicle-editor?id=${saved[0]?.id ?? ""}`);
    expect(saved[0]?.record).toMatchObject({ tons: 30, motive: "wheeled", name: { chassis: "Test Roller", model: "TR-2" } });
    expect(screen.getByTestId("notes").textContent).toContain("Frobnicator 9000 is not in our equipment table.");
    expect(await (await openFamilyStorage()).list()).toEqual([]);
  });

  it("opens an OmniVehicle's file as a chassis whose configuration holds the items the file marks as pods", async () => {
    const user = userEvent.setup();
    renderClassic("?type=vehicle");
    const omni = TANK_BLK.replace("Medium Laser\n", "Medium Laser:OMNI\n").replace("<source>", "<omni>\n1\n</omni>\n\n<source>");
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), file(omni, "Test_Roller_TR-2.blk"));
    const where = await screen.findByTestId("where");
    const id = where.textContent.split("id=")[1] ?? "";
    const chassis = await (await openVehicleStorage()).getChassis(id);
    expect(chassis?.configurations[0]?.mounts.map((m) => m.name)).toEqual(["Medium Laser"]);
  });

  it("imports nothing from a file of another kind, says which kind it holds, and offers to switch to it", async () => {
    const user = userEvent.setup();
    renderClassic();
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), file(TANK_BLK, "Test_Roller_TR-2.blk"));
    expect(await screen.findByText("This file holds a combat vehicle, and this page imports 'Mechs. Nothing was imported.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Switch to Combat vehicles to import it" }).getAttribute("href")).toBe("/battletech/classic/home?type=vehicle");
    expect(await (await openVehicleStorage()).list()).toEqual([]);
  });

  it("does the same the other way: a 'Mech file on the vehicle page", async () => {
    const user = userEvent.setup();
    renderClassic("?type=vehicle");
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), file(STRIDER, "Test_Strider_TS-1.mtf"));
    expect(await screen.findByText("This file holds a 'Mech, and this page imports combat vehicles. Nothing was imported.")).toBeTruthy();
    expect(await (await openFamilyStorage()).list()).toEqual([]);
  });

  it("refuses a file of a kind it does not build, with a plain message", async () => {
    const user = userEvent.setup();
    renderClassic();
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), file(TANK_BLK.replace("<UnitType>\nTank", "<UnitType>\nFrobship"), "x.blk"));
    expect(await screen.findByText(/This file holds a Frobship unit/)).toBeTruthy();
    expect(await (await openVehicleStorage()).list()).toEqual([]);
  });
});

describe("Importing a Mordel Alpha Strike conversion", () => {
  function Where() {
    const state = useLocation().state as { draft?: { name: unknown; source: unknown } } | null;
    return <p data-testid="draft">{JSON.stringify(state?.draft ? { name: state.draft.name, source: state.draft.source } : null)}</p>;
  }
  const renderAs = () =>
    render(
      <MemoryRouter initialEntries={["/home"]}>
        <Routes>
          <Route path="/home" element={<AsMordelFile />} />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>,
    );

  it("opens a vehicle's conversion text for review without saving it, and refuses a vehicle file or a 'Mech file plainly", async () => {
    const user = userEvent.setup();
    renderAs();
    const input = await screen.findByLabelText("Alpha Strike Conversion file");
    await user.upload(input, file(BLK, "x.blk.txt"));
    expect(await screen.findByText(/holds no Alpha Strike values/)).toBeTruthy();
    await user.upload(input, file(STRIDER, "x.mtf"));
    expect(await screen.findByText(/This is a 'Mech file/)).toBeTruthy();
    await user.upload(input, file(CRAWLER, "Test_Crawler_-_Alpha_Strike_Conversion.txt"));
    const draft = JSON.parse((await screen.findByTestId("draft")).textContent) as { name: { chassis: string }; source: { kind: string; credit: string } };
    expect(draft.name.chassis).toBe('"Test" Crawler');
    expect(draft.source).toMatchObject({ kind: "mordel" });
    expect(await (await openAsStorage()).list()).toEqual([]);
  });
});

describe("Importing a Mordel file under Master Rules (1998)", () => {
  it("opens the draft with what the edition lacks of it, as the Mordel import page says it (plan 1998, task 13)", async () => {
    const user = userEvent.setup();
    await (await openFamilyStorage()).setEdition("master-rules-1998");
    renderClassic();
    await waitFor(() => {
      expect(screen.getByLabelText<HTMLSelectElement>("Edition").value).toBe("master-rules-1998");
    });
    // The Strider with its autocannon made a Rotary AC/5, which no list of the 1998 book holds.
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), file(STRIDER.replaceAll("AC/5", "Rotary AC/5"), "Test_Strider_TS-1.mtf"));
    expect(await screen.findByRole("heading", { level: 1, name: "Test Strider TS-1" })).toBeTruthy();
    expect(await screen.findByText("Not in Master Rules (1998): Rotary AC/5.")).toBeTruthy();
  });
});

describe("Importing a Mordel file under Master Rules, Revised", () => {
  it("keeps the stored edition, and saves the 'Mech with no year, no era and level Standard", async () => {
    const user = userEvent.setup();
    await (await openFamilyStorage()).setEdition("master-rules-revised");
    renderClassic();
    // The page reads the stored edition when its storage opens; the file is chosen after that.
    await waitFor(() => {
      expect(screen.getByLabelText<HTMLSelectElement>("Edition").value).toBe("master-rules-revised");
    });
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), file(STRIDER, "Test_Strider_TS-1.mtf"));
    expect(await screen.findByRole("heading", { level: 1, name: "Test Strider TS-1" })).toBeTruthy();
    expect((screen.getByLabelText("Rules level") as HTMLSelectElement).value).toBe("standard"); // the edition has Level Two and Level Three now
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(async () => {
      expect(await (await openFamilyStorage()).list()).toHaveLength(1);
    });
    const [entry] = await (await openFamilyStorage()).list();
    expect(entry?.record).toMatchObject({ editionId: "master-rules-revised", year: null, rulesLevel: "standard" });
    expect(entry?.record?.era).toBeUndefined();
  });
});
