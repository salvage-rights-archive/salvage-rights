// The vehicles of the DropShipCommand Tech Readout (tro42.com), which gives its designs as text on its pages. Mordel has none of them. What each is made of is in the Dig Digests (rules/live-vehicles.ts).
import type { LiveMechSite } from "./live-mechs";
import type { LiveVehicleRow } from "./live-vehicles";
import { TRO42 } from "./tro42-mechs";

/** The super-heavy tanks: the vehicles of Master Rules, Revised stop at 100 tons. */
const TRO42_LATER: LiveMechSite = { ...TRO42, edition: "total-warfare" };

interface Options {
  readonly site?: LiveMechSite;
  /** Its page names no year. */
  readonly guess?: true;
  readonly unused?: number;
  readonly note?: string;
}
const tonsText = (tons: number): string => (tons === 0.5 ? "half a ton" : tons === 1 ? "1 ton" : `${String(tons)} tons`);
const remarkOf = ({ guess, unused, note }: Options): string | undefined => {
  const said = [...(note === undefined ? [] : [note]), ...(guess === true ? ["Its page names no year, so ours is a guess."] : []), ...(unused === undefined ? [] : [`Its parts leave ${tonsText(unused)} unused.`])];
  return said.length === 0 ? undefined : said.join(" ");
};
const row = (id: string, chassis: string, model: string, tons: number, page: string, by: string | undefined, options: Options = {}): LiveVehicleRow => [
  `tro42-${id}`, chassis, model, tons, remarkOf(options), `http://www.tro42.com/${page}`, by, options.site ?? TRO42,
];

export const TRO42_VEHICLES: readonly LiveVehicleRow[] = [
  row("dsca-is-armadillo1", "Armadillo Siege Tank", "", 100, "DSCA/IS/armadillo1.html", "Nugget", { guess: true, unused: 0.5, note: "Its page spells the name Seige." }),
  row("dsca-is-armadillo2", "Armadillo Siege Tank", "II", 100, "DSCA/IS/armadillo2.html", "Nugget", { guess: true, unused: 0.5, note: "Its page spells the name Seige." }),
  row("dsca-is-armadillo3", "Armadillo Siege Tank", "III", 100, "DSCA/IS/armadillo3.html", "Nugget", { guess: true, unused: 0.5, note: "Its page spells the name Seige." }),
  row("dsca-is-barracuda1", "Barracuda", "SSF-5", 120, "DSCA/IS/Barracuda1.html", "Cray", { unused: 0.05, note: "Its page gives a vessel of this weight six sides; the book gives it four, so its 186 points of armor for them are spread over the four. Its page prints a Battle Value of 844. The books print none for torpedoes, so ours, 334, is without its ten launchers." }),
  row("dsca-is-patrol-boat1", "Patrol Boat", "PTF-3", 110, "DSCA/IS/Patrol_Boat1.html", "Cray", { note: "Its page lists the machine guns of the right side twice and none in the rear; its story has a pair on each side, so one pair is in the rear here. The 5 tons of its small VTOL are in the cargo bay with its 5 tons of cargo. It prints a Battle Value of 949, and we count 944." }),
  row("dsca-is-osprey1", "Osprey BAMTS", "OP-22Y", 30, "DSCA/IS/osprey1.html", "Snake Eyes", { guess: true }),
  row("l3-geryon1", "Geryon Superheavy Tank", "", 150, "TRO/l3/Geryon1.html", "Shrike", { site: TRO42_LATER, guess: true, unused: 5.5, note: "Its page gives its control systems twice their weight; with the right one the tank is under its 150 tons." }),
  row("l3-hadesmk1", "Hades", "Mk. I", 200, "TRO/l3/hadesmk1.html", "Timberwolf", { site: TRO42_LATER, guess: true, note: "Its page has one point more of Heavy Ferro-Fibrous Armor than 27 tons give; it is off the rear." }),
  row("l3-hadesmk2", "Hades", "Mk. II", 200, "TRO/l3/hadesmk2.html", "Timberwolf", { site: TRO42_LATER, guess: true, note: "Its page has one point more of Heavy Ferro-Fibrous Armor than 27 tons give; it is off the rear. Its Thunderbolt 15 and its ECM suite weigh 3.5 tons more by the book than on its page, so it carries 4 tons of LRM ammunition here, not 6." }),
  row("vehicles-anaconda1", "Anaconda", "AN-7MC", 80, "TRO/vehicles/Anaconda1.html", "Akula", { guess: true, unused: 0.5 }),
  row("vehicles-black-asp1", "Black Asp", "BA-12C", 45, "TRO/vehicles/Black_Asp1.html", "Akula", { guess: true, unused: 0.5 }),
  row("vehicles-hbr-1swhubris1", "Hubris", "HBR-1SW", 100, "TRO/vehicles/HBR-1SWHubris1.html", "Brian/Perrin42", { guess: true, unused: 0.5 }),
  row("vehicles-hrc-1swherculescargohauler1", "Hercules Cargo Hauler", "HRC-1SW", 100, "TRO/vehicles/HRC-1SWHerculesCargoHauler1.html", "Brian/Perrin42", { guess: true }),
  row("vehicles-kumo1", "Kumo", "KUM-1", 25, "TRO/vehicles/Kumo1.html", "WildWeasel"),
  row("vehicles-lns-1swlunis1", "Lunis", "LNS-1SW", 70, "TRO/vehicles/LNS-1SWLunis1.html", "Brian/Perrin42", { guess: true, unused: 0.5 }),
  row("vehicles-otb-1swoutback", "Outback", "OTB-1SW", 30, "TRO/vehicles/OTB-1SWOutback.html", "Brian/Perrin42", { guess: true }),
  row("vehicles-olympian1", "Olympian", "OL-5TC", 50, "TRO/vehicles/Olympian1.html", "Akula", { guess: true, unused: 0.5 }),
  row("vehicles-onager1", "Onager", "ONG-1B", 50, "TRO/vehicles/Onager1.html", "Akula", { guess: true, unused: 0.4 }),
  row("vehicles-stn-1swsustinere1", "Sustinere", "STN-1SW", 45, "TRO/vehicles/STN-1SWSustinere1.html", "Brian/Perrin42", { guess: true, unused: 0.5 }),
  row("vehicles-sabre1", "Sabre", "T2-A1", 35, "TRO/vehicles/Sabre1.html", "Akula", { guess: true }),
  row("vehicles-sturmklinge1", "Sturmklinge", "", 40, "TRO/vehicles/Sturmklinge1.html", "Shrike", { guess: true }),
  row("vehicles-sturmritter1", "Sturmritter (Storm Knight)", "", 40, "TRO/vehicles/Sturmritter1.html", "Shrike", { guess: true }),
  row("vehicles-switch-blade1", "Switch Blade", "ARMW_SW1a", 15, "TRO/vehicles/Switch_Blade1.html", "BeerRunner"),
  row("vehicles-tennyson1", "Tennyson", "TNS-1B", 50, "TRO/vehicles/Tennyson1.html", "Billybones", { note: "Its page has one point of armor more than its weight allows; it is off the rear. That is why its Battle Value is 469 here and 470 there." }),
  row("vehicles-trackedprimemover1", "Tracked Prime Mover", "PM-T1", 45, "TRO/vehicles/TrackedPrimeMover1.html", "Akula", { guess: true, unused: 0.5 }),
  row("vehicles-vgl-1swvigil1", "Vigil", "VGL-1SW", 45, "TRO/vehicles/VGL-1SWVigil1.html", "Brian/Perrin42", { guess: true, unused: 1 }),
  row("vehicles-blackmamba1", "Black Mamba", "", 30, "TRO/vehicles/blackmamba1.html", "Snow Cheetah", { guess: true }),
  row("vehicles-dagger1", "Dagger Light Scout", "", 25, "TRO/vehicles/dagger1.html", "Akula", { guess: true }),
  row("vehicles-flail1", "Flail", "2", 25, "TRO/vehicles/flail1.html", "Vereth", { guess: true, unused: 0.5, note: "Its page gives it no number. Another design is called Flail, so ours is the second." }),
  row("vehicles-grainger1", "Grainger", "GRN-1SW", 50, "TRO/vehicles/grainger1.html", "Brian/Perrin42", { guess: true, unused: 0.5 }),
  row("vehicles-huntingtiger1", "Hunting Tiger", "HT-4D", 75, "TRO/vehicles/huntingtiger1.html", "Akula", { guess: true, unused: 0.5 }),
  row("vehicles-kingtiger1", "King Tiger", "KT-7D", 100, "TRO/vehicles/kingtiger1.html", "Akula", { guess: true, unused: 0.5 }),
  row("vehicles-mastermind1", "Mastermind Mobile HQ", "", 80, "TRO/vehicles/mastermind1.html", "Akula", { guess: true, unused: 0.5 }),
  row("vehicles-nimrod1", "Nimrod", "MFV-C2", 50, "TRO/vehicles/nimrod1.html", "David Kennerly", { guess: true, unused: 0.5, note: "Its turret weighs half a ton more by the book than on its page. Its sensors and remote sensors, half a ton each, are in no book of its day, so they are left out." }),
  row("vehicles-nimrod1-bushmaster", "Bushmaster", "MFV-I2", 50, "TRO/vehicles/nimrod1.html", "David Kennerly", { guess: true, note: "Its turret weighs half a ton more by the book than on its page, so it carries half a ton of machine gun ammunition here, not a ton." }),
  row("vehicles-rapier1", "Rapier", "RPR-2B", 80, "TRO/vehicles/rapier1.html", "Akula", { guess: true, unused: 1 }),
  row("vehicles-sabre-a1", "Sabre", "M3A70 A", 41, "TRO/vehicles/sabre_a1.html", "Billybones", { guess: true }),
  row("vehicles-sabre-b1", "Sabre", "M3A70 B", 41, "TRO/vehicles/sabre_b1.html", "Billybones", { guess: true }),
  row("vehicles-sabre-c1", "Sabre", "M3A70 C", 41, "TRO/vehicles/sabre_c1.html", "Billybones", { guess: true }),
  row("vehicles-sabre-d1", "Sabre", "M3A70 D", 41, "TRO/vehicles/sabre_d1.html", "Billybones", { guess: true }),
  row("vehicles-sabre-r1", "Sabre", "M3A70 R", 41, "TRO/vehicles/sabre_r1.html", "Billybones", { guess: true }),
  row("vehicles-shilka1", "Shilka", "SHK-7A", 85, "TRO/vehicles/shilka1.html", "Akula/Perrin42", { guess: true, unused: 0.5 }),
  row("vehicles-templar1", "Templar", "TPR B-6", 70, "TRO/vehicles/templar1.html", "David Kennerly", { guess: true, unused: 1, note: "Its turret weighs half a ton more by the book than on its page. Its tracking and targeting systems, 1.5 tons together, are in no book, so they are left out." }),
  row("vehicles-termite1", "Termite Civil Defence Tank", "", 15, "TRO/vehicles/termite1.html", "Snow Cheetah", { guess: true }),
  row("vehicles-tiger1", "Tiger Mk. I", "TGR-8S", 65, "TRO/vehicles/tiger1.html", "Akula", { guess: true }),
  row("vehicles-tiger2", "Tiger Mk. II", "TGR-9S", 75, "TRO/vehicles/tiger2.html", "Akula", { guess: true }),
];

/** Alpha Strike's tables have no row for one-shot SRM 2s or for torpedoes, so these have no complete card. */
export const TRO42_VEHICLES_WITHOUT_CARD: readonly string[] = ["tro42-vehicles-tennyson1", "tro42-dsca-is-barracuda1"];
