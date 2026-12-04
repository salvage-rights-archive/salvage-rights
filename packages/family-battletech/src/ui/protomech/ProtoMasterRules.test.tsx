// ProtoMechs on screen under BattleTech Master Rules, Revised Edition (FanPro 35000): the new-unit form, the editor, the record sheet, the shelf and the copy to another edition, each reading the
// edition's ruleset the way the 'Mech and vehicle screens do. The current editions keep the screens they had.
import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter, RouterProvider, createMemoryRouter, useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PROTO_DEFENSIVE } from "../../data/bv1";
import { loadCatalog } from "../../rules/catalog";
import { protoBattleValue } from "../../rules/protomech/rating";
import { newProtoRecord } from "../../rules/protomech/record";
import type { ProtoMount, ProtoRecord } from "../../rules/protomech/record";
import HomePage from "../HomePage";
import { openFamilyStorage } from "../storage";
import { protoBookUi } from "./book";
import ProtoEditorPage from "./ProtoEditorPage";
import ProtoSavedUnits from "./ProtoSavedUnits";
import ProtoSheet from "./ProtoSheet";
import ProtoSheetPage from "./ProtoSheetPage";
import { PROTO_EDITOR, PROTO_SHEET } from "./routes";
import { openProtoStorage } from "./storage";

const MR = "master-rules-revised";
const TW = "total-warfare";
const BOOK = "BattleTech Master Rules, Revised Edition (FanPro)";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const catalog = await loadCatalog();
const mount = (id: string, equipmentId: string, location: string, extra: Partial<ProtoMount> = {}): ProtoMount => ({ id, equipmentId, name: catalog.byId(equipmentId)?.name ?? equipmentId, location, ...extra });
/** Roc (7 t): BV1 284 and a cost of 839,388.25 under the book (rules/protomech/master-rules-protomech-bv1.test.ts and ...-cost.test.ts). */
const roc = (patch: Partial<ProtoRecord> = {}, editionId = MR): ProtoRecord => ({
  ...newProtoRecord({ id: "p1", chassis: "Roc", model: "A", editionId, tons: 7, walk: 5, year: editionId === MR ? null : 3070, rulesLevel: "standard" }),
  jump: 5,
  heatSinks: 5,
  mainGun: true,
  armor: { hd: 3, t: 10, la: 4, ra: 4, lg: 7, mg: 3 },
  mounts: [mount("l", "er-medium-laser-clan", "mg")],
  ...patch,
});
const save = async (record: ProtoRecord) => void (await (await openProtoStorage()).save(record));

function openEditor(id: string) {
  const router = createMemoryRouter([{ path: PROTO_EDITOR, element: <ProtoEditorPage /> }, { path: "*", element: <Where /> }], { initialEntries: [`${PROTO_EDITOR}?id=${id}`] });
  render(<RouterProvider router={router} />);
  return router;
}
function Where() {
  const location = useLocation();
  return <p data-testid="where">{`${location.pathname}${location.search}`}</p>;
}
const byId = async (id: string) =>
  waitFor(() => {
    const found = document.getElementById(id);
    if (!found) throw new Error(`no #${id}`);
    return found as HTMLInputElement;
  });
const optionTexts = (select: HTMLElement) => [...(select as HTMLSelectElement).options].map((o) => o.text);

async function pickEdition(user: ReturnType<typeof userEvent.setup>, id = MR) {
  render(<MemoryRouter><HomePage /></MemoryRouter>);
  await user.selectOptions(await screen.findByLabelText("Edition"), id);
  return screen.findByRole("form", { name: "Build a new one" });
}

describe("the new-unit form under the edition", () => {
  it("lists the ProtoMech, 2 to 9 tons and Clan only, asks the edition's rules level but no year or era, and names the book's page", async () => {
    const user = userEvent.setup();
    const form = await pickEdition(user);
    const group = within(form).getByRole("group", { name: "ProtoMech (opens the ProtoMech editor)" });
    expect([...group.querySelectorAll("option")].map((o) => o.textContent)).toEqual(["ProtoMech"]);
    const type = within(form).getByLabelText<HTMLSelectElement>("Type");
    await user.selectOptions(type, "ProtoMech");
    expect(optionTexts(within(form).getByLabelText("Tonnage"))).toEqual(["2 tons", "3 tons", "4 tons", "5 tons", "6 tons", "7 tons", "8 tons", "9 tons"]);
    for (const label of ["Year", "Era"]) expect(within(form).queryByLabelText(label), label).toBeNull();
    expect(within(form).getByLabelText("Rules level")).toBeTruthy();
    const note = document.getElementById(type.getAttribute("aria-describedby") ?? "")?.textContent ?? "";
    expect(note).toContain(`${BOOK}, p. 124`);
    expect(note).not.toContain("TechManual");
    expect(note).not.toContain("Ultraheavy");
  });

  it("starts a ProtoMech under the edition at Standard with no year and no era", async () => {
    const user = userEvent.setup();
    const form = await pickEdition(user);
    await user.type(within(form).getByLabelText("Name"), "Roc");
    await user.selectOptions(within(form).getByLabelText("Type"), "ProtoMech");
    await user.click(within(form).getByRole("button", { name: "Start building" }));
    await waitFor(async () => {
      const [entry] = await (await openProtoStorage()).list();
      expect(entry?.record).toMatchObject({ editionId: MR, rulesLevel: "standard", techBase: "clan", year: null, name: { chassis: "Roc" } });
      expect(entry?.record?.era).toBeUndefined();
    });
  });

  it("keeps the current editions as they were, and a ProtoMech started under the Core Rulebook is that edition's", async () => {
    const user = userEvent.setup();
    const form = await pickEdition(user, "bcr-tm");
    const type = within(form).getByLabelText<HTMLSelectElement>("Type");
    await user.selectOptions(type, "ProtoMech");
    expect(document.getElementById(type.getAttribute("aria-describedby") ?? "")?.textContent).toContain("TechManual");
    await user.type(within(form).getByLabelText("Name"), "Roc");
    await user.type(within(form).getByLabelText("Year"), "3070");
    await user.click(within(form).getByRole("button", { name: "Start building" }));
    await waitFor(async () => {
      const [entry] = await (await openProtoStorage()).list();
      expect(entry?.record).toMatchObject({ editionId: "bcr-tm", year: 3070 });
    });
  });
});

describe("the ProtoMech editor under the edition", () => {
  it("asks the edition's rules level but no year or era, has no booster, wing or chassis choice, and says what it was built under", async () => {
    await save(roc());
    openEditor("p1");
    await byId("field-tons");
    expect(document.getElementById("field-rulesLevel")).not.toBeNull();
    for (const id of ["field-year", "field-era", "field-booster", "field-partialWing", "field-configuration", "field-cockpit", "field-armorType", "field-jumpType"]) expect(document.getElementById(id), id).toBeNull();
    expect(optionTexts(await byId("field-tons")).map((t) => t.replace(" tons", ""))).toEqual(["2", "3", "4", "5", "6", "7", "8", "9"]);
    expect(screen.getByText("Built under: Master Rules, Revised")).toBeTruthy();
    expect(screen.getByText("The lowest rules level that fits everything on the unit: Level Two.")).toBeTruthy();
    expect(document.getElementById("field-techBase")?.textContent).toBe("Clan");
    expect(screen.queryByRole("option", { name: "Mixed" })).toBeNull();
  });

  it("keeps the current editions' fields: level, year, era and booster, and no Built under", async () => {
    await save(roc({}, TW));
    openEditor("p1");
    await byId("field-tons");
    for (const id of ["field-rulesLevel", "field-year", "field-era", "field-booster"]) expect(document.getElementById(id), id).not.toBeNull();
    expect(screen.queryByText(/^Built under:/)).toBeNull();
    expect(screen.getByText("ProtoMech, built under TechManual construction.")).toBeTruthy();
  });

  it("names the figure BV1, shows its steps with the pages, and prices the cost lines from the book's tables with the ammunition bought", async () => {
    const user = userEvent.setup();
    await save(roc());
    openEditor("p1");
    const figures = (await screen.findByRole("heading", { name: "Weight, BV1 (Battle Value 1) and cost" })).closest("section") as HTMLElement;
    expect(within(figures).getByTestId("pm-bv").textContent).toBe("BV1 284");
    expect(within(figures).getByTestId("pm-cost").textContent).toBe("Cost 839,388.25 C-bills");
    await user.click(within(figures).getByText("How it adds up"));
    expect(figures.textContent).toContain("Defensive movement factor: 1.4");
    expect(figures.textContent).toContain("Speed factor: 2.02");
    expect(figures.textContent).toContain("Defensive subtotal: 47 (31 + 9 + 7 + 0)");
    expect(figures.textContent).toContain("Defensive + Offensive, rounded: 284 (65.8 + 218.16 = 283.96)");
    expect(figures.textContent).toContain("BV1 for this pilot: 284");
    expect(figures.textContent).toContain(`${BOOK}, pp. 154-156`);
    expect(figures.textContent).toContain(`${BOOK}, p. 150`);
    expect(figures.textContent).not.toContain("Ammunition is not priced");
  });

  it("says the book prints no figure for an item it gives no Battle Value, and does not count it", async () => {
    await save(roc({ mounts: [mount("l", "er-medium-laser-clan", "mg"), mount("t", "tag-clan", "t")] }));
    openEditor("p1");
    const figures = (await screen.findByRole("heading", { name: "Weight, BV1 (Battle Value 1) and cost" })).closest("section") as HTMLElement;
    expect(figures.textContent).toMatch(/No BV1 of its own, and counted as nothing: TAG/);
  });

  it("cites the book's page on a finding and names the book on a part it does not have", async () => {
    await save(roc({ booster: true, tons: 10 }));
    openEditor("p1");
    const findings = (await screen.findByRole("heading", { name: "Rules check" })).closest("section") as HTMLElement;
    expect(findings.textContent).toContain("2 to 9 tons");
    expect(findings.textContent).toContain("is not in Master Rules, Revised");
    expect(findings.textContent).toContain("BattleTech Master Rules, Revised Edition, p. 124");
    expect(findings.textContent).not.toContain("TechManual");
  });

  it("asks for ammunition by the shot and says the weight in kilograms", async () => {
    await save(roc({ mounts: [mount("g", "machine-gun-clan", "t", { shots: 20 })] }));
    openEditor("p1");
    const shots = await byId("pm-mount-g-shots");
    expect(shots.value).toBe("20");
    expect(document.getElementById("pm-mount-g-shots-hint")?.textContent).toBe("100 kg.");
  });

  it("says only Full in the picker of a location that holds all it may, with the reason in the hint under it (so it fits at 320 px)", async () => {
    await save(roc());
    openEditor("p1");
    const add = await byId("pm-add-mg"); // the main gun holds one item and has the laser
    expect(optionTexts(add)[0]).toBe("Full");
    expect(document.getElementById(add.getAttribute("aria-describedby") ?? "")?.textContent).toBe("This location is full: adding more is a rules error.");
    const open = await byId("pm-add-t"); // the torso holds two
    expect(optionTexts(open)[0]).toBe("Choose an item");
    expect(open.getAttribute("aria-describedby")).toBeNull();
  });

  it("offers the Artemis IV in the item list, which p. 125 gives a ProtoMech", async () => {
    await save(roc());
    openEditor("p1");
    expect(optionTexts(await byId("pm-add-t"))).toContain("Artemis IV");
  });

  it("offers no Streak LRM, ATM or Electric Discharge choice in the item list", async () => {
    await save(roc());
    openEditor("p1");
    const add = await byId("pm-add-mg");
    const names = optionTexts(add);
    expect(names).toContain("ER Medium Laser");
    expect(names.some((n) => /ATM|Streak LRM|CASE|A-Pod|MASC|Targeting/i.test(n))).toBe(false);
  });
});

describe("the record sheet under the edition", () => {
  it("names the book where the TechManual line stood, labels the Battle Value BV1, and says the book works out none for a Point", async () => {
    const { container } = render(<ProtoSheet records={[roc()]} catalog={catalog} />);
    expect(container.textContent).toContain("Built and played under BattleTech Master Rules, Revised Edition (FanPro 35000)");
    expect(container.textContent).not.toContain("TechManual");
    expect(container.querySelector('[data-testid="sheet-bv-0"]')?.textContent).toBe("284");
    expect(container.textContent).toContain("BV1");
  });

  it("keeps the edition line of a Point that mixes editions clear of the first fact line under it: the baselines are far enough apart for the 20-point line's descenders and the 24-point line's capitals", () => {
    const { container } = render(<ProtoSheet records={[roc(), roc({ id: "p2" }, TW)]} catalog={catalog} />);
    const texts = [...container.querySelectorAll("text")];
    const baseline = (match: (t: SVGTextElement) => boolean): number[] => texts.filter((t): t is SVGTextElement => match(t as SVGTextElement)).map((t) => Number(t.getAttribute("y")));
    const editionLines = baseline((t) => /^Master Rules, Revised|^Total Warfare/.test(t.textContent ?? "") && t.getAttribute("font-size") === "20");
    const firstFacts = baseline((t) => t.textContent === "Tonnage:");
    expect(editionLines).toHaveLength(2);
    expect(firstFacts).toHaveLength(2);
    // A 20-point line hangs about 5 below its baseline and a 24-point capital rises about 18 above its own; leave 4 clear besides.
    firstFacts.forEach((fact, i) => expect(fact - (editionLines[i] ?? 0), `block ${String(i + 1)}`).toBeGreaterThanOrEqual(5 + 18 + 4));
  });

  it("takes the pages its Battle Value is worked on from the Battle Value tables: the vehicle method (p. 154) up to the ProtoMech changes (p. 156)", () => {
    expect([PROTO_DEFENSIVE.vehiclePage, PROTO_DEFENSIVE.page]).toEqual([154, 156]);
    expect(protoBookUi(MR)?.bvPages).toBe("pp. 154-156");
    expect(protoBookUi(TW)).toBeUndefined();
  });

  it("keeps the current edition's sheet as it was", async () => {
    const { container } = render(<ProtoSheet records={[roc({}, TW)]} catalog={catalog} />);
    expect(container.textContent).toContain("Built under TechManual construction, played under Total Warfare");
    expect(container.textContent).toContain("BV2");
    expect(container.textContent).not.toContain("BV1");
  });

  it("says on the sheet page that the book works out a Battle Value for each ProtoMech, not for a Point", async () => {
    await save(roc());
    const router = createMemoryRouter([{ path: PROTO_SHEET, element: <ProtoSheetPage /> }], { initialEntries: [`${PROTO_SHEET}?id=p1&id=p1&id=p1&id=p1&id=p1`] });
    render(<RouterProvider router={router} />);
    expect(await screen.findByText("The book works out a Battle Value for each ProtoMech, not for a Point, so the sheet shows one for each.")).toBeTruthy();
    expect(screen.queryByText(/prints a Battle Value/)).toBeNull();
  });
});

describe("the shelf and the copy to another edition", () => {
  it("shows what each saved ProtoMech was built under, its figure under its own label, and one hint for the labels", async () => {
    await save(roc());
    await save(roc({ id: "p2", name: { chassis: "Harpy", model: "" } }, TW));
    render(<MemoryRouter><ProtoSavedUnits /></MemoryRouter>);
    const list = (await screen.findByRole("heading", { name: "Your ProtoMechs" })).closest("section") as HTMLElement;
    await waitFor(() => expect(list.textContent).toMatch(/BV1 284/));
    expect(list.textContent).toContain("Built under Master Rules, Revised");
    expect(list.textContent).toMatch(/BV2 \d/);
    expect(list.textContent).toContain("BV1 is Battle Value 1");
    expect(list.textContent).toContain("BV2 is Battle Value 2");
  });

  it("gives a current-edition row the BV2 the rules give it, nothing else, and offers its copy to the Core Rulebook and Master Rules, Revised (deliberate: the shelf is as the 'Mech and vehicle shelves are)", async () => {
    const user = userEvent.setup();
    const record = roc({ id: "p3" }, TW);
    await save(record);
    render(<MemoryRouter><ProtoSavedUnits /></MemoryRouter>);
    const list = (await screen.findByRole("heading", { name: "Your ProtoMechs" })).closest("section") as HTMLElement;
    await waitFor(() => expect(list.textContent).toContain(`BV2 ${String(protoBattleValue(record, catalog).total)}`));
    expect(list.textContent).not.toContain("BV1");
    await user.click(await screen.findByRole("button", { name: "Copy to another edition: Roc A" }));
    const dialog = await screen.findByRole("dialog");
    expect(optionTexts(within(dialog).getByLabelText("Copy to"))).toEqual(["Core Rulebook (BCR) / TechManual", "Master Rules, Revised"]);
  });

  it("copies a saved ProtoMech to the other edition, saved and opened in its own editor with notes that say what it lacks", async () => {
    const user = userEvent.setup();
    await save(roc({ booster: true }, TW));
    const router = createMemoryRouter([{ path: "/", element: <ProtoSavedUnits /> }, { path: PROTO_EDITOR, element: <Where /> }], { initialEntries: ["/"] });
    render(<RouterProvider router={router} />);
    await user.click(await screen.findByRole("button", { name: "Copy to another edition: Roc A" }));
    const dialog = await screen.findByRole("dialog");
    await user.selectOptions(within(dialog).getByLabelText("Copy to"), MR);
    expect(dialog.textContent).toContain("The Myomer Booster");
    await user.click(within(dialog).getByRole("button", { name: "Make the copy" }));
    await waitFor(async () => {
      const entries = await (await openProtoStorage()).list();
      expect(entries.map((e) => e.record?.editionId).sort()).toEqual([MR, TW]);
    });
    const copy = (await (await openProtoStorage()).list()).find((e) => e.record?.editionId === MR)?.record;
    expect(copy).toMatchObject({ name: { model: "A (copy)" }, year: null, booster: true });
    expect((await screen.findByTestId("where")).textContent).toBe(`${PROTO_EDITOR}?id=${encodeURIComponent(copy?.id ?? "")}`);
  });

  it("copies from the editor too, and is offered where another edition builds ProtoMechs", async () => {
    await save(roc());
    openEditor("p1");
    expect(await screen.findByRole("button", { name: "Copy to another edition" })).toBeTruthy();
    expect(await openFamilyStorage()).toBeTruthy();
  });
});
