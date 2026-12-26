import { cleanup, configure, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { SOLARIS7_WRITINGS_TO_READ, SOLARIS7_WRITING_COUNT } from "../../data/solaris7-writings";
import Solaris7Page from "./Solaris7Page";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

afterEach(cleanup);

describe("the Solaris7 page's stories and articles", () => {
  it("lists every work once unfolded, links those that can be read, and finds one by its words", async () => {
    render(
      <MemoryRouter>
        <Solaris7Page />
      </MemoryRouter>,
    );
    const section = screen.getByRole("region", { name: `Stories and articles from the old site (${String(SOLARIS7_WRITING_COUNT)})` });
    const toggle = within(section).getByText("Show the list").closest("details")!;
    toggle.open = true;
    fireEvent(toggle, new Event("toggle"));
    const find = await within(section).findByLabelText("Find by title, author or words", undefined, { timeout: 5000 });
    expect(section.querySelectorAll("li")).toHaveLength(SOLARIS7_WRITING_COUNT);
    const links = [...section.querySelectorAll("li a")];
    expect(links).toHaveLength(SOLARIS7_WRITINGS_TO_READ);
    expect(links.every((link) => link.getAttribute("href")?.startsWith("https://web.archive.org/web/"))).toBe(true);
    // No mail address of an author.
    expect(section.textContent).not.toMatch(/\S@\S/);
    fireEvent.change(find, { target: { value: "narrow hulls" } });
    expect(within(section).getByRole("status").textContent).toBe("1 found");
    const hit = section.querySelector("li")!;
    expect(hit.textContent).toBe("Narrow Hulls (by Coalition, 2005-08-07)");
    expect(hit.closest("details")?.open).toBe(true);
  });
});
