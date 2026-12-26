import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GEAR_KIND_IDS } from "../../data/gear-kinds";
import { SHARED_GEAR } from "../../rpg/gear";
import { AMMO_WEAPONS, EQUIPMENT_ROWS, GEAR, GEAR_COUNT, GEAR_ROWS, isEquipmentPage, weaponRow } from "./fan-lists";
import { GEAR_GROUPS, PERSONNEL_KINDS } from "./gear-homes";
import { PERSONNEL_ROWS, rolePlayingItem } from "./personnel";
import type { Solaris7WeaponPage } from "./Solaris7Weapons";

const pages = (JSON.parse(readFileSync("digests/list/solaris7-weapons.json", "utf8")) as { data: Solaris7WeaponPage[] }).data;
const rows = [...EQUIPMENT_ROWS, ...pages.filter(isEquipmentPage).map(weaponRow)];

describe("the groups of the Fan equipment page", () => {
  it("gives every item one kind", () => {
    expect(rows.filter((row) => row.kind === "Other items").map((row) => `${row.id} ${row.name}`)).toEqual([]);
    expect(rows).toHaveLength(GEAR_COUNT);
    const ids = Object.values(GEAR_KIND_IDS).flat();
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("sorts only items that exist, into kinds that a group has", () => {
    const there = new Set([...GEAR_ROWS.map((row) => row.id), ...pages.map((page) => `solaris7-page-${String(page.id)}`)]);
    expect(Object.values(GEAR_KIND_IDS).flat().filter((id) => !there.has(id))).toEqual([]);
    const kinds = new Set<string>(GEAR_GROUPS.flatMap((group) => group.kinds));
    expect(Object.keys(GEAR_KIND_IDS).filter((kind) => !kinds.has(kind))).toEqual([]);
  });
  it("puts plain ammunition on its weapon's page", () => {
    const listed = new Set(EQUIPMENT_ROWS.map((row) => row.id));
    expect([...AMMO_WEAPONS].filter(([, weapon]) => !listed.has(weapon))).toEqual([]);
    expect([...AMMO_WEAPONS.keys()].every((id) => GEAR.find((one) => one.row.id === id)?.row.kind === "ammunition")).toBe(true);
  });
});

describe("the Personnel gear page", () => {
  it("has every item the character builders share, once, in the kinds of its group", () => {
    expect(PERSONNEL_ROWS).toHaveLength(SHARED_GEAR.length);
    expect(PERSONNEL_ROWS.filter((row) => !(PERSONNEL_KINDS as readonly string[]).includes(row.kind)).map((row) => row.id)).toEqual([]);
  });
  it("has role-playing figures for each fan-made one but the cockpit", () => {
    expect(rows.filter((row) => PERSONNEL_KINDS.includes(row.kind) && rolePlayingItem(row.id) === undefined).map((row) => row.id)).toEqual([]);
  });
});
