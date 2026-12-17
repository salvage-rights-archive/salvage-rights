import { cleanup, render, screen, within } from "@testing-library/react";
import { createElement } from "react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { SOLARIS7_BAYS } from "../../data/solaris7-bays";
import { bayHref, initials } from "./archaeology";
import ArchaeologySitePage from "./ArchaeologySitePage";
import FanTroHomePage from "./FanTroHomePage";
import Solaris7BayPage from "./Solaris7BayPage";
import Solaris7Page from "./Solaris7Page";

afterEach(cleanup);

const show = (page: () => React.JSX.Element, at = "/") => render(<MemoryRouter initialEntries={[at]}>{createElement(page)}</MemoryRouter>);

describe("The Archaeology-TRO", () => {
  it("is a card of its own on the Fan TROs page, with a tile for each site and none of their contents", () => {
    show(FanTroHomePage);
    const card = screen.getByRole("region", { name: "Archaeology-TRO" });
    expect(within(card).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/battletech/fan-tros/archaeology/site?id=sampson",
      "/battletech/fan-tros/archaeology/site?id=pryderock",
      "/battletech/fan-tros/archaeology/solaris7",
    ]);
    expect(within(card).getByRole("link", { name: /Solaris7.*29 author bays · 141 works/ })).toBeTruthy();
    expect(within(card).queryByText("Ultra PPC")).toBeNull();
    expect(within(card).queryByText("Snowjeepney")).toBeNull();
  });

  it("opens each site on its own page with only that site's provenance and rows", () => {
    show(ArchaeologySitePage, "/?id=sampson");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Sampson Mechanized Industries (Nic's BattleTech Page)");
    expect(screen.getByText("Ultra PPC")).toBeTruthy();
    expect(screen.getByText("Posted by")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Catalog rows (21)" })).toBeTruthy();
    expect(screen.queryByText("Blazer Armor")).toBeNull();
    cleanup();
    show(ArchaeologySitePage, "/?id=pryderock");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Pryde Rock Industries / The Human Sphere");
    expect(screen.getAllByText("Blazer Armor").length).toBeGreaterThan(0);
    expect(screen.queryByText("Ultra PPC")).toBeNull();
  });

  it("gives Solaris7 a tile for every author, and no works on that page", () => {
    show(Solaris7Page);
    const bays = within(screen.getByRole("list", { name: "Author bays (29)" })).getAllByRole("link");
    expect(bays.map((link) => link.getAttribute("href"))).toEqual(SOLARIS7_BAYS.map((bay) => bayHref(bay.author)));
    expect(bays).toHaveLength(29);
    expect(document.querySelectorAll(".ft-bay-work")).toHaveLength(0);
  });

  it("opens every bay to that author's works alone", () => {
    for (const bay of SOLARIS7_BAYS) {
      show(Solaris7BayPage, bayHref(bay.author));
      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(bay.author);
      expect([...document.querySelectorAll(".ft-bay-work > summary .ft-entry__name")].map((name) => name.textContent)).toEqual(
        bay.works.map((work) => work.title),
      );
      cleanup();
    }
  });

  it("shows Thunder's 6 Legged mechs thread in full, then the rules as the team wrote them out, crediting Thunder", () => {
    show(Solaris7BayPage, bayHref("Thunder"));
    const thread = screen.getByRole("region", { name: "6 Legged mechs, the thread in full" });
    // The post has a non-breaking space after "A:", as the archived page does.
    expect(thread.textContent).toContain("A:\u00a0 6 legged mechs are only 1 level high.");
    expect(thread.textContent).toContain("Extendable \"turrets\"");
    const rules = screen.getByRole("region", { name: "Hexapod rules as the team wrote them out" });
    expect(rules.textContent).toContain("The six-legged 'Mech is Thunder's idea");
    expect(rules.textContent).toContain("Hit locations (rule F)");
    expect(document.querySelectorAll(".ft-thread")).toHaveLength(1);
  });

  it("says so when an address names no site or no bay", () => {
    show(ArchaeologySitePage, "/?id=nowhere");
    expect(screen.getByRole("heading", { name: "Site not found" })).toBeTruthy();
    cleanup();
    show(Solaris7BayPage, "/");
    expect(screen.getByRole("heading", { name: "Bay not found" })).toBeTruthy();
  });

  it("letters an emblem from the parts of a name", () => {
    expect(["Snowjeepney", "Cmdr_Kronos_Riker", "MajorTom", "Dark-1-2"].map(initials)).toEqual(["SN", "CKR", "MT", "D12"]);
  });
});
