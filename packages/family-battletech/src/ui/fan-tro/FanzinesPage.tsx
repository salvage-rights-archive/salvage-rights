// The fanzines, one row for each magazine. The search reads the contents lists too, so an author's name finds the magazines they wrote for.
import { ListPage, filterOptions } from "@salvage-rights/shared";
import { FAN_TRO_HOME } from "./archaeology";
import { ALL_ONLINE, FANZINE_ROWS, NOT_ONLINE, SOME_ONLINE } from "./fan-lists";
import "../classic.scss";
import "./fan-tro.scss";

export default function FanzinesPage() {
  return (
    <ListPage
      back={{ to: FAN_TRO_HOME, label: "Fan TROs" }}
      title="Fanzines"
      line="Magazines and club papers made by BattleTech fans. None is an OFFICIAL source."
      searchLabel="Search by magazine, article or author"
      noun={["magazine", "magazines"]}
      rows={FANZINE_ROWS}
      filters={[
        { id: "language", label: "Language", all: "All languages", options: filterOptions(FANZINE_ROWS, "language") },
        { id: "online", label: "Where", all: "Online or not", options: filterOptions(FANZINE_ROWS, "online", [ALL_ONLINE, SOME_ONLINE, NOT_ONLINE]) },
      ]}
      about={
        <p>
          These are all the fan magazines we know of and hold. One that is online is read there: at its makers' page where there is one, else at an archive such as Sarna.net. Where we found no copy online we say so. We do not hand out
          ours. Magazines that companies sold are not here. Books of stories are under Fiction.
        </p>
      }
    />
  );
}
