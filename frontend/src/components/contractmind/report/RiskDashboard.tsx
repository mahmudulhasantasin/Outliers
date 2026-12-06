"use client";

import React from "react";
import { ContractAuditResult } from "@/lib/apiServices";

interface RiskDashboardProps {
  result: ContractAuditResult;
  isBn: boolean;
}

export default function RiskDashboard({ result, isBn }: RiskDashboardProps) {
  const counts = result.counts || {};
  const criticalCount = counts.critical ?? 0;
  const highCount = counts.high_risk ?? result.high_risk_count ?? 0;
  const moderateCount = counts.review_needed ?? result.medium_risk_count ?? 0;
  const lowCount = counts.low_risk ?? 0;
  const compliantCount = counts.compliant ?? result.compliant_count ?? 0;
  const notAnalyzedCount = counts.not_analyzed ?? 0;
  const missingCount = counts.missing_count ?? (result.missing_provisions?.length || 0);

  const score = Math.min(100, Math.max(0, result.risk_score ?? 0));
  const riskGrade = String(result.risk_grade || result.overall_risk || "MODERATE").toUpperCase();
  const barColor =
    riskGrade === "HIGH" || riskGrade === "CRITICAL" || score >= 60
      ? "bg-rose-600"
      : riskGrade === "MODERATE" || score >= 30
      ? "bg-amber-500"
      : "bg-emerald-600";

  const factors = result.risk_factors || [];

  const metrics = [
    {
      label: isBn ? "উচ্চ / সংকটপূর্ণ" : "Critical / High",
      val: highCount,
      hint: criticalCount > 0 ? `${criticalCount} critical` : undefined,
      color: "text-rose-600 dark:text-rose-400 print:text-rose-800",
    },
    {
      label: isBn ? "মধ্যম / পর্যালোচনা" : "Moderate",
      val: moderateCount,
      color: "text-amber-600 dark:text-amber-400 print:text-amber-800",
    },
    {
      label: isBn ? "অনুপস্থিত ধারা" : "Missing Clauses",
      val: missingCount,
      color: "text-orange-600 dark:text-orange-400 print:text-orange-800",
    },
    {
      label: isBn ? "স্বল্প ঝুঁকি / সম্মত" : "Clean Clauses",
      val: compliantCount + lowCount,
      color: "text-emerald-600 dark:text-emerald-400 print:text-emerald-800",
    },
    ...(notAnalyzedCount > 0
      ? [
          {
            label: isBn ? "অপর্যালোচিত" : "Not Analyzed",
            val: notAnalyzedCount,
            color: "text-neutral-500 print:text-neutral-700",
          },
        ]
      : []),
  ];

  return (
    <section className="rounded-2xl border border-(--text-primary)/10 bg-(--bg-card) p-5 sm:p-6 shadow-xs print:border-neutral-300 print:shadow-none print:break-inside-avoid">
      <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-(--text-primary)/10">
        <h2 className="text-sm font-serif font-bold text-(--text-primary)">
          {isBn ? "০২ · ব্যাখ্যাযোগ্য ঝুঁকি প্রোফাইল" : "02 · Explainable Risk Profile"}
        </h2>
        <span className="text-[11px] font-mono text-(--text-muted)">
          {isBn ? "ওয়েটেড রিস্ক ইনডেক্স" : "WEIGHTED RISK INDEX"}:{" "}
          <strong className="text-(--text-primary)">{score}/100</strong>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left: Score & Finding Counts */}
        <div className="md:col-span-6 space-y-4">
          <div>
            <div className="flex items-baseline justify-between mb-1.5">
              <span className="text-2xl font-serif font-bold text-(--text-primary)">
                {score} <span className="text-sm font-normal text-(--text-muted)">/ 100</span>
              </span>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-(--text-muted)">
                {isBn
                  ? riskGrade === "HIGH" || riskGrade === "CRITICAL"
                    ? "উচ্চ ঝুঁকি অবস্থান"
                    : riskGrade === "MODERATE"
                    ? "মধ্যম ঝুঁকি অবস্থান"
                    : "নিরাপদ অবস্থান"
                  : `${riskGrade} POSTURE`}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-(--text-primary)/10 overflow-hidden">
              <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${score}%` }} />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {metrics.map((m, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-(--bg-surface)/80 border border-(--text-primary)/8">
                <div className={`text-lg font-bold font-mono ${m.color}`}>{m.val}</div>
                <div className="text-[11px] text-(--text-muted) leading-tight mt-0.5">{m.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Explainable Factor Attribution */}
        <div className="md:col-span-6 space-y-2.5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-(--text-muted)">
            {isBn ? "ঝুঁকি স্কোরের কারণভিত্তিক বিভাজন" : "Score Contribution by Risk Domain"}
          </div>
          {factors.length > 0 ? (
            <div className="space-y-2">
              {factors.map((f) => (
                <div key={f.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-(--text-primary) font-medium truncate pr-2">
                      {f.label} <span className="text-(--text-muted)">({f.count})</span>
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-(--text-muted) shrink-0">
                      +{f.contribution} {isBn ? "পয়েন্ট" : "pts"}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-(--text-primary)/8 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-(--text-primary)/65"
                      style={{ width: `${Math.min(100, Math.max(6, (f.contribution / Math.max(score, 1)) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-(--text-muted) italic">
              {isBn
                ? "কোনো উল্লেখযোগ্য ঝুঁকি-কারক পাওয়া যায়নি।"
                : "No material risk drivers recorded across audited clauses."}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
