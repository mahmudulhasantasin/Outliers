"use client";

import React from "react";
import { ShieldCheck, Clock, Shield } from "lucide-react";
import { ContractAuditResult, HITL_STATUS_CONFIG } from "@/lib/apiServices";

interface ProvenanceFooterProps {
  result: ContractAuditResult;
  isBn: boolean;
}

export default function ProvenanceFooter({ result, isBn }: ProvenanceFooterProps) {
  const hitlStatus = String(result.hitl_status || "NOT_REQUESTED").toUpperCase();
  const statusInfo = HITL_STATUS_CONFIG[hitlStatus];
  const isVerified = hitlStatus === "COMPLETED";
  const verifiedAt = result.lawyer_verified_at || result.completed_at;
  const formattedVerifiedDate = verifiedAt
    ? new Date(verifiedAt).toLocaleDateString(isBn ? "bn-BD" : "en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  const meta = result.audit_metadata || {};
  const docHash = result.document_sha256 || meta.document_sha256;
  const verifiedCitations =
    meta.verified_citations_count ??
    (result.clauses || []).filter((c) => c.is_statute_verified).length;

  return (
    <footer className="space-y-4 print:break-inside-avoid">
      {/* Advocate Verification Record */}
      <div className="rounded-2xl border border-(--text-primary)/10 bg-(--bg-card) p-5 sm:p-6 print:border-neutral-300">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-(--text-primary)/10">
          <div className="flex items-center gap-2">
            {isVerified ? (
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Clock className="w-4 h-4 text-(--text-muted)" />
            )}
            <h2 className="text-sm font-serif font-bold text-(--text-primary)">
              {isBn ? "০৭ · আইনজীবী যাচাইকরণ ও অনুমোদন রেকর্ড" : "07 · Advocate Review & Approval Record"}
            </h2>
          </div>

          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
              statusInfo?.color || "bg-(--bg-surface) text-(--text-muted) border-(--text-primary)/15"
            }`}
          >
            {isBn ? statusInfo?.labelBn || hitlStatus : statusInfo?.labelEn || hitlStatus}
          </span>
        </div>

        {isVerified ? (
          <div className="space-y-2 text-xs text-(--text-primary)/90">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <span className="text-(--text-muted)">{isBn ? "যাচাইকারী আইনজীবী: " : "Reviewing Advocate: "}</span>
                <strong>{result.lawyer_name || (isBn ? "নিবন্ধিত আইনজীবী" : "Enrolled Advocate")}</strong>
              </div>
              {formattedVerifiedDate && (
                <div>
                  <span className="text-(--text-muted)">{isBn ? "যাচাইয়ের তারিখ: " : "Verified On: "}</span>
                  <strong>{formattedVerifiedDate}</strong>
                </div>
              )}
              {result.lawyer_signature && (
                <div className="sm:col-span-2">
                  <span className="text-(--text-muted)">{isBn ? "ডিজিটাল সিল রেফারেন্স: " : "Verification Seal Ref: "}</span>
                  <code className="font-mono text-[11px]">{result.lawyer_signature}</code>
                </div>
              )}
            </div>
            {result.lawyer_notes && (
              <blockquote className="pl-3 border-l-2 border-emerald-500/50 italic text-(--text-primary)/85 mt-2">
                &ldquo;{result.lawyer_notes}&rdquo;
              </blockquote>
            )}
          </div>
        ) : (
          <p className="text-xs text-(--text-muted) leading-relaxed">
            {isBn
              ? statusInfo?.descriptionBn || "এটি স্বয়ংক্রিয় প্রাথমিক পর্যালোচনা। চূড়ান্ত আইনি অনুমোদনের জন্য নিবন্ধিত আইনজীবীর দ্বারা যাচাই করতে পারেন।"
              : statusInfo?.descriptionEn || "Automated pre-execution legal review. Request verified advocate review below for formal sign-off."}
          </p>
        )}
      </div>

      {/* Audit Provenance & Disclaimer */}
      <div className="rounded-xl border border-(--text-primary)/8 bg-(--bg-surface)/60 px-4 py-3 text-[11px] text-(--text-muted) space-y-1.5 print:bg-white print:border-neutral-300">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
          <div className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isBn
                ? `অ্যাডভোটেক অডিট ইঞ্জিন v${meta.engine_version || "3.0.0"}${
                    meta.total_parsed_clauses ? ` · ${meta.total_parsed_clauses}টি ধারা বিশ্লেষিত` : ""
                  } · ${verifiedCitations}টি সংবিধিবদ্ধ উদ্ধৃতি যাচাইকৃত${
                    result.pii_redactions_count ? ` · ${result.pii_redactions_count}টি PII সুরক্ষিত` : ""
                  }`
                : `Advotech Copilot Audit Engine v${meta.engine_version || "3.0.0"}${
                    meta.total_parsed_clauses ? ` · ${meta.total_parsed_clauses} clauses parsed` : ""
                  } · ${verifiedCitations} verified statutory citation(s)${
                    result.pii_redactions_count ? ` · ${result.pii_redactions_count} PII item(s) masked` : ""
                  }`}
            </span>
          </div>
          {meta.llm_degraded && (
            <span className="text-amber-700 dark:text-amber-400 font-semibold">
              {isBn
                ? "আংশিক ইঞ্জিন অবনমন — অপর্যালোচিত ধারাগুলো যাচাই করুন"
                : "PARTIAL ENGINE DEGRADATION — VERIFY UNANALYZED CLAUSES"}
            </span>
          )}
        </div>
        {docHash && (
          <div className="font-mono text-[10px] text-(--text-muted) break-all">
            Document SHA-256: {docHash}
          </div>
        )}
        <p className="leading-relaxed opacity-85">
          {isBn
            ? "দাবি পরিত্যাগ: এই অডিট রিপোর্টটি বাংলাদেশ সংবিধিবদ্ধ আইন ও প্রচলিত বাণিজ্যিক মানদণ্ডের ভিত্তিতে প্রাথমিক বিশ্লেষণ হিসেবে প্রস্তুত করা হয়েছে। আদালতে উপস্থাপন বা চূড়ান্ত দলিল সম্পাদনের পূর্বে সুপ্রিম কোর্ট বা জেলা বারের নিবন্ধিত আইনজীবীর পরামর্শ গ্রহণ করা উচিত।"
            : "Disclaimer: This memorandum is an automated pre-execution risk analysis grounded in Bangladesh statutory references and commercial drafting standards. It does not constitute formal legal representation; consult an enrolled Advocate prior to executing high-value or contentious instruments."}
        </p>
      </div>
    </footer>
  );
}
