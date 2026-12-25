// One star system of the fans: its star, then each planet, moon, belt and station in it, with its write-up and the players' armories that stood on it.
import { DigestStatus, EntryPage } from "@salvage-rights/shared";
import { Link, useSearchParams } from "react-router";
import type { FanBody, FanSystem } from "../../data/fan-planets";
import { PLANETS_PAGE } from "./archaeology";
import { Fields } from "./ArchaeologyEntries";
import { bodyType, inOrder, systemMeta, useSystems } from "./fan-planets";
import NotFound from "./NotFound";
import { armoryAuthorHref } from "./solaris7-authors";
import "../classic.scss";
import "./fan-tro.scss";

const BACK = { to: PLANETS_PAGE, label: "Fan planets" };

const place = (value: number, plus: string, minus: string): string => `${String(Math.abs(value))} light years to ${value < 0 ? minus : plus}`;

function sourceText({ kind, words, maker }: FanSystem): string {
  if (kind === "lost") return "The old Solaris7 site is gone, and this page of it was never saved. If you have it, tell us.";
  if (kind === "official") return "The old Solaris7 site is gone. The armories are from its page of this world. Its description of the world came from the published books, so we link the saved page and copy none of it.";
  return `This system is the work of ${maker}. The site is no longer online. ${words === "ours" ? "The wording here is ours, and the link opens a saved copy of the page." : "The text is as its maker wrote it, and the link opens a saved copy of the page."}`;
}

function Body({ body, id }: { body: FanBody; id: string }) {
  const { name, official, facts = [], text = [], armories = [] } = body;
  return (
    <section className="ft-panel" aria-labelledby={id}>
      <h3 id={id}>{name}</h3>
      <p className="ft-entry__meta">{`${bodyType(body)}${official === true ? " · official" : ""}`}</p>
      {text.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {facts.length > 0 && <Fields fields={facts.map(([label, value]) => ({ label, value }))} />}
      {armories.length > 0 && (
        <>
          <h4>Armories of the players</h4>
          <ul>
            {armories.map(({ name: armory, by, key }, i) => (
              <li key={key ?? `${armory} ${String(i)}`}>
                {key === undefined ? armory : <Link to={armoryAuthorHref(key)}>{armory}</Link>}
                {by !== undefined && `, by ${by}`}
              </li>
            ))}
          </ul>
          <p>{armories.some((one) => one.key !== undefined) ? "A linked armory opens with its designs. Of any other, only the name was saved." : "Only the names of these armories were saved."}</p>
        </>
      )}
    </section>
  );
}

export default function StarSystemPage() {
  const [params] = useSearchParams();
  const { data, problem, retry } = useSystems();
  if (data === undefined) {
    return (
      <EntryPage back={BACK} title="Star system" line="A star system of the fans.">
        <DigestStatus what="the star system" problem={problem} retry={retry} />
      </EntryPage>
    );
  }
  const system = data.find((one) => one.id === params.get("id"));
  if (system === undefined) return <NotFound back={BACK} what="star system" />;
  const { id, name, at, guess, star, facts = [], text = [], bodies = [], read } = system;
  const fields = [
    ...(star === undefined ? [] : [{ label: "Star", value: star }]),
    ...facts.map(([label, value]) => ({ label, value })),
    ...(guess !== undefined ? [{ label: "Place", value: `${guess} The exact spot on the map is our guess.` }] : at === undefined || (at[0] === 0 && at[1] === 0) ? [] : [{ label: "Place", value: `${place(at[0], "spinward", "anti-spinward")} and ${place(at[1], "coreward", "rimward")} of Terra` }]),
  ];
  return (
    <EntryPage
      back={BACK}
      title={name}
      line={systemMeta(system)}
      {...(at === undefined
        ? {}
        : {
            actions: (
              <Link className="bt-button" to={`${PLANETS_PAGE}?at=${encodeURIComponent(id)}`}>
                Show it on the star map
              </Link>
            ),
          })}
      source={
        <>
          <p>{sourceText(system)}</p>
          {read !== undefined && (
            <p className="ft-links">
              <a className="bt-button bt-button--secondary" href={read} target="_blank" rel="noreferrer">
                Saved copy of the page
              </a>
            </p>
          )}
        </>
      }
    >
      {(fields.length > 0 || text.length > 0) && (
        <section className="ft-panel" aria-labelledby="ft-system">
          <h2 id="ft-system">The system</h2>
          {text.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {fields.length > 0 && <Fields fields={fields} />}
        </section>
      )}
      {bodies.length > 0 && (
        <>
          <h2>In this system</h2>
          {inOrder(bodies).map((body, i) => (
            <Body key={`${body.name} ${String(i)}`} body={body} id={`ft-body-${String(i)}`} />
          ))}
        </>
      )}
    </EntryPage>
  );
}
