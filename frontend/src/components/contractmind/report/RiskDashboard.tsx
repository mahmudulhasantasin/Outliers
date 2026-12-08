"use client";

import React from "react";
import { ContractAuditResult } from "@/lib/apiServices";

interface RiskDashboardProps {
  result: ContractAuditResult;
  isBn: boolean;
}

const DOMAIN_LABELS_BN: Record<string, string> = {
  LIABILITY_CAP: "দায়সীমা ও ক্ষতিপূরণ",
  INDEMNITY: "দায়মুক্তি (ইনডেমনিটি) ঝুঁকি",
  TITLE_OWNERSHIP: "মালিকানা ও স্বত্ব যাচাই",
  ENCUMBRANCE_MORTGAGE: "দায়বদ্ধতা ও বন্ধক ঝুঁকি",
  TERMINATION: "চুক্তি বাতিল ও অর্থ ফেরত",
  PAYMENT_PENALTY: "মূল্য পরিশোধ ও জরিমানা",
  IP: "মেধাস্বত্ব অধিকার",
  DATA_PROTECTION: "তথ্য সুরক্ষা ও গোপনীয়তা",
  NON_COMPETE: "প্রতিযোগিতা নিষেধাজ্ঞা",
  REGISTRATION_STAMP: "নিবন্ধন ও স্ট্যাম্প কমপ্লায়েন্স",
  POSSESSION_DELIVERY: "দখল ও সম্পত্তি হস্তান্তর",
  DISPUTE: "বিরোধ নিষ্পত্তি ও সালিশ",
  TAX_TDS_VDS: "কর, ভ্যাট ও খাজনা বণ্টন",
  AMENDMENT: "সংশোধন ও পরিবর্তন নিয়ন্ত্রণ",
  TIMELINE_DELIVERY: "সময়সীমা ও বাস্তবায়ন সূচি",
  CONFIDENTIALITY: "গোপনীয়তা ও দায়বদ্ধতা",
  WARRANTY: "ওয়ারেন্টি ও রক্ষণাবেক্ষণ",
  FORCE_MAJEURE: "দৈব-দুর্ঘটনা (ফোর্স ম্যাজিউর)",
  SCOPE: "কার্যপরিধি ও শর্তাবলি",
  GOVERNING_LAW: "প্রযোজ্য আইন ও এখতিয়ার",
  PARTIES: "পক্ষসমূহের পরিচয় ও ক্ষমতা",
  BOILERPLATE: "সাধারণ বিধিমালা",
  MISSING_PROVISIONS: "অনুপস্থিত সুরক্ষা ধারা",
  REMAINING_DOMAINS: "অবশিষ্ট ঝুঁকি ডোমেইন",
  OTHER: "অন্যান্য শর্তাবলি",
};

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
  const isCritical = criticalCount > 0 || score >= 80 || riskGrade === "CRITICAL";
  const isHigh = !isCritical && (riskGrade === "HIGH" || score >= 60);
  const isModerate = !isCritical && !isHigh && (riskGrade === "MODERATE" || score >= 30);

  const riskRatingLabel = isBn
    ? isCritical
      ? "সর্বোচ্চ ঝুঁকি"
      : isHigh
      ? "উচ্চ ঝুঁকি"
      : isModerate
      ? "মধ্যম ঝুঁকি"
      : "স্বল্প ঝুঁকি"
    : isCritical
    ? "CRITICAL RISK"
    : isHigh
    ? "HIGH RISK"
    : isModerate
    ? "MODERATE RISK"
    : "LOW RISK";

  const riskRatingColor =
    isCritical || isHigh
      ? "text-rose-700 dark:text-rose-400"
      : isModerate
      ? "text-amber-700 dark:text-amber-400"
      : "text-emerald-700 dark:text-emerald-400";

  const barColor =
    isCritical || isHigh ? "bg-rose-600" : isModerate ? "bg-amber-500" : "bg-emerald-600";

  const factors = result.risk_factors || [];
  const factorSum = factors.reduce((acc, f) => acc + (Number(f.contribution) || 0), 0);
  const maxFactorPts = Math.max(...factors.map((f) => Number(f.contribution) || 0), 1);

  const cleanCount = compliantCount + lowCount;
  const totalFlagged = highCount + moderateCount;

  const metrics = [
    {
      label: isBn ? "উচ্চ ঝুঁকি" : "High Risk",
      val: highCount,
      hint: criticalCount > 0 ? `${criticalCount} critical` : undefined,
      color: highCount > 0 ? "text-rose-600 dark:text-rose-400 print:text-rose-800" : "text-(--text-muted)",
    },
    {
      label: isBn ? "মধ্যম" : "Moderate",
      val: moderateCount,
      color: moderateCount > 0 ? "text-amber-600 dark:text-amber-400 print:text-amber-800" : "text-(--text-muted)",
    },
    {
      label: isBn ? "অনুপস্থিত" : "Missing",
      val: missingCount,
      color: missingCount > 0 ? "text-orange-600 dark:text-orange-400 print:text-orange-800" : "text-(--text-muted)",
    },
    {
      label: isBn ? "সম্মত" : "Clean",
      val: cleanCount,
      color: cleanCount > 0 ? "text-emerald-600 dark:text-emerald-400 print:text-emerald-800" : "text-(--text-muted)",
    },
    ...(notAnalyzedCount > 0
      ? [
          {
            label: isBn ? "অপর্যালোচিত" : "Unreviewed",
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
        <span className={`text-[11px] font-mono font-bold uppercase tracking-wider ${riskRatingColor}`}>
          {riskRatingLabel}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* Left: Score, Finding Counts & Scope Summary */}
        <div className="md:col-span-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <span className="text-2xl font-serif font-bold text-(--text-primary)">
                  {score} <span className="text-sm font-normal text-(--text-muted)">/ 100</span>
                </span>
                <span className="text-[11px] font-mono uppercase tracking-wider text-(--text-muted)">
                  {isBn ? "ওয়েটেড রিস্ক সূচক" : "Weighted Risk Index"}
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
                  <div className="text-[11px] text-(--text-muted) leading-tight mt-0.5 truncate">{m.label}</div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-(--text-muted) pt-2 border-t border-(--text-primary)/8">
            {isBn
              ? `মোট ${totalFlagged}টি ঝুঁকিপূর্ণ ধারা, ${missingCount}টি অনুপস্থিত সুরক্ষা এবং ${cleanCount}টি সম্মত ধারার ওয়েটেড মূল্যায়ন।`
              : `Weighted across ${totalFlagged} flagged findings, ${missingCount} missing safeguards, and ${cleanCount} clean clauses.`}
          </p>
        </div>

        {/* Right: Explainable Factor Attribution */}
        <div className="md:col-span-6 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-(--text-muted)">
            <span>{isBn ? "ডোমেইনভিত্তিক ঝুঁকির অবদান" : "Score Contribution by Risk Domain"}</span>
            {factors.length > 0 && (
              <span className="font-semibold text-(--text-primary)">
                {isBn ? `মোট ${factorSum} পয়েন্ট` : `${factorSum} pts total`}
              </span>
            )}
          </div>
          {factors.length > 0 ? (
            <div className="space-y-2">
              {factors.map((f) => {
                const domainLabel = isBn ? DOMAIN_LABELS_BN[f.key] || f.label : f.label;
                const barWidth = Math.min(100, Math.max(8, ((Number(f.contribution) || 0) / maxFactorPts) * 88));
                return (
                  <div key={f.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-(--text-primary) font-medium truncate pr-2">
                        {domainLabel} <span className="text-(--text-muted)">({f.count})</span>
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-(--text-muted) shrink-0">
                        +{f.contribution} {isBn ? "পয়েন্ট" : "pts"}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-(--text-primary)/8 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-(--text-primary)/65"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                );
              })}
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
