import type { Section } from "@salvage-rights/shared";

/** The description file, at the root of a game's build. */
export const MODULE_FILE = "module.json";
/** The wrapper's list of the games placed beside it, at the root of the site: an array of their descriptions. */
export const MODULES_FILE = "modules.json";

/** The same values as in packages/shared/src/module.ts, which the build cannot load (it holds pages). */
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const OWN_STORES = ["host", "digests"];
const isModuleId = (value: unknown): value is string => typeof value === "string" && ID.test(value);
const SECTIONS: readonly string[] = ["workshop", "play", "archive"] satisfies Section[];

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";
/** A path that stays inside the game's folder. */
const isInside = (value: unknown): value is string =>
  typeof value === "string" && !/^[/\\]|^[a-z][a-z0-9+.-]*:/i.test(value) && !value.split(/[/\\]/).includes("..");

/** Everything wrong with a description file; empty when the wrapper can use it. */
export function validateModule(value: unknown): string[] {
  if (!isRecord(value)) return ["the description is not an object"];
  const problems: string[] = [];
  if (value.format !== 1) problems.push("format must be 1");
  if (!isModuleId(value.id)) problems.push("id must be lower case letters, digits and hyphens");
  for (const key of ["name", "blurb", "version", "license"]) if (!isText(value[key])) problems.push(`${key} is missing`);
  if (typeof value.base !== "string" || !value.base.startsWith("/") || !value.base.endsWith(`/${String(value.id)}/`)) problems.push("base must be an absolute path that ends in the id and a slash");
  if (!Number.isSafeInteger(value.bytes) || (value.bytes as number) <= 0) problems.push("bytes must be a whole number above 0");
  const { picture, pages, storage } = value;
  if (picture !== undefined && !(isRecord(picture) && isText(picture.src) && isInside(picture.src) && isText(picture.alt) && isText(picture.credit))) {
    problems.push("picture needs a src inside the game's folder, an alt and a credit");
  }
  if (!Array.isArray(pages) || !pages.every((page: unknown) => isRecord(page) && isInside(page.path) && isText(page.label) && SECTIONS.includes(String(page.section)))) {
    problems.push("pages must be a list of a path inside the game's folder, a label and a section");
  }
  if (!isRecord(storage) || !isModuleId(storage.name) || !Array.isArray(storage.privateKeys) || !storage.privateKeys.every((key) => typeof key === "string")) {
    problems.push("storage needs a name and a list of privateKeys");
  } else if (OWN_STORES.includes(storage.name)) problems.push(`storage name "${storage.name}" belongs to the wrapper`);
  return problems;
}
