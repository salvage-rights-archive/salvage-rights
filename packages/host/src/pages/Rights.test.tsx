import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { FAN_ARCHIVE_ROUTE, RIGHTS_PATH, RIGHTS_REQUEST_URL } from "@salvage-rights/shared";
import type { FamilyManifest } from "@salvage-rights/shared";
import { Footer } from "../components/Footer";
import { AppRoutes } from "../routes";
import { SettingsProvider } from "../settings-context";
import { fixtureFamily, fixtureGame, fixtureRoute } from "../test-fixtures";

afterEach(cleanup);

const keeper = fixtureFamily("keeper", { games: [fixtureGame("main", "Main", { routes: [{ ...fixtureRoute, path: FAN_ARCHIVE_ROUTE }] })] });
const plain = fixtureFamily("plain");

const renderAt = (path: string, families: FamilyManifest[]) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <SettingsProvider>
        <AppRoutes families={families} editionId="fixture" />
        <Footer families={families} />
      </SettingsProvider>
    </MemoryRouter>,
  );

describe("Names, privacy and copyright", () => {
  it("tells the owners of old bays how to ask, warns that the form is public, and prints no e-mail address", async () => {
    renderAt(RIGHTS_PATH, [keeper]);
    const owners = await screen.findByRole("region", { name: "Was one of these bays or armories yours?" });
    expect(within(owners).getByRole("link", { name: /Ask us to change something/ }).getAttribute("href")).toBe(RIGHTS_REQUEST_URL);
    expect(owners.textContent).toContain("That form is public.");
    expect(document.body.textContent).not.toMatch(/\S+@\S+\.\S+/);
  });

  it("is linked from About and from the footer", async () => {
    renderAt("/about", [keeper]);
    const links = await screen.findAllByRole("link", { name: "Names, privacy and copyright" });
    expect(links.map((link) => link.getAttribute("href"))).toEqual([RIGHTS_PATH, RIGHTS_PATH]);
  });

  it("is left out of a build that keeps no old fan sites", async () => {
    renderAt(RIGHTS_PATH, [plain]);
    expect(await screen.findByRole("heading", { level: 1, name: "Nothing here" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Names, privacy and copyright" })).toBeNull();
  });
});
