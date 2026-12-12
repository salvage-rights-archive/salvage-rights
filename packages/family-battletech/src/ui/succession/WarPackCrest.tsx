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
    </svg>
  );
}
