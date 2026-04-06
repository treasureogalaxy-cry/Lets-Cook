"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-surface px-6 py-24 text-on-surface">
      <div className="mx-auto max-w-xl rounded-[2rem] bg-surface-container-low p-10">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-primary">System Alert</p>
        <h2 className="mb-4 text-3xl font-extrabold tracking-tight">Something interrupted the cooking flow.</h2>
        <p className="mb-6 leading-relaxed text-on-surface-variant">{error.message}</p>
        <button
          onClick={reset}
          className="premium-gradient rounded-xl px-6 py-3 text-sm font-bold text-on-primary"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
