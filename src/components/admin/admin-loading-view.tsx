export function AdminLoadingView() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-2xl border bg-card" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div className="h-32 animate-pulse rounded-2xl border bg-card" key={index} />
        ))}
      </div>
      <div className="h-96 animate-pulse rounded-2xl border bg-card" />
    </div>
  );
}
