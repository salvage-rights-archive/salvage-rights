// Personnel gear, from the role-playing side: personal weapons, armor and gear, fan-made or printed in a magazine.
import { PERSONNEL_PAGE } from "./archaeology";
import BrowsePage from "./BrowsePage";
import { GEAR_GROUPS } from "./gear-homes";
import { PERSONNEL_ROWS } from "./personnel";

const GROUPS = GEAR_GROUPS.filter((group) => group.name === "Personnel gear");
const STANDINGS = ["Fan-made", "Printed in a magazine"].map((value) => ({ value, name: value }));

export default function PersonnelGearPage() {
  return (
    <BrowsePage
      title="Personnel gear"
      page={PERSONNEL_PAGE}
      rows={PERSONNEL_ROWS}
      groups={GROUPS}
      noun={["item", "items"]}
      searchLabel="Search by name or what it does"
      filter={{ param: "from", label: "Made by", all: "Fans or a magazine", options: STANDINGS, of: (row) => row.values?.["standing"]?.[0] ?? "" }}
      modes={["type", "source"]}
      about={<p>What infantry, pilots and crews carry and wear. The fan-made items are on the Fan equipment page too, and both lists open the same page. The gear each role-playing book prints itself is in that book&apos;s character builder.</p>}
    />
  );
}
