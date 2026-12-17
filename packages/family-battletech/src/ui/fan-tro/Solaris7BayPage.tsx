// One author's bay from Solaris7: that author's space, with every work of theirs saved from the forum.
import { Link, useSearchParams } from "react-router";
import { SOLARIS7_HOME, bayBuilt, bayByAuthor, bayMeta } from "./archaeology";
import { Solaris7WorkEntry } from "./ArchaeologyEntries";
import { BayEmblem } from "./ArchaeologyTiles";
import "../classic.scss";
import "./fan-tro.scss";

export default function Solaris7BayPage() {
  const [params] = useSearchParams();
  const bay = bayByAuthor(params.get("author"));
  const back = (
    <Link className="bt-back" to={SOLARIS7_HOME}>
      <span aria-hidden="true">&larr; </span>Solaris7 author bays
    </Link>
  );
  if (bay === undefined) {
    return (
      <div className="sr-page ft-page">
        {back}
        <h1>Bay not found</h1>
        <p>Solaris7 has no author bay at this address. The Solaris7 page lists every bay.</p>
      </div>
    );
  }
  return (
    <div className="sr-page ft-page">
      {back}
      <div className="ft-banner">
        <BayEmblem author={bay.author} built={bayBuilt(bay)} />
        <div>
          <h1>{bay.author}</h1>
          <p className="ft-banner__meta">{bayMeta(bay.works)}</p>
        </div>
      </div>
      <section aria-labelledby="ft-bay-works">
        <h2 id="ft-bay-works">{`Works (${String(bay.works.length)})`}</h2>
        <ul className="ft-entries">
          {bay.works.map((work) => (
            <li key={work.id}>
              <Solaris7WorkEntry work={work} author={bay.author} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
