import "fake-indexeddb/auto";
import { cleanup, render, screen, within } from "@testing-library/react";
import { RouterProvider, createMemoryRouter } from "react-router";
import { IDBFactory } from "fake-indexeddb";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { COMMUNITY_LINKS, HOSTING_DOC_URL, communityLink } from "@salvage-rights/shared";
import type { FamilyManifest } from "@salvage-rights/shared";
import { App } from "../App";
import { fixtureFamily, fixtureGame, fixtureRoute } from "../test-fixtures";

/** A build with a game that has a shared table, and one whose games have none. The host finds out from the routes. */
const withTables = fixtureFamily("tables", { games: [fixtureGame("main", "Main", { routes: [fixtureRoute, { ...fixtureRoute, path: "shared-table" }] })] });
const withoutTables = fixtureFamily("plain");

function renderAt(path: string, families: FamilyManifest[] = [withTables]) {
  const router = createMemoryRouter([{ path: "*", element: <App families={families} editionId="testbed-edition" /> }], {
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

describe("the About page's feedback section", () => {
  it("has a button for a bug, an enhancement, a comment and a community server, each to the right address", () => {
    renderAt("/about");
    const section = screen.getByRole("region", { name: "Feedback and community" });
    for (const link of COMMUNITY_LINKS) {
      const button = within(section).getByRole("link", { name: `${link.label} (opens in a new tab)` });
      expect(button.getAttribute("href")).toBe(link.href);
      expect(button.getAttribute("target")).toBe("_blank");
      expect(button.getAttribute("rel")).toBe("noopener noreferrer");
    }
  });

  it("points to the page on hosting a table", () => {
    renderAt("/about");
    const section = screen.getByRole("region", { name: "Feedback and community" });
    expect(within(section).getByRole("link", { name: "host your own table" }).getAttribute("href")).toBe("/about/host-a-table");
  });
});

describe("the footer on every page", () => {
  it("offers the same four links", () => {
    renderAt("/");
    const footer = screen.getByRole("contentinfo");
    const list = within(footer).getByRole("list", { name: "Feedback and community" });
    for (const link of COMMUNITY_LINKS) {
      const found = within(list).getByRole("link", { name: `${link.label} (opens in a new tab)` });
      expect(found.getAttribute("href")).toBe(link.href);
      expect(found.getAttribute("rel")).toBe("noopener noreferrer");
    }
  });
});

describe("the Host your own table page", () => {
  it("is a page of the site, under About, with its own heading and a way back", () => {
    renderAt("/about/host-a-table");
    expect(screen.getByRole("heading", { level: 1, name: "Host your own table" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Back to About" }).getAttribute("href")).toBe("/about");
    // The About link in the header stays marked as the place the reader is.
    const nav = within(screen.getByRole("banner")).getByRole("navigation", { name: "Site" });
    expect(within(nav).getByRole("link", { name: "About" }).className).toContain("active");
  });

  it("explains what the server is, where it can run and the steps", () => {
    renderAt("/about/host-a-table");
    for (const name of [
      "What the table server is",
      "Our free server is extremely limited",
      "Where you can host it",
      "Steps for Cloudflare Workers",
      "Point your game at your server",
      "Host a server for the community",
    ]) {
      expect(screen.getByRole("heading", { level: 2, name })).toBeTruthy();
    }
    const steps = screen.getByRole("region", { name: "Steps for Cloudflare Workers" });
    expect(steps.textContent).toContain("npx wrangler@4 login");
    expect(steps.textContent).toContain("npx wrangler@4 d1 create salvage-tables");
    expect(steps.textContent).toContain("SITE_BASE=/ npm run build:free");
    expect(steps.textContent).toContain("npx wrangler@4 deploy -c deploy/sites/wrangler.jsonc");
    const where = screen.getByRole("region", { name: "Where you can host it" });
    for (const host of ["Cloudflare Workers.", "FreeBuff Sites.", "Your own computer.", "Somewhere else."]) {
      expect(within(where).getByText(host)).toBeTruthy();
    }
  });

  it("says how to point the game at a server, with ?server= and how to forget it", () => {
    renderAt("/about/host-a-table");
    const point = screen.getByRole("region", { name: "Point your game at your server" });
    expect(point.textContent).toContain("?server=");
    expect(point.textContent).toContain("?server=none");
    expect(point.textContent).toContain("https://");
  });

  it("links to the full written instructions and offers a button to host for the community", () => {
    renderAt("/about/host-a-table");
    const full = screen.getByRole("link", { name: "The full instructions (opens in a new tab)" });
    expect(full.getAttribute("href")).toBe(HOSTING_DOC_URL);
    const community = screen.getByRole("region", { name: "Host a server for the community" });
    expect(community.textContent).toContain("would be appreciated");
    const host = within(community).getByRole("link", { name: "Host a community server (opens in a new tab)" });
    expect(host.getAttribute("href")).toBe(communityLink("host").href);
  });

  it("carries no email address", () => {
    renderAt("/about/host-a-table");
    const main = screen.getByRole("main");
    expect(main.textContent).not.toMatch(/\S+@\S+\.\S+/);
    expect(main.querySelector('a[href^="mailto:"]')).toBeNull();
  });
});

describe("a build with no shared table", () => {
  const without = [withoutTables];

  it("keeps the bug, enhancement and comment buttons on About, and leaves out the community server button and the hosting link", () => {
    renderAt("/about", without);
    const section = screen.getByRole("region", { name: "Feedback and community" });
    for (const id of ["bug", "enhancement", "comment"] as const) {
      const link = communityLink(id);
      expect(within(section).getByRole("link", { name: `${link.label} (opens in a new tab)` }).getAttribute("href")).toBe(link.href);
    }
    expect(within(section).queryByRole("link", { name: /Host a community server/ })).toBeNull();
    expect(within(section).queryByRole("link", { name: "host your own table" })).toBeNull();
    expect(section.textContent).not.toContain("table");
  });

  it("keeps the three links in the footer and leaves out the community server link", () => {
    renderAt("/", without);
    const list = within(screen.getByRole("contentinfo")).getByRole("list", { name: "Feedback and community" });
    expect(within(list).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(
      ["bug", "enhancement", "comment"].map((id) => communityLink(id as "bug").href),
    );
  });

  it("has no Host your own table page: the address is the not-found page", () => {
    renderAt("/about/host-a-table", without);
    expect(screen.getByRole("heading", { level: 1, name: "Nothing here" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Host your own table" })).toBeNull();
  });
});

describe("a build with a shared table", () => {
  it("offers the community server button and the hosting link everywhere", () => {
    renderAt("/about");
    const section = screen.getByRole("region", { name: "Feedback and community" });
    expect(within(section).getByRole("link", { name: /Host a community server/ })).toBeTruthy();
    cleanup();
    renderAt("/", [withTables]);
    const list = within(screen.getByRole("contentinfo")).getByRole("list", { name: "Feedback and community" });
    expect(within(list).getAllByRole("link")).toHaveLength(4);
  });

  it("does not count a game that is not ready, because its table page is not served", () => {
    const waiting = fixtureFamily("waiting", { games: [fixtureGame("main", "Main", { ready: false, routes: [{ ...fixtureRoute, path: "shared-table" }] })] });
    renderAt("/about", [waiting]);
    expect(screen.queryByRole("link", { name: /Host a community server/ })).toBeNull();
  });
});

describe("the Table server box", () => {
  it("is in Settings in a build with a shared table, with its field and three buttons", async () => {
    renderAt("/settings");
    const box = await screen.findByRole("group", { name: "Table server" });
    expect(within(box).getByLabelText("Your table server address")).toBeTruthy();
    for (const name of ["Save", "Use our free server", "Test the server"]) {
      expect(within(box).getByRole("button", { name })).toBeTruthy();
    }
  });

  it("is not in Settings in a build with no shared table", async () => {
    renderAt("/settings", [withoutTables]);
    await screen.findByRole("group", { name: "Theme" });
    expect(screen.queryByRole("group", { name: "Table server" })).toBeNull();
    expect(screen.queryByLabelText("Your table server address")).toBeNull();
  });

  it("is on the Host your own table page, where the way to point the game at a server is explained", () => {
    renderAt("/about/host-a-table");
    const point = screen.getByRole("region", { name: "Point your game at your server" });
    expect(within(point).getByRole("group", { name: "Table server" })).toBeTruthy();
    expect(point.textContent).toContain("Test the server");
    expect(point.textContent).toContain("Copy the join link");
    expect(point.textContent).toContain("?server=none");
    // The page no longer tells a player that the browser may refuse a server of their own.
    expect(point.textContent).not.toContain("strict browser policy");
    expect(point.textContent).toContain("any secure (https) address");
  });

  it("is not anywhere in a build with no shared table, including the About page and the footer", () => {
    renderAt("/about", [withoutTables]);
    expect(screen.queryByRole("group", { name: "Table server" })).toBeNull();
  });
});
