// The fanzines, one row for each magazine. The search reads the contents lists too, so an author's name finds the magazines they wrote for.
import { ListPage } from "@salvage-rights/shared";
import { FAN_TRO_HOME } from "./archaeology";
import { FANZINE_ROWS } from "./fan-lists";
import "../classic.scss";
import "./fan-tro.scss";

export default function FanzinesPage() {
  return (
    <ListPage
      back={{ to: FAN_TRO_HOME, label: "Fan TROs" }}
      title="Fanzines"
      line="Magazines and anthologies made by BattleTech fans. None is OFFICIAL."
      searchLabel="Search by magazine, article or author"
      noun={["magazine", "magazines"]}
      rows={FANZINE_ROWS}
      about={<p>A magazine that is still online is read at its own page: we list what is in it and link to it, and we do not hand out copies.</p>}
    />
  );
}
