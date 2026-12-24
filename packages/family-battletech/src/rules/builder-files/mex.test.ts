// meX's text files, read from made-up designs in the program's own way of writing them.
import { describe, expect, it } from "vitest";
import { fighterTally } from "../aero";
import { loadCatalog } from "../catalog";
import { weights } from "../mech";
import { vehicleTally } from "../vehicle/vehicle";
import { builderKind, fromAeroBuilderFile, fromBuilderFile, fromVehicleBuilderFile, isAeroBuilder } from "./index";
import { mexTechs } from "./mex";

const catalog = await loadCatalog();
let id = 0;
const NOW = "2026-12-24T00:00:00.000Z";
const newId = () => `id-${String(++id)}`;
const file = (...lines: string[]) => new TextEncoder().encode(lines.join("\n"));

const MECH = [
  "armorpoints=h:9;ct:20/6;lt,rt:15/5;la,ra:14;ll,rl:18", "engine=200(Test 200)", "tonnage=50", "type=test walker", "code=tw-1", "heatsinks=12",
  "weapon=ac5(Brand (new) Cannon):ra", "ammo=ac5:rt", "weapon=ml:la;la", "weapon=lrm10a:lt", "ammo=lrm10an:lt", "equipment=jumpjets:ll", "equipment=jumpjets:rl", "arm=ra:-1",
  "producer=Test Works", "com-sys=Talker", "source-author=nobody@localhost (Tester)",
];
const mech = (...lines: string[]) => {
  const made = fromBuilderFile(file(...lines), catalog, "total-warfare", NOW, newId);
  if (!made?.ok) throw new Error(made?.message ?? "not a builder's file");
  return made;
};
const items = (record: { mounts: { name: string }[] }) => record.mounts.map((m) => m.name).sort();

describe("meX's 'Mech files", () => {
  it("are read whole", () => {
    expect(builderKind(file(...MECH))).toBe("mex");
    const { record, notes } = mech(...MECH);
    expect(record.name).toEqual({ chassis: "Test Walker", model: "TW-1" });
    expect(record).toMatchObject({ tons: 50, techBase: "inner-sphere", chassis: { engine: { type: "standard", rating: 200 }, heatSinks: { type: "single", count: 12 } } });
    expect(record.armor).toMatchObject({ HD: { front: 9 }, CT: { front: 20, rear: 6 }, LA: { front: 14 }, RL: { front: 18 } });
    for (const name of ["Autocannon/5", "Medium Laser", "LRM 10", "Jump Jet"]) expect(items(record).join()).toContain(name);
    expect(weights(record, catalog.factsOf).total).toBeGreaterThan(35);
    const said = notes.join(" ");
    expect(notes[0]).toBe("We read this from a file of meX. It is not saved until you save it.");
    expect(said).toContain("The file names its author: Tester.");
    expect(said).not.toMatch(/example\.org|not in our equipment|the sheet/);
    expect(said).toContain("read as ordinary ones");
    expect(JSON.stringify(record.notes)).toContain("Test Works");
  });

  it("are read as the side whose items they have, or whose weight fits", () => {
    expect(mexTechs(MECH.join("\n"))).toEqual(["inner-sphere"]);
    const plain = ["tonnage=20", "engine=120", "type=light", "armorpoints=h:4;ct:4/2;lt,rt:4/1;la,ra:3;ll,rl:4"];
    const clan = mech(...plain, "weapon=erml:ra");
    expect(clan.record.techBase).toBe("clan");
    expect(clan.notes.join(" ")).not.toContain("does not say whose technology");
    // An LRM 20 weighs 10 tons in one case and 5 in the other; the file's own weight tells them apart.
    const either = [...plain, "weapon=lrm20:rt"];
    expect(mech(...either, "override_weight=23.5").record.techBase).toBe("inner-sphere");
    const light = mech(...either, "override_weight=18.5");
    expect(light.record.techBase).toBe("clan");
    expect(light.notes[1]).toContain("We read it as Clan");
  });

  it("say what the file leaves open", () => {
    const { record, notes } = mech("tonnage=50", "engine=200", "type=open", "override_armorvalue=100", "weapon=ml:any;any", "weapon=ppc:ra", "equipment=jumpjets:any;any");
    expect(items(record).filter((name) => name === "Medium Laser")).toHaveLength(2);
    expect(Object.values(record.armor).reduce((sum, at) => sum + at.front + (at.rear ?? 0), 0)).toBe(100);
    expect(notes.join(" ")).toMatch(/only the total of the armor.*|so we chose: Medium Laser/);
    const byWeight = mech("tonnage=50", "engine=200", "type=tons", "armorpoints=[8.5]", "weapon=ml:ra").record;
    expect(Object.values(byWeight.armor).reduce((sum, at) => sum + at.front + (at.rear ?? 0), 0)).toBe(136);
    expect(mech("tonnage=50", "engine=200", "type=bare", "weapon=ml:ra").notes.join(" ")).toContain("says nothing of the armor");
  });

  it("bring every configuration of an OmniMech", () => {
    const made = mech("tonnage=50", "engine=250xl", "type=many", "armorpoints=h:9;ct:20/6;lt,rt:15/5;la,ra:14;ll,rl:18", "heatsinks=10x2", "[primary]", "weapon=erppc:ra", "[a]", "weapon=gr:ra", "ammo=gr:rt");
    expect(made.omni?.variants).toHaveLength(2);
    expect(made.omni?.base.mounts.some((m) => /PPC|Gauss/.test(m.name))).toBe(false);
  });
});

describe("meX's vehicle files", () => {
  const TANK = ["tonnage=40", "movement=tracked", "engine=160ice", "type=test crawler", "code=tc-1", "armorpoints=f,t:20;ls,rs:16;r:10", "weapon=ac5:t", "ammo=ac5:b", "weapon=mg:f;f", "ammo=1/2mg:b", "equipment=cargospace[1.5]"];
  const tank = (...lines: string[]) => {
    const made = fromVehicleBuilderFile(file(...lines), catalog, "total-warfare", NOW, newId);
    if (!made?.ok) throw new Error(made?.message ?? "not a vehicle builder's file");
    return made;
  };
  it("are read whole", () => {
    expect(builderKind(file(...TANK))).toBe("mex-vehicle");
    const { record, notes } = tank(...TANK);
    expect(record.name).toEqual({ chassis: "Test Crawler", model: "TC-1" });
    expect(record).toMatchObject({ tons: 40, motive: "tracked", cruise: 4, turret: true, engine: { type: "ice" }, heatSinks: { count: 0 }, armor: { points: { f: 20, l: 16, r: 16, b: 10, t: 20 } } });
    expect(record.mounts.filter((m) => m.name === "Machine Gun")).toHaveLength(2);
    expect(vehicleTally(record, catalog).unknown).toEqual([]);
    expect(notes.join(" ")).not.toMatch(/Mordel|not in our equipment/);
    expect(JSON.stringify(record)).not.toMatch(/mordel/i);
  });
  it("are wheeled where the file names no motive type, as the program has it", () => {
    const { record } = tank("tonnage=40", "engine=140ice", "type=wheels", "armorpoints=f:20;ls,rs:16;r:10", "weapon=ac5:f");
    expect(record).toMatchObject({ motive: "wheeled", cruise: 4, turret: false });
  });
  it("bring every configuration of an OmniVehicle", () => {
    const made = tank("tonnage=30", "movement=hover", "engine=135", "type=pods", "armorpoints=f,rs,ls,r:8", "[a]", "weapon=ml:f;f", "[b]", "weapon=srm6:f", "ammo=srm6:b");
    expect(made.set?.variants).toHaveLength(2);
  });
  it("are turned away from the 'Mechs", () => {
    expect(fromBuilderFile(file(...TANK), catalog, "total-warfare", NOW, newId)).toMatchObject({ ok: false, message: expect.stringContaining("combat vehicle") as string });
  });
});

describe("meX's fighter files", () => {
  const CRAFT = ["tonnage=50", "engine=200", "type=test flyer", "heatsinks=12", "equipment=fuel[5]", "armorpoints=c:16;n:30;rw,lw:20;fl:21;e:18", "weapon=ll:n", "weapon=ml:rw;lw", "weapon=srm4:r", "ammo=srm4:r"];
  const craft = (...lines: string[]) => {
    const made = fromAeroBuilderFile(file(...lines), catalog, NOW, newId);
    if (!made.ok) throw new Error(made.message);
    return made;
  };
  it("are read whole, with the old sheet's armor on ours", () => {
    expect(isAeroBuilder(builderKind(file(...CRAFT)))).toBe(true);
    const { record, notes } = craft(...CRAFT);
    expect(record).toMatchObject({ name: { chassis: "Test Flyer" }, tons: 50, unitType: "aerospace-fighter", thrust: { safe: 6 }, fuelTons: 5, heatSinks: { count: 2 } });
    // Our sheet counts the heat sinks beyond the engine's ten.
    // 16 points on the cockpit, of which 10 were free: 6 on the nose. The fuselage's 21 go to the wings by tens, the odd one behind.
    expect(Object.values(record.armor.points)).toEqual(expect.arrayContaining([36, 30, 19]));
    expect(fighterTally(record, catalog).unknown).toEqual([]);
    expect(notes.join(" ")).toContain("the fuselage's on the wings");
  });
  it("are conventional with a turbine", () => {
    expect(craft("tonnage=25", "engine=150turbine", "start=vtol", "type=jet", "armorpoints=n:10;c:8;rw,lw:6;fl:10;e:8", "equipment=fuel[2]", "weapon=mg:n", "ammo=1/2mg:n").record).toMatchObject({ unitType: "conventional-fighter", thrust: { safe: 6 }, vstol: true });
  });
});
