export function TableSkeleton({ columns, rows = 6 }: { columns: number; rows?: number }) {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading</span>
      <div className="flex gap-6 border-b border-line bg-panel px-3.5 py-3">
        {Array.from({ length: columns }, (_, index) => (
          <div key={index} className="skel flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex gap-6 border-b border-line-subtle px-3.5 py-4 last:border-b-0">
          {Array.from({ length: columns }, (_, index) => (
            <div key={index} className="skel flex-1" style={{ opacity: 1 - row * 0.1 }} />
          ))}
        </div>
      ))}
    </div>
  );
}
