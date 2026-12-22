// The designs an AeroTech edition's own books print, on the AeroTech home under that edition: each row is OFFICIAL as printed with its page, and taking
// one makes a unit of this edition to open, change or copy to another. The list is the Classic editions' list (ui/fourth-edition/ReadyMadeList.tsx)
// fed with the AeroTech designs (data/aero-ready-made.ts), so the rows, the sections and the slips read the same way on both homes.
import type { AeroRecord } from "../../rules/aero";
import { aeroMagazineList, aeroReadyMadeBuilder, aeroReadyMadeList } from "../../rules/aero-ready-made";
import type { Catalog } from "../../rules/catalog";
import { ReadyMadeRows } from "../fourth-edition/ReadyMadeList";
import { pleiadesAeroListFor } from "../../rules/pleiades-aero";
import { sampsonAeroListFor } from "../../rules/sampson-aero";

export default function AeroReadyMadeList({ editionId, catalog, onAdd }: { editionId: string; catalog: Catalog; onAdd: (made: AeroRecord) => void }) {
  // An edition whose books print no design the app holds shows no list, rather than another edition's.
  const build = aeroReadyMadeBuilder(editionId);
  if (build === undefined) return null;
  // The magazine's designs (canon in the FASA-era editions, Licensed non-canon in the later ones) and the Fan-made designs of Sampson Mechanized Industries and Pleiades Mechworks are listed apart from the book's own.
  return <ReadyMadeRows source={{ edition: editionId, designs: aeroReadyMadeList(editionId), otherDesigns: [...aeroMagazineList(editionId), ...sampsonAeroListFor(editionId), ...pleiadesAeroListFor(editionId)], build }} catalog={catalog} onAdd={onAdd} />;
}
