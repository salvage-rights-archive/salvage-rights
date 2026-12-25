// One chassis: its model to choose, the ways to open it, what its maker told of it, and where it came from.
import { DigestStatus, EntryPage, useDigest } from "@salvage-rights/shared";
import type { ReactNode } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { DRAGONS_TEETH, DRAGONS_TEETH_DIGEST } from "../../data/dragons-teeth-ships";
import { SALVAGE_RIGHTS_PUBLISHER } from "../../data/fan-tro";
import { HENDERSON, HENDERSON_DIGEST } from "../../data/henderson";
import { PLEIADES_AERO } from "../../data/pleiades-aero";
import { PLEIADES_DESIGNS, pleiadesDesignId } from "../../data/pleiades-designs";
import { PLEIADES_SUITS } from "../../data/pleiades-suits";
import { TEAM_SAMPLES } from "../../data/team-samples";
import { FAN_UNITS_PAGE, ruleHref } from "./archaeology";
import { UnitLinks } from "./ChassisList";
import { UNIT_ROWS } from "./fan-lists";
import { UNKNOWN_DESIGNER, choiceWord, designerOf, entryName, optionLabel } from "./fan-units";
import type { FanUnit, PleiadesAnySpec } from "./fan-units";
import ModelPicker from "./ModelPicker";
import NotFound from "./NotFound";
import { PleiadesDesign, PleiadesSource, WithPosts, pleiadesLine } from "./PleiadesParts";
import { TeamUnit } from "./TeamParts";
import { wiringWords } from "./WiringMark";
import "../classic.scss";
import "./fan-tro.scss";

const PLEIADES_SPECS = new Map<string, PleiadesAnySpec>([...PLEIADES_DESIGNS, ...PLEIADES_SUITS, ...PLEIADES_AERO].map((spec) => [pleiadesDesignId(spec), spec]));
const BACK = { to: FAN_UNITS_PAGE, label: "Fan units" };

/** The sites that are gone and whose pages told stories: the digest of each, by its maker. */
const STORIES = new Map([[DRAGONS_TEETH.maker, DRAGONS_TEETH_DIGEST], [HENDERSON.maker, HENDERSON_DIGEST]]);

/** What the pages of a site that is gone tell of its units, by unit id: the words of its maker. */
interface SiteStories {
  readonly units: Readonly<Record<string, Readonly<Partial<Record<"overview" | "capabilities" | "deployment" | "variants", string>>>>>;
}
const PARTS = [["overview", "Its story"], ["capabilities", "Capabilities"], ["deployment", "Deployment"], ["variants", "Variants"]] as const;

function SiteStory({ id, by, digest }: { id: string; by: string; digest: string }) {
  const { data, problem, retry } = useDigest<SiteStories>(digest);
  if (data === undefined) return <DigestStatus what="its story" problem={problem} retry={retry} />;
  const story = data.units[id];
  if (story === undefined) return null;
  return (
    <>
      {PARTS.map(([part, title]) =>
        story[part] === undefined ? null : (
          <section key={part}>
            <h2>{title}</h2>
            {story[part].split("\n\n").map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ),
      )}
      <p className="ft-entry__meta">{`Written by ${by}, word for word.`}</p>
    </>
  );
}

interface Told {
  readonly line?: string;
  readonly content?: ReactNode;
  readonly source: ReactNode;
}

/** What the page of a unit holds beyond its links, by who made it. */
function told(unit: FanUnit, models: readonly FanUnit[], name: string): Told {
  // An Omni's base has no spec of its own: its first configuration tells of the chassis.
  const first = unit.omni === undefined ? unit : (models.find((one) => one.omni === unit.omni && one.base !== true) ?? unit);
  const base = unit.base === true;
  const spec = PLEIADES_SPECS.get(base ? first.id : unit.id);
  if (spec !== undefined) {
    const whole = unit.omni === undefined ? undefined : name;
    return {
      ...(base ? {} : { line: pleiadesLine(spec) }),
      content: <WithPosts>{(posts) => <PleiadesDesign spec={spec} first={PLEIADES_SPECS.get(first.id) ?? spec} base={base} whole={whole} posts={posts} />}</WithPosts>,
      source: <PleiadesSource name={whole ?? spec.name} book={spec.book} />,
    };
  }
  const sample = TEAM_SAMPLES.find((one) => one.id === unit.id);
  const own = SALVAGE_RIGHTS_PUBLISHER.units.find((one) => one.id === sample?.unitId);
  if (own !== undefined) {
    const type = SALVAGE_RIGHTS_PUBLISHER.classes.find((one) => one.id === own.classId);
    return {
      line: own.line,
      content: <TeamUnit unit={own} />,
      source: (
        <>
          <p>{SALVAGE_RIGHTS_PUBLISHER.licence}</p>
          <p className="ft-links">
            {type !== undefined && (
              <Link className="bt-button bt-button--secondary" to={ruleHref(type.id)}>
                {`${type.name}: fluff and rules`}
              </Link>
            )}
            {own.idea !== undefined && (
              <a className="bt-button bt-button--secondary" href={own.idea.url} target="_blank" rel="noreferrer">
                {`The original ${own.idea.original} (archived)`}
              </a>
            )}
          </p>
        </>
      ),
    };
  }
  if (unit.origin !== undefined) {
    const stories = STORIES.get(unit.maker);
    return {
      ...(stories === undefined ? {} : { content: <SiteStory id={unit.id} by={unit.by ?? unit.maker} digest={stories} /> }),
      source: (
        <>
          <p>{unit.gone === true ? "Its site is gone from the web. We built it from the figures its page printed; the Internet Archive has a copy." : "Its page is still online, with its story and pictures: read those there. We built it from the figures printed there."}</p>
          <p className="ft-links">
            <a className="bt-button bt-button--secondary" href={unit.origin} target="_blank" rel="noreferrer">
              {unit.gone === true ? "Saved copy of its page" : "Original page"}
            </a>
            <Link className="bt-button bt-button--secondary" to={unit.about}>
              {`${unit.maker}: all its work`}
            </Link>
          </p>
        </>
      ),
    };
  }
  return {
    source: (
      <>
        <p>Dug out of a site that is gone. Its maker&apos;s page has what was saved, the original address and the archived copy.</p>
        {unit.also !== undefined && <p>{`The same design is in the ${unit.also.maker}, which is still online.`}</p>}
        <p className="ft-links">
          <Link className="bt-button bt-button--secondary" to={unit.about}>
            {unit.by === undefined ? unit.maker : `${unit.by}: everything saved`}
          </Link>
          {unit.also !== undefined && (
            <a className="bt-button bt-button--secondary" href={unit.also.page} target="_blank" rel="noreferrer">
              {`Its page in the ${unit.also.maker}`}
            </a>
          )}
        </p>
      </>
    ),
  };
}

export default function UnitPage() {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation() as { state: unknown };
  const id = params.get("id");
  const group = UNIT_ROWS.find((row) => row.group.models.some((unit) => unit.id === id))?.group;
  const unit = group?.models.find((one) => one.id === id);
  if (group === undefined || unit === undefined) return <NotFound back={BACK} what="unit" />;
  const designer = designerOf(unit);
  const name = entryName(group);
  const { line = `${group.type}, ${group.mass}`, content, source } = told(unit, group.models, name);
  return (
    <EntryPage
      back={BACK}
      title={name}
      by={
        <>
          {designer === UNKNOWN_DESIGNER ? "Found at " : "By "}
          <Link to={unit.about}>{unit.maker}</Link>
          {unit.also !== undefined && (
            <>
              {" and "}
              <Link to={unit.also.about}>{unit.also.maker}</Link>
            </>
          )}
          {designer !== undefined && `. Designer: ${designer}`}
        </>
      }
      line={line}
      actions={
        <>
          {group.models.length > 1 && (
            <ModelPicker
              chassis={group.chassis}
              word={choiceWord(group)}
              options={group.models.map((one) => ({ id: one.id, label: optionLabel(one, group) }))}
              value={unit.id}
              onChange={(next) => {
                setParams({ id: next }, { replace: true, state });
              }}
            />
          )}
          <UnitLinks unit={unit} />
        </>
      }
      source={source}
    >
      <p className="ft-entry__meta">{wiringWords(unit.wiring)}</p>
      {content}
    </EntryPage>
  );
}
