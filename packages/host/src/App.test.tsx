import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { RouterProvider, createMemoryRouter } from "react-router";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COMMUNITY_LINKS, openStore, saveSettings, DEFAULT_SETTINGS } from "@salvage-rights/shared";
import { App } from "./App";
import { testGame } from "./test-games";

const mek = testGame("mek", { about: "about", oldPages: [{ from: "about/tables", to: "about/tables" }] });

function renderAt(path: string) {
  // The same shape main.tsx runs: a data router with one catch-all route holding the app.
  const router = createMemoryRouter([{ path: "*", element: <App modules={[mek]} /> }], {
    initialEntries: [path],
  });
  return render(<RouterProvider router={router} />);
}

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});

afterEach(() => {
  cleanup();
  document.title = "";
  document.body.className = "";
});

describe("host frame", () => {
  it("shows the site name as a link back to the games, and the four navigation links in the header", () => {
    renderAt("/about");
    const header = screen.getByRole("banner");
    const name = within(header).getByRole("link", { name: "Salvage Rights, back to Games" });
    expect(name.textContent).toBe("SALVAGE RIGHTS");
    expect(name.getAttribute("href")).toBe("/");
    const nav = within(header).getByRole("navigation", { name: "Site" });
    for (const name of ["Games", "Modules", "About", "Settings"]) {
      expect(within(nav).getByRole("link", { name })).toBeTruthy();
    }
  });

  it("names each game's license on the About page, with the way to the game's own", () => {
    renderAt("/about");
    const games = screen.getByRole("region", { name: "The games" });
    expect(games.id).toBe("credits");
    expect(within(games).getByRole("link", { name: "About Game mek" }).getAttribute("href")).toBe("/mek/about");
    expect(within(games).getByRole("listitem").textContent).toContain("license: Apache-2.0");
  });

  it("links to the source and the notices on the About page", () => {
    renderAt("/about");
    const source = screen.getByRole("region", { name: "Source code and licenses" });
    expect(within(source).getByRole("link", { name: /github\.com\/salvage-rights-archive\/salvage-rights/ })).toBeTruthy();
    expect(within(source).getByRole("link", { name: "Third-party notices" }).getAttribute("href")).toMatch(/third-party-notices\.txt$/);
  });

  it("has the feedback links on the About page and in the footer of every page", () => {
    renderAt("/about");
    for (const place of [screen.getByRole("region", { name: "Feedback and community" }), screen.getByRole("contentinfo")]) {
      for (const link of COMMUNITY_LINKS) {
        const found = within(place).getByRole("link", { name: `${link.label} (opens in a new tab)` });
        expect(found.getAttribute("href")).toBe(link.href);
        expect(found.getAttribute("rel")).toBe("noopener noreferrer");
      }
    }
  });

  it("sends an address that moved into a game on, with its query", () => {
    const replace = vi.spyOn(window.location, "replace").mockImplementation(() => undefined);
    renderAt("/about/tables?room=AB12C#top");
    expect(replace).toHaveBeenCalledWith("/mek/about/tables?room=AB12C#top");
    expect(screen.getByRole("link", { name: "Go to the page" }).getAttribute("href")).toBe("/mek/about/tables?room=AB12C#top");
    replace.mockRestore();
  });

  it("links to the Images page from the About page, and the page opens with its own title and a way back", async () => {
    renderAt("/about");
    const section = screen.getByRole("region", { name: "Images" });
    const link = within(section).getByRole("link", { name: /each image, the tool it was made with and its prompt/ });
    expect(link.getAttribute("href")).toBe("/about/images");
    await userEvent.click(link);
    const heading = await screen.findByRole("heading", { level: 1, name: "Images" });
    await waitFor(() => {
      expect(document.title).toBe("Images · Salvage Rights");
    });
    expect(heading).toBeTruthy();
    expect(screen.getByRole("link", { name: "Back to About" }).getAttribute("href")).toBe("/about");
    // About stays marked in the site navigation, being the page this one belongs to.
    expect(within(screen.getByRole("navigation", { name: "Site" })).getByRole("link", { name: "About" }).getAttribute("aria-current")).toBe("page");
  });

  it("shows the not-found page with a link to the landing page for an unknown path", () => {
    renderAt("/no/such/page");
    expect(screen.getByRole("heading", { name: "Nothing here" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Back to the landing page" }).getAttribute("href")).toBe("/");
  });

  it("moves focus to the heading and sets the title when navigating", async () => {
    renderAt("/");
    await userEvent.click(screen.getByRole("link", { name: "About" }));
    const heading = await screen.findByRole("heading", { name: "About Salvage Rights" });
    await waitFor(() => {
      expect(document.activeElement).toBe(heading);
    });
    expect(document.title).toBe("About Salvage Rights · Salvage Rights");
  });

  it("puts the chosen theme on the body", async () => {
    const store = await openStore("host");
    await saveSettings(store, { ...DEFAULT_SETTINGS, theme: "dark" });
    renderAt("/");
    await screen.findByRole("heading", { name: "Battlefield recovery and salvage for mecha tabletop games." });
    await waitFor(() => {
      expect(document.body.classList.contains("dark")).toBe(true);
    });
  });
});
