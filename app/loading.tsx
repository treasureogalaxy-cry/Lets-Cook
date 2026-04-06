export default function Loading() {
  return (
    <main className="min-h-screen bg-background px-6 pt-24 pb-32 text-on-surface">
      <div className="mx-auto max-w-7xl space-y-12">
        <section className="relative overflow-hidden rounded-[2rem] bg-surface-container-low p-8">
          <div className="flex flex-col items-center gap-8 md:flex-row">
            <div className="relative flex h-24 w-24 items-center justify-center">
              <div className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
              <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-container shadow-lg">
                <span className="material-symbols-outlined material-filled animate-pulse text-3xl text-on-primary">
                  auto_awesome
                </span>
              </div>
            </div>
            <div className="space-y-3 text-center md:text-left">
              <div className="h-8 w-64 rounded-xl bg-surface-container-highest" />
              <div className="h-4 w-80 rounded-xl bg-surface-container-highest/80" />
              <div className="h-4 w-72 rounded-xl bg-surface-container-highest/60" />
            </div>
          </div>
          <div className="mt-8 h-1 w-full overflow-hidden rounded-full bg-surface-container-highest">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-primary" />
          </div>
        </section>
        <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-[2rem] bg-surface-container-low">
              <div className="h-56 animate-pulse bg-surface-container-highest" />
              <div className="space-y-4 p-6">
                <div className="h-6 w-2/3 animate-pulse rounded-xl bg-surface-container-highest" />
                <div className="h-4 w-full animate-pulse rounded-xl bg-surface-container-highest/70" />
                <div className="h-4 w-5/6 animate-pulse rounded-xl bg-surface-container-highest/50" />
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
