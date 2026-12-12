// NPC blocks printed in BattleTechnology Issue 0102 (Pacific Rim Publishing, FASA-licensed, 1987), "Nightshadow", p. 51, read on its page image.
// They are written in MechWarrior, First Edition's scheme (BODY, DEX, LRN, CHA; Athletics and Rogue with subskills). Only figures, names and the
// page are kept; the biography is not copied. A block printed for the First Edition is offered on that book's page: the magazine wrote it for the
// game then in print, so the gear canon table (which hides 1987 items from the 1986 book) does not apply to the block's own scheme.
import { BATTLETECHNOLOGY_ISSUES, battletechnologyBook } from "../../../data/battletechnology-books";
import type { Npc } from "../npc";

const ISSUE = "0102";
const year = BATTLETECHNOLOGY_ISSUES.find((i) => i.id === ISSUE)?.year ?? 0;
const book = battletechnologyBook(ISSUE);
const source = { book, issue: ISSUE, page: "p. 51", year, cite: { book, page: "p. 51" } };

const base = { schema: 1 as const, kind: "rpg-npc" as const, edition: "mw1" as const, source, notes: "" };

export const NIGHTSHADOW_NPCS: Npc[] = [
  {
    ...base,
    id: "bt-0102-hanzo-lee",
    name: "Hanzo Lee",
    role: "Typical Nekekami Warrior",
    identity: { age: "28", rank: "Nekekami Warrior", affiliation: "House Kurita", home: "Camlann" },
    attributes: { body: 9, dex: 10, lrn: 11, cha: 9 },
    attributeNote: "",
    figures: { pib: "+3", htk: 100 },
    skills: [
      { skill: "athletics", level: 3 },
      { skill: "athletics/acrobatics", level: 3 },
      { skill: "athletics/climbing", level: 3 },
      { skill: "athletics/running", level: 3 },
      { skill: "bow-blade", level: 5 },
      { skill: "brawling", level: 4 },
      { skill: "mechanical", level: 2 },
      { skill: "pistol", level: 3 },
      { skill: "rifle", level: 3 },
      { skill: "rogue", level: 4 },
      { skill: "rogue/hide-in-cover", level: 4 },
      { skill: "rogue/listen-eavesdrop", level: 3 },
      { skill: "rogue/stealth", level: 3 },
      { skill: "rogue/security-systems", level: 2 },
      { skill: "rogue/disguise", level: 3 },
    ],
    gear: [
      { name: "Dagger/sword", count: 1 },
      { name: "Poison-tipped throwing knives", count: 3 },
      { name: "Silenced pistol with 3 magazines", count: 1 },
      { name: "Climbing claws", count: 1 },
      { name: "Rope (20 meters) and grapnel", count: 1 },
      { name: "Electronic lock breaker", count: 1 },
      { name: "Caltrop mines", count: 10 },
      { name: "Lengths of tripwire", count: 3 },
      { name: "Vial of trisodium phenylpentathyamine", count: 1 },
      { name: "Gas grenades", count: 2 },
      { name: "Flashbombs", count: 3 },
      { name: "Uniform: 15 points body armor", count: 1 },
    ],
  },
  {
    ...base,
    id: "bt-0102-horst-guard",
    name: "Horst household guard",
    role: "NPC recipe: worked up as needed",
    identity: { affiliation: "Horst Metals Enterprises" },
    attributes: {},
    attributeNote: "Total of the 4 attributes is 18 + 2D6.",
    figures: {},
    skills: [
      { skill: "athletics", level: 1 },
      { skill: "athletics/climbing", level: 1 },
      { skill: "athletics/running", level: 1 },
      { skill: "athletics/swimming", level: 1, or: "athletics/acrobatics" },
      { skill: "brawling", level: 1 },
      { skill: "diplomacy", level: 2, or: "streetwise" },
      { skill: "driver", level: 2 },
      { skill: "land-management", level: 2 },
      { skill: "technician", level: 1, or: "mechanical" },
      { skill: "pistol", level: 1 },
      { skill: "rifle", level: 1 },
      { skill: "medical", level: 1 },
      { skill: "rogue", level: 1 },
      { skill: "rogue/stealth", level: 1 },
      { skill: "rogue/security-systems", level: 2 },
    ],
    gear: [
      { name: "Ordinary street clothing", count: 1 },
      { name: "Slug-thrower rifles and/or pistols", count: 1 },
      { name: "Personal communicator (roving patrols)", count: 1 },
    ],
  },
];
