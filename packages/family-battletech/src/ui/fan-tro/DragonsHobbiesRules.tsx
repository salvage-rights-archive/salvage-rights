// The table rules of the Dragon's Hobbies site in our words (data/dragons-hobbies.ts), with the credit first and a link to each page.
import { DRAGONS_HOBBIES_RULES, DRAGONS_HOBBIES_RULES_CREDIT, DRAGONS_HOBBIES_RULE_PAGES } from "../../data/dragons-hobbies";
import { RuleList } from "./HexapodRules";

export default function DragonsHobbiesRules() {
  return (
    <section className="ft-house-rule" aria-labelledby="ft-dragons-rules">
      <h2 id="ft-dragons-rules">The rules, in our words</h2>
      <p>
        <strong>{DRAGONS_HOBBIES_RULES_CREDIT}</strong>
      </p>
      <p className="ft-links">
        {DRAGONS_HOBBIES_RULE_PAGES.map(([name, url]) => (
          <a key={url} className="bt-button bt-button--secondary" href={url} target="_blank" rel="noreferrer">
            {`${name}: original page`}
          </a>
        ))}
      </p>
      <RuleList rules={DRAGONS_HOBBIES_RULES} />
    </section>
  );
}
