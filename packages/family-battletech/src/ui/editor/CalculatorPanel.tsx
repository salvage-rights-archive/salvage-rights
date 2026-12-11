// Battle Value and C-Bill cost beneath the rules check. Both are worked out from the record by the rules engines (rules/bv.ts,
// rules/cost.ts) and shown with the lines they come from. Nothing the player changes here is stored on the record: the pilot's skills and the
// OmniMech choice are the player's questions of the moment ("what would it be with a Gunnery 3 pilot?"), not facts of the unit. The one
// exception is a pilot given to the unit on the Character to pilot page (rules/unit-pilot.ts): the skills start from it, and it can be removed here.
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";
import { bookName, bvLabel, bvSpelled, playCites } from "../../data/editions";
import { rulesetOf } from "../../data/rulesets";
import type { Catalog } from "../../rules/catalog";
import { battleValueOf } from "../../rules/battle-value";
import { bv1Beside } from "../../rules/bv-both";
import type { BvResult } from "../../rules/bv";
import { costRulesOf, unitCost } from "../../rules/cost";
import type { UnitCost } from "../../rules/cost";
import { changedSinceImport } from "../../rules/mordel";
import { industrialRulesOf, mechTypeOf } from "../../rules/mech";
import type { MechRecord } from "../../rules/mech";
import type { PilotSpa } from "../../data/co-spas";
import type { UnitPilot } from "../../rules/unit-pilot";
import PilotSpasPanel from "./PilotSpasPanel";

export const DEFAULT_PILOT = { gunnery: 4, piloting: 5 };

/** The skills the calculator opens with: the unit's saved pilot, held to the edge of its edition's table, else Gunnery 4 and Piloting 5. */
function startingPilot(record: MechRecord): { gunnery: number; piloting: number } {
  if (!record.pilot) return DEFAULT_PILOT;
  const top = bvLabel(record.editionId, mechTypeOf(record).id) === "BV1" ? 7 : 8;
  return { gunnery: Math.min(top, record.pilot.gunnery), piloting: Math.min(top, record.pilot.piloting) };
}
const SKILLS = [0, 1, 2, 3, 4, 5, 6, 7, 8];
/** The skill table of BV1 runs 0 to 7 (p. 158). */
const SKILLS_BV1 = SKILLS.filter((n) => n <= 7);

const number = (x: number) => x.toLocaleString("en-US", { maximumFractionDigits: 2 });
/** C-Bills with separators; two decimals only when the cost has cents. */
export const cbills = (x: number) => `${number(x)} C-bills`;
const plural = (n: number, one: string, many: string) => `${String(n)} ${n === 1 ? one : many}`;

export function Disclosure({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="bt-calc__disclosure">
      <button
        type="button"
        className="bt-calc__toggle"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpen(!open);
        }}
      >
        {`${open ? "Hide" : "Show"} ${label}`}
      </button>
      <div id={id} hidden={!open}>
        {open && children}
      </div>
    </div>
  );
}

export function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="bt-calc__rows">
      {rows.map(([name, value]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The heat step of BV1, shown: the maximum potential heat and what makes it, the capacity it is held against, and X and Y when it is over. */
function heatRows(o: BvResult["offensive"]): [string, string][] {
  const stealth = o.stealthHeat ?? 0;
  const maximum = o.totalWeaponHeat + o.movementHeat + stealth;
  return [
    ["Maximum potential heat", `${number(o.totalWeaponHeat)} weapons + ${number(o.movementHeat)} movement${stealth > 0 ? ` + ${number(stealth)} stealth armor` : ""} = ${number(maximum)}`],
    ["Heat sink capacity", number(o.heatSinkCapacity ?? 0)],
    ...(o.heatAdjusted ? ([["Heat adjustment X", number(o.heatAdjusted.x)], ["Heat adjustment Y", number(o.heatAdjusted.y)]] as [string, string][]) : []),
  ];
}

function BvBreakdown({ bv, name }: { bv: BvResult; name: string }) {
  const { defensive: d, offensive: o, modifiers: m } = bv;
  // BV1 (Master Rules, Revised) adds the 'Mech's tonnage where BV2 has a gyro line, takes heat off the defensive rating, and has a base weapon rating before its heat step.
  const one = d.tonnage !== undefined;
  return (
    <>
      <h4>Defensive</h4>
      <Rows
        rows={[
          ["Armor", number(d.armor)],
          ["Structure", number(d.structure)],
          ...(one ? [["Tonnage", number(d.tonnage ?? 0)] as [string, string]] : [["Gyro", number(d.gyro)] as [string, string]]),
          ["Defensive equipment", number(d.equipment)],
          ["Explosive ammunition and equipment", `-${number(d.explosiveAmmo)}`],
          ...(d.heatSubtraction !== undefined ? [["Heat beyond the heat sinks", `-${number(d.heatSubtraction)}`] as [string, string]] : []),
          ["Subtotal", number(d.subtotal)],
          ["Target movement factor", number(d.factor)],
          ["Defensive battle rating", number(d.rating)],
        ]}
      />
      <h4>Offensive</h4>
      <ul className="bt-calc__weapons">
        {o.weapons.map((w) => (
          <li key={w.mountId}>{`${w.name}: ${number(w.modifiedBv)} (${[w.counted === "half" ? "half, past heat efficiency" : w.counted === "rear half" ? "half, rear arc" : w.counted === "no heat" ? "no heat" : "full", ...(one ? w.notes.filter((note) => note !== "rear-firing: half") : [])].join("; ")})`}</li>
        ))}
      </ul>
      <Rows
        rows={[
          ["Ammunition", number(o.ammunition)],
          ["Offensive equipment", number(o.equipment)],
          ...(one ? [["Targeting computer", number(o.targetingComputer ?? 0)] as [string, string], ["Base weapon rating", number(o.baseWeaponRating ?? 0)] as [string, string], ...heatRows(o)] : [["Tonnage", number(o.tonnage)] as [string, string]]),
          [one ? "Modified weapon rating (heat)" : "Weapon rating", number(o.weaponRating)],
          ["Speed (run and jump)", `${String(o.speedMP)} MP, factor ${number(o.speedFactor)}`],
          ["Offensive battle rating", number(o.rating)],
        ]}
      />
      <h4>Modifiers</h4>
      <Rows
        rows={[
          ...(bv.additions ?? []).map((a) => [a.label, `+${number(a.points)}`] as [string, string]),
          [`Base ${name} (Gunnery 4, Piloting 5)`, number(bv.baseBv)],
          [`Pilot skill, Gunnery ${String(bv.pilot.gunnery)} / Piloting ${String(bv.pilot.piloting)}`, `x ${number(bv.skillMultiplier)}`],
          ...(m.smallCockpit ? [["Small cockpit", "applied"] as [string, string]] : []),
          ...(m.torsoCockpit ? [["Torso-mounted cockpit", "applied"] as [string, string]] : []),
          ...(m.controlSystem === undefined ? [] : [["Robotic or drone control system", `x ${number(m.controlSystem)}`] as [string, string]]),
          ...(m.tsm && !one ? [["Triple-strength myomer", "applied"] as [string, string]] : []),
        ]}
      />
    </>
  );
}

function CostBreakdown({ cost }: { cost: UnitCost }) {
  return (
    <>
      <ul className="bt-calc__lines">
        {cost.lines.map((line, index) => (
          <li key={index}>
            <span>{line.label}</span>
            <span>{number(line.cost)}</span>
            <span className="bt-calc__how">{`${line.how} (${bookName(line.cite.book)}, p. ${String(line.cite.page)})`}</span>
          </li>
        ))}
      </ul>
      <Rows
        rows={[
          ["Structure and equipment", number(cost.structural + cost.equipment + cost.conversion)],
          ["Final multiplier", number(cost.multiplier)],
        ]}
      />
      {cost.notes.length > 0 && (
        <ul className="bt-calc__notes">
          {cost.notes.map((note, index) => (
            <li key={index}>{note}</li>
          ))}
        </ul>
      )}
    </>
  );
}

/** The panel scrolls on its own when the column is shorter than it; then it is a tab stop so a keyboard user can scroll it. */
export function useScrolls() {
  const box = useRef<HTMLElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const element = box.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      setScrolls(element.scrollHeight > element.clientHeight + 1);
    });
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    return () => {
      observer.disconnect();
    };
  }, []);
  return { box, scrolls };
}

export default function CalculatorPanel({ record, catalog, onCombatValue, onPilotSpas, onPilot }: { record: MechRecord; catalog: Catalog; onCombatValue?: (value: number | undefined) => void; /** Given, the pilot's special pilot abilities (Campaign Operations) are offered under the skills. */ onPilotSpas?: (next: PilotSpa[]) => void; /** Given, a pilot saved with the unit can be removed here. */ onPilot?: (next: UnitPilot | undefined) => void }) {
  const [pilot, setPilot] = useState(() => startingPilot(record));
  const [omniChoice, setOmni] = useState(false);
  // A configuration of an OmniMech chassis is an Omni by what it is; the box is for trying the 1.25 on any other 'Mech.
  const omni = record.omni !== undefined || omniChoice;
  const isBase = record.omni?.isBase === true;
  // Typing in an armor box changes the record on every key; the figures follow at low priority so the box never waits for them.
  const deferred = useDeferredValue(record);
  // A book that prints no Battle Value at all (the Fourth Edition) answers no label: no figure is worked out for it, and none stands in its place.
  const name = bvLabel(record.editionId, mechTypeOf(record).id);
  const bv = useMemo(() => (name === undefined ? undefined : battleValueOf(deferred, catalog, pilot)), [deferred, catalog, pilot, name]);
  const cost = useMemo(() => unitCost(deferred, catalog, { omni }), [deferred, catalog, omni]);
  const { box, scrolls } = useScrolls();

  const incompleteBv = bv !== undefined && bv.unvalued.length > 0;
  const incompleteCost = cost.unpriced.length > 0;
  const bvText = bv === undefined ? "" : `${incompleteBv ? "at least " : ""}${number(bv.total)}`;
  const costText = `${incompleteCost ? "at least " : ""}${cbills(cost.total)}`;
    const ruleset = rulesetOf(record.editionId);
  const own = ruleset.rules;
  // A book that prints no balance figure says how it balances forces instead, on the page its data names (the Fourth Edition's agreed tonnage, r.p38).
  const balance = own?.balance;
  const priced = costRulesOf(record.editionId);
  const costCite = priced ? `${bookName(priced.book)}, pp. ${String(priced.cost.tables.mech)}-${String(priced.cost.pricePage)}` : `${bookName("TechManual")}, p. 285, errata v8.0`;
  // A record carrying an older edition's item shows that edition's BV1 beside the BV2 (plan 1998, task 5).
  const beside = useMemo(() => (name === "BV2" ? bv1Beside(deferred, catalog) : undefined), [deferred, catalog, name]);
  const besideText = beside === undefined ? undefined : `BV1 ${beside.atLeast ? "at least " : ""}${number(beside.total)} (${beside.book})`;
  const derivedText = bv === undefined || (bv.derivedItems ?? []).length === 0 ? undefined : (bv.derivedItems ?? []).join(", ");
  const spelled = bvSpelled(record.editionId, mechTypeOf(record).id);
  const sourceBv = record.source?.values.battleValue;
  // A source's figure (mordel.net, a printed sheet) is always BV2: it is never compared with a BV1 figure, only noted as the source's.
  const compared = name === "BV1" ? undefined : sourceBv;
  const printedBook = record.source?.kind === "book";
  const changedBook = printedBook && changedSinceImport(record).size > 0;
  const inferredBv = deferred.mounts.some((m) => (m.equipmentId ? catalog.byId(m.equipmentId)?.bvInferred : false));

  // A status line that is read out once the figures have settled for a moment, not on every key.
  const summary = bv === undefined ? `Cost ${costText}.` : !ruleset.cost ? `${name} ${bvText}.` : isBase ? `Cost of the base ${costText}.` : `${name} ${bvText}. Cost ${costText}.`;
  const [announced, setAnnounced] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnnounced(summary);
    }, 1200);
    return () => {
      clearTimeout(timer);
    };
  }, [summary]);

  const ids = { gunnery: useId(), piloting: useId(), omni: useId(), omniHint: useId(), combatValue: useId() };
  return (
    <section ref={box} className="bt-panel bt-calc" aria-labelledby="bt-calc-heading" tabIndex={scrolls ? 0 : undefined}>
      <h2 id="bt-calc-heading">{name === undefined ? "Cost" : ruleset.cost ? `${spelled ?? name} and cost` : `${spelled ?? name}`}</h2>
      <p className="sr-visually-hidden" role="status">
        {announced}
      </p>

      {bv !== undefined && (
      <div className="bt-calc__pilot">
        {(["gunnery", "piloting"] as const).map((skill) => (
          <div key={skill} className="bt-field">
            <label htmlFor={ids[skill]}>{skill === "gunnery" ? "Gunnery" : "Piloting"}</label>
            <select
              id={ids[skill]}
              value={pilot[skill]}
              onChange={(event) => {
                setPilot({ ...pilot, [skill]: Number(event.target.value) });
              }}
            >
              {(name === "BV1" ? SKILLS_BV1 : SKILLS).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      )}
      {record.pilot !== undefined && (
        <p className="bt-hint" data-testid="saved-pilot">
          {`Pilot saved with this 'Mech: ${record.pilot.name?.trim() || "no name"}, Gunnery ${String(record.pilot.gunnery)}, Piloting ${String(record.pilot.piloting)}${record.pilot.from ? ` (${record.pilot.from})` : ""}. The skills above started from them, and the record sheet prints them. `}
          {onPilot !== undefined && (
            <button
              type="button"
              className="bt-button bt-button--secondary"
              onClick={() => {
                onPilot(undefined);
              }}
            >
              Remove the saved pilot
            </button>
          )}
        </p>
      )}
      {bv !== undefined && name === "BV2" && onPilotSpas !== undefined && <PilotSpasPanel gunnery={pilot.gunnery} piloting={pilot.piloting} unit="mech" spas={record.pilotSpas ?? []} onChange={onPilotSpas} />}

      {/* A book whose sheet carries a Combat Value and no Battle Value takes the figure the player types; nothing is worked out for it. */}
      {balance?.kind === "combat-value" && onCombatValue !== undefined && (
        <div className="bt-field">
          <label htmlFor={ids.combatValue}>Combat Value</label>
          <input
            id={ids.combatValue}
            type="number"
            min={0}
            step={1}
            value={record.combatValue ?? ""}
            onChange={(event) => {
              const typed = event.target.value.trim();
              const figure = Number(typed);
              onCombatValue(typed === "" || !Number.isFinite(figure) ? undefined : Math.max(0, Math.floor(figure)));
            }}
          />
        </div>
      )}

      {name === undefined && (
        <p className="bt-hint" data-testid="balance-note">
          {balance === undefined || own === undefined
            ? // A book with neither a Battle Value nor a price list (BattleTech, Second Edition) says both here, once.
              ruleset.cost
              ? "The book prints no Battle Value."
              : "The book prints no Battle Value and no price."
            : balance.kind === "combat-value"
              ? `The book prints no Battle Value: its record sheet has a Combat Value line, and the book prints no method for it (${bookName(own.book)}, p. ${String(balance.page)}).`
              : `The book prints no Battle Value: it balances forces by agreed tonnage only (${bookName(own.book)}, p. ${String(balance.page)}), and the sides may not match exactly.`}
        </p>
      )}

      {name !== undefined && bv !== undefined && (
      <>
      <h3>{name}</h3>
      {isBase ? (
        <p className="bt-hint">
          {name === "BV1" && own
            ? `The base has no ${name}: it holds only the fixed parts, and the pods are chosen before a battle, so the figure belongs to a configuration (${bookName(own.book)}, p. 129).`
            : `The base has no ${name}: it is not a legal unit until a configuration fills its pods (TechManual p. 44).`}
        </p>
      ) : (
      <>
      <p className="bt-calc__figure" data-testid="bv-total">
        {bvText}
      </p>
      {besideText !== undefined && <p className="bt-calc__beside" data-testid="bv1-beside">{besideText}</p>}
      {derivedText !== undefined && <p className="bt-hint" data-testid="bv-derived">{`Valued as: ${derivedText}.`}</p>}
      {printedBook && compared !== undefined && (
        <p className="bt-calc__printed" data-testid="bv-printed">{changedBook ? `The sheet printed ${number(compared)} before the changes; the figure above is calculated, pilot 4/5.` : `As printed on the sheet: ${number(compared)}`}</p>
      )}
      {compared !== undefined && compared !== bv.baseBv && (
        <p className="bt-calc__differs">
          {printedBook
            ? changedBook
              ? `Changed from the sheet: it printed ${number(compared)}; we work out ${number(bv.baseBv)} at Gunnery 4, Piloting 5.${inferredBv ? " An item here has no printed Battle Value, so ours is inferred." : ""}`
              : `Differs from the printed Battle Value: the sheet prints ${number(compared)}; we work out ${number(bv.baseBv)} at Gunnery 4, Piloting 5, a difference of ${number(Math.abs(compared - bv.baseBv))}.${inferredBv ? " An item here has no printed Battle Value, so ours is inferred." : ""}`
            : `Mordel gives ${number(compared)}; we work out ${number(bv.baseBv)} at Gunnery 4, Piloting 5, a difference of ${number(Math.abs(compared - bv.baseBv))}. The record sheet prints Mordel's figure.`}
        </p>
      )}
      {sourceBv !== undefined && compared === undefined && (
        <p className="bt-hint" data-testid="bv-source-note">{`${printedBook ? "The sheet prints" : "mordel.net gives"} BV2 ${number(sourceBv)}, a different system, so it is not compared with the BV1 above.`}</p>
      )}
      {inferredBv && !(printedBook && compared !== undefined && compared !== bv.baseBv) && <p className="bt-hint">An item here has no printed Battle Value, so the figure is inferred.</p>}
      {bv.levelThreeNote !== undefined && <p className="bt-hint" data-testid="bv-level-note">{bv.levelThreeNote}</p>}
      {incompleteBv && (
        <div className="bt-calc__incomplete">
          <p>{`Incomplete: ${plural(bv.unvalued.length, "item has", "items have")} no ${name} figure, so the total is at least this much.`}</p>
          <Disclosure label={`items with no ${name} figure`}>
            <ul>
              {bv.unvalued.map((item, index) => (
                <li key={`${item.mountId ?? item.name}-${String(index)}`}>{`${item.name}: ${item.why}`}</li>
              ))}
            </ul>
          </Disclosure>
        </div>
      )}
      {bv.zeroByRule.length > 0 && (
        <Disclosure label={`${plural(bv.zeroByRule.length, "item", "items")} counted as 0 by the book's rule`}>
          <ul>
            {bv.zeroByRule.map((item, index) => (
              <li key={`${item.mountId ?? item.name}-${String(index)}`}>{`${item.name}: ${item.why}`}</li>
            ))}
          </ul>
        </Disclosure>
      )}
      <Disclosure label={`${name} breakdown`}>
        <BvBreakdown bv={bv} name={name} />
      </Disclosure>
      </>
      )}
      </>
      )}

      {ruleset.cost && (
      <>
      <h3>{isBase ? "Cost of the base" : "Cost"}</h3>
      <p className="bt-calc__figure" data-testid="cost-total">
        {costText}
      </p>
      {cost.borrowed !== undefined && (
        <p className="bt-hint" data-testid="cost-borrowed">
          {cost.borrowed.note}
        </p>
      )}
      {cost.printed !== undefined && (
        <p className="bt-hint" data-testid="cost-printed">
          {`The sheet prints ${cbills(cost.printed.cost)}.`}
          {cost.printed.gap === 0
            ? ""
            : ` ${cbills(Math.abs(cost.printed.gap))} ${cost.printed.gap > 0 ? "less" : "more"} than this total.`}
        </p>
      )}
      {record.omni !== undefined ? (
        <p className="bt-hint">
          {priced
            ? `OmniMech: a quarter of the structural, weapon and equipment cost is added before the final multiplier, the base and any pods together (${bookName(priced.book)}, p. ${String(priced.cost.tables.mech)}).`
            : "OmniMech: cost x 1.25 on the whole sum, the base and any pods together (TechManual p. 285)."}
        </p>
      ) : industrialRulesOf(deferred) === undefined && (
      <>
      <label className="bt-check" htmlFor={ids.omni}>
        <input
          id={ids.omni}
          type="checkbox"
          aria-describedby={priced ? ids.omniHint : undefined}
          checked={omniChoice}
          onChange={(event) => {
            setOmni(event.target.checked);
          }}
        />
        {priced ? "OmniMech" : "OmniMech (cost x 1.25)"}
      </label>
      {priced && (
        <p id={ids.omniHint} className="bt-hint">
          The conversion adds a quarter before the final multiplier
        </p>
      )}
      </>
      )}
      {incompleteCost && (
        <div className="bt-calc__incomplete">
          <p>{`Incomplete: ${plural(cost.unpriced.length, "item has", "items have")} no price, so the total is at least this much.`}</p>
          <Disclosure label="items with no price">
            <ul>
              {cost.unpriced.map((item, index) => (
                <li key={`${item.id ?? item.name}-${String(index)}`}>{`${item.name}: ${item.why}`}</li>
              ))}
            </ul>
          </Disclosure>
        </div>
      )}
      <Disclosure label="cost breakdown">
        <CostBreakdown cost={cost} />
      </Disclosure>
      </>
      )}

      <p className="bt-calc__cite">
        {[
          bv === undefined || name === undefined
            ? undefined
            : `${name}: ${bv.cite ? `${bookName(bv.cite.book)}, pp. ${String(bv.cite.firstPage)}-${String(bv.cite.lastPage)}.` : `${bookName("TechManual")}, Battle Value v4.1 (replaces pp. 302-314), tables pp. 315-317.`}`,
          ruleset.cost ? `Cost: ${costCite}.` : undefined,
          bv === undefined
            ? undefined
            : `Pilot skill${ruleset.cost && record.omni === undefined ? " and the OmniMech choice" : ""} ${ruleset.cost && record.omni === undefined ? "are" : "is"} not saved with the 'Mech${record.pilot === undefined ? "" : " from here; the saved pilot is the one given on the Character to pilot page"}.`,
          `Play rules it counts, from the play book of this 'Mech's edition: ${playCites(record.editionId)}`,
        ]
          .filter((part): part is string => part !== undefined)
          .join(" ")}
      </p>
    </section>
  );
}
