// The Alpha Strike Force Packs: pick a pack, read its cards as printed, and add its units and force to the device. The data is in
// data/as-packs.ts; rules/as-pack.ts turns a pack into units and a force.
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { AS_PACKS, AS_PACK_PUBLISHER } from "../../data/as-packs";
import type { AsPack } from "../../data/as-packs";
import { AS_FORMATIONS } from "../../data/as-formations";
import { citeFormation } from "../../rules/as-force";
import { packForce, packForceId, packSets, packSetName, packUnits } from "../../rules/as-pack";
import { printCard } from "../../rules/as-print";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED } from "../storage";
import { PagePart, PageTabs } from "../frame/PageTabs";
import AsCardFace from "./AsCardFace";
import { forceHref } from "./AsForces";
import { openAsStorage } from "./storage";
import type { AsStorage } from "./storage";

const HOME = "/battletech/alpha-strike/home";
const packHref = (id: string) => `/battletech/alpha-strike/packs?id=${encodeURIComponent(id)}`;

const SIDES: { side: AsPack["side"]; heading: string }[] = [
  { side: "is", heading: "Inner Sphere lances" },
  { side: "clan", heading: "Clan Stars" },
];

function PackList() {
  return (
    <>
      <p className="bt-hint">{`The cards of each Force Pack from ${AS_PACK_PUBLISHER}, with the figures as they are printed on the cards. Open a pack to see its cards and add its force.`}</p>
      <PageTabs label="Side">
      {SIDES.map(({ side, heading }) => (
        <PagePart key={side} id={side} name={heading}>
        <section className="bt-section" aria-labelledby={`as-packs-${side}`}>
          <h2 id={`as-packs-${side}`}>{heading}</h2>
          <ul className="bt-list bt-columns">
            {AS_PACKS.filter((p) => p.side === side).map((pack) => {
              const formation = AS_FORMATIONS.find((f) => f.id === pack.formation);
              return (
                <li key={pack.id} className="bt-row">
                  <span className="bt-row__text">
                    <strong>{pack.name}</strong>
                    <span className="bt-row__credit">{`${String(pack.cards.length)} cards${formation ? `, ${formation.name}` : ""}`}</span>
                  </span>
                  <span className="bt-row__actions">
                    <Link className="bt-button" aria-label={`Open ${pack.name}`} to={packHref(pack.id)}>
                      Open
                    </Link>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
        </PagePart>
      ))}
      </PageTabs>
    </>
  );
}

function PackView({ pack }: { pack: AsPack }) {
  const [storage, setStorage] = useState<AsStorage>();
  const [added, setAdded] = useState(false);
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");
  const units = packUnits(pack);
  const sets = packSets(pack);
  const formation = AS_FORMATIONS.find((f) => f.id === pack.formation);

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const s = await openAsStorage();
        const existing = await s.getForce(packForceId(pack));
        if (live) {
          setStorage(s);
          setAdded(existing !== undefined);
        }
      } catch {
        if (live) setProblem(STORAGE_READ_FAILED);
      }
    })();
    return () => {
      live = false;
    };
  }, [pack]);

  const add = async () => {
    if (!storage) return;
    try {
      for (const unit of units) if ((await storage.get(unit.id)) === undefined) await storage.save(unit);
      await storage.saveForce(packForce(pack));
      setProblem("");
      setAdded(true);
      setStatus(`${pack.name} is added to your forces.`);
    } catch {
      setStatus("");
      setProblem(STORAGE_WRITE_FAILED);
    }
  };

  return (
    <div className="sr-page">
      <p>
        <Link className="bt-back" to="/battletech/alpha-strike/packs">
          <span aria-hidden="true">&larr; </span>Force Packs
        </Link>
      </p>
      <h1>{pack.name}</h1>
      <p>{`${pack.product}, ${AS_PACK_PUBLISHER}. ${String(pack.cards.length)} cards.`}</p>
      <p>
        {formation
          ? `The pack name gives the ${formation.name} (${citeFormation(formation)}).`
          : "The pack name gives no formation type, so the force sets none."}
      </p>
      {sets.length > 1 && <p className="bt-hint">The pack prints more than one card of a chassis. The force holds the cards as sets, each in a group of its own, and you can mix cards between them.</p>}
      <p>
        {added ? (
          <Link className="bt-button" to={forceHref(packForceId(pack))}>
            Open the force
          </Link>
        ) : (
          <button type="button" className="bt-button" disabled={!storage} onClick={() => void add()}>
            Add this pack as a force
          </button>
        )}
      </p>
      <p role="status">{status}</p>
      {problem && (
        <p role="alert" className="bt-problem">
          {problem}
        </p>
      )}
      {pack.findings.length > 0 && (
        <section className="bt-section" aria-labelledby="as-pack-findings">
          <h2 id="as-pack-findings">Findings</h2>
          <ul>
            {pack.findings.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </section>
      )}
      {sets.map((set, n) => (
        <section key={n} className="as-sheet" aria-label={`Cards, ${packSetName(pack, n)}`}>
          <h2>{packSetName(pack, n)}</h2>
          <div className="as-sheet__cards">
            {set.map((index) => {
              const unit = units[index];
              return unit ? <AsCardFace key={unit.id} card={printCard(unit, 4)} /> : null;
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function AsPacksPage() {
  const [params] = useSearchParams();
  const id = params.get("id");
  const pack = AS_PACKS.find((p) => p.id === id);
  if (pack) return <PackView key={pack.id} pack={pack} />;
  return (
    <div className="sr-page">
      <p>
        <Link className="bt-back" to={HOME}>
          <span aria-hidden="true">&larr; </span>Alpha Strike
        </Link>
      </p>
      <h1>Alpha Strike Force Packs</h1>
      {id && <p role="alert">We have no pack with that name.</p>}
      <PackList />
    </div>
  );
}
