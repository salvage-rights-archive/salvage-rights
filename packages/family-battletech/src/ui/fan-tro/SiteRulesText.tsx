// The table rules of a fan site (data/site-rules.ts), in our words or copied whole from a site that is gone, with the credit first and a link to each page.
import type { SiteRules } from "../../data/site-rules";
import CopiedRules from "./CopiedRules";
import { RuleList } from "./HexapodRules";
import { translated } from "./translate";

export default function SiteRulesText({ site }: { site: SiteRules }) {
  const [first] = site.pages;
  const english = site.language === undefined || first === undefined ? undefined : translated(first[1]);
  return (
    <section className="ft-house-rule" aria-labelledby="ft-site-rules">
      <h2 id="ft-site-rules">{site.copy === undefined ? "The rules, in our words" : "The rules, word for word"}</h2>
      <p>
        <strong>{site.credit}</strong>
      </p>
      <p className="ft-links">
        {site.pages.map(([name, url]) => (
          <a key={url} className="bt-button bt-button--secondary" href={url} target="_blank" rel="noreferrer">
            {`${name}: original page`}
          </a>
        ))}
        {english !== undefined && (
          <a className="bt-button bt-button--secondary" href={english} target="_blank" rel="noreferrer">
            In English, by Google
          </a>
        )}
      </p>
      {site.copy === undefined ? <RuleList rules={site.rules} /> : <CopiedRules id={site.copy} />}
    </section>
  );
}
