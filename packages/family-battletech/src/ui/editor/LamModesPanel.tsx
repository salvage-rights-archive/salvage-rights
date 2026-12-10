// The editor's panel for a Land-Air 'Mech: what each of its three modes works out to under the edition's book (rules/lam-modes.ts), beside the other panels.
import { editionName } from "../../data/editions";
import type { Catalog } from "../../rules/catalog";
import { lamModes } from "../../rules/lam-modes";
import type { MechRecord } from "../../rules/mech";
import { LamModesBody } from "../sheet/LamPage";

export default function LamModesPanel({ record, catalog }: { record: MechRecord; catalog: Catalog }) {
  const modes = lamModes(record, catalog);
  if (modes === undefined) return null;
  return (
    <section className="bt-panel" aria-labelledby="bt-lam-modes" data-lam-panel="">
      <h2 id="bt-lam-modes">Land-Air 'Mech modes</h2>
      <LamModesBody modes={modes} editionName={editionName(record.editionId)} level={3} />
    </section>
  );
}
