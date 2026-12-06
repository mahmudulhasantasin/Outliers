"use client";

import React, { useState } from "react";
import { ChevronDown, RotateCcw, SlidersHorizontal } from "lucide-react";
import { DealPreferences } from "@/lib/apiServices";

interface DealPreferencesPanelProps {
  value: DealPreferences;
  onChange: (next: DealPreferences) => void;
  isBn: boolean;
}

export default function DealPreferencesPanel({
  value,
  onChange,
  isBn,
}: DealPreferencesPanelProps) {
  const [expanded, setExpanded] = useState(false);

  const activeCount = [
    value.payment_days,
    value.ip_ownership,
    value.liability_cap,
    value.termination_notice_days,
    value.governing_law,
  ].filter(Boolean).length;

  const activeLabels: string[] = [];
  if (value.payment_days) activeLabels.push(`Net ${value.payment_days}d`);
  if (value.ip_ownership) {
    activeLabels.push(
      value.ip_ownership === "CLIENT_ON_PAYMENT"
        ? "IP on Payment"
        : value.ip_ownership === "CLIENT_FULL"
        ? "Client Work-for-Hire"
        : "Vendor License"
    );
  }
  if (value.liability_cap) activeLabels.push("12-Mo Fee Cap");
  if (value.termination_notice_days) activeLabels.push(`${value.termination_notice_days}d Notice`);
  if (value.governing_law) activeLabels.push("BD Law (Dhaka)");

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange({
      payment_days: null,
      ip_ownership: "",
      liability_cap: "",
      termination_notice_days: null,
      governing_law: "",
    });
  };

  return (
    <section className="rounded-[10px] border border-(--cm-border) bg-(--cm-surface) overflow-hidden">
      {/* Header Row */}
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-(--cm-surface-subtle)/70 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--cm-accent)"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-md bg-(--cm-surface-subtle) border border-(--cm-border) flex items-center justify-center shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5 text-(--cm-primary)" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs sm:text-[13px] font-semibold text-(--cm-text)">
                {isBn ? "কুইক ডিল প্রেফারেন্স" : "Quick Deal Preferences"}
              </span>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-medium ${
                  activeCount > 0
                    ? "bg-(--cm-accent-soft) text-(--cm-accent)"
                    : "bg-(--cm-surface-subtle) text-(--cm-text-secondary)"
                }`}
              >
                {activeCount}/5 {isBn ? "সক্রিয়" : "configured"}
              </span>
            </div>
            <p className="text-[11px] text-(--cm-text-secondary) truncate mt-0.5">
              {activeLabels.length > 0
                ? activeLabels.join(" · ")
                : isBn
                ? "পেমেন্ট, মেধাস্বত্ব, দায়বদ্ধতা সীমা, নোটিশ ও আইনগত অধিক্ষেত্র নির্ধারণ করুন"
                : "Configure deterministic commercial & statutory tolerances for clause scoring"}
            </p>
          </div>
        </div>

        <ChevronDown
          className={`w-4 h-4 text-(--cm-text-secondary) shrink-0 transition-transform duration-200 ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Collapsible 5-Rule Configuration Body */}
      {expanded && (
        <div className="border-t border-(--cm-border) divide-y divide-(--cm-border) bg-(--cm-surface)">
          {/* Rule 1: Payment Window */}
          <RuleRow
            index="01"
            label={isBn ? "পেমেন্ট সময়সীমা" : "Payment Window"}
            desc={
              isBn
                ? "ইনভয়েস পরিশোধের সর্বোচ্চ গ্রহণযোগ্য সময়সীমা"
                : "Flag net payment obligations exceeding your commercial threshold."
            }
          >
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: isBn ? "ডিফল্ট" : "Baseline", val: null },
                { label: "Net 15d", val: 15 },
                { label: "Net 30d", val: 30 },
                { label: "Net 45d", val: 45 },
              ].map((opt) => (
                <ChoiceButton
                  key={String(opt.val)}
                  active={(value.payment_days ?? null) === opt.val}
                  onClick={() => onChange({ ...value, payment_days: opt.val })}
                >
                  {opt.label}
                </ChoiceButton>
              ))}
            </div>
          </RuleRow>

          {/* Rule 2: IP Ownership */}
          <RuleRow
            index="02"
            label={isBn ? "মেধাস্বত্ব (IP) মালিকানা" : "IP Ownership Transfer"}
            desc={
              isBn
                ? "সফটওয়্যার বা কাজের কপিরাইট ও লাইসেন্স হস্তান্তরের শর্ত"
                : "Enforce timing of deliverable assignment and vendor background IP."
            }
          >
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: isBn ? "ডিফল্ট" : "Baseline", val: "" },
                { label: isBn ? "পেমেন্টের পর" : "On Full Payment", val: "CLIENT_ON_PAYMENT" },
                { label: isBn ? "সম্পূর্ণ ক্লায়েন্ট" : "Work-for-Hire", val: "CLIENT_FULL" },
                { label: isBn ? "ভেন্ডর লাইসেন্স" : "Vendor + License", val: "VENDOR_LICENSE" },
              ].map((opt) => (
                <ChoiceButton
                  key={opt.val || "default"}
                  active={(value.ip_ownership || "") === opt.val}
                  onClick={() =>
                    onChange({
                      ...value,
                      ip_ownership: opt.val as NonNullable<DealPreferences["ip_ownership"]>,
                    })
                  }
                >
                  {opt.label}
                </ChoiceButton>
              ))}
            </div>
          </RuleRow>

          {/* Rule 3: Liability Cap */}
          <RuleRow
            index="03"
            label={isBn ? "দায়বদ্ধতা সীমা (Liability Cap)" : "Aggregate Liability Cap"}
            desc={
              isBn
                ? "অসীম ক্ষতিপূরণ দায় এড়িয়ে ১২ মাসের ফির সমান সীমা নির্ধারণ"
                : "Flag uncapped indemnity or indirect liability exceeding 12-month fees."
            }
          >
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: isBn ? "ডিফল্ট" : "Baseline", val: "" },
                { label: isBn ? "১২ মাসের ফি সীমা" : "Cap at 12-Month Fees", val: "FEE_CAPPED" },
              ].map((opt) => (
                <ChoiceButton
                  key={opt.val || "default"}
                  active={(value.liability_cap || "") === opt.val}
                  onClick={() =>
                    onChange({
                      ...value,
                      liability_cap: opt.val as NonNullable<DealPreferences["liability_cap"]>,
                    })
                  }
                >
                  {opt.label}
                </ChoiceButton>
              ))}
            </div>
          </RuleRow>

          {/* Rule 4: Termination Notice */}
          <RuleRow
            index="04"
            label={isBn ? "চুক্তি বাতিল নোটিশ" : "Termination Notice"}
            desc={
              isBn
                ? "লিখিত পূর্ব-নোটিশের ন্যূনতম মেয়াদ (শ্রম আইন ধারা ২৬ অনুযায়ী)"
                : "Require mutual written notice period before unilateral convenience exit."
            }
          >
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: isBn ? "ডিফল্ট" : "Baseline", val: null },
                { label: "15 Days", val: 15 },
                { label: "30 Days", val: 30 },
                { label: "60 Days", val: 60 },
              ].map((opt) => (
                <ChoiceButton
                  key={String(opt.val)}
                  active={(value.termination_notice_days ?? null) === opt.val}
                  onClick={() => onChange({ ...value, termination_notice_days: opt.val })}
                >
                  {opt.label}
                </ChoiceButton>
              ))}
            </div>
          </RuleRow>

          {/* Rule 5: Governing Law */}
          <RuleRow
            index="05"
            label={isBn ? "প্রযোজ্য আইন ও অধিক্ষেত্র" : "Governing Law & Seat"}
            desc={
              isBn
                ? "বাংলাদেশের প্রযোজ্য আইন ও ঢাকা সালিস আদালত নিশ্চিত করা"
                : "Verify explicit Bangladesh law governance and Dhaka arbitration venue."
            }
          >
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: isBn ? "ডিফল্ট" : "Baseline", val: "" },
                {
                  label: isBn ? "বাংলাদেশ আইন ও ঢাকা সালিস" : "Bangladesh Law & Dhaka Seat",
                  val: "BANGLADESH",
                },
              ].map((opt) => (
                <ChoiceButton
                  key={opt.val || "default"}
                  active={(value.governing_law || "") === opt.val}
                  onClick={() =>
                    onChange({
                      ...value,
                      governing_law: opt.val as NonNullable<DealPreferences["governing_law"]>,
                    })
                  }
                >
                  {opt.label}
                </ChoiceButton>
              ))}
            </div>
          </RuleRow>

          {activeCount > 0 && (
            <div className="px-4 py-2.5 bg-(--cm-surface-subtle)/60 flex items-center justify-between text-xs">
              <span className="text-[11px] text-(--cm-text-secondary)">
                {isBn
                  ? `${activeCount}টি কাস্টম টলারেন্স রুল সক্রিয় রয়েছে`
                  : `${activeCount} rule overrides will be checked deterministically`}
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-(--cm-text) hover:text-(--cm-danger) transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isBn ? "রিসেট করুন" : "Reset rules"}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function RuleRow({
  index,
  label,
  desc,
  children,
}: {
  index: string;
  label: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <div className="px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
      <div className="min-w-0 max-w-md">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-(--cm-text-secondary)">{index}</span>
          <span className="text-xs font-semibold text-(--cm-text)">{label}</span>
        </div>
        <p className="text-[11px] text-(--cm-text-secondary) mt-0.5 leading-snug">{desc}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function ChoiceButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-(--cm-accent) ${
        active
          ? "bg-(--cm-primary) text-(--accent-contrast) border-(--cm-primary)"
          : "bg-(--cm-surface) text-(--cm-text-secondary) border-(--cm-border) hover:border-(--cm-border-strong) hover:text-(--cm-text)"
      }`}
    >
      {children}
    </button>
  );
}
