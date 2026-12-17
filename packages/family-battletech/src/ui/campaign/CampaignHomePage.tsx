// Campaign play: a card for each game that has a campaign, Alpha Strike and Aces, each opening that game's own campaigns.
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { GAME_ART } from "../../artwork/games";
import { openCampaignStorage } from "../aces/campaign-storage";
import { ACES_CAMPAIGNS } from "../aces/routes";
import GamePicture from "../GamePicture";
import { STORAGE_READ_FAILED } from "../storage";
import { AS_CAMPAIGNS } from "./routes";
import { openAsCampaignStorage } from "./storage";
import "./campaign.scss";

const CARDS = [
  {
    game: "alpha-strike",
    title: "Alpha Strike campaign",
    to: AS_CAMPAIGNS,
    button: "Open Alpha Strike campaigns",
    text: "Take a force from one scenario to the next. Its damage and its wounded stay with it; between scenarios you spend support points and man-hours on repairs, healing, salvage, replacements and training.",
    book: "Alpha Strike Companion, pp. 168-179",
  },
  {
    game: "aces",
    title: "Aces campaigns",
    to: ACES_CAMPAIGNS,
    button: "Open Aces campaigns",
    text: "Play a campaign against the cards, alone or together: sorties, the warchest, Named Pilots and their skills, and the steps after each sortie.",
    book: "Aces, pp. 26-29",
  },
] as const;

const saved = (n: number | undefined): string => (n === undefined ? "" : n === 0 ? "None saved yet." : `${String(n)} saved.`);

export default function CampaignHomePage() {
  const [counts, setCounts] = useState<Partial<Record<string, number>>>({});
  const [problem, setProblem] = useState("");

  useEffect(() => {
    void (async () => {
      try {
        const own = (await (await openAsCampaignStorage()).list()).length;
        const aces = (await (await openCampaignStorage()).list()).length;
        setCounts({ "alpha-strike": own, aces });
      } catch {
        setProblem(STORAGE_READ_FAILED);
      }
    })();
  }, []);

  return (
    <div className="sr-page">
      <h1>Campaign play</h1>
      <p>One battle leads to the next. Choose the game you play your campaign in.</p>
      <GamePicture game="campaign-play" />
      <div role="alert" className="bt-problem">
        {problem}
      </div>
      <section className="bt-section" aria-labelledby="camp-games">
        <h2 id="camp-games">Campaigns</h2>
        <ul className="camp-cards">
          {CARDS.map((card) => {
            const art = GAME_ART[card.game]?.artwork;
            return (
              <li key={card.game}>
                {art && <img src={art.src} alt="" width={800} height={600} loading="lazy" />}
                <h3>{card.title}</h3>
                <p>{card.text}</p>
                <p className="bt-hint">{`${card.book}. ${saved(counts[card.game])}`}</p>
                <Link className="bt-button" to={card.to}>
                  {card.button}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
