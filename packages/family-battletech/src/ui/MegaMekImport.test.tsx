// The Classic home's file field with the other MegaMekLab files (.blk): ProtoMek, battle armor, infantry and aerospace, each saved in its own store and opened in its editor
// with the import notes; and the plain refusal of what is not built. The units are made up.
import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { newAeroRecord } from "../rules/aero";
import type { AeroRecord } from "../rules/aero";
import { toAeroBlk } from "../rules/aero-blk";
import { fighterOmni } from "../rules/aero-omni";
import { toBaBlk } from "../rules/battlearmor/blk";
import { toBuildingBlk } from "../rules/building/blk";
import { newEmplacement } from "../rules/building/make";
import { newBaRecord } from "../rules/battlearmor/record";
import { hmbFile, hmlFile, remlabBuilding, remlabFighter, remlabProto } from "../rules/builder-files/fixtures";
import { hmaFile } from "../rules/builder-files/hma-fixture";
import { loadCatalog } from "../rules/catalog";
import { toInfantryBlk } from "../rules/infantry/blk";
import { newInfantryRecord } from "../rules/infantry/platoon";
import { toProtoBlk } from "../rules/protomech/blk";
import { newProtoRecord } from "../rules/protomech/record";
import AeroEditorPage from "./aero/AeroEditorPage";
import { AERO_EDITOR } from "./aero/routes";
import { openAeroStorage } from "./aero/storage";
import BaEditorPage from "./battlearmor/BaEditorPage";
import BuildingEditorPage from "./building/BuildingEditorPage";
import { BUILDING_EDITOR } from "./building/routes";
import { openBuildingStorage } from "./building/storage";
import { BA_EDITOR } from "./battlearmor/routes";
import { openBaStorage } from "./battlearmor/storage";
import HomePage from "./HomePage";
import InfantryEditorPage from "./infantry/InfantryEditorPage";
import { INFANTRY_EDITOR } from "./infantry/routes";
import { openInfantryStorage } from "./infantry/storage";
import ProtoEditorPage from "./protomech/ProtoEditorPage";
import { PROTO_EDITOR } from "./protomech/routes";
import { openProtoStorage } from "./protomech/storage";
import { openFamilyStorage } from "./storage";
import { openVehicleStorage } from "./vehicle/storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const catalog = await loadCatalog();
const HOME = "/battletech/classic/home";

const proto = () => toProtoBlk(newProtoRecord({ chassis: "Testling", model: "P-1", tons: 5, walk: 4, year: 3070 }), catalog).text;
const armor = () => toBaBlk(newBaRecord({ chassis: "Testsuit", model: "B-1", weightClass: "medium", year: 3060 }, "total-warfare"), catalog).text;
const platoon = () => toInfantryBlk(newInfantryRecord({ name: "Test Rifles", model: "I-1", year: 3050 }), catalog).text;
const fighter = (): AeroRecord => newAeroRecord({ chassis: "Testhawk", model: "A-1", unitType: "aerospace-fighter", tons: 50, safeThrust: 6, year: 3067 }, "tw-tm-so");
const plane = () => toAeroBlk(fighter(), catalog).text;
/** An OmniFighter's file (its Prime), with a design quirk. */
const omni = () => {
  const chassis = fighterOmni.split(fighter(), [], () => "prime", catalog);
  const prime = fighterOmni.resolve(chassis, "prime");
  if (!prime) throw new Error("no Prime");
  return toAeroBlk({ ...prime, quirks: [{ id: "combat_computer" }] }, catalog).text;
};
const bunker = () => toBuildingBlk(newEmplacement({ id: "x", editionId: "total-warfare", chassis: "Test", model: "Bunker", techBase: "clan", type: "medium", cf: 30, year: 3060 }), catalog).text;
const unitOf = (type: string) => `<BlockVersion>\n1\n</BlockVersion>\n\n<UnitType>\n${type}\n</UnitType>\n\n<Name>\nTest Thing\n</Name>\n`;

function renderClassic(type = "") {
  const router = createMemoryRouter(
    [
      { path: HOME, element: <HomePage /> },
      { path: PROTO_EDITOR, element: <ProtoEditorPage /> },
      { path: BA_EDITOR, element: <BaEditorPage /> },
      { path: INFANTRY_EDITOR, element: <InfantryEditorPage /> },
      { path: AERO_EDITOR, element: <AeroEditorPage /> },
      { path: BUILDING_EDITOR, element: <BuildingEditorPage /> },
    ],
    { initialEntries: [type === "" ? HOME : `${HOME}?type=${type}`] },
  );
  render(<RouterProvider router={router} />);
  return router;
}

async function choose(text: string) {
  await userEvent.setup().upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), new File([text], "test.blk", { type: "text/plain" }));
}

async function underEdition(id: string, type = "") {
  await (await openFamilyStorage()).setEdition(id);
  const router = renderClassic(type);
  await waitFor(() => {
    expect(screen.getByLabelText<HTMLSelectElement>("Edition").value).toBe(id);
  });
  return router;
}

const nothingElse = async () => {
  expect(await (await openVehicleStorage()).list()).toEqual([]);
  expect(await (await openFamilyStorage()).list()).toEqual([]);
};

const FAMILIES = [
  { family: "ProtoMech", type: "protomech", text: proto, open: openProtoStorage, editor: PROTO_EDITOR, title: "Testling P-1", edition: "total-warfare" },
  { family: "battle armor", type: "battle-armor", text: armor, open: openBaStorage, editor: BA_EDITOR, title: "Testsuit B-1", edition: "total-warfare" },
  { family: "infantry platoon", type: "infantry", text: platoon, open: openInfantryStorage, editor: INFANTRY_EDITOR, title: "Test Rifles I-1", edition: "total-warfare" },
  { family: "gun emplacement", type: "building", text: bunker, open: openBuildingStorage, editor: BUILDING_EDITOR, title: "Test Bunker", edition: "total-warfare" },
  { family: "aerospace fighter", type: "aero", text: plane, open: openAeroStorage, editor: AERO_EDITOR, title: "Testhawk A-1", edition: "tw-tm-so" },
] as const;

describe("Importing a MegaMekLab .blk file on the Classic home", () => {
  for (const { family, type, text, open, editor, title, edition } of FAMILIES) {
    it(`saves a ${family} in its own store and opens its editor with the import notes`, async () => {
      const router = renderClassic(type);
      await choose(`${text()}\n`);
      expect(await screen.findByRole("heading", { level: 1, name: title })).toBeTruthy();
      const saved = await (await open()).list();
      expect(saved).toHaveLength(1);
      expect(router.state.location.pathname + router.state.location.search).toBe(`${editor}?id=${saved[0]?.id ?? ""}`);
      expect(saved[0]?.record).toMatchObject({ editionId: edition });
      expect(Array.isArray((router.state.location.state as { notes?: unknown }).notes)).toBe(true);
      await nothingElse();
    });
  }

  it("shows the reader's notes in the aerospace editor", async () => {
    renderClassic("aero");
    await choose(plane().replace("<tonnage>", "<Nose Equipment>\nFrobnicator 9000\n</Nose Equipment>\n\n<tonnage>").replace(/<Nose Equipment>\n<\/Nose Equipment>\n\n/, ""));
    expect(await screen.findByText("Import notes")).toBeTruthy();
    expect(screen.getByText("Not in our equipment table: Frobnicator 9000.")).toBeTruthy();
  });

  it("saves an OmniFighter's file as a chassis and says what a chassis does not keep", async () => {
    renderClassic("aero");
    await choose(omni());
    expect(await screen.findByRole("heading", { level: 1, name: /Testhawk/ })).toBeTruthy();
    const [entry] = await (await openAeroStorage()).list();
    expect(entry?.chassis?.configurations).toHaveLength(1);
    expect(screen.getByText("An OmniFighter is saved as a chassis, which does not keep the file's design quirks and file-only details. Keep the file if you need them.")).toBeTruthy();
  });

  it("saves a Heavy Metal Aero file (.hma) and opens the aerospace editor with the reader's notes, an OmniFighter as a chassis", async () => {
    const aeroFile = async (data: Uint8Array<ArrayBuffer>) => userEvent.setup().upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel.*\(\.hma, \.xml\)$/), new File([data], "Fighter1.hma"));
    const router = renderClassic("aero");
    await aeroFile(hmaFile());
    expect(await screen.findByRole("heading", { level: 1, name: "Test Kestrel TK-1" })).toBeTruthy();
    const [entry] = await (await openAeroStorage()).list();
    expect(router.state.location.pathname + router.state.location.search).toBe(`${AERO_EDITOR}?id=${entry?.id ?? ""}`);
    expect(entry?.record).toMatchObject({ tons: 50, editionId: "aerotech2-revised" });
    expect(screen.getByText(/We read this from a file of Heavy Metal Aero/)).toBeTruthy();
    cleanup();
    globalThis.indexedDB = new IDBFactory();
    renderClassic("aero");
    await aeroFile(hmaFile({ omni: true }));
    expect(await screen.findByRole("heading", { level: 1, name: /Test Kestrel/ })).toBeTruthy();
    expect((await (await openAeroStorage()).list())[0]?.chassis?.configurations).toHaveLength(1);
    await nothingElse();
  });

  it("saves a Heavy Metal Lite file (.hml) and opens the ProtoMech editor with the reader's notes", async () => {
    renderClassic("protomech");
    await userEvent.setup().upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel.*\(\.hml, \.xml\)$/), new File([hmlFile()], "Proto1.hml"));
    expect(await screen.findByRole("heading", { level: 1, name: /Test Proto/ })).toBeTruthy();
    expect(screen.getByText(/We read this from a file of Heavy Metal Lite/)).toBeTruthy();
    expect(await (await openProtoStorage()).list()).toHaveLength(1);
  });

  it("saves every configuration of a Heavy Metal Battle Armor file (.hmb) and opens the first", async () => {
    renderClassic("battle-armor");
    await userEvent.setup().upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel.*\(\.hmb\)$/), new File([hmbFile()], "Suit1.hmb"));
    expect(await screen.findByRole("heading", { level: 1, name: /Test Suit Laser/ })).toBeTruthy();
    expect(screen.getByText(/We read this from a file of Heavy Metal Battle Armor/)).toBeTruthy();
    expect((await (await openBaStorage()).list()).map((r) => r.record?.name.model).sort()).toEqual(["Laser", "SRM"]);
  });

  it("saves RemLab's fighter, ProtoMech and building files (.xml) and opens each in its own editor", async () => {
    renderClassic("aero");
    await userEvent.setup().upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), new File([remlabFighter()], "Fighter.xml"));
    expect(await screen.findByRole("heading", { level: 1, name: "Test Kestrel TK-1" })).toBeTruthy();
    expect(screen.getByText(/We read this from a file of RemLab/)).toBeTruthy();
    expect(await (await openAeroStorage()).list()).toHaveLength(1);
    cleanup();
    renderClassic("protomech");
    await userEvent.setup().upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), new File([remlabProto()], "Proto.xml"));
    expect(await screen.findByRole("heading", { level: 1, name: /Test Proto/ })).toBeTruthy();
    expect(await (await openProtoStorage()).list()).toHaveLength(1);
    cleanup();
    renderClassic("building");
    await userEvent.setup().upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), new File([remlabBuilding()], "Building.xml"));
    expect(await screen.findByRole("heading", { level: 1, name: /Test Redoubt/ })).toBeTruthy();
    expect(await (await openBuildingStorage()).list()).toHaveLength(1);
  });

  it("offers the aerospace page for an .hma file dropped on the 'Mech page, and says a cut one is damaged", async () => {
    const user = userEvent.setup({ applyAccept: false });
    renderClassic();
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), new File([hmaFile()], "Fighter1.hma"));
    expect(await screen.findByText(/This file holds a.* aerospace unit, and this page imports 'Mechs/)).toBeTruthy();
    expect(await (await openAeroStorage()).list()).toEqual([]);
    cleanup();
    renderClassic("aero");
    await user.upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), new File([hmaFile().slice(0, 300)], "Fighter1.hma"));
    expect(await screen.findByText(/Heavy Metal Aero file \(\.hma\), but we could not read it to the end/)).toBeTruthy();
    expect(await (await openAeroStorage()).list()).toEqual([]);
    await nothingElse();
  });

  for (const [type, what] of [["HandheldWeapon", "handheld weapons"]] as const) {
    it(`says plainly that ${what} are not built, and saves nothing`, async () => {
      renderClassic();
      await choose(unitOf(type));
      expect(await screen.findByText(`This file holds a ${type} unit. We do not build ${what}.`)).toBeTruthy();
      await nothingElse();
    });
  }

  it("says plainly that it cannot open a unit type it does not know", async () => {
    renderClassic();
    await choose(unitOf("Frobship"));
    expect(await screen.findByText("This file holds a Frobship unit. We cannot open that kind of file.")).toBeTruthy();
    await nothingElse();
  });

  it("imports under the default edition, and says so, where the chosen edition lists its platoons instead of building them", async () => {
    await underEdition("master-rules-revised", "infantry");
    await choose(platoon());
    expect(await screen.findByText("Master Rules, Revised does not build conventional infantry from a file, so this one is imported under Total Warfare / TechManual.")).toBeTruthy();
    const [entry] = await (await openInfantryStorage()).list();
    expect(entry?.record).toMatchObject({ editionId: "total-warfare", year: 3050 });
  });

  it("does the same for battle armor", async () => {
    await underEdition("master-rules-revised", "battle-armor");
    await choose(armor());
    expect(await screen.findByText("Master Rules, Revised does not build battle armor from a file, so this one is imported under Total Warfare / TechManual.")).toBeTruthy();
    const [entry] = await (await openBaStorage()).list();
    expect(entry?.record).toMatchObject({ editionId: "total-warfare" });
  });

  it("offers the listed platoon type a file matches, and adds it beside the import when asked", async () => {
    await underEdition("master-rules-revised", "infantry");
    await choose(toInfantryBlk({ ...newInfantryRecord({ name: "Test Rifles", model: "I-1", year: 3050 }), primary: "inf-auto-rifle-is" }, catalog).text);
    expect(await screen.findByRole("heading", { name: "Master Rules, Revised lists this: Foot platoon, rifles" })).toBeTruthy();
    expect(screen.getByText("Weapon: Auto-Rifle, as the book's rifle platoon.")).toBeTruthy();
    const storage = await openInfantryStorage();
    expect(await storage.list()).toHaveLength(1);
    await userEvent.setup().click(screen.getByRole("button", { name: "Add it under Master Rules, Revised" }));
    expect(await screen.findByText("Listed unit notes")).toBeTruthy();
    const records = (await storage.list()).map((entry) => entry.record);
    expect(records).toHaveLength(2);
    expect(records.find((r) => r?.editionId === "master-rules-revised")).toMatchObject({ listed: { entry: "foot-rifle" } });
    expect(records.find((r) => r?.editionId === "total-warfare")).toBeTruthy();
  });

  it("offers a listed suit the same way", async () => {
    await underEdition("master-rules-revised", "battle-armor");
    await choose(toBaBlk(newBaRecord({ chassis: "Elemental Battle Armor", model: "T", techBase: "clan", weightClass: "medium", year: 3060 }, "total-warfare"), catalog).text);
    expect(await screen.findByRole("heading", { name: "Master Rules, Revised lists this: Elemental" })).toBeTruthy();
  });

  it("offers one file field for the kind on show, and says that another kind is not imported", async () => {
    renderClassic("battle-armor");
    const field = await screen.findByLabelText(/^Import a MegaMekLab or Mordel/);
    expect(field.getAttribute("accept")).toBe(".blk,.txt,text/plain,.hmb");
    expect(screen.getByText(/A file of another kind is not imported/)).toBeTruthy();
  });

  it("imports nothing from a file of another kind, says which kind it holds, and offers to switch", async () => {
    renderClassic("battle-armor");
    await choose(proto());
    expect(await screen.findByText("This file holds a ProtoMech, and this page imports battle armor. Nothing was imported.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Switch to ProtoMechs to import it" }).getAttribute("href")).toBe("/battletech/classic/home?type=protomech");
    expect(await (await openProtoStorage()).list()).toEqual([]);
    expect(await (await openBaStorage()).list()).toEqual([]);
  });
});
