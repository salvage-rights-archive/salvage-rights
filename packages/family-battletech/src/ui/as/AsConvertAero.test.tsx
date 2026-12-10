import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { newAeroRecord } from "../../rules/aero";
import type { AeroRecord } from "../../rules/aero";
import { printArcs } from "../../rules/as-print";
import { newAsUnit } from "../../rules/as-unit";
import { openAeroStorage } from "../aero/storage";
import AsConvertAero from "./AsConvertAero";
import AsArcsTable from "./AsArcsTable";
import { isAsUnit } from "./storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

function Where() {
  const state = useLocation().state as { draft?: { source: { kind: string; ref: string }; card: { type: string; arcs?: unknown[] } } } | null;
  return <p data-testid="draft">{JSON.stringify(state?.draft ? { kind: state.draft.source.kind, ref: state.draft.source.ref, type: state.draft.card.type, arcs: state.draft.card.arcs?.length ?? 0 } : null)}</p>;
}

const fighter = (editionId = "tw-tm-so"): AeroRecord => {
  const base = newAeroRecord({ id: "f-1", chassis: "Probe", model: "PF-1", unitType: "aerospace-fighter", tons: 50, safeThrust: 6, year: 3067, techBase: "inner-sphere" }, editionId);
  return { ...base, armor: { type: "standard", tons: 5, points: { NO: 30, LW: 30, RW: 30, AF: 30 } }, mounts: [{ id: "m0", equipmentId: "medium-laser-is", name: "Medium Laser", arc: "NO" }] };
};

const renderIt = () =>
  render(
    <MemoryRouter initialEntries={["/home"]}>
      <Routes>
        <Route path="/home" element={<AsConvertAero />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );

describe("Convert an aerospace unit", () => {
  it("lists the saved aerospace units and opens the converted card for review without saving it", async () => {
    const user = userEvent.setup();
    await (await openAeroStorage()).save(fighter());
    renderIt();
    const pick = await screen.findByLabelText("Aerospace unit");
    await waitFor(() => { expect(pick.querySelectorAll("option").length).toBe(2); });
    await user.selectOptions(pick, "f-1");
    await user.click(screen.getByRole("button", { name: "Work out the aerospace card" }));
    expect(await screen.findByText(/Point Value \d+/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Open the aerospace card to review" }));
    expect(JSON.parse((await screen.findByTestId("draft")).textContent)).toEqual({ kind: "converted", ref: "f-1", type: "AF", arcs: 0 });
  });

  it("says to copy a unit built under an older edition to the current edition, and offers no card", async () => {
    const user = userEvent.setup();
    await (await openAeroStorage()).save(fighter("aerotech2-revised"));
    renderIt();
    const pick = await screen.findByLabelText("Aerospace unit");
    await waitFor(() => { expect(pick.querySelectorAll("option").length).toBe(2); });
    await user.selectOptions(pick, "f-1");
    await user.click(screen.getByRole("button", { name: "Work out the aerospace card" }));
    expect(await screen.findByText(/copy it to the current edition/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Open the aerospace card to review" })).toBeNull();
  });
});

describe("arcs on the card", () => {
  const arcs = [{ name: "Nose", classes: { std: { s: { value: 2 }, m: { value: 2 }, l: null, e: null }, cap: { s: { value: 20 }, m: { value: 20 }, l: { value: 20 }, e: null } } }];

  it("prints as a table with a row for each weapon class", () => {
    const unit = newAsUnit("u");
    unit.card = { ...unit.card, type: "WS", arcs };
    const printed = printArcs(unit.card);
    expect(printed).toEqual([{ name: "Nose", rows: [{ cls: "STD", s: "2", m: "2", l: "-", e: "-" }, { cls: "CAP", s: "20", m: "20", l: "20", e: "-" }], specials: "" }]);
    render(<AsArcsTable arcs={printed} title="Firing arcs" />);
    expect(screen.getByRole("table", { name: "Firing arcs" })).toBeTruthy();
    expect(screen.getByRole("rowheader", { name: "Nose" })).toBeTruthy();
    expect(screen.getAllByRole("row")).toHaveLength(3);
  });

  it("is kept by the unit file check, and a damaged arc is refused", () => {
    const unit = newAsUnit("u");
    unit.card = { ...unit.card, type: "WS", thrust: 3, threshold: 5, arcs };
    expect(isAsUnit(JSON.parse(JSON.stringify(unit)))).toBe(true);
    const damaged = JSON.parse(JSON.stringify(unit)) as { card: { arcs: { classes: Record<string, unknown> }[] } };
    damaged.card.arcs[0]!.classes.bogus = { s: null, m: null, l: null, e: null };
    expect(isAsUnit(damaged)).toBe(false);
  });
});
