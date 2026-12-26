import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createElement } from "react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { loadDigest } from "@salvage-rights/shared";
import { afterEach, describe, expect, it } from "vitest";
import { GAME_ART } from "../../artwork/games";
import { battletechImage } from "../../artwork/images";
import { ARCHAEOLOGY_LEADS } from "../../data/archaeology-leads";
import { DARK_PHOENIX_GEAR } from "../../data/dark-phoenix";
import { CLAN_2830_GEAR } from "../../data/clan-2830";
import { DRAGONS_HOBBIES_GEAR } from "../../data/dragons-hobbies";
import { VIDEO_GAME_GEAR } from "../../data/video-game-weapons";
import { ORION_GEAR } from "../../data/orion-gear";
import { FROGGIE_GEAR } from "../../data/froggie-gear";
import { HEAVY_METAL_GEAR } from "../../data/heavy-metal-gear";
import { DAMAGE_INC_GEAR, GAUSS_BEAR_GEAR } from "../../data/old-site-gear";
import { ARCHAEOLOGY_EQUIPMENT, ARCHAEOLOGY_SITES } from "../../data/archaeology-tro";
import { SALVAGE_RIGHTS_PUBLISHER } from "../../data/fan-tro";
import { FANZINES } from "../../data/fanzines";
import { LIVE_FICTION } from "../../data/live-fiction";
import { PLEIADES_AERO } from "../../data/pleiades-aero";
import { PLEIADES_DESIGNS, pleiadesDesignId } from "../../data/pleiades-designs";
import { PLEIADES_DIGEST, pleiadesPostUrl } from "../../data/pleiades-fluff";
import type { PleiadesDigest } from "../../data/pleiades-fluff";
import { PLEIADES_BOOKS, PLEIADES_EQUIPMENT, PLEIADES_PILOT_SUIT } from "../../data/pleiades-mechworks";
import { PLEIADES_SUITS } from "../../data/pleiades-suits";
import { SOLARIS7_WEAPONS_DIGEST, SOLARIS7_WEAPON_PAGES } from "../../data/solaris7-weapon-figures";
import { SOLARIS7_WRITINGS_DIGEST } from "../../data/solaris7-writings";
import type { Solaris7Writing } from "../../data/solaris7-writings";
import { TEAM_SAMPLES } from "../../data/team-samples";
import manifest from "../../index";
import { CREATORS_PAGE, FAN_UNITS_PAGE, GEAR_PAGE, RULES_PAGE, creatorHref, gearHref, ruleHref, siteHref, unitHref } from "./archaeology";
import CreatorPage from "./CreatorPage";
import FanTroHomePage from "./FanTroHomePage";
import { AMMO_WEAPONS, CREATOR_ROWS, EQUIPMENT_ROWS, FICTION_ROWS, GEAR_COUNT, GEAR_ROWS, PILOT_SUIT, RULE_ROWS, SCENARIO_ROWS, SITE_ROWS, UNIT_ROWS, UNIT_TYPES, storyRows, unitRowTo, weaponRow } from "./fan-lists";
import { FAN_UNITS, choiceWord, entryName } from "./fan-units";
import FanUnitsPage from "./FanUnitsPage";
import GearItemPage from "./GearItemPage";
import GearPage from "./GearPage";
import { GEAR_GROUPS } from "./gear-homes";
import RulePage from "./RulePage";
import SearchPage from "./SearchPage";
import { SOLARIS7_AUTHORS, authorHref } from "./solaris7-authors";
import type { Solaris7WeaponPage } from "./Solaris7Weapons";
import UnitPage from "./UnitPage";

afterEach(cleanup);

const show = (page: () => React.JSX.Element, at = "/") => render(<MemoryRouter initialEntries={[at]}>{createElement(page)}</MemoryRouter>);
/** A page whose text comes from the Dig Digests, once it is there. */
const opened = async (page: () => React.JSX.Element, at: string) => {
  show(page, at);
  await waitFor(() => {
    expect(screen.queryByText(/^Loading /)).toBeNull();
  });
};
const tos = (rows: readonly { to?: string }[]) => rows.map((row) => row.to);
const unique = (rows: readonly { id: string }[]) => new Set(rows.map((row) => row.id)).size === rows.length;

describe("Fan TROs home", () => {
  it("is a ready game on the BattleTech tile, with its picture and icon", () => {
    const game = manifest.games.find((candidate) => candidate.id === "fan-tros");
    expect(game?.shortName).toBe("Fan TROs");
    expect(game?.ready).toBe(true);
    expect(game?.routes[0]?.path).toBe("home");
    expect(GAME_ART["fan-tros"]?.icon).toBe(battletechImage("fan-tros-icon").src);
    expect(GAME_ART["fan-tros"]?.artwork.alt.endsWith("(AI-generated)")).toBe(true);
  });

  it("has a tile for each kind of content, each to a page there is, with its count from the data", () => {
    show(FanTroHomePage);
    const tiles = within(screen.getByRole("list", { name: "Fan TROs" })).getAllByRole("link");
    expect(tiles.map((tile) => tile.querySelector(".sr-launch__name")?.textContent)).toEqual(["Units", "Equipment", "Scenarios", "Planets", "Fiction", "Fanzines", "Recovered sites", "By creator"]);
    const routes = manifest.games.find((game) => game.id === "fan-tros")?.routes.map((route) => `/battletech/fan-tros/${route.path}`);
    for (const tile of tiles) expect(routes).toContain(tile.getAttribute("href"));
    expect(tiles[0]?.textContent).toContain(`${UNIT_ROWS.length.toLocaleString("en-US")} chassis`);
    expect(tiles[1]?.textContent).toContain(`${GEAR_COUNT.toLocaleString("en-US")} items`);
    expect(within(screen.getByRole("list", { name: "What the marks mean" })).getAllByRole("listitem")).toHaveLength(4);
  });
});

describe("everything in the data is on a list", () => {
  it("units: every one in one row, of a type the filter has", () => {
    expect(UNIT_ROWS.flatMap((row) => row.group.models.map((unit) => unit.id)).sort()).toEqual(FAN_UNITS.map((unit) => unit.id).sort());
    expect(unique(FAN_UNITS)).toBe(true);
    expect([...new Set(FAN_UNITS.map((unit) => unit.type))].filter((type) => !UNIT_TYPES.includes(type))).toEqual([]);
  });

  it("gear: every Pleiades and recovered row, and every saved Solaris7 weapon page", async () => {
    const ids = [...PLEIADES_EQUIPMENT, ...ARCHAEOLOGY_EQUIPMENT, ...DRAGONS_HOBBIES_GEAR, ...CLAN_2830_GEAR, ...DARK_PHOENIX_GEAR, ...VIDEO_GAME_GEAR, ...FROGGIE_GEAR, ...DAMAGE_INC_GEAR, ...GAUSS_BEAR_GEAR, ...ORION_GEAR, ...HEAVY_METAL_GEAR].flatMap((group) => group.items.map((item) => item.id));
    expect(GEAR_ROWS.map((row) => row.id).sort()).toEqual([...ids, PILOT_SUIT].sort());
    const pages = await loadDigest<readonly Solaris7WeaponPage[]>(SOLARIS7_WEAPONS_DIGEST);
    expect(pages).toHaveLength(SOLARIS7_WEAPON_PAGES);
    const rows = pages.map(weaponRow);
    expect(unique([...GEAR_ROWS, ...rows])).toBe(true);
    for (const row of rows) expect(row.values?.["state"]?.[0], row.id).not.toBe("");
  });

  it("rules, fiction, sites and creators", async () => {
    for (const type of SALVAGE_RIGHTS_PUBLISHER.classes) expect(tos(RULE_ROWS)).toContain(ruleHref(type.id));
    // Every live work has its row, or is a book on its anthology's page.
    const books = FANZINES.filter((zine) => zine.anthology === true).flatMap((zine) => zine.issues.map((issue) => issue.url));
    expect(new Set([...FICTION_ROWS.flatMap((row) => row.href ?? []), ...books])).toEqual(new Set(LIVE_FICTION.flatMap((site) => site.works.map((work) => work[3]))));
    expect(FICTION_ROWS.flatMap((row) => row.to ?? [])).toEqual(["/battletech/fan-tros/fiction/anthology?id=pride-anthology", "/battletech/fan-tros/fiction/anthology?id=outreach"]);
    const writings = await loadDigest<readonly Solaris7Writing[]>(SOLARIS7_WRITINGS_DIGEST);
    const stories = writings.filter((work) => work.read !== undefined && ["Novella", "Short Stories", "Story vault"].includes(work.kind ?? ""));
    expect(stories.length).toBeGreaterThan(50);
    expect(storyRows(writings).map((row) => row.href)).toEqual(stories.map((work) => work.read));
    for (const site of [...ARCHAEOLOGY_SITES, ...ARCHAEOLOGY_LEADS]) expect(tos(SITE_ROWS)).toContain(siteHref(site.id));
    // A live fiction site with no page of its own is linked itself.
    for (const site of LIVE_FICTION) expect(SITE_ROWS.some((row) => row.href === site.url || row.id === site.id), site.id).toBe(true);
    for (const to of [creatorHref("pleiades"), creatorHref("team"), ...SOLARIS7_AUTHORS.map((author) => authorHref(author.name))]) expect(tos(CREATOR_ROWS)).toContain(to);
    for (const rows of [RULE_ROWS, SCENARIO_ROWS, FICTION_ROWS, SITE_ROWS, CREATOR_ROWS]) expect(unique(rows)).toBe(true);
  });
});

describe("Fan units", () => {
  const names = () => [...document.querySelectorAll(".sr-row__name")].map((node) => node.textContent);

  it("finds a chassis by a model, and opens it on that model", () => {
    show(FanUnitsPage);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "hmh-4p" } });
    expect(names()).toEqual(["Hammerhands"]);
    const wanted = FAN_UNITS.find((unit) => unit.name === "Hammerhands HMH-4P");
    expect(screen.getByRole("link", { name: /^Hammerhands/ }).getAttribute("href")).toBe(unitHref(wanted?.id ?? ""));
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "no such thing" } });
    expect(screen.getByRole("status").textContent).toBe("No chassis matches.");
  });

  it("opens on the BattleMechs, with a button for each group and for each kind in it that has a unit", () => {
    show(FanUnitsPage);
    const buttons = (group: string) => within(screen.getByRole("group", { name: group })).getAllByRole("button");
    const said = (group: string) => buttons(group).map((button) => (button.textContent ?? "").replace(/ [\d,]+$/, ""));
    const chosen = (group: string) => buttons(group).filter((button) => button.getAttribute("aria-pressed") === "true").map((button) => button.textContent);
    expect(said("Group")).toEqual(["Ground", "Air", "Wet Navy", "Black Navy", "Special", "Not sorted yet"]);
    expect(said("Kind")).toEqual(["BattleMechs", "IndustrialMechs", "ProtoMechs", "QuadVees", "Combat Vehicles", "Support Vehicles", "Infantry", "Battle Armor"]);
    expect(chosen("Browse")).toEqual(["By type"]);
    const count = UNIT_ROWS.filter((row) => row.kind === "BattleMechs").length.toLocaleString("en-US");
    expect(chosen("Kind")).toEqual([`BattleMechs ${count}`]);
    expect(names()).toHaveLength(10);
    fireEvent.click(screen.getByRole("button", { name: /^Wet Navy/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Subsurface/ }));
    expect(names().sort()).toEqual(UNIT_ROWS.filter((row) => row.kind === "Subsurface").map((row) => row.name).sort());
  });

  it("counts every chassis once over the groups", () => {
    show(FanUnitsPage);
    const counts = within(screen.getByRole("group", { name: "Group" })).getAllByRole("button").map((button) => Number(button.querySelector("span")?.textContent.replaceAll(",", "")));
    expect(counts.reduce((sum, n) => sum + n, 0)).toBe(UNIT_ROWS.length);
  });

  it("narrows the BattleMechs by weight, and only them", () => {
    show(FanUnitsPage, "/?kind=BattleMechs&weight=superheavy");
    const heavy = UNIT_ROWS.filter((row) => row.kind === "BattleMechs" && Number(row.group.mass.replace(/ t$/, "").replaceAll(",", "")) > 100);
    expect(screen.getByRole("status").textContent).toMatch(new RegExp(`^${String(heavy.length)} chassis\\.`));
    cleanup();
    show(FanUnitsPage, "/?kind=Infantry");
    expect(screen.queryByRole("combobox", { name: "Weight" })).toBeNull();
  });

  it("goes from a source or a creator to its units, and an old maker link still works", () => {
    show(FanUnitsPage);
    fireEvent.click(screen.getByRole("button", { name: "By source" }));
    const [first] = within(screen.getByRole("list", { name: "All sources" })).getAllByRole("link");
    const href = first?.getAttribute("href") ?? "";
    expect(href).toMatch(/\?maker=/);
    const maker = new URLSearchParams(href.split("?")[1]).get("maker") ?? "";
    const rows = UNIT_ROWS.filter((row) => row.makers.includes(maker));
    cleanup();
    show(FanUnitsPage, href);
    expect(screen.getByRole("status").textContent).toMatch(new RegExp(`^${rows.length.toLocaleString("en-US")} chassis\\.`));
    cleanup();
    show(FanUnitsPage, "/?by=creator");
    fireEvent.change(screen.getByRole("searchbox", { name: "Search the creators" }), { target: { value: "acefalcon" } });
    expect(within(screen.getByRole("list", { name: "All creators" })).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([`${FAN_UNITS_PAGE}?creator=acefalcon`]);
  });

  it("opens an Omni on a configuration, and on its base only when that is asked for", () => {
    const row = UNIT_ROWS.find((one) => one.name === "Ute");
    if (row === undefined) throw new Error("no Ute");
    const at = (words: string[]) => row.group.models.find((unit) => unitHref(unit.id) === unitRowTo(row, words));
    expect(at([])?.base).toBeUndefined();
    expect(at(["ute", "base"])?.base).toBe(true);
  });

  it("comes back from a unit to the same search, and a changed model keeps the way back", () => {
    function Where() {
      const { pathname, search } = useLocation();
      return <i id="where">{`${pathname}${search}`}</i>;
    }
    render(
      <MemoryRouter initialEntries={[`${FAN_UNITS_PAGE}?q=hammerhands`]}>
        <Routes>
          <Route path={FAN_UNITS_PAGE} element={<FanUnitsPage />} />
          <Route path={`${FAN_UNITS_PAGE}/unit`} element={<UnitPage />} />
        </Routes>
        <Where />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("link", { name: /^Hammerhands/ }));
    const wanted = FAN_UNITS.find((unit) => unit.name === "Hammerhands HMH-4P");
    fireEvent.change(screen.getByRole("combobox", { name: "Hammerhands model" }), { target: { value: wanted?.id } });
    expect(document.querySelector("#where")?.textContent).toBe(unitHref(wanted?.id ?? ""));
    fireEvent.click(screen.getByRole("link", { name: "Fan units" }));
    expect(document.querySelector("#where")?.textContent).toBe(`${FAN_UNITS_PAGE}?q=hammerhands`);
  });
});

describe("a unit's page", () => {
  it("offers every model of the makers' chassis, each with its own links", () => {
    for (const { group } of UNIT_ROWS.filter((row) => row.group.models.length > 1 && !row.group.models.every((unit) => unit.id.startsWith("solaris7")))) {
      show(UnitPage, unitHref(group.models[0].id));
      const choice = screen.getByRole("combobox", { name: `${group.chassis} ${choiceWord(group)}` });
      expect(within(choice).getAllByRole("option").map((one) => one.getAttribute("value"))).toEqual(group.models.map((unit) => unit.id));
      for (const unit of group.models) {
        fireEvent.change(choice, { target: { value: unit.id } });
        expect(screen.getByRole("link", { name: `${unit.name}: ${unit.mordel === undefined ? "Open" : "Import from Mordel"}` }).getAttribute("href")).toBe(unit.editor);
        expect(screen.queryByRole("link", { name: `${unit.name}: Alpha Strike card` })?.getAttribute("href")).toBe(unit.card);
        expect(screen.queryByRole("link", { name: `${unit.name}: Record sheet` })?.getAttribute("href")).toBe(unit.sheet);
      }
      cleanup();
    }
  }, 60_000);

  it("tells the fluff of every Pleiades post, with a link to the post", async () => {
    const { posts, items } = await loadDigest<PleiadesDigest>(PLEIADES_DIGEST);
    expect(Object.keys(posts).sort()).toEqual(Object.keys(PLEIADES_BOOKS).sort());
    const ids = PLEIADES_EQUIPMENT.flatMap((group) => group.items).map((item) => item.id);
    for (const id of Object.keys(items)) expect(ids).toContain(id);
    for (const spec of [...PLEIADES_DESIGNS, ...PLEIADES_SUITS, ...PLEIADES_AERO]) {
      await opened(UnitPage, unitHref(pleiadesDesignId(spec)));
      const fluff = posts[spec.book];
      if (fluff === undefined) throw new Error(`${spec.name} has no fluff`);
      const row = UNIT_ROWS.find((one) => one.group.models.some((unit) => unit.id === pleiadesDesignId(spec)));
      const name = spec.family === "mech" && spec.omni === true && row !== undefined ? entryName(row.group) : spec.name;
      expect(screen.getByRole("region", { name: `${name} fluff`, hidden: true }).querySelectorAll("p").length, spec.name).toBeGreaterThanOrEqual(fluff.text.length);
      expect(screen.getByRole("link", { name: `${name}: Original post` }).getAttribute("href")).toBe(pleiadesPostUrl(fluff.post));
      expect(screen.getByRole("region", { name: "Figures" })).toBeTruthy();
      // No markdown is left on the page.
      expect(document.body.textContent, spec.name).not.toMatch(/\]\(|\*\w|&amp;/);
      cleanup();
    }
  }, 60_000);

  it("shows the team's units with their figures, and the rules of their class", () => {
    const shown = new Set<string>();
    for (const spec of TEAM_SAMPLES) {
      show(UnitPage, unitHref(spec.id));
      const unit = SALVAGE_RIGHTS_PUBLISHER.units.find((one) => one.id === spec.unitId);
      if (unit === undefined) throw new Error(`${spec.unitId} is missing`);
      shown.add(unit.id);
      expect(screen.getByText(unit.summary)).toBeTruthy();
      for (const field of unit.fields) expect(screen.getAllByText(field.value).length, `${unit.id} ${field.label}`).toBeGreaterThan(0);
      if (unit.classId !== undefined) expect(screen.getByRole("link", { name: /: fluff and rules$/ }).getAttribute("href")).toBe(ruleHref(unit.classId));
      else {
        // Built on a fan's idea: a plain unit that says whose, why and how, with the archived page.
        const { idea } = unit;
        if (idea === undefined) throw new Error(`${unit.id} has neither a class nor an idea`);
        expect(screen.queryByRole("link", { name: /: fluff and rules$/ })).toBeNull();
        expect(screen.getByRole("heading", { name: "Whose idea it was, and how we used it", hidden: true })).toBeTruthy();
        for (const text of [idea.designer, idea.why, idea.kept, idea.ours]) expect(document.body.textContent, unit.id).toContain(text);
        expect(screen.getByRole("link", { name: `The original ${idea.original} (archived)` }).getAttribute("href")).toBe(idea.url);
      }
      cleanup();
    }
    expect([...shown].sort()).toEqual(SALVAGE_RIGHTS_PUBLISHER.units.map((unit) => unit.id).sort());
  });

  it("shows the story of a unit whose site is gone, with the saved copy of its page", async () => {
    show(UnitPage, unitHref("dragons-teeth-tempest"));
    expect(await screen.findByRole("heading", { name: "Its story" })).toBeTruthy();
    expect(screen.getByText(/^The Tempest was created to supplement the Blackbird/)).toBeTruthy();
    expect(screen.getByText("Written by ketsuen_ryu, word for word.")).toBeTruthy();
    expect(screen.getByText(/Its site is gone from the web/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Saved copy of its page" }).getAttribute("href")).toMatch(/^https:\/\/web\.archive\.org\//);
  });

  it("shows the Champ's story from the digest of its own site", async () => {
    show(UnitPage, unitHref("henderson-chp-3x-lam"));
    expect(await screen.findByText(/^An offshott of the CHP-1X Champ prototype/)).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Deployment" })).toBeTruthy();
    expect(screen.getByText("Written by CJ_Keys, word for word.")).toBeTruthy();
  });

  it.each(["dragons-teeth-valkyrie-ii", "dragons-teeth-lightning", "henderson-chp-3x-lam"])("does not call the page of %s online: its site is gone", async (id) => {
    show(UnitPage, unitHref(id));
    expect(await screen.findByRole("link", { name: "Saved copy of its page" })).toBeTruthy();
    expect(screen.getByText(/Its site is gone from the web/)).toBeTruthy();
    expect(screen.queryByText(/still online/)).toBeNull();
  });

  it("says so when nothing is at the address", () => {
    show(UnitPage, unitHref("no-such-unit"));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Not found");
    expect(screen.getByRole("link", { name: "Fan units" }).getAttribute("href")).toBe(FAN_UNITS_PAGE);
  });
});

describe("gear", () => {
  it("lists the catalog rows at once and the Solaris7 pages when they are here", async () => {
    show(GearPage, `${GEAR_PAGE}?by=type`);
    const buttons = (label: string) => within(screen.getByRole("group", { name: label })).getAllByRole("button");
    const total = (label: string) => buttons(label).reduce((sum, one) => sum + Number(/([\d,]+)$/.exec(one.textContent)?.[1]?.replace(",", "") ?? 0), 0);
    expect(total("Group")).toBe(EQUIPMENT_ROWS.length);
    await waitFor(() => {
      expect(total("Group")).toBe(GEAR_COUNT);
    });
    expect(buttons("Group").map((one) => one.textContent.replace(/ [\d,]+$/, ""))).toEqual(GEAR_GROUPS.map((group) => group.name).filter((name) => name !== "Not sorted yet"));
  });

  it("opens every catalog row on a page of its own", async () => {
    for (const row of GEAR_ROWS) {
      await opened(GearItemPage, row.to ?? "");
      // Plain ammunition is on its weapon's page: an old link to it opens the weapon.
      const weapon = GEAR_ROWS.find((one) => one.id === AMMO_WEAPONS.get(row.id));
      expect(screen.getByRole("heading", { level: 1 }).textContent, row.id).toBe((weapon ?? row).name);
      if (weapon !== undefined) expect(within(screen.getByRole("region", { name: "Ammunition" })).getByText(row.name)).toBeTruthy();
      expect(screen.getByRole("region", { name: "Where it came from" })).toBeTruthy();
      cleanup();
    }
  }, 60_000);

  it("tells the posts' own words, the Pilot Suit's too, and a Solaris7 page with its saved copy", async () => {
    const { posts } = await loadDigest<PleiadesDigest>(PLEIADES_DIGEST);
    await opened(GearItemPage, gearHref(PILOT_SUIT));
    expect(screen.getByRole("region", { name: "Pilot Suit and Cockpit fluff" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Pilot Suit Interface: Original post" }).getAttribute("href")).toBe(pleiadesPostUrl(posts[PLEIADES_PILOT_SUIT]?.post ?? ""));
    cleanup();
    await opened(GearItemPage, gearHref("solaris7-page-272"));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("'Lightning' PPC");
    expect(screen.getByRole("link", { name: "Saved page" }).getAttribute("href")).toMatch(/^https:\/\/web\.archive\.org\//);
    cleanup();
    await opened(GearItemPage, gearHref("solaris7-page-999999"));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Not found");
  });
});

describe("rules, creators and the search", () => {
  it("opens every set of rules, and gives each of the team's classes its fluff, its rules and its units", () => {
    // The experience table is a saved Solaris7 page, so it opens with those.
    for (const row of RULE_ROWS.filter((one) => one.to?.startsWith(RULES_PAGE))) {
      show(RulePage, row.to);
      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(row.name);
      expect(screen.getAllByRole("heading", { level: 2 }).length, row.id).toBeGreaterThan(0);
      const type = SALVAGE_RIGHTS_PUBLISHER.classes.find((one) => one.id === row.id);
      for (const text of type === undefined ? [] : [type.summary, ...type.fluff, ...type.rules]) expect(screen.getAllByText(text).length).toBeGreaterThan(0);
      for (const unit of SALVAGE_RIGHTS_PUBLISHER.units.filter((one) => one.classId === row.id)) {
        const id = new URLSearchParams(screen.getByRole("link", { name: unit.name }).getAttribute("href")?.split("?")[1]).get("id");
        expect(FAN_UNITS.some((one) => one.id === id), unit.name).toBe(true);
      }
      cleanup();
    }
  });

  it("lists no rebuilt design as a rule, finds it under Units by its designer, and does not break the old link", () => {
    expect(RULE_ROWS.some((row) => /rebuilt/i.test(`${row.id} ${row.name}`))).toBe(false);
    const built = SALVAGE_RIGHTS_PUBLISHER.units.flatMap((unit) => unit.idea ?? []);
    expect(built).toHaveLength(3);
    for (const { original, designer } of built) expect(UNIT_ROWS.some((row) => row.search?.includes(`${original} by ${designer}`) === true), original).toBe(true);
    render(
      <MemoryRouter initialEntries={[ruleHref("rebuilt-designs")]}>
        <Routes>
          <Route path={FAN_UNITS_PAGE} element={<FanUnitsPage />} />
          <Route path="*" element={<RulePage />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Fan units");
  });

  it("gives a maker their terms and their lists", () => {
    show(CreatorPage, creatorHref("pleiades"));
    expect(screen.getByText(/CC BY-NC 4\.0/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Units" }).getAttribute("href")).toBe(`${FAN_UNITS_PAGE}?maker=Pleiades%20Mechworks`);
    expect(screen.getByRole("link", { name: "Equipment" }).getAttribute("href")).toBe(`${GEAR_PAGE}?maker=Pleiades%20Mechworks`);
    cleanup();
    show(CreatorPage, `${CREATORS_PAGE}/creator?id=nobody`);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Not found");
  });

  it("searches every list at once, and one of them when asked", () => {
    show(SearchPage, "/?q=sampson");
    const all = screen.getByRole("status").textContent;
    fireEvent.change(screen.getByLabelText("Look in"), { target: { value: "Sites" } });
    expect(screen.getByRole("status").textContent).toBe("1 result.");
    expect(all).not.toBe("1 result.");
  });
});
