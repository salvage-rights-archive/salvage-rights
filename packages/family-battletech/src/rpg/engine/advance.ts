// The advancement log, folded in order after creation. `earn` adds to a pool; `spend` is priced by the edition's `advancePrice` (not `price`),
// lowers the pool, records a cost line and applies its pick; `convert` moves between pools at the module's rate; `age` applies the edition's
// aging; `adjust` is a plain change with its reason. A `set` pick in a spend is a change (+n), not a new total.
import type { Advance } from "./character";
import type { Built, Budget, CostLine } from "./build";
import { bump, moduleDefOf, optionOf, splitStat } from "./state";
import type { PoolDef } from "./module";

export function applyAdvances(b: Built): void {
  const { module, character } = b;
  const poolDef = (currency: string): PoolDef | undefined => module.pools.find((p) => p.currency === currency);
  const ledgers = new Map<string, Budget>();
  const taken = new Map<string, number>();
  for (const p of module.pools) {
    b.pools[p.currency] = (b.pools[p.currency] ?? 0) + (p.start ?? 0);
    if (p.ledger) ledgers.set(p.currency, { currency: p.currency, name: p.name, available: 0, spent: 0, left: 0, lines: [] });
  }
  const note = (level: "error" | "warning" | "note", check: string, message: string): void => {
    b.findings.push({ check, level, message });
  };
  const credit = (currency: string, amount: number): void => {
    b.pools[currency] = (b.pools[currency] ?? 0) + amount;
    taken.set(currency, (taken.get(currency) ?? 0) + amount);
  };

  for (const adv of character.advances) {
    switch (adv.kind) {
      case "earn": {
        credit(adv.currency, adv.amount);
        const total = poolDef(adv.currency)?.total;
        if (total !== undefined) b.pools[total] = (b.pools[total] ?? 0) + adv.amount;
        if (poolDef(adv.currency) === undefined) note("note", "unknown-pool", `"${adv.currency}" is not a currency this edition keeps; it is kept as a plain tally.`);
        break;
      }
      case "convert": {
        const conv = poolDef(adv.from)?.convertTo;
        const per = conv !== undefined && conv.currency === adv.to ? conv.per : undefined;
        if (per === undefined) note("warning", "unknown-conversion", `This edition has no rate for turning ${adv.from} into ${adv.to}; it is counted one for one.`);
        const rate = per ?? 1;
        const gain = Math.floor(adv.amount / rate);
        if (adv.amount % rate !== 0) note("warning", "convert-remainder", `${String(adv.amount)} ${adv.from} turns into ${String(gain)} ${adv.to} at ${String(rate)} to 1; the odd ${String(adv.amount % rate)} buy nothing.`);
        b.pools[adv.from] = (b.pools[adv.from] ?? 0) - adv.amount;
        credit(adv.to, gain);
        break;
      }
      case "spend":
        spend(b, adv, ledgers);
        break;
      case "age": {
        for (const g of module.rules.age?.(b, adv.years) ?? []) {
          const [kind] = splitStat(g.stat);
          if (kind === "attr" || kind === "skill") bump(b, g.stat, g.amount, `Age ${String(adv.years)} years`);
        }
        break;
      }
      case "adjust": {
        const [kind, id] = splitStat(adv.stat);
        if (kind === "pool") b.pools[id] = (b.pools[id] ?? 0) + adv.amount;
        else if (kind === "money") b.money.amount += adv.amount;
        else if (kind === "attr" || kind === "skill") bump(b, adv.stat, adv.amount, adv.why);
        else b.values[adv.stat] = (b.values[adv.stat] ?? 0) + adv.amount;
        break;
      }
    }
  }

  for (const l of ledgers.values()) {
    l.available = taken.get(l.currency) ?? 0;
    l.spent = l.lines.reduce((s, x) => s + x.amount, 0);
    l.left = b.pools[l.currency] ?? 0;
    b.budgets.push(l);
  }
}

function spend(b: Built, adv: Extract<Advance, { kind: "spend" }>, ledgers: Map<string, Budget>): void {
  const { pick } = adv;
  const lines: CostLine[] = adv.free ? [] : b.module.rules.advancePrice(pick, b, adv.marks);
  for (const line of lines) {
    const entry: CostLine = { ...line, advance: adv.id };
    b.pools[line.currency] = (b.pools[line.currency] ?? 0) - line.amount;
    const ledger = ledgers.get(line.currency);
    if (ledger) ledger.lines.push(entry);
  }
  if (pick.kind === "set") {
    const [kind] = splitStat(pick.stat);
    if (kind === "attr" || kind === "skill") bump(b, pick.stat, pick.value, adv.free ? "Free advance" : "Advancement");
    else b.values[pick.stat] = (b.values[pick.stat] ?? 0) + pick.value;
  } else if (pick.kind === "item") {
    const def = (b.module.items ?? []).find((i) => i.id === pick.item);
    const have = b.items.find((i) => i.item === pick.item);
    if (have) have.count += pick.count;
    else b.items.push({ item: pick.item, name: pick.name ?? def?.name ?? pick.item, count: pick.count, ...(def ? { def } : {}) });
  } else if (pick.kind === "option" || pick.kind === "options") {
    const ids = pick.kind === "option" ? [pick.option] : pick.options;
    for (const id of ids) {
      const def = optionOf(b.module, undefined, id) ?? moduleDefOf(b.module, id);
      for (const g of def?.grants ?? []) {
        const [kind] = splitStat(g.stat);
        if (kind === "attr" || kind === "skill") bump(b, g.stat, g.amount, def?.name ?? id);
      }
    }
  }
}
