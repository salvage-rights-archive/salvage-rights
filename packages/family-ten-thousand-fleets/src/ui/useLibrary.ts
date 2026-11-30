// Loads the family's saved records once for a page, and reloads them when a page saves. Every page that reads units,
// the force, or the play record uses this, so there is one place to change how storage is opened.
import { useCallback, useEffect, useRef, useState } from "react";
import type { SavedForce, SavedUnit, TkfStorage } from "./storage";
import { openTkfStorage } from "./storage";

export interface Library {
  readonly storage: TkfStorage | undefined;
  readonly units: readonly SavedUnit[];
  readonly force: SavedForce | undefined;
  readonly problem: string;
  reload: () => Promise<void>;
}

export function useLibrary(): Library {
  const [storage, setStorage] = useState<TkfStorage>();
  const [units, setUnits] = useState<readonly SavedUnit[]>([]);
  const [force, setForce] = useState<SavedForce>();
  const [problem, setProblem] = useState("");
  const opened = useRef<TkfStorage | undefined>(undefined);

  const read = useCallback(async (target: TkfStorage) => {
    const [nextUnits, nextForce] = await Promise.all([
      target.listUnits(),
      target.getForce(),
    ]);
    setUnits(nextUnits);
    setForce(nextForce);
    setProblem("");
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const target = await openTkfStorage();
        if (cancelled) return;
        opened.current = target;
        setStorage(target);
        try {
          const [nextUnits, nextForce] = await Promise.all([
            target.listUnits(),
            target.getForce(),
          ]);
          if (cancelled) return;
          setUnits(nextUnits);
          setForce(nextForce);
        } catch {
          if (!cancelled)
            setProblem("This browser did not let us read your saved records.");
        }
      } catch {
        if (!cancelled)
          setProblem("This browser did not let us open your saved records.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const reload = useCallback(async () => {
    const target = opened.current;
    if (!target) return;
    try {
      await read(target);
    } catch {
      setProblem("This browser did not let us read your saved records.");
    }
  }, [read]);

  return { storage, units, force, problem, reload };
}
