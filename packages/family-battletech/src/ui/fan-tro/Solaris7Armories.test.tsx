import { cleanup, configure, fireEvent, render, screen, within } from "@testing-library/react";
import { createElement } from "react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { loadDigest } from "@salvage-rights/shared";
import { armoryDigest } from "../../data/solaris7-armory-designs";
import type { ArmoryDigest } from "../../data/solaris7-armory-designs";
import { NUTS_AND_BOLTS, SOLARIS7_AUTHOR_BAYS } from "../../data/solaris7-bays";
import { ARMORY_TYPES, SOLARIS7_ARMORIES } from "../../data/solaris7-armories";
import { SOLARIS7_INFANTRY } from "../../data/solaris7-infantry";
import { SOLARIS7_SUPPORT } from "../../data/solaris7-support";
import { SOLARIS7_BUILT, SOLARIS7_FIGHTERS, SOLARIS7_OMNIS, SOLARIS7_PROTOS, SOLARIS7_SUITS, SOLARIS7_UNITS, SOLARIS7_VEHICLES } from "../../data/solaris7-units";
import { SOLARIS7_SERVED } from "../../data/solaris7-mordel";
import { parseMordelRef } from "../../rules/mordel";
import { ARMORIES_HOME, armoriesState, armoryArchive, armoryBay, armoryCount, armoryHref, armoryName, armoryState, armoryTotalLine, armoryTotals, armoryTypes, armoryWords } from "./armories";
import { SOLARIS7_HOME } from "./archaeology";
import Solaris7ArmoriesPage from "./Solaris7ArmoriesPage";
import Solaris7ArmoryPage from "./Solaris7ArmoryPage";
import Solaris7BayPage from "./Solaris7BayPage";
import Solaris7Page from "./Solaris7Page";
import { FAN_UNITS, SOLARIS7_MAKER, looseUnits } from "./fan-units";
import { AUTHOR_KINDS, SOLARIS7_AUTHORS, SOLARIS7_LOOSE_COUNT, UNNAMED_DESIGNER, armoryAnchor, armoryAuthorHref, authorByName, authorDesignsBuilt, authorHref, authorKinds, authorMeta, authorOfArmory, authorState, solaris7State } from "./solaris7-authors";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

afterEach(cleanup);

const show = (page: () => React.JSX.Element, at = "/") => render(<MemoryRouter initialEntries={[at]}>{createElement(page)}</MemoryRouter>);

/** The Solaris7 pages at their real addresses, so the old armory addresses can send you on. */
const site = (at: string) =>
  render(
    <MemoryRouter initialEntries={[at]}>
      <Routes>
        <Route path={SOLARIS7_HOME} element={<Solaris7Page />} />
        <Route path={`${SOLARIS7_HOME}/bay`} element={<Solaris7BayPage />} />
        <Route path={`${SOLARIS7_HOME}/armory`} element={<Solaris7ArmoryPage />} />
        <Route path={ARMORIES_HOME} element={<Solaris7ArmoriesPage />} />
      </Routes>
    </MemoryRouter>,
  );

/** An armory's section on its owner's page. */
const sectionOf = (key: string): HTMLElement => {
  const section = document.getElementById(armoryAnchor(key));
  if (section === null) throw new Error(`no section for ${key}`);
  return section;
};

const BUILT_UNITS = [...SOLARIS7_SERVED.map((one) => one.row), ...SOLARIS7_UNITS, ...SOLARIS7_VEHICLES, ...SOLARIS7_SUPPORT.map((one) => one.row), ...SOLARIS7_INFANTRY.map((one) => one.row), ...SOLARIS7_FIGHTERS, ...SOLARIS7_SUITS, ...SOLARIS7_PROTOS];

describe("The designs Mordel holds", () => {
  it("are listed by name, open our import, and have no sheet or card of ours", async () => {
    const stored = new Set([...SOLARIS7_UNITS, ...SOLARIS7_VEHICLES].map((row) => row[0]));
    for (const { row, ref } of SOLARIS7_SERVED) {
      const unit = FAN_UNITS.find((one) => one.id === row[0]);
      expect([row[0], stored.has(row[0]), unit?.sheet, unit?.card]).toEqual([row[0], false, undefined, undefined]);
      expect(unit?.mordel).toContain(`id=${String(ref.id)}`);
      const to = new URL(unit?.editor ?? "", "https://x.test");
      expect(to.pathname).toBe("/battletech/classic/import");
      expect(parseMordelRef(to.searchParams.get("ref") ?? "")).toEqual({ unitType: ref.unitType, id: ref.id });
      for (const key of row[5]) {
        const data = await loadDigest<{ mechs?: Record<string, unknown>; vehicles?: Record<string, unknown> }>(armoryDigest(key));
        expect([key, row[0] in (data.mechs ?? {}), row[0] in (data.vehicles ?? {})]).toEqual([key, false, false]);
      }
    }
  });
});

describe("What the Solaris7 tiles say is built", () => {
  const OMNI = new Map(SOLARIS7_OMNIS.flatMap((row) => row[2].map((id) => [id, row[0]] as const)));

  it("counts every built design once: in an armory, in a bay, or with its designer", () => {
    const loose = new Set(BUILT_UNITS.filter((row) => row[5].length === 0 && !/^solaris7-bay-(?!article-|forum-)/.test(row[0])).map((row) => OMNI.get(row[0]) ?? row[0]));
    expect(SOLARIS7_LOOSE_COUNT).toBe(loose.size);
    expect(loose.size).toBeGreaterThan(0);
    // Every built unit's "about" link opens the page of somebody who is listed.
    const missing = FAN_UNITS.filter((unit) => unit.maker === SOLARIS7_MAKER).filter((unit) => ![NUTS_AND_BOLTS, undefined].includes(unit.by) && authorByName(new URLSearchParams(unit.about.split("?")[1]?.split("#")[0]).get("author")) === undefined);
    expect(missing.map((unit) => unit.id)).toEqual([]);
  });

  it("gives an author line the built counts of the bay, the armories and the designs of neither", () => {
    const line = (name: string) => authorMeta(authorByName(name)!);
    expect(line("LoneWolf")).toBe("New site: 105 works, 20 built");
    expect(line("Teufelhund")).toBe("New site: 1 work, a story");
    expect(line("Captain")).toBe("New site: 10 works, 6 built");
    expect(line("magermh")).toMatch(/^New site: 2 works, (all|2) built/);
    expect(line("master arminas")).toMatch(/^Old armory: \d+ designs built$/);
    expect(line("Lycaon")).toMatch(/^New site: 4 works, 3 built · \d+ more designs built$/);
    const all = SOLARIS7_AUTHORS.find((author) => author.bay !== undefined && author.armories.length > 0 && author.loose.length > 0)!;
    expect(authorMeta(all)).toMatch(/^New site: .* · Old armory: .*(built|none built yet) · \d+ more designs? built$/);
    for (const author of SOLARIS7_AUTHORS) {
      const built = (author.bay?.built ?? 0) + authorDesignsBuilt(author) + author.loose.length;
      // Orange means nothing is built; a list may still have a built design the saved copy does not name.
      if (built > 0) expect([author.name, authorState(author)]).not.toEqual([author.name, "none"]);
      if (authorState(author) === "none") expect([author.name, built]).toEqual([author.name, 0]);
    }
  });

  it("lists a designer's built designs on their page, and those with no name on a page of their own", () => {
    site(authorHref("master arminas"));
    const part = screen.getByRole("region", { name: "Designs from no saved armory" });
    expect(within(part).getAllByRole("link").length).toBeGreaterThan(0);
    cleanup();
    site(SOLARIS7_HOME);
    expect(screen.getByRole("link", { name: new RegExp(`^${UNNAMED_DESIGNER}`) }).getAttribute("href")).toBe(authorHref(UNNAMED_DESIGNER));
    cleanup();
    site(authorHref(UNNAMED_DESIGNER));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(UNNAMED_DESIGNER);
    expect(looseUnits(UNNAMED_DESIGNER).length).toBeGreaterThan(0);
  });

  it("marks the whole site by all of it, not by its bays alone", () => {
    expect(solaris7State()).toBe("some");
    expect(armoryTotals().built).toBe(Object.values(SOLARIS7_BUILT).reduce((sum, [classic]) => sum + classic, 0));
  });
});

describe("The armories of the old Solaris7 site", () => {
  it("has unique keys, sorted by designs then name, with counts that add up and no e-mail address", () => {
    const keys = SOLARIS7_ARMORIES.map((row) => row[0]);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.length).toBeGreaterThan(0);
    for (const row of SOLARIS7_ARMORIES) {
      expect(row[5], row[0]).toHaveLength(ARMORY_TYPES.length);
      expect(armoryCount(row), row[0]).toBeGreaterThan(0);
      expect(row[4], row[0]).toMatch(/^\d{14}$/);
      expect(row[3], row[0]).toMatch(/^https?:\/\//);
      expect(row.join(" "), row[0]).not.toMatch(/\S+@\S+\.\S+/);
    }
    for (let i = 1; i < SOLARIS7_ARMORIES.length; i++) {
      const [a, b] = [SOLARIS7_ARMORIES[i - 1], SOLARIS7_ARMORIES[i]];
      if (a === undefined || b === undefined) continue;
      expect(armoryCount(a) > armoryCount(b) || (armoryCount(a) === armoryCount(b) && a[1].toLowerCase() <= b[1].toLowerCase()), b[0]).toBe(true);
    }
  });

  it("lists designs that add up to the counts, type by type, and leaves out the official collections and Lionel Industries", async () => {
    // An armory's own description was once read as a design: a name is short, and what an owner wrote is theirs.
    for (const row of SOLARIS7_ARMORIES) {
      const { designs: groups } = await loadDigest<ArmoryDigest>(armoryDigest(row[0]));
      for (const group of groups) for (const [name] of group) expect(name.length, row[0]).toBeLessThanOrEqual(100);
      expect(groups.map((group) => group.length), row[0]).toEqual([...row[5]]);
      expect(JSON.stringify(groups), row[0]).not.toMatch(/\S+@\S+\.\S+/);
      expect(row[2], row[0]).not.toMatch(/^(FASA|FanPro)$/i);
      expect(`${row[1]} ${row[2]}`, row[0]).not.toMatch(/lionel/i);
    }
  });

  it("marks an armory green only when every design of its list is in both games, yellow when some are, orange when none is", () => {
    for (const row of SOLARIS7_ARMORIES) {
      const [classic, alphaStrike, unlisted] = SOLARIS7_BUILT[row[0]] ?? [0, 0, 0];
      expect([row[0], alphaStrike <= classic && classic <= armoryCount(row)]).toEqual([row[0], true]);
      expect([row[0], armoryState(row)]).toEqual([row[0], classic + unlisted === 0 ? "none" : alphaStrike === armoryCount(row) ? "all" : "some"]);
      // A mark other than orange has units to show for it, and no unit's armory is left orange.
      expect([row[0], BUILT_UNITS.some((unit) => unit[5].includes(row[0]))]).toEqual([row[0], classic + unlisted > 0]);
    }
    expect(new Set(SOLARIS7_ARMORIES.map((row) => armoryState(row)))).toEqual(new Set(["all", "some", "none"]));
    expect(armoriesState()).toBe("some");
    const keys = new Set(SOLARIS7_ARMORIES.map((row) => row[0]));
    expect(BUILT_UNITS.flatMap((unit) => unit[5]).filter((key) => !keys.has(key))).toEqual([]);
  });

  it("lists an armory's built units in its section of its owner's page, with the count in each game", () => {
    const row = SOLARIS7_ARMORIES.find((one) => armoryState(one) === "some");
    if (row === undefined) throw new Error("no armory with some built");
    site(armoryAuthorHref(row[0]));
    const part = sectionOf(row[0]);
    expect(within(part).getByRole("heading", { name: "Built here" })).toBeTruthy();
    expect(within(part).getAllByRole("link").map((link) => link.getAttribute("href")).join(" ")).toContain("solaris7-");
    expect(BUILT_UNITS.find((one) => one[5].includes(row[0]))).toBeDefined();
    expect(within(part).getAllByText(armoryWords(row)).length).toBeGreaterThan(0);
  });

  it("files every armory under exactly one author, with its owner's bay where the names match", () => {
    const filed = SOLARIS7_AUTHORS.flatMap((author) => author.armories.map((row) => row[0]));
    expect([...filed].sort()).toEqual(SOLARIS7_ARMORIES.map((row) => row[0]).sort());
    for (const row of SOLARIS7_ARMORIES) {
      const bay = armoryBay(row);
      if (bay !== undefined) expect(authorOfArmory(row[0])?.bay?.author, row[0]).toBe(bay);
      expect(armoryAuthorHref(row[0]), row[0]).toBe(`${authorHref(authorOfArmory(row[0])?.name ?? "")}#${armoryAnchor(row[0])}`);
    }
  });

  it("links Thunder's armories to Thunder's bay", () => {
    const owned = SOLARIS7_ARMORIES.filter((row) => row[2] === "Thunder");
    expect(owned.length).toBeGreaterThan(0);
    expect(owned.map(armoryBay)).toEqual(owned.map(() => "Thunder"));
  });

  it("links an owner to an author bay only where the names match ignoring case, spaces and punctuation", () => {
    const real = SOLARIS7_AUTHOR_BAYS[0];
    expect(real).toBeDefined();
    const row = ["x", "A", ` ${(real?.author ?? "").toUpperCase()}.`, "http://example.com/", "20070101000000", [1, 0, 0, 0, 0, 0, 0]] as const;
    expect(armoryBay(row)).toBe(real?.author);
    expect(armoryBay([...row.slice(0, 2), "Nobody At All", ...row.slice(3)] as unknown as typeof row)).toBeUndefined();
    for (const one of SOLARIS7_ARMORIES) {
      const bay = armoryBay(one);
      if (bay !== undefined) expect(SOLARIS7_AUTHOR_BAYS.map((b) => b.author)).toContain(bay);
    }
  });

  it("says on the Solaris7 page that each author has one page, which tags each part as the old armory or the new site, with the armory total line", () => {
    show(Solaris7Page);
    const heading = screen.getByRole("heading", { name: `Authors (${String(SOLARIS7_AUTHORS.length)})` });
    const part = heading.closest("section") as HTMLElement;
    expect(within(part).getByText(/lists of designs players kept in their own armories/)).toBeTruthy();
    expect(within(part).getByText(armoryTotalLine(armoryTotals()))).toBeTruthy();
    const key = within(part).getByRole("list", { name: "Where the content came from" });
    expect(within(key).getAllByRole("listitem").map((item) => item.querySelector(".ft-source")?.textContent)).toEqual(["New site", "Old armory"]);
    expect(screen.queryByRole("heading", { name: "Armories from the old site" })).toBeNull();
  });

  it("draws only the first author tiles and shows more on request, and finds an author by an armory's name or by type", () => {
    show(Solaris7Page);
    const total = SOLARIS7_AUTHORS.length;
    const links = () => screen.getAllByRole("link").filter((link) => link.className.includes("ft-tile") && link.getAttribute("href")?.includes("/bay?author="));
    const status = () => screen.getAllByRole("status").map((node) => node.textContent).find((text) => text?.startsWith("Showing")) ?? "";
    expect(status()).toBe(`Showing ${String(total)} of ${String(total)} authors.`);
    expect(links().length).toBeGreaterThanOrEqual(Math.min(12, total));
    if (total > 12) {
      const before = links().length;
      fireEvent.click(screen.getByRole("button", { name: /^Show more/ }));
      expect(links().length).toBeGreaterThan(before);
    }
    const row = SOLARIS7_ARMORIES.find((one) => authorOfArmory(one[0])?.name !== one[1]);
    if (row === undefined) return;
    const owner = authorOfArmory(row[0])?.name ?? "";
    fireEvent.change(screen.getByLabelText("Find an author or an armory by name"), { target: { value: row[1].toLowerCase() } });
    expect(links().some((link) => link.getAttribute("href") === authorHref(owner))).toBe(true);
    fireEvent.change(screen.getByLabelText("Find an author or an armory by name"), { target: { value: "" } });
    const [type] = armoryTypes(row)[0] ?? [];
    expect(AUTHOR_KINDS).toContain(type);
    fireEvent.change(screen.getByLabelText("Show authors with"), { target: { value: type } });
    const expected = SOLARIS7_AUTHORS.filter((author) => authorKinds(author).includes(type ?? "")).length;
    expect(status()).toBe(`Showing ${String(expected)} of ${String(total)} authors.`);
  });

  it("sends an old armory address to the armory's section of its owner's page, opened, with the archived copy, the counts and its designs by type", async () => {
    const row = SOLARIS7_ARMORIES.find((one) => armoryState(one) === "none");
    if (row === undefined) return;
    site(armoryHref(row[0]));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(authorOfArmory(row[0])?.name);
    const part = sectionOf(row[0]);
    expect(within(part).getByRole("heading", { level: 3 }).textContent).toBe(armoryName(row));
    expect(within(part).getAllByText("Old armory").length).toBeGreaterThan(0);
    expect(within(part).getByRole("link", { name: "Archived copy" }).getAttribute("href")).toBe(armoryArchive(row));
    expect(within(part).getAllByRole("img", { name: /^Not in any game yet/ }).length).toBeGreaterThan(0);
    const [type, count] = armoryTypes(row)[0] ?? ["BattleMech", 0];
    const group = (await within(part).findByText(`${type} (${String(count)})`)).closest("details") as HTMLElement;
    expect(within(group).getAllByRole("listitem")).toHaveLength(count);
    fireEvent.change(within(part).getByLabelText("Filter titles"), { target: { value: "zzzqq" } });
    expect(within(part).queryByText(new RegExp(`^${type} \\(`))).toBeNull();
  });

  it("sends the old armories address to the authors on the Solaris7 page", () => {
    site(ARMORIES_HOME);
    expect(screen.getByRole("heading", { name: `Authors (${String(SOLARIS7_AUTHORS.length)})` })).toBeTruthy();
  });

  it("says so when an armory is not in the list", () => {
    show(Solaris7ArmoryPage, "/?id=nowhere");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Armory not found");
  });
});
