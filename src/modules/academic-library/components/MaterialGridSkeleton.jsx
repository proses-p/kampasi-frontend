export function MaterialGridSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading academic materials">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="min-h-[300px] animate-pulse rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-xl bg-slate-100" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-16 rounded bg-slate-100" />
              <div className="h-2.5 w-28 rounded bg-slate-100" />
            </div>
          </div>
          <div className="mt-6 h-4 w-20 rounded-full bg-slate-100" />
          <div className="mt-4 h-5 w-4/5 rounded bg-slate-100" />
          <div className="mt-3 h-3 w-2/3 rounded bg-slate-100" />
          <div className="mt-3 h-3 w-full rounded bg-slate-100" />
          <div className="mt-8 border-t border-slate-100 pt-4">
            <div className="h-10 rounded-xl bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  )
}
