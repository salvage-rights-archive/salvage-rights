import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, RouterProvider, Routes, createMemoryRouter, useLocation } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { EntryPage } from "./EntryPage";
import { LauncherPage } from "./LauncherPage";
import { ListPage, WIDE_ROWS } from "./ListPage";
import { clampPage, filterOptions, filterRows, searchWords } from "./list-state";
import type { ListRow } from "./list-state";

afterEach(cleanup);

const ROWS: readonly ListRow[] = Array.from({ length: 30 }, (_, i) => ({
  id: `u${String(i + 1)}`,
  name: `Unit ${String(i + 1)}`,
  meta: i % 2 === 0 ? "'Mech, 50 t" : "Vehicle, 30 t",
  to: `/entry?id=u${String(i + 1)}`,
  search: i === 4 ? "Hidden Name" : "",
  values: { type: [i % 2 === 0 ? "'Mech" : "Vehicle"] },
}));
const FILTERS = [{ id: "type", label: "Type", all: "All types", options: filterOptions(ROWS, "type") }];

function Where() {
  const { pathname, search } = useLocation();
  return <i id="where">{`${pathname}${search}`}</i>;
}
const show = (at: string, rows = ROWS) =>
  render(
    <MemoryRouter initialEntries={[at]}>
      <Routes>
        <Route path="/list" element={<ListPage back={{ to: "/", label: "Home" }} title="Units" line="Every unit." searchLabel="Search units" noun={["unit", "units"]} rows={rows} filters={FILTERS} />} />
        <Route path="/entry" element={<EntryPage back={{ to: "/list", label: "Units" }} title="One unit" line="A 'Mech." source={<p>A page.</p>} />} />
        <Route path="/" element={<LauncherPage title="Home" line="Everything." search={{ label: "Search all", to: "/list" }} tiles={[{ id: "a", to: "/list", name: "Units", note: "30" }, { id: "b", to: "/x", name: "Gear", picture: "gear.jpg" }]} />} />
      </Routes>
      <Where />
    </MemoryRouter>,
  );
const names = () => within(screen.getByRole("list", { name: "Units" })).getAllByRole("link").map((link) => link.querySelector(".sr-row__name")?.textContent);
const where = () => document.querySelector("#where")?.textContent;

describe("a list's rows and page", () => {
  it("takes the nearest page there is, and the first where the address gives no number", () => {
    expect([clampPage("999", 3), clampPage("x", 3), clampPage("0", 3), clampPage(null, 3), clampPage("2", 3), clampPage("1.5", 3), clampPage("4", 0)]).toEqual([3, 1, 1, 1, 2, 1, 1]);
  });

  it("needs every word and every filter", () => {
    expect(filterRows(ROWS, searchWords("  UNIT  hidden "), {}).map((row) => row.id)).toEqual(["u5"]);
    expect(filterRows(ROWS, ["hidden"], { type: "Vehicle" })).toEqual([]);
    expect(filterRows(ROWS, [], { type: "Vehicle" })).toHaveLength(15);
    expect(FILTERS[0]?.options).toEqual([{ value: "'Mech", label: "'Mech (15)" }, { value: "Vehicle", label: "Vehicle (15)" }]);
  });
});

describe("ListPage", () => {
  it("shows one page of rows, and turns the page in the address", () => {
    show("/list");
    expect(names()).toEqual(ROWS.slice(0, WIDE_ROWS).map((row) => row.name));
    expect(screen.getByRole("button", { name: "Previous page" })).toHaveProperty("disabled", true);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(names()).toEqual(ROWS.slice(WIDE_ROWS, 2 * WIDE_ROWS).map((row) => row.name));
    expect(where()).toBe("/list?p=2");
  });

  it("puts the words and the filter in the address and starts again at page 1", () => {
    show("/list?p=2");
    fireEvent.change(screen.getByLabelText("Type"), { target: { value: "Vehicle" } });
    expect(where()).toBe("/list?type=Vehicle");
    expect(screen.getByRole("status").textContent).toBe("15 units. Page 1 of 2.");
    fireEvent.change(screen.getByLabelText("Search units"), { target: { value: "unit 12" } });
    expect(names()).toEqual(["Unit 12"]);
    expect(screen.getByRole("status").textContent).toBe("1 unit.");
    fireEvent.change(screen.getByLabelText("Search units"), { target: { value: "zzz" } });
    expect(screen.getByRole("status").textContent).toBe("No unit matches.");
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("loses no letter and no filter when the changes come faster than the address, and takes the words of a link to itself", async () => {
    const router = createMemoryRouter([
      { path: "/list", element: <ListPage back={{ to: "/", label: "Home" }} title="Units" line="Every unit." searchLabel="Search units" noun={["unit", "units"]} rows={ROWS} filters={FILTERS} /> },
    ], { initialEntries: ["/list"] });
    render(<RouterProvider router={router} />);
    const box = screen.getByLabelText<HTMLInputElement>("Search units");
    fireEvent.change(box, { target: { value: "u" } });
    expect(box.value).toBe("u");
    fireEvent.change(box, { target: { value: "un" } });
    fireEvent.change(screen.getByLabelText("Type"), { target: { value: "Vehicle" } });
    await waitFor(() => { expect(router.state.location.search).toBe("?q=un&type=Vehicle"); });
    expect(box.value).toBe("un");
    await act(() => router.navigate("/list?q=hidden"));
    expect(box.value).toBe("hidden");
    expect(names()).toEqual(["Unit 5"]);
    fireEvent.change(screen.getByLabelText("Type"), { target: { value: "Vehicle" } });
    await waitFor(() => { expect(router.state.location.search).toBe("?q=hidden&type=Vehicle"); });
  });

  it("ignores a filter value it does not have, and a page past the end", () => {
    show("/list?type=Submarine&p=999");
    expect(screen.getByRole("status").textContent).toBe("30 units. Page 3 of 3.");
  });

  it("is returned to with the same words and page from an entry", () => {
    show("/list?q=unit&p=2");
    fireEvent.click(screen.getByRole("link", { name: /^Unit 13 / }));
    expect(where()).toBe("/entry?id=u13");
    fireEvent.click(screen.getByRole("link", { name: "Units" }));
    expect(where()).toBe("/list?q=unit&p=2");
  });

  it("opens a row of another site in a new tab, and draws one with no address as text", () => {
    show("/list", [{ id: "a", name: "Live", meta: "Story", href: "https://example.org/" }, { id: "b", name: "Lost", meta: "Title only" }]);
    expect(screen.getByRole("link", { name: /^Live/ }).getAttribute("target")).toBe("_blank");
    expect(screen.queryByRole("link", { name: /^Lost/ })).toBeNull();
    expect(screen.getByText("Lost")).toBeTruthy();
  });
});

describe("EntryPage", () => {
  it("goes back to the whole list when it was opened from its own address", () => {
    show("/entry?id=u1");
    expect(screen.getByRole("link", { name: "Units" }).getAttribute("href")).toBe("/list");
    expect(screen.getByRole("region", { name: "Where it came from" })).toBeTruthy();
  });
});

describe("LauncherPage", () => {
  it("links each tile by its name and note, with its picture as decoration", () => {
    show("/");
    const tiles = within(screen.getByRole("list", { name: "Home" })).getAllByRole("link");
    expect(tiles.map((tile) => [tile.textContent, tile.getAttribute("href")])).toEqual([["Units 30", "/list"], ["Gear ", "/x"]]);
    expect(tiles[1]?.querySelector("img")?.getAttribute("alt")).toBe("");
  });

  it("opens the list with the words searched for", () => {
    show("/");
    fireEvent.change(screen.getByLabelText("Search all"), { target: { value: " unit 7 " } });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(where()).toBe("/list?q=unit%207");
    expect(names()).toEqual(["Unit 7", "Unit 17", "Unit 27"]);
  });
});
