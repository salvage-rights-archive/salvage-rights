import { useId, useState } from "react";
import type { PlacedGame } from "@salvage-rights/shared";
import { downloadBackup } from "../backup";
import { addGame, removeGame, updateGame, useGames } from "../games";
import { DownloadBar } from "./DownloadBar";
import { addProblem, spaceWords, useFreeSpace } from "../space";

const FAILED = {
  update: (name: string) => `The new version of ${name} did not start. Close any open ${name} page, then try again.`,
  remove: (name: string) => `This browser did not let us remove ${name}.`,
  delete: (name: string) => `${name} is removed, but another open page kept its saved data in use. Close it, add ${name} and remove it again.`,
};

/** The question before a game is removed: keep the saved work, or delete it too. */
function ConfirmRemove({ game, modules, onDone }: { game: PlacedGame; modules: PlacedGame[]; onDone: () => void }) {
  const [savedWork, setSavedWork] = useState(false);
  const [backup, setBackup] = useState("");
  const heading = useId();
  return (
    <div role="group" aria-labelledby={heading} className="sr-confirm">
      <p id={heading}>{`Remove ${game.name} from this device?`}</p>
      <p className="sr-settings__hint">
        {savedWork
          ? `This deletes everything you saved in ${game.name}. It cannot be undone, so make a backup first if you may want it again.`
          : "Your saved work stays in this browser, and is here again when you open the game."}
      </p>
      <label className="sr-settings__choice">
        <input type="checkbox" checked={savedWork} onChange={(event) => { setSavedWork(event.target.checked); }} />
        Delete my saved work too
      </label>
      {savedWork && (
        <p>
          <button
            type="button"
            className="sr-button sr-button--secondary"
            onClick={() => {
              downloadBackup(modules).then(
                () => { setBackup("Backup started."); },
                () => { setBackup("We could not make the backup file."); },
              );
            }}
          >
            Back up everything first
          </button>{" "}
          <span role="status">{backup}</span>
        </p>
      )}
      <div className="sr-game__actions">
        <button type="button" className="sr-button" onClick={() => { onDone(); void removeGame(game, { savedWork }); }}>
          {savedWork ? "Remove and delete my work" : "Remove"}
        </button>
        <button type="button" className="sr-button sr-button--secondary" onClick={onDone}>
          Cancel
        </button>
      </div>
    </div>
  );
}

/** What a player can do with one game: add it, open it, update it, remove it. */
export function GameCopy({ game, modules }: { game: PlacedGame; modules: PlacedGame[] }) {
  const { copy, updateReady, progress, busy, failed } = useGames()(game);
  const [asking, setAsking] = useState(false);
  const adding = copy === "adding";
  const free = useFreeSpace(copy);
  return (
    <>
      <p role="status" className="sr-game__status">
        {copy === "unavailable" && "This browser cannot keep games, so it needs a connection here."}
        {copy === "none" && busy === undefined && `Not on this device. ${spaceWords(game.bytes, free)}`}
        {adding && `Adding ${game.name}…`}
        {busy === "update" && "Updating…"}
        {busy === "remove" && "Removing…"}
        {copy === "added" && busy === undefined && (updateReady ? "A new version is ready." : "On this device. Works without a connection.")}
      </p>
      {progress !== undefined && <DownloadBar label={adding ? `Downloading ${game.name}` : `Downloading a new version of ${game.name}`} {...progress} />}
      {asking && copy === "added" ? (
        <ConfirmRemove game={game} modules={modules} onDone={() => { setAsking(false); }} />
      ) : (
        <div className="sr-game__actions">
          {(copy === "none" || adding) && (
            <button type="button" className="sr-button" disabled={adding} onClick={() => { void addGame(game); }}>
              {`Add ${game.name}`}
            </button>
          )}
          {copy === "added" && updateReady && (
            <button type="button" className="sr-button" disabled={busy !== undefined} onClick={() => { void updateGame(game); }}>
              {`Update ${game.name}`}
            </button>
          )}
          {/* A game is another app, so this is a plain link and not one of the router's. */}
          <a className={copy === "none" || adding || updateReady ? "sr-button sr-button--secondary" : "sr-button"} href={game.base}>
            {copy === "none" || adding ? `Try ${game.name} without adding it` : `Open ${game.name}`}
          </a>
          {copy === "added" && (
            <button type="button" className="sr-button sr-button--secondary" disabled={busy !== undefined} onClick={() => { setAsking(true); }}>
              {`Remove ${game.name}`}
            </button>
          )}
        </div>
      )}
      {failed !== undefined && <p role="alert" className="sr-game__problem">{failed === "add" ? addProblem(game.name, game.bytes, free, navigator.onLine) : FAILED[failed](game.name)}</p>}
    </>
  );
}
