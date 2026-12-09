import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { mechOmni, newOmniChassis, resolveBase, resolveConfiguration } from "../../rules/omni";
import { BASE, applyEditToDoc } from "../../rules/omni-core";
import QuirksPanel from "./QuirksPanel";
import type { QuirksPanelProps } from "./QuirksPanel";

// A device store that takes nothing while `broken` is on.
const device = vi.hoisted(() => ({ broken: false }));
vi.mock("../quirkStorage", async (importOriginal) => {
  const real = await importOriginal<typeof import("../quirkStorage")>();
  return {
    openQuirkStorage: async () => {
      const storage = await real.openQuirkStorage();
      const fail = () => Promise.reject(new Error("no room"));
      return device.broken ? { list: () => storage.list(), save: fail, remove: fail } : storage;
    },
  };
});

afterEach(() => {
  device.broken = false;
  cleanup();
});

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const show = (props: Partial<QuirksPanelProps> = {}) => {
  const onUnit = vi.fn();
  const onWeapon = vi.fn();
  render(<QuirksPanel unit="mech" editionId="total-warfare" quirks={[]} weapons={[]} totals={{ positive: 0, negative: 0 }} onUnit={onUnit} onWeapon={onWeapon} {...props} />);
  return { onUnit, onWeapon };
};
const panel = () => screen.getByRole("region", { name: "Quirks" });

describe("The quirks panel", () => {
  it("offers what this kind of unit may take, in two lists, and chooses one", () => {
    const { onUnit } = show();
    const positive = within(panel()).getByRole("group", { name: "Positive quirks" });
    const negative = within(panel()).getByRole("group", { name: "Negative quirks" });
    expect(within(positive).getByLabelText(/^Easy to Maintain/)).toBeTruthy();
    expect(within(negative).getByLabelText(/^Difficult to Maintain/)).toBeTruthy();
    expect(within(panel()).queryByLabelText(/^Power Reverse/)).toBeNull();
    expect(within(positive).getByLabelText(/^Easy to Maintain \(1 point, BattleMech Manual p\. \d+\)/)).toBeTruthy();
    fireEvent.click(within(positive).getByLabelText(/^Easy to Maintain/));
    expect(onUnit).toHaveBeenCalledWith([{ id: "easy_maintain" }]);
  });

  it("narrows the lists by the search box", () => {
    show();
    fireEvent.change(within(panel()).getByLabelText("Find a quirk"), { target: { value: "maintain" } });
    expect(within(panel()).getByLabelText(/^Easy to Maintain/)).toBeTruthy();
    expect(within(panel()).queryByLabelText(/^Battle Computer/)).toBeNull();
  });

  it("removes a quirk, and lists and removes one it does not know", () => {
    const { onUnit } = show({ quirks: [{ id: "easy_maintain" }, { id: "zzz_old" }] });
    fireEvent.click(within(panel()).getByRole("button", { name: "Remove zzz_old" }));
    expect(onUnit).toHaveBeenLastCalledWith([{ id: "easy_maintain" }]);
    fireEvent.click(within(panel()).getByRole("button", { name: "Remove Easy to Maintain" }));
    expect(onUnit).toHaveBeenLastCalledWith([{ id: "zzz_old" }]);
  });

  it("gives a weapon its own choices, and leaves a fixed one alone", () => {
    const { onWeapon } = show({ weapons: [{ id: "a", label: "Medium Laser (Right Arm)", quirks: [] }, { id: "b", label: "PPC (Left Arm)", quirks: ["accurate"], fixed: true }] });
    fireEvent.change(within(panel()).getByLabelText("Add a quirk to Medium Laser (Right Arm)"), { target: { value: "accurate" } });
    expect(onWeapon).toHaveBeenCalledWith("a", ["accurate"]);
    expect(within(panel()).getByLabelText<HTMLSelectElement>("Add a quirk to PPC (Left Arm)").disabled).toBe(true);
    expect(within(panel()).getByRole<HTMLButtonElement>("button", { name: "Remove Accurate Weapon from PPC (Left Arm)" }).disabled).toBe(true);
  });

  it("says the totals", () => {
    show({ totals: { positive: 3, negative: 1 } });
    expect(within(panel()).getByText("Positive 3, negative 1")).toBeTruthy();
  });

  it("is not shown where the edition has no quirks, unless the unit carries some", () => {
    show({ editionId: "master-rules-revised" });
    expect(screen.queryByRole("region", { name: "Quirks" })).toBeNull();
    cleanup();
    show({ editionId: "master-rules-revised", quirks: [{ id: "easy_maintain" }] });
    expect(within(panel()).getByRole("button", { name: "Remove Easy to Maintain" })).toBeTruthy();
    expect(within(panel()).queryByLabelText("Find a quirk")).toBeNull();
  });

  it("takes no change to the unit's quirks where it is read only", () => {
    show({ quirks: [{ id: "easy_maintain" }], readOnly: true });
    expect(within(panel()).getByRole<HTMLButtonElement>("button", { name: "Remove Easy to Maintain" }).disabled).toBe(true);
    expect(within(panel()).getByLabelText<HTMLInputElement>(/^Easy to Maintain/).disabled).toBe(true);
  });
});

describe("A unit quirk chosen with an OmniMech configuration shown", () => {
  it("is kept on the chassis and shows on the base and the configuration", () => {
    let n = 0;
    const chassis = newOmniChassis({ chassis: "Test", model: "", tons: 50, walk: 5, techBase: "inner-sphere", configuration: "biped", year: 3070 }, "total-warfare", "c", () => `id-${String(n++)}`);
    const shown = chassis.configurations[0]!.id;
    const next = applyEditToDoc(mechOmni, chassis, shown, (r) => ({ ...r, quirks: [{ id: "easy_maintain" }] }), catalog);
    expect("base" in next && next.quirks).toEqual([{ id: "easy_maintain" }]);
    if (!("base" in next)) return;
    expect(resolveBase(next).quirks).toEqual([{ id: "easy_maintain" }]);
    expect(resolveConfiguration(next, shown)?.quirks).toEqual([{ id: "easy_maintain" }]);
    const cleared = applyEditToDoc(mechOmni, next, shown, (r) => {
      const without = { ...r };
      delete without.quirks;
      return without;
    }, catalog);
    expect("base" in cleared && cleared.quirks).toBeUndefined();
    expect(applyEditToDoc(mechOmni, next, BASE, (r) => r, catalog)).toMatchObject({ quirks: [{ id: "easy_maintain" }] });
  });
});

describe("Custom quirks in the panel", () => {
  const lucky = { id: "custom_1", name: "Lucky Charm", kind: "positive", scope: "unit", points: 2, effect: "Reroll one die a game." } as const;

  it("lists the unit's own beside the book's, marked Custom, and chooses it with its definition", () => {
    const { onUnit } = show({ custom: [lucky] });
    fireEvent.click(within(panel()).getByLabelText("Lucky Charm (Custom, 2 points)"));
    expect(onUnit).toHaveBeenCalledWith([{ id: "custom_1" }], lucky);
  });

  it("names a chosen one and its effect", () => {
    show({ quirks: [{ id: "custom_1" }], custom: [lucky] });
    expect(within(panel()).getByRole("button", { name: "Remove Lucky Charm" })).toBeTruthy();
    expect(within(panel()).getByText("Reroll one die a game.")).toBeTruthy();
  });

  it("makes a new one, keeps it on the device and can delete it there", async () => {
    show();
    const form = within(panel()).getByRole("group", { name: "Create a quirk" });
    const create = within(form).getByRole<HTMLButtonElement>("button", { name: "Create quirk" });
    expect(create.disabled).toBe(true);
    fireEvent.change(within(form).getByLabelText("Name"), { target: { value: "Rattles" } });
    fireEvent.change(within(form).getByLabelText("Kind"), { target: { value: "negative" } });
    fireEvent.change(within(form).getByLabelText("Points"), { target: { value: "1" } });
    fireEvent.change(within(form).getByLabelText("Effect"), { target: { value: "Heard a mile off." } });
    fireEvent.click(create);
    expect(await within(panel()).findByLabelText("Rattles (Custom, 1 point)")).toBeTruthy();
    fireEvent.click(await within(panel()).findByRole("button", { name: "Delete Rattles from this device" }));
    await waitFor(() => {
      expect(within(panel()).queryByLabelText("Rattles (Custom, 1 point)")).toBeNull();
    });
  });
});

describe("A device store that fails", () => {
  it("says the new quirk was not saved, and keeps what was typed", async () => {
    device.broken = true;
    show();
    const form = within(panel()).getByRole("group", { name: "Create a quirk" });
    fireEvent.change(within(form).getByLabelText("Name"), { target: { value: "Squeaks" } });
    fireEvent.change(within(form).getByLabelText("Effect"), { target: { value: "Loudly." } });
    expect(within(panel()).queryByRole("alert")).toBeNull();
    fireEvent.click(within(form).getByRole("button", { name: "Create quirk" }));
    expect((await within(panel()).findByRole("alert")).textContent).toBe("This device could not save the quirk.");
    expect(within(form).getByLabelText<HTMLInputElement>("Name").value).toBe("Squeaks");
  });
});

describe("Two quirks on one weapon", () => {
  it("have a gap between their Remove buttons", () => {
    const scss = readFileSync(join(import.meta.dirname, "../classic.scss"), "utf8");
    expect(scss).toMatch(/\.bt-quirks__weapons li > \.bt-quirks__carried \+ \.bt-quirks__carried \{\s*margin-top: var\(--sr-space-2\);/);
    show({ weapons: [{ id: "a", label: "PPC (Left Arm)", quirks: ["accurate", "imp_cooling"] }] });
    const rows = within(panel()).getAllByRole("button", { name: /from PPC \(Left Arm\)$/ }).map((b) => b.parentElement);
    expect(rows[0]?.nextElementSibling).toBe(rows[1]);
    for (const row of rows) expect(row?.className).toBe("bt-quirks__carried");
  });
});

describe("Apocryphal quirks in the panel", () => {
  const wasp = { chassis: "Wasp", model: "WSP-1A" };

  it("are offered from Licensed non-canon up, this design's apart from the targeting systems and other designs", () => {
    const { onUnit } = show({ rulesLevel: "licensed-noncanon", name: wasp });
    const own = within(panel()).getByRole("group", { name: "Apocryphal: written for this design" });
    expect(within(own).getByLabelText(/^Leg-Mounted Launcher \(Apocryphal, negative, Wasp WSP-1A, BattleTechnology, The Early Years p\. 57\)/)).toBeTruthy();
    expect(within(own).queryByLabelText(/^Squatting Legs/)).toBeNull();
    const systems = within(panel()).getByRole("group", { name: "Apocryphal: targeting systems" });
    fireEvent.click(within(systems).getByLabelText(/^Targeting system: Radcom TXX \(Apocryphal, positive, carried by Wasp/));
    expect(onUnit).toHaveBeenCalledWith([{ id: "apo_tts_radcom_txx" }]);
    const others = within(panel()).getByRole("group", { name: "Apocryphal: other designs" });
    expect(within(others).getByLabelText(/^Squatting Legs/)).toBeTruthy();
  });

  it("are not offered below it, and the panel says how to get them", () => {
    show({ rulesLevel: "experimental", name: wasp });
    expect(within(panel()).queryByRole("group", { name: /^Apocryphal/ })).toBeNull();
    expect(within(panel()).getByText("Apocryphal quirks are Licensed non-canon level.")).toBeTruthy();
  });

  it("offer a vehicle the targeting systems and none of the design traits", () => {
    show({ unit: "vehicle", rulesLevel: "unlimited" });
    expect(within(panel()).getByRole("group", { name: "Apocryphal: targeting systems" })).toBeTruthy();
    expect(within(panel()).queryByRole("group", { name: /^Apocryphal: (written|other)/ })).toBeNull();
  });
});
