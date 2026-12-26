import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PagedList } from "./PagedList";

afterEach(cleanup);

const items = Array.from({ length: 25 }, (_, i) => ({ key: `row-${String(i + 1)}`, text: `Row ${String(i + 1)}`, node: <input aria-label={`Row ${String(i + 1)}`} /> }));
const shown = () => screen.getAllByRole("listitem").length;

describe("a list ten rows at a time", () => {
  it("shows a page, turns it, and keeps what was typed in a row of another page", () => {
    render(<PagedList items={items} noun={["row", "rows"]} />);
    expect(shown()).toBe(10);
    fireEvent.change(screen.getByRole("textbox", { name: "Row 1" }), { target: { value: "kept" } });
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByRole("status").textContent).toBe("25 rows. Page 2 of 3.");
    expect(screen.queryByRole("textbox", { name: "Row 1" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Row 1" }).value).toBe("kept");
  });

  it("finds a row by its words, and says how many it found", () => {
    render(<PagedList items={items} noun={["row", "rows"]} />);
    fireEvent.change(screen.getByRole("searchbox", { name: "Search the rows" }), { target: { value: "24" } });
    expect(shown()).toBe(1);
    expect(screen.getByRole("status").textContent).toBe("1 row.");
  });

  it("opens on the page of the row a link leads to, and has neither search nor pages for a short list", () => {
    const { rerender } = render(<PagedList items={items} noun={["row", "rows"]} open="row-23" />);
    expect(screen.getByRole("textbox", { name: "Row 23" })).toBeTruthy();
    rerender(<PagedList items={items} noun={["row", "rows"]} open="row-12" />);
    expect(screen.getByRole("textbox", { name: "Row 12" })).toBeTruthy();
    rerender(<PagedList items={items.slice(0, 5)} noun={["row", "rows"]} />);
    expect(shown()).toBe(5);
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});
