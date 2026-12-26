import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { PagePart, PageTabs } from "./PageTabs";

function Address() {
  const { pathname, search } = useLocation();
  return <p data-testid="address">{`${pathname}${search}`}</p>;
}
const open = (address: string) =>
  render(
    <MemoryRouter initialEntries={[address]}>
      <PageTabs label="Parts">
        <PagePart id="one" name="One">
          <input aria-label="Name" />
        </PagePart>
        <PagePart id="two" name="Two" count={1200}>
          <h2 id="deep">Second</h2>
        </PagePart>
        <PagePart id="three" name="Three">
          <p>Third</p>
        </PagePart>
      </PageTabs>
      <Address />
    </MemoryRouter>,
  );

afterEach(cleanup);

describe("the tabs of a page", () => {
  it("shows one part, and keeps what was typed in another", async () => {
    const user = userEvent.setup();
    open("/page?id=7");
    await user.type(screen.getByLabelText("Name"), "Atlas");
    await user.click(screen.getByRole("tab", { name: "Two 1,200" }));
    expect(screen.getByRole("heading", { name: "Second" })).toBeTruthy();
    expect(screen.queryByRole("textbox", { name: "Name" })).toBeNull();
    expect(screen.getByTestId("address").textContent).toBe("/page?id=7&tab=two");
    await user.click(screen.getByRole("tab", { name: "One" }));
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Name" }).value).toBe("Atlas");
  });
  it("opens the part the address names, or the one that holds the linked place", async () => {
    open("/page?tab=three");
    expect(screen.getByText("Third").closest("[hidden]")).toBeNull();
    cleanup();
    open("/page#deep");
    expect(await screen.findAllByRole("heading", { name: "Second" })).toHaveLength(1);
  });
  it("moves along the row with the arrow keys", async () => {
    const user = userEvent.setup();
    open("/page");
    screen.getByRole("tab", { name: "One" }).focus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Three" }).getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement?.textContent).toBe("Three");
  });

  it("keeps the choice out of the address where a form asks before the address changes, and opens on the part asked for", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/?tab=one"]}>
        <PageTabs label="Parts" local start="two">
          <PagePart id="one" name="One">
            First
          </PagePart>
          <PagePart id="two" name="Two">
            Second
          </PagePart>
        </PageTabs>
      </MemoryRouter>,
    );
    expect(screen.getByRole("tab", { name: "Two" }).getAttribute("aria-selected")).toBe("true");
    await user.click(screen.getByRole("tab", { name: "One" }));
    expect(screen.getByRole("tabpanel").textContent).toBe("First");
  });
});
