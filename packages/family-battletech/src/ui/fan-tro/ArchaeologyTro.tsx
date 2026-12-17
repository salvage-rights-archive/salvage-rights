// The Archaeology-TRO tab: fan-made equipment recovered from dead BattleTech fan sites, kept under each site's name.
// The catalog rows are the same rows the editors offer; the site cards show the provenance for each site.
import { Fragment } from "react";
import { ARCHAEOLOGY_EQUIPMENT, ARCHAEOLOGY_SITES } from "../../data/archaeology-tro";
import type { ArchaeologyArmorMapping, ArchaeologySite } from "../../data/archaeology-tro";
import { SOLARIS7_BAYS, SOLARIS7_META } from "../../data/solaris7-bays";
import type { Solaris7Work } from "../../data/solaris7-bays";
import { expand } from "../../rules/catalog";
import type { EquipmentRow } from "../../rules/catalog";

const ROWS = expand(ARCHAEOLOGY_EQUIPMENT);
const ROW_BY_ID = new Map(ROWS.map((row) => [row.id, row]));

const KINDS: Readonly<Record<EquipmentRow["kind"], string>> = {
  weapon: "Weapon",
  ammunition: "Ammunition",
  "heat-sink": "Heat sink",
  "jump-jet": "Jump jet",
  other: "Other",
};

interface Field {
  readonly label: string;
  readonly value: string;
}

const amount = (value: number | string): string => (typeof value === "number" ? `${String(value)} t` : value);
const slotsText = (slots: number | string): string => (typeof slots === "number" ? `${String(slots)} ${slots === 1 ? "slot" : "slots"}` : slots);
const rulesLevelText = (row: EquipmentRow): string => (row.rulesLevel === "unlimited" ? "Unlimited (highest level)" : "Fan-made (custom)");

function Fields({ fields }: { fields: readonly Field[] }) {
  return (
    <dl className="ft-fields">
      {fields.map((field) => (
        <Fragment key={field.label}>
          <dt>{field.label}</dt>
          <dd>{field.value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}

function EquipmentEntry({ row }: { row: EquipmentRow }) {
  const fields: Field[] = [
    { label: "Kind", value: KINDS[row.kind] },
    { label: "Mass", value: amount(row.tons) },
    { label: "Critical slots", value: slotsText(row.slots) },
    { label: "Tech base", value: row.techBase === "clan" ? "Clan" : "Inner Sphere" },
    { label: "Rules level", value: rulesLevelText(row) },
  ];
  if (row.heat !== undefined) fields.push({ label: "Heat", value: String(row.heat) });
  if (row.damage !== undefined) fields.push({ label: "Damage", value: row.damage });
  if (row.range !== undefined) fields.push({ label: "Range", value: row.range.join("/") });
  if (row.shotsPerTon !== undefined) fields.push({ label: "Shots per ton", value: String(row.shotsPerTon) });
  fields.push({ label: "Source", value: row.cite.book });
  if (row.credit !== undefined) fields.push({ label: "Credit", value: row.credit });
  return (
    <details className="ft-entry">
      <summary>
        <span className="ft-entry__name">{row.name}</span>
        <span className="ft-entry__meta">{`${KINDS[row.kind]}, ${amount(row.tons)}, ${slotsText(row.slots)}, ${rulesLevelText(row)}`}</span>
      </summary>
      <div className="ft-entry__body">
        <Fields fields={fields} />
        {row.printedNote !== undefined && <p>{row.printedNote}</p>}
      </div>
    </details>
  );
}

function ArmorEntry({ armor }: { armor: ArchaeologyArmorMapping }) {
  return (
    <details className="ft-entry">
      <summary>
        <span className="ft-entry__name">{armor.sourceName}</span>
        <span className="ft-entry__meta">{`Armor type, maps to ${armor.catalogName}`}</span>
      </summary>
      <div className="ft-entry__body">
        <Fields
          fields={[
            { label: "Kind", value: "Armor type" },
            { label: "Human Sphere name", value: armor.sourceName },
            { label: "Catalog armor", value: `${armor.catalogName} (${armor.catalogId})` },
            { label: "Tech base", value: armor.techBase },
            { label: "Rules level", value: "Experimental (existing canon armor type)" },
            { label: "Source", value: "The Human Sphere technology page" },
          ]}
        />
        <p>{armor.note}</p>
      </div>
    </details>
  );
}

function SiteCard({ site }: { site: ArchaeologySite }) {
  const rows = site.itemIds.flatMap((id) => {
    const row = ROW_BY_ID.get(id);
    return row === undefined ? [] : [row];
  });
  const fields: Field[] = [
    { label: "Posted by", value: site.postedBy },
    { label: "Posted / dated", value: site.postedWhen },
    { label: "Archived", value: site.archivedWhen },
    { label: "Checked", value: site.checkedOn },
    { label: "Original URL", value: site.originalUrl },
    { label: "Archive URL", value: site.archiveUrl },
    { label: "What was gathered", value: site.gathered },
  ];
  if (site.excluded !== undefined) fields.push({ label: "Left out", value: site.excluded });
  fields.push({ label: "Rights", value: site.rights });
  return (
    <details className="ft-entry ft-site" open>
      <summary>
        <span className="ft-entry__name">{site.title}</span>
        <span className="ft-entry__meta">{site.meta}</span>
      </summary>
      <div className="ft-entry__body">
        <p className="ft-links">
          <a className="bt-button bt-button--secondary" href={site.originalUrl} target="_blank" rel="noreferrer">
            Original page
          </a>
          <a className="bt-button bt-button--secondary" href={site.archiveUrl} target="_blank" rel="noreferrer">
            Archive capture
          </a>
        </p>
        <Fields fields={fields} />
        {site.armor !== undefined && site.armor.length > 0 && (
          <>
            <h4 className="ft-kind">{`Catalog armor mappings (${String(site.armor.length)})`}</h4>
            <ul className="ft-entries">
              {site.armor.map((armor) => (
                <li key={armor.sourceName}>
                  <ArmorEntry armor={armor} />
                </li>
              ))}
            </ul>
          </>
        )}
        {rows.length > 0 && (
          <>
            <h4 className="ft-kind">{`Catalog rows (${String(rows.length)})`}</h4>
            <ul className="ft-entries">
              {rows.map((row) => (
                <li key={row.id}>
                  <EquipmentEntry row={row} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </details>
  );
}

function bayMeta(works: readonly Solaris7Work[]): string {
  const counts = new Map<string, number>();
  for (const work of works) {
    for (const kind of work.kinds) {
      counts.set(kind, (counts.get(kind) ?? 0) + 1);
    }
  }
  const top = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 3);
  return `${String(works.length)} ${works.length === 1 ? "work" : "works"} · ${top.map(([kind, count]) => `${kind} ${String(count)}`).join(" · ")}`;
}

function Solaris7WorkEntry({ work }: { work: Solaris7Work }) {
  return (
    <details className="ft-entry ft-bay-work">
      <summary>
        <span className="ft-entry__name">{work.title}</span>
        <span className="ft-entry__meta">
          {`${work.kinds.join(" · ")}${work.postedWhen === "" ? "" : ` · ${work.postedWhen}`}`}
        </span>
      </summary>
      <div className="ft-entry__body">
        <p>{work.summary}</p>
        <Fields
          fields={[
            { label: "Kinds", value: work.kinds.join(", ") },
            { label: "Posted", value: work.postedWhen === "" ? "Unknown" : work.postedWhen },
            { label: "Posts", value: String(work.posts) },
            { label: "Contributors", value: work.contributors.length === 0 ? "None" : work.contributors.join(", ") },
            { label: "Original URL", value: work.originalUrl },
            { label: "Archive file", value: `archive/dead-sites/pages/solaris7/${work.archiveFile}` },
          ]}
        />
        <p className="ft-links">
          <a className="bt-button bt-button--secondary" href={work.originalUrl} target="_blank" rel="noreferrer">
            Original thread
          </a>
        </p>
      </div>
    </details>
  );
}

function Solaris7Section() {
  const workCount = SOLARIS7_BAYS.reduce((total, bay) => total + bay.works.length, 0);
  return (
    <details className="ft-entry ft-site ft-solaris7">
      <summary>
        <span className="ft-entry__name">{SOLARIS7_META.title}</span>
        <span className="ft-entry__meta">
          {`Dead site · ${String(SOLARIS7_BAYS.length)} author bays · ${String(workCount)} works`}
        </span>
      </summary>
      <div className="ft-entry__body">
        <p className="ft-links">
          <a className="bt-button bt-button--secondary" href={SOLARIS7_META.url} target="_blank" rel="noreferrer">
            Original domain
          </a>
        </p>
        <Fields
          fields={[
            { label: "Status", value: SOLARIS7_META.status },
            { label: "Checked", value: SOLARIS7_META.checkedOn },
            { label: "Archived", value: SOLARIS7_META.archivedOn },
            { label: "Original URL", value: SOLARIS7_META.url },
            {
              label: "What was gathered",
              value: `${String(workCount)} fan works by ${String(SOLARIS7_BAYS.length)} authors from the surviving forum, plus the old armory and unit indexes.`,
            },
            { label: "Rights", value: SOLARIS7_META.rights },
          ]}
        />
        <p>{SOLARIS7_META.note}</p>
        <h4 className="ft-kind">{`Author bays (${String(SOLARIS7_BAYS.length)})`}</h4>
        <ul className="ft-bays">
          {SOLARIS7_BAYS.map((bay) => (
            <li key={bay.author}>
              <details className="ft-entry ft-bay">
                <summary>
                  <span className="ft-entry__name">{bay.author}</span>
                  <span className="ft-entry__meta">{bayMeta(bay.works)}</span>
                </summary>
                <div className="ft-entry__body">
                  <ul className="ft-entries">
                    {bay.works.map((work) => (
                      <li key={work.id}>
                        <Solaris7WorkEntry work={work} />
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}

export default function ArchaeologyTro() {
  const workCount = SOLARIS7_BAYS.reduce((total, bay) => total + bay.works.length, 0);
  return (
    <div className="ft-publisher">
      <p>
        Equipment and armor names recovered from dead BattleTech fan sites. The catalog rows are Fan-made (custom), except
        the Ultra PPC, which is Unlimited (the highest level) because it is a 50-damage, range-75 area weapon built as a
        joke. The two Human Sphere armor names map to canon armor types already in the catalog; Solaris7 is listed as a
        dead site with author bays for the works saved from its forum.
      </p>
      <p className="bt-hint">
        Archived for provenance. Reuse permission was not granted by these sites; the rules, designs and text remain
        their authors'. Each site subcard lists who posted the material, when it was posted or captured, the original
        and archive links, what was gathered and what was left out. The Solaris7 subtile opens to {String(SOLARIS7_BAYS.length)}{" "}
        author bays with {String(workCount)} saved works.
      </p>
      <ul className="ft-entries">
        {ARCHAEOLOGY_SITES.map((site) => (
          <li key={site.id}>
            <SiteCard site={site} />
          </li>
        ))}
      </ul>
      <Solaris7Section />
    </div>
  );
}
