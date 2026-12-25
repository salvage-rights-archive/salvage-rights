// The Converters page: every program whose files the app reads, where the file goes in, and where the program itself can still be had. The readers are in rules/builder-files,
// rules/mordel-files.ts, the .blk readers and rules/mordel.ts. Every address was opened on 2026-12-24.
/** The kinds of the Classic home (ui/classicTypes.ts). */
export type ConverterKind = "mech" | "vehicle" | "support-vehicle" | "aero" | "protomech" | "battle-armor" | "infantry" | "building";

export interface ConverterLink {
  readonly text: string;
  readonly url: string;
}
export interface Converter {
  readonly program: string;
  /** The files, by extension, or how it comes in where it is no file. */
  readonly files: string;
  /** The kinds of unit it brings in: each links the page with its import field. */
  readonly kinds: readonly ConverterKind[];
  /** The page it goes in at where that is none of the kinds'. */
  readonly place?: { readonly text: string; readonly path: string };
  readonly note?: string;
  /** Where the program is; none when it is nowhere online that we found. */
  readonly links: readonly ConverterLink[];
}

const SARNA = "https://www.sarna.net/files/info/programs/designers/";
const sarna = (path: string, text = "Sarna.net's file page"): ConverterLink => ({ text, url: `${SARNA}${path}` });
const HEAVY_METAL: ConverterLink = { text: "heavymetalpro.com", url: "http://www.heavymetalpro.com/products.htm" };
const SKUNK_WERKS: ConverterLink = { text: "GitHub", url: "https://github.com/Solaris-Skunk-Werks/solarisskunkwerks" };

/** Programs and sites of today. */
export const LIVE_CONVERTERS: readonly Converter[] = [
  { program: "MegaMekLab", files: ".mtf, .blk", kinds: ["mech", "vehicle", "support-vehicle", "aero", "protomech", "battle-armor", "infantry", "building"], links: [{ text: "GitHub", url: "https://github.com/MegaMek/megameklab" }, { text: "megamek.org", url: "https://megamek.org/" }] },
  { program: "MegaMek and MekHQ unit lists", files: ".mul", kinds: [], place: { text: "Alpha Strike forces", path: "/battletech/alpha-strike/home" }, note: "A list names units and pilots, not designs, so it becomes a force from the cards on your roster.", links: [{ text: "GitHub", url: "https://github.com/MegaMek/megamek" }] },
  { program: "Mordel.net", files: "Its own downloads (.mtf, .blk), or a search with your key", kinds: ["mech", "vehicle", "protomech"], links: [{ text: "mordel.net", url: "https://www.mordel.net/" }] },
  { program: "Solaris Skunk Werks", files: ".ssw", kinds: ["mech"], note: "The fan weapons of the Custom Equipment list are read too.", links: [SKUNK_WERKS] },
  { program: "Solaris Armor Werks", files: ".saw", kinds: ["vehicle"], note: "The vehicle program of Solaris Skunk Werks.", links: [SKUNK_WERKS] },
  { program: "RemLab", files: ".xml", kinds: ["mech", "vehicle", "aero", "protomech", "building"], links: [{ text: "RemLab itself", url: "https://remlab.sourceforge.net/" }, { text: "SourceForge", url: "https://sourceforge.net/projects/remlab/" }] },
  { program: "Jeff's BattleTech Tools", files: ".json", kinds: ["mech"], links: [{ text: "The site", url: "https://jdgwf.github.io/battletech-tools/" }, { text: "GitHub", url: "https://github.com/jdgwf/battletech-tools" }] },
  { program: "OmniMech Lab (BT Unit Designer)", files: ".json", kinds: ["mech"], links: [] },
];

/** The builders of the 1990s and 2000s. */
export const OLD_CONVERTERS: readonly Converter[] = [
  { program: "Heavy Metal Pro", files: ".hmp", kinds: ["mech"], note: "Items that designers added by hand are read too.", links: [HEAVY_METAL] },
  { program: "Heavy Metal, the first one", files: ".__!, .hmp", kinds: ["mech"], links: [sarna("mech/windows/hm_4_01_update.zip", "Sarna.net's file page (the 4.01 update)")] },
  { program: "Heavy Metal Vehicle", files: ".hmv", kinds: ["vehicle"], links: [HEAVY_METAL] },
  { program: "Heavy Metal Aero", files: ".hma", kinds: ["aero"], links: [HEAVY_METAL] },
  { program: "Heavy Metal Lite", files: ".hml", kinds: ["protomech"], links: [HEAVY_METAL] },
  { program: "Heavy Metal Battle Armor", files: ".hmb", kinds: ["battle-armor"], links: [HEAVY_METAL] },
  { program: "The Drawing Board", files: ".dbm, .hst", kinds: ["mech"], note: "Choose a design and its .hst write-up together.", links: [sarna("mech/windows/tdb2_0_10b.zip", "Sarna.net's file page (2.0.10b)"), sarna("mech/windows/tdb2_0_23.zip", "Its last update (2.0.23)")] },
  { program: "BattleMech Designer", files: ".bmi, .bmc", kinds: ["mech"], links: [sarna("mech/windows/bmd971-full.zip", "Sarna.net's file page (9.71)"), sarna("mech/windows/bmd10.zip", "Version 10")] },
  { program: "MechWorks", files: ".mek", kinds: ["mech"], links: [sarna("mech/windows/mechworks_11.zip"), sarna("mech/windows/mechworks_file_format.zip", "Its file format, by J. Ozubko")] },
  { program: "MechEngineer Professional", files: ".mep", kinds: ["mech"], links: [sarna("mech/windows/mechengpro.zip"), sarna("mech/windows/mechengpro1.3b.zip", "Its last update (1.3b)")] },
  { program: "meX", files: ".mech, .vehicle, .air", kinds: ["mech", "vehicle", "aero"], note: "A Unix program of 1995. Its files do not say whether a design is Inner Sphere or Clan; the app goes by the weight.", links: [sarna("mech/unix/mex-951009.tar.gz")] },
  { program: "Lance Generator", files: ".mec", kinds: ["mech"], note: "It makes up lances and stars; its 'Mechs are a file each.", links: [sarna("force/windows/lance10.zip")] },
  { program: "Btech", files: ".mec", kinds: ["mech"], note: "A Windows program of 1994. A file is a library, and every design in it comes in. Files of version 2.0 have to go through its own BTMECONV first.", links: [sarna("mech/windows/btech40a.zip", "Sarna.net's file page (4.0a)"), { text: "Version 2.2 at the Internet Archive", url: "https://archive.org/details/btech22" }] },
  { program: "MechFactory", files: ".20 to .100", kinds: ["mech"], note: "Its files end in the design's tons, as in Atlas AS7-D.100. Keep the file's name: the design's name is nowhere else.", links: [sarna("mech/windows/mechfactory.zip")] },
  { program: "The Mech Editor", files: ".mch", kinds: ["mech"], note: "A DOS program. A file is a library, and every design in it comes in. The files do not say which slot an item is in, so we choose.", links: [sarna("mech/dos/the_mech_editor_330.zip", "Sarna.net's file page (3.30)")] },
  { program: "Mech Designer", files: ".dat", kinds: ["mech"], note: "A DOS program of 1990 to 1993. The files do not say whether a design is Inner Sphere or Clan; the app goes by its parts.", links: [sarna("mech/dos/mech_designer_333.zip", "Sarna.net's file page (3.3.3)")] },
  { program: "MechEd for Unix", files: "Text with no ending of its own: name it .txt", kinds: ["mech"], note: "A program of 1994, not the DOS program of the same name below. The files do not say which slot an item is in, so we choose.", links: [sarna("mech/dos/meched.tar")] },
  { program: "MechSheet", files: ".mek", kinds: ["mech"], note: "A record sheet printer. Its files do not name the engine's or armor's kind.", links: [sarna("mech/windows/mksht093.zip")] },
  { program: "Sheets typed as text", files: ".mch, .htm, .html, .txt, or pasted", kinds: ["mech"], note: "The layout of the technical readouts, as people posted designs on forums and web pages.", links: [] },
];

export interface UnreadProgram {
  readonly program: string;
  readonly makes: string;
  readonly link: ConverterLink;
}
/** Programs that write files the app cannot read yet. */
export const UNREAD_PROGRAMS: readonly UnreadProgram[] = [
  { program: "MechCAD", makes: "'Mechs", link: sarna("mech/windows/mechcad1.zip") },
  { program: "HMPOmni", makes: "OmniMech sheets, joined from Heavy Metal Pro's", link: { text: "tro42.com's software page", url: "http://www.tro42.com/TRO/software/index.html" } },
  { program: "Omni Conf", makes: "OmniMech configurations", link: sarna("mech/dos/omni_conf.1.5.zip") },
  { program: "MechEd for DOS (Mech Ed 1.0)", makes: "'Mechs", link: sarna("mech/dos/mech_ed_1.0.zip") },
  { program: "Vehicle Factory", makes: "Combat vehicles", link: sarna("vehicle/windows/vf3obeta.zip") },
  { program: "Vehicle Editor", makes: "Combat vehicles", link: sarna("vehicle/windows/vehicle_editor_full_v1_1.zip") },
  { program: "BT Design", makes: "Combat vehicles", link: sarna("vehicle/dos/btdesign.zip") },
  { program: "Battle Armor Forge", makes: "Battle armor", link: sarna("battlearmor/windows/battle_armor_forge_beta_01.zip") },
  { program: "ProtoMech Construction Utility", makes: "ProtoMechs", link: sarna("proto/windows/protomech_construction_utility-1_2.zip") },
  { program: "BSpace", makes: "BattleSpace ships", link: sarna("aero/dos/bspace.zip") },
];
