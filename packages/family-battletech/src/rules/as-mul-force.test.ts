// MegaMek's unit lists (.mul), read from made-up ones in its own way of writing them.
import { describe, expect, it } from "vitest";
import { forceFromMul, mulSkill, readMul } from "./as-mul-force";
import { newAsUnit } from "./as-unit";
import type { AsUnit } from "./as-unit";

const MUL = `<?xml version="1.0" encoding="UTF-8"?>
<!-- a note with an <entity chassis="Nothing" model=""> in it -->
<unit version="0.49.19">
  <entity chassis="Test Walker" model="TW-1" type="Biped" commander="true"
    deployment="0">
    <pilot size="1" name="Ann &amp; Bo" nick="" gunnery="3" piloting="4" />
    <location index="1"> <slot index="1" type="IS Ammo LRM-20" shots="6" /></location>
  </entity>
  <entity chassis="Test Tank" model="" commander="false">
    <crew size="2"><crewMember slot="0" name="Unnamed" gunnery="4" piloting="5" /><crewMember slot="1" name="Cy" gunnery="0" piloting="0" /></crew>
  </entity>
  <entity chassis="Stranger" model="ST-1"><pilot name="Di" gunnery="2" piloting="2"/></entity>
</unit>`;
const unit = (id: string, chassis: string, model: string): AsUnit => ({ ...newAsUnit(id), name: { chassis, model } });

describe("a .mul file", () => {
  it("gives its units in order, with the pilot who drives", () => {
    expect(readMul(MUL)).toEqual([
      { chassis: "Test Walker", model: "TW-1", pilot: "Ann & Bo", gunnery: 3, piloting: 4, commander: true },
      { chassis: "Test Tank", model: "", gunnery: 4, piloting: 5, commander: false },
      { chassis: "Stranger", model: "ST-1", pilot: "Di", gunnery: 2, piloting: 2, commander: false },
    ]);
  });

  it("is told from other text", () => {
    expect(readMul("{}")).toBeUndefined();
    expect(readMul("<unit version='1'></unit>")).toBeUndefined();
    expect(readMul('<map><entity chassis="A"/></map>')).toBeUndefined();
  });

  it("turns two skills into one", () => {
    expect([mulSkill({ gunnery: 4, piloting: 5 }), mulSkill({ gunnery: 3, piloting: 4 }), mulSkill({ gunnery: 8, piloting: 8 }), mulSkill({ gunnery: 2 }), mulSkill({})]).toEqual([4, 3, 7, 2, 4]);
  });

  it("becomes a force of the cards on the roster, and names what has none", () => {
    const { force, missing } = forceFromMul(readMul(MUL) ?? [], [unit("a", "Test Walker", "tw-1"), unit("b", "Test Tank", "")], "f", "Raiders");
    expect(force).toMatchObject({ id: "f", name: "Raiders", members: [{ unitId: "a", skill: 3, pilot: "Ann & Bo", officer: "commander" }, { unitId: "b", skill: 4 }] });
    expect(missing).toEqual(["Stranger ST-1"]);
  });
});
