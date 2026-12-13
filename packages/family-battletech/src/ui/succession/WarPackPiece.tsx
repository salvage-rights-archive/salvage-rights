import type { CSSProperties } from "react";
import { warPackColor, warPackTextColor } from "../../table/games/war-pack-data";
import {
  WAR_PACK_PIECE_LABEL,
  type WarPackCounterSide,
  type WarPackPieceKind,
} from "./war-pack-counters";
import WarPackCrest from "./WarPackCrest";
// The piece's sizes and marks live with the counter sheet; every page that draws a piece needs them.
import "./war-pack-counters.scss";

function TankIcon() {
  return (
    <svg className="bt-wp-piece__icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M4 20 H28 V26 H4 Z" fill="currentColor" />
      <path d="M9 14 H22 V20 H9 Z" fill="currentColor" />
      <path d="M21 16 H29 V18 H21 Z" fill="currentColor" />
      <circle cx="9" cy="26" r="3" fill="currentColor" />
      <circle cx="23" cy="26" r="3" fill="currentColor" />
    </svg>
  );
}

function JumpSailIcon() {
  return (
    <svg className="bt-wp-piece__icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M16 3 V29" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M17 5 L27 17 L17 21 Z" fill="currentColor" />
      <path d="M15 7 L7 17 L15 21 Z" fill="currentColor" />
    </svg>
  );
}

function FactoryIcon() {
  return (
    <svg className="bt-wp-piece__icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M4 27 V13 L11 18 V13 L18 18 V13 L25 18 V27 Z" fill="currentColor" />
      <path d="M6 7 H10 V13 H6 Z" fill="currentColor" />
      <path d="M14 5 H18 V13 H14 Z" fill="currentColor" />
    </svg>
  );
}

function MilitiaIcon() {
  return (
    <svg className="bt-wp-piece__icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M5 27 L23 9 L26 12 L8 30 Z" fill="currentColor" />
      <path d="M21 7 L25 3 L29 7 L25 11 Z" fill="currentColor" />
      <path d="M4 28 L7 31" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

interface WarPackPieceProps {
  faction: WarPackCounterSide;
  kind: WarPackPieceKind;
  value: number;
}

/** One counter or token: a coloured face, our own mark, and the value the piece carries. */
export default function WarPackPiece({ faction, kind, value }: WarPackPieceProps) {
  const label = `${faction.name} ${WAR_PACK_PIECE_LABEL[kind]} for ${faction.packTitle}`;
  const nameClass =
    faction.short.length > 10 ? "bt-wp-piece__name bt-wp-piece__name--long" : "bt-wp-piece__name";
  const style = {
    "--bt-wp-color": warPackColor(faction.name),
    "--bt-wp-ink": warPackTextColor(faction.name),
  } as CSSProperties;
  return (
    <figure className={`bt-wp-piece bt-wp-piece--${kind}`} style={style} aria-label={label}>
      <div className="bt-wp-piece__face">
        {kind === "mech" && (
          <>
            <WarPackCrest crest={faction.crest} />
            <span className={nameClass}>{faction.short}</span>
            <span className="bt-wp-piece__strength">{value}</span>
          </>
        )}
        {kind === "conventional" && (
          <>
            <TankIcon />
            <span className="bt-wp-piece__name">CONV</span>
            <span className="bt-wp-piece__strength">{value}</span>
          </>
        )}
        {kind === "militia" && (
          <>
            <MilitiaIcon />
            <span className="bt-wp-piece__name">MILITIA</span>
            <span className="bt-wp-piece__strength">{value}</span>
          </>
        )}
        {kind === "leader" && (
          <>
            <span className="bt-wp-piece__big">L</span>
            <span className="bt-wp-piece__name">LEADER</span>
            <span className="bt-wp-piece__strength">{value}</span>
          </>
        )}
        {kind === "jumpship" && (
          <>
            <JumpSailIcon />
            <span className="bt-wp-piece__name">JUMP</span>
            <span className="bt-wp-piece__strength">{value}</span>
          </>
        )}
        {kind === "factory" && (
          <>
            <FactoryIcon />
            <span className="bt-wp-piece__name">MFG</span>
            <span className="bt-wp-piece__strength">{value}</span>
          </>
        )}
        {kind === "resource" && (
          <>
            <span className="bt-wp-piece__big">{value}</span>
            <span className="bt-wp-piece__name">C-BILLS</span>
          </>
        )}
        {kind === "control" && (
          <>
            <WarPackCrest crest={faction.crest} />
            <span className="bt-wp-piece__strength">{value}</span>
          </>
        )}
      </div>
      <figcaption className="bt-wp-piece__caption">{WAR_PACK_PIECE_LABEL[kind]}</figcaption>
    </figure>
  );
}
