import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import type { FamilyManifest } from "@salvage-rights/shared";
import { fixtureFamily } from "../test-fixtures";
import { About } from "./About";

afterEach(cleanup);

const RULES = "https://www.xbox.com/en-US/developers/rules";

function family(credits: Partial<FamilyManifest["credits"]>): FamilyManifest {
  return fixtureFamily("linked", { name: "Linked Family", credits: { owner: "Fixture Owner Ltd", license: "Apache-2.0", notes: [], ...credits } });
}

function renderAbout(families: FamilyManifest[]) {
  return render(
    <MemoryRouter>
      <About families={families} editionId="fixture-edition" />
    </MemoryRouter>,
  );
}

describe("About: addresses in a family's credits", () => {
  it("shows an https address in the owner line as a link that opens in a new tab, with a hint for a screen reader", () => {
    renderAbout([family({ owner: `Made under the Rules. The Rules are at ${RULES}. Nothing else.` })]);
    const block = screen.getByRole("region", { name: "Linked Family" });
    const link = within(block).getByRole("link", { name: `${RULES} (opens in a new tab)` });
    expect(link.getAttribute("href")).toBe(RULES);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    // The words around the link are still text, and the full stop is not in the link.
    expect(link.parentElement?.textContent).toBe(`Made under the Rules. The Rules are at ${RULES} (opens in a new tab). Nothing else.`);
    // The hint is for a screen reader alone.
    expect(link.querySelector(".sr-visually-hidden")?.textContent).toBe(" (opens in a new tab)");
  });

  it("shows an address in a note as a link, without the bracket that closes it", () => {
    renderAbout([family({ notes: ["Start a thread on our GitHub repository (https://github.com/example/example/discussions), or open an issue."] })]);
    const link = screen.getByRole("link", { name: /github\.com\/example\/example\/discussions/ });
    expect(link.getAttribute("href")).toBe("https://github.com/example/example/discussions");
    expect(link.closest("li")?.textContent).toContain("repository (https://github.com/example/example/discussions (opens in a new tab)), or open an issue.");
  });

  it("makes no link of an address that is not https, and none from markup in the text", () => {
    renderAbout([
      family({
        owner: "See http://example.org/a and javascript:alert(1) and <a href=\"javascript:alert(1)\">click</a>",
        notes: ["<img src=x onerror=alert(1)> mailto:someone@example.org"],
      }),
    ]);
    const block = screen.getByRole("region", { name: "Linked Family" });
    expect(within(block).queryAllByRole("link")).toHaveLength(0);
    expect(block.querySelector("a, img")).toBeNull();
    expect(block.textContent).toContain("<a href=\"javascript:alert(1)\">click</a>");
    expect(block.textContent).toContain("<img src=x onerror=alert(1)>");
  });

  it("leaves a credit line with no address as it was", () => {
    renderAbout([family({ owner: "Fixture Owner Ltd", notes: ["Plain note."] })]);
    const block = screen.getByRole("region", { name: "Linked Family" });
    expect(within(block).queryAllByRole("link")).toHaveLength(0);
    expect(within(block).getByText("Fixture Owner Ltd")).toBeTruthy();
    expect(within(block).getByText("Plain note.")).toBeTruthy();
  });
});
