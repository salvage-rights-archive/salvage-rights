// The Third Edition prints no Battle Value, Combat Value, point value or tonnage limit (audit s. 7), so its record sheet prints no line for any of them:
// no label, no figure and no stand-in for one. Plan `third-edition-plan.md`, task 3.
import { render } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";
import type { Catalog } from "../../rules/catalog";
import { loadCatalog } from "../../rules/catalog";
import { bipedRecord, mount } from "../../rules/fixtures";
import type { MechRecord } from "../../rules/mech";
import RecordSheet from "./RecordSheet";
import { sheetFacts } from "./facts";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A 50-ton shell of the edition with a medium laser, an AC/10 and a ton of its rounds. */
const walker = (): MechRecord => ({
  ...bipedRecord({ editionId: "third-edition", techBase: "inner-sphere", year: null, rulesLevel: "standard" }),
  armor: {
    HD: { front: 3 },
    CT: { front: 4, rear: 2 },
    LT: { front: 3, rear: 2 },
    RT: { front: 3, rear: 2 },
    LA: { front: 2 },
    RA: { front: 2 },
    LL: { front: 2 },
    RL: { front: 2 },
  },
  mounts: [mount("laser", "medium-laser-is", "LT", 0), mount("ac", "ac-10-is", "RT", 0), mount("ammo", "ammo-ac-10-is", "RT", 7)],
});

describe("the Third Edition's record sheet", () => {
  it("prints no Battle Value or Combat Value line, and no figure standing in for one", () => {
    const facts = sheetFacts(walker(), catalog);
    expect([facts.bvLabel, facts.battleValue, facts.battleValueFrom, facts.combat]).toEqual([undefined, undefined, undefined, undefined]);
    const { container } = render(<RecordSheet record={walker()} catalog={catalog} />);
    expect(container.textContent).not.toMatch(/BV\d|Battle Value/);
    expect(container.textContent).not.toMatch(/Combat Value/);
  });
});
