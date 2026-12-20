/** Stands where a digest's contents will be: that it is loading, or why it could not be shown, with a way to try again. */
export function DigestStatus({ what, problem, retry }: { what: string; problem?: string | undefined; retry: () => void }) {
  if (problem === undefined) return <p role="status">{`Loading ${what}…`}</p>;
  return (
    <div role="alert">
      <p>{problem}</p>
      <button type="button" className="sr-action" onClick={retry}>
        Try again
      </button>
    </div>
  );
}
