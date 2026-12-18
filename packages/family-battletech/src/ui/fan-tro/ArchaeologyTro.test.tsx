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
    expect(screen.getByRole("heading", { name: "Catalog rows (22)" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Designs (31)" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Pages of the site (36)" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "The History of Sampson" }).textContent).toContain("3rd Panzer Brigade");
    expect(screen.getByRole("region", { name: "Sampson Design Philosophies" }).textContent).toContain("By Nic and Chris");
    expect(screen.queryByText("Blazer Armor")).toBeNull();
    cleanup();
    show(ArchaeologySitePage, "/?id=pryderock");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Pryde Rock Industries / The Human Sphere");
    expect(screen.getAllByText("Blazer Armor").length).toBeGreaterThan(0);
    expect(screen.queryByText("Ultra PPC")).toBeNull();
  });

  it("prints each Sampson stat page's TRO header above its notes, as the page prints it, and none for the Net Mechs pages", () => {
    show(ArchaeologySitePage, "/?id=sampson");
    const jaeger = screen.getByLabelText("Jaeger HNT-03J: technical readout");
    expect(jaeger.textContent).toContain("Sampson 937HNT Carbon Core");
    expect(jaeger.textContent).toContain("Sampson God-Eye 2");
    expect([...jaeger.querySelectorAll(".ft-tro__items li")].map((li) => li.textContent)).toEqual([
      "1 Sampson Iron Fist Gauss Cannon",
      "1 Sampson Purifier ER Particle Cannon",
      "1 Sampson Hellripper Ultra-10 100mm Autocannon",
    ]);
    expect(screen.getByLabelText("Halifax Exploratory Cruiser: technical readout").textContent).toContain("Drive core integrity");
    expect(screen.queryByLabelText("Night Wolf: technical readout")).toBeNull();
    expect(document.querySelectorAll(".ft-tro")).toHaveLength(24);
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

  it("links Thunder's 6 Legged mechs thread and its archive.org copy, then gives our fluff and rules, crediting Thunder", () => {
    show(Solaris7BayPage, bayHref("Thunder"));
    expect(screen.getByRole("link", { name: "Archive.org copy" }).getAttribute("href")).toBe("https://web.archive.org/web/20260516075618/http://solaris7.com/thread/6-legged-mechs/");
    const rules = screen.getByRole("region", { name: "Hexapod rules as the team wrote them out" });
    expect(rules.textContent).toContain("game mechanics are Thunder's idea");
    expect(rules.textContent).toContain("Hit locations (rule F)");
    expect(rules.textContent).toContain("Capabilities");
    // Thunder's own words are linked, not copied.
    expect(document.body.textContent).not.toContain("El Basic Fluff");
  });

  it("shows the extendable turret, our write-up of the other idea in the same thread", () => {
    show(Solaris7BayPage, bayHref("Thunder"));
    const rules = screen.getByRole("region", { name: "Extendable turret rules as the team wrote them out" });
    expect(rules.textContent).toContain("extendable turret and its game mechanics are Thunder's idea");
    expect(rules.textContent).toContain("Being fired on (rule E)");
  });

  it("puts a green check on every entry that is built and in the game, and on a family once all of it is", () => {
    show(Solaris7BayPage, bayHref("Thunder"));
    const built = screen.getAllByRole("img", { name: "Built and in the game" });
    expect(built).toHaveLength(1);
    expect(built[0]?.closest("summary")?.textContent).toContain("6 Legged mechs");
    cleanup();
    show(FanTroHomePage);
    const card = screen.getByRole("region", { name: "Archaeology-TRO" });
    // Sampson's equipment rows and all thirty-one of its designs are built, so the site is.
    const sampson = within(card).getByRole("link", { name: /Sampson/ });
    expect(within(sampson).getByRole("img", { name: "Built and in the game" })).toBeTruthy();
    const pryde = within(card).getByRole("link", { name: /Pryde Rock/ });
    expect(within(pryde).getByRole("img", { name: "Built and in the game" })).toBeTruthy();
    expect(pryde.querySelector(".ft-emblem--built")).not.toBeNull();
    const solaris7 = within(card).getByRole("link", { name: /Solaris7/ });
    expect(within(solaris7).queryByRole("img", { name: "Built and in the game" })).toBeNull();
    cleanup();
    show(ArchaeologySitePage, "/?id=sampson");
    expect(screen.getAllByRole("img", { name: "Built and in the game" }).length).toBeGreaterThan(0);
    // Each design entry links the units built from it: the Avenger series' five tanks, the Halifax on the BattleSpace section.
    expect(screen.getByRole("link", { name: "Avenger AVG-5: Record sheet" }).getAttribute("href")).toBe("/battletech/classic/vehicle-sheet?id=sampson-avenger-avg-5");
    expect(screen.getAllByRole("link", { name: /^Avenger AVG-\d: Open$/ })).toHaveLength(5);
    expect(screen.getByRole("link", { name: "Halifax Exploratory Cruiser: Open" }).getAttribute("href")).toBe("/battletech/aerotech/editor?id=sampson-halifax-exploratory-cruiser");
    expect(screen.queryByRole("link", { name: "Halifax Exploratory Cruiser: Alpha Strike card" })).toBeNull();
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
