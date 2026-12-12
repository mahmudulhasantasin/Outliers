import Link from "next/link";

/** Branded 404 for unknown routes. */
export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <span className="text-5xl font-serif font-bold text-[var(--text-primary)] mb-3">404</span>
      <h1 className="text-lg font-serif font-bold text-[var(--text-primary)] mb-2">
        Page not found
      </h1>
      <p className="text-sm text-[var(--text-muted)] mb-6 max-w-md">
        The page you are looking for does not exist or may have moved.
      </p>
      <Link
        href="/"
        className="px-4 py-2 rounded-full text-xs font-semibold border border-[var(--text-primary)]/25 bg-[var(--text-primary)] text-[var(--bg-primary)] hover:opacity-90 transition-opacity"
      >
        Go home
      </Link>
    </div>
  );
}
