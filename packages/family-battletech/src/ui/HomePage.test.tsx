import "fake-indexeddb/auto";
import { jbtSave } from "../rules/builder-files/fixtures";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openStore } from "@salvage-rights/shared";
import { bipedRecord, gladiator, mount } from "../rules/fixtures";
import { splitRecord } from "../rules/omni";
import HomePage from "./HomePage";
import { AERO_HOME } from "./aero/routes";
import { openAeroStorage } from "./aero/storage";
import { openFamilyStorage, toLibraryFile, toMechFile, toOmniFile } from "./storage";

const control = vi.hoisted(() => ({ persistent: true, failSave: false, failCatalog: false, opening: null as Promise<void> | null }));

vi.mock("../rules/catalog", async (importOriginal) => {
  const original = await importOriginal<typeof import("../rules/catalog")>();
  return { ...original, loadCatalog: () => (control.failCatalog ? Promise.reject(new Error("offline")) : original.loadCatalog()) };
});

vi.mock("./storage", async (importOriginal) => {
  const original = await importOriginal<typeof import("./storage")>();
  return {
    ...original,
    openFamilyStorage: async () => {
      if (control.opening) await control.opening;
      const real = await original.openFamilyStorage();
      return {
        ...real,
        persistent: control.persistent,
        save: (record: Parameters<typeof real.save>[0]) =>
          control.failSave ? Promise.reject(new Error("disk full")) : real.save(record),
      };
    },
  };
});

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  control.persistent = true;
  control.failSave = false;
  control.failCatalog = false;
  control.opening = null;
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function renderHome(search = "") {
  render(
    <MemoryRouter initialEntries={[`/${search}`]}>
      <HomePage />
    </MemoryRouter>,
  );
}

const saved = (id: string, model: string, extra: Partial<ReturnType<typeof bipedRecord>> = {}) =>
  bipedRecord({ id, name: { chassis: "Test Walker", model }, ...extra });
const rawEdition = async () => (await openStore("battletech")).get<string>("edition");

describe("Classic BattleTech home", () => {
  it("on a first visit shows the edition and its books, an empty list and the import link, and stores a chosen edition", async () => {
    const user = userEvent.setup();
    renderHome();
    expect(await screen.findByRole("heading", { level: 1, name: "Classic BattleTech" })).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    // The game's picture says in its alt text that it was generated, and shows no label or caption.
    const picture = screen.getByRole("img", { name: /soldiers cutting up a squat walking war machine/ });
    expect(picture.getAttribute("alt")).toBe(
      "Two soldiers cutting up a squat walking war machine with a torch in a rocky canyon, tools scattered on the ground. (AI-generated)",
    );
    expect(picture.closest("figure")?.querySelector("figcaption")).toBeNull();
    expect(screen.queryByText(/^Picture:|AI-generated image/)).toBeNull();
    // The empty-list picture says the same in its alt text.
    expect(await screen.findByRole("img", { name: /empty repair bay.* \(AI-generated\)$/ })).toBeTruthy();
    const select = await screen.findByLabelText<HTMLSelectElement>("Edition");
    expect(select.value).toBe("total-warfare");
    expect(screen.getByText(/^Play: Total Warfare \(Catalyst Game Labs\), corrected eleventh printing\. Construction: TechManual \(Catalyst Game Labs\),/)).toBeTruthy();
    expect(screen.getByText(/^The two current editions build from the TechManual;/)).toBeTruthy();
    expect(await screen.findByText("No 'Mechs saved yet.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Search and import 'Mechs from Mordel" }).getAttribute("href")).toBe("/battletech/classic/import");
    expect(await rawEdition()).toBeUndefined();
          expect(within(select).getAllByRole("option").map((o) => o.textContent)).toEqual(["Core Rulebook (BCR) / TechManual", "Total Warfare / TechManual", "Master Rules, Revised",         "Master Rules (1998)", "BattleTech (Fourth Edition)", "Rules of Warfare (1995)", "BattleTech (Third Edition)", "The BattleTech Compendium", "The BattleTech Manual: The Rules of Warfare", "BattleTech (Second Edition)", "Battledroids"]);
    await user.selectOptions(select, "bcr-tm");
    expect(screen.getByText(/^Play: BattleTech Core Rulebook \(Catalyst Game Labs\), 2026, first printing, errata v0\.2 \(3 November 2026\)\. Construction: TechManual/)).toBeTruthy();
    await waitFor(async () => {
      expect(await rawEdition()).toBe("bcr-tm");
    });
    // An edition whose vehicles and infantry come from a second book names it after the first (the Second Edition's CityTech).
    await user.selectOptions(select, "second-edition");
    expect(
      screen.getByText(/^Play and construction: BattleTech \(Second Edition\) \(FASA\), FASA 1604, 1985\. Second book: CityTech \(FASA\), FASA 1608, 1986\.$/),
    ).toBeTruthy();
  });

  it("offers every Classic edition a player can pick in the Edition select, and each pick is selected and shows its books", async () => {
    const user = userEvent.setup();
    renderHome();
    const select = await screen.findByLabelText<HTMLSelectElement>("Edition");
    expect(within(select).getAllByRole<HTMLOptionElement>("option").map((o) => [o.value, o.textContent])).toEqual([
      ["bcr-tm", "Core Rulebook (BCR) / TechManual"],
      ["total-warfare", "Total Warfare / TechManual"],
      ["master-rules-revised", "Master Rules, Revised"],
      ["master-rules-1998", "Master Rules (1998)"],
      ["fourth-edition", "BattleTech (Fourth Edition)"],
      ["rules-of-warfare", "Rules of Warfare (1995)"],
      ["third-edition", "BattleTech (Third Edition)"],
      ["compendium-1990", "The BattleTech Compendium"],
      ["manual-1987", "The BattleTech Manual: The Rules of Warfare"],
      ["second-edition", "BattleTech (Second Edition)"],
      ["battledroids", "Battledroids"],
    ]);
    const books: [string, RegExp][] = [
      ["total-warfare", /^Play: Total Warfare/],
      ["bcr-tm", /^Play: BattleTech Core Rulebook/],
      ["master-rules-revised", /^Play and construction: BattleTech Master Rules, Revised Edition/],
      ["master-rules-1998", /^Play and construction: BattleTech Master Rules \(FASA\)/],
      ["fourth-edition", /^Play and construction: BattleTech \(Fourth Edition\), FASA 1604, 1996\./],
      ["rules-of-warfare", /^Play and construction: BattleTech Compendium: The Rules of Warfare, FASA 1691, third printing September 1995\./],
      ["battledroids", /^Play and construction: Battledroids \(FASA\), FASA 1604, 1984\./],
    ];
    for (const [id, line] of books) {
      await user.selectOptions(select, id);
      expect(select.value).toBe(id);
      expect(await screen.findByText(line)).toBeTruthy();
    }
  });

  it("keeps and stores an edition chosen while storage is still opening", async () => {
    let open = (): void => undefined;
    control.opening = new Promise<void>((resolve) => (open = resolve));
    const user = userEvent.setup();
    renderHome();
    const select = await screen.findByLabelText<HTMLSelectElement>("Edition");
    await user.selectOptions(select, "bcr-tm");
    open();
    await waitFor(async () => {
      expect(await rawEdition()).toBe("bcr-tm");
    });
    expect(select.value).toBe("bcr-tm");
  });

  it("builds a new 'Mech from a name, tonnage and walking speed, offering only speeds an engine exists for", async () => {
    const user = userEvent.setup();
    renderHome();
    const form = await screen.findByRole("form", { name: "Build a new one" });
    await user.type(within(form).getByLabelText("Name"), " Digger ");
    await user.selectOptions(within(form).getByLabelText("Tonnage"), "75");
    const walk = within(form).getByLabelText<HTMLSelectElement>("Walking MP");
    expect([...walk.options].map((o) => o.value)).toEqual(["1", "2", "3", "4", "5"]);
    await user.selectOptions(walk, "5");
    const configuration = within(form).getByLabelText<HTMLSelectElement>("Configuration");
    expect([...configuration.options].map((o) => o.text)).toEqual(["Biped", "Quad"]);
    await user.selectOptions(within(form).getByLabelText("Rules level"), "experimental");
    expect([...configuration.options].map((o) => o.text)).toEqual(["Biped", "Quad", "Tripod", "Land-Air 'Mech", "Bimodal Land-Air 'Mech"]);
    await user.selectOptions(within(form).getByLabelText("Rules level"), "standard");
    await user.selectOptions(configuration, "quad");
    await user.type(within(form).getByLabelText("Year"), "3060");
    await waitFor(() => expect(within(form).getByRole<HTMLButtonElement>("button", { name: "Start building" }).disabled).toBe(false));
    await user.click(within(form).getByRole("button", { name: "Start building" }));
    await waitFor(async () => {
      const [entry] = await (await openFamilyStorage()).list();
      expect(entry?.record).toMatchObject({
        name: { chassis: "Digger", model: "" },
        tons: 75,
        configuration: "quad",
        editionId: "total-warfare",
        chassis: { engine: { type: "standard", rating: 375 } },
      });
    });
  });

  it("offers the Land-Air 'Mech with its rules level and starts one with its three jump jets", async () => {
    const user = userEvent.setup();
    renderHome();
    const form = await screen.findByRole("form", { name: "Build a new one" });
    const config = within(form).getByLabelText<HTMLSelectElement>("Configuration");
    await user.selectOptions(within(form).getByLabelText("Rules level"), "experimental");
    expect([...config.options].map((o) => o.text)).toEqual(["Biped", "Quad", "Tripod", "Land-Air 'Mech", "Bimodal Land-Air 'Mech"]);
    await user.type(within(form).getByLabelText("Name"), "Hawk");
    await user.selectOptions(config, "lam");
    await user.type(within(form).getByLabelText("Year"), "3060");
    await waitFor(() => expect(within(form).getByRole<HTMLButtonElement>("button", { name: "Start building" }).disabled).toBe(false));
    await user.click(within(form).getByRole("button", { name: "Start building" }));
    await waitFor(async () => {
      const [entry] = await (await openFamilyStorage()).list();
      expect(entry?.record?.configuration).toBe("lam");
      expect(entry?.record?.mounts.filter((m) => m.equipmentId === "jump-jet-is")).toHaveLength(3);
    });
  });

  it("asks for the name, model, type and configuration first, re-filters the type and configuration lists live, and builds an IndustrialMech", async () => {
    const user = userEvent.setup();
    renderHome();
    const form = await screen.findByRole("form", { name: "Build a new one" });
    expect([...form.querySelectorAll("label")].map((l) => l.textContent).slice(0, 10)).toEqual(["Name", "Model", "Type", "Rules level", "Year", "Era", "Configuration", "Tech base", "Tonnage", "Walking MP"]);
    const type = within(form).getByLabelText<HTMLSelectElement>("Type");
    const config = within(form).getByLabelText<HTMLSelectElement>("Configuration");
    const texts = (select: HTMLSelectElement) => [...select.options].map((o) => o.text);
    expect([type.value, config.value]).toEqual(["mech", "biped"]); // a new unit starts as a BattleMech biped
    // Only the 'Mech types are here: the other kinds of unit are each on a page of their own.
    expect(texts(type)).toEqual(["BattleMech", "IndustrialMech", "OmniMech"]);
    expect(within(form).queryByLabelText("Kind")).toBeNull();
    await user.selectOptions(within(form).getByLabelText("Rules level"), "introductory");
    expect(texts(type)).toEqual(["BattleMech"]); // the other 'Mech types begin at Standard: the BattleTech Master Rules, Revised Edition p. 6 puts Level One at BattleMechs only
    await user.selectOptions(within(form).getByLabelText("Rules level"), "experimental");
    expect(texts(config)).toEqual(["Biped", "Quad", "Tripod", "Land-Air 'Mech", "Bimodal Land-Air 'Mech"]);
    await user.selectOptions(config, "tripod");
    await user.selectOptions(type, "industrialmech");
    expect(texts(config)).toEqual(["Biped", "Quad", "Tripod"]); // a Land-Air 'Mech is no IndustrialMech's body (the tripod is: IO:AE p.158 says Available to BM, IM)
    expect(config.value).toBe("tripod");
    await user.selectOptions(within(form).getByLabelText("Rules level"), "standard");
    const tons = within(form).getByLabelText<HTMLSelectElement>("Tonnage");
    expect(tons.options[0]?.value).toBe("10");
    await user.type(within(form).getByLabelText("Name"), "Hauler");
    await user.selectOptions(tons, "10");
    await user.type(within(form).getByLabelText("Year"), "3060");
    await user.click(within(form).getByRole("button", { name: "Start building" }));
    await waitFor(async () => {
      const [entry] = await (await openFamilyStorage()).list();
      expect(entry?.record).toMatchObject({ unitType: "industrialmech", tons: 10, configuration: "biped", chassis: { structure: "industrial", cockpit: "industrial" } });
    });
  });

  it("shows one kind of unit at a time: a vehicle page has the vehicle form and import and nothing of 'Mechs, buildings or infantry", async () => {
    renderHome("?type=vehicle");
    const form = await screen.findByRole("form", { name: "Build a new one" });
    expect(within(form).getByLabelText("Kind")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Add a combat vehicle" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Import combat vehicles" })).toBeTruthy();
    for (const gone of [/Your 'Mechs/, /Gun emplacements and buildings/, /Your infantry platoons/, /Your battle armor/, /Your ProtoMechs/, /Your Support Vehicles/, /Add a 'Mech/]) expect(screen.queryByRole("heading", { name: gone }), String(gone)).toBeNull();
    expect(screen.queryByLabelText("Import a file", { exact: true })).toBeNull();
    // The one switch lists every kind, marks the one on show, and each is a link.
    const nav = screen.getByRole("navigation", { name: "Kind of unit" });
    expect(within(nav).getAllByRole("link")).toHaveLength(8);
    expect(within(nav).getByRole("link", { name: "Combat vehicles" }).getAttribute("aria-current")).toBe("page");
    expect(within(nav).getByRole("link", { name: "Buildings" }).getAttribute("href")).toBe("/battletech/classic/home?type=building");
    expect(screen.getByRole("link", { name: "Search and import combat vehicles from Mordel" }).getAttribute("href")).toBe("/battletech/classic/import?type=vehicle");
  });

  it("offers no Mordel search for a kind mordel.net does not serve", async () => {
    renderHome("?type=battle-armor");
    expect(await screen.findByText(/mordel\.net serves no battle armor; import a MegaMekLab file below\./)).toBeTruthy();
    expect(screen.queryByRole("link", { name: /from Mordel/ })).toBeNull();
  });

  it("offers superheavy weights and the Primitive types only where the level and year allow, and builds a Primitive BattleMech and a superheavy 'Mech", async () => {
    const user = userEvent.setup();
    renderHome();
    const form = await screen.findByRole("form", { name: "Build a new one" });
    const tons = within(form).getByLabelText<HTMLSelectElement>("Tonnage");
    expect([...tons.options].some((o) => o.value === "150")).toBe(false);
    await user.selectOptions(within(form).getByLabelText("Rules level"), "advanced");
    await user.type(within(form).getByLabelText("Year"), "2445");
    expect([...tons.options].some((o) => o.value === "150")).toBe(false); // superheavy 'Mechs are 3076 and later
    await user.selectOptions(within(form).getByLabelText("Era"), "age-of-war"); // 2445 is in two eras
    await user.selectOptions(within(form).getByLabelText("Type"), "primitive-mech");
    await user.type(within(form).getByLabelText("Name"), "Mackie");
    await user.selectOptions(tons, "100");
    const start = within(form).getByRole("button", { name: "Start building" });
    expect(document.getElementById("bt-new-missing")?.textContent ?? "").toBe("");
    expect((start as HTMLButtonElement).disabled).toBe(false);
    await user.click(start);
    await waitFor(async () => {
      const [entry] = await (await openFamilyStorage()).list();
      expect(entry?.record).toMatchObject({ unitType: "primitive-mech", tons: 100, chassis: { cockpit: "primitive", armorType: "primitive" } });
    });
  });

  it("lists every spacecraft on the Aerospace page, the large craft first, with the aerospace fighter picked, and no conventional fighter", async () => {
    renderHome("?type=aero");
    const form = await screen.findByRole("form", { name: "Build a new one" });
    expect(screen.getByRole("link", { name: /AeroTech home/ }).getAttribute("href")).toBe(AERO_HOME);
    const kind = within(form).getByLabelText<HTMLSelectElement>("Kind");
    const ids = [...kind.options].map((o) => o.value);
    expect(ids.at(-1)).toBe("aerospace-fighter");
    expect(ids).not.toContain("conventional-fighter");
    expect(ids.indexOf("dropship")).toBeLessThan(ids.indexOf("small-craft"));
    expect(kind.value).toBe("aerospace-fighter");
  });

  it("offers the conventional fighter with the combat vehicles and builds it in the AeroTech editor's store", async () => {
    const user = userEvent.setup();
    renderHome("?type=vehicle");
    const form = await screen.findByRole("form", { name: "Build a new one" });
    await user.selectOptions(within(form).getByLabelText("Kind"), "conventional-fighter");
    // A fighter has no configuration or walking speed; it has a tonnage and a Safe Thrust.
    expect(within(form).queryByLabelText("Configuration")).toBeNull();
    expect(within(form).queryByLabelText("Walking MP")).toBeNull();
    await user.type(within(form).getByLabelText("Name"), "Leopard");
    const tons = within(form).getByLabelText("Tonnage");
    await user.clear(tons);
    // A tonnage of nothing builds nothing.
    await user.type(tons, "0");
    expect(within(form).getByRole<HTMLButtonElement>("button", { name: "Start building" }).disabled).toBe(true);
    await user.clear(tons);
    await user.type(tons, "30");
    await user.type(within(form).getByLabelText("Year"), "3060");
    await user.click(within(form).getByRole("button", { name: "Start building" }));
    await waitFor(async () => {
      const [entry] = await (await openAeroStorage()).list();
      expect(entry?.record).toMatchObject({ unitType: "conventional-fighter", tons: 30, editionId: "tw-tm-so", name: { chassis: "Leopard" }, rulesLevel: "standard" });
    });
    // Nothing went into the 'Mech list.
    expect(await (await openFamilyStorage()).list()).toHaveLength(0);
  });

  it("lists saved 'Mechs with tonnage and designer credit, duplicates, and deletes after a confirm", async () => {
    const user = userEvent.setup();
    const storage = await openFamilyStorage();
    await storage.save(
      saved("a", "TW-1", { source: { kind: "mordel", unitType: "bm", id: 5, designer: "", fetchedAt: "2026-01-01T00:00:00Z", original: null, values: {} } }),
    );
    await storage.save(saved("b", "TW-2"));
    renderHome();
    const row = (await screen.findByText("Test Walker TW-1")).closest("li");
    if (!row) throw new Error("no row");
    expect(within(row).getByText(/50 tons/)).toBeTruthy();
    expect(within(row).getByText("Designed by an unnamed designer on mordel.net")).toBeTruthy();
    expect(screen.getByText("Test Walker TW-2").closest("li")?.textContent).not.toContain("Designed by");
    expect(within(row).getByRole("link", { name: /^Open/ }).getAttribute("href")).toBe("/battletech/classic/editor?id=a");

    await user.click(within(row).getByRole("button", { name: /^Duplicate/ }));
    expect(await screen.findByText("Test Walker TW-1 (copy)")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("Copy saved.");
    expect(await storage.list()).toHaveLength(3);

    await user.click(within(row).getByRole("button", { name: /^Delete/ }));
    expect(screen.getByText("Delete Test Walker TW-1? This cannot be undone.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Keep" }));
    expect(await storage.list()).toHaveLength(3);
    await user.click(within(row).getByRole("button", { name: /^Delete/ }));
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(async () => {
      expect(await storage.list()).toHaveLength(2);
      // The store answers before the page has said so; wait for the message too.
      expect(screen.getByRole("status").textContent).toBe("Deleted.");
    });
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Your 'Mechs" }));
  });

  it("spells Battle Value 2 out once above the saved list, and only when a 'Mech is saved", async () => {
    renderHome();
    expect(await screen.findByText("No 'Mechs saved yet.")).toBeTruthy();
    expect(screen.queryByText("BV2 is Battle Value 2, the TechManual system.")).toBeNull();
    cleanup();
    await (await openFamilyStorage()).save(saved("a", "TW-1"));
    renderHome();
    expect(await screen.findByText("Test Walker TW-1")).toBeTruthy();
    expect(screen.getAllByText("BV2 is Battle Value 2, the TechManual system.")).toHaveLength(1);
  });

  it("shows the Fourth Edition tonnage total and limit badge on the saved list, apart from the Battle Value hint", async () => {
    await (await openFamilyStorage()).save(saved("a", "4E-1", { editionId: "fourth-edition" }));
    renderHome();
    const box = await screen.findByTestId("tonnage-limit");
    expect(box.textContent).toMatch(/p\. 38/);
    expect(box.textContent).toMatch(/Listed: 50 tons/);
  });

  it("lists a Fourth Edition 'Mech with no Battle Value figure and no label hint, since that book prints none", async () => {
    await (await openFamilyStorage()).save(saved("a", "4E-1", { editionId: "fourth-edition" }));
    renderHome();
    const row = (await screen.findByText("Test Walker 4E-1")).closest("li");
    if (!row) throw new Error("no row");
    expect(row.textContent).toMatch(/50 tons/);
    expect(row.textContent).not.toMatch(/BV\d|Battle Value/);
    expect(screen.queryByText(/is Battle Value \d/)).toBeNull();
  });

  it("takes one of the box's ready-made 'Mechs into Your 'Mechs as a design of this edition, under an id of its own", async () => {
    const user = userEvent.setup();
    renderHome();
    const select = await screen.findByLabelText<HTMLSelectElement>("Edition");
    await user.selectOptions(select, "fourth-edition");
    await user.click(await screen.findByRole("button", { name: "Add COM-2D Commando" }, { timeout: 5000 }));
    const status = await screen.findByRole("status");
    await waitFor(() => expect(status.textContent).toBe("Added Commando to your 'Mechs."));
    const mine = screen.getByRole("region", { name: "Your 'Mechs" });
    const row = (await within(mine).findByText("Commando COM-2D")).closest("li");
    expect(row?.textContent).toMatch(/25 tons/);
    expect(row?.textContent).toMatch(/OFFICIAL/);
    expect(row?.textContent).toMatch(/Built under BattleTech \(Fourth Edition\)/);
    const [entry] = await (await openFamilyStorage()).list();
    expect(entry?.record).toMatchObject({ editionId: "fourth-edition", name: { chassis: "Commando", model: "COM-2D" }, tons: 25 });
    // The design is offered under the id its sheet gives it: the record keeps an id of its own, so the list can be taken twice and each copy edited apart.
    expect(entry?.record?.id).not.toBe("fourth-edition-box-com-2d");
  });

  it.each(["total-warfare", "bcr-tm"])("lists the ready-made designs of %s only when a button asks for them, and hides them again", async (edition) => {
    const user = userEvent.setup();
    renderHome();
    await user.selectOptions(await screen.findByLabelText<HTMLSelectElement>("Edition"), edition);
    const show = await screen.findByRole("button", { name: "Show ready-made designs" });
    expect(show.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("button", { name: "Add PLG-1N Pillager" })).toBeNull();
    await user.click(show);
    expect(await screen.findByRole("button", { name: "Add PLG-1N Pillager" }, { timeout: 5000 })).toBeTruthy();
    const hide = screen.getByRole("button", { name: "Hide ready-made designs" });
    expect(hide.getAttribute("aria-expanded")).toBe("true");
    await user.click(hide);
    expect(screen.queryByRole("button", { name: "Add PLG-1N Pillager" })).toBeNull();
    // An older edition lists its designs unasked, so it has no such button.
    await user.selectOptions(screen.getByLabelText<HTMLSelectElement>("Edition"), "manual-1987");
    expect(screen.queryByRole("button", { name: "Show ready-made designs" })).toBeNull();
  });

  it.each(["manual-1987", "compendium-1990", "master-rules-1998"])("lists the magazines' designs on a page set straight to %s, which has no box of its own", async (edition) => {
    const user = userEvent.setup();
    renderHome();
    await user.selectOptions(await screen.findByLabelText<HTMLSelectElement>("Edition"), edition);
    expect(await screen.findByRole("button", { name: "Add PLG-1N Pillager" }, { timeout: 5000 })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add HdG-2B Hedgehog" })).toBeTruthy();
  });

  it("says \"at least\" in a configuration's list line whose Battle Value leaves an item out, and not in one that is whole", async () => {
    const user = userEvent.setup();
    const odd = { id: "odd", equipmentId: "no-such-item", name: "Frobnicator", techBase: "clan" as const, location: "CT" as const, slot: null };
    const chassis = gladiator();
    await (await openFamilyStorage()).saveOmni({ ...chassis, configurations: chassis.configurations.map((c) => (c.id === "a" ? { ...c, mounts: [...c.mounts, odd] } : c)) });
    renderHome();
    await user.click(await screen.findByRole("button", { name: "Configurations of Gladiator" }));
    const list = await screen.findByRole("list", { name: "Configurations of Gladiator" });
    const lineOf = (title: string) => within(list).getByText(title).closest("li")?.textContent ?? "";
    await waitFor(() => {
      expect(lineOf("Gladiator Prime")).toMatch(/BV2 [\d,]+, [\d,.]+ C-bills/);
    });
    expect(lineOf("Gladiator A")).toMatch(/BV2 at least [\d,]+, [\d,.]+ C-bills/);
  });

  it("lists a saved OmniMech once, opens its configurations with their figures, and builds one from the form", async () => {
    const user = userEvent.setup();
    await (await openFamilyStorage()).saveOmni(gladiator());
    renderHome();
    expect(await screen.findByText(/OmniMech, 95 tons, 2 configurations/)).toBeTruthy();
    expect(screen.queryByText("Gladiator A")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Configurations of Gladiator" }));
    const list = await screen.findByRole("list", { name: "Configurations of Gladiator" });
    await waitFor(() => {
      expect(within(list).getAllByText(/BV2 [\d,]+, [\d,.]+ C-bills/)).toHaveLength(2);
    });
    expect(within(list).getByRole("link", { name: "Open Gladiator A" }).getAttribute("href")).toBe("/battletech/classic/editor?id=gladiator&c=a");
    const form = screen.getByRole("form", { name: "Build a new one" });
    await user.selectOptions(within(form).getByLabelText("Type"), "omnimech");
    expect([...within(form).getByLabelText<HTMLSelectElement>("Configuration").options].map((o) => o.text)).toEqual(["Biped", "Quad"]); // no Land-Air 'Mech or tripod at Standard level
    await user.type(within(form).getByLabelText("Name"), "Falcon");
    await user.type(within(form).getByLabelText("Year"), "3060");
    await user.click(within(form).getByRole("button", { name: "Start building" }));
    await waitFor(async () => {
      const made = (await (await openFamilyStorage()).list()).find((e) => e.chassis?.name.chassis === "Falcon");
      expect(made?.chassis?.configurations.map((c) => c.code)).toEqual(["Prime"]);
    });
  });

  it("needs a year above Introductory and says so, and a typed year picks its era by the tech base without asking", async () => {
    const user = userEvent.setup();
    renderHome();
    const form = await screen.findByRole("form", { name: "Build a new one" });
    await user.type(within(form).getByLabelText("Name"), "Hawk");
    const start = () => within(form).getByRole<HTMLButtonElement>("button", { name: "Start building" });
    expect(start().disabled).toBe(true);
    expect(within(form).getByText(/A year is needed at Standard rules/)).toBeTruthy();
    const year = within(form).getByLabelText("Year");
    const era = within(form).getByLabelText<HTMLSelectElement>("Era");
    await user.type(year, "3025");
    expect(era.value).toBe("late-succession-war-renaissance"); // 3025 is in two eras; Inner Sphere, the first tech base, takes the main one
    // The button stays off until the page's storage has opened; wait for it as a player would.
    await waitFor(() => expect(start().disabled).toBe(false));
    expect(era.title).toBe("Late Succession War - Renaissance (3020-3049)");
    await user.clear(year);
    await user.type(year, "2900");
    expect(era.value).toBe("early-succession-war");
    const bases = () => [...within(form).getByLabelText<HTMLSelectElement>("Tech base").options].map((o) => o.text);
    await user.selectOptions(era, "clan-golden-years");
    expect(bases()).toContain("Clan");
    await user.selectOptions(era, "early-succession-war");
    expect(bases()).not.toContain("Clan");
  });

  it("fills the year with the middle of a chosen era, and keeps a year already inside it", async () => {
    const user = userEvent.setup();
    renderHome();
    const form = await screen.findByRole("form", { name: "Build a new one" });
    const year = within(form).getByLabelText<HTMLInputElement>("Year");
    const era = within(form).getByLabelText<HTMLSelectElement>("Era");
    await user.selectOptions(era, "age-of-war");
    expect(year.value).toBe("2288"); // the middle of 2005-2570
    await user.clear(year);
    await user.type(year, "2500");
    await user.selectOptions(era, "age-of-war");
    expect(year.value).toBe("2500");
  });

  it("cancels a delete on Escape and returns focus to its button; focus goes to the empty line after the last delete", async () => {
    const user = userEvent.setup();
    await (await openFamilyStorage()).save(saved("a", "TW-1"));
    renderHome();
    const open = await screen.findByRole("button", { name: "Delete Test Walker TW-1" });
    await user.click(open);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Keep" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("group", { name: "Confirm delete" })).toBeNull();
    expect(document.activeElement).toBe(open);
    await user.click(open);
    await user.click(screen.getByRole("button", { name: "Delete" }));
    const empty = await screen.findByText("No 'Mechs saved yet.");
    await waitFor(() => {
      expect(document.activeElement).toBe(empty);
    });
  });

  it("lists an unreadable entry as such, with only Delete", async () => {
    await (await openStore("battletech")).set("mech:broken", { record: { schema: 99 } });
    renderHome();
    const row = (await screen.findByText(/cannot be read/i)).closest("li");
    if (!row) throw new Error("no row");
    expect(within(row).getAllByRole("button").map((b) => b.textContent)).toEqual(["Delete"]);
    expect(within(row).queryByRole("link")).toBeNull();
  });

  it("imports a 'Mech file, giving a repeated id a new one, and refuses what is not a usable file", async () => {
    const user = userEvent.setup();
    const storage = await openFamilyStorage();
    await storage.save(saved("a", "TW-1"));
    renderHome();
    const input = await screen.findByLabelText<HTMLInputElement>("Import a file");
    // The input stays disabled until the page's storage is open.
    await waitFor(() => {
      expect(input.disabled).toBe(false);
    }, { timeout: 10_000 });
    const file = (text: string) => new File([text], "x.json", { type: "application/json" });
    const refused: [File, string][] = [
      [file("not json at all"), "That file is not a 'Mech file."],
      [file("x".repeat(1024 * 1024 + 1)), "That file is too large to be a 'Mech file."],
      [file(JSON.stringify({ app: "other" })), "This file was not made by Salvage Rights."],
    ];
    for (const [chosen, message] of refused) {
      await user.upload(input, chosen);
      await waitFor(() => {
        expect(screen.getByRole("alert").textContent).toBe(message);
      });
      expect(await storage.list()).toHaveLength(1);
    }

    await user.upload(input, file(JSON.stringify(toMechFile(saved("a", "TW-1")))));
    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toBe("'Mech imported.");
    });
    expect(screen.getByRole("alert").textContent).toBe("");
    const ids = (await storage.list()).map((e) => e.id);
    expect(new Set(ids).size).toBe(2);
  });

  describe("says what Master Rules (1998) lacks of what a file brings in, as the Mordel import does (plan 1998, task 13)", () => {
    /** A 1998 'Mech carrying a Rotary AC/5, which no list of that edition holds. */
    const rotary = (id: string, model: string) => {
      const record = saved(id, model, { editionId: "master-rules-1998", year: null });
      return { ...record, mounts: [...record.mounts, mount(`${id}-rac`, "rotary-ac-5-is", "RT", null)] };
    };
    const upload = async (value: unknown) => {
      const user = userEvent.setup();
      renderHome();
      const input = await screen.findByLabelText<HTMLInputElement>("Import a file");
      await waitFor(() => {
        expect(input.disabled).toBe(false);
      }, { timeout: 10_000 });
      await user.upload(input, new File([JSON.stringify(value)], "x.json", { type: "application/json" }));
    };
    const LACK = "Not in Master Rules (1998): Rotary AC/5.";

    it("a 'Mech file", async () => {
      await upload(toMechFile(rotary("r", "RAC-1")));
      await waitFor(() => {
        expect(screen.getByRole("status").textContent).toBe(`'Mech imported. ${LACK}`);
      });
    });

    it("a file of Jeff's BattleTech Tools, every design in it", async () => {
      await upload([jbtSave(), { ...jbtSave(), model: "TW-2", jumpSpeed: 5 }, { ...jbtSave(), model: "TW-3", tonnage: 0 }]);
      await waitFor(() => {
        const said = screen.getByRole("status").textContent;
        expect(said).toContain("2 designs imported from Jeff's BattleTech Tools. Its files give no year, so set each design's year in the editor.");
        expect(said).toContain("Test Walker TW-2: The file gives the design a Jumping MP of 5 but places no jump jets.");
        expect(said).toContain("Test Walker TW-3: Not imported.");
        expect(said).not.toContain("TW-1");
      });
      expect(await (await openFamilyStorage()).list()).toHaveLength(2);
    });

    it("an OmniMech file, each lack once", async () => {
      await upload(toOmniFile(splitRecord(rotary("o", "RAC-O"), [], () => "prime")));
      await waitFor(() => {
        expect(screen.getByRole("status").textContent).toBe(`OmniMech imported. ${LACK}`);
      });
    });

    it("a library file, naming each design that lacks something and leaving out the ones that lack nothing", async () => {
      const plain = saved("p", "TW-1");
      await upload(toLibraryFile([{ id: "r", kind: "mech", game: "classic", record: rotary("r", "RAC-1") }, { id: "p", kind: "mech", game: "classic", record: plain }]));
      await waitFor(() => {
        expect(screen.getByRole("status").textContent).toMatch(/^2 designs imported\. .*RAC-1: Not in Master Rules \(1998\): Rotary AC\/5\.$/);
      });
      expect(screen.getByRole("status").textContent).not.toMatch(/TW-1:/);
    });
  });

  it("imports a 'Mech file saved under Master Rules, Revised with no year, no era and a level its ladder has, whatever the file carries", async () => {
    const user = userEvent.setup();
    const storage = await openFamilyStorage();
    renderHome();
    const input = await screen.findByLabelText<HTMLInputElement>("Import a file");
    await waitFor(() => {
      expect(input.disabled).toBe(false);
    }, { timeout: 10_000 });
    const record = saved("m", "MR-1", { editionId: "master-rules-revised", year: 3025, era: "star-league", rulesLevel: "advanced" });
    await user.upload(input, new File([JSON.stringify(toMechFile(record))], "x.json", { type: "application/json" }));
    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toBe("'Mech imported.");
    });
    const [entry] = await storage.list();
    // The file said Advanced, which the edition's ladder lacks (Level Two, Level Three, then the levels above the books), so it reads as the next one up, Level Three.
    expect(entry?.record).toMatchObject({ editionId: "master-rules-revised", year: null, rulesLevel: "experimental" });
    expect(entry?.record?.era).toBeUndefined();
  });

  it("exports the record as a file named from its name", async () => {
    const user = userEvent.setup();
    await (await openFamilyStorage()).save(bipedRecord({ id: "a", name: { chassis: "Test Walker", model: "TW-1/b" } }));
    let blob: Blob | undefined;
    vi.stubGlobal("URL", {
      createObjectURL: (b: Blob) => {
        blob = b;
        return "blob:test";
      },
      revokeObjectURL: vi.fn(),
    });
    const names: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      names.push(this.download);
    });
    renderHome();
    await user.click(await screen.findByRole("button", { name: /^Export Test Walker/ }));
    expect(names).toEqual(["Test-Walker-TW-1-b.mech.json"]);
    expect(JSON.parse((await blob?.text()) ?? "null")).toEqual(toMechFile(bipedRecord({ id: "a", name: { chassis: "Test Walker", model: "TW-1/b" } })));
    expect(screen.getByRole("status").textContent).toBe("Export started.");
  });

  it("warns when the browser will not keep data, and shows a failed save in the alert region", async () => {
    const user = userEvent.setup();
    control.persistent = false;
    await (await openFamilyStorage()).save(saved("a", "TW-1"));
    renderHome();
    expect(await screen.findByText("This browser is not letting us save. Your 'Mechs last until you close this tab.")).toBeTruthy();
    control.failSave = true;
    await user.click(await screen.findByRole("button", { name: /^Duplicate/ }));
    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toBe("We could not save that on this device.");
    });
  });
});

describe("Classic BattleTech home under Master Rules, Revised", () => {
  const pickEdition = async (user: ReturnType<typeof userEvent.setup>) => {
    renderHome();
    await user.selectOptions(await screen.findByLabelText("Edition"), "master-rules-revised");
    return screen.findByRole("form", { name: "Build a new one" });
  };
  const optionTexts = (select: HTMLElement) => [...(select as HTMLSelectElement).options].map((o) => o.text);

  it("offers only the BattleMech and the OmniMech, Inner Sphere and Clan, weights 20 to 100, the edition's own levels, and no year or era", async () => {
    const user = userEvent.setup();
    const form = await pickEdition(user);
    const type = within(form).getByLabelText<HTMLSelectElement>("Type");
    expect(optionTexts(type)).toEqual(["BattleMech", "OmniMech"]);
    expect(optionTexts(within(form).getByLabelText("Tech base"))).toEqual(["Inner Sphere", "Clan"]);
    const tons = optionTexts(within(form).getByLabelText("Tonnage"));
    expect([tons[0], tons.at(-1), tons.length]).toEqual(["20 tons", "100 tons", 17]);
    expect(optionTexts(within(form).getByLabelText("Configuration"))).toEqual(["Biped", "Quad"]);
    for (const label of ["Year", "Era"]) expect(within(form).queryByLabelText(label), label).toBeNull();
    expect(optionTexts(within(form).getByLabelText("Rules level"))).toEqual(["Level Two", "Level Three", "Licensed non-canon", "Fan-made", "Unlimited"]);
    expect(within(form).queryByText(/year/i)).toBeNull();
    // The current editions keep every one of them.
    await user.selectOptions(screen.getByLabelText("Edition"), "total-warfare");
    for (const label of ["Rules level", "Year", "Era"]) expect(within(form).getByLabelText(label), label).toBeTruthy();
  });

  it("offers the seven vehicle types on the vehicle page, and the ProtoMech, battle armor and infantry forms on theirs", async () => {
    const user = userEvent.setup();
    renderHome("?type=vehicle");
    await user.selectOptions(await screen.findByLabelText("Edition"), "master-rules-revised");
    const vehicles = await screen.findByRole("form", { name: "Build a new one" });
    expect(optionTexts(within(vehicles).getByLabelText("Kind"))).toEqual(["Tracked", "Wheeled", "Hover", "VTOL", "Naval (displacement hull)", "Naval (hydrofoil)", "Naval (submarine)"]);
    expect(within(vehicles).queryByLabelText("Type")).toBeNull();
    cleanup();
    for (const type of ["protomech", "battle-armor", "infantry"]) {
      renderHome(`?type=${type}`);
      await user.selectOptions(await screen.findByLabelText("Edition"), "master-rules-revised");
      expect(await screen.findByRole("form", { name: "Build a new one" }), type).toBeTruthy();
      cleanup();
    }
  });

  it("cites the book under Type, not TechManual: construction p. 115 for a BattleMech and p. 129 for an OmniMech", async () => {
    const user = userEvent.setup();
    const form = await pickEdition(user);
    const type = within(form).getByLabelText<HTMLSelectElement>("Type");
    const note = () => document.getElementById(type.getAttribute("aria-describedby") ?? "")?.textContent ?? "";
    expect(note()).toMatch(/BattleTech Master Rules, Revised Edition \(FanPro\), p\. 115\.$/);
    expect(note()).not.toContain("TechManual");
    await user.selectOptions(type, "omnimech");
    expect(note()).toMatch(/BattleTech Master Rules, Revised Edition \(FanPro\), p\. 129\.$/);
    await user.selectOptions(screen.getByLabelText("Edition"), "total-warfare");
    await user.selectOptions(within(form).getByLabelText("Type"), "mech");
    expect(note()).toMatch(/TechManual \(Catalyst Game Labs\), p\. 44\.$/);
  });

  it("starts a 'Mech with the edition at Level Two, no year and no era, whatever level the form held before", async () => {
    const user = userEvent.setup();
    renderHome();
    const form = await screen.findByRole("form", { name: "Build a new one" });
    await user.selectOptions(within(form).getByLabelText("Rules level"), "experimental");
    await user.selectOptions(screen.getByLabelText("Edition"), "master-rules-revised");
    await user.type(within(form).getByLabelText("Name"), "Digger");
    await user.selectOptions(within(form).getByLabelText("Tech base"), "clan");
    await user.selectOptions(within(form).getByLabelText("Tonnage"), "50");
    expect(within(form).getByRole<HTMLButtonElement>("button", { name: "Start building" }).disabled).toBe(false);
    await user.click(within(form).getByRole("button", { name: "Start building" }));
    await waitFor(async () => {
      const [entry] = await (await openFamilyStorage()).list();
      expect(entry?.record).toMatchObject({ editionId: "master-rules-revised", rulesLevel: "standard", techBase: "clan", tons: 50, year: null, name: { chassis: "Digger" } });
      expect(entry?.record?.era).toBeUndefined();
    });
  });

  it("starts an OmniMech chassis under the edition the same way", async () => {
    const user = userEvent.setup();
    const form = await pickEdition(user);
    await user.selectOptions(within(form).getByLabelText("Type"), "omnimech");
    await user.type(within(form).getByLabelText("Name"), "Pod");
    await user.click(within(form).getByRole("button", { name: "Start building" }));
    await waitFor(async () => {
      const [entry] = await (await openFamilyStorage()).list();
      expect(entry?.chassis).toMatchObject({ editionId: "master-rules-revised", rulesLevel: "standard", year: null });
      expect(entry?.chassis?.era).toBeUndefined();
    });
  });

  it("keeps the edition picked after a reload and still offers the form as the edition has it", async () => {
    const user = userEvent.setup();
    await pickEdition(user);
    await waitFor(async () => {
      expect(await rawEdition()).toBe("master-rules-revised");
    });
    cleanup();
    renderHome();
    await waitFor(() => {
      expect(screen.getByLabelText<HTMLSelectElement>("Edition").value).toBe("master-rules-revised");
    });
    expect(optionTexts(screen.getByLabelText("Rules level"))).toEqual(["Level Two", "Level Three", "Licensed non-canon", "Fan-made", "Unlimited"]);
    expect(screen.getByText("Play and construction: BattleTech Master Rules, Revised Edition (FanPro), FanPro 35000, errata 1 October 2004.")).toBeTruthy();
    expect(screen.queryByText(/Construction: BattleTech Master Rules/)).toBeNull();
    expect(screen.queryByText(/Both editions build from the TechManual/)).toBeNull();
  });
});

describe("Classic BattleTech home: copy to another edition", () => {
  const unit = (id: string, patch: Partial<ReturnType<typeof bipedRecord>> = {}) =>
    saved(id, "TW-1", { editionId: "total-warfare", mounts: [{ id: "m", equipmentId: "light-ppc-is", name: "Light PPC", techBase: "inner-sphere", location: "RA", slot: 0 }], ...patch });

  it("opens a labelled dialog with focus on the edition list, offers the other editions, names what the edition lacks, and closes on Escape with focus back on the button", async () => {
    const user = userEvent.setup();
    await (await openFamilyStorage()).save(unit("a"));
    renderHome();
    const button = await screen.findByRole("button", { name: "Copy to another edition: Test Walker TW-1" });
    await user.click(button);
    const dialog = await screen.findByRole("dialog", { name: "Copy Test Walker TW-1 to another edition" });
    const select = within(dialog).getByLabelText<HTMLSelectElement>("Copy to");
    expect(document.activeElement).toBe(select);
    expect([...select.options].map((o) => o.text)).toEqual(["Core Rulebook (BCR) / TechManual", "Master Rules, Revised", "Master Rules (1998)", "BattleTech (Fourth Edition)", "Rules of Warfare (1995)", "BattleTech (Third Edition)", "The BattleTech Compendium", "The BattleTech Manual: The Rules of Warfare", "BattleTech (Second Edition)", "Battledroids"]);
    expect(within(dialog).getByText("Core Rulebook (BCR) / TechManual has everything this unit uses. The rules check may still find rules that book sets differently.")).toBeTruthy();
    await user.selectOptions(select, "master-rules-revised");
    const lacks = within(dialog).getByRole("list", { name: "What Master Rules, Revised does not have" });
    expect(within(lacks).getByText("Light PPC")).toBeTruthy();
    expect(within(lacks).getAllByRole("listitem").find((li) => li.textContent?.startsWith("Light PPC"))?.textContent).toBe("Light PPC");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(button);
    expect(await (await openFamilyStorage()).list()).toHaveLength(1);
  });

  it("tells the player when the equipment list cannot be loaded, and opens no dialog", async () => {
    const user = userEvent.setup();
    await (await openFamilyStorage()).save(unit("a"));
    renderHome();
    const button = await screen.findByRole("button", { name: "Copy to another edition: Test Walker TW-1" });
    control.failCatalog = true;
    await user.click(button);
    expect((await screen.findByRole("alert")).textContent).toBe("We could not load the equipment list, so the copy cannot be made. Try again.");
    expect(screen.queryByRole("dialog")).toBeNull();
    control.failCatalog = false;
    await user.click(button);
    expect(await screen.findByRole("dialog")).toBeTruthy();
  });

  it("tells the player when the copy cannot be saved, saves nothing and leaves the original", async () => {
    const user = userEvent.setup();
    const storage = await openFamilyStorage();
    await storage.save(unit("a"));
    renderHome();
    await user.click(await screen.findByRole("button", { name: "Copy to another edition: Test Walker TW-1" }));
    const dialog = await screen.findByRole("dialog");
    await user.selectOptions(within(dialog).getByLabelText("Copy to"), "master-rules-revised");
    control.failSave = true;
    await user.click(within(dialog).getByRole("button", { name: "Make the copy" }));
    expect((await screen.findByRole("alert")).textContent).toBe("We could not save that on this device.");
    expect(await storage.list()).toHaveLength(1);
  });

  it("makes the copy under the chosen edition on confirm, keeping what the edition lacks, and leaves the original alone", async () => {
    const user = userEvent.setup();
    const storage = await openFamilyStorage();
    await storage.save(unit("a"));
    renderHome();
    await user.click(await screen.findByRole("button", { name: "Copy to another edition: Test Walker TW-1" }));
    const dialog = await screen.findByRole("dialog");
    await user.selectOptions(within(dialog).getByLabelText("Copy to"), "master-rules-revised");
    await user.click(within(dialog).getByRole("button", { name: "Make the copy" }));
    await waitFor(async () => {
      expect(await storage.list()).toHaveLength(2);
    });
    const records = (await storage.list()).flatMap((e) => (e.record ? [e.record] : []));
    const copy = records.find((r) => r.id !== "a");
    // The Light PPC is on no list of the edition, so the copy is at the level its lists open at.
    expect(copy).toMatchObject({ editionId: "master-rules-revised", rulesLevel: "unlimited", year: null, name: { model: "TW-1 (copy)" } });
    expect(copy?.mounts.map((m) => m.equipmentId)).toEqual(["light-ppc-is"]);
    expect(records.find((r) => r.id === "a")?.editionId).toBe("total-warfare");
  });

  it("opens the copy's editor with notes that say it is a copy and what the edition lacks, as an import does", async () => {
    const user = userEvent.setup();
    await (await openFamilyStorage()).save(unit("a"));
    const Probe = () => <output aria-label="state">{JSON.stringify(useLocation().state)}</output>;
    render(
      <MemoryRouter initialEntries={["/battletech/classic/home"]}>
        <Routes>
          <Route path="/battletech/classic/home" element={<HomePage />} />
          <Route path="*" element={<Probe />} />
        </Routes>
      </MemoryRouter>,
    );
    await user.click(await screen.findByRole("button", { name: "Copy to another edition: Test Walker TW-1" }));
    const dialog = await screen.findByRole("dialog");
    await user.selectOptions(within(dialog).getByLabelText("Copy to"), "master-rules-revised");
    await user.click(within(dialog).getByRole("button", { name: "Make the copy" }));
    const state = JSON.parse((await screen.findByLabelText("state")).textContent ?? "null") as { notes: string[]; notesTitle: string; copied: boolean };
    expect(state.copied).toBe(true);
    expect(state.notesTitle).toBe("Copy notes");
    expect(state.notes[0]).toBe("Copied from Total Warfare / TechManual.");
    expect(state.notes.some((n) => n.startsWith("Not in Master Rules, Revised: Light PPC."))).toBe(true);
  });

  it("is offered for an OmniMech chassis too, and copies it with its configurations", async () => {
    const user = userEvent.setup();
    const storage = await openFamilyStorage();
    const chassis = splitRecord({ ...unit("o"), unitType: "omnimech" }, [], () => "cfg-1");
    await storage.saveOmni(chassis);
    renderHome();
    await user.click(await screen.findByRole("button", { name: "Copy to another edition: Test Walker" }));
    const dialog = await screen.findByRole("dialog");
    await user.selectOptions(within(dialog).getByLabelText("Copy to"), "master-rules-revised");
    await user.click(within(dialog).getByRole("button", { name: "Make the copy" }));
    await waitFor(async () => {
      expect(await storage.list()).toHaveLength(2);
    });
    const copy = (await storage.list()).flatMap((e) => (e.chassis ? [e.chassis] : [])).find((c) => c.id !== "o");
    expect(copy).toMatchObject({ editionId: "master-rules-revised", primaryId: "cfg-1" });
    expect(copy?.configurations).toHaveLength(1);
  });
});
