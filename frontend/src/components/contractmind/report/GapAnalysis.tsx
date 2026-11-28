"use client";

import React, { useState } from "react";
import { ShieldAlert, Copy, Check } from "lucide-react";

interface MissingProvision {
  provision_id: string;
  title: string;
  statutory_reference: string;
  risk_explanation: string;
  severity: string;
  suggested_clause_draft?: string;
}

interface GapAnalysisProps {
  items: MissingProvision[];
  isBn: boolean;
}

export default function GapAnalysis({ items, isBn }: GapAnalysisProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!items || items.length === 0) return null;

  const handleCopy = (id: string, draft: string) => {
    navigator.clipboard.writeText(draft);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <section className="rounded-2xl border border-(--text-primary)/10 bg-(--bg-card) p-5 sm:p-6 space-y-4 print:border-neutral-300">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-(--text-primary)/10">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <h2 className="text-base font-serif font-bold text-(--text-primary)">
            {isBn ? "০৫ · অনুপস্থিত সুরক্ষা ও গ্যাপ অ্যানালাইসিস" : "05 · Missing Provisions & Gap Analysis"}
          </h2>
        </div>
        <span className="text-[11px] font-mono text-(--text-muted)">
          {items.length} {isBn ? "টি ঘাটতি" : "OMISSIONS"}
        </span>
      </div>

      <div className="space-y-3">
        {items.map((m, idx) => {
          const sev = String(m.severity || "MODERATE").toUpperCase();
          const sevClass =
            sev === "HIGH" || sev === "CRITICAL"
              ? "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25 print:bg-rose-50 print:text-rose-900 print:border-rose-400"
              : "bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/25 print:bg-amber-50 print:text-amber-900 print:border-amber-400";
          return (
            <div
              key={m.provision_id || idx}
              className="rounded-xl border border-(--text-primary)/10 bg-(--bg-surface)/60 p-4 space-y-2.5 print:bg-white print:border-neutral-300 print:break-inside-avoid"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-bold text-(--text-primary)">{m.title}</h3>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-(--text-muted)">{m.statutory_reference}</span>
                  <span className={`px-2 py-0.5 rounded border font-mono text-[10px] font-bold ${sevClass}`}>
                    {sev}
                  </span>
                </div>
              </div>

              <p className="text-xs text-(--text-primary)/85 leading-relaxed">{m.risk_explanation}</p>

              {m.suggested_clause_draft && (
                <div className="pt-2 border-t border-(--text-primary)/8">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 print:text-emerald-900 font-semibold">
                      {isBn ? "চুক্তিতে যুক্ত করার মতো খসড়া ধারা" : "Ready-to-Insert Clause Draft"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(m.provision_id || String(idx), m.suggested_clause_draft!)}
                      className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded bg-(--bg-card) border border-(--text-primary)/10 cursor-pointer print:hidden"
                    >
                      {copiedId === (m.provision_id || String(idx)) ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedId === (m.provision_id || String(idx)) ? (isBn ? "কপি হয়েছে" : "Copied") : (isBn ? "কপি করুন" : "Copy Draft")}</span>
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed text-(--text-primary) bg-(--bg-card) p-3 rounded-lg border border-(--text-primary)/8">
                    {m.suggested_clause_draft}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
