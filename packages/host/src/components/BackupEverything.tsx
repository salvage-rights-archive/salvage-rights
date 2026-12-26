import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { importBackup, readBackupFile, storedNamespaces } from "@salvage-rights/shared";
import type { ModuleDescription } from "@salvage-rights/shared";
import { downloadBackup, openAll, unknownGames } from "../backup";

/** Saved pictures make a backup far larger than a settings file. */
const MAX_BACKUP_BYTES = 256 * 1024 * 1024;

/** "ten-thousand-fleets" as a reader would write it. */
const spoken = (namespace: string): string => namespace.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");

/**
 * One file holding everything kept on this device: the settings and every game's saved work. What a game names as private (a key for an outside
 * service) is left out of the file and never written by a restore.
 */
export function BackupEverything({ modules }: { modules: ModuleDescription[] }) {
  // Games with saved work here that are not on this site.
  const [others, setOthers] = useState<string[]>([]);
  useEffect(() => {
    let current = true;
    void storedNamespaces().then((found) => {
      if (current) setOthers(unknownGames(found, modules));
    });
    return () => {
      current = false;
    };
  }, [modules]);
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");
  // A backup that was read and is waiting for the player to confirm the restore.
  const [waiting, setWaiting] = useState<{ file: unknown; count: number }>();

  const say = (good: string, bad = "") => {
    setStatus(good);
    setProblem(bad);
  };

  const download = async () => {
    say("");
    try {
      await downloadBackup(modules);
      say("Backup started.");
    } catch {
      say("", "We could not make the backup file.");
    }
  };

  const choose = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const chosen = input.files?.[0];
    if (!chosen) return;
    say("");
    setWaiting(undefined);
    try {
      if (chosen.size > MAX_BACKUP_BYTES) say("", "That file is too large to be a backup.");
      else {
        const file: unknown = JSON.parse(await chosen.text());
        const read = readBackupFile(file);
        if ("problem" in read) say("", read.problem);
        else setWaiting({ file, count: read.count });
      }
    } catch {
      say("", "That file is not a Salvage Rights backup.");
    }
    input.value = "";
  };

  const restore = async (file: unknown) => {
    setWaiting(undefined);
    try {
      const read = readBackupFile(file);
      const named = "parts" in read ? unknownGames(read.parts.keys(), modules) : [];
      const result = await importBackup(await openAll(modules, named), file);
      if (result.problems.length > 0) say("", result.problems.join(" "));
      else {
        say(`Restored ${String(result.imported)} saved ${result.imported === 1 ? "item" : "items"}. Reloading.`);
        // Every page reads its store when it opens, so the restored work shows after a fresh start.
        window.location.reload();
      }
    } catch {
      say("", "We could not restore that backup.");
    }
  };

  return (
    <fieldset className="sr-settings__group">
      <legend>Back up everything</legend>
      <p className="sr-settings__hint">
        Everything you made is kept in this browser only. A backup is one file with your settings and all your saved work, to keep
        somewhere safe or to move to another device. Keys for outside services are not in it.
      </p>
      {others.length > 0 && (
        <p className="sr-settings__hint">{`Saved work from games that are not on this site is included too: ${others.map(spoken).join(", ")}.`}</p>
      )}
      <button type="button" className="sr-settings__button" onClick={() => { void download(); }}>
        Back up everything
      </button>
      <label className="sr-settings__choice sr-settings__file">
        Restore a backup
        <input type="file" accept="application/json,.json" onChange={(event) => { void choose(event); }} />
      </label>
      {waiting && (
        <div role="group" aria-label="Confirm restore">
          <p>{`This backup holds ${String(waiting.count)} saved ${waiting.count === 1 ? "item" : "items"}. Restoring replaces anything here that has the same id and keeps the rest.`}</p>
          <button type="button" className="sr-settings__button" onClick={() => { void restore(waiting.file); }}>
            Restore it
          </button>{" "}
          <button type="button" className="sr-settings__button" onClick={() => { setWaiting(undefined); }}>
            Cancel
          </button>
        </div>
      )}
      <div role="status" aria-label="Backup result">{status}</div>
      {problem && <p role="alert">{problem}</p>}
    </fieldset>
  );
}
