// One piece of personnel gear printed in a magazine. A fan-made one has its page among the fan equipment.
import { EntryPage } from "@salvage-rights/shared";
import { Navigate, useLocation, useSearchParams } from "react-router";
import { PagePart, PageTabs } from "../frame/PageTabs";
import { PERSONNEL_PAGE, gearHref } from "./archaeology";
import NotFound from "./NotFound";
import { RolePlayingFigures, fanPageOf, personnelItem } from "./personnel";
import "../classic.scss";
import "./fan-tro.scss";

const BACK = { to: PERSONNEL_PAGE, label: "Personnel gear" };

export default function PersonnelItemPage() {
  const [params] = useSearchParams();
  const { state } = useLocation() as { state: unknown };
  const item = personnelItem(params.get("id"));
  if (item === undefined) return <NotFound back={BACK} what="item" />;
  const page = fanPageOf(item.id);
  if (page !== undefined) return <Navigate to={gearHref(page)} replace state={state} />;
  return (
    <EntryPage back={BACK} title={item.name} by={`From ${item.cite.book}`} line={item.fan === true ? "Fan-made. Not OFFICIAL." : "Personal gear for the role-playing games."}>
      <PageTabs label="Figures for">
        <PagePart id="role-playing" name="Role-playing">
          <RolePlayingFigures item={item} />
        </PagePart>
        <PagePart id="board-game" name="Board game">
          <p>The app has no board game figures for it.</p>
        </PagePart>
      </PageTabs>
    </EntryPage>
  );
}
