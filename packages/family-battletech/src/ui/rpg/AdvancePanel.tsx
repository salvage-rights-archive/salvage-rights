// Advancement: what the character has earned in play and spent since. The record keeps a log, one line for each thing that happened, and
// the pools and prices are worked from it. What the edition earns, converts and spends comes from its module.
import { useId, useState } from "react";
import type { Built } from "../../rpg/engine/build";
import type { Advance, Pick } from "../../rpg/engine/character";
import type { PoolDef } from "../../rpg/engine/module";
import { splitStat, statLabel } from "../../rpg/engine/state";
import { addAdvance, removeAdvance } from "./picks";
import type { Edit } from "./steps/common";
import { citeText } from "./steps/common";

const today = (): string => new Date().toISOString().slice(0, 10);
const whole = (text: string): number | undefined => {
  const n = Number(text);
  return text.trim() !== "" && Number.isInteger(n) ? n : undefined;
};

const poolName = (built: Built, currency: string): string => built.module.pools.find((p) => p.currency === currency)?.name ?? currency;

/** "stat:attr:dex" buys one level of a stat; "item:knight" buys one of an item. */
function pickFor(target: string): Pick | undefined {
  if (target.startsWith("stat:")) return { kind: "set", step: "advance", stat: target.slice(5), value: 1 };
  if (target.startsWith("item:")) return { kind: "item", step: "advance", item: target.slice(5), count: 1 };
  return undefined;
}

function boughtName(built: Built, pick: Pick): string {
  if (pick.kind === "set") return `${statLabel(built.module, pick.stat)} +${String(pick.value)}`;
  if (pick.kind === "item") return built.module.items?.find((i) => i.id === pick.item)?.name ?? pick.item;
  return "a choice";
}

function describe(built: Built, advance: Advance): string {
  switch (advance.kind) {
    case "earn":
      return `Earned ${String(advance.amount)} ${advance.currency}${advance.why ? `: ${advance.why}` : ""}`;
    case "convert":
      return `Turned ${String(advance.amount)} ${poolName(built, advance.from)} into ${poolName(built, advance.to)}`;
    case "spend": {
      const lines = built.budgets.flatMap((b) => b.lines).filter((l) => l.advance === advance.id);
      const cost = advance.free ? "free" : lines.map((l) => `${String(l.amount)} ${poolName(built, l.currency)}`).join(", ") || "no price";
      return `Bought ${boughtName(built, advance.pick)} (${cost})`;
    }
    case "age":
      return `Aged ${String(advance.years)} years`;
    case "adjust":
      return `${statLabel(built.module, advance.stat)} ${advance.amount > 0 ? "+" : ""}${String(advance.amount)}${advance.why ? `: ${advance.why}` : ""}`;
  }
}

/** The form that adds what was earned to one pool. A book with several pools that are earned names the pool on each label. */
function EarnBox({ pool, many, add }: { pool: PoolDef; many: boolean; add: (advance: Advance) => void }) {
  const amountId = useId();
  const whyId = useId();
  const [amount, setAmount] = useState("");
  const [why, setWhy] = useState("");
  const number = whole(amount);
  return (
    <fieldset className="rpg-fields">
      <legend>{`Earn ${pool.name}`}</legend>
      <div className="bt-field">
        <label htmlFor={amountId}>{many ? `Amount of ${pool.name} earned` : "Amount earned"}</label>
        <input id={amountId} type="number" inputMode="numeric" value={amount} onChange={(e) => { setAmount(e.target.value); }} />
      </div>
      <div className="bt-field">
        <label htmlFor={whyId}>{many ? `What the ${pool.name} was for (optional)` : "What it was for (optional)"}</label>
        <input id={whyId} type="text" maxLength={120} value={why} onChange={(e) => { setWhy(e.target.value); }} />
      </div>
      <button
        type="button"
        className="bt-button"
        disabled={number === undefined || number === 0}
        onClick={() => {
          add({ kind: "earn", id: crypto.randomUUID(), date: today(), currency: pool.currency, amount: number ?? 0, why: why.trim() });
          setAmount("");
          setWhy("");
        }}
      >
        {many ? `Add the ${pool.name} earned` : "Add what was earned"}
      </button>
    </fieldset>
  );
}

export default function AdvancePanel({ built, edit }: { built: Built; edit: Edit }) {
  const { module } = built;
  const earned = module.pools.filter((p) => p.total !== undefined || p.earn === true);
  const earnPools = earned.length > 0 ? earned : module.pools.slice(0, 1);
  const convertPool = module.pools.find((p) => p.convertTo !== undefined);
  const ids = { convert: useId(), buy: useId(), price: useId(), adjust: useId(), amount: useId(), reason: useId() };
  const [turned, setTurned] = useState("");
  const [target, setTarget] = useState("");
  const [free, setFree] = useState(false);
  const [marks, setMarks] = useState<Record<string, boolean>>({});
  const [adjusted, setAdjusted] = useState("");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");

  const add = (advance: Advance) => {
    edit((c) => {
      addAdvance(c, advance);
    });
  };
  const newId = () => crypto.randomUUID();
  const pick = pickFor(target);
  const marked = Object.fromEntries((module.advanceMarks ?? []).filter((m) => marks[m.id]).map((m) => [m.id, true as const]));
  const price = pick ? module.rules.advancePrice(pick, built, marked) : [];
  const turnedNumber = whole(turned);
  const amountNumber = whole(amount);

  const statOptions = (
    <>
      <optgroup label="Attributes">
        {module.attributes.map((a) => (
          <option key={a.id} value={`stat:attr:${a.id}`}>
            {a.label}
          </option>
        ))}
      </optgroup>
      <optgroup label="Skills">
        {module.skills.map((s) => (
          <option key={s.id} value={`stat:skill:${s.id}`}>
            {s.parent === undefined ? s.name : `${statLabel(module, `skill:${s.parent}`)}: ${s.name}`}
          </option>
        ))}
      </optgroup>
    </>
  );

  return (
    <div className="rpg-advance">
      <dl className="rpg-pools">
        {module.pools.map((p) => (
          <div key={p.currency} id={`field-pool-${p.currency}`} tabIndex={-1} data-pool={p.currency}>
            <dt>{p.name}</dt>
            <dd>{String(built.pools[p.currency] ?? 0)}</dd>
          </div>
        ))}
      </dl>
      {built.derived
        .filter((d) => d.id === "experience-class")
        .map((d) => (
          <p key={d.id} data-testid="rpg-class">{`${d.label}: ${String(d.value)}. ${citeText(d.cite)}`}</p>
        ))}

      {earnPools.map((pool) => (
        <EarnBox key={pool.currency} pool={pool} many={earnPools.length > 1} add={add} />
      ))}

      {convertPool?.convertTo && (
        <fieldset className="rpg-fields">
          <legend>{`Turn ${convertPool.name} into ${poolName(built, convertPool.convertTo.currency)}`}</legend>
          <div className="bt-field">
            <label htmlFor={ids.convert}>{`${convertPool.name} to turn in (${String(convertPool.convertTo.per)} for 1)`}</label>
            <input id={ids.convert} type="number" inputMode="numeric" min={0} value={turned} onChange={(e) => { setTurned(e.target.value); }} />
          </div>
          <button
            type="button"
            className="bt-button"
            disabled={turnedNumber === undefined || turnedNumber <= 0}
            onClick={() => {
              add({ kind: "convert", id: newId(), date: today(), from: convertPool.currency, to: convertPool.convertTo?.currency ?? "", amount: turnedNumber ?? 0 });
              setTurned("");
            }}
          >
            Convert
          </button>
        </fieldset>
      )}

      <fieldset className="rpg-fields">
        <legend>Spend</legend>
        <div className="bt-field">
          <label htmlFor={ids.buy}>What to buy</label>
          <select id={ids.buy} value={target} aria-describedby={ids.price} onChange={(e) => { setTarget(e.target.value); }}>
            <option value="">Choose one</option>
            {statOptions}
            <optgroup label="Contacts, titles and other things to buy">
              {(module.items ?? []).map((i) => (
                <option key={i.id} value={`item:${i.id}`}>
                  {i.name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>
        <p id={ids.price} className="bt-hint" data-testid="rpg-price">
          {!pick ? "The price is shown once something is chosen." : free ? "No price: marked free." : price.length === 0 ? "The book gives this no price of its own." : price.map((l) => `${l.working}`).join(" ")}
        </p>
        {(module.advanceMarks ?? []).map((m) => (
          <label key={m.id} className="bt-check">
            <input type="checkbox" checked={marks[m.id] === true} onChange={(e) => { setMarks((x) => ({ ...x, [m.id]: e.target.checked })); }} />
            {m.label}
          </label>
        ))}
        <label className="bt-check">
          <input type="checkbox" checked={free} onChange={(e) => { setFree(e.target.checked); }} />
          Free (a bonus the rules give, such as reaching a new experience class)
        </label>
        <button
          type="button"
          className="bt-button"
          disabled={!pick}
          onClick={() => {
            if (!pick) return;
            add({ kind: "spend", id: newId(), date: today(), pick, ...(free ? { free: true as const } : {}), ...(Object.keys(marked).length > 0 ? { marks: marked } : {}) });
            setTarget("");
            setFree(false);
            setMarks({});
          }}
        >
          Buy it
        </button>
      </fieldset>

      <fieldset className="rpg-fields">
        <legend>Change outside the rules (a wound that lasts, an award)</legend>
        <div className="bt-field">
          <label htmlFor={ids.adjust}>What changes</label>
          <select id={ids.adjust} value={adjusted} onChange={(e) => { setAdjusted(e.target.value); }}>
            <option value="">Choose one</option>
            {statOptions}
          </select>
        </div>
        <div className="bt-field">
          <label htmlFor={ids.amount}>By how much (a loss is below 0)</label>
          <input id={ids.amount} type="number" inputMode="numeric" value={amount} onChange={(e) => { setAmount(e.target.value); }} />
        </div>
        <div className="bt-field">
          <label htmlFor={ids.reason}>Why</label>
          <input id={ids.reason} type="text" maxLength={120} value={reason} onChange={(e) => { setReason(e.target.value); }} />
        </div>
        <button
          type="button"
          className="bt-button bt-button--secondary"
          disabled={adjusted === "" || amountNumber === undefined || amountNumber === 0}
          onClick={() => {
            const stat = adjusted.slice(5);
            if (splitStat(stat)[1] === "") return;
            add({ kind: "adjust", id: newId(), date: today(), stat, amount: amountNumber ?? 0, why: reason.trim() });
            setAdjusted("");
            setAmount("");
            setReason("");
          }}
        >
          Record the change
        </button>
      </fieldset>

      <h3>What has happened</h3>
      {built.character.advances.length === 0 ? (
        <p>Nothing yet.</p>
      ) : (
        <ol className="rpg-log" aria-label="Advancement log">
          {built.character.advances.map((advance, index) => (
            <li key={`${advance.id}-${String(index)}`}>
              <span>{`${describe(built, advance)}${advance.date ? ` (${advance.date})` : ""}`}</span>
              <button type="button" className="bt-button bt-button--secondary" aria-label={`Remove: ${describe(built, advance)}`} onClick={() => { edit((c) => { removeAdvance(c, index); }); }}>
                Remove
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
