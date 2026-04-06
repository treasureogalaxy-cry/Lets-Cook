import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-surface px-6 py-24 text-on-surface">
      <div className="mx-auto flex max-w-xl flex-col items-center rounded-[2rem] bg-surface-container-low px-8 py-14 text-center">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-primary">LETSCOOK</p>
        <h1 className="mb-4 text-4xl font-extrabold tracking-tight">That recipe has slipped off the stove.</h1>
        <p className="mb-8 max-w-md text-on-surface-variant">
          The page you requested is not available anymore, or it has not been generated yet.
        </p>
        <Link
          href="/"
          className="premium-gradient rounded-xl px-8 py-4 text-sm font-bold text-on-primary shadow-[0_20px_50px_rgba(245,158,11,0.2)]"
        >
          Back to Curate
        </Link>
      </div>
    </main>
  );
}
