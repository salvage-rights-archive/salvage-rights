import { beforeAll, describe, expect, it } from "vitest";
import type { AeroRecord } from "./aero";
import { checkAero } from "./aero-checks";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import { teamSampleRecordOf } from "./team-samples";
import { transformModes, vehicleModes } from "./transform-modes";
import type { VehicleRecord } from "./vehicle/vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const mech = (id: string, edition: string): MechRecord => teamSampleRecordOf(id, edition, catalog) as MechRecord;
const titles = (modes: NonNullable<ReturnType<typeof transformModes>>): string[] => modes.tables.map((t) => t.title);

describe("a transformable unit's one record sheet", () => {
  it("prints the Ravelin's VTOL mode on its 'Mech sheet under the current Land-Air 'Mech rules", () => {
    const modes = transformModes(mech("team-ravelin-rvl-1-mech", "total-warfare"), catalog);
    expect(modes?.kind).toBe("vtol");
    expect(modes?.source).toContain("Interstellar Operations: Alternate Eras");
    const vtol = modes?.modes.find((m) => m.mode === "VTOL mode");
    expect(vtol?.figures.find((f) => f.label === "Cruising MP")?.value).toBe("8");
    expect(vtol?.figures.find((f) => f.label === "Rotor box")?.value).toMatch(/^\d+ armor, 3 structure$/);
    expect(titles(modes!)).toEqual(expect.arrayContaining([expect.stringContaining("Hits in VTOL mode"), expect.stringContaining("Critical hits by mode")]));
    const crits = modes!.tables.find((t) => t.title.startsWith("Critical hits by mode"));
    expect(crits?.head).toEqual(["Critical hit", "'Mech mode", "VTOL mode (read as the LAM's AirMech Mode)"]);
    expect(modes?.limits.join(" ")).toContain("A gyro hit stops every change");
  });

  it("follows the older book's Land-Air 'Mech rules in an older edition, and says where a later one borrows them", () => {
    const compendium = transformModes(mech("team-ravelin-rvl-1-mech", "compendium-1990"), catalog);
    expect(compendium?.source).toContain("Compendium");
    expect(titles(compendium!).some((t) => t.startsWith("Critical Hit Conversion Restrictions"))).toBe(true);
    const manual = transformModes(mech("team-ravelin-rvl-1-mech", "manual-1987"), catalog);
    expect(manual?.source).toContain("Manual");
    expect(titles(manual!).some((t) => t.startsWith("Critical Hit Conversion Limitation Table"))).toBe(true);
    const later = transformModes(mech("team-ravelin-rvl-1-mech", "master-rules-revised"), catalog);
    expect(later?.source).toContain("borrows them");
  });

  it("plays the Buttress's tracked mode as a QuadVee's, and the Redoubt's shuttle mode as a LAM fighter's", () => {
    const tripod = transformModes(mech("team-buttress-bts-1-mech", "total-warfare"), catalog);
    expect(tripod?.kind).toBe("ground");
    expect(tripod?.source).toContain("QuadVee");
    const shuttle = transformModes(mech("team-redoubt-rdt-1-mech", "total-warfare"), catalog);
    expect(shuttle?.kind).toBe("fighter");
    expect(titles(shuttle!).some((t) => t.startsWith("LAM Fighter Hit Location Table"))).toBe(true);
    const si = shuttle?.modes[0]?.figures.find((f) => f.label === "Structural Integrity");
    expect(si?.value).toBe("45");
    // The shuttle record takes no free Small Craft armor, and its builder says why.
    const record = teamSampleRecordOf("team-redoubt-rdt-1-shuttle", "total-warfare", catalog) as AeroRecord;
    expect(Object.values(record.armor.points).reduce((n, p) => n + p, 0)).toBe(248);
    expect(checkAero(record, catalog).some((f) => f.message.includes("free") && f.message.includes("internal structure in 'Mech mode"))).toBe(true);
  });

  it("prints nothing extra for a 'Mech that does not transform, and the other modes of a two-mode vehicle", () => {
    expect(transformModes(mech("team-gabion-gbn-2s", "total-warfare") as unknown as MechRecord, catalog)).toBeUndefined();
    const palisade = vehicleModes(teamSampleRecordOf("team-palisade-pls-1-hover", "total-warfare", catalog) as VehicleRecord);
    expect(palisade?.modes.map((m) => m.mode)).toEqual(["WiGE mode"]);
    expect(palisade?.notes[0]).toContain("One record sheet in every mode");
  });
});
