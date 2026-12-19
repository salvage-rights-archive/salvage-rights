import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createElement } from "react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { ARCHAEOLOGY_LEADS, LEAD_KINDS } from "../../data/archaeology-leads";
import type { ArchaeologyLead } from "../../data/archaeology-leads";
import { ARCHAEOLOGY_SITES } from "../../data/archaeology-tro";
import { familyState } from "../../data/fan-tro-wiring";
import { SOLARIS7_AUTHOR_BAYS } from "../../data/solaris7-bays";
import { bayHref, leadMeta, leadState, leadTotals, leadWorkCount, siteHref, siteState, solaris7State } from "./archaeology";
import ArchaeologySitePage from "./ArchaeologySitePage";
import { totalLine } from "./ArchaeologyLeads";
import { FAMILY_STATE } from "./ArchaeologyTro";
import FanTroHomePage from "./FanTroHomePage";

afterEach(cleanup);

const show = (page: () => React.JSX.Element, at = "/") => render(<MemoryRouter initialEntries={[at]}>{createElement(page)}</MemoryRouter>);
const section = () => screen.getByRole("region", { name: "Found, not built yet" });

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
    const { LEAD_TITLES } = await import("../../data/archaeology-lead-titles");
    expect(Object.keys(LEAD_TITLES).sort()).toEqual(ARCHAEOLOGY_LEADS.map((lead) => lead.id).sort());
    for (const lead of ARCHAEOLOGY_LEADS) {
      const titles = LEAD_TITLES[lead.id] ?? {};
      for (const kind of LEAD_KINDS) expect(titles[kind]?.length, `${lead.id} ${kind}`).toBe(lead.counts[kind]);
      for (const list of Object.values(titles)) for (const title of list) expect(title.trim(), lead.id).not.toBe("");
    }
    expect(JSON.stringify(LEAD_TITLES)).not.toMatch(/\S+@\S+\.\S+/);
  });

  it("marks every site with the orange X, from the wiring code, and turns it yellow or green when games are added", () => {
    for (const lead of ARCHAEOLOGY_LEADS) expect(leadState(lead), lead.id).toBe("none");
    const sample = ARCHAEOLOGY_LEADS[0] as ArchaeologyLead;
    expect(leadState({ ...sample, builtIn: ["Classic"] })).toBe("some");
    expect(leadState({ ...sample, builtIn: ["Classic", "Alpha Strike"] })).toBe("all");
  });

  it("keeps the family's own mark right: all only when every site and lead is, none only when none is", () => {
    const own = [...ARCHAEOLOGY_SITES.map(siteState), solaris7State()];
    expect(FAMILY_STATE).toBe(familyState([...own, "none"]));
    expect(FAMILY_STATE).not.toBe("all");
    expect(familyState([...own.map(() => "all" as const), ...ARCHAEOLOGY_LEADS.map(leadState)])).toBe("some");
  });

  it("states the scope in one line: sites, works and the kinds", () => {
    const totals = leadTotals(ARCHAEOLOGY_LEADS);
    expect(totals.sites).toBe(ARCHAEOLOGY_LEADS.length);
    expect(totals.works).toBe(ARCHAEOLOGY_LEADS.reduce((sum, lead) => sum + leadWorkCount(lead), 0));
    expect(totals.kinds.reduce((sum, [, count]) => sum + count, 0)).toBe(totals.works);
    show(FanTroHomePage);
    expect(within(section()).getByText(totalLine(totals))).toBeTruthy();
  });

  it("shows a tile for each site on the Fan TROs page, each with the orange mark, beside the Archaeology-TRO's own tiles", () => {
    show(FanTroHomePage);
    const card = screen.getByRole("region", { name: "Archaeology-TRO" });
    expect(within(card).getAllByRole("link")).toHaveLength(3);
    const links = within(section()).getAllByRole("link");
    expect(links).toHaveLength(ARCHAEOLOGY_LEADS.length);
    expect(within(within(section()).getByRole("list")).getAllByRole("img", { name: /^Not in any game yet/ })).toHaveLength(ARCHAEOLOGY_LEADS.length);
    expect(links.map((link) => link.getAttribute("href"))).toContain(siteHref("fanonwiki"));
  });

  it("filters the tiles by name or maker and by kind", () => {
    show(FanTroHomePage);
    fireEvent.change(within(section()).getByLabelText("Find a site by name or maker"), { target: { value: "fanon" } });
    expect(within(section()).getAllByRole("link")).toHaveLength(1);
    expect(within(section()).getByRole("status").textContent).toBe(`Showing 1 of ${String(ARCHAEOLOGY_LEADS.length)} sites.`);
    fireEvent.change(within(section()).getByLabelText("Find a site by name or maker"), { target: { value: "" } });
    fireEvent.change(within(section()).getByLabelText("Show sites with"), { target: { value: "Maps" } });
    const withMaps = ARCHAEOLOGY_LEADS.filter((lead) => lead.counts.Maps !== undefined);
    expect(withMaps.length).toBeGreaterThan(3);
    expect(within(section()).getAllByRole("link")).toHaveLength(withMaps.length);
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

  it("says so when a site has no such lead", () => {
    show(ArchaeologySitePage, "/?id=nowhere");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Site not found");
  });
});
