// The two Space Land-Air 'Mechs of the Dragon's Teeth Mercenary Division (data/space-lam.ts for the body). Its other 'Mechs are on Mordel, which has no such body.
import { DRAGONS_TEETH, dragonsTeethPage } from "./dragons-teeth-ships";
import type { LiveMechRow } from "./live-mechs";

const row = (id: string, chassis: string, model: string, tons: number, file: string, remark: string): LiveMechRow => {
  const { page, by } = dragonsTeethPage(file);
  return [`dragons-teeth-${id}`, chassis, model, tons, DRAGONS_TEETH, page, by, remark];
};
const BODY = "It is a Space Land-Air 'Mech, a Fan-made body with rules by the same author. Its page names no year: 3069 is when the author's rules article has the first one finished.";

export const DRAGONS_TEETH_MECHS: readonly LiveMechRow[] = [
  row(
    "valkyrie-ii", "Valkyrie II", "VLK-1F", 50, "VLK1F_ValkyrieII.html",
    `${BODY} Its page has one point of armor more than its tons buy, so the center torso has one less here. Its parts fit only if the right arm ends at the elbow, so ours does.`,
  ),
  row(
    "lightning", "Lightning", "LGH-4F", 55, "LGH4F_Lightning.html",
    `${BODY} Its page gives its weight, speed, fuel and weapons, and nothing more. The rest is our work: the XL engine and Endo Steel of its sister, the Valkyrie II, 10 double heat sinks, 3 tons of ammunition, 10.5 tons of standard armor, and the weightless long-range targeting system, since the rules ask for a targeting system and its page lists no targeting computer. Its page puts the medium lasers in the arms; the place of everything else is ours.`,
  ),
];
