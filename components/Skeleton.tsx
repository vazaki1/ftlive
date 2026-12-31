/** Grey blocks with the same shape as the match cards. */
export function CardSkeletons({ count = 4 }: { count?: number }) {
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2 2xl:grid-cols-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-[126px] rounded-xl border border-line bg-card p-3">
          <div className="h-3 w-1/3 rounded bg-line" />
          <div className="mt-4 h-8 w-3/4 rounded bg-line" />
          <div className="mt-2 h-8 w-2/3 rounded bg-line" />
        </div>
      ))}
    </div>
  );
}
