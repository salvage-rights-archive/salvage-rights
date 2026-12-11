// The saved characters of one book, shared by the book page's list and its Character to pilot, so a character copied or opened from a
// file in the one is there in the other. Does nothing for a book with no character builder.
import { useCallback, useEffect, useState } from "react";
import type { RpgEditionId } from "../../rpg/types";
import { STORAGE_READ_FAILED } from "../storage";
import { openCharacterStorage } from "./storage";
import type { CharacterEntry, CharacterStorage } from "./storage";

export interface Characters {
  storage: CharacterStorage | undefined;
  /** This book's characters, newest first, and any saved one that cannot be read. */
  entries: CharacterEntry[];
  loaded: boolean;
  problem: string;
  reload: () => Promise<void>;
}

export function useCharacters(edition: RpgEditionId | undefined): Characters {
  const [storage, setStorage] = useState<CharacterStorage>();
  const [entries, setEntries] = useState<CharacterEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [problem, setProblem] = useState("");
  const read = useCallback(
    async (from: CharacterStorage) => {
      const all = await from.list();
      setEntries(all.filter((e) => e.record === undefined || e.record.edition === edition));
    },
    [edition],
  );
  useEffect(() => {
    if (edition === undefined) return;
    let live = true;
    void (async () => {
      try {
        const opened = await openCharacterStorage();
        await read(opened);
        if (live) setStorage(opened);
      } catch {
        if (live) setProblem(STORAGE_READ_FAILED);
      } finally {
        if (live) setLoaded(true);
      }
    })();
    return () => {
      live = false;
    };
  }, [edition, read]);
  const reload = useCallback(async () => {
    if (!storage) return;
    try {
      await read(storage);
    } catch {
      setProblem(STORAGE_READ_FAILED);
    }
  }, [storage, read]);
  return { storage, entries, loaded, problem, reload };
}
