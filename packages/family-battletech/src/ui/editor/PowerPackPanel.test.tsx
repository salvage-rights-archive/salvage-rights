// The editor's Reverse OmniMech panel: switch it on, add a pack, trade packs, switch it off.
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { editRecord } from "../../rules/mech";
import type { MechRecord } from "../../rules/mech";
import { pleiadesDesignOf } from "../../rules/pleiades-designs";
import { withoutPowerPacks } from "../../rules/power-packs";
import { mechChoices } from "../maps/unitChoices";
import { isMechRecord } from "../storage";
import type { SavedEntry } from "../storage";
import PowerPackPanel from "./PowerPackPanel";

afterEach(cleanup);

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const sparrow = () => pleiadesDesignOf("pleiades-sparrow-spa-1g", "total-warfare", catalog) as MechRecord;

function Host({ start }: { start: MechRecord }) {
  const [record, setRecord] = useState(start);
  return (
    <>
      <PowerPackPanel record={record} catalog={catalog} onEdit={(change) => { setRecord((held) => editRecord(held, change)); }} />
      <output>{`${record.name.model} ${String(record.chassis.engine.rating)} ${String(record.powerPacks?.length ?? 0)}`}</output>
    </>
  );
}

describe("the Reverse OmniMech panel", () => {
  it("shows the Sparrow's two packs with their prices and trades them", async () => {
    render(<Host start={sparrow()} />);
    expect(screen.getByText(/546,000 C-bills/)).toBeTruthy();
    expect(screen.getByText(/180 engine, 6 x Jump Jet, 3 heat sinks in the torsos\. Price: 748,800 C-bills/)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Install Jump" }));
    expect(screen.getByRole("status").textContent).toBe("SPA-1J 180 2");
    await userEvent.click(screen.getByRole("button", { name: "Remove Ground" }));
    expect(screen.getByRole("status").textContent).toBe("SPA-1J 180 1");
  });

  it("lets any BattleMech at Fan-made level start, add a pack, name it and stop", async () => {
    render(<Host start={withoutPowerPacks(sparrow())} />);
    const box = screen.getByRole("checkbox", { name: "Swappable power packs" });
    await userEvent.click(box);
    await userEvent.click(screen.getByRole("button", { name: "Add a pack" }));
    await userEvent.type(screen.getByLabelText("Pack on the shelf"), " city");
    expect(screen.getByRole("button", { name: "Install Pack 2 city" })).toBeTruthy();
    await userEvent.click(box);
    expect(screen.getByRole("status").textContent).toBe("SPA-1G 210 0");
  });

  it("is not shown below Fan-made level or to an IndustrialMech", () => {
    const plain = withoutPowerPacks(sparrow());
    const { container } = render(
      <>
        <Host start={{ ...plain, rulesLevel: "standard" }} />
        <Host start={{ ...plain, unitType: "industrialmech" }} />
      </>,
    );
    expect(within(container).queryByRole("checkbox")).toBeNull();
  });
});

describe("the map board's list of units", () => {
  it("offers a saved Sparrow once with each pack, with that pack's movement", () => {
    const record = sparrow();
    const choices = mechChoices([{ id: record.id, game: "classic", kind: "mech", record } as unknown as SavedEntry], catalog);
    expect(choices.map((choice) => [choice.key, choice.name, choice.move, choice.mech?.jump, choice.mech?.powerPack])).toEqual([
      [`mech:${record.id}`, "Sparrow SPA-1G (Ground)", 7, undefined, true],
      [`mech:${record.id}@spa-1j`, "Sparrow SPA-1J (Jump)", 6, 6, true],
    ]);
  });
});

describe("the saved record", () => {
  it("is whole with its packs, and not when none or two are installed or a pack lacks its name", () => {
    const record = sparrow();
    const [first, second] = record.powerPacks ?? [];
    expect(isMechRecord(record)).toBe(true);
    for (const powerPacks of [[], [first, { id: "b", name: "B" }], [first, { ...second, name: undefined }], [second]]) expect(isMechRecord({ ...record, powerPacks })).toBe(false);
  });
});
