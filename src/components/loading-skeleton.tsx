export function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-4 rounded-2xl border border-white/15 bg-white/10 p-6">
      <div className="h-4 w-1/3 rounded bg-white/20" />
      <div className="h-10 w-full rounded bg-white/10" />
      <div className="h-10 w-full rounded bg-white/10" />
    </div>
  );
}
