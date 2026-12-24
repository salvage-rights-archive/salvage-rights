// The table rules of a site that is still online, in our words (data/site-rules.ts), with the credit first and a link to each page.
import type { SiteRules } from "../../data/site-rules";
import { RuleList } from "./HexapodRules";

export default function SiteRulesText({ site }: { site: SiteRules }) {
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
      </p>
      <RuleList rules={site.rules} />
    </section>
  );
}
