export default function DashboardLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="space-y-2">
        <div className="h-3 w-28 rounded bg-[#00D2FF]/20" />
        <div className="h-7 w-64 rounded-lg bg-white/[0.08]" />
        <div className="h-4 w-96 max-w-full rounded bg-white/[0.05]" />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-2xl border border-white/[0.07] bg-[#121215] p-5"
          >
            <div className="h-3 w-24 rounded bg-white/[0.07]" />
            <div className="mt-4 h-7 w-16 rounded bg-white/[0.1]" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-5">
        <div className="h-10 w-full rounded-xl bg-white/[0.05]" />
        <div className="mt-4 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-14 rounded-xl bg-white/[0.03]" />
          ))}
        </div>
      </div>
    </div>
  );
}
