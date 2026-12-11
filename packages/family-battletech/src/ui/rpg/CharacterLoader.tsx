// Reading the character named in the address, for the builder and the sheet: loading, not saved here, unreadable, and the way back from
// each. Whatever goes wrong while drawing it is caught by the shared boundary, which offers a copy of what is stored.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { RPG_EDITIONS } from "../../rpg/convert";
import type { Character } from "../../rpg/engine/character";
import { moduleOf } from "../../rpg/engine/registry";
import type { RpgModule } from "../../rpg/engine/module";
import { STORAGE_READ_FAILED } from "../storage";
import UnitBoundary from "../UnitBoundary";
import { RPG_HOME, rpgBookHref } from "./routes";
import { openCharacterStorage } from "./storage";
import type { CharacterStorage } from "./storage";
import "./rpg.scss";

type Loaded = { state: "loading" } | { state: "missing" } | { state: "unreadable"; message: string } | { state: "failed" } | { state: "ready"; character: Character; module: RpgModule; storage: CharacterStorage };

export interface LoadedCharacter {
  character: Character;
  module: RpgModule;
  storage: CharacterStorage;
}

function Loading({ id, back, children }: { id: string; back: { href: string; title: string }; children: (loaded: LoadedCharacter) => ReactNode }) {
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const storage = await openCharacterStorage();
        const entry = await storage.get(id);
        if (!live) return;
        if (!entry) setLoaded({ state: "missing" });
        else if (!entry.record) setLoaded({ state: "unreadable", message: entry.unreadable ?? "" });
        else {
          const module = moduleOf(entry.record.edition);
          if (module) setLoaded({ state: "ready", character: entry.record, module, storage });
          else setLoaded({ state: "unreadable", message: "Its book has no character builder in this version of the app." });
        }
      } catch {
        if (live) setLoaded({ state: "failed" });
      }
    })();
    return () => {
      live = false;
    };
  }, [id]);
  if (loaded.state === "ready") return <>{children(loaded)}</>;
  if (loaded.state === "loading") return <div className="sr-page" role="status">Loading.</div>;
  return (
    <div className="sr-page">
      <h1>Character</h1>
      {loaded.state === "failed" ? <p role="alert" className="bt-problem">{STORAGE_READ_FAILED}</p> : <p>{loaded.state === "missing" ? "That character is not saved on this device." : `This saved character cannot be read. ${loaded.message}`}</p>}
      <p>
        <Link className="sr-action" to={back.href}>{`Back to ${back.title}`}</Link>
      </p>
    </div>
  );
}

export default function CharacterLoader({ children }: { children: (loaded: LoadedCharacter) => ReactNode }) {
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  // The address is /battletech/mechwarrior-rpg/<book>/<page>.
  const book = useLocation().pathname.replace(/\/+$/, "").split("/").at(-2);
  const edition = RPG_EDITIONS.find((e) => e.id === book);
  const back = edition ? { href: rpgBookHref(edition.id), title: edition.title } : { href: RPG_HOME, title: "MechWarrior RPG" };
  return (
    <UnitBoundary key={id} id={id} unit="character" home={back.href} game={back.title} open={openCharacterStorage}>
      <Loading id={id} back={back}>
        {children}
      </Loading>
    </UnitBoundary>
  );
}
