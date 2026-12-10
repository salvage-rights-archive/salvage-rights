// The building pages' way out when a saved record cannot be shown (see ../UnitBoundary.tsx).
import type { ReactNode } from "react";
import UnitBoundary from "../UnitBoundary";
import { BUILDING_HOME } from "./routes";
import { openBuildingStorage } from "./storage";

export default function BuildingBoundary({ id, children }: { id: string; children: ReactNode }) {
  return (
    <UnitBoundary id={id} unit="gun emplacement" home={BUILDING_HOME} open={openBuildingStorage}>
      {children}
    </UnitBoundary>
  );
}
