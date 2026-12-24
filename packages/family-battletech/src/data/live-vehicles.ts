// The vehicles that the ComStar blog gives only as printed sheets, and those of the btbooks.ru workshop (data/btbooks-mechs.ts), which gives them as text, as does the DropShipCommand Tech Readout (data/tro42-vehicles.ts). Light index only; what each is made of is in the Dig Digests (rules/live-vehicles.ts).
// The site is still online, so each links to its page. The blog's rules for them are linked in data/site-rules.ts. Its Heavy Tracked APC (MG) is an official design: not here.
import { BTBOOKS } from "./btbooks-mechs";
import type { LiveMechSite } from "./live-mechs";
import { TRO42_VEHICLES, TRO42_VEHICLES_WITHOUT_CARD } from "./tro42-vehicles";

export const LIVE_VEHICLES_DIGEST = "site/live-vehicles";
export const LIVE_VEHICLES_SITE: LiveMechSite = { id: "comstar_home_blog", maker: "ComStar blog", edition: "total-warfare" };
export const LIVE_VEHICLES_PAGE = "https://comstar.home.blog/2022/05/30/infantry-operations/";

/** Those with no complete Alpha Strike card: a trailer that cannot move by itself, and a layout with mines, one with one-shot SRM 2s, and one with torpedoes. */
export const LIVE_VEHICLES_WITHOUT_CARD: ReadonlySet<string> = new Set(["comstar-field-gun-trailer-ac10", "btbooks-lionheart-b", ...TRO42_VEHICLES_WITHOUT_CARD]);

const SPW = "Schützenpanzerwagen";
const SPW_PAGE = "https://comstar.home.blog/2023/03/01/airbase-assault/";
const SPW_VARIANT = "The blog describes this variant in a sentence and prints no sheet for it.";

const thread = (id: number): string => `http://forums.btbooks.ru/viewtopic.php?t=${String(id)}`;

const LIONHEART = "Its page names no year, so ours is a guess. Its page makes it an OmniVehicle. The book fixes one turret weight for all configurations of one, and with that five of these eight would be up to a ton too heavy; so each is built here as a vehicle of its own, with a turret of its own weight.";

/** [id, chassis, model, tons, what a player should know of our build, its page where that is not LIVE_VEHICLES_PAGE, its designer: of the btbooks.ru workshop then, unless it names another site] */
export type LiveVehicleRow = readonly [id: string, chassis: string, model: string, tons: number, remark?: string, page?: string, by?: string, site?: LiveMechSite];
/** The site a row is from. */
export const liveVehicleSite = ([, , , , , , by, site]: LiveVehicleRow): LiveMechSite => site ?? (by === undefined ? LIVE_VEHICLES_SITE : BTBOOKS);
export const LIVE_VEHICLES: readonly LiveVehicleRow[] = [
  ["comstar-mic-hover-mg", "Mechanized Infantry Carrier (Hover)", "Machine Gun", 5],
  ["comstar-mic-hover-spl", "Mechanized Infantry Carrier (Hover)", "Small Pulse Laser", 5],
  ["comstar-mic-naval-mg", "Mechanized Infantry Carrier (Naval)", "Machine Gun", 6],
  ["comstar-mic-tracked-flamer", "Mechanized Infantry Carrier (Tracked)", "Flamer", 6, "Its sheet is headed Machine Gun, but what it carries is two flamers, so we named it for that. It lists no ammunition for them, and has no weight left for any."],
  ["comstar-mic-tracked-mg-ff", "Mechanized Infantry Carrier (Tracked)", "Machine Gun, Ferro-Fibrous", 6, "Two of the blog's sheets have one name. This is the one with 17 points of armor."],
  ["comstar-mic-tracked-mg", "Mechanized Infantry Carrier (Tracked)", "Machine Gun", 6],
  ["comstar-mic-tracked-srm", "Mechanized Infantry Carrier (Tracked)", "SRM 2", 6],
  ["comstar-mic-tracked-tank", "Mechanized Infantry Carrier (Tracked)", "Tank", 6],
  ["comstar-mic-tracked-spl", "Mechanized Infantry Carrier (Tracked)", "Small Pulse Laser, Fusion", 6],
  ["comstar-mic-tracked-spl-xl", "Mechanized Infantry Carrier (Tracked)", "Small Pulse Laser, XL", 6],
  ["comstar-mic-vtol-mg", "Mechanized Infantry Carrier (VTOL)", "Machine Gun", 6],
  ["comstar-mic-vtol-spl", "Mechanized Infantry Carrier (VTOL)", "Small Pulse Laser", 6],
  ["comstar-mic-wheeled-flamer", "Mechanized Infantry Carrier (Wheeled)", "Flamer", 6, "Its sheet lists no ammunition for its flamers, and has no weight left for any."],
  ["comstar-mic-wheeled-mg", "Mechanized Infantry Carrier (Wheeled)", "Machine Gun", 6],
  ["comstar-mic-wheeled-srm", "Mechanized Infantry Carrier (Wheeled)", "SRM 2", 6],
  ["comstar-mic-wheeled-spl", "Mechanized Infantry Carrier (Wheeled)", "Small Pulse Laser, Fusion", 6, "Its sheet is headed Small Laser, but what it carries is a small pulse laser, so we named it for that."],
  ["comstar-mic-wheeled-sl", "Mechanized Infantry Carrier (Wheeled)", "Small Laser, Fusion", 6, "Its sheet is headed Machine Gun, but what it carries is a small laser, so we named it for that."],
  ["comstar-mic-wheeled-spl-xl", "Mechanized Infantry Carrier (Wheeled)", "Small Pulse Laser, XL", 6],
  ["comstar-field-gun-trailer-ac10", "Field Gun Trailer", "AC/10", 16, "It has no engine. Its sheet prints a Cruising MP of 1; a trailer has 0 of its own, and moves as fast as what tows it."],
  ["comstar-sd-kfz-12a", SPW, "SD-KFZ 12A", 50, "Its printed sheet has the machine gun in front. The page puts it in the turret, and so do we.", SPW_PAGE],
  ["comstar-sd-kfz-12c", SPW, "SD-KFZ 12C (Command)", 50, SPW_VARIANT, SPW_PAGE],
  ["comstar-sd-kfz-12amp", SPW, "SD-KFZ 12AMP (Amphibious)", 50, SPW_VARIANT, SPW_PAGE],
  ["btbooks-owt-01", "One Way Ticket", "OWT-01", 20, "Its page names no year, so ours is a guess, and does not say where its rockets are; they are in front here.", thread(7439), "Strange_novice"],
  ["btbooks-swm-01", "Swarm Master", "SWM-01", 20, "Its page names no year, so ours is a guess, and does not say where its rockets are; they are in front here. It prints a Battle Value of 522, five more than we count.", thread(7439), "Strange_novice"],
  ["btbooks-chlc", "Chemical Laser Carrier", "Large", 60, "Its page gives it no variant name. Other designs are called Chemical Laser Carrier too, so we named it for its six large lasers.", thread(8429), "Маленький Скорпион (Little Scorpion)"],
  ["btbooks-oni-girl", "Oni Girl", "", 100, "Its page names no year, so ours is the first its gear allows. It prints a Battle Value of 2,329, which counts its jump jets; no table gives them one, so we count 2,068.", thread(8357), "Strange_novice"],
  ["btbooks-lionheart", "Lionheart", "O", 80, `${LIONHEART} The page also gives it a Light Blazer in the turret, a weapon no Classic book we have prints; it is left out, and 1.5 tons are free. The page prints a Battle Value of 1,984 with it.`, thread(8427), "acefalcon"],
  ["btbooks-lionheart-a", "Lionheart", "OA", 80, `${LIONHEART} Its page prints a Battle Value of 1,115, which counts its jump jets; no table gives them one.`, thread(8427), "acefalcon"],
  ["btbooks-lionheart-b", "Lionheart", "OB", 80, `${LIONHEART} No table of Alpha Strike has a row for its mines, so it has no card.`, thread(8427), "acefalcon"],
  ["btbooks-lionheart-c", "Lionheart", "OC", 80, `${LIONHEART} Half a ton of this one is free.`, thread(8427), "acefalcon"],
  ["btbooks-lionheart-d", "Lionheart", "OD", 80, `${LIONHEART} Its page prints a Battle Value of 1,629.`, thread(8427), "acefalcon"],
  ["btbooks-lionheart-e", "Lionheart", "OE", 80, LIONHEART, thread(8427), "acefalcon"],
  ["btbooks-lionheart-f", "Lionheart", "OF", 80, LIONHEART, thread(8427), "acefalcon"],
  ["btbooks-lionheart-g", "Lionheart", "OG", 80, LIONHEART, thread(8427), "acefalcon"],
  ["btbooks-new-tank", "New Tank", "", 5, "New Tank is all the name its page gives it. It names no year either.", thread(8353), "Fulcrum"],
  ...TRO42_VEHICLES,
];
