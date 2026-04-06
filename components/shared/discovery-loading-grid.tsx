export function DiscoveryLoadingGrid() {
  return (
    <section className="grid grid-cols-1 gap-6 md:grid-cols-12">
      <div className="md:col-span-8 rounded-xl bg-surface-container-low p-8">
        <div className="mb-4 h-6 w-24 animate-pulse rounded-full bg-secondary-container/30" />
        <div className="mb-6 h-10 w-2/3 animate-pulse rounded-xl bg-surface-container-highest" />
        <div className="grid grid-cols-2 gap-4">
          <div className="h-24 animate-pulse rounded-lg bg-surface-container-highest" />
          <div className="h-24 animate-pulse rounded-lg bg-surface-container-highest" />
        </div>
      </div>
      <div className="md:col-span-4 rounded-xl bg-surface-container-low p-6">
        <div className="h-40 animate-pulse rounded-lg bg-surface-container-highest" />
        <div className="mt-4 h-7 w-2/3 animate-pulse rounded-xl bg-surface-container-highest" />
        <div className="mt-3 h-4 w-full animate-pulse rounded-xl bg-surface-container-highest/70" />
      </div>
      <div className="md:col-span-12 h-24 animate-pulse rounded-xl bg-surface-container-low" />
    </section>
  );
}
