// The designs of the Nuts and Bolts contests of the old Solaris7 forum, from the two books true grit made of them: Technical Readout: Nuts & Bolts (2005, 124 'Mechs)
// and Nuts & Bolts II (2007, 53 units). The books are copyright their editor and ask for permission to copy them, so we list each design's name, model, kind, tonnage and page.
// The books credit their writers together. Where the forum, Fabrizo's list of old designs or Mordel names a design's author, the design is in that author's bay; every other
// one is in the catalog's own bay (owner's ruling, 2026-12-18). The seven designs whose author the first book names are entries of data/solaris7-bays.ts and are not repeated here.

import type { Solaris7Bay, Solaris7Work } from "./solaris7-bays";

export interface ContestDesign {
  readonly volume: 1 | 2;
  readonly page: number;
  readonly name: string;
  readonly model?: string;
  readonly section: string;
  readonly type: string;
  readonly tons: number;
  readonly author?: string;
  /** How we know the author: from Fabrizo's list, from the author's own post, or from Mordel. */
  readonly known?: keyof typeof KNOWN;
  readonly note?: string;
}

/** The bay of the designs whose authors nobody names. */
export const NUTS_AND_BOLTS = "Nuts and Bolts catalog";

const BOOKS = {
  1: { title: "TRO: Nuts & Bolts", volume: "Volume I", year: "2005", url: "https://battletechfanon.fandom.com/wiki/Technical_Readout:_N_%26_B", file: "battletechfanon_tro_nuts_bolts_i_20261218.pdf" },
  2: { title: "TRO: Nuts & Bolts II", volume: "Volume II", year: "2007", url: "https://battletechfanon.fandom.com/wiki/Technical_Readout:_N_%26_B_II", file: "battletechfanon_tro_nuts_bolts_ii_20261218.pdf" },
} as const;

const KNOWN = {
  list: "Fabrizo's list of old Solaris7 designs names its author.",
  claim: "Its author claimed it on the forum on 16 February 2018.",
  cypher: "Its author claimed it on the forum on 12 April 2018 as Azkaiel, previously known as Cypher.",
  armory: "Its author's armory on the old Solaris7 site holds it.",
  page: "Its own page on the old Solaris7 site names its author.",
  mordel: "The book does not name its author. Thunder has the same design on Mordel, and said on the forum that the OKS line is Thunder's.",
} as const;

export const CONTEST_DESIGNS: readonly ContestDesign[] = [
  { volume: 1, page: 10, name: "Vespa", model: "VPA-2X", section: "Star League 'Mechs", type: "BattleMech", tons: 25 },
  { volume: 1, page: 12, name: "Blueclaw", model: "BLW-6Y", section: "Star League 'Mechs", type: "BattleMech", tons: 35 },
  { volume: 1, page: 14, name: "Recluse", model: "SDR-7A2", section: "Star League 'Mechs", type: "BattleMech", tons: 35 },
  { volume: 1, page: 18, name: "Trounce", model: "TRN-C3", section: "Star League 'Mechs", type: "BattleMech", tons: 35, author: "Lonely Coyote", known: "armory" },
  { volume: 1, page: 22, name: "Broadsword", model: "BRD-3E", section: "Star League 'Mechs", type: "BattleMech", tons: 45, author: "Stolen Thunder", known: "list" },
  { volume: 1, page: 26, name: "Hippakontista", model: "HKA-26", section: "Star League 'Mechs", type: "BattleMech", tons: 45, author: "icehellion", known: "list" },
  { volume: 1, page: 28, name: "Dangmar", model: "DNG-1M", section: "Star League 'Mechs", type: "BattleMech", tons: 50, author: "Knightmare", known: "list" },
  { volume: 1, page: 30, name: "Cthulu", model: "CTH-3N", section: "Star League 'Mechs", type: "BattleMech", tons: 55, author: "Vejut", known: "list" },
  { volume: 1, page: 32, name: "Destroyer", model: "DEST-D", section: "Star League 'Mechs", type: "BattleMech", tons: 55, author: "Prometheus Fire", known: "list" },
  { volume: 1, page: 34, name: "Einherjar", model: "EIN-1N", section: "Star League 'Mechs", type: "BattleMech", tons: 55 },
  { volume: 1, page: 36, name: "Gambit", model: "GMB-1T", section: "Star League 'Mechs", type: "BattleMech", tons: 55, author: "Lonely Coyote", known: "list" },
  { volume: 1, page: 38, name: "Moose", model: "JB-X-A5", section: "Star League 'Mechs", type: "BattleMech", tons: 55, author: "OdMagnus", known: "list" },
  { volume: 1, page: 42, name: "Mundane", model: "MUD-4N3", section: "Star League 'Mechs", type: "BattleMech", tons: 60, author: "Madlizardx", known: "claim" },
  { volume: 1, page: 44, name: "Starfire", model: "STF-3E", section: "Star League 'Mechs", type: "BattleMech", tons: 60, note: "Fabrizo's list gives it, with a question mark, to Cumberland Industries." },
  { volume: 1, page: 46, name: "Bombardier", model: "BMB-109E", section: "Star League 'Mechs", type: "BattleMech", tons: 65 },
  { volume: 1, page: 48, name: "Liberator", model: "LBR-1T", section: "Star League 'Mechs", type: "BattleMech", tons: 65 },
  { volume: 1, page: 50, name: "Kriger", model: "KR-6Y", section: "Star League 'Mechs", type: "BattleMech", tons: 70, note: "Fabrizo's list gives it, with a question mark, to Carthage Mechworks." },
  { volume: 1, page: 52, name: "Longshot", model: "LSHT-1", section: "Star League 'Mechs", type: "BattleMech", tons: 70 },
  { volume: 1, page: 54, name: "Bengal", model: "TGG-3R", section: "Star League 'Mechs", type: "BattleMech", tons: 75 },
  { volume: 1, page: 56, name: "Harrier", model: "HR-1", section: "Star League 'Mechs", type: "BattleMech", tons: 75, author: "Lycaon", known: "list" },
  { volume: 1, page: 58, name: "Helepolis", model: "HP-1", section: "Star League 'Mechs", type: "BattleMech", tons: 75 },
  { volume: 1, page: 60, name: "Keflah", model: "KFH-1M", section: "Star League 'Mechs", type: "BattleMech", tons: 75 },
  { volume: 1, page: 62, name: "Knightmare", model: "KN-5-MAE", section: "Star League 'Mechs", type: "BattleMech", tons: 75, author: "OdMagnus", known: "page", note: "Fabrizo's list gives it to Warhawk, but Warhawk reviews it on that page as another person's design." },
  { volume: 1, page: 64, name: "Kshatriya", model: "KSAT-K1", section: "Star League 'Mechs", type: "BattleMech", tons: 75 },
  { volume: 1, page: 66, name: "Legionnaire", model: "LGR-2G", section: "Star League 'Mechs", type: "BattleMech", tons: 75, note: "Fabrizo's list says its author may be Lycaon." },
  { volume: 1, page: 68, name: "Minotaur", model: "MNT-8H", section: "Star League 'Mechs", type: "BattleMech", tons: 75, author: "Cypher Himura", known: "cypher" },
  { volume: 1, page: 70, name: "Mobius", model: "MB-1A", section: "Star League 'Mechs", type: "BattleMech", tons: 75 },
  { volume: 1, page: 72, name: "Ermine", model: "ERM-1NE", section: "Star League 'Mechs", type: "BattleMech", tons: 80 },
  { volume: 1, page: 74, name: "Stormbringer", model: "SBR-1HM", section: "Star League 'Mechs", type: "BattleMech", tons: 80 },
  { volume: 1, page: 76, name: "Striker", model: "STC-3V", section: "Star League 'Mechs", type: "BattleMech", tons: 80 },
  { volume: 1, page: 80, name: "Raiden", model: "RDN-3K", section: "Star League 'Mechs", type: "BattleMech", tons: 85 },
  { volume: 1, page: 82, name: "Tomahawk", model: "TMH-41", section: "Star League 'Mechs", type: "BattleMech", tons: 85 },
  { volume: 1, page: 86, name: "Hoplomachus", model: "HS-9H", section: "Star League 'Mechs", type: "BattleMech", tons: 90, author: "Samak", known: "armory" },
  { volume: 1, page: 90, name: "Stormblade", model: "STB-7H", section: "Star League 'Mechs", type: "BattleMech", tons: 95, author: "Cypher Himura", known: "cypher" },
  { volume: 1, page: 92, name: "Dreadnaught", model: "DRD-NGHT-2", section: "Star League 'Mechs", type: "BattleMech", tons: 100, note: "Fabrizo's list gives it, with a question mark, to Carthage Mechworks." },
  { volume: 1, page: 94, name: "Goliath", model: "GOL-2H", section: "Star League 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 1, page: 96, name: "Knight That Says Ni", model: "KTSN-PPC", section: "Star League 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 1, page: 98, name: "Mackie", model: "MSK-21E", section: "Star League 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 1, page: 100, name: "Panesthelia", model: "AS-5TR", section: "Star League 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 1, page: 102, name: "Pythos", model: "PYT-HS", section: "Star League 'Mechs", type: "BattleMech", tons: 100, note: "Fabrizo posted the same design on the forum on 27 May 2024, as the PYT-H5, in Thunder's thread on the Dire Wooly. Fabrizo's list does not know its author." },
  { volume: 1, page: 104, name: "Redzone", model: "RZ-1", section: "Star League 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 1, page: 106, name: "Rook", model: "RO-K1", section: "Star League 'Mechs", type: "BattleMech", tons: 100, author: "Madlizardx", known: "claim" },
  { volume: 1, page: 108, name: "Tomahawk", model: "TMH-3K", section: "Star League 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 1, page: 112, name: "Porbeagle", section: "Clan 'Mechs", type: "BattleMech", tons: 25 },
  { volume: 1, page: 114, name: "Sand Adder", section: "Clan 'Mechs", type: "BattleMech", tons: 25 },
  { volume: 1, page: 116, name: "Snake Charmer", section: "Clan 'Mechs", type: "BattleMech", tons: 25, author: "true grit", known: "armory" },
  { volume: 1, page: 118, name: "Blizzard Wraith", section: "Clan 'Mechs", type: "BattleMech", tons: 30 },
  { volume: 1, page: 120, name: "Gargaz", model: "GZ-1A", section: "Clan 'Mechs", type: "BattleMech", tons: 30 },
  { volume: 1, page: 122, name: "Raxx", section: "Clan 'Mechs", type: "BattleMech", tons: 30 },
  { volume: 1, page: 124, name: "Sphinx Raptor", section: "Clan 'Mechs", type: "BattleMech", tons: 30, author: ".Dragon", known: "armory" },
  { volume: 1, page: 126, name: "Copperhead", section: "Clan 'Mechs", type: "BattleMech", tons: 35, author: "Lycaon", known: "page" },
  { volume: 1, page: 128, name: "Falkier", section: "Clan 'Mechs", type: "BattleMech", tons: 35 },
  { volume: 1, page: 130, name: "Meerkat", section: "Clan 'Mechs", type: "BattleMech", tons: 35, note: "Thunder's armory Clan New Technology Forum on the old Solaris7 site lists a 35-ton Meerkat Prototype, but that armory may hold other people's designs too." },
  { volume: 1, page: 132, name: "Pasavolante", model: "PSV-O", section: "Clan 'Mechs", type: "BattleMech", tons: 35, note: "The armory MacLeod U. Military Technology Dept. on the old Solaris7 site lists it, but its owner's name is not among the book's writers." },
  { volume: 1, page: 134, name: "Ryoken", model: "RKN-OT1", section: "Clan 'Mechs", type: "BattleMech", tons: 35, author: "cavalcanti", known: "armory" },
  { volume: 1, page: 136, name: "Smoke Bear", section: "Clan 'Mechs", type: "BattleMech", tons: 35 },
  { volume: 1, page: 138, name: "Snowy Owl", section: "Clan 'Mechs", type: "BattleMech", tons: 35 },
  { volume: 1, page: 140, name: "Swift Fennec", section: "Clan 'Mechs", type: "BattleMech", tons: 35 },
  { volume: 1, page: 142, name: "Tailstinger", section: "Clan 'Mechs", type: "BattleMech", tons: 35, note: "Akagi's armory Aozora Technical Records on the old Solaris7 site lists it, but that name is not among the book's writers." },
  { volume: 1, page: 144, name: "Tarantula IIC", section: "Clan 'Mechs", type: "BattleMech", tons: 35 },
  { volume: 1, page: 146, name: "Trothkin", section: "Clan 'Mechs", type: "BattleMech", tons: 35 },
  { volume: 1, page: 148, name: "Bloodstorm", section: "Clan 'Mechs", type: "BattleMech", tons: 40 },
  { volume: 1, page: 150, name: "SilverClaw", section: "Clan 'Mechs", type: "BattleMech", tons: 40 },
  { volume: 1, page: 152, name: "Atlatl", section: "Clan 'Mechs", type: "BattleMech", tons: 45 },
  { volume: 1, page: 154, name: "Cornerback", section: "Clan 'Mechs", type: "BattleMech", tons: 50 },
  { volume: 1, page: 156, name: "Horned Adder", section: "Clan 'Mechs", type: "BattleMech", tons: 50 },
  { volume: 1, page: 158, name: "Howling Wolf", section: "Clan 'Mechs", type: "BattleMech", tons: 50 },
  { volume: 1, page: 160, name: "Lucerne", section: "Clan 'Mechs", type: "BattleMech", tons: 50 },
  { volume: 1, page: 162, name: "Wolf 3", section: "Clan 'Mechs", type: "BattleMech", tons: 50 },
  { volume: 1, page: 164, name: "King Snake", section: "Clan 'Mechs", type: "BattleMech", tons: 55, author: "Lycaon", known: "page" },
  { volume: 1, page: 166, name: "Klubba", section: "Clan 'Mechs", type: "BattleMech", tons: 55 },
  { volume: 1, page: 168, name: "Moneko", model: "MNK-A9", section: "Clan 'Mechs", type: "BattleMech", tons: 55 },
  { volume: 1, page: 170, name: "Sabre Cat", section: "Clan 'Mechs", type: "BattleMech", tons: 55 },
  { volume: 1, page: 172, name: "War Bear", model: "WB-1", section: "Clan 'Mechs", type: "BattleMech", tons: 55 },
  { volume: 1, page: 174, name: "Mollymawk", section: "Clan 'Mechs", type: "BattleMech", tons: 60 },
  { volume: 1, page: 176, name: "Ringhal", section: "Clan 'Mechs", type: "BattleMech", tons: 60, author: "true grit", known: "armory" },
  { volume: 1, page: 178, name: "Ripper", section: "Clan 'Mechs", type: "BattleMech", tons: 60 },
  { volume: 1, page: 180, name: "Bear IIC", section: "Clan 'Mechs", type: "BattleMech", tons: 65 },
  { volume: 1, page: 182, name: "Ha Otoko 2", section: "Clan 'Mechs", type: "BattleMech", tons: 65 },
  { volume: 1, page: 184, name: "Pathfinder", section: "Clan 'Mechs", type: "BattleMech", tons: 70, author: "Ironraven", known: "armory" },
  { volume: 1, page: 186, name: "Scythe", section: "Clan 'Mechs", type: "BattleMech", tons: 70 },
  { volume: 1, page: 188, name: "Sidewinder", section: "Clan 'Mechs", type: "BattleMech", tons: 70 },
  { volume: 1, page: 190, name: "Dauntless", section: "Clan 'Mechs", type: "BattleMech", tons: 75 },
  { volume: 1, page: 192, name: "Einherjar", section: "Clan 'Mechs", type: "BattleMech", tons: 75 },
  { volume: 1, page: 194, name: "Exiled Wolf", section: "Clan 'Mechs", type: "BattleMech", tons: 75, note: "MEMEMEME's armory Micheliche Arms Manufacturing on the old Solaris7 site lists it, but that name is not among the book's writers." },
  { volume: 1, page: 196, name: "Glacier Claw", section: "Clan 'Mechs", type: "BattleMech", tons: 75 },
  { volume: 1, page: 198, name: "Mad Cat 4", section: "Clan 'Mechs", type: "BattleMech", tons: 75 },
  { volume: 1, page: 200, name: "Magonel", section: "Clan 'Mechs", type: "BattleMech", tons: 75 },
  { volume: 1, page: 202, name: "Skadi", model: "SK-2", section: "Clan 'Mechs", type: "BattleMech", tons: 75 },
  { volume: 1, page: 204, name: "Bennu Hawk", section: "Clan 'Mechs", type: "BattleMech", tons: 80 },
  { volume: 1, page: 206, name: "Ermine IIC", section: "Clan 'Mechs", type: "BattleMech", tons: 80 },
  { volume: 1, page: 208, name: "Blodig Björn", section: "Clan 'Mechs", type: "BattleMech", tons: 85 },
  { volume: 1, page: 210, name: "Hellstorm", section: "Clan 'Mechs", type: "BattleMech", tons: 95 },
  { volume: 1, page: 212, name: "Ouroboros", section: "Clan 'Mechs", type: "BattleMech", tons: 95, author: "true grit", known: "armory" },
  { volume: 1, page: 214, name: "Ares", section: "Clan 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 1, page: 216, name: "Atlas", model: "AS7C-O", section: "Clan 'Mechs", type: "BattleMech", tons: 100, author: "cavalcanti", known: "armory" },
  { volume: 1, page: 218, name: "Hawkeye", section: "Clan 'Mechs", type: "BattleMech", tons: 100, author: "Ironraven", known: "armory" },
  { volume: 1, page: 220, name: "Hyas", section: "Clan 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 1, page: 222, name: "Hydra", section: "Clan 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 1, page: 224, name: "Hyppolyte", section: "Clan 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 1, page: 226, name: "Kitten", section: "Clan 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 1, page: 228, name: "Necro Cat", section: "Clan 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 1, page: 230, name: "Psychosis", model: "PSCH-1A", section: "Clan 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 1, page: 232, name: "Reaper", model: "OKS-1", section: "Clan 'Mechs", type: "BattleMech", tons: 100, author: "Thunder", known: "mordel" },
  { volume: 1, page: 234, name: "Steel Wyvern IIC", section: "Clan 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 1, page: 236, name: "ThunderHawk IIC", section: "Clan 'Mechs", type: "BattleMech", tons: 100, author: "Cypher Himura", known: "armory" },
  { volume: 1, page: 240, name: "Weemon", model: "WEM-0N", section: "Level 3 'Mechs", type: "BattleMech", tons: 50 },
  { volume: 1, page: 242, name: "Hollander III LAM", model: "LEH2", section: "Level 3 'Mechs", type: "BattleMech", tons: 55 },
  { volume: 1, page: 244, name: "Masticator", section: "Level 3 'Mechs", type: "BattleMech", tons: 65 },
  { volume: 1, page: 246, name: "Glowworm", model: "GLM-1W", section: "Level 3 'Mechs", type: "BattleMech", tons: 75, author: "true grit", known: "armory" },
  { volume: 1, page: 248, name: "Ultimate Squirrel Gun", model: "USG-3X", section: "Level 3 'Mechs", type: "BattleMech", tons: 75, author: "Samak", known: "armory" },
  { volume: 1, page: 250, name: "Golem", model: "GL-1M-66X", section: "Level 3 'Mechs", type: "BattleMech", tons: 85 },
  { volume: 1, page: 252, name: "X-1 3 B-345-MUN", section: "Level 3 'Mechs", type: "BattleMech", tons: 90 },
  { volume: 1, page: 254, name: "Archfiend", model: "ACH-1X-5", section: "Level 3 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 1, page: 256, name: "Mammoth Mk II", section: "Level 3 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 1, page: 258, name: "Munchy As Hell", section: "Level 3 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 1, page: 260, name: "Pogo-Mech-o-Death", model: "MNCH111", section: "Level 3 'Mechs", type: "BattleMech", tons: 100 },
  { volume: 2, page: 8, name: "Buzzer", model: "LSV-5A", section: "Vehicles", type: "Vehicle", tons: 5 },
  { volume: 2, page: 10, name: "Springer Personnel Hover Tank", section: "Vehicles", type: "Vehicle", tons: 5, author: "Knightmare", known: "armory" },
  { volume: 2, page: 12, name: "Jormungand CBV", model: "Mk 21", section: "Vehicles", type: "Vehicle", tons: 40 },
  { volume: 2, page: 14, name: "Aztec Aero Tank", section: "Vehicles", type: "Vehicle", tons: 50 },
  { volume: 2, page: 16, name: "Freman Heavy Hover Tank", section: "Vehicles", type: "Vehicle", tons: 50, author: "Samak", known: "armory" },
  { volume: 2, page: 18, name: "Yojimbo Wheeled Tank", section: "Vehicles", type: "Vehicle", tons: 50, author: "true grit", known: "armory" },
  { volume: 2, page: 20, name: "Cumberland II Assault Tank", section: "Vehicles", type: "Vehicle", tons: 100 },
  { volume: 2, page: 22, name: "Inertia", model: "H-13", section: "Vehicles", type: "Vehicle", tons: 100 },
  { volume: 2, page: 26, name: "B-2000", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 20 },
  { volume: 2, page: 28, name: "Poacher", model: "PCH-3R", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 25, author: "Lonely Coyote", known: "list" },
  { volume: 2, page: 30, name: "Burn Star", model: "BRST-A7", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 30 },
  { volume: 2, page: 32, name: "Dirk", model: "DK-02C", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 35, author: "Samak", known: "list" },
  { volume: 2, page: 34, name: "Panther", model: "PNT-10R", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 35 },
  { volume: 2, page: 36, name: "Silver Fox", model: "SFX-2", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 35, author: "Gauntlet", known: "list" },
  { volume: 2, page: 38, name: "Lightfoot", model: "LT-F0", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 40 },
  { volume: 2, page: 40, name: "Manchester", model: "MAN-CH3S", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 45 },
  { volume: 2, page: 42, name: "Scipio", model: "SCP-1A", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 45, author: "Warhawk", known: "list" },
  { volume: 2, page: 44, name: "B-5001", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 50 },
  { volume: 2, page: 46, name: "Orc", model: "ORC-4K", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 50, author: "Samak", known: "list" },
  { volume: 2, page: 48, name: "Phantom", model: "GHO-5T", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 50, author: "Lonely Coyote", known: "list" },
  { volume: 2, page: 50, name: "Swayback", model: "HBK-5H", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 55 },
  { volume: 2, page: 52, name: "King Hornet", model: "HNT-KING", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 60 },
  { volume: 2, page: 54, name: "Barfight", model: "VMX-1", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 65, author: "Rage Mage", known: "list" },
  { volume: 2, page: 56, name: "Quickdraw", model: "QKD-4QD", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 65, author: "Warhawk", known: "list" },
  { volume: 2, page: 58, name: "Warlock", model: "WROC-1M", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 65 },
  { volume: 2, page: 60, name: "Eclipse", model: "ECL-P3", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 70, author: "Lonely Coyote", known: "list" },
  { volume: 2, page: 62, name: "Tribune", model: "TBN-03C", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 70, author: "Samak", known: "list" },
  { volume: 2, page: 64, name: "Axon", model: "AX-0N", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 75 },
  { volume: 2, page: 66, name: "Duster", model: "DST-42", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 75, author: "Madlizardx", known: "claim" },
  { volume: 2, page: 68, name: "Vidar", model: "VD2-R", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 80 },
  { volume: 2, page: 70, name: "Weasel", model: "WLAS-1", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 80, author: "Super Pika", known: "list" },
  { volume: 2, page: 72, name: "Invader", model: "MAD-A20", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 85, author: "Warhawk", known: "list" },
  { volume: 2, page: 74, name: "Citadel", model: "C1-TD", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 100, author: "Madlizardx", known: "claim" },
  { volume: 2, page: 76, name: "Event Horizon", model: "EHZ-1N", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 100, author: "Lonely Coyote", known: "list" },
  { volume: 2, page: 78, name: "Guan-Yu", model: "GY-01", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 100, author: "Samak", known: "list" },
  { volume: 2, page: 80, name: "King Crab X", section: "Succession Wars 'Mechs", type: "BattleMech", tons: 100, author: "Ghost_Bear", known: "list" },
  { volume: 2, page: 84, name: "Flyabout", section: "Aerospace", type: "Conventional fighter", tons: 5, author: ".Dragon", known: "armory" },
  { volume: 2, page: 86, name: "Crucible Shock Fighter", section: "Aerospace", type: "Conventional fighter", tons: 25, author: "true grit", known: "armory" },
  { volume: 2, page: 88, name: "Cameron Meteor", model: "CRM-1C", section: "Aerospace", type: "Conventional fighter", tons: 30 },
  { volume: 2, page: 90, name: "Jonas", model: "JNS-1N", section: "Aerospace", type: "Aerospace fighter", tons: 45, author: "Knightmare", known: "armory" },
  { volume: 2, page: 92, name: "Hurricane", model: "HR-C4N", section: "Aerospace", type: "Aerospace fighter", tons: 75 },
  { volume: 2, page: 94, name: "Skyscreamer", section: "Aerospace", type: "Small craft", tons: 200, author: ".Dragon", known: "armory" },
  { volume: 2, page: 96, name: "Herlig", section: "Aerospace", type: "DropShip", tons: 1900, author: "Knightmare", known: "armory" },
  { volume: 2, page: 98, name: "Flyswatter", section: "Aerospace", type: "DropShip", tons: 4000, author: ".Dragon", known: "armory" },
  { volume: 2, page: 100, name: "Piasa", section: "Aerospace", type: "DropShip", tons: 7300, author: "true grit", known: "armory" },
  { volume: 2, page: 102, name: "Junshi-Tei", section: "Aerospace", type: "DropShip", tons: 8775, author: "cavalcanti", known: "armory" },
  { volume: 2, page: 104, name: "Mammoth SCTV", section: "Aerospace", type: "DropShip", tons: 52000, author: ".Dragon", known: "armory" },
  { volume: 2, page: 106, name: "Ketsurui", section: "Aerospace", type: "DropShip", tons: 75000, author: "cavalcanti", known: "armory" },
  { volume: 2, page: 108, name: "Bright Star", section: "Aerospace", type: "JumpShip", tons: 120000 },
  { volume: 2, page: 110, name: "Wolfpac VII (Corvette)", section: "Aerospace", type: "WarShip", tons: 120000 },
  { volume: 2, page: 112, name: "Valiant I, II, & III (Destroyers)", section: "Aerospace", type: "WarShip", tons: 150000 },
  { volume: 2, page: 114, name: "Invincible (Pursuit Cruiser)", section: "Aerospace", type: "WarShip", tons: 810000, author: ".Dragon", known: "armory" },
  { volume: 2, page: 116, name: "Hyperborea", section: "Aerospace", type: "Space station", tons: 964000, author: "true grit", known: "armory" },
];

const TYPE_KINDS: Readonly<Record<string, string>> = { BattleMech: "BattleMech", Vehicle: "Vehicle" };

function workOf(design: ContestDesign): Solaris7Work {
  const book = BOOKS[design.volume];
  const tons = design.tons.toLocaleString("en-US");
  const title = design.model === undefined ? design.name : `${design.name} ${design.model}`;
  const credit = design.known === undefined ? "The book does not name its author, so it is credited to the Solaris7 forum's Nuts and Bolts contests." : KNOWN[design.known];
  return {
    id: `nb${String(design.volume)}-p${String(design.page)}`,
    title,
    kinds: [TYPE_KINDS[design.type] ?? "Aerospace / WarShip", "Contest"],
    postedWhen: book.year,
    summary: [`${design.type}, ${tons} tons. It stands on page ${String(design.page)} of ${book.title} (${book.volume}).`, credit, ...(design.note === undefined ? [] : [design.note])].join(" "),
    contributors: [],
    posts: 0,
    originalUrl: book.url,
    archiveFile: `archive/dead-sites/pages/battletechfanon/${book.file}`,
    unit: { chassis: design.name, model: design.model ?? design.name, type: design.type, mass: `${tons} t` },
    section: `${book.volume}: ${design.section}`,
  };
}

export const NUTS_AND_BOLTS_BAY: Solaris7Bay = {
  author: NUTS_AND_BOLTS,
  about:
    "Designs from the Nuts and Bolts design contests of the Solaris7 forum, from the two books that collected them. The books credit their writers together, so these are credited to the forum, the catalog and the volume. A design whose author we could name is in that author's bay. If one of these is yours, tell us and we will move it.",
  works: CONTEST_DESIGNS.filter((design) => design.author === undefined).map(workOf),
};

/** The authors' bays with the contest designs of theirs, largest first, then by name; an author with nothing else gets a bay. */
export function withContestDesigns(bays: readonly Solaris7Bay[]): Solaris7Bay[] {
  const held = new Map(bays.map((bay) => [bay.author, bay]));
  for (const design of CONTEST_DESIGNS) {
    if (design.author === undefined) continue;
    const bay = held.get(design.author);
    held.set(design.author, { ...bay, author: design.author, works: [...(bay?.works ?? []), { ...workOf(design), section: undefined }] });
  }
  return [...held.values()].sort((a, b) => b.works.length - a.works.length || a.author.localeCompare(b.author, "en"));
}
