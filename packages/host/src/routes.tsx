import { Route, Routes } from "react-router";
import { HOST_A_TABLE_PATH } from "@salvage-rights/shared";
import type { FamilyManifest } from "@salvage-rights/shared";
import { About } from "./pages/About";
import { FamilyRoutePage } from "./pages/FamilyRoutePage";
import { HostATable } from "./pages/HostATable";
import { Landing } from "./pages/Landing";
import { NotFound } from "./pages/NotFound";
import { SettingsPage } from "./pages/Settings";

export function AppRoutes({ families, editionId }: { families: FamilyManifest[]; editionId: string }) {
  return (
    <Routes>
      <Route path="/" element={<Landing families={families} />} />
      <Route path="/about" element={<About families={families} editionId={editionId} />} />
      <Route path={HOST_A_TABLE_PATH} element={<HostATable />} />
      <Route path="/settings" element={<SettingsPage families={families} />} />
      <Route path="/:family/*" element={<FamilyRoutePage families={families} />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
