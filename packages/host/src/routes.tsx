import { Route, Routes } from "react-router";
import type { PlacedGame } from "@salvage-rights/shared";
import { About } from "./pages/About";
import { Images } from "./pages/Images";
import { Landing } from "./pages/Landing";
import { Modules } from "./pages/Modules";
import { NotFound } from "./pages/NotFound";
import { OldPage } from "./pages/OldPage";
import { SettingsPage } from "./pages/Settings";

export function AppRoutes({ modules }: { modules: PlacedGame[] }) {
  return (
    <Routes>
      <Route path="/" element={<Landing modules={modules} />} />
      <Route path="/modules" element={<Modules modules={modules} />} />
      <Route path="/about" element={<About modules={modules} />} />
      <Route path="/about/images" element={<Images modules={modules} />} />
      <Route path="/settings" element={<SettingsPage modules={modules} />} />
      {modules.flatMap((game) =>
        (game.oldPages ?? []).map(({ from, to }) => <Route key={from} path={`/${from}`} element={<OldPage to={`${game.base}${to}`} />} />),
      )}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
