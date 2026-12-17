import "fake-indexeddb/auto";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_EDITION } from "../../data/editions";
import { loadCatalog } from "../../rules/catalog";
import { BASE } from "../../rules/omni-core";
import { quirkOf } from "../../rules/quirks";
import { hephaestusChassis, hephaestusPrime } from "../../rules/vehicle/fixtures";
import { newVehicleChassis, vehicleOmni } from "../../rules/vehicle/omni";
import { teamSampleRecordOf } from "../../rules/team-samples";
import { newVehicleRecord } from "../../rules/vehicle/vehicle";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";
import VehicleSheet, { notesSetting } from "./VehicleSheet";
import VehicleSheetPage from "./VehicleSheetPage";
import { VEHICLE_SHEET } from "./routes";
import { openVehicleStorage } from "./storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const catalog = await loadCatalog();
const chassis = () => hephaestusChassis(catalog, () => "prime");
const sheetOf = (configuration: string, source = chassis()) => {
  const record = vehicleOmni.resolve(source, configuration);
  if (!record) throw new Error("no such configuration");
  return render(<VehicleSheet record={record} catalog={catalog} />);
};
const text = (label: string): string | undefined => {
  const term = screen.queryByText(label, { selector: "dt" });
  return term?.nextElementSibling?.textContent ?? undefined;
};

describe("the sheet of a Second Edition vehicle", () => {
  it("prints no price, because neither of its books has a price list", () => {
    const record = newVehicleRecord({ editionId: "second-edition", motive: "tracked", tons: 60, cruise: 3, year: null, rulesLevel: "standard" });
    render(<VehicleSheet record={record} catalog={catalog} />);
    expect(text("Cost")).toBe("not printed");
    expect(screen.queryByText(/C-bills/)).toBeNull();
    // The book prints no Battle Value either: the sheet has no row for one.
    expect(screen.queryByText(/Battle Value/)).toBeNull();
    expect(screen.queryByText(/^BV\d/)).toBeNull();
  });
});

describe("the sheet of an OmniVehicle configuration (TechManual p. 109)", () => {
  it("is titled with the chassis and the configuration: Hephaestus Prime", () => {
    sheetOf("prime");
    expect(screen.getByRole("img", { name: "Hephaestus Prime record sheet" })).toBeTruthy();
  });

  it("gives the configuration's Battle Value and cost as any vehicle's", () => {
    sheetOf("prime");
    expect(text("BV2")).toBe("777");
    expect(text("Cost")).toBe("1,995,000 C-bills");
  });

  it("names the engine as the engine table does, not by its id, and words its footer note plainly", () => {
    const { container } = render(<VehicleSheet record={hephaestusPrime()} catalog={catalog} />);
    expect(text("Engine")).toMatch(/^Standard Fusion, rating /);
    // The footer wraps over lines of the drawing, so its words are read from the drawing's lines joined.
    const drawn = [...container.querySelectorAll("svg text")].map((t) => t.textContent).join(" ");
    expect(drawn).toContain("(Catalyst Game Labs): combat vehicle construction.");
  });

  it("shades the fixed items of the inventory and says what the shade is, in one line", () => {
    const { container } = sheetOf("prime");
    expect(container.querySelectorAll("svg [data-fixed]")).toHaveLength(2); // the active probe and the cargo space
    expect(screen.getByText("Shaded lines are fixed in the base (our own aid, not on the published sheet).")).toBeTruthy();
  });

  it("notes that a ground OmniVehicle may carry mechanized battle armor, and a VTOL's does not (TechManual p. 20)", () => {
    sheetOf("prime");
    expect(screen.getAllByText(/mechanized battle armor/).length).toBeGreaterThan(0);
    cleanup();
    const vtol = newVehicleChassis({ chassis: "Wasp", motive: "vtol", tons: 20, cruise: 6, year: 3060 }, "total-warfare", "w", () => "p");
    sheetOf("p", vtol);
    expect(screen.queryByText(/mechanized battle armor/)).toBeNull();
  });
});

describe("the sheet of the base", () => {
  it("prints its pod space where the Battle Value goes, and no Battle Value", () => {
    sheetOf(BASE);
    expect(screen.getByRole("img", { name: "Hephaestus Base record sheet" })).toBeTruthy();
    expect(text("Pod space")).toBe("6 tons (turret 5 tons), 8 items");
    expect(text("BV2")).toBeUndefined();
  });

  it("lists no pods: only the probe and the cargo space", () => {
    sheetOf(BASE);
    const table = screen.getByRole("table", { name: "Weapons and equipment inventory" });
    const names = within(table).getAllByRole("row").slice(1).map((row) => within(row).getAllByRole("cell")[1]?.textContent);
    expect(names).toEqual(["active-probe-clan", "cargo-standard-clan (4 tons)"]); // the fixture names its items by their rows
  });

  it("says its pod space without a turret as tons and items alone", () => {
    const plain = newVehicleChassis({ chassis: "Open", motive: "tracked", tons: 40, cruise: 4, year: 3060 }, "total-warfare", "o", () => "p");
    sheetOf(BASE, plain);
    expect(text("Pod space")).toMatch(/^\d+(\.\d+)? tons, \d+ items$/);
  });
});

describe("the sheet page for a saved chassis", () => {
  const open = (search: string) => {
    const router = createMemoryRouter([{ path: VEHICLE_SHEET, element: <VehicleSheetPage /> }], { initialEntries: [`${VEHICLE_SHEET}${search}`] });
    render(<RouterProvider router={router} />);
  };
  it("shows the configuration the address names, and the Primary where it names none", async () => {
    await (await openVehicleStorage()).saveChassis(chassis());
    open("?id=heph&c=base");
    expect(await screen.findByRole("heading", { level: 1, name: "Hephaestus Base record sheet" })).toBeTruthy();
    cleanup();
    open("?id=heph");
    expect(await screen.findByRole("heading", { level: 1, name: "Hephaestus Prime record sheet" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Edit" }).getAttribute("href")).toBe("/battletech/classic/vehicle-editor?id=heph&c=prime");
  });

  it("still prints a plain vehicle", async () => {
    await (await openVehicleStorage()).save({ ...vehicleOmni.resolve(chassis(), "prime")!, id: "plain", omni: undefined });
    open("?id=plain");
    await waitFor(() => expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Hephaestus Prime record sheet"));
  });
});

describe("design quirks on the vehicle sheet", () => {
  const quirked = () => {
    const record = hephaestusPrime();
    record.quirks = [{ id: "easy_maintain" }];
    const laser = record.mounts.find((m) => m.id === "l1");
    if (laser) laser.quirks = ["imp_cooling"];
    return record;
  };
  const cells = () => {
    const table = screen.getByRole("table", { name: "Weapons and equipment inventory" });
    return within(table).getAllByRole("row").slice(1).map((row) => within(row).getAllByRole("cell").map((c) => c.textContent));
  };

  it("names them under the subtitle and in the text copy, and changes nothing while quirks in play is off", () => {
    const { container } = render(<VehicleSheet record={quirked()} catalog={catalog} />);
    const line = "Easy to Maintain; Improved Cooling Jacket (medium-pulse-laser-clan, Turret)";
    expect([...container.querySelectorAll("svg [data-quirks] text")].map((t) => t.textContent)).toEqual([`Quirks: ${line}`]);
    expect(text("Quirks")).toBe(line);
    expect(cells().filter((c) => c[1] === "medium-pulse-laser-clan").map((c) => [c[0], c[3]])).toEqual([["2", "4"]]);
    expect(container.querySelector(".bt-quirkpage")).toBeNull();
  });

  it("shows the quirked weapon apart with its adjusted heat, the key and the effects page while it is on", () => {
    const { container } = render(<VehicleSheet record={quirked()} catalog={catalog} quirksInPlay />);
    expect(cells().filter((c) => c[1] === "medium-pulse-laser-clan").map((c) => [c[0], c[3]])).toEqual([["1", "3*"], ["1", "4"]]);
    expect([...container.querySelectorAll("svg text")].map((t) => t.textContent)).toContain("* adjusted for a quirk");
    expect(container.querySelector(".bt-quirkpage")?.textContent).toContain(quirkOf("imp_cooling", "weapon", undefined)?.effect);
  });

  // The frames' tabs start 213 units down.
  it("keeps two quirk lines apart and clear of the frame tabs, raising the subtitle to make the room", () => {
    const record = quirked();
    record.quirks = ["easy_maintain", "easy_pilot", "imp_com", "stable", "imp_sensors", "cramped_cockpit", "bad_rep_is", "difficult_maintain", "poor_life_support", "prototype"].map((id) => ({ id }));
    const { container } = render(<VehicleSheet record={record} catalog={catalog} />);
    expect([...container.querySelectorAll("svg [data-quirks] text")].map((t) => t.getAttribute("y"))).toEqual(["187", "209"]);
    const subtitle = () => screen.getByText(/^Combat vehicle record sheet \(/).getAttribute("y");
    expect(subtitle()).toBe("164");
    cleanup();
    render(<VehicleSheet record={hephaestusPrime()} catalog={catalog} />);
    expect(subtitle()).toBe("170");
  });

  it("offers quirks in play on the page only for a unit that has quirks, off at first and remembered", async () => {
    localStorage.clear();
    const store = await openVehicleStorage();
    await store.save(quirked());
    const open = () => {
      const router = createMemoryRouter([{ path: VEHICLE_SHEET, element: <VehicleSheetPage /> }], { initialEntries: [`${VEHICLE_SHEET}?id=heph`] });
      return render(<RouterProvider router={router} />);
    };
    const first = open();
    const box = await screen.findByRole("checkbox", { name: "Quirks in play" });
    expect((box as HTMLInputElement).checked).toBe(false);
    expect(first.container.textContent).toContain("Prints on one page");
    fireEvent.click(box);
    expect(first.container.querySelector(".bt-quirkpage")).toBeTruthy();
    expect(first.container.textContent).toContain("Prints on two or more pages");
    expect(localStorage.getItem("bt-quirks-in-play")).toBe("on");
    cleanup();
    open();
    expect(((await screen.findByRole("checkbox", { name: "Quirks in play" })) as HTMLInputElement).checked).toBe(true);
    cleanup();
    await store.save(hephaestusPrime());
    open();
    await screen.findByRole("heading", { level: 1 });
    expect(screen.queryByRole("checkbox", { name: "Quirks in play" })).toBeNull();
    localStorage.clear();
  });
});

describe("the notes of a vehicle sheet", () => {
  // About one line of the notes frame at the usual type.
  const line = "Change mode only on the ground and only at the end of a turn in which the vehicle neither moved nor fired a weapon.";
  const notes = (count: number): string[] => Array.from({ length: count }, (_, i) => `${String(i + 1)}. ${line}`);

  it("are set in the usual type, in the frame as it is, while six lines hold them", () => {
    const set = notesSetting(notes(6), 14);
    expect(set).toMatchObject({ size: 24, lift: 0 });
    expect(set.lines).toHaveLength(6);
  });

  it("make their frame taller, into the lines the inventory does not use, before any line is set smaller or left out", () => {
    // Five inventory lines leave nine unused, 38 units each: three more note lines of 28 units fit there.
    const set = notesSetting(notes(9), 5);
    expect(set).toMatchObject({ size: 24, pitch: 28, lift: 3 * 28 });
    expect(set.lines).toHaveLength(9);
  });

  it("are set in the sheet's smallest type where the inventory has no line to spare, and lose a line only when that does not hold them either", () => {
    const small = notesSetting(notes(7), 14);
    expect(small).toMatchObject({ size: 20, lift: 0 });
    expect(small.lines.length).toBeGreaterThanOrEqual(7);
    expect(small.lines.join(" ")).toContain("7. Change mode");
    const full = notesSetting(notes(30), 14);
    expect(full).toMatchObject({ size: 20, lift: 0 });
    expect(full.lines).toHaveLength(7);
  });

  it("print every line of a team sample with long notes inside the notes frame", () => {
    for (const id of ["team-bartizan-btz-1-vtol", "team-moat-dvb-1-hydrofoil", "team-barbican-brb-1"]) {
      const record = teamSampleRecordOf(id, DEFAULT_EDITION, catalog) as VehicleRecord;
      const { container } = render(<VehicleSheet record={record} catalog={catalog} />);
      const lines = [...container.querySelectorAll("text[data-note-line]")];
      expect(lines.length, id).toBeGreaterThan(0);
      // The frame's foot is 2,095 units down the sheet; a line's own foot is a quarter of its size under its baseline.
      for (const each of lines) expect(Number(each.getAttribute("y")) + Number(each.getAttribute("font-size")) * 0.25, id).toBeLessThan(2095 - 4);
      // The last line printed is the end of the last note: nothing is left out.
      expect(lines[lines.length - 1]?.textContent, id).toMatch(/combat vehicle construction\.$/);
      cleanup();
    }
  });
});
