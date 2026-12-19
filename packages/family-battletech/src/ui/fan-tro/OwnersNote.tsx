// The line to the people whose bays, armories and sites we keep, on every page that shows their work.
import { Link } from "react-router";
import { RIGHTS_PATH } from "@salvage-rights/shared";

export function OwnersNote() {
  return (
    <p className="ft-entry__meta">
      Was this yours? If you want your name removed or hidden further, or your words replaced with ours, we will do it.{" "}
      <Link to={RIGHTS_PATH}>Names, privacy and copyright</Link>
    </p>
  );
}
