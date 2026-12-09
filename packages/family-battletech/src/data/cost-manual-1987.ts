// What The BattleTech Manual: The Rules of Warfare (FASA 1626, 1987) prices in its own charts (pp. 84-86), read on the page images: the 'Mech
// Cost Chart (p. 84), the vehicle chart (p. 85), the infantry prices and the Weapons Price List with its Reloads column (p. 86). Every figure of
// the 'Mech chart equals the current one except the jump jets, printed "(Tons x number of Jet)² x 200", which squares the product (audit s. 8);
// every weapon price and reload equals the later books' where the item exists, so the prices fall through to them and only the pages are this
// book's. It lists no battle armor and prices no rounds for the vehicle flamer (p. 45 gives the weapon and its 20 shots a ton, and the price list
// has no row for them). The installation chart of p. 86 is not carried: the tool has no installation unit type. Nothing quotes the book.
import type { EditionCost } from "./cost-master-rules";

export const MANUAL_1987_COST: EditionCost = {
  tables: { mech: 84, vehicle: 85, infantry: 86 },
  pricePage: 86,
  // Every price the list prints equals the 1998 book's, so no row is stored and each lookup takes the current figure with this book's page.
  prices: {},
  // The Reloads column of p. 86, a ton's price, by catalog id without its tech base ending: AC/2 1,000; AC/5 4,500; AC/10 6,000; AC/20 10,000;
  // MG 1,000; LRM 30,000 each; SRM 27,000 each, the inferno round 13,500; Long Tom 10,000; Sniper 6,000; Thumper 4,500.
  ammo: {
    "ammo-ac-2": { perTon: 1_000 }, "ammo-ac-5": { perTon: 4_500 }, "ammo-ac-10": { perTon: 6_000 }, "ammo-ac-20": { perTon: 10_000 },
    "ammo-machine-gun": { perTon: 1_000 },
    "ammo-lrm-5": { perTon: 30_000 }, "ammo-lrm-10": { perTon: 30_000 }, "ammo-lrm-15": { perTon: 30_000 }, "ammo-lrm-20": { perTon: 30_000 },
    "ammo-srm-2": { perTon: 27_000 }, "ammo-srm-4": { perTon: 27_000 }, "ammo-srm-6": { perTon: 27_000 },
    "ammo-inferno": { perTon: 13_500 },
    "ammo-long-tom-artillery": { perTon: 10_000 }, "ammo-sniper-artillery": { perTon: 6_000 }, "ammo-thumper-artillery": { perTon: 4_500 },
  },
  // The vehicle flamer's rounds: p. 45 gives the weapon 20 shots a ton, and the price list has no reload row for it.
  unpriced: ["ammo-vehicle-flamer-is"],
  // The infantry table of p. 86, its twelve rows and anti-'Mech training at five times. The book lists no battle armor, so no suit row exists.
  units: {
    page: 86,
    platoons: {
      "foot:rifle": 600_000, "foot:mg-flamer": 800_000, "foot:laser": 1_200_000, "foot:srm": 1_400_000,
      "motorized:rifle": 960_000, "motorized:mg-flamer": 1_280_000, "motorized:laser": 1_920_000, "motorized:srm": 2_240_000,
      "jump:rifle": 1_200_000, "jump:mg-flamer": 1_600_000, "jump:laser": 2_400_000, "jump:srm": 2_800_000,
    },
    suits: {},
    antiMechTimes: 5,
  },
  // The 'Mech Cost Chart's jump-jet line: (Tons x number of Jet)² x 200 (p. 84).
  jumpJets: "product-squared",
};
