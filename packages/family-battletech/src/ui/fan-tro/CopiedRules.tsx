// The rules of a site that is gone, word for word from the Dig Digests: its sections, small headings and tables.
import { DigestStatus, useDigest } from "@salvage-rights/shared";
import type { CopiedBlock, CopiedRulesDigest } from "../../data/gauss-bear-cards";
import { RuleTable } from "./Solaris7CampaignRules";

function Block({ block, caption }: { block: CopiedBlock; caption: string }) {
  if ("p" in block) return <p>{block.p}</p>;
  if ("h" in block) return <h4>{block.h}</h4>;
  return <RuleTable table={{ caption, head: block.head, rows: block.rows }} />;
}

export default function CopiedRules({ id }: { id: string }) {
  const { data, problem, retry } = useDigest<CopiedRulesDigest>(id);
  if (data === undefined) return <DigestStatus what="the rules" problem={problem} retry={retry} />;
  return (
    <>
      {data.sections.map(({ title, blocks }) => (
        <section key={title}>
          <h3>{title}</h3>
          {blocks.map((block) => (
            <Block key={JSON.stringify(block)} block={block} caption={"head" in block ? block.head.join(", ") : title} />
          ))}
        </section>
      ))}
      <h3>The short words of the card lists</h3>
      <dl className="ft-rules">
        {data.key.map(([short, meaning]) => (
          <div key={short}>
            <dt>{short}</dt>
            <dd>
              <p>{meaning}</p>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
