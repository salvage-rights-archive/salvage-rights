// The Fourth Edition box's ready-made 'Mechs on the home screen (plan `fourth-edition-plan.md`, task 8): the twenty-four sheets the box prints,
// each OFFICIAL as it marks them (owner ruling 15), grouped under the year each sheet prints (ruling 29), taken into the player's 'Mechs as a
// design of this edition. Figures from `edition-4th-1996-audit.md`, section 8.
import { configure, render, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { ALL_MAGAZINE_DESIGNS } from "../../data/battletechnology-designs";
import { TEAM_SAMPLES } from "../../data/team-samples";
import { rulesetOf } from "../../data/rulesets";
import type { Ruleset } from "../../data/rulesets";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import type { MechRecord } from "../../rules/mech";
import ReadyMadeList from "./ReadyMadeList";
import type { ReadyMadeUnit } from "./ReadyMadeList";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";
import { everyDesign, showDesign } from "./every-design";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const designs = () => rulesetOf("fourth-edition").rules?.readyMade ?? [];
/** What the edition's own book prints: the rows and headings outside the section of designs it takes from elsewhere (BattleTechnology magazine, a kit box), which has its own test. */
const apart = (element: Element): boolean => element.closest("[aria-labelledby='bt-ready-other-designs']") !== null || element.id === "bt-ready-other-designs";
const ownRows = (container: HTMLElement) => within(container).getAllByRole("listitem").filter((item) => !apart(item));
const ownHeadings = (container: HTMLElement) => within(container).getAllByRole("heading", { level: 4 }).filter((item) => !apart(item));
const ownButtons = (container: HTMLElement) => within(container).getAllByRole("button", { name: /^Add / }).filter((item) => !apart(item));
const edition = (): Ruleset => rulesetOf("fourth-edition");

describe("the box's ready-made 'Mechs", () => {
  it("lists the twenty-four, each OFFICIAL, grouped under the year its sheet prints", () => {
    const view = render(<ReadyMadeList ruleset={edition()} catalog={catalog} onAdd={() => undefined} />, { wrapper: MemoryRouter });
    const years = [...new Set(designs().map((design) => design.year).filter((year): year is number => year !== undefined))].sort((a, b) => a - b);
    expect(ownHeadings(view.container).map((heading) => Number(heading.textContent))).toEqual(years);
    const rows = ownRows(view.container);
    expect(rows).toHaveLength(24);
    for (const row of rows) expect(row.textContent, row.textContent ?? "").toContain("OFFICIAL");
    // The sheets name a design model first, as they title it.
    expect(rows.some((row) => row.textContent?.includes("COM-2D Commando"))).toBe(true);
  });

  it("is offered under this edition alone", () => {
    expect(designs()).toHaveLength(24);
    expect(rulesetOf("master-rules-1998").rules?.readyMade).toBeUndefined();
    expect(rulesetOf("master-rules-revised").rules?.readyMade).toBeUndefined();
  });

  it("gives every row a name of its own, so the twenty-four are told apart", () => {
    const view = render(<ReadyMadeList ruleset={edition()} catalog={catalog} onAdd={() => undefined} />, { wrapper: MemoryRouter });
    const names = ownButtons(view.container).map((button) => button.textContent?.trim() ?? "");
    expect(names).toHaveLength(24);
    expect(new Set(names).size).toBe(24);
  });

  it("takes one into the player's 'Mechs as a design of this edition, under an id of its own", async () => {
    const user = userEvent.setup();
    const add = vi.fn<(made: ReadyMadeUnit) => void>();
    const view = render(<ReadyMadeList ruleset={edition()} catalog={catalog} onAdd={add} />, { wrapper: MemoryRouter });
    const [addButton] = within(view.container).getAllByRole("button", { name: "Add COM-2D Commando" });
    if (addButton === undefined) throw new Error("the Commando has no Add button");
    await user.click(addButton);
    expect(add).toHaveBeenCalledTimes(1);
    const record = add.mock.calls[0]?.[0] as MechRecord | undefined;
    expect([record?.editionId, record?.name.model, record?.name.chassis, record?.tons]).toEqual(["fourth-edition", "COM-2D", "Commando", 25]);
    expect(record?.official?.status).toBe("official");
    // The mark names the box and the sheet, as the source note does (ruling 15).
    expect(record?.official?.book).toBe("FASA 1604 box, sheet S 2");
    expect(designs().map((design) => design.id)).not.toContain(record?.id);
  });

  it("builds a record from the row it is taken by, not from a place in the list", async () => {
    const user = userEvent.setup();
    const add = vi.fn<(made: ReadyMadeUnit) => void>();
    const view = render(<ReadyMadeList ruleset={edition()} catalog={catalog} onAdd={add} />, { wrapper: MemoryRouter });
    const button = within(view.container).getByRole("button", { name: "Add AS7-D Atlas" });
    await user.click(button);
    const record = add.mock.calls[0]?.[0] as MechRecord | undefined;
    // The Atlas is the box's last sheet (S29): its own tonnage and mark, whatever place its row holds.
    expect([record?.name.chassis, record?.name.model, record?.tons, record?.official?.book]).toEqual(["Atlas", "AS7-D", 100, "FASA 1604 box, sheet S 29"]);
    // The box's year is the design's, not the record's date: the sheet reads it from the list by the sheet the record cites (ruling 29).
    expect(record?.year).toBeNull();
  });
});

describe("the Third Edition box's ready-made 'Mechs", () => {
  const row = () => rulesetOf("third-edition");
  const designs = () => row().rules?.readyMade ?? [];

  it("lists the fourteen sheets, each OFFICIAL and named with the sheet it is printed on", () => {
    const view = render(<ReadyMadeList ruleset={row()} catalog={catalog} onAdd={() => undefined} />, { wrapper: MemoryRouter });
    const rows = ownRows(view.container);
    expect(rows).toHaveLength(14);
    for (const item of rows) expect(item.textContent, item.textContent ?? "").toContain("OFFICIAL");
    // The sheets print no page number: the row names its place in the booklet, and the years are the sheets' Technology Base (ruling 29).
    expect(rows.some((item) => item.textContent?.includes("LCT-1V Locust, sheet 1"))).toBe(true);
    const years = [...new Set(designs().map((design) => design.year).filter((year): year is number => year !== undefined))].sort((a, b) => a - b);
    expect(ownHeadings(view.container).map((heading) => Number(heading.textContent))).toEqual(years);
  });

  it("takes one as a design of this edition, marked OFFICIAL on the sheet that prints it", async () => {
    const user = userEvent.setup();
    const add = vi.fn<(made: ReadyMadeUnit) => void>();
    const view = render(<ReadyMadeList ruleset={row()} catalog={catalog} onAdd={add} />, { wrapper: MemoryRouter });
    await user.click(within(view.container).getByRole("button", { name: "Add LCT-1V Locust" }));
    const made = add.mock.calls[0]?.[0] as MechRecord | undefined;
    expect([made?.editionId, made?.name.model, made?.tons, made?.official?.book, made?.official?.page]).toEqual([
      "third-edition",
      "LCT-1V",
      20,
      "BattleTech, Third Edition, record sheet",
      1,
    ]);
    // The printed year is the sheet's, not the design's date (ruling 29).
    expect(made?.year).toBeNull();
    expect(designs().map((design) => design.id)).not.toContain(made?.id);
  });
});

describe("Battledroids' designs", () => {
  const row = () => rulesetOf("battledroids");
  const others = () => row().rules?.otherDesigns ?? [];

  it("lists the book's ten under its name, the thirteen printed outside it under their own heading, and the two reconstructions apart", () => {
    const view = render(<ReadyMadeList ruleset={row()} catalog={catalog} onAdd={() => undefined} />, { wrapper: MemoryRouter });
    expect(within(view.container).getAllByRole("heading", { level: 4 }).map((heading) => heading.textContent)).toEqual([
      "Battledroids",
      "More designs for this edition",
      "Our reconstructions of kit designs",
    ]);
    const rows = everyDesign(Array.from(view.container.querySelectorAll(".bt-list > li")));
    expect(rows).toHaveLength(10 + 13 + 2);
    const reconstructed = rows.filter((item) => item.textContent?.includes("our reconstruction: not printed"));
    expect(reconstructed.map((item) => item.querySelector("strong")?.textContent)).toEqual(["TDR-5S Thunderbolt", "BLR-1G Battlemaster"]);
    for (const item of reconstructed) expect(item.textContent).not.toContain("OFFICIAL");
    expect(rows.some((item) => item.textContent?.includes("LCT-1V Locust, TCI kit set booklets, p. 1"))).toBe(true);
    // The book's ten and the Merlin are OFFICIAL; the Spider, the box-back designs and the booklet's two are not.
    expect(rows.filter((item) => item.textContent?.includes("OFFICIAL"))).toHaveLength(11);
    expect(rows.some((item) => item.textContent?.includes("Merlin, Battledroids, p. 25, OFFICIAL"))).toBe(true);
    expect(rows.some((item) => item.textContent?.includes("SPI-5R Spider, Game News #3, p. 13"))).toBe(true);
    expect(rows.some((item) => item.textContent?.includes("WLV-3Nb Wolverine, TCI Battledroids kit backs, p. 1"))).toBe(true);
    expect(rows.some((item) => item.textContent?.includes("GOL-1H Goliath, TCI Battledroids kit backs, p. 1"))).toBe(true);
    expect(others()).toHaveLength(15);
  });

  it("takes the Merlin as an OFFICIAL design of this edition and the Spider as one that is not", async () => {
    const user = userEvent.setup();
    const add = vi.fn<(made: ReadyMadeUnit) => void>();
    const view = render(<ReadyMadeList ruleset={row()} catalog={catalog} onAdd={add} />, { wrapper: MemoryRouter });
    await user.click(within(view.container).getByRole("button", { name: "Add Merlin" }));
    const merlin = add.mock.calls[0]?.[0] as MechRecord | undefined;
    expect([merlin?.editionId, merlin?.name.chassis, merlin?.tons, merlin?.official?.book, merlin?.official?.page]).toEqual(["battledroids", "Merlin", 60, "Battledroids", 25]);
    await user.click(within(view.container).getByRole("button", { name: "Add SPI-5R Spider" }));
    const spider = add.mock.calls[1]?.[0] as MechRecord | undefined;
    expect([spider?.editionId, spider?.name.model, spider?.tons, spider?.official]).toEqual(["battledroids", "SPI-5R", 30, undefined]);
    expect(spider?.source?.kind === "book" ? spider.source.cite : undefined).toEqual({ book: "Game News #3", page: 13 });
  });
});

describe("the Rules of Warfare's ready-made units", () => {
  const row = () => rulesetOf("rules-of-warfare");
  it("lists the nineteen designs of its two books under each book's name", () => {
    const view = render(<ReadyMadeList ruleset={row()} catalog={catalog} onAdd={() => undefined} />, { wrapper: MemoryRouter });
    expect(ownRows(view.container)).toHaveLength(19);
    expect(ownHeadings(view.container).map((heading) => heading.textContent)).toEqual([
      "CityTech, Second Edition",
      "BattleTech Compendium: The Rules of Warfare",
    ]);
    expect(within(view.container).getAllByRole("heading", { level: 4 })[0]?.nextElementSibling?.textContent).toContain("JVN-10P Javelin");
  });

  it("takes a vehicle as a vehicle of this edition, marked OFFICIAL in the page that prints it", async () => {
    const user = userEvent.setup();
    const add = vi.fn<(made: ReadyMadeUnit) => void>();
    const view = render(<ReadyMadeList ruleset={row()} catalog={catalog} onAdd={add} />, { wrapper: MemoryRouter });
    await user.click(within(view.container).getByRole("button", { name: "Add Vedette" }));
    const made = add.mock.calls[0]?.[0] as VehicleRecord | undefined;
    expect([made?.editionId, made?.motive, made?.tons, made?.official?.book, made?.official?.page]).toEqual(["rules-of-warfare", "tracked", 50, "CityTech, Second Edition", 85]);
  });
});

describe("the designs of BattleTechnology magazine", () => {
  it("are offered by a FASA-era book as OFFICIAL and by a current book as Licensed non-canon, each taken as a unit of that edition", async () => {
    const user = userEvent.setup();
    const add = vi.fn<(made: ReadyMadeUnit) => void>();
    // The Manual (1987) has no list of its own: the magazine's 1987 designs (BattleTechnology's and Stardate's) are all it shows, under their own heading.
    const manual = render(<ReadyMadeList ruleset={rulesetOf("manual-1987")} editionId="manual-1987" catalog={catalog} onAdd={add} />, { wrapper: MemoryRouter });
    const rows = everyDesign(within(manual.container).getAllByRole("listitem"));
    // BattleTechnology's three designs, Stardate's thirteen (three of them variants its articles only describe) and the team's four Manual-supported sample modes (Ravelin and Moat).
    expect(rows).toHaveLength(22);
    expect(rows.filter((item) => item.textContent?.includes("OFFICIAL") && !item.textContent.includes("not OFFICIAL"))).toHaveLength(14);
    expect(rows.filter((item) => item.textContent?.includes("Fan-made, not OFFICIAL"))).toHaveLength(4);
    expect(rows.some((item) => item.textContent?.includes("BattleTechnology Issue 0101, p. 41"))).toBe(true);
    expect(rows.some((item) => item.textContent?.includes("Ravelin RVL-1"))).toBe(true);
    manual.unmount();
    // Total Warfare has no ruleset of its own: the edition id the page holds names it.
    const current = render(<ReadyMadeList ruleset={rulesetOf("total-warfare")} editionId="total-warfare" catalog={catalog} onAdd={add} />, { wrapper: MemoryRouter });
    // Total Warfare lists every design, the Land-Air Mech too, though its own rules ask another build.
    const OFFERED_TW = ALL_MAGAZINE_DESIGNS.length;
    // The two current editions also offer Pleiades Mechworks' 47 units, Sampson Mechanized Industries' 30 (the Archaeology-TRO) and the Salvage Rights Archive Team's 15 Classic samples, Fan-made and never OFFICIAL.
    const TEAM_CLASSIC = TEAM_SAMPLES.filter((spec) => spec.family !== "aero").length;
    expect(TEAM_CLASSIC).toBe(18);
    const everyRow = everyDesign(within(current.container).getAllByRole("listitem"));
    expect(everyRow).toHaveLength(OFFERED_TW + 47 + 30 + TEAM_CLASSIC);
    // Four of StarDrive's armored cars weigh a half ton, which Total Warfare does not build: they are at Unlimited.
    expect(everyRow.filter((row) => /Unlimited here, not OFFICIAL/.test(row.textContent))).toHaveLength(4);
    expect(everyRow.filter((row) => /Licensed non-canon here, not OFFICIAL/.test(row.textContent))).toHaveLength(OFFERED_TW - 4);
    expect(everyRow.filter((row) => /Fan-made, not OFFICIAL/.test(row.textContent))).toHaveLength(47 + 30 + TEAM_CLASSIC);
    for (const name of ["Add FLC-4N Falcon", "Add Viking", "Add Thagomizer 2"]) showDesign(current.container, name);
    await user.click(within(current.container).getByRole("button", { name: "Add FLC-4N Falcon" }));
    const falcon = add.mock.calls[0]?.[0] as MechRecord | undefined;
    expect([falcon?.editionId, falcon?.rulesLevel, falcon?.official]).toEqual(["total-warfare", "licensed-noncanon", undefined]);
    // A vehicle is taken as a vehicle: the Viking is a hydrofoil, which Total Warfare builds.
    await user.click(within(current.container).getByRole("button", { name: "Add Viking" }));
    const viking = add.mock.calls[1]?.[0] as VehicleRecord | undefined;
    expect([viking?.editionId, viking?.motive, viking?.rulesLevel, viking?.official]).toEqual(["total-warfare", "hydrofoil", "licensed-noncanon", undefined]);
    // A Pleiades Mechworks design is taken as a Fan-made unit of the same edition, never OFFICIAL, under its post.
    await user.click(within(current.container).getByRole("button", { name: "Add Thagomizer 2" }));
    const thagomizer = add.mock.calls[2]?.[0] as MechRecord | undefined;
    expect([thagomizer?.editionId, thagomizer?.rulesLevel, thagomizer?.official, thagomizer?.source?.kind === "book" ? thagomizer.source.cite.page : undefined]).toEqual(["total-warfare", "fan-made", undefined, 1]);
    expect(everyRow.filter((row) => /Pleiades Mechworks \(u\/PleiadesMechworks\)/.test(row.textContent))).toHaveLength(47);
  });
});

describe("the list's chassis entries", () => {
  it("lists one chassis of one kind and tonnage once, with a chooser of its models, and takes the model chosen", async () => {
    const user = userEvent.setup();
    const add = vi.fn<(made: ReadyMadeUnit) => void>();
    const view = render(<ReadyMadeList ruleset={rulesetOf("total-warfare")} editionId="total-warfare" catalog={catalog} onAdd={add} />, { wrapper: MemoryRouter });
    const chooser = within(view.container).getByRole("combobox", { name: "Titan model" });
    expect(within(chooser).getAllByRole("option").map((option) => option.textContent)).toEqual(["TI-1A", "TI-1B", "TI-1J", "TI-1SS", "TIA-1D", "TIA-2D", "TI-1AJ", "TI-1AG"]);
    const entry = chooser.closest("li");
    if (entry === null) throw new Error("no entry");
    expect(within(entry).getAllByRole("button", { name: /^Add / })).toHaveLength(1);
    await user.selectOptions(chooser, "TIA-2D");
    await user.click(within(entry).getByRole("button", { name: /^Add .*TIA-2D/ }));
    const made = add.mock.calls[0]?.[0] as MechRecord | undefined;
    expect([made?.name.chassis, made?.name.model, made?.tons]).toEqual(["Titan", "TIA-2D", 100]);
    // A sample's two modes are one design of two kinds of unit (a 'Mech and a vehicle of 30 tons): two entries, not one.
    view.unmount();
    const modes = render(<ReadyMadeList ruleset={rulesetOf("compendium-1990")} editionId="compendium-1990" catalog={catalog} onAdd={add} />, { wrapper: MemoryRouter });
    expect(within(modes.container).queryByRole("combobox", { name: "Ravelin model" })).toBeNull();
    expect(within(modes.container).getAllByRole("button", { name: /^Add .*Ravelin/ })).toHaveLength(2);
  });
});
