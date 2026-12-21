// The old address of the armories' list: the armories are now on their owners' pages, listed with every other author on the Solaris7 page.
import { Navigate } from "react-router";
import { SOLARIS7_HOME } from "./archaeology";

export default function Solaris7ArmoriesPage() {
  return <Navigate replace to={`${SOLARIS7_HOME}#ft-authors`} />;
}
