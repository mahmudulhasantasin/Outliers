"use client";

import { useEffect } from "react";
import Link from "next/link";

/**
 * Route error boundary — a crashed page degrades to this recoverable screen
 * (with retry) instead of the default Next.js error page.
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log digest only locally in development; never persist error payloads.
    if (process.env.NODE_ENV === "development") {
      console.error("[AppError]", error?.digest ?? error?.message);
    }
  }, [error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <h1 className="text-xl font-serif font-bold text-[var(--text-primary)] mb-2">
        Something went wrong
      </h1>
      <p className="text-sm text-[var(--text-muted)] mb-5 max-w-md">
        This page hit an unexpected error. Your signed-in session and saved work are unaffected —
        please retry, or head back home.
      </p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="px-4 py-2 rounded-full text-xs font-semibold border border-[var(--text-primary)]/25 bg-[var(--text-primary)] text-[var(--bg-primary)] cursor-pointer hover:opacity-90 transition-opacity"
        >
          Try again
        </button>
        <Link
          href="/"
          className="px-4 py-2 rounded-full text-xs font-semibold border border-[var(--text-primary)]/25 text-[var(--text-primary)] hover:bg-[var(--text-primary)]/5 transition-colors"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
