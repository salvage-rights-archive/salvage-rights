import type { WarPackCrestKind } from "./war-pack-counters";

/** Our own geometric marks for the added factions. They are drawn here, not copied from any printed crest. */
export default function WarPackCrest({ crest }: { crest: WarPackCrestKind }) {
  return (
    <svg className="bt-wp-piece__crest" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      {crest === "star" && (
        <polygon
          points="16,2 20,9 28,5 24,13 30,18 21,18 18,27 14,27 11,18 2,18 8,13 4,5 12,9"
          fill="currentColor"
        />
      )}
      {crest === "claw" && (
        <g fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
          <path d="M8 26 L20 7" />
          <path d="M13 28 L25 9" />
          <path d="M18 29 L29 12" />
        </g>
      )}
      {crest === "falcon" && (
        <path d="M4 26 L15 4 L28 26 L18 21 L16 28 L14 21 Z" fill="currentColor" />
      )}
      {crest === "wolf" && (
        <g>
          <path d="M5 27 L4 7 L12 13 L16 5 L20 13 L28 7 L27 27 L16 30 Z" fill="currentColor" />
          <circle cx="16" cy="10" r="1.8" fill="var(--bt-wp-color)" />
          <circle cx="12" cy="18" r="1.5" fill="var(--bt-wp-color)" />
          <circle cx="20" cy="18" r="1.5" fill="var(--bt-wp-color)" />
        </g>
      )}
      {crest === "wolf-empire" && (
        <g>
          <path d="M5 27 L4 9 L12 14 L16 6 L20 14 L28 9 L27 27 L16 30 Z" fill="currentColor" />
          <path d="M11 6 L13 2 L16 5 L19 2 L21 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="18" r="1.5" fill="var(--bt-wp-color)" />
          <circle cx="20" cy="18" r="1.5" fill="var(--bt-wp-color)" />
        </g>
      )}
      {crest === "wolf-exile" && (
        <g>
          <path d="M5 27 L4 7 L12 13 L16 5 L20 13 L28 7 L27 27 L16 30 Z" fill="currentColor" />
          <path d="M4 28 L28 4" fill="none" stroke="var(--bt-wp-color)" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {crest === "shield" && (
        <g>
          <path d="M16 2 L28 7 V16 C28 23 23 28 16 31 C9 28 4 23 4 16 V7 Z" fill="currentColor" />
          <path
            d="M16 9 L18 14 L23 14 L19 17 L21 22 L16 19 L11 22 L13 17 L9 14 L14 14 Z"
            fill="var(--bt-wp-color)"
          />
        </g>
      )}
      {crest === "sun" && (
        <g>
          <circle cx="16" cy="16" r="6" fill="currentColor" />
          <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M16 2 V6" />
            <path d="M16 26 V30" />
            <path d="M2 16 H6" />
            <path d="M26 16 H30" />
            <path d="M6 6 L9 9" />
            <path d="M23 23 L26 26" />
            <path d="M26 6 L23 9" />
            <path d="M9 23 L6 26" />
          </g>
        </g>
      )}
      {crest === "sphere" && (
        <g fill="none" stroke="currentColor">
          <circle cx="16" cy="16" r="9" strokeWidth="3" />
          <ellipse cx="16" cy="16" rx="14" ry="5" strokeWidth="2" transform="rotate(-20 16 16)" />
        </g>
      )}
      {crest === "mountain" && (
        <g>
          <path d="M3 27 L13 6 L19 17 L23 10 L29 27 Z" fill="currentColor" />
          <path d="M13 6 L16 13 L10 13 Z" fill="var(--bt-wp-color)" />
        </g>
      )}
      {crest === "bear" && (
        <g>
          <circle cx="16" cy="17" r="9" fill="currentColor" />
          <circle cx="8" cy="8" r="4" fill="currentColor" />
          <circle cx="24" cy="8" r="4" fill="currentColor" />
          <path d="M12 20 L16 25 L20 20 Z" fill="var(--bt-wp-color)" />
          <circle cx="12" cy="15" r="1.4" fill="var(--bt-wp-color)" />
          <circle cx="20" cy="15" r="1.4" fill="var(--bt-wp-color)" />
        </g>
      )}
      {crest === "comstar" && (
        <g>
          <polygon points="16,3 19,11 27,11 21,16 23,24 16,19 9,24 11,16 5,11 13,11" fill="currentColor" />
          <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="2" />
        </g>
      )}
      {crest === "word-of-blake" && (
        <g>
          <path d="M16 2 C22 10 27 14 27 20 C27 26 22 30 16 30 C10 30 5 26 5 20 C5 14 10 10 16 2 Z" fill="currentColor" />
          <path d="M16 12 C19 17 21 19 21 22 C21 25 19 27 16 27 C13 27 11 25 11 22 C11 19 13 17 16 12 Z" fill="var(--bt-wp-color)" />
        </g>
      )}
      {crest === "amaris" && (
        <g>
          <path d="M5 27 L8 8 L13 16 L16 5 L19 16 L24 8 L27 27 Z" fill="currentColor" />
          <rect x="7" y="26" width="18" height="3" fill="currentColor" />
        </g>
      )}
      {crest === "bull" && (
        <g>
          <path
            d="M8 6 C4 8 3 14 6 18 C8 21 12 22 16 22 C20 22 24 21 26 18 C29 14 28 8 24 6"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M10 18 L16 28 L22 18 Z" fill="currentColor" />
          <circle cx="12" cy="15" r="1.5" fill="var(--bt-wp-color)" />
          <circle cx="20" cy="15" r="1.5" fill="var(--bt-wp-color)" />
        </g>
      )}
      {crest === "chalice" && (
        <g>
          <path d="M8 5 H24 C24 14 21 18 16 18 C11 18 8 14 8 5 Z" fill="currentColor" />
          <rect x="14" y="18" width="4" height="8" fill="currentColor" />
          <rect x="9" y="26" width="14" height="3" fill="currentColor" />
        </g>
      )}
      {crest === "wing" && (
        <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
          <path d="M5 24 C12 10 22 6 28 5" />
          <path d="M9 27 C16 16 24 12 29 11" />
          <path d="M13 29 C20 21 26 18 30 17" />
        </g>
      )}
      {crest === "rim-star" && (
        <g>
          <polygon points="16,3 19,12 28,12 21,17 24,26 16,21 8,26 11,17 4,12 13,12" fill="currentColor" />
          <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="2" />
        </g>
      )}
      {crest === "adder" && (
        <g fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
          <path d="M22 4 C10 6 10 14 18 15 C26 16 26 24 14 28" />
          <path d="M22 4 L26 7" />
          <circle cx="25" cy="6" r="1.5" fill="currentColor" />
        </g>
      )}
      {crest === "snowflake" && (
        <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M16 3 V29" />
          <path d="M5 9 L27 23" />
          <path d="M27 9 L5 23" />
          <path d="M13 6 L16 10 L19 6" />
          <path d="M13 26 L16 22 L19 26" />
          <path d="M7 12 L12 13 L11 18" />
          <path d="M25 20 L20 19 L21 14" />
        </g>
      )}
      {crest === "shark" && (
        <g>
          <path d="M5 26 C13 26 22 20 27 6 C29 18 27 26 21 29 Z" fill="currentColor" />
          <path d="M5 26 C12 28 20 27 27 22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
