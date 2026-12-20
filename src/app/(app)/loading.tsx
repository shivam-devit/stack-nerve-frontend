export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite" className="flex flex-col">
      <span className="sr-only">Loading</span>
      <div className="flex min-h-[54px] items-center gap-3 border-b border-line px-5">
        <div className="skel w-40" />
      </div>
      <div className="flex flex-col gap-5 px-6 pt-6">
        <div className="skel h-6! w-64" />
        <div className="skel w-96 max-w-full" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="flex flex-col gap-3 rounded-lg border border-line p-4">
              <div className="skel w-24" />
              <div className="skel h-5! w-12" />
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-3 rounded-lg border border-line p-4">
          {[0, 1, 2, 3, 4].map((key) => (
            <div key={key} className="skel" style={{ width: `${90 - key * 9}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
