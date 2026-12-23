// The old Solaris7 site's Custom Weaponry: every saved page, with what its designer printed and, for the ones the team built, the row in the game with
// its rule, Battle Value, price and Alpha Strike figures (docs/solaris7-weapons-figures.md). The list is fetched when it is unfolded.
import { Link } from "react-router";
import { useState } from "react";
import { DigestStatus, useDigest } from "@salvage-rights/shared";
import { SOLARIS7_WEAPONS_DIGEST, SOLARIS7_WEAPON_BUILT, SOLARIS7_WEAPON_LOST, SOLARIS7_WEAPON_PAGES } from "../../data/solaris7-weapon-figures";
import { Fields } from "./ArchaeologyEntries";
import { armoryAuthorHref } from "./solaris7-authors";

type Kind = "built" | "gear" | "lost" | "not-playable" | "later" | "official" | "rule";

/** One saved page of the list (digests/list/solaris7-weapons.json). */
export interface Solaris7WeaponPage {
  id: number;
  name: string | null;
  unit: string | null;
  printed: Record<string, string> | null;
  text: string | null;
  notes: string | null;
  cost: string | null;
  armories: readonly { id: string; title: string }[];
  original: string;
  archive: string;
  /** `level` is "unlimited" for a joke or an unbalanced item, built at our highest level; `why` then says why. */
  status: {
    kind: Kind;
    row?: string;
    rule?: string;
    ours?: string;
    noCard?: string;
    why?: string;
    level?: string;
    /** An official item the page names under a maker's name (kind "official"). */
    of?: string;
    /** A page built as a construction rule, not a catalog row (kind "rule"): the rule's name and where it is in the app. */
    name?: string;
    where?: string;
    /** A balanced version of ours from the same page, at Fan-made. */
    revised?: { row: string; name: string; rule: string; ours: string; figures: Figures };
  };
  figures?: Figures;
}

interface Figures {
  bv: number;
  cost: number;
  card?: readonly (number | null)[] | null;
}

const atUnlimited = (page: Solaris7WeaponPage): boolean => page.status.level === "unlimited";
export const WEAPON_GROUPS: readonly { id: string; title: string; blurb: string; pick: (page: Solaris7WeaponPage) => boolean }[] = [
  { id: "built", title: "Built", blurb: "In the game at Fan-made: Classic rows for 'Mechs, ProtoMechs, ships and fighters with Battle Value and price, and Alpha Strike rows where the game has a rule for them.", pick: (page) => page.status.kind === "built" && !atUnlimited(page) },
  { id: "unlimited", title: "Built at Unlimited", blurb: "Jokes and unbalanced weapons: in the game too, but only at Unlimited, our highest level. Each says why it is there.", pick: (page) => page.status.kind === "built" && atUnlimited(page) },
  { id: "rule", title: "Built as a rule", blurb: "Pages that are construction rules, not weapons: they are in the editors at Fan-made.", pick: (page) => page.status.kind === "rule" },
  { id: "gear", title: "Built as role-playing gear", blurb: "Personal weapons, armor and gear: in the character builder of the role-playing games. Turn on Fan-made gear in the personal equipment step to see them.", pick: (page) => page.status.kind === "gear" },
  { id: "later", title: "Still to build", blurb: "A battle armor weapon, ship parts, special ammunition, and weapons whose pages give too little to play by without more of our own reading.", pick: (page) => page.status.kind === "later" },
  { id: "not-playable", title: "Nothing to build from", blurb: "Pages that give nothing to build from.", pick: (page) => page.status.kind === "not-playable" },
  { id: "official", title: "Official gear under a maker's name", blurb: "Pages that give a maker's name to something the game already has.", pick: (page) => page.status.kind === "official" },
  { id: "lost", title: "Lost", blurb: "The saved copy keeps only the page's reviews, not the weapon.", pick: (page) => page.status.kind === "lost" },
];

const PRINTED: readonly [key: string, label: string][] = [
  ["range", "Range"],
  ["weight", "Weight"],
  ["heat", "Heat"],
  ["damage", "Damage"],
  ["criticals", "Criticals"],
  ["ammo", "Ammo"],
];

const cardText = (card: readonly (number | null)[]): string => card.map((value) => (value === null ? "-" : String(Math.round(value * 10) / 10))).join("/");

function FigureFields({ figures, noCard }: { figures: Figures; noCard?: string | undefined }) {
  return (
    <Fields
      fields={[
        { label: "Battle Value", value: figures.bv.toLocaleString("en-US") },
        { label: "Price", value: `${figures.cost.toLocaleString("en-US")} C-bills` },
        { label: "Alpha Strike", value: figures.card === undefined || figures.card === null ? (noCard ?? "No card row") : `${cardText(figures.card)} (S/M/L/E)` },
      ]}
    />
  );
}

/** What a saved page says, and what the team made of it. */
export function WeaponBody({ page }: { page: Solaris7WeaponPage }) {
  const { status, figures } = page;
  const printed = page.printed;
  return (
    <>
      {printed !== null && (
        <Fields
          fields={[
            ...PRINTED.flatMap(([key, label]) => (printed[key] === undefined ? [] : [{ label, value: printed[key] }])),
            ...(page.cost === null ? [] : [{ label: "Cost", value: page.cost }]),
          ]}
        />
      )}
      {page.text !== null && <p>{page.text}</p>}
      {page.notes !== null && <p>{`Notes: ${page.notes}`}</p>}
      {status.kind === "built" ? (
        <>
          {status.level === "unlimited" && status.why !== undefined && (
            <p>
              <strong>At Unlimited: </strong>
              {status.why}
            </p>
          )}
          {status.rule !== undefined && (
            <p>
              <strong>Our rule: </strong>
              {status.rule}
            </p>
          )}
          {figures !== undefined && <FigureFields figures={figures} noCard={status.noCard} />}
          {status.ours !== undefined && (
            <p>
              <strong>What is ours: </strong>
              {status.ours}
            </p>
          )}
          {status.revised !== undefined && (
            <div className="ft-entry__revised">
              <p>
                <strong>{`Our balanced version, ${status.revised.name} (Fan-made): `}</strong>
                {status.revised.rule}
              </p>
              <FigureFields figures={status.revised.figures} />
              <p>{status.revised.ours}</p>
            </div>
          )}
        </>
      ) : status.kind === "rule" ? (
        <>
          <p>
            <strong>{`Built as a rule: ${status.name ?? ""} (Fan-made), in ${status.where ?? "the editor"}. `}</strong>
            {status.rule}
          </p>
          {status.ours !== undefined && (
            <p>
              <strong>What is ours: </strong>
              {status.ours}
            </p>
          )}
        </>
      ) : (
        <>
          {status.of !== undefined && (
            <p>
              <strong>The game's own: </strong>
              {status.of}
            </p>
          )}
          {status.why !== undefined && <p>{status.why}</p>}
        </>
      )}
      {page.armories.length > 0 && (
        <p>
          {"In the armories: "}
          {page.armories.map((armory, i) => (
            <span key={armory.id}>
              {i > 0 && ", "}
              <Link to={armoryAuthorHref(armory.id.replace(/^armory\//, ""))}>{armory.title}</Link>
            </span>
          ))}
        </p>
      )}
      <p className="ft-links">
        <a href={page.archive} target="_blank" rel="noreferrer">
          Saved page
        </a>
        {" · "}
        <span>{`Original address: ${page.original}`}</span>
      </p>
    </>
  );
}

function WeaponEntry({ page }: { page: Solaris7WeaponPage }) {
  return (
    <details className="ft-entry">
      <summary>
        <span className="ft-entry__name">{page.name ?? `Page ${String(page.id)}`}</span>
        {page.unit !== null && <span className="ft-entry__meta">{` ${page.unit}`}</span>}
      </summary>
      <div className="ft-entry__body">
        <WeaponBody page={page} />
      </div>
    </details>
  );
}

function WeaponList() {
  const [open, setOpen] = useState(false);
  const { data, problem, retry } = useDigest<readonly Solaris7WeaponPage[]>(open ? SOLARIS7_WEAPONS_DIGEST : undefined);
  return (
    <details
      className="ft-entry"
      onToggle={(event) => {
        if (event.currentTarget.open) setOpen(true);
      }}
    >
      <summary>
        <span className="ft-entry__name">Show the list</span>
      </summary>
      <div className="ft-entry__body">
        {data === undefined
          ? open && <DigestStatus what="the list" problem={problem} retry={retry} />
          : WEAPON_GROUPS.map((group) => {
              const pages = data.filter(group.pick);
              return (
                <section key={group.id} aria-label={group.title}>
                  <h3>{`${group.title} (${String(pages.length)})`}</h3>
                  <p>{group.blurb}</p>
                  {pages.map((page) => (
                    <WeaponEntry key={page.id} page={page} />
                  ))}
                </section>
              );
            })}
      </div>
    </details>
  );
}

export default function Solaris7Weapons() {
  return (
    <section aria-labelledby="ft-solaris7-weapons">
      <h2 id="ft-solaris7-weapons">{`Custom weaponry from the old site (${String(SOLARIS7_WEAPON_PAGES)})`}</h2>
      <p>
        {`Players posted their own weapons to the old site, each with its figures and a few lines of how it works. ${String(SOLARIS7_WEAPON_PAGES)} pages were saved; ${String(SOLARIS7_WEAPON_LOST)} kept only their reviews. The team has built ${String(SOLARIS7_WEAPON_BUILT)} of them so far, for 'Mechs, ProtoMechs, ships and fighters: they are offered at Fan-made, and the jokes and unbalanced ones at Unlimited, with Battle Value, price and an Alpha Strike row worked out by our own method from the nearest official weapon. The personal weapons, armor and gear are in the role-playing games' character builder. Each says what the designer printed and what is ours.`}
      </p>
      <WeaponList />
    </section>
  );
}
