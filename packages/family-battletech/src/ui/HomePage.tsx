import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { ENGINE_WEIGHTS, INTERNAL_STRUCTURE, MECH_TYPES, SUPERHEAVY } from "../data/chassis";
import type { MechType, RulesLevel } from "../data/chassis";
import { apocryphalIn, asksLevels, baseOf, familyOffered, listedUnits, namesEras, rulesetOf } from "../data/rulesets";
import { newListedBattleArmor, platoonEntriesOffered, platoonName, suitBases } from "../rules/listed-units";
import { ALL_EDITIONS, DEFAULT_EDITION, bookName, offeredEditions, bvHint, bvLabel, editionName } from "../data/editions";
import { configurationAvailable, configurationChoices, eraOutside, erasForTechBase, erasOfYear, setEra, setYear, superheavyMechOffered, typeAvailable } from "../rules/availability";
import type { When } from "../rules/availability";
import { PagePart, PageTabs } from "./frame/PageTabs";
import { eraChoice, eraFull, eraList, useEraRoom } from "./eraChoice";
import { EraCaption, eraCaptionId, eraCaptionText } from "./eraCaption";
import { levelAtLeast, levelRow, techBaseChoices, withLevel } from "../rules/levels";
import { UNLIMITED_NOTE, clanInTime } from "../rules/time";
import { DEFAULT_AERO_EDITION } from "../data/aero";
import { newAeroRecord } from "../rules/aero";
import type { AeroType } from "../data/aero";
import { loadCatalog } from "../rules/catalog";
import { mechTypeOf, newRecord } from "../rules/mech";
import { mtfBlocked, toMtf } from "../rules/megamek/mtf-write";
import { sheetsIn } from "../rules/builder-files/text-sheet";
import { AERO_BUILDER_EXTENSIONS, BA_BUILDER_EXTENSIONS, BUILDER_EXTENSIONS, PROTO_BUILDER_EXTENSIONS, TONS_EXTENSIONS, VEHICLE_BUILDER_EXTENSIONS, builderKind, fromBuilderFile, fromVehicleBuilderFile, isAeroBuilder, isVehicleBuilder } from "../rules/builder-files";
import type { BuilderImport } from "../rules/builder-files";
import { fileKind, fromMtf, wrongFileMessage } from "../rules/mordel-files";
import { copyChassisToEdition, copyName, copyState, copyToEdition, fitToEdition, importEdition, importLacks, lackNotes, omniImportLacks } from "../rules/copy-edition";
import { DEFAULT_LEVEL } from "../rules/levels";
import { fromBlk } from "../rules/vehicle/blk";
import { vehicleChassisImportLacks, vehicleImportLacks } from "../rules/vehicle/copy";
import { importVehicleOmniSet, importVehicleOmniSingle } from "../rules/vehicle/mordel";
import { importOmniSet, importOmniSingle } from "../rules/mordel";
import type { Lack } from "../rules/copy-edition";
import { newOmniChassis, resolveAll, resolveBase } from "../rules/omni";
import { duplicateChassis } from "../rules/omni-core";
import { ConfigurationRows } from "./editor/ConfigurationRows";
import { downloadForMegaMekLab } from "./editor/megamekDownload";
import { fileUnitType, openBlkFile, openAeroBuilderFile, openBaBuilderFile, openBuildingBuilderFile, openProtoBuilderFile } from "./megamekImport";
import { classicTypeRow, homeHref, mordelHref, parseClassicType } from "./classicTypes";
import type { ClassicType } from "./classicTypes";
import UnitTypeNav from "./UnitTypeNav";
import { battleValueOf, figureText } from "../rules/battle-value";
import { unitCost } from "../rules/cost";
import type { Catalog } from "../rules/catalog";
import type { OmniChassis } from "../rules/omni";
import CopyEdition from "./editor/CopyEdition";
import LevelSelect from "./editor/LevelSelect";
import { OfficialBadge } from "./editor/Marks";
import TypeSelect from "./editor/TypeSelect";
import { startTons, typeReady, typeRow, weightHint } from "./aero/edit";
import { NumberField } from "./aero/fields";
import { AERO_HOME, editorHref } from "./aero/routes";
import { openAeroStorage } from "./aero/storage";
import { INFANTRY_CHOICE, InfantrySaved, startInfantry } from "./infantry/HomePart";
import { newProtoRecord } from "../rules/protomech/record";
import { PROTO_WEIGHT } from "../data/protomech";
import ProtoSavedUnits from "./protomech/ProtoSavedUnits";
import TonnageLimit from "./TonnageLimit";
import { protoNewOptions } from "./protomech/newOptions";
import { editorHref as protoEditorHref } from "./protomech/routes";
import { openProtoStorage } from "./protomech/storage";

import { newVehicleChassis, vehicleAllowed } from "../rules/vehicle/omni";
import { newVehicleRecord } from "../rules/vehicle/vehicle";
import type { VehicleRecord } from "../rules/vehicle/vehicle";
import { startTons as vehicleStartTons } from "./vehicle/edit";
import { vehicleMotivesFor } from "../rules/vehicle/availability";
import { vehicleEditorHref } from "./vehicle/routes";
import { openVehicleStorage } from "./vehicle/storage";
import VehicleShelf from "./vehicle/VehicleShelf";
import { pageOf, vehicleBookOf } from "./vehicle/book";
import { SV_MOTIVES } from "../data/support-vehicle";
import { newSvRecord, startTons as svStartTons } from "../rules/support-vehicle/sv";
import type { SvMotiveId } from "../rules/support-vehicle/sv";
import { svEditorHref } from "./support-vehicle/routes";
import { openSvStorage } from "./support-vehicle/storage";
import SvShelf from "./support-vehicle/SvShelf";
import BuildingShelf from "./building/BuildingShelf";
import { WEIGHT_CLASSES } from "../data/battlearmor";
import { newBaRecord } from "../rules/battlearmor/record";
import { suitOffered, weightClassChoices } from "../rules/battlearmor/availability";
import { ReadyMadeSuits } from "./battlearmor/ReadyMadeSuits";
import { SavedBattleArmor } from "./battlearmor/SavedBattleArmor";
import { editorHref as baEditorHref } from "./battlearmor/routes";
import { openBaStorage } from "./battlearmor/storage";
import type { MechRecord, NewMechOptions } from "../rules/mech";
import { MAX_LIBRARY_BYTES, STORAGE_READ_FAILED, STORAGE_WRITE_FAILED, downloadLibrary, downloadMech, downloadOmni, fileGame, fromLibraryFile, fromMechFile, fromOmniFile, openFamilyStorage, wrongGameMessage } from "./storage";
import type { FamilyStorage, SavedEntry } from "./storage";
import { EMPTY_BAY } from "../artwork/games";
import { imageAlt } from "@salvage-rights/shared";
import ReadyMadeList from "./fourth-edition/ReadyMadeList";
import { magazineListFor } from "../data/battletechnology-designs";
import { offersPleiadesDesigns, pleiadesListFor } from "../data/pleiades-designs";
import { sampsonListFor } from "../data/sampson-designs";
import { teamSampleListFor } from "../data/team-samples";

/** Whether an edition lists ready-made designs: its own box's, a magazine's or fan work. */
const listsReadyMade = (edition: string): boolean =>
  rulesetOf(edition).rules?.readyMade !== undefined || [magazineListFor, pleiadesListFor, sampsonListFor, teamSampleListFor].some((list) => list(edition).length > 0);

const CATALOG_FAILED = "We could not load the equipment list, so the copy cannot be made. Try again.";
const MAX_IMPORT_BYTES = 1024 * 1024;
/** This page lists the Classic designs only; Gothic ones are on the Gothic home. */
const classicOnly = (entries: SavedEntry[]) => entries.filter((entry) => entry.game === "classic");
// The choices a new 'Mech starts from, read from the book's own tables.
const TONNAGES = Object.keys(INTERNAL_STRUCTURE.rows).map(Number);
const MAX_RATING = Math.max(...Object.keys(ENGINE_WEIGHTS.rows).map(Number));

const nameOf = (record: MechRecord) => `${record.name.chassis} ${record.name.model}`.trim();
/** An import's status with what the edition lacks of the designs after it, when it lacks anything. */
const withLacks = (said: string, lacks: readonly string[]): string => (lacks.length === 0 ? said : `${said} ${lacks.join(" ")}`);
const plural = (n: number, word: string) => `${String(n)} ${word}${n === 1 ? "" : "s"}`;

/** The configurations of one saved chassis, each with its Battle Value and cost, Primary first. */
function Configurations({ chassis, catalog, onDownload }: { chassis: OmniChassis; catalog: Catalog | undefined; onDownload: (record: MechRecord) => void }) {
  const records = new Map(resolveAll(chassis).map((record) => [record.omni?.configurationId ?? "", record]));
  return (
    <ConfigurationRows
      chassis={chassis}
      editorRoute="/battletech/classic/editor"
      sheetRoute="/battletech/classic/sheet"
      actions={(id, name) => {
        const record = records.get(id);
        if (!record || mtfBlocked(record) !== undefined) return null;
        return (
          <button
            type="button"
            className="bt-button bt-button--secondary"
            aria-label={`Download for MegaMekLab (.mtf): ${name}`}
            onClick={() => {
              onDownload(record);
            }}
          >
            Download for MegaMekLab (.mtf)
          </button>
        );
      }}
      detail={(id) => {
        const record = records.get(id);
        if (!record) return null;
        // An edition that prints no Battle Value (the Fourth Edition) shows the cost alone: no label and no figure.
        const label = bvLabel(record.editionId, mechTypeOf(record).id);
        const figures = catalog
          ? [label === undefined ? undefined : `${label} ${figureText(battleValueOf(record, catalog))}`, `${unitCost(record, catalog).total.toLocaleString("en-US")} C-bills`].filter((part): part is string => part !== undefined).join(", ")
          : "Working out the figures.";
        return (
          <>
            <span className="bt-row__credit">
              <OfficialBadge record={record} />
            </span>
            <span className="bt-row__credit">{figures}</span>
          </>
        );
      }}
    />
  );
}

/** The page shows one kind of unit at a time: `?type=` picks it (BattleMechs without one) and nothing of another kind is drawn. Switching kind starts the page fresh (the key), so no message or offer follows. */
export default function HomePage() {
  const [params] = useSearchParams();
  const type = parseClassicType(params.get("type"));
  return <ClassicHome key={type} type={type} />;
}

function ClassicHome({ type }: { type: ClassicType }) {
  const here = classicTypeRow(type);
  /** The kind a file picked here turned out to hold, when it is not this page's: the page offers to switch to it and imports nothing. */
  const [elsewhere, setElsewhere] = useState<ClassicType>();
  const [storage, setStorage] = useState<FamilyStorage>();
  /** True once the saved 'Mechs have been read, or the read has failed, so the list never shows as empty before it is known. */
  const [listLoaded, setListLoaded] = useState(false);
  const [entries, setEntries] = useState<SavedEntry[]>([]);
  const [edition, setEdition] = useState(DEFAULT_EDITION);
  const chosenEdition = useRef<string | null>(null);
  const [confirming, setConfirming] = useState<{ id: string; name: string }>();
  /** The saved unit the copy-to-another-edition dialog is open for (a 'Mech, or an OmniMech chassis with its configurations); the catalog is loaded before it opens. */
  const [copying, setCopying] = useState<{ name: string; editionId: string; unit: { record: MechRecord } | { chassis: OmniChassis }; catalog: Catalog }>();
  /** The chassis rows opened to show their configurations; the catalog they are valued with loads when the first one opens. */
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [catalog, setCatalog] = useState<Catalog>();
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");
  /** True after a vehicle file or an Alpha Strike text was picked here: the page then links to the Alpha Strike home. */
  const [offerAs, setOfferAs] = useState(false);
  const [pasted, setPasted] = useState("");
  /** True after a Gothic file was picked here: the page then links to the Gothic home. */
  const [offerGothic, setOfferGothic] = useState(false);
  /** The aerospace unit chosen in the new-unit list, when one is: it opens the AeroTech editor under the current rules. */
  const [aeroType, setAeroType] = useState<string>();
  const [aeroTons, setAeroTons] = useState<number>();
  const [aeroThrust, setAeroThrust] = useState(5);
  const [protoTons, setProtoTons] = useState(5);
  const [protoWalk, setProtoWalk] = useState(4);
  /** The Combat Vehicle chosen in the new-unit list, when one is: it opens the vehicle editor. */
  const [vehicleType, setVehicleType] = useState<string>();
  const [vehicleTons, setVehicleTons] = useState<number>();
  const [vehicleCruise, setVehicleCruise] = useState(3);
  /** True when the Omni box of the vehicle form is ticked: the vehicle is made as an OmniVehicle chassis (a base with an empty Prime). */
  const [vehicleOmniWanted, setVehicleOmniWanted] = useState(false);
  /** The Support Vehicle chosen in the new-unit list, when one is: it opens the Support Vehicle editor. */
  const [svType, setSvType] = useState<string>();
  const [svTons, setSvTons] = useState<number>();
  const [svCruise, setSvCruise] = useState(3);
  /** Battle armor chosen in the new-unit list: it opens the battle armor editor, with the weight class and body picked here. */
  const [baClass, setBaClass] = useState<string>();
  const [baBody, setBaBody] = useState<"humanoid" | "quad">("humanoid");
  /** Under an edition whose book lists fixed entries: the suit and the platoon type chosen in the new-unit form. */
  const [baSuit, setBaSuit] = useState<string>();
  const [infantryType, setInfantryType] = useState<string>();
  /** Bumped when a battle armor unit is saved or deleted, so the list of them reads again. */
  const [baListed, setBaListed] = useState(0);
  /** Bumped when a ready-made vehicle is added, so the vehicle shelf (which lists once on mount) lists again. */
  const [vehiclesListed, setVehiclesListed] = useState(0);
  /** The year typed in the build form, as text; empty or not a year means no year, and nothing is hidden by time. */
  const [yearText, setYearText] = useState("");
  /** The era the player picked (it filled the year); empty leaves the era to the year and the tech base. */
  const [eraPick, setEraPick] = useState("");
  const room = useEraRoom();
  const keepRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const emptyRef = useRef<HTMLParagraphElement>(null);
  const focusList = useRef(false);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<Omit<NewMechOptions, "year">>({
    chassis: "",
    model: "",
    tons: 50,
    walk: 4,
    techBase: "inner-sphere",
    configuration: "biped",
    unitType: "mech",
    rulesLevel: "standard",
  });

  /** Runs a storage action; when it rejects, shows the fixed message and returns false. */
  const attempt = useCallback(async (message: string, action: () => Promise<void>): Promise<boolean> => {
    try {
      await action();
      return true;
    } catch {
      setStatus("");
      setProblem(message);
      return false;
    }
  }, []);

  const say = (text: string) => {
    setProblem("");
    setStatus(text);
  };

  useEffect(() => {
    void (async () => {
      try {
        const s = await openFamilyStorage();
        setStorage(s);
        const saved = await s.getEdition();
        // A choice made while storage was still opening wins over the saved one, and is saved now.
        if (chosenEdition.current === null) setEdition(saved);
        else if (chosenEdition.current !== saved) await s.setEdition(chosenEdition.current);
        setEntries(classicOnly(await s.list()));
      } catch {
        setProblem(STORAGE_READ_FAILED);
      } finally {
        setListLoaded(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (confirming) keepRef.current?.focus();
  }, [confirming]);

  useEffect(() => {
    if (!focusList.current) return;
    focusList.current = false;
    (entries.length === 0 ? emptyRef.current : headingRef.current)?.focus();
  }, [entries]);

  const reload = (s: FamilyStorage) => attempt(STORAGE_READ_FAILED, async () => void setEntries(classicOnly(await s.list())));

  // Ready-made designs become records only with the catalog, a large file: it loads when their part of the page is opened (they are not listed unasked: owner, 2026-12-25).
  const readyMadeOffered = (type === "mech" || type === "vehicle") && listsReadyMade(edition);
  const readyMadeShown = readyMadeOffered && params.get("tab") === "ready";
  useEffect(() => {
    if (!readyMadeShown || catalog !== undefined) return;
    void loadCatalog().then(setCatalog, () => setProblem("We could not load the equipment list, so the ready-made designs cannot be listed. Try again."));
  }, [readyMadeShown, catalog]);

  /** Takes one of the edition's ready-made units into the player's units: a design of this edition, under an id of its own. */
  const addReadyMade = async (made: MechRecord | VehicleRecord | OmniChassis) => {
    // A click can land while the store is still opening: wait for it rather than drop the unit without a word.
    const store = storage ?? (await openFamilyStorage().catch(() => undefined));
    if ("body" in made) {
      if (!store) return;
      if ((await attempt(STORAGE_WRITE_FAILED, () => store.saveOmni(made))) && (await reload(store))) say(`Added ${made.name.chassis} to your OmniMechs.`);
      return;
    }
    if ("motive" in made) {
      const vehicles = await openVehicleStorage().catch(() => undefined);
      if (!vehicles) return;
      if (await attempt(STORAGE_WRITE_FAILED, () => vehicles.save(made))) {
        setVehiclesListed((n) => n + 1);
        say(`Added ${made.name.chassis} to your vehicles.`);
      }
      return;
    }
    if (!store) return;
    if ((await attempt(STORAGE_WRITE_FAILED, () => store.save(made))) && (await reload(store))) say(`Added ${made.name.chassis} to your 'Mechs.`);
  };

  const current = ALL_EDITIONS.find((e) => e.id === edition);
  // One book that serves both roles (Master Rules, Revised) is named once, as the book for play and construction.
  const bookText = (book: { title: string; printing: string; errata?: string }) => `${bookName(book.title)}, ${book.printing}${book.errata ? `, errata ${book.errata}` : ""}.`;
  const playBook = current?.books.find((b) => b.role === "play");
  const buildBook = current?.books.find((b) => b.role === "construction");
  const mainBooks =
    playBook && buildBook && bookText(playBook) === bookText(buildBook)
      ? `Play and construction: ${bookText(playBook)}`
      : [playBook && `Play: ${bookText(playBook)}`, buildBook && `Construction: ${bookText(buildBook)}`].filter(Boolean).join(" ");
  // An edition whose vehicles and infantry come from a second book (the Second Edition's CityTech) names it beside the first.
  const companion = current?.books.find((b) => b.role === "companion");
  const bookLine = [mainBooks, companion && `Second book: ${bookText(companion)}`].filter(Boolean).join(" ");
  // The hint under the saved list names each label the units show; a list of an edition that prints none (the Fourth Edition) has no hint.
  const savedHint = bvHint(entries.map((entry) => entry.record?.editionId ?? entry.chassis?.editionId), "mech");

  const chooseEdition = async (id: string) => {
    chosenEdition.current = id;
    // An edition that gives its levels by list (Master Rules, Revised) has levels of its own, whose ids are not the current editions' Experimental and the rest: a new unit starts at the first (Level Two), and so does one
    // that goes back to a current edition, whatever level the form held.
    if (rulesetOf(id).rules?.levels === "by-list" || rulesetOf(edition).rules?.levels === "by-list") setDraft((d) => ({ ...d, rulesLevel: "standard" }));
    setEdition(id);
    if (storage) await attempt(STORAGE_WRITE_FAILED, () => storage.setEdition(id));
  };

  const duplicate = async (record: MechRecord) => {
    if (!storage) return;
    const saved = await attempt(STORAGE_WRITE_FAILED, () =>
      storage.save({
        ...structuredClone(record),
        id: crypto.randomUUID(),
        name: { ...record.name, model: copyName(record.name.model) },
      }),
    );
    if (saved && (await reload(storage))) say("Copy saved.");
  };

  /** The 'Mech (or one configuration of an OmniMech) as a MegaMekLab file, as its editor makes it. */
  const downloadMtf = async (record: MechRecord) => {
    const done = await downloadForMegaMekLab((at) => toMtf(withLevel(record, at), at));
    setStatus(done.status);
    setProblem(done.problem);
  };

  const duplicateOmni = async (chassis: OmniChassis) => {
    if (!storage) return;
    const saved = await attempt(STORAGE_WRITE_FAILED, () => storage.saveOmni(duplicateChassis(chassis)));
    if (saved && (await reload(storage))) say("Copy saved.");
  };

  /** Opens the copy dialog for a saved unit: the catalog is needed to say what the other edition lacks. */
  const askCopy = async (name: string, unit: { record: MechRecord } | { chassis: OmniChassis }) => {
    let loaded = catalog;
    if (!loaded) {
      const got = await attempt(CATALOG_FAILED, async () => {
        loaded = await loadCatalog();
      });
      if (!got || !loaded) return;
      setCatalog(loaded);
    }
    setCopying({ name, editionId: "record" in unit ? unit.record.editionId : unit.chassis.editionId, unit, catalog: loaded });
  };
  const copyLacks = useCallback(
    (target: string) => {
      if (!copying) return [];
      return "record" in copying.unit ? copyToEdition(copying.unit.record, target, copying.catalog).lacks : copyChassisToEdition(copying.unit.chassis, target, copying.catalog).lacks;
    },
    [copying],
  );
  /** Makes the copy under the chosen edition, saves it, and opens it in the editor. */
  const copyTo = async (targetEditionId: string) => {
    if (!storage || !copying) return;
    const { unit, catalog: forCopy } = copying;
    setCopying(undefined);
    let id: string;
    let write: () => Promise<void>;
    let from: string;
    let lacks: Lack[];
    if ("record" in unit) {
      const { record, lacks: missing } = copyToEdition(unit.record, targetEditionId, forCopy);
      id = record.id;
      from = unit.record.editionId;
      lacks = missing;
      write = () => storage.save(record);
    } else {
      const { chassis, lacks: missing } = copyChassisToEdition(unit.chassis, targetEditionId, forCopy);
      id = chassis.id;
      from = unit.chassis.editionId;
      lacks = missing;
      write = () => storage.saveOmni(chassis);
    }
    // The new editor opens with a note that it is a copy and what the other edition lacks, as an import opens with its notes.
    if (await attempt(STORAGE_WRITE_FAILED, write)) void navigate(`${baseOf("classic")}/editor?id=${encodeURIComponent(id)}`, { state: copyState(from, targetEditionId, lacks) });
  };

  const remove = async (id: string) => {
    if (!storage) return;
    setConfirming(undefined);
    if (!(await attempt(STORAGE_WRITE_FAILED, () => storage.remove(id)))) return;
    focusList.current = true;
    if (await reload(storage)) say("Deleted.");
  };

  // What the form offers follows the rules level and tech base: a choice that no longer fits gives way to the first that does, so the Type
  // and Configuration lists re-filter as those fields change and nothing offered is out of the rules.
  // An edition whose book marks no levels builds everything at Standard and asks nothing of it, and one that names no eras has no year or era: the form hides those
  // controls and reads the unit as Standard with neither (the ruleset decides, rulesets.ts). Whatever the form held before is not used there.
  const ruleset = rulesetOf(edition);
  const levelAsked = asksLevels(ruleset);
  const level: RulesLevel | undefined = levelAsked ? draft.rulesLevel : "standard";
  const dated = namesEras(ruleset);
  const yearTyped = dated && /^\d{4}$/.test(yearText.trim()) ? Number(yearText.trim()) : null;
  // The year sets the era, by the tech base: a year in two eras (an Inner Sphere era and a Clan sub-era) takes the one the tech base decides (setYear, resolveEra), so
  // 3025 is the Late Succession War - Renaissance without asking. An era the player picks fills the year (setEra) and the tech base then follows the era and the
  // level. Above Introductory the year is needed; Introductory is 3025 technology and may go without. An era whose tech bases the level does not offer is hidden.
  const basesHere = techBaseChoices(level, "", { year: yearTyped, editionId: edition }).map(([value]) => value);
  const yearEras = erasOfYear(yearTyped, ruleset).filter((era) => era.techBases === undefined || era.techBases.some((base) => basesHere.includes(base)));
  const eraFor = (base: string): string | undefined => {
    const d: When & { techBase?: string } = { year: yearTyped, editionId: edition, techBase: base, ...(eraPick === "" ? {} : { era: eraPick }) };
    if (yearTyped !== null) setYear(d, yearTyped);
    return d.era;
  };
  let eraId = eraFor(draft.techBase);
  let offeredBases = techBaseChoices(level, "", { year: yearTyped, era: eraId, editionId: edition }); // the current choice is not kept here: one the year or era rules out gives way to the first offered
  const techBase = (offeredBases.some(([value]) => value === draft.techBase) ? draft.techBase : (offeredBases[0]?.[0] ?? "inner-sphere")) as NewMechOptions["techBase"];
  if (techBase !== draft.techBase) {
    eraId = eraFor(techBase); // the tech base gave way, so the era follows the one it fell back to
    offeredBases = techBaseChoices(level, "", { year: yearTyped, era: eraId, editionId: edition });
  }
  const eraChosen = [...ruleset.eras, ...(ruleset.subEras ?? [])].find((era) => era.id === eraId);
  const aboveIntroductory = dated && (level ?? "standard") !== "introductory"; // a year is only asked of an edition that names eras
  const missing = aboveIntroductory && yearTyped === null ? `A year is needed at ${levelRow(level ?? "standard").label} rules: it sets the era, and the era and year decide what is offered.` : aboveIntroductory && yearEras.length > 1 && eraChosen === undefined ? `The year ${String(yearTyped)} is in two eras; choose one, since it decides the tech base.` : "";
  const when = { year: yearTyped, era: eraChosen?.id, editionId: edition };
  const levelBases = techBaseChoices(level, "", { year: null, editionId: edition }).map(([value]) => value);
  const eraOptions = eraList(erasForTechBase([...ruleset.eras, ...(ruleset.subEras ?? [])], techBase, level).filter((era) => era.techBases === undefined || era.techBases.some((base) => levelBases.includes(base))), eraChosen).map((era) => eraChoice(era, room, eraOutside(era, techBase, level)));
  const subject = { techBase, year: yearTyped, era: eraChosen?.id, rulesLevel: level, editionId: edition };
  const usable = (id: MechType) => MECH_TYPES.find((t) => t.id === id)?.ready === true && familyOffered(edition, id) && typeAvailable(id, subject);
  const unitType: MechType = draft.unitType !== undefined && usable(draft.unitType) ? draft.unitType : (MECH_TYPES.find((t) => usable(t.id))?.id ?? "mech");
  const typed = { ...subject, unitType };
  const configurations = configurationChoices(typed, "");
  const configuration = configurationAvailable(draft.configuration, typed) ? draft.configuration : ((configurations[0]?.[0] ?? "biped") as NewMechOptions["configuration"]);
  // The edition's own weight range, where its book prints one (Battledroids' 5 to 100 tons, p. 23), else the 'Mech type's.
  const limits = ruleset.rules?.tonnage ?? mechTypeOf({ unitType }).tonnage;
  // Superheavy weights are offered where the type may be one, at Advanced rules (Experimental in its prototype years), in the Inner Sphere and in the body's years (hide, do not mark).
  const heavyOffered = superheavyMechOffered({ ...typed, configuration });
  // A weight an older book allowed (Maximum Tech p. 64, plan 1998 task 6) is offered to a BattleMech that reaches Licensed non-canon.
  const apoWeights = unitType === "mech" && levelAtLeast(level ?? "standard", "licensed-noncanon") ? [...apocryphalIn(edition).keys()].filter((key) => key.startsWith("weight:")).map((key) => Number(key.slice("weight:".length))).filter((t) => Number.isFinite(t) && t > 0) : [];
  // The structure table's rows, plus the rows an edition's own book prints beyond it (Battledroids' 5-ton row, p. 24).
  const editionWeights = Object.keys(ruleset.rules?.structure?.rows ?? {}).map(Number);
  const tonnages = [...new Set([...TONNAGES.filter((t) => t >= limits.min && t <= limits.max), ...editionWeights, ...apoWeights, ...(heavyOffered && configuration !== "lam" && configuration !== "bimodal-lam" && configuration !== "quad-lam" && configuration !== "space-lam" ? Object.keys(SUPERHEAVY.structure.rows).map(Number) : [])])].sort((a, b) => a - b);
  const tons = tonnages.includes(draft.tons) ? draft.tons : (tonnages.find((t) => t >= draft.tons) ?? tonnages.at(-1) ?? draft.tons);

  // The walking speeds the largest engine in the table allows at this tonnage.
  // A Primitive 'Mech's engine is built a fifth higher than the speed needs (IO:AE p.117), and must still be in the table.
  const walks = Array.from({ length: Math.floor(MAX_RATING / (mechTypeOf({ unitType }).primitive?.ratingFactor ?? 1) / tons) }, (_, i) => i + 1);

  // The aerospace units the current rules build, offered at the rules levels that include them (hidden below, never marked). Every spacecraft is
  // under Aerospace, the large craft first; a conventional fighter is offered with the combat vehicles (owner's ruling, 2026-12-20).
  const aeroKinds = type === "vehicle" ? (["conventional-fighter"] as const) : (["warship", "dropship", "jumpship", "space-station", "small-craft", "aerospace-fighter"] as const);
  const aeroOptions = aeroKinds.flatMap((kind) => {
    const row = typeRow(DEFAULT_AERO_EDITION, kind);
    if (!familyOffered(edition, "aero") || !row || !typeReady(DEFAULT_AERO_EDITION, kind) || !levelAtLeast(level ?? "standard", row.level ?? "standard")) return [];
    return [{ id: kind, label: row.label, note: `${row.label}: built under the current rules and opened in the AeroTech editor. ${row.cite}.`, row }];
  });
  // The fighter is the first choice on the Aerospace page, though it is listed last; on the vehicle page the conventional fighter is picked from the vehicle kinds.
  const aeroPicked =
    type === "aero"
      ? (aeroOptions.find((option) => option.id === aeroType) ?? aeroOptions.find((option) => option.id === "aerospace-fighter") ?? aeroOptions[0])
      : type === "vehicle"
        ? aeroOptions.find((option) => option.id === vehicleType)
        : undefined;
  const aeroRow = aeroPicked?.row;

  // The ProtoMech the current rules build (Clan only, from its prototype years), offered where the level, year and era allow it (hidden, never marked).
  const protoOptions = !familyOffered(edition, "protomech") ? [] : protoNewOptions({ rulesLevel: level, year: yearTyped, era: eraChosen?.id, clanOffered: offeredBases.some(([value]) => value === "clan"), editionId: edition });
  const protoPicked = type === "protomech" && protoOptions.length > 0;
  // Infantry is Level Two (Total Warfare p. 9): not offered at Introductory.
  const infantryOffered = familyOffered(edition, "infantry") && levelAtLeast(level ?? "standard", "standard");
  const infantryPicked = type === "infantry" && infantryOffered;
  const buildProto = async () => {
    if (!storage || !draft.chassis.trim() || missing !== "") return;
    const made = newProtoRecord({ chassis: draft.chassis.trim(), model: draft.model.trim(), tons: protoTons, walk: protoWalk, year: yearTyped, ...(eraChosen ? { era: eraChosen.id } : {}), rulesLevel: level, editionId: edition });
    const protoStorage = await openProtoStorage().catch(() => undefined);
    if (!protoStorage || !(await attempt(STORAGE_WRITE_FAILED, () => protoStorage.save(made)))) return;
    void navigate(protoEditorHref(made.id));
  };

  // The Combat Vehicles the rules level offers (hidden below, never marked). An edition with a vehicle book of its own offers the types on that book's Vehicle Table and cites that book.
  const vehicleBook = vehicleBookOf(edition);
  const vehicleOptions = vehicleMotivesFor(edition, level).map((m) => ({
    id: m.id,
    label: m.label,
    note: `${m.label}: a combat vehicle of up to ${String(m.maxTons)} tons, built under ${vehicleBook === undefined ? "TechManual" : `${pageOf(vehicleBook, vehicleBook.typePage)},`} and opened in the vehicle editor.`,
    row: m,
  }));
  const vehiclePicked = type === "vehicle" && aeroPicked === undefined ? (vehicleOptions.find((option) => option.id === vehicleType) ?? vehicleOptions[0]) : undefined;
  const vehicleTonnage = vehicleTons ?? vehicleStartTons(vehiclePicked?.id ?? "");
  // Omni is offered where the family says an OmniVehicle may be built (hidden elsewhere, never marked): a combat vehicle motive type, under the current rules.
  const vehicleOmniOffered = vehiclePicked !== undefined && vehicleAllowed({ motive: vehiclePicked.row.id, editionId: edition }).ok;
  const buildVehicle = async () => {
    if (!storage || !vehiclePicked || !draft.chassis.trim() || vehicleTonnage < 1 || missing !== "") return;
    const fields = {
      chassis: draft.chassis.trim(),
      model: draft.model.trim(),
      motive: vehiclePicked.row.id,
      techBase,
      tons: vehicleTonnage,
      cruise: Math.max(vehiclePicked.row.minCruise ?? 1, vehicleCruise),
      year: yearTyped,
      ...(eraChosen ? { era: eraChosen.id } : {}),
      rulesLevel: level,
    };
    const id = crypto.randomUUID();
    const vehicleStorage = await openVehicleStorage().catch(() => undefined);
    if (!vehicleStorage) return;
    // An OmniVehicle is a chassis (its fixed base and a Prime to start) and is saved as one.
    const wrote = vehicleOmniOffered && vehicleOmniWanted ? () => vehicleStorage.saveChassis(newVehicleChassis(fields, edition, id)) : () => vehicleStorage.save(newVehicleRecord({ ...fields, id, editionId: edition }));
    if (!(await attempt(STORAGE_WRITE_FAILED, wrote))) return;
    void navigate(vehicleEditorHref(id));
  };

  // The Support Vehicle motive types the rules level offers (hidden below, never marked).
  // A Clan unit needs the Clan tech base to exist in the year (IO:AE p. 17); the book prints no motive type dates, so year and tech base cut the list only that far.
  const svTimeOk = techBase !== "clan" || clanInTime({ editionId: edition, year: yearTyped, era: eraChosen?.id });
  const svOptions = SV_MOTIVES.filter((m) => familyOffered(edition, "support-vehicle") && svTimeOk && levelAtLeast(level ?? "standard", m.level)).map((m) => ({ id: m.id, label: `Support vehicle: ${m.label}`, note: `${m.label}: a Support Vehicle of up to ${String(m.maxTons)} tons, built under ${m.id === "rail" ? "Tactical Operations: Advanced Units and Equipment" : "TechManual"} and opened in the Support Vehicle editor.`, row: m }));
  const svPicked = type === "support-vehicle" ? (svOptions.find((option) => option.id === svType) ?? svOptions[0]) : undefined;
  const svTonnage = svTons ?? svStartTons(svPicked?.id ?? "");
  const buildSv = async () => {
    if (!storage || !svPicked || !draft.chassis.trim() || svTonnage < 0.1 || missing !== "") return;
    const made = newSvRecord({
      id: crypto.randomUUID(),
      chassis: draft.chassis.trim(),
      model: draft.model.trim(),
      motive: svPicked.row.id as SvMotiveId,
      techBase,
      tons: svTonnage,
      cruise: svPicked.row.id === "airship" ? Math.min(2, svCruise) : svCruise,
      year: yearTyped,
      ...(eraChosen ? { era: eraChosen.id } : {}),
      rulesLevel: level,
      editionId: edition,
    });
    const svStorage = await openSvStorage().catch(() => undefined);
    if (!svStorage || !(await attempt(STORAGE_WRITE_FAILED, () => svStorage.save(made)))) return;
    void navigate(svEditorHref(made.id));
  };

  // Battle armor: offered at the levels that include it (Standard and above) while some weight class exists for the year and tech base (hide, do not mark).
  const baSubject = { techBase: techBase === "clan" ? ("clan" as const) : ("inner-sphere" as const), year: yearTyped, era: eraChosen?.id, rulesLevel: level, editionId: edition };
  const listed = listedUnits(ruleset);
  // Under an edition whose book lists fixed platoon types, the types the chosen level offers (Maximum Tech's, from Level Three); the one chosen gives way to the first when the level no longer offers it.
  const infantryEntries = listed ? platoonEntriesOffered(listed, ruleset, level) : [];
  const infantryChosen = infantryEntries.find((e) => e.id === infantryType)?.id ?? infantryEntries[0]?.id;
  // Under an edition whose book lists fixed suits, the form asks for a suit of the chosen tech base and no weight class (hide, do not mark).
  // A suit the book gives to both bases (The BattleTech Compendium's point, p. 46) is offered under either.
  const baSuits = listed && familyOffered(edition, "battlearmor") && techBase !== "mixed" ? (listed.suits?.entries ?? []).filter((s) => suitBases(s).includes(baSubject.techBase)) : [];
  const baSuitChosen = baSuits.find((s) => s.id === baSuit) ?? baSuits[0];
  const baClasses = !listed && familyOffered(edition, "battlearmor") && suitOffered(level) && techBase !== "mixed" ? weightClassChoices(baSubject) : [];
  // The pages of the suit's tables: one page where the book prints them on one (The BattleTech Compendium, p. 46), a range where it spreads them.
  // A book that lists platoons and no suit has no such pages (The BattleTech Manual, 1987), so nothing is said of them.
  const suitTables = listed?.suits;
  const suitsAt = suitTables === undefined ? "" : suitTables.tablesPage === suitTables.lastPage ? `p. ${String(suitTables.tablesPage)}` : `pp. ${String(suitTables.tablesPage)}-${String(suitTables.lastPage)}`;
  const baOptions = baClasses.length === 0 && baSuits.length === 0 ? [] : listed ? [{ id: "battlearmor", label: "Battle armor", note: `Battle armor: one of the book's named suits, opened in the battle armor editor. ${ruleset.rules?.name ?? "The book"}${suitsAt === "" ? "" : `, ${suitsAt}`}.` }] : [{ id: "battlearmor", label: "Battle armor", note: "Battle armor: a squad or Point of suits, built under TechManual and opened in the battle armor editor. TechManual, p. 160." }];
  const baPicked = type === "battle-armor" ? baOptions[0] : undefined;
  const baClassId = baClasses.find((row) => row.id === baClass)?.id ?? baClasses[0]?.id ?? WEIGHT_CLASSES[1]?.id ?? "light";

  const buildBa = async () => {
    if (!storage || !baPicked || !draft.chassis.trim() || missing !== "") return;
    if (listed && baSuitChosen) {
      const suited = { ...newListedBattleArmor(edition, baSuitChosen, undefined, baSubject.techBase), name: { chassis: draft.chassis.trim(), model: draft.model.trim() } };
      const listedStorage = await openBaStorage().catch(() => undefined);
      if (!listedStorage || !(await attempt(STORAGE_WRITE_FAILED, () => listedStorage.save(suited)))) return;
      setBaListed((n) => n + 1);
      void navigate(baEditorHref(suited.id));
      return;
    }
    const made = newBaRecord(
      { id: crypto.randomUUID(), chassis: draft.chassis.trim(), model: draft.model.trim(), techBase: baSubject.techBase, year: yearTyped, ...(eraChosen ? { era: eraChosen.id } : {}), rulesLevel: level, weightClass: baClassId as (typeof WEIGHT_CLASSES)[number]["id"], body: baClassId === "pal" ? "humanoid" : baBody },
      edition,
    );
    const baStorage = await openBaStorage().catch(() => undefined);
    if (!baStorage || !(await attempt(STORAGE_WRITE_FAILED, () => baStorage.save(made)))) return;
    setBaListed((n) => n + 1);
    void navigate(baEditorHref(made.id));
  };

  const buildAero = async () => {
    const aeroTonnage = aeroTons ?? startTons(aeroRow ?? undefined);
    if (!storage || !aeroPicked || !aeroRow || !draft.chassis.trim() || aeroTonnage <= 0 || missing !== "") return;
    const made = newAeroRecord(
      {
        id: crypto.randomUUID(),
        chassis: draft.chassis.trim(),
        model: draft.model.trim(),
        unitType: aeroPicked.id as AeroType,
        techBase,
        tons: aeroTonnage,
        safeThrust: aeroThrust,
        year: yearTyped,
        ...(eraChosen ? { era: eraChosen.id } : {}),
        rulesLevel: level,
      },
      DEFAULT_AERO_EDITION,
    );
    const aeroStorage = await openAeroStorage().catch(() => undefined);
    if (!aeroStorage || !(await attempt(STORAGE_WRITE_FAILED, () => aeroStorage.save(made)))) return;
    void navigate(editorHref(made.id));
  };

  const build = async () => {
    if (protoPicked) return buildProto();
    if (baPicked) return buildBa();
    if (aeroPicked) return buildAero();
    if (vehiclePicked) return buildVehicle();
    if (svPicked) return buildSv();
    if (infantryPicked) {
      if (missing !== "" || !draft.chassis.trim()) return;
      const id = await startInfantry({ name: draft.chassis.trim(), model: draft.model.trim(), techBase, year: yearTyped, era: eraChosen?.id, rulesLevel: level, ...(listed ? { editionId: edition, platoonType: infantryChosen } : {}) }).catch(() => undefined);
      if (id === undefined) setProblem(STORAGE_WRITE_FAILED);
      else void navigate(`/battletech/classic/infantry-editor?id=${encodeURIComponent(id)}`);
      return;
    }
    if (!storage || !draft.chassis.trim() || missing !== "") return;
    const options = { ...draft, rulesLevel: level, techBase, configuration, tons, chassis: draft.chassis.trim(), model: draft.model.trim(), walk: Math.min(draft.walk, walks.at(-1) ?? 1), year: yearTyped };
    // An OmniMech is a chassis (its fixed base and a Prime to start) and is saved as one.
    const made = unitType === "omnimech" ? newOmniChassis(options, edition, crypto.randomUUID()) : newRecord({ ...options, unitType }, edition, crypto.randomUUID());
    if ("mounts" in made) {
      setYear(made, yearTyped);
      if (eraChosen) made.era = eraChosen.id;
    }
    fitToEdition(made);
    if (!(await attempt(STORAGE_WRITE_FAILED, () => ("base" in made ? storage.saveOmni(made) : storage.save(made))))) return;
    void navigate(`/battletech/classic/editor?id=${encodeURIComponent(made.id)}`);
  };

  const cancel = () => {
    setConfirming(undefined);
    openerRef.current?.focus();
  };

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const chosen = input.files?.[0];
    if (!chosen || !storage) return;
    say("");
    setOfferGothic(false);
    let message = "";
    if (chosen.size > MAX_LIBRARY_BYTES) {
      message = "That file is too large to be a 'Mech file.";
    } else {
      let parsed: unknown;
      try {
        parsed = JSON.parse(await chosen.text());
      } catch {
        message = chosen.size > MAX_IMPORT_BYTES ? "That file is too large to be a 'Mech file." : "That file is not a 'Mech file.";
      }
      const kindOf = typeof parsed === "object" && parsed !== null && "kind" in parsed ? parsed.kind : undefined;
      const wrong = message ? undefined : wrongGameMessage("classic", fileGame(parsed));
      if (wrong) {
        message = wrong;
        setOfferGothic(true);
      }
      // Jeff's BattleTech Tools and OmniMech Lab write designs without a kind of their own.
      const readers = !message && kindOf === undefined && typeof parsed === "object" ? await import("../rules/builder-files/jbt-file") : undefined;
      const others = readers?.jsonDesigns(parsed);
      if (!message && kindOf !== "library" && !others && chosen.size > MAX_IMPORT_BYTES) message = "That file is too large to be a 'Mech file.";
      if (!message && others) {
        const said: string[] = [];
        let count = 0;
        const done = await attempt(STORAGE_WRITE_FAILED, async () => {
          const catalog = await loadCatalog();
          for (const read of others.read) {
            const design = read(catalog, edition, new Date().toISOString(), () => crypto.randomUUID());
            const notes = [...design.notes];
            if ("failed" in design) notes.push(`Not imported. ${design.failed}`);
            else {
              count += 1;
              if ("chassis" in design) {
                const chassis = fitToEdition(design.chassis);
                await storage.saveOmni(chassis);
                notes.unshift(...lackNotes(chassis.editionId, omniImportLacks(chassis, catalog)));
              } else {
                const record = fitToEdition(withLevel(design.record, catalog));
                await storage.save(record);
                notes.unshift(...lackNotes(record.editionId, importLacks(record, catalog)));
              }
            }
            if (notes.length > 0) said.push(`${design.name}: ${notes.join(" ")}`);
          }
        });
        if (done && (await reload(storage))) say(withLacks(`${plural(count, "design")} ${others.said}`, said));
      } else if (!message && kindOf === "library") {
        const library = fromLibraryFile(parsed);
        if (!library.ok) message = library.message;
        else {
          // What each design's edition lacks of it, named by design, as a single import says it (plan 1998, task 13).
          const lacking: string[] = [];
          const done = await attempt(STORAGE_WRITE_FAILED, async () => {
            const catalog = await loadCatalog();
            const used = new Set((await storage.list()).map((e) => e.id));
            const idFor = (id: string) => {
              const next = used.has(id) ? crypto.randomUUID() : id;
              used.add(next);
              return next;
            };
            for (const record of library.mechs) {
              const fitted = fitToEdition({ ...withLevel(record, catalog), id: idFor(record.id) });
              await storage.save(fitted);
              const notes = lackNotes(fitted.editionId, importLacks(fitted, catalog));
              if (notes.length > 0) lacking.push(`${nameOf(fitted) || "Unnamed 'Mech"}: ${notes.join(" ")}`);
            }
            for (const chassis of library.omnis) {
              const fitted = fitToEdition({ ...chassis, id: idFor(chassis.id) });
              await storage.saveOmni(fitted);
              const notes = lackNotes(fitted.editionId, omniImportLacks(fitted, catalog));
              if (notes.length > 0) lacking.push(`${fitted.name.chassis.trim() || "Unnamed OmniMech"}: ${notes.join(" ")}`);
            }
          });
          if (done && (await reload(storage))) say(withLacks(`${plural(library.mechs.length + library.omnis.length, "design")} imported.`, lacking));
        }
      } else if (!message) {
        const result = kindOf === "omni" ? fromOmniFile(parsed) : fromMechFile(parsed);
        if (!result.ok) {
          message = result.message;
        } else if ("chassis" in result) {
          let lacking: string[] = [];
          const done = await attempt(STORAGE_WRITE_FAILED, async () => {
            const taken = (await storage.list()).some((e) => e.id === result.chassis.id);
            const chassis = fitToEdition(taken ? { ...result.chassis, id: crypto.randomUUID() } : result.chassis);
            await storage.saveOmni(chassis);
            lacking = lackNotes(chassis.editionId, omniImportLacks(chassis, await loadCatalog()));
          });
          if (done && (await reload(storage))) say(withLacks("OmniMech imported.", lacking));
        } else {
          let lacking: string[] = [];
          const done = await attempt(STORAGE_WRITE_FAILED, async () => {
            const taken = (await storage.list()).some((e) => e.id === result.record.id);
            const catalog = await loadCatalog();
            const record = fitToEdition(withLevel(result.record, catalog));
            await storage.save(taken ? { ...record, id: crypto.randomUUID() } : record);
            lacking = lackNotes(record.editionId, importLacks(record, catalog));
          });
          if (done && (await reload(storage))) say(withLacks("'Mech imported.", lacking));
        }
      }
    }
    if (message) setProblem(message);
    input.value = "";
  };

  /** A file downloaded from a Mordel unit page: a 'Mech file opens in the editor, unsaved, for the player to review. */
  const uploadMordel = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    await openUnitFiles([...(input.files ?? [])]);
    input.value = "";
  };
  /** A sheet the player copied from a page goes the way of a file that holds it. */
  const readPasted = async () => {
    if (pasted.trim() === "") return;
    const sheet = new TextEncoder().encode(pasted);
    if (sheetsIn(pasted) > 0) await openUnitFiles([new File([sheet], "sheet.txt", { type: "text/plain" })]);
    else {
      say("");
      setProblem("We found no 'Mech sheet in that text. Copy it from the tonnage to the last weapon: we need the internal structure, movement, armor and weapons lines. Nothing was imported.");
    }
  };
  const openUnitFiles = async (picked: File[]) => {
    // The one second file that goes with a design is The Drawing Board's write-up.
    const isWriteUp = (file: File) => /\.hst$/i.test(file.name);
    const writeUpFile = picked.length === 2 ? picked.find(isWriteUp) : undefined;
    const chosen = picked.find((file) => file !== writeUpFile);
    if (!chosen) return;
    say("");
    setOfferAs(false);
    setElsewhere(undefined);
    let message = "";
    const oneAtATime = "Choose one design at a time. Only a Drawing Board design (.dbm) takes a second file, its write-up (.hst). Nothing was imported.";
    if (picked.length > 1 && !(writeUpFile && /\.dbm$/i.test(chosen.name))) message = oneAtATime;
    else if (writeUpFile && writeUpFile.size > MAX_IMPORT_BYTES) message = "That write-up is too large to be a Drawing Board file.";
    else if (chosen.size > MAX_IMPORT_BYTES) message = "That file is too large to be a Mordel file.";
    else if (/\.pdf$/i.test(chosen.name)) message = wrongFileMessage("pdf", "mtf");
    else {
      try {
        // An old builder's file is told by its first bytes; it holds a 'Mech and goes the way of a 'Mech file, a vehicle (.hmv, .saw, .vehicle, a RemLab .xml) and goes the way of a vehicle file, or an aerospace unit (.hma, .air, .xml), ProtoMech (.hml, .xml), battle suit (.hmb) or building (.xml), each with its own way.
        const bytes = new Uint8Array(await chosen.arrayBuffer());
        const builder = builderKind(bytes);
        const aeroBuilder = isAeroBuilder(builder);
        const protoBuilder = builder === "hml" || builder === "remlab-proto";
        const text = builder ? "" : await chosen.text();
        const kind = isVehicleBuilder(builder) ? "blk" : builder ? "mtf" : fileKind(text, chosen.name);
        // A file of another kind than this page's is not imported, silently or otherwise: the page says what it holds and offers to switch to that kind.
        const holds = builder ? (aeroBuilder ? "aero" : isVehicleBuilder(builder) ? "vehicle" : protoBuilder ? "protomech" : builder === "hmb" ? "battle-armor" : builder === "remlab-building" ? "building" : "mech") : kind === "mtf" || kind === "blk" ? fileUnitType(text, kind) : undefined;
        const otherKind = holds !== undefined && holds !== type ? holds : undefined;
        const opened = otherKind !== undefined ? undefined : aeroBuilder ? openAeroBuilderFile(bytes, edition) : protoBuilder ? openProtoBuilderFile(bytes, edition) : builder === "hmb" ? openBaBuilderFile(bytes, edition) : builder === "remlab-building" ? openBuildingBuilderFile(bytes, edition) : kind === "blk" && !builder ? openBlkFile(text, edition) : undefined;
        if (otherKind !== undefined) {
          const held = classicTypeRow(otherKind).one;
          message = `This file holds ${/^[aeiou]/.test(held) ? "an" : "a"} ${held}, and this page imports ${here.lower}. Nothing was imported.`;
          setElsewhere(otherKind);
        } else if (opened) {
          // Every .blk family but the combat vehicle, and an old builder's aerospace unit or ProtoMech (./megamekImport.ts): saved in its own store and opened in its editor with the import notes.
          const result = await opened;
          if (result.ok) void navigate(result.href, { state: { notes: result.notes, listedOffer: result.listedOffer } });
          else message = result.message;
        } else if (kind === "blk") {
          // A vehicle file: saved in the vehicle store (the vehicle editor opens saved vehicles only) and opened there with the import notes.
          // An OmniVehicle's file is one configuration, so it comes in as a chassis rebuilt from the items the file marks as pods.
          const catalog = await loadCatalog();
          const place = importEdition(edition, "vehicle");
          const newId = () => crypto.randomUUID();
          const now = new Date().toISOString();
          const old = builder ? fromVehicleBuilderFile(bytes, catalog, place.editionId, now, newId) : undefined;
          const result = old ?? fromBlk(text, catalog, place.editionId, now, newId);
          if (!result.ok) message = result.message;
          else {
            const vehicles = await openVehicleStorage();
            const levelNote = (rulesLevel: RulesLevel | undefined, editionId: string) =>
              asksLevels(rulesetOf(editionId)) ? [`Rules level set to ${levelRow(rulesLevel ?? DEFAULT_LEVEL, rulesetOf(editionId)).label}, the lowest level that accepts everything this design uses.`] : [];
            const placed = place.note ? [place.note] : [];
            const saved = async (write: () => Promise<void>) =>
              write().then(
                () => true,
                () => {
                  message = STORAGE_WRITE_FAILED;
                  return false;
                },
              );
            const set = old?.ok ? old.set : undefined;
            if (set !== undefined || result.fixedIds !== undefined || (old?.ok && old.omni)) {
              // A Solaris Armor Werks file holds the base and every configuration.
              const omni = set !== undefined ? importVehicleOmniSet(set.base, set.variants, catalog, newId) : importVehicleOmniSingle(result.record, catalog, newId, "A vehicle file holds one configuration.", result.fixedIds);
              const chassis = fitToEdition(omni.chassis);
              if (await saved(() => vehicles.saveChassis(chassis)))
                void navigate(vehicleEditorHref(chassis.id), { state: { notes: [...placed, ...levelNote(chassis.rulesLevel, chassis.editionId), ...lackNotes(chassis.editionId, vehicleChassisImportLacks(chassis, catalog)), ...omni.notes, ...result.notes] } });
            } else {
              const record = fitToEdition(result.record);
              if (await saved(() => vehicles.save(record)))
                void navigate(vehicleEditorHref(record.id), { state: { notes: [...placed, ...levelNote(record.rulesLevel, record.editionId), ...lackNotes(record.editionId, vehicleImportLacks(record, catalog)), ...result.notes] } });
            }
          }
        } else if (kind !== "mtf") {
          message = wrongFileMessage(kind, "mtf");
          setOfferAs(kind === "as-conversion");
        } else {
          const catalog = await loadCatalog();
          const now = new Date().toISOString();
          const result: BuilderImport = (builder ? fromBuilderFile(bytes, catalog, edition, now, () => crypto.randomUUID(), writeUpFile ? new Uint8Array(await writeUpFile.arrayBuffer()) : undefined, chosen.name) : undefined) ?? fromMtf(text, catalog, edition, now, () => crypto.randomUUID());
          if (!result.ok) message = result.message;
          else if ("library" in result && result.library) {
            // A library of designs: each is saved, and the page stays.
            const { library } = result;
            const store = storage ?? (await openFamilyStorage());
            const lacking: string[] = [];
            const done = await attempt(STORAGE_WRITE_FAILED, async () => {
              for (const design of library) {
                const record = fitToEdition(design);
                await store.save(record);
                const lacks = lackNotes(record.editionId, importLacks(record, catalog));
                if (lacks.length > 0) lacking.push(`${nameOf(record) || "Unnamed 'Mech"}: ${lacks.join(" ")}`);
              }
            });
            if (done && (await reload(store))) say(withLacks(`${plural(library.length, "design")} imported.`, [...result.notes, ...lacking]));
          } else if (result.fixedIds !== undefined || result.omni) {
            // An OmniMech file that marks its pods comes in as a chassis: the base and the file's configuration, saved and opened in the editor.
            // The store is opened here if the page has not opened it yet, so a file chosen at once is not read as a plain 'Mech.
            // A builder's file that holds the base and every configuration gives them all; its arms are the file's own, so the note on Mordel's says nothing here.
            const set = result.omni ? importOmniSet(result.omni.base, result.omni.variants, () => crypto.randomUUID()) : undefined;
            const omni = set
              ? { ...set, notes: set.notes.filter((note) => !note.startsWith("Mordel leaves out")) }
              : importOmniSingle(result.record, catalog, () => crypto.randomUUID(), builder ? "We read one configuration." : "A unit file holds one configuration.", result.fixedIds);
            const chassis = fitToEdition(omni.chassis);
            try {
              await (storage ?? (await openFamilyStorage())).saveOmni(chassis);
              void navigate(`/battletech/classic/editor?id=${encodeURIComponent(chassis.id)}`, { state: { notes: [...lackNotes(chassis.editionId, omniImportLacks(chassis, catalog)), ...omni.notes, ...result.notes] } });
            } catch {
              message = STORAGE_WRITE_FAILED;
            }
          } else {
            // The draft opens with what the edition it is read into lacks of it, as the Mordel import page says it (plan 1998, task 13).
            const draft = fitToEdition(result.record);
            void navigate("/battletech/classic/editor", { state: { draft, notes: [...lackNotes(draft.editionId, importLacks(draft, catalog)), ...result.notes] } });
          }
        }
      } catch {
        message = "We could not read that file.";
      }
    }
    if (message) setProblem(message);
  };

  // The new-unit form of the kind on show; a kind the edition does not build has none. A family with several kinds (vehicle motives, aerospace types) gets one list of them.
  const vehicleChosen = vehiclePicked?.id ?? (type === "vehicle" ? aeroPicked?.id : undefined);
  const kinds =
    vehicleChosen !== undefined
      ? { options: [...vehicleOptions, ...aeroOptions], chosen: vehicleChosen, onChoose: (id: string) => { setVehicleType(id); setVehicleTons(undefined); setAeroTons(undefined); } }
      : svPicked !== undefined
        ? { options: svOptions, chosen: svPicked.id, onChoose: (id: string) => { setSvType(id); setSvTons(undefined); } }
        : aeroPicked !== undefined
          ? { options: aeroOptions, chosen: aeroPicked.id, onChoose: (id: string) => { setAeroType(id); setAeroTons(undefined); } }
          : undefined;
  // What the kind on show is and where its rules are, said under the heading when it has no list of kinds to choose from.
  const kindNote = vehiclePicked?.note ?? svPicked?.note ?? aeroPicked?.note ?? (protoPicked ? protoOptions[0]?.note : undefined) ?? baPicked?.note ?? (infantryPicked ? INFANTRY_CHOICE.note : undefined);
  const levelField = (
    <LevelSelect
      id="bt-new-level"
      record={draft}
      ruleset={ruleset}
      onChange={(rulesLevel) => {
        // A tech base the new level does not offer gives way to Inner Sphere (Clan below Standard, Mixed below Advanced).
        const fits = techBaseChoices(rulesLevel, "inner-sphere", when).some(([value]) => value === draft.techBase);
        setDraft({ ...draft, rulesLevel, techBase: fits ? draft.techBase : "inner-sphere" });
      }}
    />
  );
  const formReady = type === "mech" || protoPicked || vehiclePicked !== undefined || svPicked !== undefined || baPicked !== undefined || aeroPicked !== undefined || infantryPicked;

  const askDelete = (target: { id: string; name: string }, opener: HTMLElement) => {
    openerRef.current = opener;
    setConfirming(target);
  };

  return (
    <div className="sr-page">
      <h1>Classic BattleTech</h1>
      {storage && !storage.persistent && (
        <p className="bt-warning">This browser is not letting us save. Your 'Mechs last until you close this tab.</p>
      )}
      <div role="status">{status}</div>
      <div role="alert" className="bt-problem">
        {problem}
      </div>
      {offerGothic && (
        <p>
          <Link className="sr-action" to={`${baseOf("gothic")}/home`}>
            Go to the Gothic home
          </Link>
        </p>
      )}
      {offerAs && (
        <p>
          <Link className="sr-action" to="/battletech/alpha-strike/home">
            Go to the Alpha Strike home
          </Link>
        </p>
      )}
      {elsewhere && (
        <p>
          <Link className="sr-action" to={homeHref(elsewhere)}>
            {`Switch to ${classicTypeRow(elsewhere).label} to import it`}
          </Link>
        </p>
      )}

      <section className="bt-section bt-edition" aria-labelledby="bt-edition">
        <h2 id="bt-edition">Built under</h2>
        <div className="bt-field">
          <label htmlFor="bt-edition-select">Edition</label>
          <select
            id="bt-edition-select"
            value={edition}
            onChange={(event) => {
              void chooseEdition(event.target.value);
            }}
          >
            {offeredEditions().map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </div>
        <div className="bt-hint">
          {bookLine && <p>{bookLine}</p>}
          {ruleset.rules === undefined && (
            <p>
              The two current editions build from the TechManual; the Core Rulebook publishes no construction rules. They differ in the play book the sheet and the
              rules check cite.
            </p>
          )}
        </div>
      </section>

      <UnitTypeNav current={type} href={homeHref} />

      <PageTabs label="Classic BattleTech">
        <PagePart id="saved" name={`Your ${here.lower}`}>
          {type === "mech" && (
          <section className="bt-section" aria-labelledby="bt-saved">
            <h2 id="bt-saved" ref={headingRef} tabIndex={-1}>
              Your 'Mechs
            </h2>
            {entries.length > 0 && savedHint !== "" && <p className="bt-hint">{savedHint}</p>}
            <TonnageLimit units={entries.flatMap((entry) => (entry.record ? [{ editionId: entry.record.editionId, tons: entry.record.tons }] : []))} />
            {!listLoaded ? (
              <p role="status">Loading your &apos;Mechs.</p>
            ) : storage && entries.length === 0 ? (
              <div className="bt-empty">
                {/* Its alt text is made from its entry in ../artwork/images.ts; terms: ../artwork/NOTICE.md. */}
                <img src={EMPTY_BAY.src} alt={imageAlt(EMPTY_BAY)} width={1200} height={670} />
                <p ref={emptyRef} tabIndex={-1}>
                  No 'Mechs saved yet.
                </p>
              </div>
            ) : (
              <ul className="bt-list">
                {entries.map((entry) => {
                  const record = entry.record;
                  const chassis = entry.chassis;
                  if (chassis) {
                    const name = chassis.name.chassis.trim() || "Unnamed OmniMech";
                    return (
                      <li key={`omni-${entry.id}`} className="bt-row">
                        <span className="bt-row__text">
                          <strong>{name}</strong> OmniMech, {chassis.tons} tons, {plural(chassis.configurations.length, "configuration")}
                          <span className="bt-row__credit">
                            Base chassis: <OfficialBadge record={resolveBase(chassis)} />
                          </span>
                          <span className="bt-row__credit">Built under {editionName(chassis.editionId)}</span>
                        </span>
                        <span className="bt-row__actions">
                          <button
                            type="button"
                            className="bt-button bt-button--secondary"
                            aria-expanded={open.has(entry.id)}
                            aria-controls={`omni-configs-${entry.id}`}
                            aria-label={`Configurations of ${name}`}
                            onClick={() => {
                              const next = new Set(open);
                              if (next.has(entry.id)) next.delete(entry.id);
                              else next.add(entry.id);
                              setOpen(next);
                              if (!catalog) void loadCatalog().then(setCatalog);
                            }}
                          >
                            Configurations
                          </button>
                          <Link className="bt-button" aria-label={`Open ${name}`} to={`/battletech/classic/editor?id=${encodeURIComponent(chassis.id)}`}>
                            Open
                          </Link>
                          <Link className="bt-button bt-button--secondary" aria-label={`Record sheet for ${name}`} to={`/battletech/classic/sheet?id=${encodeURIComponent(chassis.id)}`}>
                            Record sheet
                          </Link>
                          <button type="button" className="bt-button bt-button--secondary" aria-label={`Duplicate ${name}`} onClick={() => { void duplicateOmni(chassis); }}>
                            Duplicate
                          </button>
                          <button type="button" className="bt-button bt-button--secondary" aria-label={`Copy to another edition: ${name}`} onClick={() => { void askCopy(name, { chassis }); }}>
                            Copy to another edition
                          </button>
                          <button
                            type="button"
                            className="bt-button bt-button--secondary"
                            aria-label={`Export ${name}`}
                            onClick={() => {
                              downloadOmni(chassis);
                              say("Export started.");
                            }}
                          >
                            Export
                          </button>
                          <button type="button" className="bt-button bt-button--secondary" aria-label={`Delete ${name}`} onClick={(event) => { askDelete({ id: entry.id, name }, event.currentTarget); }}>
                            Delete
                          </button>
                        </span>
                        <div id={`omni-configs-${entry.id}`} className="bt-row__configs" hidden={!open.has(entry.id)}>
                          {open.has(entry.id) && <Configurations chassis={chassis} catalog={catalog} onDownload={(record) => { void downloadMtf(record); }} />}
                        </div>
                      </li>
                    );
                  }
                  if (!record) {
                    return (
                      <li key={entry.id} className="bt-row">
                        <span className="bt-row__text">This saved 'Mech cannot be read. {entry.unreadable}</span>
                        <span className="bt-row__actions">
                          <button
                            type="button"
                            className="bt-button bt-button--secondary"
                            onClick={(event) => {
                              askDelete({ id: entry.id, name: "this 'Mech" }, event.currentTarget);
                            }}
                          >
                            Delete
                          </button>
                        </span>
                      </li>
                    );
                  }
                  const name = nameOf(record);
                  return (
                    <li key={entry.id} className="bt-row">
                      <span className="bt-row__text">
                        <strong>{name}</strong> {record.tons} tons
                        <span className="bt-row__credit">
                          <OfficialBadge record={record} />
                        </span>
                        <span className="bt-row__credit">
                          Built under {editionName(record.editionId)}
                        </span>
                        {record.source?.kind === "mordel" && (
                          <span className="bt-row__credit">
                            Designed by {record.source.designer || "an unnamed designer"} on mordel.net
                          </span>
                        )}
                      </span>
                      <span className="bt-row__actions">
                        <Link
                          className="bt-button"
                          aria-label={`Open ${name}`}
                          to={`/battletech/classic/editor?id=${encodeURIComponent(record.id)}`}
                        >
                          Open
                        </Link>
                        <Link
                          className="bt-button bt-button--secondary"
                          aria-label={`Record sheet for ${name}`}
                          to={`/battletech/classic/sheet?id=${encodeURIComponent(record.id)}`}
                        >
                          Record sheet
                        </Link>
                        <button
                          type="button"
                          className="bt-button bt-button--secondary"
                          aria-label={`Duplicate ${name}`}
                          onClick={() => {
                            void duplicate(record);
                          }}
                        >
                          Duplicate
                        </button>
                        <button
                          type="button"
                          className="bt-button bt-button--secondary"
                          aria-label={`Copy to another edition: ${name}`}
                          onClick={() => {
                            void askCopy(name, { record });
                          }}
                        >
                          Copy to another edition
                        </button>
                        <button
                          type="button"
                          className="bt-button bt-button--secondary"
                          aria-label={`Export ${name}`}
                          onClick={() => {
                            downloadMech(record);
                            say("Export started.");
                          }}
                        >
                          Export
                        </button>
                        {mtfBlocked(record) === undefined && (
                          <button
                            type="button"
                            className="bt-button bt-button--secondary"
                            aria-label={`Download for MegaMekLab (.mtf): ${name}`}
                            onClick={() => {
                              void downloadMtf(record);
                            }}
                          >
                            Download for MegaMekLab (.mtf)
                          </button>
                        )}
                        <button
                          type="button"
                          className="bt-button bt-button--secondary"
                          aria-label={`Delete ${name}`}
                          onClick={(event) => {
                            askDelete({ id: entry.id, name }, event.currentTarget);
                          }}
                        >
                          Delete
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
            {entries.some((e) => e.record !== undefined || e.chassis !== undefined) && (
              <p>
                <button
                  type="button"
                  className="bt-button bt-button--secondary"
                  onClick={() => {
                    downloadLibrary(entries);
                    const left = entries.filter((e) => !e.record && !e.chassis).length;
                    say(left === 0 ? "Export started." : `Export started. ${plural(left, "saved design")} that cannot be read ${left === 1 ? "was" : "were"} left out.`);
                  }}
                >
                  Export all
                </button>
              </p>
            )}
            {copying && (
              <CopyEdition
                name={copying.name}
                editionId={copying.editionId}
                family={"record" in copying.unit ? mechTypeOf(copying.unit.record).id : "omnimech"}
                lacksFor={copyLacks}
                onCopy={(target) => {
                  void copyTo(target);
                }}
                onClose={() => {
                  setCopying(undefined);
                }}
              />
            )}
            {confirming && (
              <div
                className="bt-confirm"
                role="group"
                aria-label="Confirm delete"
                onKeyDown={(event) => {
                  if (event.key === "Escape") cancel();
                }}
              >
                <p>{`Delete ${confirming.name}? This cannot be undone.`}</p>
                <span className="bt-row__actions">
                  <button
                    type="button"
                    className="bt-button"
                    onClick={() => {
                      void remove(confirming.id);
                    }}
                  >
                    Delete
                  </button>
                  <button type="button" ref={keepRef} className="bt-button bt-button--secondary" onClick={cancel}>
                    Keep
                  </button>
                </span>
              </div>
            )}
          </section>
          )}

          {type === "protomech" && <ProtoSavedUnits />}
          {type === "vehicle" && <VehicleShelf key={`vehicles-${vehiclesListed}`} />}
          {type === "support-vehicle" && <SvShelf />}
          {type === "building" && <BuildingShelf />}
          {type === "battle-armor" && <SavedBattleArmor key={baListed} />}
          {type === "infantry" && (
            <div className="bt-section">
              <InfantrySaved />
            </div>
          )}
          {type === "aero" && (
            <section className="bt-section" aria-labelledby="bt-aero-saved">
              <h2 id="bt-aero-saved">Your aerospace units</h2>
              <p>Aerospace units are kept with the AeroTech editions, on the AeroTech home. New units made below open there.</p>
              <p>
                <Link className="bt-button bt-button--secondary" to={AERO_HOME}>
                  Open your aerospace units (AeroTech home)
                </Link>
              </p>
            </section>
          )}
        </PagePart>
        {type !== "building" && (
          <PagePart id="new" name="New">
          <section className="bt-section" aria-labelledby="bt-add">
            <h2 id="bt-add">{`Add ${/^[aeiou]/i.test(here.one) ? "an" : "a"} ${here.one}`}</h2>
            {formReady ? (
            <form
              className="bt-new"
              aria-labelledby="bt-new-heading"
              onSubmit={(event) => {
                event.preventDefault();
                void build();
              }}
            >
              <h3 id="bt-new-heading">Build a new one</h3>
              <div className="bt-grid">
                <div className="bt-field">
                  <label htmlFor="bt-new-chassis">Name</label>
                  <input id="bt-new-chassis" required value={draft.chassis} onChange={(e) => setDraft({ ...draft, chassis: e.target.value })} />
                </div>
                <div className="bt-field">
                  <label htmlFor="bt-new-model">Model</label>
                  <input id="bt-new-model" value={draft.model} onChange={(e) => setDraft({ ...draft, model: e.target.value })} />
                </div>
                {type === "mech" && (
                  <TypeSelect
                    id="bt-new-type"
                    record={typed}
                    onChange={(next) => { setDraft({ ...draft, unitType: next }); }}
                  />
                )}
                {kindNote !== undefined && (kinds === undefined || kinds.options.length <= 1) && (
                  <span id="bt-new-kind-note" className="bt-hint bt-grid__wide">{kindNote}</span>
                )}
                {kinds !== undefined && kinds.options.length > 1 && (
                  <div className="bt-field bt-level">
                    <label htmlFor="bt-new-kind">Kind</label>
                    <select id="bt-new-kind" value={kinds.chosen} aria-describedby="bt-new-kind-note" onChange={(event) => { kinds.onChoose(event.target.value); }}>
                      {kinds.options.map((option) => (
                        <option key={option.id} value={option.id}>{option.label}</option>
                      ))}
                    </select>
                    <span id="bt-new-kind-note" className="bt-hint bt-level__note">{kinds.options.find((option) => option.id === kinds.chosen)?.note}</span>
                  </div>
                )}
                {levelField}
                {dated && (
                <div className="bt-grid__wide bt-yearera">
                  <div className="bt-field">
                    <label htmlFor="bt-new-year">Year</label>
                    <input
                      id="bt-new-year"
                      inputMode="numeric"
                      maxLength={4}
                      value={yearText}
                      aria-invalid={aboveIntroductory && yearTyped === null ? true : undefined}
                      aria-describedby="bt-new-year-hint"
                      onChange={(e) => { setYearText(e.target.value); }}
                    />
                  </div>
                  <div className="bt-field">
                    <label htmlFor="bt-new-era-pick">Era</label>
                    <select
                      id="bt-new-era-pick"
                      value={eraChosen?.id ?? ""}
                      title={eraChosen ? eraFull(eraChosen) : undefined}
                      aria-describedby={eraChosen ? eraCaptionId("bt-new-era-pick") : undefined}
                      onChange={(e) => {
                        const d: When = { year: yearTyped };
                        setEra(d, e.target.value);
                        setEraPick(d.era ?? "");
                        setYearText(d.year === null ? "" : String(d.year));
                      }}
                    >
                      <option value="">{aboveIntroductory && yearTyped !== null && eraChosen === undefined ? "Choose an era" : "Any era"}</option>
                      {eraOptions.map((era) => (
                        <option key={era.value} value={era.value} title={era.full}>{era.label}</option>
                      ))}
                    </select>
                    <EraCaption id="bt-new-era-pick" text={eraCaptionText(eraChosen)} />
                  </div>
                </div>
                )}
                {dated && (
                <span id="bt-new-year-hint" className="bt-hint bt-grid__wide">
                  {level === "unlimited" ? UNLIMITED_NOTE : aboveIntroductory ? "Needed. The year sets the era and hides the body types, parts and tech bases that did not exist yet." : "Optional at Introductory, which is 3025 technology. A year sets the era and hides what did not exist yet."}
                </span>
                )}
                {!aeroPicked && !protoPicked && !vehiclePicked && !svPicked && !baPicked && !infantryPicked && (
                <div className="bt-field">
                  <label htmlFor="bt-new-config">Configuration</label>
                  <select
                    id="bt-new-config"
                    value={configuration}
                    onChange={(e) => setDraft({ ...draft, configuration: e.target.value as NewMechOptions["configuration"] })}
                  >
                    {configurations.map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                )}
                {protoPicked ? (
                  <div className="bt-field">
                    <span className="bt-label">Tech base</span>
                    <span>Clan</span>
                  </div>
                ) : (
                <div className="bt-field">
                  <label htmlFor="bt-new-tech">Tech base</label>
                  <select id="bt-new-tech" value={infantryPicked && techBase === "mixed" ? "inner-sphere" : techBase} onChange={(e) => { setDraft({ ...draft, techBase: e.target.value as NewMechOptions["techBase"] }); if (erasOfYear(yearTyped, ruleset).length > 1) setEraPick(""); }}>
                    {techBaseChoices(level, techBase, when).filter(([value]) => !(infantryPicked && value === "mixed")).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                )}
                {protoPicked ? (
                  <>
                    <div className="bt-field">
                      <label htmlFor="bt-new-proto-tons">Tonnage</label>
                      <select id="bt-new-proto-tons" value={protoTons} onChange={(e) => { setProtoTons(Number(e.target.value)); }}>
                        {Array.from({ length: PROTO_WEIGHT.standardMax - PROTO_WEIGHT.min + 1 }, (_, i) => PROTO_WEIGHT.min + i).map((each) => (
                          <option key={each} value={each}>{each} tons</option>
                        ))}
                      </select>
                    </div>
                    <div className="bt-field">
                      <label htmlFor="bt-new-proto-walk">Walking MP</label>
                      <select id="bt-new-proto-walk" value={protoWalk} onChange={(e) => { setProtoWalk(Number(e.target.value)); }}>
                        {Array.from({ length: 14 }, (_, i) => i + 1).map((walk) => (
                          <option key={walk} value={walk}>{walk}</option>
                        ))}
                      </select>
                    </div>
                  </>
                ) : vehiclePicked ? (
                  <>
                    <NumberField id="bt-new-vehicle-tons" label="Tonnage" value={vehicleTonnage} min={1} hint={`Whole tons, 1 to ${String(vehiclePicked.row.maxTons)}.`} onValid={(tons) => { setVehicleTons(tons ?? undefined); }} />
                    <NumberField id="bt-new-vehicle-cruise" label="Cruising MP" value={vehicleCruise} min={1} hint={vehiclePicked.row.minCruise === undefined ? undefined : `At least ${String(vehiclePicked.row.minCruise)}.`} onValid={(cruise) => { setVehicleCruise(cruise ?? 1); }} />
                    {vehicleOmniOffered && (
                      <label className="bt-check bt-grid__wide" htmlFor="bt-new-vehicle-omni">
                        <input id="bt-new-vehicle-omni" type="checkbox" checked={vehicleOmniWanted} onChange={(event) => { setVehicleOmniWanted(event.target.checked); }} />
                        Omni (a base with pods, and configurations of them)
                      </label>
                    )}
                  </>
                ) : svPicked ? (
                  <>
                    <NumberField id="bt-new-sv-tons" label="Tonnage" value={svTonnage} min={0.1} hint={`From 0.1 to ${String(svPicked.row.maxTons)} tons; under 5 tons is a Small unit, weighed to the kilogram.`} onValid={(tons) => { setSvTons(tons ?? undefined); }} />
                    <NumberField id="bt-new-sv-cruise" label={svPicked.row.air ? "Safe Thrust" : "Cruising MP"} value={svPicked.row.id === "airship" ? Math.min(2, svCruise) : svCruise} min={svPicked.row.id === "airship" ? 0.25 : 1} hint={svPicked.row.id === "airship" ? "At most 2, in steps of a quarter." : undefined} onValid={(cruise) => { setSvCruise(cruise ?? 1); }} />
                  </>
                ) : baPicked && listed ? (
                  <div className="bt-field">
                    <label htmlFor="bt-new-ba-suit">Suit</label>
                    <select id="bt-new-ba-suit" value={baSuitChosen?.id ?? ""} onChange={(e) => { setBaSuit(e.target.value); }}>
                      {baSuits.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                ) : baPicked ? (
                  <>
                    <div className="bt-field">
                      <label htmlFor="bt-new-ba-class">Weight class</label>
                      <select id="bt-new-ba-class" value={baClassId} onChange={(e) => { setBaClass(e.target.value); }}>
                        {baClasses.map((row) => (
                          <option key={row.id} value={row.id}>{`${row.label} (${String(row.minKg)} to ${String(row.maxKg)} kg)`}</option>
                        ))}
                      </select>
                    </div>
                    <div className="bt-field">
                      <label htmlFor="bt-new-ba-body">Body</label>
                      <select id="bt-new-ba-body" value={baClassId === "pal" ? "humanoid" : baBody} disabled={baClassId === "pal"} onChange={(e) => { setBaBody(e.target.value === "quad" ? "quad" : "humanoid"); }}>
                        <option value="humanoid">Humanoid</option>
                        <option value="quad">Quad</option>
                      </select>
                    </div>
                  </>
                ) : aeroPicked && aeroRow ? (
                  <>
                    <NumberField id="bt-new-aero-tons" label="Tonnage" value={aeroTons ?? startTons(aeroRow)} min={0} hint={weightHint(aeroRow.weight)} onValid={(tons) => { setAeroTons(tons ?? undefined); }} />
                    <NumberField id="bt-new-aero-thrust" label="Safe Thrust" value={aeroThrust} min={0} onValid={(thrust) => { setAeroThrust(thrust ?? 0); }} />
                  </>
                ) : infantryPicked && listed ? (
                  <div className="bt-field">
                    <label htmlFor="bt-new-infantry-type">Platoon type</label>
                    <select id="bt-new-infantry-type" value={infantryChosen ?? ""} onChange={(e) => { setInfantryType(e.target.value); }}>
                      {infantryEntries.map((e) => (
                        <option key={e.id} value={e.id}>{platoonName(e)}</option>
                      ))}
                    </select>
                  </div>
                ) : infantryPicked ? null : (
                <>
                <div className="bt-field">
                  <label htmlFor="bt-new-tons">Tonnage</label>
                  <select id="bt-new-tons" value={tons} onChange={(e) => setDraft({ ...draft, tons: Number(e.target.value) })}>
                    {tonnages.map((each) => (
                      <option key={each} value={each}>
                        {each} tons
                      </option>
                    ))}
                  </select>
                </div>
                <div className="bt-field">
                  <label htmlFor="bt-new-walk">Walking MP</label>
                  <select id="bt-new-walk" value={Math.min(draft.walk, walks.at(-1) ?? 1)} onChange={(e) => setDraft({ ...draft, walk: Number(e.target.value) })}>
                    {walks.map((walk) => (
                      <option key={walk} value={walk}>
                        {walk} (engine rating {walk * tons})
                      </option>
                    ))}
                  </select>
                </div>
                </>
                )}
              </div>
              <p className="bt-hint">
                {infantryPicked && listed ? (
                  "You start with the platoon type you pick, trained as ordinary troops. The book offers fifteen types and no other options."
                ) : infantryPicked ? (
                  "You start with a platoon of the standard size for its type and affiliation, no weapons and no armor. The infantry rules check shows what is left to do."
                ) : protoPicked ? (
                  "You start with the chassis and an engine for the walking speed, no jump jets, no heat sinks, no armor and no equipment. The ProtoMech editor's rules check shows what is left to do."
                ) : vehiclePicked ? (
                  <>
                    You start with a standard fusion engine and its ten free heat sinks (an internal combustion engine gives none), no armor, no turret and no equipment.{" "}
                    {vehicleOmniOffered && vehicleOmniWanted && "An OmniVehicle starts as a base with an empty Prime configuration. "}The vehicle editor's rules check shows what is left to do.
                  </>
                ) : svPicked ? (
                  "You start with a standard chassis, an internal combustion engine, no fuel, no armor and no equipment. The Support Vehicle editor's rules check shows what is left to do."
                ) : baPicked ? (
                  "You start with the chassis, its free ground MP, no armor and no equipment. The battle armor editor's rules check shows what is left to do."
                ) : aeroPicked ? (
                  "You start with a standard engine, no fuel, no armor, no heat sinks and no equipment. The AeroTech editor's rules check shows what is left to do."
                ) : (
                  <>
                    {unitType === "industrialmech" ? "You start with an industrial frame and cockpit, a standard fusion engine" : "You start with standard parts"}, ten heat sinks, no armor and no equipment.{" "}
                    {unitType === "omnimech" && "An OmniMech starts as a base chassis with an empty Prime configuration. "}The editor's rules check shows what is left to do.
                  </>
                )}
              </p>
              {missing !== "" && <p id="bt-new-missing" className="bt-hint">{missing}</p>}
              <button type="submit" className="bt-button" disabled={!storage || missing !== "" || (aeroPicked !== undefined && (aeroTons ?? startTons(aeroRow)) <= 0) || (vehiclePicked !== undefined && vehicleTonnage < 1) || (svPicked !== undefined && svTonnage < 0.1)} aria-describedby={missing === "" ? undefined : "bt-new-missing"}>
                Start building
              </button>
            </form>
            ) : (
              <>
                <p className="bt-hint">{`${editionName(edition)} does not offer ${here.lower}${levelAsked ? " at this rules level" : ""}. ${levelAsked ? "Raise the rules level here, or choose" : "Choose"} another edition under "Built under" to add one.`}</p>
                {levelAsked && <div className="bt-grid">{levelField}</div>}
              </>
            )}
          </section>
          </PagePart>
        )}
        {readyMadeOffered && (
          <PagePart id="ready" name="Ready-made">
            {readyMadeShown && catalog !== undefined && (
              // Only the designs of the kind on show.
              <ReadyMadeList ruleset={ruleset} editionId={edition} catalog={catalog} families={type === "mech" ? ["mech", "omni"] : ["vehicle"]} onAdd={(record) => void addReadyMade(record)} />
            )}
          </PagePart>
        )}
        {type === "battle-armor" && offersPleiadesDesigns(edition) && (
          <PagePart id="ready" name="Ready-made">
            <ReadyMadeSuits />
          </PagePart>
        )}
        <PagePart id="import" name="Import">
          <section className="bt-section bt-imports" aria-labelledby="bt-import">
            <h2 id="bt-import">{`Import ${here.lower}`}</h2>
            {here.mordel.length > 0 ? (
              <p>
                <Link className="sr-action" to={mordelHref(type)}>
                  {`Search and import ${here.lower} from Mordel`}
                </Link>
              </p>
            ) : (
              <p className="bt-hint">{`mordel.net serves no ${here.lower}; import a MegaMekLab file below.`}</p>
            )}
            <div className="bt-field">
              <label htmlFor="bt-mordel-file">{type === "mech" ? "Import a MegaMekLab or Mordel 'Mech file (.mtf), or an old builder's" : `Import a MegaMekLab or Mordel ${here.one} file (.blk)${type === "vehicle" ? ", or an old builder's (.hmv, .saw, .xml)" : type === "aero" ? ", or an old builder's (.hma, .xml)" : type === "protomech" ? ", or an old builder's (.hml, .xml)" : type === "battle-armor" ? ", or an old builder's (.hmb)" : ""}`}</label>
              <input
                id="bt-mordel-file"
                type="file"
                multiple={type === "mech"}
                accept={type === "mech" ? [".mtf", ".txt", "text/plain", ...BUILDER_EXTENSIONS, ...TONS_EXTENSIONS].join(",") : [".blk", ".txt", "text/plain", ...(type === "vehicle" ? VEHICLE_BUILDER_EXTENSIONS : type === "aero" ? AERO_BUILDER_EXTENSIONS : type === "protomech" ? PROTO_BUILDER_EXTENSIONS : type === "battle-armor" ? BA_BUILDER_EXTENSIONS : type === "building" ? [".xml"] : [])].join(",")}
                aria-describedby="bt-mordel-file-hint"
                onChange={(event) => {
                  void uploadMordel(event);
                }}
              />
              <p className="bt-hint">{type === "mech" ? "You review a 'Mech in the editor before it is saved." : "It is saved and opens in its own editor."} No key is needed.</p>
              <details>
                <summary>Which files this reads</summary>
                <p id="bt-mordel-file-hint" className="bt-hint">
                  {type === "mech"
                    ? "A MegaMekLab file, one from a mordel.net unit page, or the file of an old 'Mech builder: Heavy Metal Pro (.hmp), The Drawing Board (.dbm, with its .hst write-up if you choose both together), Solaris Skunk Werks (.ssw), the first Heavy Metal (.__!), MechWorks (.mek), MechEngineer Professional (.mep), BattleMech Designer (.bmi, .bmc), meX (.mech), Lance Generator (.mec), MechSheet (.mek), Btech (.mec; every design in the file is imported), The Mech Editor (.mch; every design in the file is imported), Mech Designer (.dat), MechEd for Unix (.txt), MechFactory (.20 to .100, by the design's tons) or RemLab (.xml). A sheet typed as text works too (.txt, .mch or a saved web page). A 'Mech opens in the editor for you to review and is saved only when you save it (an OmniMech is saved at once, with every configuration its file holds). A file of another kind is not imported: we say which kind it is and offer to switch. No key is needed."
                    : `The .blk file of a ${here.one}, from MegaMekLab or a mordel.net unit page${type === "vehicle" ? ", or the file of an old vehicle builder: Heavy Metal Vehicle (.hmv), Solaris Armor Werks (.saw), meX (.vehicle) or RemLab (.xml)" : type === "aero" ? ", or the file of an old fighter builder: Heavy Metal Aero (.hma), meX (.air) or RemLab (.xml)" : type === "protomech" ? ", or the .hml file of the old Heavy Metal Lite builder" : type === "battle-armor" ? ", or the .hmb file of the old Heavy Metal Battle Armor builder, whose configurations are saved as a suit each" : type === "building" ? ", or the .xml file of the old RemLab builder" : ""}. It is saved and opens in its own editor. A file of another kind is not imported: we say which kind it is and offer to switch. No key is needed.`}
                </p>
              </details>
              <p>
                <Link to="/battletech/classic/converters">Every program whose files open here, and where to find it</Link>
              </p>
            </div>
            {type === "mech" && (
              <div className="bt-field">
                <label htmlFor="bt-paste">Or paste a 'Mech sheet from a web page or a text file</label>
                <textarea id="bt-paste" rows={4} value={pasted} aria-describedby="bt-paste-hint" onChange={(event) => { setPasted(event.target.value); }} />
                <p id="bt-paste-hint" className="bt-hint">
                  A sheet in the layout of the technical readouts, with its internal structure, movement, armor and weapons lines. Copy the tonnage and the name above them too. It opens in the editor for you to check.
                </p>
                <button type="button" className="bt-button bt-button--secondary" disabled={pasted.trim() === ""} onClick={() => { void readPasted(); }}>
                  Read the sheet
                </button>
              </div>
            )}
            {type === "mech" && (
              <div className="bt-field">
                <label htmlFor="bt-file">Import a file</label>
                <input
                  id="bt-file"
                  type="file"
                  accept="application/json,.json"
                  aria-describedby="bt-file-hint"
                  disabled={!storage}
                  onChange={(event) => {
                    void upload(event);
                  }}
                />
                <p id="bt-file-hint" className="bt-hint">
                  One 'Mech or OmniMech, the file Export all makes, or a file of 'Mechs from Jeff's BattleTech Tools or OmniMech Lab (.json). Designs whose id you already have are added as new ones.
                </p>
              </div>
            )}
          </section>
        </PagePart>
      </PageTabs>
    </div>
  );
}
