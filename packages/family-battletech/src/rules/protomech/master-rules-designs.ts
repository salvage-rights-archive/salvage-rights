// The eight ProtoMechs Technical Readout: 3060 (FanPro 10987, 2003, corrected 5th printing) prints, one to a page (pp. 196-203), as the Master Rules, Revised tests build them. Each build is read from
// the page image: tonnage, engine rating and speeds, heat sinks, armor and structure by location, weapons and their locations, ammunition in kilograms. The printed Battle Value of each page and the
// cost of the cost list on p. 195 are kept beside it, for the tests that check the edition's method against the book. Maximum Tech, Revised (FanPro 35013) p. 99 prints a figure of its own for
// each design too; where it differs it is recorded in the tests that use it, and it is not used here. Test support only: nothing in the app reads this file.
import { newProtoRecord } from "./record";
import type { ProtoMount, ProtoRecord } from "./record";

export const MASTER_RULES = "master-rules-revised";
/** Where the Technical Readout prints each ProtoMech's design and its cost. */
export const TRO_BOOK = "Technical Readout: 3060 (FanPro 10987)";

const NAMES: Record<string, string> = {
  "machine-gun-clan": "Machine Gun",
  "light-machine-gun-clan": "Light Machine Gun",
  "er-small-laser-clan": "ER Small Laser",
  "light-active-probe-clan": "Light Active Probe",
  "er-micro-laser-clan": "ER Micro Laser",
  "srm-2-clan": "SRM",
  "lrm-5-clan": "LRM",
  "streak-srm-2-clan": "Streak SRM",
  "micro-pulse-laser-clan": "Micro Pulse Laser",
  "er-medium-laser-clan": "ER Medium Laser",
};
const mount = (id: string, equipmentId: string, location: string, extra: Partial<ProtoMount> = {}): ProtoMount => ({ id, equipmentId, name: NAMES[equipmentId] ?? id, location, ...extra });
const make = (fields: Partial<ProtoRecord> & { tons: number; walk: number }, editionId = MASTER_RULES): ProtoRecord => ({ ...newProtoRecord({ editionId, tons: fields.tons, walk: fields.walk }), ...fields });

export interface PublishedProto {
  name: string;
  /** The printed page of the design. */
  page: number;
  /** The Battle Value printed on that page. */
  bv: number;
  /** The cost the cost list of p. 195 prints, in C-bills. */
  cost: number;
  build: (editionId?: string) => ProtoRecord;
}

export const PUBLISHED: PublishedProto[] = [
  { name: "Harpy", page: 196, bv: 28, cost: 614_559, build: (e) => make({ tons: 2, walk: 3, jump: 3, armor: { hd: 2, t: 4, la: 1, ra: 1, lg: 3, mg: 0 }, mounts: [mount("g", "machine-gun-clan", "t", { shots: 20 })] }, e) },
  { name: "Siren", page: 197, bv: 52, cost: 635_974, build: (e) => make({ tons: 3, walk: 10, armor: { hd: 2, t: 5, la: 1, ra: 1, lg: 3, mg: 0 }, mounts: [mount("r", "light-machine-gun-clan", "ra", { shots: 10 }), mount("l", "light-machine-gun-clan", "la", { shots: 10 })] }, e) },
  { name: "Satyr", page: 198, bv: 98, cost: 812_188, build: (e) => make({ tons: 4, walk: 7, heatSinks: 2, armor: { hd: 2, t: 5, la: 1, ra: 1, lg: 3, mg: 0 }, mounts: [mount("s", "er-small-laser-clan", "t"), mount("p", "light-active-probe-clan", "t")] }, e) },
  {
    name: "Centaur",
    page: 199,
    bv: 140,
    cost: 727_020,
    build: (e) =>
      make({ tons: 5, walk: 6, heatSinks: 1, mainGun: true, armor: { hd: 3, t: 7, la: 2, ra: 2, lg: 4, mg: 2 }, mounts: [mount("e", "er-micro-laser-clan", "mg"), mount("s", "srm-2-clan", "t", { tubes: 2, shots: 10 }), mount("l", "lrm-5-clan", "t", { tubes: 3, shots: 8 })] }, e),
  },
  {
    name: "Hydra",
    page: 200,
    bv: 139,
    cost: 757_927,
    build: (e) => make({ tons: 6, walk: 4, heatSinks: 1, mainGun: true, armor: { hd: 3, t: 10, la: 3, ra: 3, lg: 7, mg: 3 }, mounts: [mount("k", "streak-srm-2-clan", "mg", { tubes: 3, shots: 10 }), mount("p", "micro-pulse-laser-clan", "t")] }, e),
  },
  { name: "Roc", page: 201, bv: 284, cost: 839_388, build: (e) => make({ tons: 7, walk: 5, jump: 5, heatSinks: 5, mainGun: true, armor: { hd: 3, t: 10, la: 4, ra: 4, lg: 7, mg: 3 }, mounts: [mount("l", "er-medium-laser-clan", "mg")] }, e) },
  {
    name: "Gorgon",
    page: 202,
    bv: 213,
    cost: 871_902,
    build: (e) => make({ tons: 8, walk: 4, heatSinks: 1, mainGun: true, armor: { hd: 4, t: 12, la: 4, ra: 4, lg: 7, mg: 3 }, mounts: [mount("m", "lrm-5-clan", "mg", { tubes: 10, shots: 12 }), mount("e", "er-micro-laser-clan", "t")] }, e),
  },
  { name: "Minotaur", page: 203, bv: 367, cost: 946_556, build: (e) => make({ tons: 9, walk: 3, jump: 3, heatSinks: 10, armor: { hd: 5, t: 15, la: 3, ra: 3, lg: 10, mg: 0 }, mounts: [mount("a", "er-medium-laser-clan", "t"), mount("b", "er-medium-laser-clan", "t")] }, e) },
];

export const published = (name: string, editionId?: string): ProtoRecord => {
  const found = PUBLISHED.find((p) => p.name === name);
  if (found === undefined) throw new Error(`no published ProtoMech ${name}`);
  return found.build(editionId);
};
