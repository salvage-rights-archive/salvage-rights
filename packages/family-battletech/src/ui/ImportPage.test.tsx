import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mordelBiped, mordelOdd, mordelWith } from "../rules/fixtures";
import ImportPage from "./ImportPage";
import type { MordelClient, MordelFailure, MordelResult } from "./mordel-client";
import { openProtoStorage } from "./protomech/storage";
import { openVehicleStorage } from "./vehicle/storage";
import { openFamilyStorage } from "./storage";

const control = vi.hoisted(() => ({ failSetKey: false }));

vi.mock("./storage", async (importOriginal) => {
  const original = await importOriginal<typeof import("./storage")>();
  return {
    ...original,
    openFamilyStorage: async () => {
      const real = await original.openFamilyStorage();
      return { ...real, setKey: (key: string) => (control.failSetKey ? Promise.reject(new Error("disk full")) : real.setKey(key)) };
    },
  };
});

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  control.failSetKey = false;
});
afterEach(cleanup);

const failure = (f: MordelFailure, message: string): MordelResult<never> => ({ ok: false, failure: f, message });

function fakeClient(over: Partial<MordelClient> = {}): MordelClient {
  return {
    testKey: () => Promise.resolve({ ok: true, value: true }),
    unit: () => Promise.resolve({ ok: true, value: mordelBiped() }),
    file: () => Promise.resolve({ ok: false, failure: "not-found", message: "no file" }),
    myUnits: () => Promise.resolve({ ok: true, value: { rows: [], truncated: false } }),
    allUnits: () => Promise.resolve({ ok: true, value: { rows: [], truncated: false } }),
    ...over,
  };
}

function Where() {
  const location = useLocation();
  return (
    <>
      <p data-testid="where">{location.pathname + location.search}</p>
      <p data-testid="state">{JSON.stringify(location.state)}</p>
    </>
  );
}

function renderImport(client: MordelClient, search = "") {
  render(
    <MemoryRouter initialEntries={[`/battletech/classic/import${search}`]}>
      <Routes>
        <Route path="/battletech/classic/import" element={<ImportPage makeClient={() => client} />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("Import from Mordel", () => {
  it("opened for a named unit, asks for the player's own key first, then has the unit filled in", async () => {
    const asked: [string, number][] = [];
    renderImport(fakeClient({ unit: (type, id) => { asked.push([type, id]); return Promise.resolve(failure("not-found", "none")); } }), "?ref=bm+5308");
    const user = userEvent.setup();
    expect(await screen.findByText(/^To import Mordel unit bm 5308, save your own Mordel key here first/)).toBeTruthy();
    await user.type(screen.getByLabelText("Mordel key"), "k-1");
    await waitFor(() => { expect(screen.getByRole<HTMLButtonElement>("button", { name: "Save key" }).disabled).toBe(false); });
    await user.click(screen.getByRole("button", { name: "Save key" }));
    const box = await screen.findByLabelText<HTMLInputElement>("Unit number or address");
    expect(box.value).toBe("bm 5308");
    expect(screen.queryByText(/^To import Mordel unit/)).toBeNull();
    // Nothing is loaded until the player asks for it.
    expect(asked).toEqual([]);
    await user.type(box, "{Enter}");
    await waitFor(() => { expect(asked).toEqual([["bm", 5308]]); });
  });

  it("with no key shows the key field and the credit", async () => {
    renderImport(fakeClient());
    expect(await screen.findByRole("heading", { level: 1, name: "Import from Mordel" })).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    const field = screen.getByLabelText<HTMLInputElement>("Mordel key");
    expect(field.type).toBe("password");
    expect(field.autocomplete).toBe("off");
    expect(screen.getByRole("button", { name: "Test key" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Save key" })).toBeTruthy();
    expect(screen.getByText("Uses the mordel.net API built by MordelBlacknight.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "mordel.net" }).getAttribute("href")).toBe("https://www.mordel.net/");
    await userEvent.setup().click(screen.getByRole("button", { name: "Show key" }));
    expect(field.type).toBe("text");
    expect(screen.getByRole("button", { name: "Hide key" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("tests a key: says it works, or shows the client message as is, keeping the typed key out of every message", async () => {
    const user = userEvent.setup();
    let result: MordelResult<true> = { ok: true, value: true };
    renderImport(fakeClient({ testKey: () => Promise.resolve(result) }));
    const field = await screen.findByLabelText<HTMLInputElement>("Mordel key");
    await user.type(field, "sekrit-key-123");
    const cases: [MordelResult<true>, string, string][] = [
      [{ ok: true, value: true }, "status", "That key works."],
      [failure("bad-key", "mordel.net did not accept that key. Remove it and enter a new key."), "alert", "mordel.net did not accept that key. Remove it and enter a new key."],
      [failure("slow-down", "mordel.net asked us to slow down. Try again in a minute."), "alert", "mordel.net asked us to slow down. Try again in a minute."],
      [failure("offline", "Importing from Mordel needs a connection. We could not reach mordel.net."), "alert", "Importing from Mordel needs a connection. We could not reach mordel.net."],
    ];
    for (const [next, role, text] of cases) {
      result = next;
      await user.click(screen.getByRole("button", { name: "Test key" }));
      await waitFor(() => {
        expect(screen.getByRole(role).textContent).toBe(text);
      });
      expect(field.value).toBe("sekrit-key-123");
      expect(document.body.textContent).not.toContain("sekrit-key-123");
    }
  });

  it("saves a key, shows it as saved without displaying it, removes it; refuses an empty key and reports a failed save", async () => {
    const user = userEvent.setup();
    renderImport(fakeClient());
    const field = await screen.findByLabelText<HTMLInputElement>("Mordel key");
    const save = screen.getByRole("button", { name: "Save key" });
    await waitFor(() => {
      expect((save as HTMLButtonElement).disabled).toBe(false);
    });
    await user.click(save);
    expect(screen.getByRole("alert").textContent).toBe("Type your key first.");

    control.failSetKey = true;
    await user.type(field, "abc123");
    await user.click(save);
    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toBe("We could not save that on this device.");
    });
    expect(field.value).toBe("abc123");

    control.failSetKey = false;
    await user.click(save);
    expect(await screen.findByText("A key is saved on this device.")).toBeTruthy();
    expect(await (await openFamilyStorage()).getKey()).toBe("abc123");
    expect(screen.queryByLabelText("Mordel key")).toBeNull();
    expect(document.body.textContent).not.toContain("abc123");
    await user.click(screen.getByRole("button", { name: "Remove key" }));
    expect(await screen.findByLabelText("Mordel key")).toBeTruthy();
    expect(await (await openFamilyStorage()).getKey()).toBeUndefined();
  });

  it("imports unit 474, saves it and opens the editor with the import notes; a kind Mordel does not serve is refused", async () => {
    const user = userEvent.setup();
    await (await openFamilyStorage()).setKey("abc123");
    const unit = vi.fn(() => Promise.resolve<MordelResult<unknown>>({ ok: true, value: mordelOdd() }));
    renderImport(fakeClient({ unit }));
    const box = await screen.findByLabelText("Unit number or address");
    await user.type(box, "ba 12");
    await user.click(screen.getByRole("button", { name: "Import" }));
    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toBe("mordel.net offers BattleMechs, IndustrialMechs, ProtoMechs and combat vehicles; this unit is none of them. Nothing was imported.");
    });
    expect(unit).not.toHaveBeenCalled();

    await user.clear(box);
    await user.type(box, "474");
    await user.click(screen.getByRole("button", { name: "Import" }));
    const where = await screen.findByTestId("where");
    expect(unit).toHaveBeenCalledWith("bm", 474);
    const saved = await (await openFamilyStorage()).list();
    expect(saved).toHaveLength(1);
    expect(where.textContent).toBe(`/battletech/classic/editor?id=${saved[0]?.id ?? ""}`);
    const state = JSON.parse(screen.getByTestId("state").textContent) as { notes: string[] };
    expect(state.notes).toContain("Frobnicator 9000 is not in our equipment table.");
  });

  it("goes on from the JSON alone, with a note, when the unit's .mtf file cannot be fetched", async () => {
    const user = userEvent.setup();
    await (await openFamilyStorage()).setKey("abc123");
    const linked = { ...(mordelBiped() as { unit: object }), unit: { ...(mordelBiped() as { unit: object }).unit, files: { megamek: "https://www.mordel.net/api/v1/units/bm/9/files/megamek" } } };
    const file = vi.fn(() => Promise.resolve<MordelResult<string>>(failure("offline", "offline")));
    renderImport(fakeClient({ unit: () => Promise.resolve({ ok: true, value: linked }), file }));
    await user.type(await screen.findByLabelText("Unit number or address"), "9");
    await user.click(screen.getByRole("button", { name: "Import" }));
    await screen.findByTestId("where");
    expect(file).toHaveBeenCalledWith("https://www.mordel.net/api/v1/units/bm/9/files/megamek");
    const state = JSON.parse(screen.getByTestId("state").textContent) as { notes: string[] };
    expect(state.notes).toContainEqual(expect.stringMatching(/\.mtf file for this unit could not be read/));
  });

  it("reads the .mtf file of an OmniMech too, and its arms come from it", async () => {
    const user = userEvent.setup();
    await (await openFamilyStorage()).setKey("abc123");
    const plain = mordelBiped() as { unit: object };
    const omni = { ...plain, unit: { ...plain.unit, omni: true, omni_base_id: null, files: { megamek: "https://www.mordel.net/api/v1/units/bm/9/files/megamek" } } };
    const mtfText = ["Left Arm:", "Shoulder", "Upper Arm Actuator", "", "Right Arm:", "Shoulder", "Upper Arm Actuator", "Lower Arm Actuator", "", ""].join("\n");
    const file = vi.fn(() => Promise.resolve<MordelResult<string>>({ ok: true, value: mtfText }));
    renderImport(fakeClient({ unit: () => Promise.resolve({ ok: true, value: omni }), file }));
    await user.type(await screen.findByLabelText("Unit number or address"), "9");
    await user.click(screen.getByRole("button", { name: "Import" }));
    await screen.findByTestId("where");
    expect(file).toHaveBeenCalledWith("https://www.mordel.net/api/v1/units/bm/9/files/megamek");
    const state = JSON.parse(screen.getByTestId("state").textContent) as { notes: string[] };
    expect(state.notes.join(" ")).not.toMatch(/not read for OmniMechs/);
    const saved = (await (await openFamilyStorage()).list())[0];
    expect(saved?.chassis?.configurations[0]?.arms).toEqual({ LA: { lowerArm: false, hand: false }, RA: { lowerArm: true, hand: false } });
  });

  it("imports a ProtoMech into the ProtoMech store and opens the ProtoMech editor with the import notes", async () => {
    const user = userEvent.setup();
    await (await openFamilyStorage()).setKey("abc123");
    const body = { status: "OK", unit: { unit_type_short: "pm", id: 14, name_parts: { name: "Centaur", model: "1" }, tech_base: "Clan", year: 3070, tons: 4, configuration: "Biped", movement: { walk: 4, run: 6, jump: 0 }, locations: [{ code: "H", armor: 3 }], equipment: [{ id: 1, name: "Frobnicator 9000", location: "T" }] } };
    const unit = vi.fn(() => Promise.resolve<MordelResult<unknown>>({ ok: true, value: body }));
    renderImport(fakeClient({ unit }), "?type=protomech");
    await user.type(await screen.findByLabelText("Unit number or address"), "pm 14");
    await user.click(screen.getByRole("button", { name: "Import" }));
    const where = await screen.findByTestId("where");
    expect(unit).toHaveBeenCalledWith("pm", 14);
    const saved = await (await openProtoStorage()).list();
    expect(saved).toHaveLength(1);
    expect(where.textContent).toBe(`/battletech/classic/protomech-editor?id=${saved[0]?.id ?? ""}`);
    expect(saved[0]?.record).toMatchObject({ tons: 4, walk: 4, name: { chassis: "Centaur", model: "1" } });
    expect(await (await openFamilyStorage()).list()).toHaveLength(0);
    const state = JSON.parse(screen.getByTestId("state").textContent) as { notes: string[] };
    expect(state.notes).toContain("Frobnicator 9000 is not in our equipment table.");
  });

  describe("combat vehicles", () => {
    // A made-up 40-ton tracked tank in the shape Mordel's API gives; no canon unit's data.
    const item = (id: number, name: string, location: string, fixed = false) => ({ id, name, location, technology: "Inner Sphere", stacks: null, fixed, sponson_turret: false });
    const tank = (id: number, extra: Record<string, unknown> = {}, equipment = [item(1, "Medium Laser", "FR"), item(2, "Frobnicator 9000", "BD")]) => ({
      status: "OK",
      unit: {
        unit_type_short: "cv", id, name: "Test Roller TR-1", name_parts: { name: "Test Roller", model: "TR-1" }, designer: "Somebody", canon: false,
        tech_base: "Inner Sphere", year: 3050, tons: 40, configuration: "Tracked", turret_config: "Single", omni: false, omni_base_id: null, omni_variants: [],
        movement: { cruise: 4, flank: 6 }, engine: { type: "Fusion", technology: "Inner Sphere", rating: 160, tons: 6 },
        armor: { type: "Standard", technology: "Inner Sphere", points: 80, tons: 5 }, heat_sinks: { count: 10, type: "Single" },
        locations: ["FR", "LS", "RS", "RR", "TU"].map((code) => ({ code, armor: 16 })),
        equipment,
        ...extra,
      },
    });

    it("imports a vehicle into the vehicle store and opens the vehicle editor with the import notes", async () => {
      const user = userEvent.setup();
      await (await openFamilyStorage()).setKey("abc123");
      const unit = vi.fn(() => Promise.resolve<MordelResult<unknown>>({ ok: true, value: tank(40) }));
      renderImport(fakeClient({ unit }), "?type=vehicle");
      await user.type(await screen.findByLabelText("Unit number or address"), "cv 40");
      await user.click(screen.getByRole("button", { name: "Import" }));
      const where = await screen.findByTestId("where");
      expect(unit).toHaveBeenCalledWith("cv", 40);
      const saved = await (await openVehicleStorage()).list();
      expect(saved).toHaveLength(1);
      expect(where.textContent).toBe(`/battletech/classic/vehicle-editor?id=${saved[0]?.id ?? ""}`);
      expect(saved[0]?.record).toMatchObject({ tons: 40, motive: "tracked", name: { chassis: "Test Roller", model: "TR-1" } });
      expect(await (await openFamilyStorage()).list()).toHaveLength(0);
      const state = JSON.parse(screen.getByTestId("state").textContent) as { notes: string[] };
      expect(state.notes.join(" ")).toMatch(/Frobnicator 9000/);
    });

    it("lists a member's vehicles in My designs with their kind, and imports one from there as a vehicle", async () => {
      const user = userEvent.setup();
      await (await openFamilyStorage()).setKey("abc123");
      const rows = [
        { unitType: "bm", id: 474, name: "Test Walker TW-1", tons: 50, year: 3050, designer: "Somebody" },
        { unitType: "cv", id: 40, name: "Test Roller TR-1", tons: 40, year: 3050, designer: "Somebody" },
      ];
      const unit = vi.fn(() => Promise.resolve<MordelResult<unknown>>({ ok: true, value: tank(40) }));
      renderImport(fakeClient({ unit, myUnits: () => Promise.resolve({ ok: true, value: { rows, truncated: false } }) }), "?type=vehicle");
      const item = (await screen.findByText(/Test Roller TR-1/)).closest("li");
      if (!item) throw new Error("no row");
      expect(within(item).getByText(/Combat vehicle, 40 tons/)).toBeTruthy();
      expect(screen.queryByText(/BattleMech, 50 tons/)).toBeNull(); // the page lists vehicles only
      await user.click(within(item).getByRole("button", { name: "Import Test Roller TR-1" }));
      expect((await screen.findByTestId("where")).textContent).toMatch(/^\/battletech\/classic\/vehicle-editor\?id=/);
      expect(unit).toHaveBeenCalledWith("cv", 40);
    });

    it("imports an OmniVehicle as one chassis: the base and each variant it lists", async () => {
      const user = userEvent.setup();
      await (await openFamilyStorage()).setKey("abc123");
      const base = tank(70, { omni: true, omni_variants: [71] }, [item(1, "Medium Laser", "FR", true)]);
      const variant = tank(71, { omni: true, omni_base_id: 70, name_parts: { name: "Test Roller", model: "TR-1 A" } }, [item(1, "Medium Laser", "FR", true), item(2, "Small Laser", "TU")]);
      const unit = vi.fn((_type: string, id: number) => Promise.resolve<MordelResult<unknown>>({ ok: true, value: id === 70 ? base : variant }));
      renderImport(fakeClient({ unit }), "?type=vehicle");
      await user.type(await screen.findByLabelText("Unit number or address"), "cv 71");
      await user.click(screen.getByRole("button", { name: "Import" }));
      const where = await screen.findByTestId("where");
      expect(unit).toHaveBeenCalledWith("cv", 70);
      const saved = await (await openVehicleStorage()).list();
      expect(saved).toHaveLength(1);
      const id = saved[0]?.id ?? "";
      expect(where.textContent).toBe(`/battletech/classic/vehicle-editor?id=${id}`);
      const chassis = await (await openVehicleStorage()).getChassis(id);
      // The base's laser is fixed; the variant's own small laser is its pod.
      expect(chassis?.configurations.map((c) => c.mounts.map((m) => m.name))).toEqual([["Small Laser"]]);
    });
  });

  describe("with Master Rules, Revised stored as the edition", () => {
    const PROTO = { status: "OK", unit: { unit_type_short: "pm", id: 14, name_parts: { name: "Centaur", model: "1" }, tech_base: "Clan", year: 3070, tons: 4, configuration: "Biped", movement: { walk: 4, run: 6, jump: 0 }, locations: [{ code: "H", armor: 3 }], equipment: [] } };
    const start = async (value: unknown, reference: string) => {
      const user = userEvent.setup();
      const storage = await openFamilyStorage();
      await storage.setKey("abc123");
      await storage.setEdition("master-rules-revised");
      renderImport(fakeClient({ unit: () => Promise.resolve<MordelResult<unknown>>({ ok: true, value }) }), reference.startsWith("pm") ? "?type=protomech" : "");
      await user.type(await screen.findByLabelText("Unit number or address"), reference);
      await user.click(screen.getByRole("button", { name: "Import" }));
      await screen.findByTestId("where");
      return { storage, state: JSON.parse(screen.getByTestId("state").textContent) as { notes: string[] } };
    };

    it("imports a 'Mech with no year, no era and the lowest level of the edition's ladder that takes what it carries, and says so", async () => {
      const { storage, state } = await start(mordelOdd(), "474");
      const [entry] = await storage.list();
      expect(entry?.record).toMatchObject({ editionId: "master-rules-revised", year: null, rulesLevel: "standard" });
      expect(entry?.record?.era).toBeUndefined();
      // Plan 9: the edition has levels of its own, so the import is told the level it was set to, in the edition's words.
      expect(state.notes.some((note) => note.startsWith("Rules level set to Level Two"))).toBe(true);
    });

    it("imports a ProtoMech under the edition, with no year, no era and the lowest level of the ladder that takes it, and says so", async () => {
      const { storage, state } = await start(PROTO, "pm 14");
      const [entry] = await (await openProtoStorage()).list();
      expect(entry?.record).toMatchObject({ editionId: "master-rules-revised", year: null, rulesLevel: "standard" });
      expect(entry?.record?.era).toBeUndefined();
      expect(state.notes.some((note) => note.startsWith("Rules level set to Level Two"))).toBe(true);
      expect(state.notes.some((note) => note.includes("does not build"))).toBe(false);
      expect(await storage.getEdition()).toBe("master-rules-revised");
    });

    it("says what the edition lacks of an imported ProtoMech: Master Rules, Revised builds 2 to 9 tons, so a 12-ton one is named", async () => {
      const heavy = { ...PROTO, unit: { ...PROTO.unit, tons: 12 } };
      const { state } = await start(heavy, "pm 14");
      expect(state.notes.some((note) => note.startsWith("Not in Master Rules, Revised: 12 tons"))).toBe(true);
    });

    it("says the same for an IndustrialMech", async () => {
      const industrial = { ...(mordelOdd() as { unit: object }), unit: { ...(mordelOdd() as { unit: object }).unit, unit_type_short: "im" } };
      const { storage, state } = await start(industrial, "im 5");
      const [entry] = await storage.list();
      expect(entry?.record?.editionId).toBe("total-warfare");
      expect(state.notes).toContain("Master Rules, Revised does not build IndustrialMechs, so this one is imported under Total Warfare / TechManual.");
    });
  });

  describe("with Master Rules (1998) stored as the edition", () => {
    it("keeps a Rotary AC/5 the book does not list mounted, sets the unit at Unlimited, and says what the edition lacks of it", async () => {
      const list = [...(mordelBiped() as { unit: { equipment: unknown[] } }).unit.equipment];
      list.push({ id: 20, name: "Rotary AC/5", location: "RT", technology: "Inner Sphere", slots: 6, associated_id: null });
      const response = mordelWith(mordelBiped(), { equipment: list });
      const user = userEvent.setup();
      const storage = await openFamilyStorage();
      await storage.setKey("abc123");
      await storage.setEdition("master-rules-1998");
      renderImport(fakeClient({ unit: () => Promise.resolve<MordelResult<unknown>>({ ok: true, value: response }) }));
      await user.type(await screen.findByLabelText("Unit number or address"), "474");
      await user.click(screen.getByRole("button", { name: "Import" }));
      await screen.findByTestId("where");
      const state = JSON.parse(screen.getByTestId("state").textContent) as { notes: string[] };
      const [entry] = await storage.list();
      expect(entry?.record).toMatchObject({ editionId: "master-rules-1998", rulesLevel: "unlimited", year: null });
      expect(entry?.record?.mounts.some((m) => m.equipmentId === "rotary-ac-5-is")).toBe(true);
      expect(state.notes).toContain("Rules level set to Unlimited, the lowest level that accepts everything this design uses.");
      expect(state.notes).toContain("Not in Master Rules (1998): Rotary AC/5.");
    });

    it("says what the edition lacks of an imported OmniMech chassis, each lack once", async () => {
      const list = [...(mordelBiped() as { unit: { equipment: unknown[] } }).unit.equipment];
      list.push({ id: 20, name: "Rotary AC/5", location: "RT", technology: "Inner Sphere", slots: 6, associated_id: null });
      const plain = mordelWith(mordelBiped(), { equipment: list }) as { unit: object };
      const omni = { ...plain, unit: { ...plain.unit, omni: true, omni_base_id: null } };
      const user = userEvent.setup();
      const storage = await openFamilyStorage();
      await storage.setKey("abc123");
      await storage.setEdition("master-rules-1998");
      renderImport(fakeClient({ unit: () => Promise.resolve<MordelResult<unknown>>({ ok: true, value: omni }) }));
      await user.type(await screen.findByLabelText("Unit number or address"), "474");
      await user.click(screen.getByRole("button", { name: "Import" }));
      await screen.findByTestId("where");
      const state = JSON.parse(screen.getByTestId("state").textContent) as { notes: string[] };
      const [entry] = await storage.list();
      expect(entry?.chassis?.editionId).toBe("master-rules-1998");
      expect(state.notes.filter((note) => note === "Not in Master Rules (1998): Rotary AC/5.")).toHaveLength(1);
    });
  });

  it("lists My designs with designer, and says so when there are none", async () => {
    await (await openFamilyStorage()).setKey("abc123");
    const row = { unitType: "bm", id: 7, name: "Test Walker TW-1", tons: 50, year: 3025, designer: "Somebody" };
    renderImport(fakeClient({ myUnits: () => Promise.resolve({ ok: true, value: { rows: [row], truncated: true } }) }));
    const item = (await screen.findByText(/Test Walker TW-1/)).closest("li");
    if (!item) throw new Error("no row");
    expect(within(item).getByText(/50 tons/)).toBeTruthy();
    expect(within(item).getByText(/Somebody/)).toBeTruthy();
    expect(screen.getByText("This list is cut short. mordel.net has more of your designs than we can show here.")).toBeTruthy();
    cleanup();
    renderImport(fakeClient());
    expect(await screen.findByText("You have no designs of this kind on mordel.net yet.")).toBeTruthy();
  });

  it("shows one kind at a time: a vehicle page lists only the member's vehicles, and a unit of another kind is refused with an offer to switch", async () => {
    const user = userEvent.setup();
    await (await openFamilyStorage()).setKey("abc123");
    const rows = [
      { unitType: "bm", id: 474, name: "Test Walker TW-1", tons: 50, year: 3050, designer: "Somebody" },
      { unitType: "cv", id: 40, name: "Test Roller TR-1", tons: 40, year: 3050, designer: "Somebody" },
    ];
    const unit = vi.fn(() => Promise.resolve<MordelResult<unknown>>({ ok: true, value: mordelOdd() }));
    renderImport(fakeClient({ unit, myUnits: () => Promise.resolve({ ok: true, value: { rows, truncated: false } }) }), "?type=vehicle");
    expect(await screen.findByText(/Test Roller TR-1/)).toBeTruthy();
    expect(screen.queryByText(/Test Walker TW-1/)).toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Import a combat vehicle" })).toBeTruthy();
    await user.type(screen.getByLabelText("Unit number or address"), "pm 14");
    await user.click(screen.getByRole("button", { name: "Import" }));
    expect((await screen.findByRole("alert")).textContent).toBe("That is a ProtoMech, and this page imports combat vehicles. Nothing was imported.");
    expect(screen.getByRole("link", { name: "Switch to ProtoMechs to import it" }).getAttribute("href")).toBe("/battletech/classic/import?type=protomech");
    expect(unit).not.toHaveBeenCalled();
  });

  it("says plainly that mordel.net serves no battle armor, and sends the player to the file import", async () => {
    renderImport(fakeClient(), "?type=battle-armor");
    expect(await screen.findByRole("heading", { level: 2, name: "mordel.net has no battle armor" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Import a battle armor unit file" }).getAttribute("href")).toBe("/battletech/classic/home?type=battle-armor");
    expect(screen.queryByLabelText("Unit number or address")).toBeNull();
  });
});
