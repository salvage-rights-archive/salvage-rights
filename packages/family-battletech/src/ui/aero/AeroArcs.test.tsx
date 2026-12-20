// The editor's arcs: equal items in an arc share one row with their count (a Langston's dozens of equal guns were a row each, a page over
// 100,000 pixels tall), a change on the row is made to all of them, and Remove takes one away.
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect, useState } from "react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { newAeroRecord } from "../../rules/aero";
import type { AeroRecord } from "../../rules/aero";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { WeaponsPanel, mountGroups, mountTarget } from "./AeroArcs";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
afterEach(cleanup);

const laser = (id: string, arc = "NO") => ({ id, equipmentId: "medium-laser-is", name: "Medium Laser", arc });
function fighter(): AeroRecord {
  const record = newAeroRecord({ id: "f", chassis: "Sabre", model: "SB-27", unitType: "aerospace-fighter", tons: 50, safeThrust: 6, year: 3050 }, "total-warfare");
  record.mounts = [laser("a"), laser("b"), { id: "c", equipmentId: "ac-5-is", name: "Autocannon/5", arc: "NO" }, laser("d"), laser("e", "LW")];
  return record;
}

const seen: { record?: AeroRecord } = {};
function Editor({ start }: { start: AeroRecord }) {
  const [record, setRecord] = useState(start);
  useEffect(() => {
    seen.record = record;
  }, [record]);
  return (
    <WeaponsPanel
      record={record}
      catalog={catalog}
      onEdit={(change) => {
        setRecord((now) => {
          const draft = structuredClone(now);
          change(draft);
          return draft;
        });
      }}
    />
  );
}
const nose = () => screen.getByRole("group", { name: "Nose" });

describe("the items of an arc", () => {
  it("puts equal items of one arc in one row with their count, in the order the first of each stands", () => {
    const groups = mountGroups(fighter().mounts.filter((m) => m.arc === "NO"));
    expect(groups.map((group) => group.map((m) => m.id))).toEqual([["a", "b", "d"], ["c"]]);
    // A finding about the third laser jumps to the row the three share.
    expect(mountTarget(fighter(), "d")).toBe("mount-a");
    expect(mountTarget(fighter(), "e")).toBe("mount-e");
    render(<Editor start={fighter()} />);
    expect(within(nose()).getAllByRole("listitem").map((row) => row.querySelector("strong")?.textContent)).toEqual(["3 \u00d7 Medium Laser", "Autocannon/5"]);
    expect(within(screen.getByRole("group", { name: "Left Wing" })).getByText("Medium Laser")).toBeTruthy();
  });

  it("changes all of a row's items at once, sets how many there are, and removes one at a time", async () => {
    const user = userEvent.setup();
    render(<Editor start={fighter()} />);
    const count = within(nose()).getByLabelText("Medium Laser: how many");
    fireEvent.change(count, { target: { value: "5" } });
    expect(seen.record?.mounts.filter((m) => m.arc === "NO" && m.equipmentId === "medium-laser-is")).toHaveLength(5);
    expect(new Set(seen.record?.mounts.map((m) => m.id)).size).toBe(seen.record?.mounts.length);
    expect(within(nose()).getByText("5 \u00d7 Medium Laser")).toBeTruthy();
    fireEvent.change(within(nose()).getByLabelText("Medium Laser: how many"), { target: { value: "2" } });
    expect(seen.record?.mounts.filter((m) => m.arc === "NO" && m.equipmentId === "medium-laser-is").map((m) => m.id)).toEqual(["a", "b"]);
    await user.click(within(nose()).getByRole("button", { name: "Remove Medium Laser" }));
    expect(seen.record?.mounts.filter((m) => m.arc === "NO" && m.equipmentId === "medium-laser-is").map((m) => m.id)).toEqual(["a"]);
    expect(within(nose()).queryByLabelText("Medium Laser: how many")).toBeNull();
    // Moving the row moves every item it stands for: the last laser joins the one already in the left wing.
    await user.selectOptions(within(nose()).getByLabelText("Medium Laser: arc"), "LW");
    expect(seen.record?.mounts.filter((m) => m.arc === "LW").map((m) => m.id)).toEqual(["a", "e"]);
    expect(within(screen.getByRole("group", { name: "Left Wing" })).getByText("2 \u00d7 Medium Laser")).toBeTruthy();
  });
});
