import { Route, Routes } from "react-router";
import { HOST_A_TABLE_PATH, RIGHTS_PATH, STORED_PATH, hasSharedTable, keepsFanArchive } from "@salvage-rights/shared";
import type { FamilyManifest, ModuleDescription } from "@salvage-rights/shared";
import { About } from "./pages/About";
import { FamilyRoutePage } from "./pages/FamilyRoutePage";
import { Images } from "./pages/Images";
import { HostATable } from "./pages/HostATable";
import { Landing } from "./pages/Landing";
import { NotFound } from "./pages/NotFound";
import { Rights } from "./pages/Rights";
import { SettingsPage } from "./pages/Settings";
import { Stored } from "./pages/Stored";

export function AppRoutes({ families, editionId, modules }: { families: FamilyManifest[]; editionId: string; modules?: ModuleDescription[] }) {
  return (
    <Routes>
      <Route path="/" element={<Landing families={families} />} />
      <Route path="/about" element={<About families={families} editionId={editionId} />} />
      <Route path="/about/images" element={<Images families={families} />} />
      {/* Only a build with a shared table has a table server to talk about; elsewhere this address is the not-found page. */}
      {hasSharedTable(families) && <Route path={HOST_A_TABLE_PATH} element={<HostATable />} />}
      {/* Only a build that keeps old fan sites holds other people's names and work. */}
      {keepsFanArchive(families) && <Route path={RIGHTS_PATH} element={<Rights />} />}
      {keepsFanArchive(families) && <Route path={STORED_PATH} element={<Stored />} />}
      <Route path="/settings" element={<SettingsPage families={families} modules={modules} />} />
      <Route path="/:family/*" element={<FamilyRoutePage families={families} />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
