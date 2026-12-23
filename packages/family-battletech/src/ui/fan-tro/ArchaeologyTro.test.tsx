import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createElement } from "react";
import { MemoryRouter } from "react-router";
import { loadDigest } from "@salvage-rights/shared";
import { afterEach, describe, expect, it } from "vitest";
import { SOLARIS7_AUTHOR_BAYS, SOLARIS7_BAYS } from "../../data/solaris7-bays";
import type { Solaris7BayDigest } from "../../data/solaris7-bays";
import { servedOf, SOLARIS7_MORDEL } from "../../data/solaris7-mordel";
import { parseMordelRef } from "../../rules/mordel";
import { groupByChassis } from "./chassis-groups";
import { bayHref, bayMeta, initials, workWiring } from "./archaeology";
import { familyState, wiringState } from "../../data/fan-tro-wiring";
import ArchaeologySitePage, { sectionOf } from "./ArchaeologySitePage";
import FanTroHomePage from "./FanTroHomePage";
import Solaris7BayPage from "./Solaris7BayPage";
import Solaris7Page from "./Solaris7Page";
import { SOLARIS7_AUTHORS, authorByName, authorHref } from "./solaris7-authors";
import { FAN_UNITS } from "./fan-units";

afterEach(cleanup);

const show = (page: () => React.JSX.Element, at = "/") => render(<MemoryRouter initialEntries={[at]}>{createElement(page)}</MemoryRouter>);
/** A page whose contents come from the Dig Digests, once they are there. */
const opened = async (page: () => React.JSX.Element, at: string) => {
  show(page, at);
  await waitFor(() => {
    expect(screen.queryByText(/^Loading /)).toBeNull();
  });
};
const worksOf = async (digest: string) => (await loadDigest<Solaris7BayDigest>(digest)).bay.works;

describe("The Archaeology-TRO", () => {
  it("is a card of its own on the Fan TROs page, with a tile for each site and none of their contents", () => {
    show(FanTroHomePage);
    const card = screen.getByRole("region", { name: "Archaeology-TRO" });
    expect(within(card).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/battletech/fan-tros/archaeology/site?id=sampson",
      "/battletech/fan-tros/archaeology/site?id=pryderock",
      "/battletech/fan-tros/archaeology/solaris7",
    ]);
    expect(within(card).getByRole("link", { name: /Solaris7.*\d+ authors · built so far: \d+ of \d+ works, [\d,]+ of [\d,]+ armory designs, \d+ more designs, \d+ of \d+ weapons/ })).toBeTruthy();
    expect(within(card).queryByText("Ultra PPC")).toBeNull();
    expect(within(card).queryByText("Snowjeepney")).toBeNull();
  });

  it("opens each site on its own page with only that site's provenance and rows", async () => {
    await opened(ArchaeologySitePage, "/?id=sampson");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Sampson Mechanized Industries (Nic's BattleTech Page)");
    expect(screen.getAllByText("Ultra PPC").length).toBeGreaterThan(0);
    expect(screen.getByText("Posted by")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Catalog rows (22)" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "The History of Sampson" }).textContent).toContain("3rd Panzer Brigade");
    expect(screen.getByRole("region", { name: "Sampson Design Philosophies" }).textContent).toContain("By Nic and Chris");
    expect(screen.queryByText("Blazer Armor")).toBeNull();
    cleanup();
    await opened(ArchaeologySitePage, "/?id=pryderock");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Pryde Rock Industries / The Human Sphere");
    expect(screen.getAllByText("Blazer Armor").length).toBeGreaterThan(0);
    expect(screen.queryByText("Ultra PPC")).toBeNull();
  });

  it("lays a site out under five headers, each design under its own, with the R+D page and rows under Equipment and the rest under Other", async () => {
    await opened(ArchaeologySitePage, "/?id=sampson");
    const headers = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    // 24 'Mechs (16 of Sampson's and 8 from readers), the WarShip, the DropShip and 3 fighters under Aerospace, 2 vehicles;
    // 22 rows and the R+D page; the main page, history and catalogue pages and the jukebox (36 pages less the 28 the designs came from, less the R+D page).
    expect(headers.slice(-5)).toEqual(["'Mechs (24)", "Aerospace (5)", "Vehicles (2)", "Equipment (23)", "Other (7)"]);
    const section = (name: string) => screen.getByRole("region", { name });
    const subheads = (name: string) => [...section(name).querySelectorAll(".ft-class > h3")].map((h) => h.textContent);
    // The large craft first, then the fighters (owner's ruling, 2026-12-20).
    expect(subheads("Aerospace (5)")).toEqual(["WarShips", "DropShips", "Fighters"]);
    expect(within(section("DropShips")).getByText("Conqueror Space Control DropShip")).toBeTruthy();
    expect(within(section("'Mechs (24)")).getByRole("heading", { level: 3, name: "Mech from the Internet" })).toBeTruthy();
    expect(within(section("WarShips")).getByText("Halifax Exploratory Cruiser")).toBeTruthy();
    expect(within(section("Vehicles (2)")).getByText("Paranoia Hovertank")).toBeTruthy();
    expect(within(section("Equipment (23)")).getByText("New Equipment Page (R+D Special Equipment)")).toBeTruthy();
    expect(within(section("Other (7)")).getByText("Sampson Mechanized Industries: main page")).toBeTruthy();
    expect(within(section("Other (7)")).queryByText("GUN-3R Gunslinger")).toBeNull();
    expect(screen.getAllByRole("link", { name: /^(?:'Mechs|Aerospace|Vehicles|Equipment|Other) \(\d+\)$/ }).map((a) => a.getAttribute("href"))).toEqual(
      ["mechs", "aero", "vehicles", "equipment", "other"].map((id) => `#ft-site-${id}`),
    );
    cleanup();
    await opened(ArchaeologySitePage, "/?id=pryderock");
    expect(within(screen.getByRole("region", { name: "Equipment (2)" })).getAllByText("Blazer Armor").length).toBeGreaterThan(0);
    expect(within(screen.getByRole("region", { name: "'Mechs (0)" })).getByText("None on this site.")).toBeTruthy();
  });

  it("files every spacecraft under Aerospace, and conventional fighters and wet-navy craft under Vehicles", () => {
    for (const kind of ["Aerodyne DropShip", "JumpShip", "WarShip", "Space station", "Satellite", "Aerospace fighter", "Small craft", "Shuttle"]) expect([kind, sectionOf(kind)]).toEqual([kind, "aero"]);
    for (const kind of ["Conventional fighter", "Naval vehicle", "Submarine", "Hydrofoil", "Hover vehicle"]) expect([kind, sectionOf(kind)]).toEqual([kind, "vehicles"]);
    expect(sectionOf("Four-legged BattleMech")).toBe("mechs");
  });

  it("keeps everything of a design in its one entry: readout, units with their sheets and card, its page, and the special equipment it carries", async () => {
    await opened(ArchaeologySitePage, "/?id=sampson");
    const gunslinger = document.getElementById("ft-design-gun-3r");
    expect(gunslinger).not.toBeNull();
    const entry = within(gunslinger!);
    expect(entry.getByRole("link", { name: "Gunslinger GUN-3R: Record sheet" })).toBeTruthy();
    expect(entry.getByRole("link", { name: "Gunslinger GUN-3R: Alpha Strike card" })).toBeTruthy();
    expect(entry.getByRole("link", { name: "Original page" }).getAttribute("href")).toBe("http://infoweb.magi.com/~chopla/nicholas/gun-3r.html");
    const items = entry.getByRole("region", { name: "Gunslinger GUN-3R: special equipment" });
    expect(within(items).getByText("Ultra PPC")).toBeTruthy();
    // Both Arrow IIs carry the cloak, the Heavy Assault the Ultra PPC as well; a design with none of the site's gear lists none.
    const arrow = within(document.getElementById("ft-design-av-ro3")!).getByRole("region", { name: "Arrow II AV-RO3: special equipment" });
    expect([...arrow.querySelectorAll(".ft-entry__name")].map((e) => e.textContent)).toEqual(["Ultra PPC", "Stealth Cloak"]);
    expect(within(document.getElementById("ft-design-hud-5q")!).queryByRole("region", { name: /special equipment/ })).toBeNull();
  });

  it("prints each Sampson stat page's TRO header above its notes, as the page prints it, and none for the Net Mechs pages", async () => {
    await opened(ArchaeologySitePage, "/?id=sampson");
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

  it("gives Solaris7 one tile for every author, bay or armory or both, and no works on that page", () => {
    show(Solaris7Page);
    const tiles = within(screen.getByRole("list", { name: `Authors (${String(SOLARIS7_AUTHORS.length)})` })).getAllByRole("link");
    expect(tiles.map((link) => link.getAttribute("href"))).toEqual(SOLARIS7_AUTHORS.slice(0, 60).map((author) => authorHref(author.name)));
    // Every author bay has its author, at the bay's old address.
    for (const bay of SOLARIS7_AUTHOR_BAYS) expect(authorByName(bay.author)?.bay, bay.author).toBe(bay);
    expect(SOLARIS7_AUTHOR_BAYS.map((bay) => authorHref(bay.author))).toEqual(SOLARIS7_AUTHOR_BAYS.map((bay) => bayHref(bay.author)));
    expect(screen.getByRole("link", { name: /^Nuts and Bolts catalog/ }).getAttribute("href")).toBe(bayHref("Nuts and Bolts catalog"));
    expect(document.querySelectorAll(".ft-bay-work")).toHaveLength(0);
  });

  it("opens every bay to that author's works alone", async () => {
    for (const bay of SOLARIS7_BAYS) {
      const works = await worksOf(bay.digest);
      await opened(Solaris7BayPage, bayHref(bay.author));
      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(bay.author);
      // The name without its tags (a work saved from an old armory says so).
      expect([...document.querySelectorAll(".ft-bay-work > summary .ft-entry__name")].map((name) => name.firstChild?.textContent)).toEqual(
        groupByChassis(works, (work) => work.unit ?? { chassis: work.id, type: "Thread", mass: "" }).map(({ chassis, models }) => (models.length > 1 ? chassis : models[0].title)),
      );
      cleanup();
    }
  });

  it("credits a contest design nobody claimed to the forum, the catalog and its volume, and files the others with their authors", async () => {
    await opened(Solaris7BayPage, bayHref("Nuts and Bolts catalog"));
    expect(SOLARIS7_BAYS.at(-1)).toMatchObject({ author: "Nuts and Bolts catalog", works: 109 });
    expect(screen.getAllByRole("heading", { level: 3 }).map((node) => node.textContent)).toEqual([
      "Volume I: Star League 'Mechs", "Volume I: Clan 'Mechs", "Volume I: Level 3 'Mechs", "Volume II: Vehicles", "Volume II: Succession Wars 'Mechs", "Volume II: Aerospace",
    ]);
    const vespa = screen.getByText("Vespa VPA-2X", { selector: ".ft-entry__name" }).closest("details");
    expect(vespa?.querySelector(".ft-entry__meta")?.textContent).toBe("BattleMech · Contest · 25 t · 2005");
    expect(vespa?.textContent).toContain("page 10 of TRO: Nuts & Bolts (Volume I)");
    expect(vespa?.textContent).toContain("credited to the Solaris7 forum's Nuts and Bolts contests");
    expect(screen.queryByText(/Minotaur/)).toBeNull();
    cleanup();
    await opened(Solaris7BayPage, bayHref("Cypher Himura"));
    expect(screen.getByText("Minotaur MNT-8H", { selector: ".ft-entry__name" })).toBeTruthy();
  });

  it("gives Lionel Industries its bay, linked to the author's GeoCities site, with the models of a chassis under one entry", async () => {
    await opened(Solaris7BayPage, bayHref("LoneWolf"));
    expect(screen.getByRole("heading", { level: 1, name: "LoneWolf" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "GeoCities site: Lone Wolf's Battletech Den" }).getAttribute("href")).toContain("geocities.com/TimesSquare/Maze/8509/");
    expect(screen.getByRole("link", { name: "Solaris7: the armory's page" }).getAttribute("href")).toContain("armoryinfo.asp?ID=178");
    // The list's 52 'Mechs: five VertiMechs and two Lion Crabs are one entry each; the three Seraphs differ in tonnage, so they stay apart.
    const mechs = screen.getByRole("list", { name: "BattleMechs on the armory's list" });
    expect(mechs.querySelectorAll(":scope > li")).toHaveLength(47);
    expect(within(mechs).getByRole("combobox", { name: /VertiMech/, hidden: true }).querySelectorAll("option")).toHaveLength(5);
    // The two Hunters weigh 40 and 50 tons: two entries.
    expect(screen.getByRole("list", { name: "BattleMechs with a full write-up (GeoCities)" }).querySelectorAll(":scope > li")).toHaveLength(7);
  });

  it("gives every work an id of its own in its bay, and every Mordel reference a work", async () => {
    const works = new Set<string>();
    for (const row of SOLARIS7_BAYS) {
      const { bay } = await loadDigest<Solaris7BayDigest>(row.digest);
      expect(new Set(bay.works.map((work) => work.id)).size, bay.author).toBe(bay.works.length);
      for (const work of bay.works) works.add(`${bay.author}/${work.id}`);
    }
    expect(Object.keys(SOLARIS7_MORDEL).filter((key) => !works.has(key))).toEqual([]);
  });

  it("has in its index what each bay's digest holds: the author, the works, the common kinds and the mark", async () => {
    for (const row of SOLARIS7_BAYS) {
      const { bay } = await loadDigest<Solaris7BayDigest>(row.digest);
      const counts = new Map<string, number>();
      for (const kind of bay.works.flatMap((work) => work.kinds)) counts.set(kind, (counts.get(kind) ?? 0) + 1);
      const kinds = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3);
      const stories = bay.works.filter((work) => work.story === true).length;
      const built = bay.works.filter((work) => (work.builtIn ?? []).length > 0).length;
      // A story is never marked built, and a built work says what it is built as.
      for (const work of bay.works) expect([work.id, work.story === true && work.builtIn !== undefined, (work.builtIn === undefined) === (work.built === undefined)]).toEqual([work.id, false, true]);
      expect(row).toEqual({ author: bay.author, digest: row.digest, works: bay.works.length, built, ...(stories === 0 ? {} : { stories }), kinds, state: familyState(bay.works.map((work) => wiringState(workWiring(work)))) });
      expect(bayMeta(row)).toMatch(/^\d+ works?, (none built yet|\d+ built|all built|built|a story|all stories) · /);
    }
  });

  it("links a design that Mordel holds to its page there and to the import with the unit filled in", async () => {
    await opened(Solaris7BayPage, bayHref("Snowjeepney"));
    expect(screen.getByRole("link", { name: "Francisca FRC-5A: Mordel page" }).getAttribute("href")).toBe("https://www.mordel.net/tro.php?a=vt&ut=bm&id=5308");
    const to = (name: string) => new URL(screen.getByRole("link", { name }).getAttribute("href") ?? "", "http://app");
    expect(parseMordelRef(to("Francisca FRC-5A: Import from Mordel").searchParams.get("ref") ?? "")).toEqual({ unitType: "bm", id: 5308 });
    cleanup();
    await opened(Solaris7BayPage, bayHref("Thunder"));
    const perun = to("Perun: Import from Mordel");
    expect(perun.searchParams.get("type")).toBe("vehicle");
    expect(parseMordelRef(perun.searchParams.get("ref") ?? "")).toEqual({ unitType: "cv", id: 1041 });
  });

  it("puts an author's threads on two models of one chassis under one entry, with the model to choose", async () => {
    await opened(Solaris7BayPage, bayHref("Snowjeepney"));
    const originals = () => [...document.querySelectorAll<HTMLAnchorElement>(".ft-bay-work a")].map((a) => a.href).filter((href) => href.startsWith("http://solaris7.com/") && href.includes("atlas"));
    expect(originals()).toEqual(["http://solaris7.com/thread/atlas-as7-d3/"]);
    fireEvent.change(screen.getByRole("combobox", { name: "Atlas model" }), { target: { value: "atlas-as7-jb" } });
    expect(originals()).toEqual(["http://solaris7.com/thread/atlas-as7-jb/"]);
  });

  it("links Thunder's 6 Legged mechs thread and its archive.org copy, then gives our fluff and rules, crediting Thunder", async () => {
    await opened(Solaris7BayPage, bayHref("Thunder"));
    expect(screen.getAllByRole("link", { name: "Archive.org copy" }).map((link) => link.getAttribute("href"))).toContain("https://web.archive.org/web/20260516075618/http://solaris7.com/thread/6-legged-mechs/");
    const rules = screen.getByRole("region", { name: "Hexapod rules as the team wrote them out" });
    expect(rules.textContent).toContain("game mechanics are Thunder's idea");
    expect(rules.textContent).toContain("Hit locations (rule F)");
    expect(rules.textContent).toContain("Capabilities");
    // Thunder's own words are linked, not copied.
    expect(document.body.textContent).not.toContain("El Basic Fluff");
  });

  it("shows the extendable turret, our write-up of the other idea in the same thread", async () => {
    await opened(Solaris7BayPage, bayHref("Thunder"));
    const rules = screen.getByRole("region", { name: "Extendable turret rules as the team wrote them out" });
    expect(rules.textContent).toContain("extendable turret and its game mechanics are Thunder's idea");
    expect(rules.textContent).toContain("Being fired on (rule E)");
  });

  it("marks each entry and family: a green check in every game it applies to, a yellow X in some, an orange X in none", async () => {
    const ALL = /^In every game it applies to/;
    const SOME = /^In some of its games, not all/;
    const NONE = /^Not in any game yet/;
    await opened(Solaris7BayPage, bayHref("Thunder"));
    const entry = (title: RegExp) => screen.getByText(title, { selector: ".ft-entry__name" });
    expect(within(entry(/^6 Legged mechs/)).getByRole("img", { name: "In every game it applies to. Classic: yes. Alpha Strike: yes." }).className).toContain("ft-mark--all");
    expect(within(entry(/^Airships/)).getByRole("img", { name: "In some of its games, not all. Classic: yes. Alpha Strike: not yet." }).className).toContain("ft-mark--some");
    expect(within(entry(/^Groseisen/)).getByRole("img", { name: NONE }).className).toContain("ft-mark--none");
    expect(within(screen.getByRole("heading", { level: 1 }).parentElement!).getByRole("img", { name: SOME }).className).toContain("ft-mark--some");
    cleanup();
    show(FanTroHomePage);
    const card = screen.getByRole("region", { name: "Archaeology-TRO" });
    expect(within(within(card).getByRole("heading", { level: 2 }).parentElement!).getByRole("img", { name: SOME })).toBeTruthy();
    expect(within(within(card).getByRole("link", { name: /Sampson/ })).getByRole("img", { name: ALL })).toBeTruthy();
    const pryde = within(card).getByRole("link", { name: /Pryde Rock/ });
    expect(within(pryde).getByRole("img", { name: ALL })).toBeTruthy();
    expect(pryde.querySelector(".ft-emblem--built")).not.toBeNull();
    const solaris7 = within(card).getByRole("link", { name: /Solaris7/ });
    expect(within(solaris7).getByRole("img", { name: SOME })).toBeTruthy();
    expect(solaris7.querySelector(".ft-emblem--built")).toBeNull();
    // Pleiades' battle armor and three of its 'Mechs have no Alpha Strike card; the team's units all do.
    expect(within(screen.getByRole("button", { name: /^Pleiades Mechworks/ })).getByRole("img", { name: SOME })).toBeTruthy();
    expect(within(screen.getByRole("button", { name: /^Salvage Rights Archive Team/ })).getByRole("img", { name: ALL })).toBeTruthy();
    expect(within(screen.getByRole("list", { name: "What the marks mean" })).getAllByRole("listitem")).toHaveLength(4);
    cleanup();
    await opened(ArchaeologySitePage, "/?id=sampson");
    expect(screen.queryAllByRole("img", { name: SOME })).toHaveLength(0);
    expect(screen.queryAllByRole("img", { name: NONE })).toHaveLength(0);
    expect(screen.getAllByRole("img", { name: ALL }).length).toBeGreaterThan(50);
    // Each design entry links the units built from it: the Avenger series' five tanks, the Halifax on the BattleSpace section.
    expect(screen.getAllByRole("link", { name: /^Avenger AVG-\d: Open$/ })).toHaveLength(1);
    fireEvent.change(screen.getByRole("combobox", { name: "Avenger model" }), { target: { value: "sampson-avenger-avg-5" } });
    expect(screen.getByRole("link", { name: "Avenger AVG-5: Record sheet" }).getAttribute("href")).toBe("/battletech/classic/vehicle-sheet?id=sampson-avenger-avg-5");
    expect(within(screen.getByRole("combobox", { name: "Avenger model" })).getAllByRole("option").map((one) => one.textContent)).toEqual(["AVG-1", "AVG-2", "AVG-3", "AVG-4", "AVG-5"]);
    expect(screen.getByRole("link", { name: "Halifax Exploratory Cruiser: Open" }).getAttribute("href")).toBe("/battletech/aerotech/editor?id=sampson-halifax-exploratory-cruiser");
    expect(screen.getByRole("link", { name: "Halifax Exploratory Cruiser: Alpha Strike card" }).getAttribute("href")).toBe("/battletech/alpha-strike/unit?id=sampson-halifax-exploratory-cruiser");
  });

  it("says so when an address names no site or no bay", async () => {
    await opened(ArchaeologySitePage, "/?id=nowhere");
    expect(screen.getByRole("heading", { name: "Site not found" })).toBeTruthy();
    cleanup();
    await opened(Solaris7BayPage, "/");
    expect(screen.getByRole("heading", { name: "Author not found" })).toBeTruthy();
  });

  it("links a bay work already built from its author's armory to that unit, and colors the bay for it", async () => {
    await opened(Solaris7BayPage, bayHref("Lonely Coyote"));
    const work = screen.getByText("Trounce TRN-C3", { selector: ".ft-entry__name" }).closest("details") as HTMLElement;
    expect(within(work).getByText(/^Built and in the game: the Trounce TRN-C3, from the same author's armory/)).toBeTruthy();
    expect(within(work).getByRole("link", { name: "Trounce TRN-C3: Open" }).getAttribute("href")).toBe("/battletech/classic/editor?id=solaris7-4144");
    expect(within(work).getByRole("link", { name: "Trounce TRN-C3: Alpha Strike card" })).toBeTruthy();
    expect(SOLARIS7_BAYS.find((bay) => bay.author === "Ironraven")?.state).toBe("all");
    // Every work built as a unit names one the app has, or one that Mordel serves.
    for (const bay of SOLARIS7_BAYS) {
      for (const one of await worksOf(bay.digest)) if (one.builtAs !== undefined) expect(FAN_UNITS.some((unit) => unit.id === one.builtAs) || servedOf(one.builtAs) !== undefined, one.builtAs).toBe(true);
    }
  });

  it("letters an emblem from the parts of a name", () => {
    expect(["Snowjeepney", "Cmdr_Kronos_Riker", "MajorTom", "Dark-1-2"].map(initials)).toEqual(["SN", "CKR", "MT", "D12"]);
  });
});
