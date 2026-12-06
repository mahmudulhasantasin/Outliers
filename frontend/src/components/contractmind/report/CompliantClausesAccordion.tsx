"use client";

import React, { useState } from "react";
import { CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";
import { ContractClause } from "@/lib/apiServices";

interface CompliantClausesAccordionProps {
  clauses: ContractClause[];
  isBn: boolean;
}

export default function CompliantClausesAccordion({ clauses, isBn }: CompliantClausesAccordionProps) {
  const [expanded, setExpanded] = useState(false);

  if (!clauses || clauses.length === 0) return null;

  return (
    <section className="rounded-2xl border border-(--text-primary)/10 bg-(--bg-card) overflow-hidden print:border-neutral-300 print:overflow-visible">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-(--bg-surface)/60 transition-colors cursor-pointer print:break-after-avoid print:bg-neutral-50"
      >
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div>
            <div className="text-sm font-serif font-bold text-(--text-primary)">
              {isBn
                ? `পর্যালোচিত সম্মত ধারাসমূহ (${clauses.length}টি)`
                : `Reviewed Clauses With No Material Issues (${clauses.length})`}
            </div>
            <div className="text-[11px] text-(--text-muted)">
              {isBn
                ? "এই ধারাগুলোতে কোনো বড় আইনি বা বাণিজ্যিক ঝুঁকি পাওয়া যায়নি"
                : "No statutory breach or material commercial exposure identified; no redline required."}
            </div>
          </div>
        </div>
        <span className="text-(--text-muted) print:hidden">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {/* Expanded interactively on screen; always compact list in print */}
      <div className={`${expanded ? "block" : "hidden print:block"} border-t border-(--text-primary)/10 divide-y divide-(--text-primary)/6`}>
        {clauses.map((c, idx) => (
          <div key={idx} className="px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono font-semibold text-(--text-primary)">{c.clause_number}</span>
              <span className="text-(--text-muted)">·</span>
              <span className="font-medium text-(--text-primary) truncate">{c.clause_title || c.title}</span>
              {c.page_number ? (
                <span className="text-[10px] font-mono text-(--text-muted)">(p.{c.page_number})</span>
              ) : null}
            </div>
            <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono">
              {isBn ? "কোনো সমস্যা নেই" : "NO MATERIAL ISSUE"}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
