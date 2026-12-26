import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createElement } from "react";
import { MemoryRouter } from "react-router";
import { loadDigest } from "@salvage-rights/shared";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { FAN_PLANETS_DIGEST, FAN_SYSTEM_COUNT } from "../../data/fan-planets";
import type { FanBody, FanSystem } from "../../data/fan-planets";
import { MAP_ERAS, STAR_MAP_DIGEST } from "../../data/star-map";
import type { StarMapData } from "../../data/star-map";
import { armoryByKey } from "./armories";
import { inOrder, systemMeta } from "./fan-planets";
import { resetMapMakers } from "./map-makers";
import PlanetsPage from "./PlanetsPage";
import { armoryAuthorHref, authorOfArmory } from "./solaris7-authors";
import { INNER_SPHERE, buildStars, cameraOver, chartFor, held, holder, lookAt, moveCamera, onPicture, readSearch, realmOf, searchStars, starAt } from "./star-map";
import type { Search } from "./star-map";
import StarSystemPage from "./StarSystemPage";

beforeEach(() => {
  localStorage.clear();
  resetMapMakers();
});
afterEach(cleanup);

const opened = async (page: () => React.JSX.Element, at = "/") => {
  render(<MemoryRouter initialEntries={[at]}>{createElement(page)}</MemoryRouter>);
  await waitFor(() => {
    expect(screen.queryByText(/^Loading /)).toBeNull();
  });
};
const systems = () => loadDigest<readonly FanSystem[]>(FAN_PLANETS_DIGEST);
const starMap = () => loadDigest<StarMapData>(STAR_MAP_DIGEST);

describe("the data of the fan planets", () => {
  it("has every system once, with a page to open or the reason there is none", async () => {
    const all = await systems();
    expect(all).toHaveLength(FAN_SYSTEM_COUNT);
    expect(new Set(all.map((one) => one.id)).size).toBe(all.length);
    for (const one of all) {
      expect(one.read === undefined, one.name).toBe(one.kind === "lost");
      if (one.read !== undefined) expect(one.read).toMatch(/^https:\/\/web\.archive\.org\/web\/\d{4,14}\//);
      expect((one.bodies ?? []).length > 0, one.name).toBe(one.kind !== "lost");
      // A place in a fan's system is ours; one in an official system is not.
      expect(one.guess !== undefined, one.name).toBe(one.kind !== "official" && one.at !== undefined);
    }
    expect(JSON.stringify(all)).not.toMatch(/[\w.]+@[\w-]+\.\w/);
  });

  it("keeps the publisher's text out: a body of an official system has a name and armories only", async () => {
    const official = (await systems()).filter((one) => one.kind === "official");
    expect(official.flatMap((one) => one.bodies ?? []).filter((body) => body.text !== undefined || body.facts !== undefined || body.official !== true)).toEqual([]);
    expect(official.filter((one) => one.text !== undefined || (one.facts ?? []).some(([label]) => label !== "Held by"))).toEqual([]);
  });

  it("links only armories the app has, and what circles a planet names one in its system", async () => {
    for (const { name, bodies = [] } of await systems()) {
      for (const body of bodies) {
        for (const { key } of body.armories ?? []) if (key !== undefined) expect([armoryByKey(key)?.[0], authorOfArmory(key) !== undefined]).toEqual([key, true]);
        if (body.of !== undefined) expect(bodies.map((one) => one.name), name).toContain(body.of);
      }
    }
  });
});

describe("the data of the star map", () => {
  it("has a holder it can name for every system in every year, and an era for every year", async () => {
    const map = await starMap();
    expect(MAP_ERAS.map((era) => String(era.year))).toEqual(map.years);
    expect(map.systems.length).toBeGreaterThan(3000);
    // The whole sky the camera can reach holds every star.
    for (const [name, x, y] of map.systems) expect(held({ x, y, scale: 1 }, { width: 800, height: 600 }), name).toMatchObject({ x, y });
    for (const [name, , , codes] of map.systems) {
      expect(codes.split(" "), name).toHaveLength(map.years.length);
      for (const code of codes.split(/[ /]/)) expect(map.owners[code], `${name} ${code}`).toBeTruthy();
    }
  });

  it("joins each fan system to its star once, in the same place", async () => {
    const [map, fans] = [await starMap(), await systems()];
    const joined = map.systems.filter((one) => one[4] !== undefined);
    expect(new Set(joined.map((one) => one[4])).size).toBe(joined.length);
    for (const [name, x, y, , id] of joined) expect(fans.find((one) => one.id === id)?.at, name).toEqual([x, y]);
    const stars = buildStars(map, fans);
    expect(stars).toHaveLength(map.systems.length + fans.length - joined.length);
    expect(new Set(stars.map((star) => star.id)).size).toBe(stars.length);
    expect(stars.filter((star) => star.at === undefined).map((star) => star.name)).toEqual(["Haven (S101)", "Nelson", "New Ireland", "New Narius", "S127"]);
  });
});

describe("the search", () => {
  it("reads a year or an era among the words", () => {
    expect(readSearch("Draconis 3025")).toEqual({ words: ["draconis"], year: 3025 });
    expect(readSearch("clan invasion lyran")).toEqual({ words: ["lyran"], year: 3052 });
    expect(readSearch("after the Clan Invasion")).toEqual({ words: [], year: 3057 });
    expect(readSearch("War of 3039")).toEqual({ words: [], year: 3040 });
    expect(readSearch("s127 1999")).toEqual({ words: ["s127", "1999"] });
  });

  it("takes the last year of the map before the one asked for", () => {
    const years = MAP_ERAS.map((era) => String(era.year));
    expect([2400, 2575, 2900, 3025, 3049, 3151, 3250].map((year) => years[chartFor(years, year)])).toEqual(["2575", "2575", "2750", "3025", "3040", "3145", "3152"]);
  });

  it("finds systems by name, body, point of interest and realm, and says what it found", async () => {
    const map = await starMap();
    const stars = buildStars(map, await systems());
    const find = (words: string, more: Partial<Search> = {}) => searchStars(map, stars, { words: words.split(" "), chart: 15, ...more });
    expect(find("terra")[0]?.star.name).toBe("Terra");
    expect(find("nor'luna").map(({ star, hits }) => [star.name, hits])).toEqual([["Normandy", ["Moon: Nor'Luna"]]]);
    expect(find("shipyard").map(({ star }) => star.name)).toContain("Newcastle");
    const combine = find("draconis", { year: 3025, chart: 2 }).filter(({ hits }) => hits[0]?.startsWith("Held by"));
    expect(combine.length).toBeGreaterThan(200);
    for (const { star } of combine) expect(holder(map, star, 2)).toContain("Draconis Combine");
    expect(find("hellgate").map(({ star }) => star.id)).toEqual(["hellgate"]);
  });

  it("leaves out what was not there yet in the year asked for", async () => {
    const map = await starMap();
    const stars = buildStars(map, await systems());
    const names = (year: number, chart: number) => searchStars(map, stars, { words: [], year, chart }).map(({ star }) => star.name);
    expect(names(3025, 2)).not.toContain("Britannia");
    expect(names(3062, 7)).toContain("Britannia");
    expect(names(2750, 1)).not.toContain("Strana Mechty");
  });
});

describe("the camera", () => {
  const size = { width: 800, height: 600 };
  const start = cameraOver(INNER_SPHERE, size);

  it("shows the whole Inner Sphere, coreward up and spinward to the right", () => {
    for (const at of [[-605, 0], [686, 0], [0, -523], [0, 580]] as const) {
      const { x, y } = onPicture(start, size, at);
      expect([x >= 0, x <= 800, y >= 0, y <= 600]).toEqual([true, true, true, true]);
    }
    expect(onPicture(start, size, [100, 0]).x).toBeGreaterThan(onPicture(start, size, [0, 0]).x);
    expect(onPicture(start, size, [0, 100]).y).toBeLessThan(onPicture(start, size, [0, 0]).y);
  });

  it("keeps the star under the pointer where it is as it zooms, and carries it along in a drag", () => {
    const at = [100, 50] as const;
    const before = onPicture(start, size, at);
    const near = onPicture(moveCamera(start, size, before, before, 3), size, at);
    expect([near.x, near.y]).toEqual([expect.closeTo(before.x), expect.closeTo(before.y)]);
    const to = { x: before.x + 30, y: before.y - 20 };
    const after = onPicture(moveCamera(start, size, before, to), size, at);
    expect([after.x, after.y]).toEqual([expect.closeTo(to.x), expect.closeTo(to.y)]);
  });

  it("stops at the edge of the sky and at both ends of the zoom", () => {
    const far = held({ x: 9999, y: -9999, scale: 0.0001 }, size);
    expect([far.x, far.y]).toEqual([1960, -2030]);
    expect(far.scale).toBeGreaterThan(0.1);
    expect(held({ x: 0, y: 0, scale: 999 }, size).scale).toBe(14);
  });

  it("moves to a star that is out of sight, and stays where it is when the star is in good view", () => {
    expect(lookAt(start, size, [31, 1766])).toMatchObject({ x: 31, y: 1766 });
    const close = { x: 0, y: 0, scale: 5 };
    expect(lookAt(close, size, [10, 10])).toBe(close);
  });

  it("picks the nearest star within reach", async () => {
    const stars = buildStars(await starMap(), await systems());
    const terra = stars.find((star) => star.name === "Terra")!;
    const close = { x: 0, y: 0, scale: 10 };
    expect(starAt(stars, close, size, { x: 403, y: 298 }, 14)).toBe(terra);
    expect(realmOf(await starMap(), terra, 7)).toBe("terra");
    expect(starAt([terra], close, size, { x: 440, y: 300 }, 14)).toBeUndefined();
  });
});

describe("the order of a system", () => {
  it("goes outward from the star, a planet followed by its moons, the unplaced last", () => {
    const body = (name: string, more: Partial<FanBody> = {}): FanBody => ({ name, type: "planet", ...more });
    expect(inOrder([body("Belt"), body("Far", { position: 3 }), body("Moon", { type: "moon", of: "Near" }), body("Near", { position: 1 })]).map((one) => one.name)).toEqual(["Near", "Moon", "Far", "Belt"]);
  });
});

describe("the map page", () => {
  const search = (value: string) => {
    fireEvent.change(screen.getByLabelText("Search by system, world, place, realm or year"), { target: { value } });
  };
  const card = () => screen.getByRole("region", { name: "The star you picked" });

  it("finds a system by a moon in it, shows it on the map and opens it", async () => {
    await opened(PlanetsPage);
    expect(screen.getByRole("group", { name: "Star map" })).toBeTruthy();
    search("luna tourism");
    fireEvent.click(await screen.findByRole("button", { name: /^Normandy Moon: Nor'Luna/ }));
    expect(within(card()).getByRole("heading", { name: "Normandy" })).toBeTruthy();
    expect(within(card()).getByText(/our guess/)).toBeTruthy();
    expect(within(card()).getByRole("link", { name: "Open Normandy" }).getAttribute("href")).toBe("/battletech/fan-tros/planets/system?id=normandy");
  });

  it("picks the star that is clicked on the map", async () => {
    await opened(PlanetsPage);
    const sky = screen.getByRole("group", { name: "Star map" });
    const { x, y } = onPicture(held(cameraOver(INNER_SPHERE, { width: 640, height: 480 }), { width: 640, height: 480 }), { width: 640, height: 480 }, [0, 0]);
    fireEvent.pointerDown(sky, { pointerId: 1, button: 0, clientX: x, clientY: y });
    fireEvent.pointerUp(sky, { pointerId: 1, button: 0, clientX: x, clientY: y });
    expect(await within(card()).findByRole("heading", { level: 2 })).toBeTruthy();
  });

  it("follows a year, typed or chosen, and says so where the map has no such year", async () => {
    await opened(PlanetsPage, "/?at=luthien");
    search("luthien 3049");
    expect(await screen.findByText(/no year 3049, so it shows who held what in 3040/)).toBeTruthy();
    expect(within(card()).getByText("In 3040: Draconis Combine.")).toBeTruthy();
    search("luthien 3300");
    expect(await screen.findByText(/no year 3300, so it shows who held what in 3152/)).toBeTruthy();
    expect(screen.getByLabelText<HTMLSelectElement>("Date and era").value).toBe("9999");
    fireEvent.change(screen.getByLabelText("Date and era"), { target: { value: "2750" } });
    expect(screen.getByLabelText<HTMLInputElement>("Search by system, world, place, realm or year").value).toBe("luthien");
    expect(within(card()).getByText(/^In 2750: /)).toBeTruthy();
  });

  it("hides the made-up systems, all of them or those of one creator, and remembers it", async () => {
    await opened(PlanetsPage, "/?q=omi&kind=invented");
    expect(screen.getByRole("button", { name: /^Omi / })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /^Choose creators/ }));
    const dialog = await screen.findByRole("dialog", { name: "Whose planets to show" });
    expect(within(dialog).getAllByRole("checkbox")).toHaveLength(6);
    fireEvent.click(within(dialog).getByRole("checkbox", { name: /^James the Dark/ }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("button", { name: /^Omi / })).toBeNull();
    expect(screen.getByRole("button", { name: "Choose creators (5 of 6)" })).toBeTruthy();
    cleanup();
    resetMapMakers();
    await opened(PlanetsPage, "/?at=omi");
    expect(within(card()).getByText("Omi is by James the Dark, whose planets are hidden.")).toBeTruthy();
    fireEvent.click(within(card()).getByRole("button", { name: "Show them" }));
    // The map can still be settling after it loads, so the card may follow the click a moment later.
    expect(await within(card()).findByRole("heading", { name: "Omi" })).toBeTruthy();
    fireEvent.click(screen.getByRole("checkbox", { name: "Custom planets" }));
    expect(within(card()).queryByRole("heading", { name: "Omi" })).toBeNull();
    expect(screen.getByRole<HTMLButtonElement>("button", { name: /^Choose creators/ }).disabled).toBe(true);
  });
});

describe("the page of a system", () => {
  it("shows a fan's system with its star, its planet and the station over it", async () => {
    await opened(StarSystemPage, "/?id=newcastle");
    expect(screen.getByRole("heading", { level: 1, name: "Newcastle" })).toBeTruthy();
    expect(screen.getByText("G2V")).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 3 }).map((one) => one.textContent)).toEqual(["Newcastle", "Andromeda Orbital Station"]);
    expect(screen.getByText("Planet, number 3 from the star")).toBeTruthy();
    expect(screen.getByText("Station of Newcastle")).toBeTruthy();
    expect(screen.getByText(/the work of Dyrewolfe/)).toBeTruthy();
    expect(screen.getByText(/exact spot on the map is our guess/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Show it on the star map" }).getAttribute("href")).toBe("/battletech/fan-tros/planets?at=newcastle");
    expect(screen.getByRole("link", { name: "Saved copy of the page" }).getAttribute("href")).toContain("fmworlds.html");
  });

  it("shows an official system with its holders and the players' armories, linked where the app has their designs", async () => {
    const system = (await systems()).find((one) => one.kind === "official" && one.facts !== undefined && one.bodies?.some((body) => body.armories?.some((armory) => armory.key !== undefined)))!;
    await opened(StarSystemPage, `/?id=${system.id}`);
    expect(screen.getByText(systemMeta(system))).toBeTruthy();
    expect(screen.getByText("Held by")).toBeTruthy();
    const body = system.bodies!.find((one) => one.armories?.some((armory) => armory.key !== undefined))!;
    const armory = body.armories!.find((one) => one.key !== undefined)!;
    const panel = screen.getByRole("region", { name: body.name });
    expect(within(panel).getAllByRole("link", { name: armory.name })[0]?.getAttribute("href")).toBe(armoryAuthorHref(armory.key!));
    expect(screen.getByText(/copy none of it/)).toBeTruthy();
  });

  it("says so when only a title is left, and when there is no such system", async () => {
    await opened(StarSystemPage, "/?id=s127");
    expect(screen.getByText(/never saved\. If you have it, tell us/)).toBeTruthy();
    cleanup();
    await opened(StarSystemPage, "/?id=no-such-system");
    expect(screen.getByText(/have no star system at this address/)).toBeTruthy();
  });
});
