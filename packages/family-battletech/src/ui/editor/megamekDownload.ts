// "Download for MegaMekLab" from a saved list: the same file and the same conversion alert as the editors' buttons, without opening the unit.
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { conversionAlert } from "../../rules/megamek/export-notes";
import { downloadText } from "../storage";

const NO_CATALOG = "We could not load the equipment list, so the file cannot be made. Try again.";
const NO_FILE = "We could not make the MegaMekLab file. Open the unit and try there.";

/** What the list says after the press: `status` for its status line and `problem` for its alert, either of them empty. */
export async function downloadForMegaMekLab(make: (catalog: Catalog) => { fileName: string; text: string; warnings: string[]; /** Set where MegaMek has no such unit: no file is made and this says why. */ refused?: string }): Promise<{ status: string; problem: string }> {
  let catalog: Catalog;
  try {
    catalog = await loadCatalog();
  } catch {
    return { status: "", problem: NO_CATALOG };
  }
  try {
    const file = make(catalog);
    if (file.refused !== undefined) return { status: "", problem: file.refused };
    downloadText(file.fileName, file.text);
    return { status: "Download for MegaMekLab started.", problem: conversionAlert(file.warnings) };
  } catch {
    return { status: "", problem: NO_FILE };
  }
}
