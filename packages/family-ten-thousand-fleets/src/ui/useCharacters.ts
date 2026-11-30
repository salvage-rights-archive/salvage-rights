// The roleplaying game's saved characters, opened once per page. It mirrors useLibrary: the storage handle and the
// list are loaded together, a failure to read is reported rather than thrown, and a reload keeps the page honest
// after a save or a delete.
import { useCallback, useEffect, useState } from "react";
import {
  openTkfStorage,
  type SavedCharacter,
  type TkfStorage,
} from "./storage";

export interface CharacterLibrary {
  readonly storage: TkfStorage | undefined;
  readonly characters: readonly SavedCharacter[];
  readonly problem: string;
  reload: () => Promise<void>;
}

export function useCharacters(): CharacterLibrary {
  const [storage, setStorage] = useState<TkfStorage>();
  const [characters, setCharacters] = useState<readonly SavedCharacter[]>([]);
  const [problem, setProblem] = useState("");

  const load = useCallback(async (opened: TkfStorage): Promise<void> => {
    const list = await opened.listCharacters();
    setCharacters(list);
  }, []);

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const opened = await openTkfStorage();
        const list = await opened.listCharacters();
        if (!live) return;
        setStorage(opened);
        setCharacters(list);
      } catch {
        if (live)
          setProblem("This browser did not let us read your saved characters.");
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  const reload = useCallback(async (): Promise<void> => {
    if (storage === undefined) return;
    try {
      await load(storage);
      setProblem("");
    } catch {
      setProblem("This browser did not let us read your saved characters.");
    }
  }, [load, storage]);

  return { storage, characters, problem, reload };
}
