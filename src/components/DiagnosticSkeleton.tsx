export function DiagnosticSkeleton() {
  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="mx-auto mt-10 max-w-5xl space-y-6"
    >
      <div className="flex items-center justify-center gap-3 py-2 text-sm font-medium text-indigo-800">
        <span className="h-2 w-2 rounded-full bg-indigo-600 animate-calm-pulse" aria-hidden="true" />
        <span>Tracing your reasoning, mapping prerequisites, and preparing a transfer check…</span>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-7 animate-calm-pulse">
        <div className="h-3.5 w-36 rounded bg-slate-200" />
        <div className="mt-3 h-7 w-2/3 rounded bg-slate-200" />
        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-100 pt-6 lg:grid-cols-2">
          <div className="space-y-2.5">
            <div className="h-4 w-32 rounded bg-slate-200" />
            <div className="h-4 w-full rounded bg-slate-100" />
            <div className="h-4 w-5/6 rounded bg-slate-100" />
          </div>
          <div className="space-y-2.5">
            <div className="h-4 w-28 rounded bg-slate-200" />
            <div className="h-16 w-full rounded-xl bg-slate-100" />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-7 animate-calm-pulse">
        <div className="h-3.5 w-44 rounded bg-slate-200" />
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="h-24 rounded-xl bg-slate-100" />
          ))}
        </div>
      </div>
    </section>
  );
}
