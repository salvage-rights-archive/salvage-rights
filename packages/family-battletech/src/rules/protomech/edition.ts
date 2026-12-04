// What the record's edition says of a ProtoMech: the book's own construction rules where the edition has them (Master Rules, Revised, data/master-rules.ts `protomech`), nothing where it builds
// ProtoMechs under TechManual. Every ProtoMech reader asks here, so none compares an edition id. Kept apart from build.ts and checks.ts so both can use it.
import type { EditionProtoRules } from "../../data/master-rules";
import { PROTO_WEIGHT } from "../../data/protomech";
import { rulesetOf } from "../../data/rulesets";
import type { ProtoRecord } from "./record";

type Edited = Pick<ProtoRecord, "editionId">;

/** The edition's ProtoMech book, or undefined where its ProtoMechs are built under TechManual. */
export function protoBookOf(editionId: string | undefined): { name: string; short: string; rules: EditionProtoRules } | undefined {
  const rules = rulesetOf(editionId).rules;
  return rules?.protomech === undefined ? undefined : { name: rules.book, short: rules.name, rules: rules.protomech };
}

/** The whole-ton weights a ProtoMech may have under the edition, read from the one table (`PROTO_WEIGHT`): the standard weights where the edition's book has no Ultraheavy band, else all of them. */
export function protoWeights(editionId: string | undefined): { min: number; max: number } {
  const book = protoBookOf(editionId);
  return { min: PROTO_WEIGHT.min, max: book !== undefined && !book.rules.ultraheavy ? PROTO_WEIGHT.standardMax : PROTO_WEIGHT.max };
}

/** The page of the edition's book for a rule, as a finding cites it ("BattleTech Master Rules, Revised Edition, p. 125"), or `otherwise` where the edition has no ProtoMech book. */
export function bookCite(record: Edited, page: keyof EditionProtoRules["pages"] | number, otherwise: string): string {
  const book = protoBookOf(record.editionId);
  if (book === undefined) return otherwise;
  return `${book.name}, p. ${String(typeof page === "number" ? page : book.rules.pages[page])}`;
}
