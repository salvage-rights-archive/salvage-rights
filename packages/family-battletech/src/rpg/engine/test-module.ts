// A toy edition for the engine's own tests: no book, just enough data to exercise every step of the fold. Not registered.
import type { Cite } from "../types";
import { d6 } from "./dice";
import type { RpgModule } from "./module";
import { cumulative } from "./cost";

const cite: Cite = { book: "Toy Rules", page: "p. 1" };

export const TOY: RpgModule = {
  id: "atow",
  dataVersion: "2",
  changelog: [
    { version: "1", text: "First." },
    { version: "2", text: "The club grant was raised." },
  ],
  books: { core: { title: "Toy Rules", printing: "1st", core: true }, extra: { title: "Toy Extra", printing: "1st" } },
  identity: [{ id: "name", label: "Name" }],
  attributes: [
    { id: "str", label: "Strength", abbr: "STR", min: 1, max: 6, default: 3, cite },
    { id: "wil", label: "Will", abbr: "WIL", min: 1, max: 6, default: 3, cite },
  ],
  // Skills are held in points; the rating is one level for each 10 points.
  scale: { skill: "points", levels: { min: 0, max: 4 } },
  skills: [
    { id: "gun", name: "Gunnery", links: ["str"], cite },
    { id: "gun/laser", name: "Laser", parent: "gun", links: ["str"], cite },
    { id: "driving", name: "Driving", links: ["wil"], cite },
  ],
  traits: [
    { id: "brave", name: "Brave", points: 2, sign: "positive", opposes: ["coward"], cite, effect: "Steady." },
    { id: "coward", name: "Coward", points: -2, sign: "negative", opposes: ["brave"], cite, effect: "Not steady." },
  ],
  options: [
    { id: "club", name: "Club", group: "affiliation", cite, cost: [{ currency: "cp", amount: 5 }], grants: [{ stat: "skill:gun", amount: 20 }, { stat: "skill:driving", amount: 10, mode: "floor" }], limits: [{ stat: "attr:str", min: 2 }], sets: ["club"], slip: "Corrected from the original print: the club grants 20." },
    { id: "guild", name: "Guild", group: "affiliation", cite, requires: [{ flag: "club", not: true, message: "Not with the club." }], grants: [{ stat: "skill:gun", amount: 30, mode: "fix" }], excludes: ["club"], sets: ["guild"] },
    { id: "hermit", name: "Hermit", group: "affiliation", cite, book: "extra" },
    { id: "grit", name: "Grit", group: "gift", cite },
    { id: "luck", name: "Luck", group: "gift", cite, grants: [{ stat: "budget:cp", amount: 7 }], requires: [{ stat: "attr:str", atLeast: 4 }, { text: "The table agrees." }] },
  ],
  modules: [
    { id: "farm", name: "Farm", group: "life", stage: "s1", cite, grants: [{ stat: "attr:str", amount: 1 }], time: 2, events: "event", flexible: [{ amount: 10, to: ["skill:"] }] },
    { id: "mine", name: "Mine", group: "life", stage: "s1", cite, grants: [{ stat: "skill:driving", amount: 5 }], time: 3 },
  ],
  tables: {
    event: { id: "event", dice: d6(2), cite, rows: [{ from: 2, to: 6, result: "Bad", grants: [{ stat: "attr:wil", amount: -1 }] }, { from: 7, to: 12, result: "Good", grants: [{ stat: "attr:wil", amount: 1 }] }] },
  },
  items: [{ id: "rifle", name: "Rifle", list: "weapons", cost: 30, currency: "money", stats: {}, cite }],
  procedures: [
    {
      id: "life",
      name: "Life",
      cite,
      budgets: [{ currency: "cp", name: "Points", from: "option", mustSpendAll: true }],
      steps: [
        { kind: "option", id: "affiliation", title: "Affiliation", group: "affiliation", default: "club" },
        { kind: "options", id: "gifts", title: "Gifts", group: "gift", max: 1 },
        { kind: "modules", id: "life", title: "Life", stages: [{ id: "s1", name: "Stage 1", min: 1, max: 2 }] },
        { kind: "point-buy", id: "stats", title: "Stats", stats: ["attr:", "skill:", "trait:"], currency: "cp" },
        { kind: "roll", id: "luck-roll", title: "Luck roll", table: "event", when: [{ flag: "guild" }] },
        { kind: "items", id: "gear", title: "Gear", list: "weapons", currency: "money" },
      ],
    },
  ],
  pools: [{ currency: "xp", name: "XP", total: "xp-all" }],
  sheet: { title: "Toy", pages: [{ blocks: [{ kind: "attributes", columns: ["score", "min"] }, { kind: "box", id: "notes", label: "Notes" }] }], footer: "" },
  printNotes: [],
  rules: {
    rating: (def, raw) => ("links" in def ? Math.floor(raw / 10) : raw),
    price: (pick) => (pick.kind === "set" && pick.stat.startsWith("skill:") ? [{ currency: "cp", amount: cumulative([0, 10, 30, 60], Math.floor(pick.value / 10)), label: pick.stat, working: "table" }] : []),
    advancePrice: () => [],
    skillLine: (key, b) => ({ label: key, rating: String(b.skills[key]?.rating ?? 0), resolution: { kind: "bonus-vs-tn", dice: d6(2), bonus: b.skills[key]?.rating ?? 0 }, columns: {}, working: "" }),
    derive: (b) => [{ id: "total-str", label: "STR", value: b.attributes.str?.score ?? 0, working: "" }],
    checks: [{ id: "toy", run: () => [{ check: "toy-check", level: "note", message: "ran" }] }],
    pilotInput: () => ({ edition: "atow" }) as never,
  },
};
