// One entry for each chassis wherever fan units are listed (chassis-groups.ts), and the page that lists every maker's.
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { PLEIADES_WITHOUT_CARD } from "../../data/fan-tro-wiring";
import { loadDigest } from "@salvage-rights/shared";
import { SOLARIS7_BAYS } from "../../data/solaris7-bays";
import { SOLARIS7_FIGHTERS, SOLARIS7_OMNIS, SOLARIS7_UNITS, SOLARIS7_VEHICLES } from "../../data/solaris7-units";
import type { Solaris7BayDigest } from "../../data/solaris7-bays";
import AsFanMade from "../as/AsFanMade";
import ChassisList from "./ChassisList";
import { countText, groupByChassis } from "./chassis-groups";
import { FAN_UNITS, designerOf, SOLARIS7_MAKER, armoryUnits, choiceWord, groupFanUnits, optionLabel } from "./fan-units";
import type { FanUnit } from "./fan-units";
import UnitPage from "./UnitPage";
import { SAMPSON_INDEX } from "../../data/archaeology-sampson";
import { sampsonUnitsOf } from "./sampson-records";

afterEach(cleanup);

const GROUPS = groupFanUnits(FAN_UNITS);
/** The makers' units without the armories' hundreds. */
const MAKERS = groupFanUnits(FAN_UNITS.filter((one) => one.maker !== SOLARIS7_MAKER));
const unit = (over: Partial<FanUnit>): FanUnit => ({ chassis: "Atlas", type: "'Mech", mass: "100 t", id: "a", name: "Atlas A", model: "A", maker: "One", about: "/", editor: "/", wiring: [], ...over });

describe("the chassis rule", () => {
  it("puts models under one chassis only where name, type and tonnage agree", () => {
    const items = [
      unit({ id: "a" }),
      unit({ id: "b", chassis: "atlas " }),
      unit({ id: "c", mass: "95 t" }),
      unit({ id: "d", type: "Vehicle" }),
      unit({ id: "e", chassis: "Atlas II" }),
    ];
    expect(groupByChassis(items, (one) => one).map((group) => group.models.map((one) => one.id))).toEqual([["a", "b"], ["c"], ["d"], ["e"]]);
    expect(countText(groupFanUnits(items))).toBe("4 chassis, 5 models");
  });

  it("puts every maker's models under the chassis, and names the maker in the choice only then", () => {
    const [mixed] = groupFanUnits([unit({ id: "a" }), unit({ id: "b", model: "B", maker: "Two" })]);
    expect(mixed?.models.map((one) => optionLabel(one, mixed))).toEqual(["A (One)", "B (Two)"]);
    const [own] = groupFanUnits([unit({ id: "a" }), unit({ id: "b", model: "B" })]);
    expect(own?.models.map((one) => optionLabel(one, own))).toEqual(["A", "B"]);
  });

  it("groups the app's fan units, and keeps chassis of another name or tonnage apart", () => {
    const several = MAKERS.filter((group) => group.models.length > 1);
    expect(several.map((group) => [group.chassis, group.type, group.models.length])).toEqual([
      ["Avenger", "Vehicle", 5],
      ["Black Widow", "'Mech", 2],
      ["Arrow II", "Aerospace fighter", 2],
      ["Conqueror", "DropShip", 3],
      ["Bishop", "'Mech", 2],
      ["Cavalier", "'Mech", 2],
      ["Sparrow", "'Mech", 2],
      ["Piranha IIC", "'Mech", 3],
      ["Hammerhands", "'Mech", 3],
      ["Huntsman", "'Mech", 3],
      ["Quarterback", "'Mech", 4],
      ["Dart", "Vehicle", 2],
      ["Hardsuit", "Battle armor", 2],
      ["Bastage", "'Mech", 3],
      ["Beowulf IIC", "'Mech", 2],
      ["Joker", "'Mech", 2],
      ["Knight", "'Mech", 2],
      ["Squee", "'Mech", 5],
      ["Tower", "'Mech", 4],
      ["Warhammer", "'Mech", 4],
      ["Werewolf (Tracker)", "'Mech", 2],
      ["Tyr", "Aerospace fighter", 4],
      ["Vincent Mk 43", "WarShip", 2],
      ["JagerMech", "'Mech", 8],
      ["King Crab", "'Mech", 2],
      ["Shadow Hawk", "'Mech", 8],
      ["Crab", "'Mech", 4],
      ["JagerMech IIC", "'Mech", 2],
      ["Katyusha", "'Mech", 2],
      ["Rifleman II", "'Mech", 2],
      ["Templar", "'Mech", 2],
      ["Hades", "'Mech", 8],
      ["Iron Bear", "'Mech", 7],
      ["Lykophos", "'Mech", 5],
      ["Tree Frog", "'Mech", 6],
      ["Wind Coyote", "'Mech", 7],
      ["Wotan", "'Mech", 6],
      ["Timber Wolf", "'Mech", 7],
      ["Steam Hammer", "'Mech", 6],
      ["Zeus", "'Mech", 5],
      ["Taskmaster", "'Mech", 5],
      ["Leshy", "'Mech", 2],
      ["Hailstorm II", "'Mech", 2],
      ["Hailstorm", "'Mech", 2],
      ["Lightbringer", "'Mech", 2],
      ["Screamer", "'Mech", 4],
      ["Screamer II", "'Mech", 4],
      ["Bumblebee", "'Mech", 4],
      ["Kshatriya", "'Mech", 4],
      ["Ramjet", "'Mech", 4],
      ["Epicyon", "'Mech", 7],
      ["Agamemnon", "'Mech", 6],
      ["Awesome", "'Mech", 5],
      ["Battle Fury", "'Mech", 7],
      ["Catapult", "'Mech", 6],
      ["Halberd", "'Mech", 7],
      ["Hunchback", "'Mech", 6],
      ["Quickdraw", "'Mech", 6],
      ["Shirotachi", "'Mech", 6],
      ["Shuriken", "'Mech", 5],
      ["SideWinder", "'Mech", 6],
      ["Skirmisher", "'Mech", 2],
      ["Thunderbolt", "'Mech", 6],
      ["Mongoose IIC", "'Mech", 5],
      ["Supernova II", "'Mech", 7],
      ["Super Phoenix Hawk", "'Mech", 4],
      ["Antipode", "'Mech", 2],
      ["Domino", "'Mech", 2],
      ["Grey Wolf", "'Mech", 6],
      ["Mist Hunter", "'Mech", 7],
      ["Tigershark", "'Mech", 6],
      ["Tomahawk", "'Mech", 10],
      ["Veloceraptor", "'Mech", 3],
      ["Garnet", "'Mech", 5],
      ["Intruder", "'Mech", 3],
      ["Flanker", "'Mech", 8],
      ["Mosquito", "'Mech", 2],
      ["Wolverine", "'Mech", 5],
      ["IS-Loki", "'Mech", 6],
      ["Nova Wolf", "'Mech", 7],
      ["Serpent", "'Mech", 8],
      ["UberUrbie", "'Mech", 2],
      ["UrbanMech II", "'Mech", 6],
      ["UrbanMech IIC Omni Prototype", "'Mech", 6],
      ["Mechanized Infantry Carrier (Hover)", "Vehicle", 2],
      ["Mechanized Infantry Carrier (Tracked)", "Vehicle", 7],
      ["Mechanized Infantry Carrier (VTOL)", "Vehicle", 2],
      ["Mechanized Infantry Carrier (Wheeled)", "Vehicle", 6],
      ["Schützenpanzerwagen", "Vehicle", 3],
      ["Lionheart", "Vehicle", 8],
      ["Armadillo Siege Tank", "Vehicle", 3],
      ["Hades", "Vehicle", 2],
      ["Sabre", "Vehicle", 5],
      ["Zebu", "Support vehicle", 2],
      ["Protector", "Support vehicle", 2],
      ["Esquire", "Battle armor", 5],
      ["Rooster", "Battle armor", 2],
      ["Void Walker", "Battle armor", 2],
      ["Shadow", "Battle armor", 2],
      ["Piranha", "Aerospace fighter", 3],
      ["Theia II", "Aerospace fighter", 2],
      ["Spectre II", "Conventional fighter", 2],
      ["StarFire", "Aerospace fighter", 2],
      ["Tigershark", "Aerospace fighter", 2],
      ["Naga", "WarShip", 2],
      ["Half Cross", "'Mech", 2],
      ["Machine Gun Joe", "'Mech", 2],
      ["Casa Grande", "'Mech", 2],
      ["Warmaster", "'Mech", 2],
      ["Barracuda", "'Mech", 2],
      ["Braveheart", "'Mech", 2],
      ["T10 Main Battle Tank", "Vehicle", 2],
      ["Carrion Medium Tank", "Vehicle", 2],
      ["Dollhouse Heavy Support Vehicle", "Vehicle", 2],
      ["Ravelin", "Transforming unit", 2],
      ["Redoubt", "Transforming unit", 2],
      ["Palisade", "Transforming unit", 2],
      ["Bartizan", "Transforming unit", 2],
      ["Glacis", "Transforming unit", 2],
      ["Buttress", "Transforming unit", 2],
      ["Moat", "Transforming unit", 2],
    ]);
    expect(MAKERS.filter((group) => group.chassis === "Black Widow").map((group) => group.mass)).toEqual(["75 t", "50 t"]);
    expect(new Set(FAN_UNITS.map((one) => one.id)).size).toBe(FAN_UNITS.length);
    for (const group of GROUPS) expect([group.chassis, new Set(group.models.map((one) => optionLabel(one, group))).size]).toEqual([group.chassis, group.models.length]);
  });

  it("gives every Omni one entry, its base and all its configurations, in an armory's list and in the list of all", () => {
    const rows = [...SOLARIS7_UNITS, ...SOLARIS7_VEHICLES, ...SOLARIS7_FIGHTERS];
    const lists = new Map<string, ReturnType<typeof groupFanUnits>>();
    const listOf = (key: string) => {
      const list = lists.get(key) ?? groupFanUnits(armoryUnits(key));
      lists.set(key, list);
      return list;
    };
    for (const [omni, , layouts] of SOLARIS7_OMNIS) {
      const armories = new Set(rows.filter((row) => layouts.includes(row[0])).flatMap((row) => row[5]));
      for (const list of [GROUPS, ...[...armories].map(listOf)]) {
        const entries = list.filter((group) => group.models.some((one) => one.omni === omni));
        expect([omni, entries.length]).toEqual([omni, 1]);
        expect(entries[0]?.models.filter((one) => one.omni === omni).map((one) => one.id)).toEqual([`${omni}:base`, ...layouts]);
      }
    }
    const base = FAN_UNITS.find((one) => one.base === true && one.chassis === "Ute");
    expect([base?.name, base?.sheet?.endsWith("&c=base"), base?.card]).toEqual(["Ute Base", true, undefined]);
  });

  it("does not count an Omni's base as a model of its own", () => {
    const omni = [unit({ id: "x:base", model: "Base", omni: "x", base: true }), unit({ id: "a", omni: "x" }), unit({ id: "b", model: "B", omni: "x" })];
    expect(countText(groupFanUnits(omni))).toBe("1 chassis, 2 models");
    expect(groupFanUnits(omni).map(choiceWord)).toEqual(["configuration"]);
  });

  it("gives no chassis two entries on the Sampson site page", () => {
    const entries = new Map<string, Set<string>>();
    for (const design of SAMPSON_INDEX) {
      for (const one of sampsonUnitsOf(design.id)) {
        const key = [one.chassis, one.type, one.mass].join("|");
        entries.set(key, (entries.get(key) ?? new Set()).add(design.id));
      }
    }
    expect([...entries].filter(([, ids]) => ids.size > 1)).toEqual([]);
  });

  it("gives no bay of Solaris7 two threads titled for one chassis without saying so", async () => {
    // "Atlas AS7-D3": a chassis name, then a model with a hyphen in it. A new pair must be given its `unit`, or a reason here.
    for (const { digest } of SOLARIS7_BAYS) {
      const { bay } = await loadDigest<Solaris7BayDigest>(digest);
      const chassis = bay.works.filter((work) => work.unit === undefined).flatMap((work) => /^([A-Z][A-Za-z ]*?) [A-Z0-9]+-[A-Z0-9]+$/.exec(work.title)?.[1] ?? []);
      expect([bay.author, chassis.length]).toEqual([bay.author, new Set(chassis).size]);
    }
  });
});

describe("the chassis list", () => {
  it("shows every chassis, a page at a time", () => {
    render(<MemoryRouter><ChassisList groups={MAKERS} noun="chassis" /></MemoryRouter>);
    // By its text: a look by role works out the role and name of everything on the page, and near the end that is every chassis we have, at each press.
    const moreButton = () => [...document.querySelectorAll("button")].find((one) => one.textContent.startsWith("Show more"));
    expect(moreButton()).toBeDefined();
    for (let more = moreButton(); more !== undefined; more = moreButton()) fireEvent.click(more);
    const labels = new Set([...document.querySelectorAll("select")].map((one) => one.getAttribute("aria-label") ?? one.labels[0]?.textContent));
    expect(MAKERS.filter((one) => one.models.length > 1 && !labels.has(`${one.chassis} ${choiceWord(one)}`)).map((one) => one.chassis)).toEqual([]);
  });

  it("names and links both sites of a design that two of them show, in the list and on its page", () => {
    const whiplash = GROUPS.filter((group) => group.models.some((one) => one.also !== undefined));
    expect(whiplash.map((group) => group.models.map((one) => one.id))).toEqual([["solaris7-file-whiplash3317-omni"]]);
    const own = whiplash[0]?.models[0];
    render(
      <MemoryRouter>
        <ChassisList groups={whiplash} noun="chassis" />
      </MemoryRouter>,
    );
    const hrefOf = (name: string): string | null => screen.getAllByRole("link", { name })[0]?.getAttribute("href") ?? null;
    expect([hrefOf(SOLARIS7_MAKER), hrefOf("DropShipCommand Tech Readout")]).toEqual([own?.about, "/battletech/fan-tros/archaeology/site?id=tro42"]);
    cleanup();
    render(
      <MemoryRouter initialEntries={["/battletech/fan-tros/units/unit?id=solaris7-file-whiplash3317-omni"]}>
        <UnitPage />
      </MemoryRouter>,
    );
    expect([hrefOf(SOLARIS7_MAKER), hrefOf("DropShipCommand Tech Readout"), hrefOf("Its page in the DropShipCommand Tech Readout")]).toEqual([own?.about, "/battletech/fan-tros/archaeology/site?id=tro42", "http://www.tro42.com/DSCA/IS/whiplash1.html"]);
  });

  it("opens every model of a chassis", () => {
    // One chassis at a time: every choice draws the list again, and with the whole list that took 20 seconds.
    for (const group of MAKERS.filter((one) => one.models.length > 1)) {
      const { unmount } = render(<MemoryRouter><ChassisList groups={[group]} noun="chassis" /></MemoryRouter>);
      const choice = screen.getByLabelText<HTMLSelectElement>(`${group.chassis} ${choiceWord(group)}`);
      for (const one of group.models) {
        fireEvent.change(choice, { target: { value: one.id } });
        expect(screen.getByRole("link", { name: `${one.name}: Open` }).getAttribute("href")).toBe(one.editor);
        expect(screen.queryByRole("link", { name: `${one.name}: Alpha Strike card` })?.getAttribute("href")).toBe(one.card);
      }
      unmount();
    }
  });
});

describe("the Alpha Strike home's fan-made list", () => {
  it("has one row for each chassis, and leaves out the designs without a complete card", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><AsFanMade /></MemoryRouter>);
    await user.click(screen.getByText(/^Pleiades Mechworks \(/));
    const row = screen.getByText("Quarterback", { selector: ".bt-row__text" }).closest("li");
    if (row === null) throw new Error("no row");
    expect(within(row).getAllByRole("link")).toHaveLength(1);
    await user.selectOptions(within(row).getByRole("combobox", { name: "Quarterback model" }), "QBK-3");
    expect(within(row).getByRole("link", { name: "Quarterback QBK-3: open the card" }).getAttribute("href")).toContain("qbk-3");
    for (const name of PLEIADES_WITHOUT_CARD) expect(screen.queryByText(name, { selector: ".bt-row__text" })).toBeNull();
    expect(screen.queryByText("Hardsuit", { selector: ".bt-row__text" })).toBeNull();
  });
});

describe("the designer of a fan unit", () => {
  it("is unknown where its page names nobody, and is left out where its maker made it", () => {
    const designer = (id: string) => {
      const unit = FAN_UNITS.find((one) => one.id === id);
      return unit === undefined ? "no unit" : designerOf(unit);
    };
    expect([designer("tro42-aerotech-sabre"), designer("comstar-122nd-militia"), designer("tro42-dsca-is-seeker2")]).toEqual(["unknown", "unknown", "Dave"]);
    expect(FAN_UNITS.filter((unit) => unit.origin !== undefined && designerOf(unit) === undefined)).toEqual([]);
    expect(FAN_UNITS.some((unit) => designerOf(unit) === undefined)).toBe(true);
  });
});
