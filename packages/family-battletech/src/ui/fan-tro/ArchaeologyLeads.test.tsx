import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createElement } from "react";
import { MemoryRouter } from "react-router";
import { loadDigest } from "@salvage-rights/shared";
import { afterEach, describe, expect, it } from "vitest";
import { ARCHAEOLOGY_LEADS, LEAD_KINDS } from "../../data/archaeology-leads";
import type { ArchaeologyLead, LeadKind } from "../../data/archaeology-leads";
import { ARCHAEOLOGY_SITES } from "../../data/archaeology-tro";
import { SITE_RULES, rulePageOf } from "../../data/site-rules";
import { SITE_SCENARIOS } from "../../data/site-scenarios";
import { SOLARIS7_AUTHOR_BAYS } from "../../data/solaris7-bays";
import { bayHref, leadDigest, leadMeta, leadState, leadTotals, leadWorkCount, scenarioHref, siteHref, totalLine } from "./archaeology";
import ArchaeologySitePage from "./ArchaeologySitePage";
import { NOT_BUILT } from "./fan-lists";
import { FAN_UNITS } from "./fan-units";
import GearItemPage from "./GearItemPage";
import RulePage from "./RulePage";
import ScenarioPage from "./ScenarioPage";
import SitesPage from "./SitesPage";

afterEach(cleanup);

const show = (page: () => React.JSX.Element, at = "/") => render(<MemoryRouter initialEntries={[at]}>{createElement(page)}</MemoryRouter>);

describe("The sites found but not built yet", () => {
  it("has unique ids that never repeat a site with a page of its own", () => {
    const ids = ARCHAEOLOGY_LEADS.map((lead) => lead.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const own of [...ARCHAEOLOGY_SITES.map((site) => site.id), "solaris7", "pryderock", "sampson"]) expect(ids).not.toContain(own);
    expect(ARCHAEOLOGY_LEADS.length).toBeGreaterThan(80);
  });

  it("gives every site a work to count or the pages saved as its reason to be listed, and no e-mail address", () => {
    for (const lead of ARCHAEOLOGY_LEADS) {
      expect(leadWorkCount(lead), lead.id).toBeGreaterThan(0);
      for (const [kind, count] of Object.entries(lead.counts)) {
        expect(LEAD_KINDS, lead.id).toContain(kind);
        expect(count, lead.id).toBeGreaterThan(0);
      }
      expect(lead.credit.trim(), lead.id).not.toBe("");
      expect(lead.url, lead.id).toMatch(/^https?:\/\//);
      expect(JSON.stringify(lead), lead.id).not.toMatch(/\S+@\S+\.\S+/);
      if (lead.bay !== undefined) expect(SOLARIS7_AUTHOR_BAYS.map((bay) => bay.author), lead.id).toContain(lead.bay);
    }
  });

  it("lists titles that add up to the counts, kind by kind, with no e-mail address", async () => {
    for (const lead of ARCHAEOLOGY_LEADS) {
      const titles = await loadDigest<Readonly<Partial<Record<LeadKind, readonly string[]>>>>(leadDigest(lead));
      for (const kind of LEAD_KINDS) expect(titles[kind]?.length, `${lead.id} ${kind}`).toBe(lead.counts[kind]);
      for (const list of Object.values(titles)) for (const title of list) expect(title.trim(), lead.id).not.toBe("");
      expect(JSON.stringify(titles), lead.id).not.toMatch(/\S+@\S+\.\S+/);
    }
  });

  it("marks every site with the orange X, from the wiring code, but for those that are built, and turns it yellow or green when games are added", () => {
    expect(ARCHAEOLOGY_LEADS.filter((lead) => leadState(lead) !== "none").map((lead) => [lead.id, leadState(lead)])).toEqual([["dragons-teeth", "all"], ["dragonshobbies", "all"], ["fanonwiki", "some"], ["battletechfuture", "all"], ["prideanthology", "all"], ["bcg3025", "all"], ["cavalier_cavalry", "all"], ["comstar_home_blog", "all"], ["aanhet", "all"], ["damageinc", "some"], ["marauder", "some"], ["gaussbear", "some"], ["ajfroggie", "all"], ["henderson", "some"], ["mex", "some"], ["oldbattletech", "all"], ["reggnet_darkphoenix", "some"], ["btbooks_ru", "all"], ["tro42", "all"]]);
    const sample = NOT_BUILT[0] as ArchaeologyLead;
    expect(leadState({ ...sample, builtIn: ["Classic"] })).toBe("some");
    expect(leadState({ ...sample, builtIn: ["Classic", "Alpha Strike"] })).toBe("all");
  });

  it("states the scope in one line: sites, works and the kinds", () => {
    // The built sites and those whose files import are not among the "not built yet".
    expect(NOT_BUILT.length).toBe(ARCHAEOLOGY_LEADS.filter((lead) => lead.builtIn === undefined && lead.importable === undefined).length);
    const totals = leadTotals(NOT_BUILT);
    expect(totals.sites).toBe(NOT_BUILT.length);
    expect(totals.works).toBe(NOT_BUILT.reduce((sum, lead) => sum + leadWorkCount(lead), 0));
    expect(totals.kinds.reduce((sum, [, count]) => sum + count, 0)).toBe(totals.works);
    show(SitesPage);
    expect(screen.getByText(`Not built yet: ${totalLine(totals)}`)).toBeTruthy();
  });

  it("lists the sites with their marks, and filters them by name, maker, state and kind", () => {
    show(SitesPage, "/?state=Found%2C+not+built+yet");
    expect(screen.getByRole("status").textContent).toMatch(new RegExp(`^${String(NOT_BUILT.length)} sites\\.`));
    const rows = within(screen.getByRole("list", { name: "Recovered sites" })).getAllByRole("link");
    for (const row of rows) expect(within(row).getByRole("img", { name: /^Not in any game yet/ })).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Search by site or maker"), { target: { value: "puntonadir" } });
    expect(screen.getByRole("link", { name: /^Puntonadir/ }).getAttribute("href")).toBe(siteHref("puntonadir"));
    fireEvent.change(screen.getByLabelText("Search by site or maker"), { target: { value: "" } });
    fireEvent.change(screen.getByLabelText("Sites with"), { target: { value: "Maps" } });
    const withMaps = NOT_BUILT.filter((lead) => lead.counts.Maps !== undefined);
    expect(withMaps.length).toBeGreaterThan(3);
    expect(screen.getByRole("status").textContent).toMatch(new RegExp(`^${String(withMaps.length)} sites\\.`));
  });

  it("opens a site on a page of its own with its credit, addresses and counts, and the orange mark", async () => {
    const lead = ARCHAEOLOGY_LEADS.find((one) => one.id === "iscs") as ArchaeologyLead;
    show(ArchaeologySitePage, `/?id=${lead.id}`);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(lead.title);
    expect(screen.getByText(leadMeta(lead))).toBeTruthy();
    expect(screen.getByText("Credited to")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Original page" }).getAttribute("href")).toBe(lead.url);
    expect(screen.getByText(/^Maps: 23$/)).toBeTruthy();
    expect(screen.getAllByRole("img", { name: /^Not in any game yet/ }).length).toBeGreaterThan(0);
    const mapsGroup = (await screen.findByText(/^Maps \(23\)$/)).closest("details") as HTMLElement;
    expect(within(mapsGroup).getAllByRole("listitem")).toHaveLength(23);
    fireEvent.change(screen.getByLabelText("Filter titles"), { target: { value: "zzzqq" } });
    expect(screen.queryByText(/^Maps \(/)).toBeNull();
  });

  it("links the GeoCities half of Lionel Industries to its Solaris7 bay", () => {
    show(ArchaeologySitePage, "/?id=geo-lonewolf");
    expect(screen.getByRole("link", { name: "Its Solaris7 bay" }).getAttribute("href")).toBe(bayHref("LoneWolf"));
  });

  it("leads from the Dragon's Hobbies site to its 'Mechs, its item and its rules in the app", () => {
    show(ArchaeologySitePage, "/?id=dragonshobbies");
    const own = FAN_UNITS.filter((unit) => unit.maker === "Dragon's Hobbies");
    expect(own.filter((unit) => unit.base !== true)).toHaveLength(61);
    expect(screen.getByRole("link", { name: "Its 61 'Mechs" }).getAttribute("href")).toBe("/battletech/fan-tros/units?maker=Dragon's%20Hobbies");
    expect(screen.getByRole("link", { name: "The Hedgehog" }).getAttribute("href")).toContain("hedgehog-remote-detonation-system-is");
    expect(screen.getByRole("link", { name: "Its table rules" }).getAttribute("href")).toContain("rule?id=dragonshobbies");
  });

  it("counts the designs built from a site by kind, and links one that another maker's page shows too", () => {
    show(ArchaeologySitePage, "/?id=tro42");
    const units = "/battletech/fan-tros/units";
    const maker = "maker=DropShipCommand%20Tech%20Readout";
    const hrefOf = (name: string): string | null => screen.getByRole("link", { name }).getAttribute("href");
    expect(hrefOf("123 of its 'Mechs, in 242 layouts")).toBe(`${units}?${maker}&type='Mech`);
    expect(hrefOf("4 of its aerospace fighters")).toBe(`${units}?${maker}&type=Aerospace%20fighter`);
    expect(hrefOf("2 of its DropShips")).toBe(`${units}?${maker}&type=DropShip`);
    expect(hrefOf("4 of its WarShips")).toBe(`${units}?${maker}&type=WarShip`);
    expect(hrefOf("46 of its vehicles")).toBe(`${units}?${maker}&type=Vehicle`);
    expect(hrefOf("Whiplash, from Solaris7 armories")).toBe(`${units}/unit?id=solaris7-file-whiplash3317-omni`);
    cleanup();
    show(ArchaeologySitePage, "/?id=btbooks_ru");
    expect(screen.getAllByRole("link", { name: /^\d+ of its / }).map((link) => link.textContent)).toEqual(["46 of its 'Mechs, in 51 layouts", "13 of its vehicles", "11 of its support vehicles", "16 of its battle armor suits", "9 of its aerospace fighters", "3 of its WarShips"]);
  });

  it("links the pages that give Atlas7D's files, and says how to import them", () => {
    show(ArchaeologySitePage, "/?id=atlas7d");
    const part = screen.getByRole("region", { name: "Bring its designs into the app" });
    const pages = within(part).getAllByRole("link").filter((link) => link.getAttribute("href")?.startsWith("http://www.atlas7d.freeservers.com/") === true);
    expect(pages).toHaveLength(12);
    // The site refuses a .zip asked for from elsewhere, so its page is linked.
    for (const link of pages) expect(link.getAttribute("href")).toMatch(/\.htm$/);
    expect(within(part).getByRole("link", { name: "vehicles" }).getAttribute("href")).toBe("/battletech/classic/home?type=vehicle");
  });

  it("links Old BattleTech's packs themselves, and says what the app reads of them", () => {
    show(ArchaeologySitePage, "/?id=oldbattletech");
    const part = screen.getByRole("region", { name: "Bring its designs into the app" });
    const packs = within(part).getAllByRole("link").filter((link) => link.getAttribute("href")?.endsWith(".zip") === true);
    expect(packs).toHaveLength(28);
    // The site's packs of official designs are left to the site.
    expect(part.innerHTML).not.toMatch(/dbmechs|projectphoenix/);
    expect(within(part).getByText(/We tried all 824 files/)).toBeTruthy();
  });

  it("links the Zhukov AU's folders of MegaMek files, and says where each kind goes", () => {
    show(ArchaeologySitePage, "/?id=zhukov_au");
    const part = screen.getByRole("region", { name: "Bring its designs into the app" });
    expect(within(part).getAllByRole("link").filter((link) => link.getAttribute("href")?.startsWith("https://drive.google.com/") === true)).toHaveLength(5);
    expect(within(part).getByText(/We tried all 1,059 files/)).toBeTruthy();
    expect(within(part).getByRole("link", { name: "aerospace" }).getAttribute("href")).toBe("/battletech/classic/home?type=aero");
  });

  it("gives every site's table rules a page of their own, reached from the site and back", () => {
    for (const site of SITE_RULES) {
      const lead = ARCHAEOLOGY_LEADS.find((one) => one.id === site.id);
      // A site that is gone links the saved copies of its pages.
      if (lead?.offline === true) for (const [, url] of site.pages) expect(url).toMatch(/^https:\/\/web\.archive\.org\//);
      show(ArchaeologySitePage, `/?id=${site.id}`);
      expect(screen.getByRole("link", { name: site.rulePage === undefined ? "Its table rules" : `Rules: ${site.name}` }).getAttribute("href"), site.id).toMatch(new RegExp(`rule\\?id=${rulePageOf(site)}$`));
      cleanup();
      show(RulePage, `/?id=${rulePageOf(site)}`);
      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(site.name);
      expect(screen.getByRole("link", { name: `From ${site.maker}` }).getAttribute("href")).toBe(siteHref(site.id));
      expect(screen.getAllByRole("link", { name: /: original page$/ })).toHaveLength(site.pages.length);
      expect(screen.queryAllByRole("link", { name: "In English, by Google" }), site.id).toHaveLength(site.language === undefined ? 0 : 1);
      expect(new Set(site.rules.map((rule) => rule.title)).size, site.id).toBe(site.rules.length);
      cleanup();
    }
  });

  it("shows the Gauss Bear's card game rules word for word, with their tables", async () => {
    expect(new Set(SITE_RULES.map(rulePageOf)).size).toBe(SITE_RULES.length);
    show(RulePage, "/?id=gaussbear-cards");
    expect(await screen.findByRole("heading", { name: "The rules, word for word" })).toBeTruthy();
    expect(await screen.findByRole("heading", { name: "Converting Speed (or why is the Dasher so quick)" })).toBeTruthy();
    expect(screen.getByText(/^To get the final Attack value simply add all the damage/)).toBeTruthy();
    const costs = within(screen.getByRole("region", { name: "Armor/Struct., Fast Mech, Mod. Mech, Slow Mech" }));
    // An armor of 3/11 is for slow 'Mechs alone: the page leaves the other two blank.
    expect(costs.getByRole("rowheader", { name: "3/11" }).closest("tr")?.textContent).toBe("3/112");
    expect(costs.getAllByRole("row")).toHaveLength(27);
  });

  it("gives every scenario a page of its own, reached from its site and back", () => {
    expect(new Set(SITE_SCENARIOS.map((one) => one.id)).size).toBe(SITE_SCENARIOS.length);
    for (const one of SITE_SCENARIOS) {
      const lead = ARCHAEOLOGY_LEADS.find((site) => site.id === one.site);
      expect(lead, one.id).toBeDefined();
      if (lead?.offline === true) expect(one.url, one.id).toMatch(/^https:\/\/web\.archive\.org\//); // gone: the saved copy
      show(ArchaeologySitePage, `/?id=${one.site}`);
      expect(screen.getByRole("link", { name: `Scenario: ${one.name}` }).getAttribute("href")).toBe(scenarioHref(one.id));
      cleanup();
      show(ScenarioPage, `/?id=${one.id}`);
      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(one.name);
      expect(screen.getByRole("link", { name: `From ${one.maker}` }).getAttribute("href")).toBe(siteHref(one.site));
      expect(screen.getByRole("link", { name: /^(?:Original page|Saved copy of the page)/ }).getAttribute("href")).toBe(one.url);
      expect(screen.queryAllByRole("link", { name: "In English, by Google" })).toHaveLength(one.language === undefined || one.url.endsWith(".pdf") ? 0 : 1); // Google does not open a PDF by its address.
      expect(screen.queryAllByRole("link", { name: /: its page$/ }).map((link) => link.getAttribute("href")), one.id).toEqual((one.pages ?? []).map(([, url]) => url));
      cleanup();
    }
    show(ScenarioPage, "/?id=nowhere");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Not found");
  });

  it("says how many of a site's MegaMek files open, and which do not", () => {
    show(ArchaeologySitePage, "/?id=jeremylt");
    expect(screen.getByText(/We tried all 25 files and 23 open \(not a support VTOL and a battle armor suit\); 1 has a part the app does not know/)).toBeTruthy();
    cleanup();
    show(ArchaeologySitePage, "/?id=zhukov_au");
    expect(screen.getByText(/We tried all 1,059 files and each one opens; 17 have a part/)).toBeTruthy();
  });

  it("leads from ReggNet to the C4 parts, whose page links the site's own", () => {
    show(ArchaeologySitePage, "/?id=reggnet_darkphoenix");
    expect(screen.getByRole("link", { name: "C4 Slave Unit" }).getAttribute("href")).toContain("c4-slave-unit-is");
    cleanup();
    show(GearItemPage, "/?id=c4-command-computer-is");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("C4 Command Computer");
    expect(screen.getByRole("link", { name: "Original page" }).getAttribute("href")).toMatch(/weapons\.htm$/);
  });

  it("says so when a site has no such lead", () => {
    show(ArchaeologySitePage, "/?id=nowhere");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Site not found");
  });
});
