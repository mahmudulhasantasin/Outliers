"use client";

import React from "react";
import { ShieldAlert, AlertTriangle, CheckCircle2, ArrowDownRight } from "lucide-react";
import { ContractAuditResult } from "@/lib/apiServices";

interface DecisionBannerProps {
  result: ContractAuditResult;
  isBn: boolean;
  onJumpToClause?: (clauseQuery: string) => void;
}

export default function DecisionBanner({ result, isBn, onJumpToClause }: DecisionBannerProps) {
  const exec = result.executive_decision || {};
  const highCount = result.counts?.high_risk ?? result.high_risk_count ?? 0;
  const revCount = result.counts?.review_needed ?? result.medium_risk_count ?? 0;
  const missingCount = result.counts?.missing_count ?? (result.missing_provisions?.length || 0);

  const rawDecision = String(
    exec.decision ||
      (highCount >= 3 || result.overall_risk === "HIGH"
        ? "DO_NOT_SIGN"
        : highCount > 0 || revCount > 0 || missingCount > 0
        ? "SIGN_WITH_AMENDMENTS"
        : "READY_TO_SIGN")
  ).toUpperCase();

  const config =
    rawDecision === "DO_NOT_SIGN"
      ? {
          icon: ShieldAlert,
          badge: isBn ? "বর্তমান খসড়ায় স্বাক্ষর করবেন না" : "DO NOT SIGN AS DRAFTED",
          borderClass: "border-rose-500/35 bg-rose-50/70 dark:bg-rose-950/25 print:bg-rose-50 print:border-rose-400",
          pillClass: "bg-rose-600 text-white print:bg-rose-700 print:text-white",
          textClass: "text-rose-950 dark:text-rose-100 print:text-neutral-900",
        }
      : rawDecision === "SIGN_WITH_AMENDMENTS"
      ? {
          icon: AlertTriangle,
          badge: isBn ? "সংশোধন সাপেক্ষে স্বাক্ষরযোগ্য" : "SIGN WITH AMENDMENTS",
          borderClass: "border-amber-500/35 bg-amber-50/70 dark:bg-amber-950/25 print:bg-amber-50 print:border-amber-400",
          pillClass: "bg-amber-600 text-white print:bg-amber-700 print:text-white",
          textClass: "text-amber-950 dark:text-amber-100 print:text-neutral-900",
        }
      : {
          icon: CheckCircle2,
          badge: isBn ? "স্বাক্ষরের জন্য প্রস্তুত" : "EXECUTION READY",
          borderClass: "border-emerald-500/35 bg-emerald-50/70 dark:bg-emerald-950/25 print:bg-emerald-50 print:border-emerald-400",
          pillClass: "bg-emerald-600 text-white print:bg-emerald-700 print:text-white",
          textClass: "text-emerald-950 dark:text-emerald-100 print:text-neutral-900",
        };

  const Icon = config.icon;
  const topIssues = (exec.top_issues || [])
    .map((x) => String(x || "").trim())
    .filter(Boolean);
  const rawSummary = (result.executive_summary || result.summary || "").trim();
  const bottomLineTrim = (exec.bottom_line || "").trim();
  const summaryParagraphs = rawSummary
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p && p !== bottomLineTrim);

  return (
    <section className="space-y-4 print:break-inside-avoid">
      {/* Decision Posture Box */}
      <div className={`rounded-2xl border p-5 sm:p-6 ${config.borderClass} print:bg-white print:border-neutral-400`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono text-xs font-bold tracking-wide ${config.pillClass}`}>
              <Icon className="w-3.5 h-3.5" />
              <span>{config.badge}</span>
            </span>
          </div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-(--text-muted)">
            {isBn ? "০১ · নির্বাহী সিদ্ধান্ত" : "01 · EXECUTIVE COUNSEL OPINION"}
          </span>
        </div>

        {exec.bottom_line && (
          <p className={`text-sm sm:text-[15px] font-semibold leading-relaxed ${config.textClass} mb-3`}>
            {exec.bottom_line}
          </p>
        )}

        {exec.exposure_summary && (
          <p className="text-xs sm:text-[13px] text-(--text-primary)/85 leading-relaxed mb-4">
            <span className="font-semibold">{isBn ? "ঝুঁকির সারসংক্ষেপ: " : "Key Exposure: "}</span>
            {exec.exposure_summary}
          </p>
        )}

        {/* Top Deal-Breakers (supports English Clause/Section/Article & Bangla ধারা/অনুচ্ছেদ) */}
        {topIssues.length > 0 && (
          <div className="pt-3 border-t border-(--text-primary)/10">
            <div className="text-[11px] font-mono uppercase tracking-wider text-(--text-muted) mb-2">
              {isBn ? "স্বাক্ষরের পূর্বে আবশ্যিক সংশোধনসমূহ" : "Priority Deal-Breakers Before Execution"}
            </div>
            <div className="space-y-1.5">
              {topIssues.map((issue, idx) => {
                const match = issue.match(/(?:Clause|Section|Article|ধারা|অনুচ্ছেদ|F-)\s*-?\s*(\d+)/i);
                const clickable = Boolean(match && onJumpToClause);
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={!clickable}
                    onClick={() => clickable && onJumpToClause?.(issue)}
                    className={`w-full text-left flex items-start gap-2 text-xs sm:text-[13px] text-(--text-primary) group ${
                      clickable ? "hover:underline cursor-pointer" : "cursor-default"
                    }`}
                  >
                    <ArrowDownRight className="w-3.5 h-3.5 shrink-0 mt-0.5 text-(--text-muted) group-hover:text-(--text-primary)" />
                    <span>{issue}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Formal Counsel Memorandum Summary */}
      {summaryParagraphs.length > 0 && (
        <div className="rounded-2xl border border-(--text-primary)/10 bg-(--bg-card) p-5 sm:p-6 space-y-3 print:border-neutral-300">
          <h2 className="text-sm font-serif font-bold uppercase tracking-wider text-(--text-muted)">
            {isBn ? "আইনি পর্যালোচনা সারসংক্ষেপ" : "Counsel Memorandum Summary"}
          </h2>
          {summaryParagraphs.map((para, i) => (
            <p key={i} className="text-xs sm:text-[13.5px] leading-relaxed text-(--text-primary)/90">
              {para}
            </p>
          ))}
        </div>
      )}
    </section>
  );
}
