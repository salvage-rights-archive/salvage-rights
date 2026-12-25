// The two campaign games of the old Solaris7 site in our words (data/solaris7-campaigns.ts), with the credit first and a link to each saved article.
import { ARMOURY_RPG, STABLES_RPG } from "../../data/solaris7-campaigns";
import type { CampaignGame, CampaignTable } from "../../data/solaris7-campaigns";

export function RuleTable({ table }: { table: CampaignTable }) {
  return (
    <div className="bt-compare__scroll" tabIndex={0} role="region" aria-label={table.caption}>
      <table>
        <caption>{table.caption}</caption>
        <thead>
          <tr>
            {table.head.map((name) => (
              <th key={name} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map(([first, ...rest]) => (
            <tr key={first}>
              <th scope="row">{first}</th>
              {rest.map((cell, i) => (
                <td key={table.head[i + 1]}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Game({ game }: { game: CampaignGame }) {
  return (
    <section className="ft-house-rule" aria-label="The rules, in our words">
      <p>
        <strong>{game.credit}</strong>
      </p>
      <p className="ft-links">
        {game.pages.map(([name, url]) => (
          <a key={url} className="bt-button bt-button--secondary" href={url} target="_blank" rel="noreferrer">
            {`${name}: saved page`}
          </a>
        ))}
      </p>
      {game.parts.map((part) => (
        <section key={part.title} aria-label={part.title}>
          <h2>{part.title}</h2>
          {part.text.map((text) => (
            <p key={text}>{text}</p>
          ))}
          {part.table !== undefined && <RuleTable table={part.table} />}
          {part.ours !== undefined && <p className="ft-rules__ours">{`Our part: ${part.ours}`}</p>}
        </section>
      ))}
    </section>
  );
}

export const ArmouryRpgRules = () => <Game game={ARMOURY_RPG} />;
export const StablesRpgRules = () => <Game game={STABLES_RPG} />;
