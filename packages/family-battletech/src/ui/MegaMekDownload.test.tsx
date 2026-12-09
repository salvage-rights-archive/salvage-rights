// "Download for MegaMekLab (.blk)" in the ProtoMech, battle armor, infantry and AeroTech editors and on their saved lists, with the conversion alert. The units are made up.
import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { newAeroRecord } from "../rules/aero";
import { fighterOmni } from "../rules/aero-omni";
import { newBaRecord } from "../rules/battlearmor/record";
import { loadCatalog } from "../rules/catalog";
import { newInfantryRecord } from "../rules/infantry/platoon";
import { newProtoRecord } from "../rules/protomech/record";
import AeroEditorPage from "./aero/AeroEditorPage";
import AeroHomePage from "./aero/AeroHomePage";
import { AERO_EDITOR, AERO_HOME } from "./aero/routes";
import { openAeroStorage } from "./aero/storage";
import BaEditorPage from "./battlearmor/BaEditorPage";
import { SavedBattleArmor } from "./battlearmor/SavedBattleArmor";
import { BA_EDITOR } from "./battlearmor/routes";
import { openBaStorage } from "./battlearmor/storage";
import { InfantrySaved } from "./infantry/HomePart";
import InfantryEditorPage from "./infantry/InfantryEditorPage";
import { INFANTRY_EDITOR } from "./infantry/routes";
import { openInfantryStorage } from "./infantry/storage";
import ProtoEditorPage from "./protomech/ProtoEditorPage";
import ProtoSavedUnits from "./protomech/ProtoSavedUnits";
import { PROTO_EDITOR } from "./protomech/routes";
import { openProtoStorage } from "./protomech/storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const catalog = await loadCatalog();
const BUTTON = "Download for MegaMekLab (.blk)";

const proto = (year: number | null) => newProtoRecord({ id: "u", chassis: "Testling", model: "P-1", tons: 5, walk: 4, year });
const armor = (year: number | null) => newBaRecord({ id: "u", chassis: "Testsuit", model: "B-1", weightClass: "medium", year }, "total-warfare");
const platoon = (year: number | null) => newInfantryRecord({ name: "Test Rifles", model: "I-1", year }, "u");
const fighter = (year: number | null) => newAeroRecord({ id: "u", chassis: "Testhawk", model: "A-1", unitType: "aerospace-fighter", tons: 50, safeThrust: 6, year }, "tw-tm-so");

const FAMILIES = [
  { family: "ProtoMech", unitType: "ProtoMek", title: "Testling P-1", save: async (year: number | null) => (await openProtoStorage()).save(proto(year)), editor: <ProtoEditorPage />, path: PROTO_EDITOR, list: <ProtoSavedUnits /> },
  { family: "battle armor", unitType: "BattleArmor", title: "Testsuit B-1", save: async (year: number | null) => (await openBaStorage()).save(armor(year)), editor: <BaEditorPage />, path: BA_EDITOR, list: <SavedBattleArmor /> },
  { family: "infantry", unitType: "Infantry", title: "Test Rifles I-1", save: async (year: number | null) => (await openInfantryStorage()).save(platoon(year)), editor: <InfantryEditorPage />, path: INFANTRY_EDITOR, list: <InfantrySaved /> },
  { family: "aerospace", unitType: "AeroSpaceFighter", title: "Testhawk A-1", save: async (year: number | null) => (await openAeroStorage()).save(fighter(year)), editor: <AeroEditorPage />, path: AERO_EDITOR, list: <AeroHomePage /> },
];

/** Shows the page, presses the named buttons in turn and gives back the file made: its name and text. */
async function download(path: string, at: string, page: React.ReactElement, ...buttons: string[]): Promise<{ fileName: string; text: string }> {
  const texts: string[] = [];
  const names: string[] = [];
  vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
    void (blob as Blob).text().then((t) => texts.push(t));
    return "blob:x";
  });
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
    names.push(this.download);
  });
  render(<RouterProvider router={createMemoryRouter([{ path, element: page }], { initialEntries: [at] })} />);
  const user = userEvent.setup();
  for (const name of buttons) await user.click(await screen.findByRole("button", { name }));
  await waitFor(() => {
    expect(texts).toHaveLength(1);
  });
  return { fileName: names[0] ?? "", text: texts[0] ?? "" };
}

const said = () => screen.queryAllByRole("status").map((e) => e.textContent).join("");
const alerted = () => screen.queryAllByRole("alert").map((e) => e.textContent).join("");

for (const { family, unitType, title, save, editor, path, list } of FAMILIES) {
  describe(`${family}: Download for MegaMekLab`, () => {
    const inEditor = () => download(path, `${path}?id=u`, editor, BUTTON);
    const onList = () => download(AERO_HOME, AERO_HOME, list, `${BUTTON}: ${title}`);
    for (const [where, press] of [["editor", inEditor], ["saved list", onList]] as const) {
      it(`gives a .blk file from the ${where} and says the download started`, async () => {
        await save(3067);
        const file = await press();
        expect(file.fileName).toMatch(/\.blk$/);
        expect(file.text).toContain(`<UnitType>\n${unitType}\n</UnitType>`);
        await waitFor(() => {
          expect(said()).toContain("Download for MegaMekLab started.");
        });
      });

      it(`alerts the player from the ${where} to a unit that will not convert cleanly`, async () => {
        await save(null);
        await press();
        await waitFor(() => {
          expect(alerted()).toMatch(/This unit does not convert cleanly\. .*the file says 3150/);
        });
      });
    }
  });
}

describe("an OmniFighter on the AeroTech home", () => {
  it("downloads one configuration, marked Omni", async () => {
    await (await openAeroStorage()).saveChassis(fighterOmni.split(fighter(3067), [], () => "prime", catalog));
    render(<RouterProvider router={createMemoryRouter([{ path: AERO_HOME, element: <AeroHomePage /> }], { initialEntries: [AERO_HOME] })} />);
    await userEvent.setup().click(await screen.findByRole("button", { name: "Configurations of Testhawk" }));
    const label = screen.getByRole("button", { name: /^Download for MegaMekLab \(\.blk\): Testhawk/ }).getAttribute("aria-label") ?? "";
    cleanup();
    const file = await download(AERO_HOME, AERO_HOME, <AeroHomePage />, "Configurations of Testhawk", label);
    expect(file.text).toContain("<omni>\n1\n</omni>");
  });
});

describe("a rulebook's listed units", () => {
  it("offers no MegaMekLab download on their rows: a file holds a construction, not a listed entry", async () => {
    await (await openBaStorage()).save({ ...armor(3060), editionId: "master-rules-revised" });
    await (await openInfantryStorage()).save({ ...platoon(null), editionId: "master-rules-revised" });
    render(<RouterProvider router={createMemoryRouter([{ path: "/", element: <><SavedBattleArmor /><InfantrySaved /></> }])} />);
    expect(await screen.findByText("Testsuit B-1")).toBeTruthy();
    expect(await screen.findByText("Test Rifles I-1")).toBeTruthy();
    expect(screen.queryAllByRole("button", { name: /Download for MegaMekLab/ })).toEqual([]);
  });
});
