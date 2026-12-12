// MechWarrior, Second Edition and the MechWarrior Companion as an engine module: the data (data.ts, archetypes.ts, skills.ts), the rule functions
// (rules.ts) and the procedure of pp. 12-32, Character Design: priorities, attributes, advantages, skills.
import type { Cite } from "../types";
import { BOOKS } from "../types";
import type { ItemDef, ProcedureDef, RpgModule } from "../engine/module";
import { ATTRIBUTES, MASTER_TABLE, OPTIONS, PRIORITY_POOL, SKILLS, SLIP_ATTRIBUTE_POINTS, SLIP_CAVALRY_VTOL, SLIP_EDGE, SLIP_PILOTING_BATTLESUIT, SLIP_SAVING, SLIP_SP_TALLY, SLIP_WITHOUT_AP, SLIP_ZERO_G, SLIP_ADVANTAGE_NAMES, SLIP_THROWING, TRAITS } from "./data";
import { MW2_RULES } from "./rules";

const c = (page: string): Cite => ({ book: BOOKS.mw2, page });
const cc = (page: string): Cite => ({ book: BOOKS.mw2Companion, page });

export const MW2_PROCEDURE: ProcedureDef = {
  id: "construction",
  name: "Character Design: priorities, attributes, advantages and skills",
  cite: c("pp. 12-32"),
  budgets: [
    { currency: "attributes", name: "Attribute points", unit: "attribute points", from: "fixed", amount: 0, mustSpendAll: true, cite: c("p. 14") },
    { currency: "skills", name: "Skill points", unit: "skill points", from: "fixed", amount: 0, cite: c("p. 14") },
    { currency: "advantages", name: "Advantage points", unit: "advantage points", from: "fixed", amount: 0, cite: c("p. 14") },
  ],
  steps: [
    { kind: "option", id: "archetype", title: "Archetype (optional)", group: "archetype", cite: c("pp. 33-48") },
    { kind: "option", id: "priority-method", title: "How priorities are given", group: "priority-method", default: "standard", cite: c("pp. 14-15") },
    { kind: "priority", id: "priorities", title: "Priorities", table: "master", flexiblePool: PRIORITY_POOL, cite: c("p. 14") },
    { kind: "option", id: "vehicle-kind", title: "Kind of vehicle", group: "vehicle-kind", default: "battlemech", when: [{ flag: "book:companion" }], cite: cc("p. 10") },
    { kind: "point-buy", id: "attributes", title: "Attributes", stats: ["attr:"], currency: "attributes", cite: c("p. 15") },
    { kind: "options", id: "advantages", title: "Advantages", group: "advantages", cite: c("p. 21") },
    { kind: "option", id: "package", title: "Skill package", group: "package", cite: c("pp. 16-19") },
    { kind: "point-buy", id: "skills", title: "Skills", stats: ["skill:"], currency: "skills", cite: c("p. 16") },
    { kind: "text", id: "details", title: "Specialisations", fields: [{ id: "specialisations", label: "Specialisations (a skill and its specialty on each line)" }], cite: cc("p. 13") },
    { kind: "items", id: "equipment", title: "Personal equipment", list: "equipment", currency: "money" },
    { kind: "review", id: "review", title: "Review" },
  ],
};

const ITEMS: ItemDef[] = [{ id: "edge", name: "Greater Edge (+1 Edge)", list: "other", stats: {}, cite: c("p. 51") }];

export const MW2: RpgModule = {
  id: "mw2",
  dataVersion: "2026-12-11.1",
  changelog: [{ version: "2026-12-11.1", text: "First data set: the core book's character rules, the 16 core archetypes and the Companion's rules and 12 archetypes, each read on its page image; the print notes list the rulings." }],
  books: {
    core: { title: BOOKS.mw2, printing: "1991 (the scan does not say which printing; no errata known)", core: true },
    companion: { title: BOOKS.mw2Companion, printing: "1995 (no errata known)" },
  },
  identity: [
    { id: "name", label: "Name" },
    { id: "rank", label: "Rank" },
    { id: "affiliation", label: "Affiliation" },
    { id: "home", label: "Home planet" },
    { id: "vehicle", label: "Vehicle type" },
  ],
  attributes: ATTRIBUTES,
  scale: { skill: "level", levels: { min: 0, max: 8 } },
  skills: SKILLS,
  traits: TRAITS,
  options: OPTIONS,
  tables: { master: MASTER_TABLE },
  items: ITEMS,
  catalog: { weapons: [], armor: [], gear: [] },
  advanceMarks: [
    { id: "no-ap", label: "Improve without spending AP (10 times the AP in Skill Points; not above LRN)" },
    { id: "no-sp", label: "Improve without spending Skill Points (double the AP; not above LRN)" },
  ],
  procedures: [MW2_PROCEDURE],
  pools: [
    { currency: "ap", name: "AP available", total: "ap-total", ledger: true },
    { currency: "ap-total", name: "Total AP earned" },
    { currency: "sp", name: "Skill Points available", ledger: true, earn: true },
  ],
  sheet: {
    title: "MechWarrior character record sheet",
    footer: "Drawn for personal use.",
    pages: [
      {
        blocks: [
          { kind: "identity", fields: ["name", "rank", "affiliation", "home", "vehicle"] },
          { kind: "attributes", columns: ["score", "save"] },
          { kind: "derived", ids: ["athletic", "physical", "mental", "social"] },
          { kind: "derived", ids: ["edge", "ap-total", "ap-spent", "experience-class"] },
          { kind: "traits", columns: ["points", "status"], title: "Advantages" },
          { kind: "skills", columns: ["level", "roll", "pts"], order: "taken" },
          { kind: "derived", ids: ["skill-package", "vehicle"] },
          { kind: "derived", ids: ["assets", "equipment-allowance"] },
          { kind: "box", id: "equipment", label: "Equipment and notes" },
          { kind: "weapons", columns: ["Weapon", "Skill", "Roll", "Short", "Medium", "Long", "Shots", "Range m", "Weight kg", "Damage", "Notes"], stats: { "Range m": "range-m", "Weight kg": "weight-kg" } },
          {
            kind: "locations",
            ids: ["damage-head", "damage-torso", { id: "damage-arm", label: "Left arm" }, { id: "damage-arm", label: "Right arm" }, { id: "damage-leg", label: "Left leg" }, { id: "damage-leg", label: "Right leg" }],
          },
          { kind: "track", id: "wf-1", label: "Wound factor 1, Good (save 3+)", boxes: "condition-boxes" },
          { kind: "track", id: "wf-2", label: "Wound factor 2, Fair (save 5+)", boxes: "condition-boxes" },
          { kind: "track", id: "wf-3", label: "Wound factor 3, Poor (save 7+)", boxes: "condition-boxes" },
          { kind: "track", id: "wf-4", label: "Wound factor 4, Serious (save 10+)", boxes: "condition-boxes" },
          { kind: "track", id: "wf-5", label: "Wound factor 5, Critical (save 11+)", boxes: "condition-boxes" },
          { kind: "box", id: "damage-effects", label: "Damage effects" },
        ],
      },
    ],
  },
  printNotes: [
    { cite: c("p. 14"), text: SLIP_ATTRIBUTE_POINTS },
    { cite: c("p. 19"), text: SLIP_SAVING },
    { cite: c("p. 18"), text: SLIP_CAVALRY_VTOL },
    { cite: cc("pp. 20, 26"), text: SLIP_PILOTING_BATTLESUIT },
    { cite: c("p. 44"), text: SLIP_EDGE },
    { cite: cc("p. 26"), text: SLIP_ZERO_G },
    { cite: cc("p. 26"), text: SLIP_THROWING },
    { cite: c("p. 21"), text: SLIP_ADVANTAGE_NAMES },
    { cite: c("p. 51"), text: SLIP_WITHOUT_AP },
    { cite: c("p. 51"), text: SLIP_SP_TALLY },
  ],
  rules: MW2_RULES,
};
