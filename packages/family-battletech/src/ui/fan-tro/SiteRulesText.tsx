// The table rules of a site that is still online, in our words (data/site-rules.ts), with the credit first and a link to each page.
import type { SiteRules } from "../../data/site-rules";
import { RuleList } from "./HexapodRules";
import { translated } from "./translate";

export default function SiteRulesText({ site }: { site: SiteRules }) {
  const [first] = site.pages;
  const english = site.language === undefined || first === undefined ? undefined : translated(first[1]);
  return (
    <section className="ft-house-rule" aria-labelledby="ft-site-rules">
      <h2 id="ft-site-rules">The rules, in our words</h2>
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
      <RuleList rules={site.rules} />
    </section>
  );
}
