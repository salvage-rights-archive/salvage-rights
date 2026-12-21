// The old address of one armory: armories are now sections of their owner's page, so the address opens that page at the armory.
import { Link, Navigate, useSearchParams } from "react-router";
import { SOLARIS7_HOME } from "./archaeology";
import { armoryAnchor, authorHref, authorOfArmory } from "./solaris7-authors";
import "../classic.scss";
import "./fan-tro.scss";

export default function Solaris7ArmoryPage() {
  const [params] = useSearchParams();
  const key = params.get("id");
  const author = authorOfArmory(key);
  if (author === undefined || key === null) {
    return (
      <div className="sr-page ft-page">
        <Link className="bt-back" to={SOLARIS7_HOME}>
          <span aria-hidden="true">&larr; </span>Solaris7 authors
        </Link>
        <h1>Armory not found</h1>
        <p>This armory is not in the list. The Solaris7 page lists every author and the armories they kept.</p>
      </div>
    );
  }
  return <Navigate replace to={`${authorHref(author.name)}#${armoryAnchor(key)}`} />;
}
