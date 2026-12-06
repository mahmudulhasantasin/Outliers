"use client";

import React from "react";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { SAMPLE_CONTRACTS, SampleContract } from "@/data/sampleContracts";
import { CONTRACT_AUDITS } from "@/data/contractAudits";

interface SampleAuditLibraryProps {
  isBn: boolean;
  onOpenSample: (sample: SampleContract) => void;
}

export default function SampleAuditLibrary({
  isBn,
  onOpenSample,
}: SampleAuditLibraryProps) {
  return (
    <section className="rounded-[10px] border border-(--cm-border) bg-(--cm-surface) overflow-hidden">
      <div className="px-4 sm:px-5 py-3 border-b border-(--cm-border) flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-(--cm-accent)" />
          <h2 className="text-xs sm:text-[13px] font-semibold text-(--cm-text)">
            {isBn ? "ইন্টারেক্টিভ স্যাম্পল অডিট লাইব্রেরি" : "Interactive Sample Audits"}
          </h2>
        </div>
        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-(--cm-accent-soft) text-(--cm-accent)">
          {isBn ? "০ ক্রেডিট · ডকুমেন্ট প্রিভিউ" : "0 CREDITS · SAMPLE FIXTURES"}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-(--cm-border)">
        {SAMPLE_CONTRACTS.map((sample) => {
          const audit = CONTRACT_AUDITS[sample.id];
          const totalClauses = audit?.stats?.totalClauses ?? 5;
          const highCount = audit?.stats?.highRiskCount ?? 0;

          return (
            <button
              key={sample.id}
              type="button"
              onClick={() => onOpenSample(sample)}
              className="p-4 text-left flex flex-col justify-between gap-3 hover:bg-(--cm-surface-subtle)/70 transition-colors cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--cm-accent)"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-(--cm-surface-subtle) border border-(--cm-border) text-(--cm-text-secondary) truncate">
                    {isBn ? sample.categoryBn : sample.categoryEn}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-(--cm-text-secondary) group-hover:text-(--cm-primary) transition-colors shrink-0" />
                </div>

                <h3 className="text-xs sm:text-[13px] font-semibold text-(--cm-text) leading-snug group-hover:text-(--cm-primary)">
                  {isBn ? sample.titleBn : sample.titleEn}
                </h3>

                <p className="text-[11px] text-(--cm-text-secondary) leading-relaxed line-clamp-2">
                  {isBn ? sample.summaryBn : sample.summaryEn}
                </p>
              </div>

              <div className="pt-2.5 border-t border-(--cm-border) flex items-center justify-between text-[10px] font-mono text-(--cm-text-secondary)">
                <span>
                  {totalClauses} {isBn ? "ধারা" : "clauses"}
                  {highCount > 0 ? ` · ${highCount} ${isBn ? "উচ্চ ঝুঁকি" : "high risk"}` : ""}
                </span>
                <span className="font-semibold text-(--cm-accent)">
                  {isBn ? "রিপোর্ট খুলুন" : "Open Sample"}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
