// Whether the new-unit list offers a ProtoMech for the form's rules level, year and era (hide, do not mark): above Introductory, where Clan technology is on offer
// for that year and era, and where ProtoMechs exist (their prototype years on). With no year the form already asks for one, so the choice is shown. An edition with a ProtoMech book of its own
// (Master Rules, Revised) names no level, year or era, so the choice is shown wherever Clan technology is, and its note names that book's page.
import type { RulesLevel } from "../../data/chassis";
import { levelAtLeast } from "../../rules/levels";
import { newProtoRecord } from "../../rules/protomech/record";
import { PROTO_DATES } from "../../data/protomech";
import { datesPhase } from "../../rules/protomech/offered";
import { protoBookOf, protoWeights } from "../../rules/protomech/edition";
import { pageOf, protoBookUi } from "./book";

export interface ProtoNewOption {
  id: string;
  label: string;
  note: string;
}

export function protoNewOptions(form: { rulesLevel: RulesLevel | undefined; year: number | null; era: string | undefined; clanOffered: boolean; editionId?: string }): ProtoNewOption[] {
  if (!form.clanOffered) return [];
  const book = protoBookUi(form.editionId ?? "");
  const rules = protoBookOf(form.editionId)?.rules;
  if (book !== undefined && rules !== undefined) {
    return [{ id: "protomech", label: "ProtoMech", note: `ProtoMech: a Clan unit of ${String(protoWeights(form.editionId).min)} to ${String(protoWeights(form.editionId).max)} tons, built under ${pageOf(book, book.chassisPage)}, and opened in the ProtoMech editor.` }];
  }
  if (!levelAtLeast(form.rulesLevel ?? "standard", "standard")) return [];
  const probe = newProtoRecord({ year: form.year, ...(form.era === undefined ? {} : { era: form.era }), ...(form.rulesLevel === undefined ? {} : { rulesLevel: form.rulesLevel }) });
  const phase = datesPhase(probe, PROTO_DATES.unit);
  // Hide, do not mark: in its prototype years (before production) a ProtoMech needs Experimental rules.
  if (phase === null || (phase === "prototype" && !levelAtLeast(form.rulesLevel ?? "standard", "experimental"))) return [];
  return [{ id: "protomech", label: "ProtoMech", note: "ProtoMech: a Clan unit of 2 to 9 tons (quads, gliders and Ultraheavy ProtoMechs of up to 15 tons come with Advanced rules in the editor), built under TechManual construction and opened in the ProtoMech editor. TechManual, p. 80." }];
}
