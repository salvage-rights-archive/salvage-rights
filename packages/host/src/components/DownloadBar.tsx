/** How far a download has come. It stands outside the live regions, so a screen reader does not read out every percent. */
export function DownloadBar({ label, done, total }: { label: string; done: number; total: number }) {
  const percent = Math.floor((done / total) * 100);
  return (
    <span className="sr-download">
      <span>{`${label}: ${String(percent)}%`}</span>
      <progress aria-label={label} max={100} value={percent} />
    </span>
  );
}
