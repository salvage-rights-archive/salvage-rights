// The equipment step and the NPC adder, driven the way a player drives them. Gear is the five laser pistols of BattleTechnology Issue 0101
// (1987): offered in the Second Edition, absent from the First, Licensed non-canon where a later book carries it.
import "fake-indexeddb/auto";
import { cleanup, configure, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { build } from "../../rpg/engine/build";
import { newCharacter } from "../../rpg/engine/character";
import { MW2 } from "../../rpg/mw2/module";
import CharacterBuilderPage from "./CharacterBuilderPage";
import ItemsStep from "./steps/ItemsStep";
import NpcSection from "./NpcSection";
import RpgBookPage from "./RpgBookPage";
import { openCharacterStorage } from "./storage";
import { openNpcStorage } from "./npcStorage";
import type { RpgModule, StepDef } from "../../rpg/engine/module";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  localStorage.clear();
});
afterEach(cleanup);

const open = (path: string) => {
  const router = createMemoryRouter(
    [
      { path: "/battletech/mechwarrior-rpg/:book", element: <RpgBookPage /> },
      { path: "/battletech/mechwarrior-rpg/:book/character", element: <CharacterBuilderPage /> },
    ],
    { initialEntries: [`/battletech/mechwarrior-rpg/${path}`] },
  );
  render(<RouterProvider router={router} />);
};

const ready = async (name: string) => {
  const button = await screen.findByRole<HTMLButtonElement>("button", { name });
  await waitFor(() => { expect(button.disabled).toBe(false); });
  return button;
};
const savedNpcs = async () => (await (await openNpcStorage()).list()).flatMap((e) => (e.record ? [e.record] : []));

describe("Fan-made gear", () => {
  it("stays hidden until the player turns it on, is marked, and what was taken stays when it is turned off", async () => {
    const user = userEvent.setup();
    await (await openCharacterStorage()).save({ ...newCharacter("mw2", "construction", "fan"), identity: { name: "Fan Lee" } });
    open("mw2/character?id=fan");
    await screen.findByRole("heading", { level: 1, name: "Fan Lee" });
    await user.click(within(screen.getByRole("navigation", { name: "Steps" })).getByRole("button", { name: "Personal equipment" }));
    expect(screen.queryByLabelText("AWI Auto-Pistol")).toBeNull();
    await user.click(screen.getByRole("checkbox", { name: "Show Fan-made gear" }));
    const hint = screen.getByLabelText("AWI Auto-Pistol").closest("li")?.textContent ?? "";
    expect(hint).toContain("100 Cb each");
    expect(hint).toContain("Fan-made.");
    expect(hint).toContain("damage 3D6");
    expect(hint).not.toContain("Licensed non-canon");
    expect(screen.getByLabelText("Composite Armor").closest("li")?.textContent).toContain('The page prints the name as "composit armor".');
    await user.click(screen.getByRole("button", { name: "Raise AWI Auto-Pistol" }));
    await user.click(screen.getByRole("checkbox", { name: "Show Fan-made gear" }));
    expect(screen.getByLabelText<HTMLInputElement>("AWI Auto-Pistol").value).toBe("1");
    expect(screen.queryByLabelText("Composite Armor")).toBeNull();
  });

  it("is offered to an NPC only when asked for", async () => {
    const user = userEvent.setup();
    render(<NpcSection module={MW2} />);
    await user.click(await ready("Add an NPC"));
    expect(screen.queryByRole("option", { name: "Soviet Dragunov (Fan-made)" })).toBeNull();
    await user.click(screen.getByRole("checkbox", { name: "Show Fan-made gear" }));
    expect(screen.getByRole("option", { name: "Soviet Dragunov (Fan-made)" })).toBeTruthy();
  });
});

describe("the equipment step", () => {
  it("offers the pistols with their printed figures, source page and a note that damage is not printed; buying one is saved and costs Cb", async () => {
    const user = userEvent.setup();
    const character = { ...newCharacter("mw2", "construction", "ann"), identity: { name: "Ann Lee" } };
    await (await openCharacterStorage()).save(character);
    open("mw2/character?id=ann");
    await screen.findByRole("heading", { level: 1, name: "Ann Lee" });
    await user.click(within(screen.getByRole("navigation", { name: "Steps" })).getByRole("button", { name: "Personal equipment" }));
    expect(screen.getByRole("heading", { level: 3, name: "Weapons" })).toBeTruthy();
    const hint = screen.getByLabelText("Optronics M2412A1 Starflash").closest("li")?.textContent ?? "";
    expect(hint).toContain("850 Cb each");
    expect(hint).toContain("range m 60");
    expect(hint).toContain("Not printed in the source: damage");
    expect(hint).toContain("BattleTechnology Issue 0101, p. 12");
    expect(hint).not.toContain("Licensed non-canon");
    await user.click(screen.getByRole("button", { name: "Raise Optronics M2412A1 Starflash" }));
    expect(screen.getByLabelText<HTMLInputElement>("Optronics M2412A1 Starflash").value).toBe("1");
  });

  it("the First Edition does not offer them, and a later book marks them Licensed non-canon", () => {
    const step = { kind: "items", id: "equipment", title: "Personal equipment", list: "equipment", currency: "money" } as Extract<StepDef, { kind: "items" }>;
    const as = (id: RpgModule["id"]) => {
      const module = { ...MW2, id };
      const built = build({ ...newCharacter(id, "construction", "x") }, module);
      render(<ItemsStep built={built} step={step} edit={() => undefined} />);
    };
    as("mw1");
    expect(screen.queryByText("Optronics M2412A1 Starflash")).toBeNull();
    cleanup();
    as("atow");
    expect(screen.getByLabelText("Magna Mark XXI Nova (pistol/carbine)").closest("li")?.textContent).toContain("Licensed non-canon");
  });
});

describe("the NPC adder", () => {
  it("adds a printed block to the saved NPCs in the First Edition's own scheme, and nothing for the Second", async () => {
    const user = userEvent.setup();
    open("mw1");
    await user.click(await ready("Add to my NPCs: Hanzo Lee"));
    expect(await screen.findByRole("heading", { level: 3, name: "Hanzo Lee, Typical Nekekami Warrior" })).toBeTruthy();
    const [npc] = await savedNpcs();
    expect(npc).toMatchObject({ name: "Hanzo Lee", edition: "mw1", attributes: { dex: 10 } });
    expect(screen.getByText(/Skills: .*Bow\/Blade 5/)).toBeTruthy();
    cleanup();
    open("mw2");
    await screen.findByRole("heading", { level: 2, name: "NPCs" });
    expect(screen.queryByRole("button", { name: /Add Hanzo Lee/ })).toBeNull();
  });

  it("makes an NPC by hand: name, role, attributes, a skill and gear, saved on this device, then deleted", async () => {
    const user = userEvent.setup();
    render(<NpcSection module={MW2} />);
    await user.click(await ready("Add an NPC"));
    await user.type(screen.getByLabelText("NPC name"), "Dock boss");
    await user.type(screen.getByLabelText("Role"), "Foreman");
    await user.type(screen.getByLabelText("Build (BLD)"), "5");
    await user.selectOptions(screen.getByLabelText("Skill"), "small-arms");
    await user.click(screen.getByRole("button", { name: "Add skill" }));
    await user.click(screen.getByRole("button", { name: "Add item" }));
    await user.type(screen.getByLabelText("Other gear, as a line"), "Cargo hook");
    await user.click(screen.getByRole("button", { name: "Add line" }));
    await user.click(screen.getByRole("button", { name: "Save NPC" }));
    expect(await screen.findByRole("heading", { level: 3, name: "Dock boss, Foreman" })).toBeTruthy();
    const [npc] = await savedNpcs();
    expect(npc).toMatchObject({ name: "Dock boss", role: "Foreman", skills: [{ skill: "small-arms", level: 1 }], gear: [{ item: "bt-0101-starflash-m2412a1", count: 1 }, { name: "Cargo hook" }] });
    expect(Object.values(npc?.attributes ?? {})).toEqual([5]);
    await user.click(screen.getByRole("button", { name: "Delete Dock boss" }));
    await user.click(screen.getByRole("button", { name: "Delete it for good: Dock boss" }));
    await waitFor(async () => { expect(await savedNpcs()).toEqual([]); });
  });
});
