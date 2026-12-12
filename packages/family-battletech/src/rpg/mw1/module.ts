// MechWarrior, First Edition as an engine module: the data (data.ts), the rule functions (rules.ts) and the procedure of pp. 9-17.
import type { Cite } from "../types";
import { BOOKS } from "../types";
import type { ProcedureDef, RpgModule, StepDef } from "../engine/module";
import { CP_TO_SPEND, ATTRIBUTES, ITEMS, MECH_MINUS, MECH_PLUS, OPTIONS, SKILLS, SLIP_ELITE_EDGE, SLIP_FIGHTER_START, SLIP_MECH_PLUS, SLIP_TOTAL_XP, TABLES, XP_PER_CP } from "./data";
import { MW1_RULES } from "./rules";

const c = (page: string): Cite => ({ book: BOOKS.mw1, page });
const WEAPON_COLUMNS = ["Weapon", "Range m", "Weight kg", "Reliability %", "Damage", "Notes"];
const WEAPON_STATS = { "Range m": "range-m", "Weight kg": "weight-kg", "Reliability %": "reliability-pct" };
const modifierRange = { min: -MECH_MINUS.max, max: MECH_PLUS.max };

/** A character's own machine: a MechWarrior's, or a Scout who chose a 'Mech in place of a vehicle. */
const mechWhen: StepDef["when"] = [{ any: [{ flag: "class:mechwarrior" }, { flag: "kit:mech" }] }];

export const MW1_PROCEDURE: ProcedureDef = {
  id: "point-buy",
  name: "Designing a MechWarrior character",
  cite: c("pp. 9-17"),
  budgets: [{ currency: "cp", name: "Character points", from: "fixed", amount: CP_TO_SPEND.start, min: CP_TO_SPEND.min, max: CP_TO_SPEND.max, cite: c("p. 17") }],
  steps: [
    { kind: "option", id: "class", title: "Character type", group: "class", default: "mechwarrior", cite: c("pp. 9, 17-19") },
    { kind: "point-buy", id: "allotment", title: "Character points to spend", stats: ["budget:"], currency: "cp", cite: c("p. 17") },
    { kind: "point-buy", id: "attributes", title: "Attributes", stats: ["attr:"], currency: "cp", cite: c("p. 10") },
    { kind: "point-buy", id: "skills", title: "Skills", stats: ["skill:"], currency: "cp", cite: c("pp. 11-15") },
    { kind: "option", id: "package", title: "Skill package", group: "package", cite: c("p. 15") },
    { kind: "option", id: "handedness", title: "Handedness", group: "handedness", default: "natural", cite: c("p. 16") },
    { kind: "options", id: "abilities", title: "Inborn abilities", group: "inborn", cite: c("p. 16") },
    { kind: "option", id: "backup", title: "Backup 'Mech", group: "backup", when: [{ flag: "class:mechwarrior" }], cite: c("p. 17") },
    { kind: "option", id: "scout-kit", title: "A Scout's vehicle", group: "scout-kit", when: [{ flag: "class:scout" }], cite: c("p. 19") },
    { kind: "roll", id: "mech-roll", title: "'Mech assignment", table: "mech", modifierStat: "mod:mech-roll", modifierRange, slip: SLIP_MECH_PLUS, when: mechWhen, cite: c("p. 17") },
    { kind: "roll", id: "fighter-roll", title: "Fighter assignment", table: "fighter", modifierStat: "mod:fighter-roll", modifierRange, when: [{ flag: "class:aerospace" }], cite: c("pp. 18-19") },
    { kind: "roll", id: "backup-roll", title: "Backup 'Mech assignment", table: "mech", modifierStat: "mod:backup-extra", modifierRange: { min: 0, max: 20 }, baseModifier: -6, when: [{ flag: "backup" }], cite: c("p. 17") },
    { kind: "items", id: "connections", title: "Connections", list: "connections", currency: "cp", when: [{ flag: "class:scout" }], cite: c("p. 19") },
    { kind: "items", id: "equipment", title: "Personal equipment", list: "equipment", currency: "money" },
    { kind: "review", id: "review", title: "Review" },
  ],
};

export const MW1: RpgModule = {
  id: "mw1",
  dataVersion: "2026-12-11.1",
  changelog: [{ version: "2026-12-11.1", text: "First data set: every table read on its page image; four misprint rulings (see the print notes)." }],
  books: { core: { title: BOOKS.mw1, printing: "1986 (no printing number or errata known)", core: true } },
  identity: [
    { id: "name", label: "Name" },
    { id: "age", label: "Age" },
    { id: "rank", label: "Rank" },
    { id: "affiliation", label: "Affiliation" },
    { id: "home", label: "Home planet" },
    { id: "mech", label: "'Mech type" },
  ],
  attributes: ATTRIBUTES,
  scale: { skill: "level", levels: { min: 0, max: 8 } },
  skills: SKILLS,
  traits: [],
  options: OPTIONS,
  tables: TABLES,
  items: ITEMS,
  catalog: { weapons: [], armor: [], gear: [] },
  procedures: [MW1_PROCEDURE],
  pools: [
    { currency: "xp", name: "xp Available", total: "xp-total", convertTo: { currency: "adv-cp", per: XP_PER_CP } },
    { currency: "xp-total", name: "Total xp" },
    { currency: "adv-cp", name: "cp from xp", ledger: true },
  ],
  sheet: {
    title: "MechWarrior character record sheet",
    footer: "Drawn for personal use.",
    pages: [
      {
        blocks: [
          { kind: "identity", fields: ["name", "age", "rank", "affiliation", "home", "mech"] },
          { kind: "attributes", columns: ["score", "save", "target"] },
          { kind: "derived", ids: ["pib", "htk", "experience-class", "mech-roll", "fighter-roll", "backup-roll"] },
          { kind: "xp", pools: ["xp-total", "xp"] },
          {
            kind: "locations",
            ids: [
              "damage-head",
              "damage-torso",
              { id: "damage-arm", label: "Left arm" },
              { id: "damage-arm", label: "Right arm" },
              { id: "damage-leg", label: "Left leg" },
              { id: "damage-leg", label: "Right leg" },
            ],
          },
          { kind: "track", id: "lethal", label: "Lethal HTK", boxes: "htk" },
          { kind: "track", id: "non-lethal", label: "Non-lethal HTK", boxes: "htk" },
          { kind: "skills", columns: ["level", "attribute-target", "modified-target"], order: "book", split: 2 },
          { kind: "weapons", columns: WEAPON_COLUMNS, stats: WEAPON_STATS },
          { kind: "box", id: "equipment", label: "Equipment" },
          { kind: "box", id: "contacts", label: "Contacts" },
          { kind: "box", id: "notes", label: "Notes" },
        ],
      },
    ],
  },
  printNotes: [
    { cite: c("p. 17"), text: SLIP_MECH_PLUS },
    { cite: c("p. 19"), text: SLIP_FIGHTER_START },
    { cite: c("p. 23"), text: SLIP_TOTAL_XP },
    { cite: c("p. 23"), text: SLIP_ELITE_EDGE },
  ],
  rules: MW1_RULES,
};
