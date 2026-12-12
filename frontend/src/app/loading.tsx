import { Loader2 } from "lucide-react";

/** Route-level loading fallback (shown while a page segment streams in). */
export default function LoadingPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 px-4" aria-busy="true">
      <Loader2 className="w-6 h-6 animate-spin text-[var(--text-muted)]" />
      <span className="text-xs text-[var(--text-muted)]">Loading…</span>
    </div>
  );
}
