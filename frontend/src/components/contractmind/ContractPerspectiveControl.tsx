"use client";

import React from "react";
import { Scale, Shield, Building2 } from "lucide-react";

export type AuditPerspective = "CLIENT" | "VENDOR" | "NEUTRAL";

interface ContractPerspectiveControlProps {
  value: AuditPerspective;
  onChange: (value: AuditPerspective) => void;
  isBn: boolean;
}

const PERSPECTIVES: Array<{
  key: AuditPerspective;
  labelEn: string;
  labelBn: string;
  subEn: string;
  subBn: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    key: "CLIENT",
    labelEn: "Protect Client",
    labelBn: "ক্লায়েন্ট সুরক্ষা",
    subEn: "Buyer / Hiring Entity",
    subBn: "ক্রেতা / নিয়োগদাতা",
    icon: Shield,
  },
  {
    key: "VENDOR",
    labelEn: "Protect Vendor",
    labelBn: "ভেন্ডর সুরক্ষা",
    subEn: "Supplier / Contractor",
    subBn: "সেবাদাতা / ঠিকাদার",
    icon: Building2,
  },
  {
    key: "NEUTRAL",
    labelEn: "Neutral",
    labelBn: "নিরপেক্ষ",
    subEn: "Balanced Bilateral",
    subBn: "দ্বিপাক্ষিক সমতা",
    icon: Scale,
  },
];

export default function ContractPerspectiveControl({
  value,
  onChange,
  isBn,
}: ContractPerspectiveControlProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-(--cm-text-secondary)">
          {isBn ? "অডিট পার্সপেক্টিভ" : "Contract Perspective"}
        </label>
        <span className="text-[11px] font-mono text-(--cm-text-secondary)">
          {isBn ? "ঝুঁকির মানদণ্ড নির্ধারক" : "Sets risk & redline posture"}
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label={isBn ? "চুক্তির পক্ষ নির্বাচন" : "Select contract audit perspective"}
        className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 p-1 rounded-[10px] bg-(--cm-surface-subtle) border border-(--cm-border)"
      >
        {PERSPECTIVES.map((item) => {
          const active = value === item.key;
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(item.key)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-(--cm-accent) ${
                active
                  ? "bg-(--cm-primary) text-(--accent-contrast) shadow-2xs"
                  : "text-(--cm-text) hover:bg-(--cm-surface)/80"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? "text-(--accent-contrast)" : "text-(--cm-text-secondary)"
                }`}
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold leading-tight truncate">
                  {isBn ? item.labelBn : item.labelEn}
                </div>
                <div
                  className={`text-[11px] leading-tight mt-0.5 truncate ${
                    active ? "opacity-80" : "text-(--cm-text-secondary)"
                  }`}
                >
                  {isBn ? item.subBn : item.subEn}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
