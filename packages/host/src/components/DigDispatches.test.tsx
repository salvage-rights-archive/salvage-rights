import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import type { Dispatch } from "@salvage-rights/shared";
import { fixtureFamily, fixtureGame } from "../test-fixtures";
import { DISPATCHES_SHOWN } from "./DigDispatches";
import { FamilyTile } from "./FamilyTile";

afterEach(cleanup);

const NEWS: Dispatch[] = Array.from({ length: 12 }, (_, i) => ({
  date: `2026-12-${String(20 - i).padStart(2, "0")}`,
  kind: (["patched", "found", "added"] as const)[i % 3] ?? "added",
  title: `News ${i}`,
  text: `Why ${i}.`,
}));

function tile(games: number, dispatches?: Dispatch[]) {
  const family = fixtureFamily("x", {
    games: Array.from({ length: games }, (_, i) => fixtureGame(`g${i}`, `Game ${i}`)),
    ...(dispatches ? { dispatches } : {}),
  });
  return render(
    <MemoryRouter>
      <FamilyTile family={family} games={family.games} size="grid" />
    </MemoryRouter>,
  );
}

describe("Dig Dispatches on a family tile", () => {
  it("is a closed button that lists the newest dispatches, kind, date, title and why", () => {
    tile(2, NEWS);
    const box = screen.getByTestId("dig-dispatches");
    expect(box.tagName).toBe("DETAILS");
    expect(box.hasAttribute("open")).toBe(false);
    expect(within(box).getByText("Dig Dispatches")).toBeTruthy();
    const items = within(box).getAllByRole("listitem");
    expect(items).toHaveLength(DISPATCHES_SHOWN);
    expect(items[0]?.textContent).toContain("Patched");
    expect(items[0]?.textContent).toContain("News 0");
    expect(items[0]?.textContent).toContain("Why 0.");
    expect(items[1]?.textContent).toContain("Found");
    expect(within(box).queryByText("News 11")).toBeNull();
    // Inside the tile's panel, since this tile is not itself a link.
    expect(screen.getByTestId("family-tile").contains(box)).toBe(true);
  });

  it("names the summary with its visible text first, then the family (WCAG 2.5.3)", () => {
    tile(2, NEWS);
    const summary = screen.getByTestId("dig-dispatches").querySelector("summary");
    const visible = (summary?.textContent ?? "").replace(/\s+/g, " ").trim();
    expect(visible).toMatch(/^Dig Dispatches latest /);
    const label = summary?.getAttribute("aria-label") ?? "";
    expect(label.startsWith(visible)).toBe(true);
    expect(label.length).toBeGreaterThan(visible.length);
  });

  it("shows the older dispatches on a button press", () => {
    tile(2, NEWS);
    fireEvent.click(screen.getByRole("button", { name: "Show 2 older" }));
    expect(within(screen.getByTestId("dig-dispatches")).getAllByRole("listitem")).toHaveLength(12);
    expect(screen.queryByRole("button", { name: /older/ })).toBeNull();
  });

  it("stands under a tile that is one link, never inside it", () => {
    tile(1, NEWS);
    const link = screen.getByTestId("family-tile");
    expect(link.tagName).toBe("A");
    expect(link.contains(screen.getByTestId("dig-dispatches"))).toBe(false);
  });

  it("is not there when the family has no dispatches", () => {
    tile(2);
    expect(screen.queryByTestId("dig-dispatches")).toBeNull();
  });
});
