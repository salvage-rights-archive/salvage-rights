import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { loadDigest } from "@salvage-rights/shared";
import { afterEach, describe, expect, it } from "vitest";
import { GAME_ART } from "../../artwork/games";
import { battletechImage } from "../../artwork/images";
import { PLEIADES_DESIGNS, pleiadesChassisId, pleiadesConfigurationId, pleiadesDesignId } from "../../data/pleiades-designs";
import { PLEIADES_DIGEST, pleiadesPostUrl } from "../../data/pleiades-fluff";
import type { PleiadesDigest } from "../../data/pleiades-fluff";
import { PLEIADES_BOOKS, PLEIADES_EQUIPMENT } from "../../data/pleiades-mechworks";
import { PLEIADES_SUITS } from "../../data/pleiades-suits";
import { PLEIADES_AERO } from "../../data/pleiades-aero";
import { editorHref, sheetHref } from "../aero/routes";
import { SALVAGE_RIGHTS_PUBLISHER } from "../../data/fan-tro";
import { TEAM_SAMPLES } from "../../data/team-samples";
import manifest from "../../index";
import { groupByChassis } from "./chassis-groups";
import { entryName, pleiadesKey } from "./fan-units";
import FanTroHomePage from "./FanTroHomePage";

afterEach(cleanup);

const PLEIADES_UNITS = [...PLEIADES_DESIGNS, ...PLEIADES_SUITS, ...PLEIADES_AERO];
const GROUPS = groupByChassis(PLEIADES_UNITS, pleiadesKey);
/** The entries' names: one for each chassis, named by it where it has several models. */
const ENTRY_NAMES = GROUPS.map(entryName);
/** Choose this design in its chassis entry, where the entry has a choice. */
async function choose(user: ReturnType<typeof userEvent.setup>, spec: (typeof PLEIADES_UNITS)[number]) {
  if ((GROUPS.find((group) => group.models.includes(spec))?.models.length ?? 0) < 2) return;
  const word = spec.family === "mech" && spec.omni === true ? "configuration" : "model";
  await user.selectOptions(screen.getByRole("combobox", { name: `${spec.chassis} ${word}` }), pleiadesDesignId(spec));
}

describe("Fan TROs home", () => {
  it("is a ready game on the BattleTech tile, with its picture and icon", () => {
    const game = manifest.games.find((candidate) => candidate.id === "fan-tros");
    expect(game?.shortName).toBe("Fan TROs");
    expect(game?.ready).toBe(true);
    expect(game?.routes[0]?.path).toBe("home");
    expect(GAME_ART["fan-tros"]?.icon).toBe(battletechImage("fan-tros-icon").src);
    expect(GAME_ART["fan-tros"]?.artwork.alt.endsWith("(AI-generated)")).toBe(true);
  });

  it("keeps each TRO behind its own clickable subcard", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <FanTroHomePage />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Fan TROs" })).toBeTruthy();
    const pleiades = screen.getByRole("button", { name: /^Pleiades Mechworks/ });
    const team = screen.getByRole("button", { name: /^Salvage Rights Archive Team/ });
    expect(pleiades.getAttribute("aria-expanded")).toBe("false");
    expect(team.getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelectorAll(".ft-entry")).toHaveLength(0);
    expect(screen.queryByRole("heading", { level: 5, name: "Gabion GBN-2S" })).toBeNull();

    await user.click(pleiades);
    expect(pleiades.getAttribute("aria-expanded")).toBe("true");
    expect(screen.queryByRole("heading", { level: 5, name: "Gabion GBN-2S" })).toBeNull();
    expect(pleiades.getAttribute("aria-controls")).toBe("ft-tro-pleiades-body");
    expect(document.querySelectorAll(".ft-entry")).toHaveLength(
      ENTRY_NAMES.length + PLEIADES_EQUIPMENT.flatMap((group) => group.items).length,
    );

    await user.click(team);
    expect(team.getAttribute("aria-expanded")).toBe("true");
    expect(team.getAttribute("aria-controls")).toBe("ft-tro-srat-body");
    expect(screen.getByRole("heading", { level: 5, name: "Gabion GBN-2S" })).toBeTruthy();

    await user.click(pleiades);
    expect(pleiades.getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelectorAll(".ft-entry")).toHaveLength(0);
    expect(screen.getByRole("heading", { level: 5, name: "Gabion GBN-2S" })).toBeTruthy();
  });

  it("lists every Pleiades Mechworks design and equipment row, and the team's own units", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <FanTroHomePage />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole("button", { name: /^Pleiades Mechworks/ }));
    await user.click(screen.getByRole("button", { name: /^Salvage Rights Archive Team/ }));

    const listed = [...document.querySelectorAll(".ft-entry__name")].map((node) => node.textContent);
    const equipment = PLEIADES_EQUIPMENT.flatMap((group) => group.items);
    expect(listed).toHaveLength(ENTRY_NAMES.length + equipment.length);
    for (const name of ENTRY_NAMES) expect(listed).toContain(name);
    for (const item of equipment) expect(listed).toContain(item.name);

    for (const unit of SALVAGE_RIGHTS_PUBLISHER.units) {
      expect(screen.getByRole("heading", { level: 5, name: unit.name })).toBeTruthy();
    }
    expect(screen.getByRole("heading", { level: 5, name: "Gabion GBN-2S" })).toBeTruthy();
    expect(screen.getAllByText(/Sniper artillery piece/).length).toBeGreaterThan(0);
    expect(screen.getByText(/320 XL fusion, 17\.5 tons/)).toBeTruthy();
    expect(screen.getByRole("heading", { level: 5, name: "Ravelin RVL-1" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 5, name: "Glacis GLC-1" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 5, name: "Redoubt RDT-1" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 5, name: "Palisade PLS-1" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 5, name: "Bartizan BTZ-1" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 5, name: "Buttress BTS-1" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 5, name: "Moat DVB-1" })).toBeTruthy();
    expect(screen.getByText("90 standard fusion, 4.5 tons")).toBeTruthy();
  });

  it("gives every SRAT unit class its own fluff and rules write-up, with its chassis under it", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <FanTroHomePage />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole("button", { name: /^Salvage Rights Archive Team/ }));
    const classIds = new Set(SALVAGE_RIGHTS_PUBLISHER.classes.map((type) => type.id));
    for (const unit of SALVAGE_RIGHTS_PUBLISHER.units) expect(classIds.has(unit.classId), unit.id).toBe(true);
    for (const type of SALVAGE_RIGHTS_PUBLISHER.classes) {
      const heading = screen.getByRole("heading", { level: 3, name: type.name });
      const section = heading.closest("section");
      if (section === null) throw new Error(`${type.id} has no section`);
      expect(within(section).getByRole("heading", { level: 4, name: "Fluff" })).toBeTruthy();
      expect(within(section).getByRole("heading", { level: 4, name: "Rules" })).toBeTruthy();
      expect(within(section).getByText(type.summary)).toBeTruthy();
      expect(type.fluff.length, type.id).toBeGreaterThan(0);
      expect(type.rules.length, type.id).toBeGreaterThan(0);
      const chassis = SALVAGE_RIGHTS_PUBLISHER.units.filter((unit) => unit.classId === type.id);
      expect(chassis.length, type.id).toBeGreaterThan(0);
      for (const unit of chassis) expect(within(section).getByRole("heading", { level: 5, name: unit.name })).toBeTruthy();
    }
  });

  it("links every Pleiades design to its Classic build, its record sheet and its Alpha Strike card", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <FanTroHomePage />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole("button", { name: /^Pleiades Mechworks/ }));
    for (const spec of PLEIADES_UNITS) {
      await choose(user, spec);
      const id = encodeURIComponent(pleiadesDesignId(spec));
      if (spec.family === "aero") {
        // A DropShip opens in AeroTech.
        expect(screen.getByRole("link", { name: `${spec.name}: Open in AeroTech` }).getAttribute("href")).toBe(editorHref(pleiadesDesignId(spec)));
        expect(screen.getByRole("link", { name: `${spec.name}: Record sheet` }).getAttribute("href")).toBe(sheetHref(pleiadesDesignId(spec)));
        expect(screen.getByRole("link", { name: `${spec.name}: Alpha Strike card` }).getAttribute("href")).toBe(`/battletech/alpha-strike/unit?id=${id}`);
        continue;
      }
      const kind = spec.family === "mech" ? "" : spec.family === "vehicle" ? "vehicle-" : "battlearmor-";
      const query = spec.family === "mech" && spec.omni === true ? `id=${pleiadesChassisId(spec)}&c=${pleiadesConfigurationId(spec)}` : `id=${id}`;
      const classic = screen.getByRole("link", { name: `${spec.name}: Open in Classic` });
      expect(classic.getAttribute("href")).toBe(`/battletech/classic/${kind}editor?${query}`);
      expect(screen.getByRole("link", { name: `${spec.name}: Record sheet` }).getAttribute("href")).toBe(`/battletech/classic/${kind}sheet?${query}`);
      const card = screen.queryByRole("link", { name: `${spec.name}: Alpha Strike card` });
      if (spec.family === "battlearmor") expect(card).toBeNull();
      else expect(card?.getAttribute("href")).toBe(`/battletech/alpha-strike/unit?id=${id}`);
    }
  }, 60_000);

  it("tells the fluff of every Pleiades post, with a link to the post", async () => {
    const { posts: PLEIADES_FLUFF, items: PLEIADES_ITEM_FLUFF } = await loadDigest<PleiadesDigest>(PLEIADES_DIGEST);
    expect(Object.keys(PLEIADES_FLUFF).sort()).toEqual(Object.keys(PLEIADES_BOOKS).sort());
    const ids = PLEIADES_EQUIPMENT.flatMap((group) => group.items).map((item) => item.id);
    for (const id of Object.keys(PLEIADES_ITEM_FLUFF)) expect(ids).toContain(id);
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <FanTroHomePage />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole("button", { name: /^Pleiades Mechworks/ }));
    await screen.findByRole("region", { name: "Pilot Suit and Cockpit fluff" });
    for (const spec of PLEIADES_UNITS) {
      await choose(user, spec);
      const fluff = PLEIADES_FLUFF[spec.book];
      if (fluff === undefined) throw new Error(`${spec.name} has no fluff`);
      // An OmniMech has one entry, named by its chassis.
      const name = spec.family === "mech" && spec.omni === true ? spec.chassis : spec.name;
      const block = screen.getByRole("region", { name: `${name} fluff` });
      expect(block.querySelectorAll("p").length, spec.name).toBeGreaterThanOrEqual(fluff.text.length);
      expect(screen.getByRole("link", { name: `${name}: Original post` }).getAttribute("href")).toBe(pleiadesPostUrl(fluff.post));
    }
    // No markdown is left on the page, and a post's own links and emphasis work.
    const body = document.querySelector("#ft-tro-pleiades-body");
    expect(body?.textContent).not.toMatch(/\]\(|\*\w|&amp;/);
    // The Thagomizer 2 and the 2.5 share a post, so its text stands in both entries.
    for (const link of screen.getAllByRole("link", { name: "Thagomizer 1" })) expect(link.getAttribute("href")).toContain("/1vk21rd/");
    expect(screen.getByText("Drakehammer").tagName).toBe("EM");
    expect(screen.getByRole("region", { name: "Pilot Suit and Cockpit fluff" })).toBeTruthy();
    expect(screen.getByText(/^A field refit of LRM ammunition/)).toBeTruthy();
  }, 60_000);

  it("links every team sample mode to its Classic record and its Alpha Strike card", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <FanTroHomePage />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole("button", { name: /^Salvage Rights Archive Team/ }));
    for (const spec of TEAM_SAMPLES) {
      const unit = SALVAGE_RIGHTS_PUBLISHER.units.find((one) => one.id === spec.unitId);
      if (unit === undefined) throw new Error(`${spec.unitId} is missing`);
      const count = TEAM_SAMPLES.filter((one) => one.unitId === spec.unitId).length;
      const suffix = count > 1 ? ` (${spec.mode})` : "";
      const id = encodeURIComponent(spec.id);
      const classicRoute = spec.family === "mech" ? "/battletech/classic/editor" : spec.family === "vehicle" ? "/battletech/classic/vehicle-editor" : "/battletech/aerotech/editor";
      const classic = screen.getByRole("link", { name: `${unit.name}: Open in Classic${suffix}` });
      expect(classic.getAttribute("href")).toBe(`${classicRoute}?id=${id}`);
      const card = screen.getByRole("link", { name: `${unit.name}: Alpha Strike card${suffix}` });
      expect(card.getAttribute("href")).toBe(`/battletech/alpha-strike/unit?id=${id}`);
      const sheet = screen.queryByRole("link", { name: `${unit.name}: Record sheet${suffix}` });
      const sheetRoute = spec.family === "mech" ? "/battletech/classic/sheet" : spec.family === "vehicle" ? "/battletech/classic/vehicle-sheet" : "/battletech/aerotech/sheet";
      if (spec.recordSheet === true) expect(sheet?.getAttribute("href")).toBe(`${sheetRoute}?id=${id}`);
      else expect(sheet).toBeNull();
    }
  });
});
