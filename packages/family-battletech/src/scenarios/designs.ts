/**
 * The designs a scenario's roster can name, and the figures the board needs from them.
 *
 * A roster names a chassis (and a model where the page prints one). The index below holds every Classic design the app
 * builds from a book: the magazine's own, and the ready-made lists of the Battledroids, Second, Third and Fourth Edition
 * boxes. A chassis the index lacks is UNRESOLVED: the loader lists it with a flag and the lint reports it, so a content
 * slice can find every one and add it (a reconstructed record, apocryphal in every edition).
 */
import type { BoardUnit, UnitRole } from "../maps/units";
import { bodyOf, weightOf } from "../maps/units";
import { readWeapons, type BoardWeapon, type WeaponMount } from "../maps/weapons";
import type { Catalog } from "../rules/catalog";
import { magazineDesignOf } from "../rules/battletechnology-designs";
import { readyMadeOf as battledroidsRecord } from "../rules/battledroids-ready-made";
import { readyMadeOf as secondRecord } from "../rules/second-edition-ready-made";
import { readyMadeOf as thirdRecord } from "../rules/third-edition-ready-made";
import { readyMadeOf as fourthRecord } from "../rules/fourth-edition-ready-made";
import { readyMadeOf as warfareRecord } from "../rules/rules-of-warfare-ready-made";
import { ALL_MAGAZINE_DESIGNS, magazineDesignId } from "../data/battletechnology-designs";
import { BATTLEDROIDS_READY_MADE_LIST } from "../data/battledroids-units";
import { SECOND_EDITION_READY_MADE_LIST } from "../data/second-edition-ready-made";
import { THIRD_EDITION_READY_MADE_LIST } from "../data/third-edition-ready-made";
import { FOURTH_EDITION_READY_MADE_LIST } from "../data/fourth-edition-ready-made";
import { RULES_OF_WARFARE_READY_MADE_LIST } from "../data/rules-of-warfare-ready-made";
import { GOTHIC_BOX_SPECS, boxId, gothicBoxMechs } from "../data/gothic-units";
import type { ReadyMadeDesign } from "../data/master-rules";
import type { DesignRef } from "./types";

/** The lists a design may come from, in the order a chassis with several is taken (the later boxes first: their figures are the newer). */
export type DesignList = "magazine" | "fourth-edition" | "third-edition" | "second-edition" | "battledroids" | "rules-of-warfare" | "gothic";

export interface KnownDesign {
  /** The record id the list offers it under. */
  id: string;
  chassis: string;
  model: string;
  list: DesignList;
}

/** "PNT-9R Panther" as the lists name a design: the model is the first word, the chassis the rest. */
function splitName(name: string): { model: string; chassis: string } {
  const at = name.indexOf(" ");
  return at < 0 ? { model: name, chassis: name } : { model: name.slice(0, at), chassis: name.slice(at + 1) };
}

const fromList = (list: DesignList, entries: readonly ReadyMadeDesign[]): KnownDesign[] =>
  entries.map((entry) => ({ id: entry.id, ...splitName(entry.name), list }));

let cached: KnownDesign[] | null = null;

/** Every design a roster may name. */
export function designIndex(): readonly KnownDesign[] {
  cached ??= [
    ...ALL_MAGAZINE_DESIGNS.map((spec): KnownDesign => ({ id: magazineDesignId(spec), chassis: spec.chassis, model: spec.model, list: "magazine" })),
    ...fromList("fourth-edition", FOURTH_EDITION_READY_MADE_LIST),
    ...fromList("third-edition", THIRD_EDITION_READY_MADE_LIST),
    ...fromList("second-edition", SECOND_EDITION_READY_MADE_LIST),
    ...fromList("battledroids", BATTLEDROIDS_READY_MADE_LIST),
    // The Rules of Warfare list holds OmniMechs too; a roster names a plain design, so only its 'Mechs and vehicles are offered.
    ...fromList("rules-of-warfare", RULES_OF_WARFARE_READY_MADE_LIST.filter((entry) => entry.family !== "omni")),
    ...GOTHIC_BOX_SPECS.map((spec): KnownDesign => ({ id: boxId(spec), chassis: spec.chassis, model: spec.model, list: "gothic" })),
  ];
  return cached;
}

const same = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase();

export interface DesignHit extends KnownDesign {
  /** True when the roster named no model and this is the one we took (the first list's), so the card can say so. */
  modelTaken: boolean;
}

/** The design a reference names, or null when we hold none. A model that is named must match; a chassis alone takes the first list's model. */
export function findDesign(ref: DesignRef): DesignHit | null {
  const byChassis = designIndex().filter((design) => same(design.chassis, ref.chassis));
  if (ref.model !== undefined) {
    const exact = byChassis.find((design) => same(design.model, ref.model ?? ""));
    return exact === undefined ? null : { ...exact, modelTaken: false };
  }
  const first = byChassis[0];
  return first === undefined ? null : { ...first, modelTaken: true };
}

/** What the board needs of a design: the figures of a `BoardUnit` apart from where it stands and which side it is on. */
export type UnitFigures = Pick<BoardUnit, "name" | "tons" | "role" | "move"> & Partial<Pick<BoardUnit, "weight" | "body" | "weapons">> & { tons: number };

/** A 'Mech walks as many hexes as its engine rating divided by its tonnage, rounded down. */
const walkOf = (rating: unknown, tons: number): number => (typeof rating === "number" && Number.isFinite(rating) && tons > 0 ? Math.max(1, Math.floor(rating / tons)) : 4);

interface AnyRecord {
  name: { chassis: string; model: string };
  tons: number;
  configuration?: string;
  chassis?: { engine?: { rating?: number } };
  motive?: string;
  cruise?: number;
  mounts: readonly WeaponMount[];
}

function recordOf(design: KnownDesign, edition: string, catalog: Catalog): AnyRecord {
  switch (design.list) {
    case "magazine":
      return magazineDesignOf(design.id, edition, catalog) as unknown as AnyRecord;
    case "fourth-edition":
      return fourthRecord(design.id, catalog) as unknown as AnyRecord;
    case "third-edition":
      return thirdRecord(design.id, catalog) as unknown as AnyRecord;
    case "second-edition":
      return secondRecord(design.id, catalog) as unknown as AnyRecord;
    case "battledroids":
      return battledroidsRecord(design.id, catalog) as unknown as AnyRecord;
    case "rules-of-warfare":
      return warfareRecord(design.id, catalog) as unknown as AnyRecord;
    case "gothic": {
      const record = gothicBoxMechs(catalog).find((one) => one.id === design.id);
      if (record === undefined) throw new Error(`${design.id}: not one of the Gothic box's 'Mechs`);
      return record as unknown as AnyRecord;
    }
  }
}

/** The board figures of a design: tonnage, class, body, walk and the weapons its record carries. */
export function figuresOf(design: KnownDesign, edition: string | null, catalog: Catalog): UnitFigures {
  const record = recordOf(design, edition ?? "total-warfare", catalog);
  const name = `${record.name.chassis} ${record.name.model}`.trim();
  const weapons: BoardWeapon[] = readWeapons(record.mounts, (id) => catalog.byId(id));
  const kept = weapons.length === 0 ? {} : { weapons };
  if (record.motive !== undefined) {
    const role: UnitRole = record.motive === "vtol" ? "vtol" : "vehicle";
    return { name, tons: record.tons, role, weight: weightOf(record.tons), move: Math.max(1, record.cruise ?? 4), ...kept };
  }
  const body = bodyOf(record.configuration);
  return { name, tons: record.tons, role: "mech", weight: weightOf(record.tons), move: walkOf(record.chassis?.engine?.rating, record.tons), ...(body === "biped" ? {} : { body }), ...kept };
}
