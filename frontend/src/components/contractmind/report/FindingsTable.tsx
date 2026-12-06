"use client";

import React from "react";
import { Search, Filter } from "lucide-react";
import { ContractClause } from "@/lib/apiServices";
import { normalizeFindingSeverity } from "./wordDiff";

interface FindingsTableProps {
  findings: ContractClause[];
  isBn: boolean;
  priorityFilter: string;
  onPriorityFilterChange: (val: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (val: string) => void;
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  onSelectFinding: (anchorId: string) => void;
  onOpenSourcePage?: (pageNum: number, quote?: string) => void;
}

export default function FindingsTable({
  findings,
  isBn,
  priorityFilter,
  onPriorityFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  searchQuery,
  onSearchQueryChange,
  onSelectFinding,
  onOpenSourcePage,
}: FindingsTableProps) {
  const priorityOptions = [
    { id: "ALL", label: isBn ? "সবগুলো" : "All" },
    { id: "MUST_FIX", label: isBn ? "অবশ্যই সংশোধনীয়" : "Must Fix" },
    { id: "SHOULD_FIX", label: isBn ? "সংশোধনযোগ্য" : "Should Fix" },
    { id: "CONSIDER", label: isBn ? "বিবেচ্য" : "Consider" },
  ];

  const categoryOptions = [
    { id: "ALL", label: isBn ? "সব ধরন" : "All Categories" },
    { id: "STATUTORY_VIOLATION", label: isBn ? "আইনি লঙ্ঘন" : "Statutory" },
    { id: "COMMERCIAL_EXPOSURE", label: isBn ? "বাণিজ্যিক ঝুঁকি" : "Commercial" },
    { id: "DRAFTING_CONTRADICTION", label: isBn ? "স্ববিরোধিতা" : "Contradiction" },
    { id: "MISSING_INFO", label: isBn ? "তথ্য ঘাটতি" : "Missing Info" },
  ];

  return (
    <section className="rounded-2xl border border-(--text-primary)/10 bg-(--bg-card) p-5 sm:p-6 shadow-xs print:border-neutral-300 print:shadow-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-(--text-primary)/10">
        <div>
          <h2 className="text-base font-serif font-bold text-(--text-primary)">
            {isBn ? "০৩ · ঝুঁকি রেজিস্টার (Findings Register)" : "03 · Findings Register"}
          </h2>
          <p className="text-xs text-(--text-muted) mt-0.5">
            {isBn
              ? `মোট ${findings.length}টি চিহ্নিত ঝুঁকি — বিস্তারিত দেখতে যেকোনো সারিতে ক্লিক করুন`
              : `${findings.length} actionable finding(s) — select any row to inspect evidence & redlines`}
          </p>
        </div>

        <div className="relative w-full sm:w-64 print:hidden">
          <Search className="w-3.5 h-3.5 text-(--text-muted) absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder={isBn ? "ক্লজ, আইন বা শিরোনাম খুঁজুন..." : "Filter by clause, statute..."}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs bg-(--bg-surface) border border-(--text-primary)/10 text-(--text-primary) outline-none focus:border-(--text-primary)/30"
          />
        </div>
      </div>

      {/* Filters (hidden in print) */}
      <div className="flex flex-wrap items-center gap-2 mb-4 print:hidden">
        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-(--text-muted) mr-1">
          <Filter className="w-3 h-3" />
          <span>{isBn ? "অগ্রাধিকার:" : "Priority:"}</span>
        </span>
        {priorityOptions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onPriorityFilterChange(opt.id)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
              priorityFilter === opt.id
                ? "bg-(--accent-solid) text-(--accent-contrast) font-semibold"
                : "bg-(--bg-surface) text-(--text-muted) hover:text-(--text-primary)"
            }`}
          >
            {opt.label}
          </button>
        ))}

        <span className="text-(--text-primary)/15 mx-1">|</span>

        {categoryOptions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onCategoryFilterChange(opt.id)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
              categoryFilter === opt.id
                ? "bg-(--text-primary)/15 text-(--text-primary) font-semibold"
                : "bg-transparent text-(--text-muted) hover:bg-(--bg-surface)"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {findings.length === 0 ? (
        <p className="text-xs text-(--text-muted) py-6 text-center">
          {isBn ? "নির্বাচিত ফিল্টারে কোনো ঝুঁকি পাওয়া যায়নি।" : "No findings match the active filters."}
        </p>
      ) : (
        <div className="overflow-x-auto print:overflow-visible rounded-xl border border-(--text-primary)/10 print:border-neutral-300">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-(--bg-surface) border-b border-(--text-primary)/12 text-[10px] font-mono uppercase tracking-wider text-(--text-muted) print:bg-neutral-100">
                <th className="py-2.5 px-3">ID</th>
                <th className="py-2.5 px-3">{isBn ? "ক্লজ" : "Clause"}</th>
                <th className="py-2.5 px-3">{isBn ? "মূল বিষয়" : "Issue"}</th>
                <th className="py-2.5 px-3">{isBn ? "ধরন" : "Category"}</th>
                <th className="py-2.5 px-3">{isBn ? "মাত্রা" : "Severity"}</th>
                <th className="py-2.5 px-3">{isBn ? "আইনি ভিত্তি" : "Authority"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--text-primary)/8 print:divide-neutral-200">
              {findings.map((f, idx) => {
                const fid = f.finding_id || `F-${idx + 1}`;
                const sev = normalizeFindingSeverity(f.risk_level, f.is_compliant);
                const anchorId = `finding-${fid}-${idx}`;
                const sevBadge =
                  sev === "CRITICAL" || sev === "HIGH"
                    ? "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25 print:bg-rose-50 print:text-rose-900 print:border-rose-400"
                    : sev === "MODERATE"
                    ? "bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/25 print:bg-amber-50 print:text-amber-900 print:border-amber-400"
                    : "bg-neutral-500/10 text-(--text-muted) border-(--text-primary)/15 print:bg-neutral-100 print:text-neutral-800 print:border-neutral-300";

                return (
                  <tr
                    key={anchorId}
                    onClick={() => onSelectFinding(anchorId)}
                    className="hover:bg-(--bg-surface)/70 transition-colors cursor-pointer"
                  >
                    <td className="py-2.5 px-3 font-mono font-bold text-(--text-primary) whitespace-nowrap">
                      {fid}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="font-semibold text-(--text-primary)">{f.clause_number}</div>
                      {f.page_number ? (
                        onOpenSourcePage ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenSourcePage(f.page_number!, f.original_text);
                            }}
                            className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer print:hidden"
                          >
                            p.{f.page_number} ↗
                          </button>
                        ) : (
                          <div className="text-[10px] font-mono text-(--text-muted)">p.{f.page_number}</div>
                        )
                      ) : null}
                    </td>
                    <td className="py-2.5 px-3 max-w-xs">
                      <div className="font-medium text-(--text-primary) line-clamp-2">
                        {f.issue_headline || f.clause_title}
                      </div>
                      <div className="text-[10px] font-mono text-(--text-muted) mt-0.5">
                        {String(f.priority || "SHOULD_FIX").replace("_", " ")}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-[11px] text-(--text-muted)">
                      {String(f.finding_category || "COMMERCIAL_EXPOSURE").replace(/_/g, " ")}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className={`inline-block px-2 py-0.5 rounded-md border font-mono text-[10px] font-bold ${sevBadge}`}>
                        {sev}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[11px] text-(--text-primary)/85 max-w-[180px] truncate">
                      {f.statute_reference || "Commercial Standard"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
