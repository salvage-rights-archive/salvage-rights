// The gun emplacement checks: each finding, with the page it cites.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { checkBuilding } from "./checks";
import { kenyon, mount, pillbox } from "./fixtures";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const checks = (r: ReturnType<typeof kenyon>) => checkBuilding(r, catalog);
const find = (r: ReturnType<typeof kenyon>, check: string) => checks(r).filter((f) => f.check === check);

describe("a sound emplacement", () => {
  it("a sound emplacement has no error: the book's own example and a small fusion one", () => {
    {
      // the book's own example has no error
      expect(checks(kenyon()).filter((f) => f.level === "error")).toEqual([]);
    }
    {
      // a small fusion one has none either
      expect(checks(pillbox()).filter((f) => f.level === "error")).toEqual([]);
    }
  });
});

describe("structure", () => {
  it("checks the structure: the CF band (p. 113), one hex and one level (p. 115), and what an older emplacement lacks", () => {
    {
      // wants the CF inside the type's band (p. 113)
      const r = kenyon();
      if (r.structure) r.structure.cf = 120;
      const found = find(r, "structure");
      expect(found.some((f) => f.level === "error" && /41 to 90/.test(f.message) && /p\. 113/.test(f.cite ?? ""))).toBe(true);
    }
    {
      // wants one hex and one level (p. 115)
      const r = kenyon();
      if (r.structure) {
        r.structure.levels = 2;
        r.structure.hexes = ["0.0,0.0,0.0", "1.0,-1.0,0.0"];
      }
      expect(find(r, "structure").some((f) => /one hex and one level/.test(f.message))).toBe(true);
    }
    {
      // tells an older emplacement what it lacks
      const r = kenyon();
      r.kind = "emplacement";
      delete r.structure;
      expect(find(r, "structure")[0]?.message).toMatch(/older kind/);
    }
  });
});

describe("armor", () => {
  it("checks the armor: at most the CF (p. 113), bought in whole tons (p. 128)", () => {
    {
      // is at most the CF (p. 113)
      const r = kenyon();
      if (r.structure) r.structure.armor = 100;
      expect(find(r, "armor").some((f) => f.level === "error" && /80/.test(f.message))).toBe(true);
    }
    {
      // is bought in whole tons (p. 128)
      const r = kenyon();
      if (r.structure) r.structure.armor = 75;
      expect(find(r, "armor").some((f) => f.level === "warning" && /whole tons, 20 points a ton/.test(f.message))).toBe(true);
    }
  });
});

describe("weight and weapons", () => {
  it("checks weight and weapons: an overfull hex (p. 127), Heavy weapons past a third of the CF (p. 129), mixed tech bases (p. 126), and an item with no row", () => {
    {
      // errs when the hex is overfull (p. 127)
      const r = kenyon();
      r.mounts.push(...Array.from({ length: 30 }, () => mount("ammo-lrm-20-clan")));
      expect(find(r, "weight").some((f) => f.level === "error" && /holds 80/.test(f.message))).toBe(true);
    }
    {
      // errs when the Heavy weapons pass a third of the CF (p. 129)
      const r = kenyon();
      if (r.structure) r.structure.cf = 45; // limit 15, weapons 20
      expect(find(r, "weapons").some((f) => f.level === "error" && /15 tons/.test(f.message) && /p\. 129/.test(f.cite ?? ""))).toBe(true);
    }
    {
      // refuses Inner Sphere equipment on a Clan building (p. 126)
      const r = kenyon();
      r.mounts.push(mount("medium-laser-is"));
      expect(find(r, "equipment").some((f) => f.level === "error" && /may not mix/.test(f.message))).toBe(true);
    }
    {
      // keeps an item we have no row for, with a note
      const r = kenyon();
      r.mounts.push(mount(null, { name: "Mystery Gizmo" }));
      expect(find(r, "equipment").some((f) => f.level === "note" && /Mystery Gizmo/.test(f.message))).toBe(true);
    }
  });
});

describe("power", () => {
  it("checks power: a generator's weight against the book's formula (p. 132), power amplifiers without a fusion generator (p. 129), heat sinks that fall short", () => {
    {
      // compares a generator's weight to the book's formula (p. 132)
      const r = pillbox();
      const gen = r.mounts.find((m) => m.generator);
      if (gen) gen.size = 16;
      expect(find(r, "power").some((f) => f.level === "warning" && /book's formula gives 2/.test(f.message))).toBe(true);
    }
    {
      // tells of power amplifiers where there is no fusion generator (p. 129)
      expect(find(kenyon(), "power").some((f) => /0\.8 ton of power amplifiers/.test(f.message))).toBe(true);
    }
    {
      // warns of heat sinks that fall short
      const r = kenyon();
      r.mounts = r.mounts.filter((m) => m.equipmentId !== "heat-sink-clan");
      expect(find(r, "heat").some((f) => /24 heat and the heat sinks dissipate 0/.test(f.message))).toBe(true);
    }
  });
});

describe("structural options", () => {
  it("checks structural options: heavy-metal is for Heavy and Hardened types only (p. 134), sealing is open to a gun emplacement", () => {
    {
      // heavy-metal is for Heavy and Hardened types only (p. 134)
      const r = pillbox();
      if (r.structure) r.structure.options = ["heavy-metal"];
      expect(find(r, "options").some((f) => f.level === "error" && /Heavy and Hardened/.test(f.message))).toBe(true);
    }
    {
      // sealing is open to a gun emplacement
      const r = pillbox();
      if (r.structure) r.structure.options = ["sealed"];
      expect(find(r, "options")).toEqual([]);
    }
  });
});
