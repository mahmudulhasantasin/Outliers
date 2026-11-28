"use client";

import React from "react";
import { ScrollText, CheckSquare } from "lucide-react";
import { ContractAuditResult } from "@/lib/apiServices";

interface ExecutionChecklistProps {
  result: ContractAuditResult;
  isBn: boolean;
}

export default function ExecutionChecklist({ result, isBn }: ExecutionChecklistProps) {
  const advisory = (result.stamp_duty_advisory || "").trim();
  const nextSteps = result.executive_decision?.next_steps || [];
  const hasTaxClause = result.deal_metadata?.has_tax_tds_clause;

  if (!advisory && nextSteps.length === 0) return null;

  return (
    <section className="rounded-2xl border border-(--text-primary)/10 bg-(--bg-card) p-5 sm:p-6 space-y-4 print:border-neutral-300 print:break-inside-avoid">
      <div className="flex items-center gap-2 pb-3 border-b border-(--text-primary)/10">
        <ScrollText className="w-4 h-4 text-amber-600 dark:text-amber-400" />
        <h2 className="text-base font-serif font-bold text-(--text-primary)">
          {isBn ? "০৬ · স্ট্যাম্প ডিউটি ও স্বাক্ষর-পূর্ব চেকলিস্ট" : "06 · Bangladesh Execution & Stamp Duty Checklist"}
        </h2>
      </div>

      {advisory && (
        <div className="p-3.5 rounded-xl bg-(--bg-surface)/70 border border-(--text-primary)/8 text-xs sm:text-[13px] leading-relaxed text-(--text-primary)/90">
          <div className="text-[10px] font-mono uppercase tracking-wider text-(--text-muted) mb-1 font-semibold">
            {isBn ? "স্ট্যাম্প আইন ও রেজিস্ট্রেশন নির্দেশিকা" : "Stamp Act & Registration Compliance"}
          </div>
          <p>{advisory}</p>
        </div>
      )}

      <div className="space-y-2">
        {nextSteps.map((step, idx) => (
          <div key={idx} className="flex items-start gap-2.5 text-xs text-(--text-primary)/90">
            <CheckSquare className="w-3.5 h-3.5 text-(--text-muted) shrink-0 mt-0.5" />
            <span>{step}</span>
          </div>
        ))}
        {hasTaxClause === false && (
          <div className="flex items-start gap-2.5 text-xs text-(--text-primary)/90">
            <CheckSquare className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            <span>
              {isBn
                ? "স্বাক্ষরের পূর্বে চুক্তিমূল্যের ওপর TDS (উৎসে কর) ও VAT/VDS কে বহন করবে তা সুস্পষ্ট করুন।"
                : "Confirm written allocation of statutory TDS (Income Tax Act, 2023) and VAT/Mushak-6.3 responsibility before execution."}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
