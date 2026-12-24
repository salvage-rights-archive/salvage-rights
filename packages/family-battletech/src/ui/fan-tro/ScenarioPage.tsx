// One battle from a fan site that is still online, in our words (data/site-scenarios.ts), with the link to its page.
import { EntryPage } from "@salvage-rights/shared";
import { Link, useSearchParams } from "react-router";
import { SITE_SCENARIOS } from "../../data/site-scenarios";
import { SCENARIOS_PAGE, siteHref } from "./archaeology";
import { RuleList } from "./HexapodRules";
import NotFound from "./NotFound";
import { translated } from "./translate";
import "../classic.scss";
import "./fan-tro.scss";

const BACK = { to: SCENARIOS_PAGE, label: "Fan scenarios" };

export default function ScenarioPage() {
  const [params] = useSearchParams();
  const scenario = SITE_SCENARIOS.find((one) => one.id === params.get("id"));
  if (scenario === undefined) return <NotFound back={BACK} what="scenario" />;
  const { site, maker, name, line, url, language, pages, parts, ours } = scenario;
  const english = language === undefined ? undefined : translated(url);
  return (
    <EntryPage
      back={BACK}
      title={name}
      by={<Link to={siteHref(site)}>{`From ${maker}`}</Link>}
      line={line}
      source={
        <>
          <p>The site is still online, so the wording here is ours. Its page has the story and any pictures.</p>
          <p className="ft-links">
            <a className="bt-button bt-button--secondary" href={url} target="_blank" rel="noreferrer">
              {language === undefined ? "Original page" : `Original page, in ${language}`}
            </a>
            {english !== undefined && (
              <a className="bt-button bt-button--secondary" href={english} target="_blank" rel="noreferrer">
                In English, by Google
              </a>
            )}
          </p>
          {pages !== undefined && (
            <p className="ft-links">
              {pages.map(([title, address]) => (
                <a key={address} className="bt-button bt-button--secondary" href={address} target="_blank" rel="noreferrer">
                  {`${title}: its page`}
                </a>
              ))}
            </p>
          )}
        </>
      }
    >
      <section className="ft-house-rule" aria-labelledby="ft-scenario">
        <h2 id="ft-scenario">The battle</h2>
        <RuleList rules={parts.map(([title, text]) => ({ letter: "", title, text }))} />
        {ours !== undefined && <p>{`Our note: ${ours}`}</p>}
      </section>
    </EntryPage>
  );
}
