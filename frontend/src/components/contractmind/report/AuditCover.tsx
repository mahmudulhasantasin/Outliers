"use client";

import React, { useState } from "react";
import { ShieldCheck, FileText, Calendar, Scale, Building2, Coins, Copy, Check, Hash } from "lucide-react";
import { ContractAuditResult } from "@/lib/apiServices";

interface AuditCoverProps {
  result: ContractAuditResult;
  isBn: boolean;
}

export default function AuditCover({ result, isBn }: AuditCoverProps) {
  const deal = result.deal_metadata || {};
  const [copiedHash, setCopiedHash] = useState(false);
  const docHash = result.document_sha256 || result.audit_metadata?.document_sha256 || "";
  const supportingDocs = result.supporting_documents || [];
  const auditedFor = String(result.audited_for || "CLIENT").toUpperCase();
  const perspectiveLabel =
    auditedFor === "VENDOR"
      ? isBn ? "সেবা প্রদানকারী / ভেন্ডরের স্বার্থে" : "Service Provider / Vendor Counsel"
      : auditedFor === "NEUTRAL"
      ? isBn ? "নিরপেক্ষ দ্বিপাক্ষিক পর্যালোচনা" : "Neutral / Balanced Review"
      : isBn ? "ক্লায়েন্ট / ক্রেতার স্বার্থে" : "Client / Buyer Counsel";

  const generatedAt = result.audit_metadata?.generated_at || result.created_at;
  const formattedDate = generatedAt
    ? new Date(generatedAt).toLocaleDateString(isBn ? "bn-BD" : "en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : new Date().toLocaleDateString(isBn ? "bn-BD" : "en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });

  const dealItems = [
    {
      icon: Scale,
      label: isBn ? "চুক্তির ধরন" : "Agreement Classification",
      value: result.domain_name || deal.domain_name || (isBn ? "বাণিজ্যিক চুক্তি" : "Commercial Agreement"),
    },
    {
      icon: ShieldCheck,
      label: isBn ? "অডিট পার্সপেক্টিভ" : "Prepared For",
      value: perspectiveLabel,
    },
    {
      icon: Building2,
      label: isBn ? "প্রথম পক্ষ (Party A)" : "Party A",
      value: result.party_a || deal.party_a || (isBn ? "প্রথম পক্ষ" : "First Party"),
    },
    {
      icon: Building2,
      label: isBn ? "দ্বিতীয় পক্ষ (Party B)" : "Party B",
      value: result.party_b || deal.party_b || (isBn ? "দ্বিতীয় পক্ষ" : "Second Party"),
    },
    ...(deal.contract_value
      ? [{ icon: Coins, label: isBn ? "চুক্তিমূল্য" : "Contract Value", value: deal.contract_value }]
      : []),
    ...(deal.tenure_or_timeline
      ? [{ icon: Calendar, label: isBn ? "মেয়াদ / সময়সীমা" : "Term / Timeline", value: deal.tenure_or_timeline }]
      : []),
    ...(deal.governing_law
      ? [{ icon: Scale, label: isBn ? "প্রযোজ্য আইন" : "Governing Law", value: deal.governing_law }]
      : []),
    ...(deal.agreement_reference
      ? [{ icon: FileText, label: isBn ? "দলিল রেফারেন্স" : "Agreement Ref.", value: deal.agreement_reference }]
      : []),
  ];

  return (
    <header className="rounded-2xl border border-(--text-primary)/12 bg-(--bg-card) p-6 sm:p-8 shadow-xs print:border print:border-neutral-300 print:shadow-none print:p-6 print:rounded-none">
      {/* Top Chambers Hairline Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-(--text-primary)/12 text-[11px] font-mono uppercase tracking-widest text-(--text-muted)">
        <span className="font-semibold text-(--text-primary)">
          {isBn ? "গোপনীয় আইনি ঝুঁকি মেমোরান্ডাম" : "CONFIDENTIAL LEGAL RISK MEMORANDUM"}
        </span>
        <div className="flex items-center gap-3">
          <span>{isBn ? "বাংলাদেশ আইন অধিক্ষেত্র" : "BANGLADESH LAW JURISDICTION"}</span>
          <span>·</span>
          <span>REF #{result.contract_id}</span>
          <span>·</span>
          <span>{formattedDate}</span>
        </div>
      </div>

      {/* Document Title */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-(--text-primary) leading-snug wrap-break-word">
          {result.title || result.file_name || (isBn ? "চুক্তি পর্যালোচনা মেমোরান্ডাম" : "Contract Review Memorandum")}
        </h1>
        {deal.worker_classification && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/20 print:bg-amber-50 print:text-amber-900 print:border-amber-300">
            <span>{isBn ? "শ্রম আইন শ্রেণিবিন্যাস:" : "Statutory Posture:"}</span>
            <span className="font-mono text-[11px]">{deal.worker_classification}</span>
          </p>
        )}
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {docHash && (
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(docHash);
                setCopiedHash(true);
                setTimeout(() => setCopiedHash(false), 1800);
              }}
              title={docHash}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-(--bg-surface) border border-(--text-primary)/10 text-[11px] font-mono text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
            >
              <Hash className="w-3 h-3" />
              <span>SHA-256: {docHash.slice(0, 12)}…{docHash.slice(-6)}</span>
              {copiedHash ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 print:hidden" />}
            </button>
          )}
          {supportingDocs.length > 0 && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-(--bg-surface) border border-(--text-primary)/10 text-[11px] font-mono text-(--text-muted)">
              <FileText className="w-3 h-3" />
              <span>
                {isBn
                  ? `+${supportingDocs.length}টি সহায়ক নথি যুক্ত`
                  : `+${supportingDocs.length} supporting doc(s): ${supportingDocs.join(", ")}`}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* 2-Column Structured Deal Sheet */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-(--text-primary)/8">
        {dealItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="flex items-start gap-2.5 px-3 py-2.5 rounded-xl bg-(--bg-surface)/70 border border-(--text-primary)/6 print:bg-neutral-50 print:border-neutral-200"
            >
              <Icon className="w-3.5 h-3.5 text-(--text-muted) shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[10px] font-mono uppercase tracking-wider text-(--text-muted)">
                  {item.label}
                </div>
                <div className="text-xs sm:text-[13px] font-medium text-(--text-primary) wrap-break-word mt-0.5">
                  {item.value}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </header>
  );
}
