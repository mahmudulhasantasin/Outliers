"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Bot,
  Check,
  Copy,
  ExternalLink,
  FileWarning,
  Scale,
  ShieldAlert,
  BookOpen,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { ContractClause } from "@/lib/apiServices";
import { computeWordDiff, normalizeFindingSeverity } from "./wordDiff";

interface ClauseFindingCardProps {
  finding: ContractClause;
  index: number;
  isBn: boolean;
  onDiscussInCopilot?: (finding: ContractClause) => void;
  onOpenSourcePage?: (pageNum: number, quote?: string) => void;
}

export default function ClauseFindingCard({
  finding,
  index,
  isBn,
  onDiscussInCopilot,
  onOpenSourcePage,
}: ClauseFindingCardProps) {
  const [viewMode, setViewMode] = useState<"diff" | "clean">("diff");
  const [copiedClean, setCopiedClean] = useState(false);
  const [showStatuteText, setShowStatuteText] = useState(false);

  const fid = finding.finding_id || `F-${index + 1}`;
  const anchorId = `finding-${fid}-${index}`;
  const sev = normalizeFindingSeverity(finding.risk_level, finding.is_compliant);
  const priority = String(finding.priority || "SHOULD_FIX").toUpperCase();
  const category = String(finding.finding_category || "COMMERCIAL_EXPOSURE").toUpperCase();
  const confidence = String(finding.confidence || "HIGH").toUpperCase();
  const redline = (finding.proposed_safe_redline || finding.redline_suggestion || "").trim();
  const original = (finding.original_text || "").trim();
  const fallback = (finding.fallback_position || "").trim();
  const negotiation = (finding.negotiation_guidance || "").trim();
  const pushback = (finding.counterparty_pushback || "").trim();
  const explanation = (finding.legal_explanation || finding.detailed_analysis || "").trim();
  const commercialImpact = (finding.commercial_impact || "").trim();
  const missingInfo = (finding.missing_information || "").trim();
  const statuteRef = (finding.statute_reference || finding.statute_citation || "").trim();
  const statuteText = (finding.statute_text || "").trim();
  const verificationStatus = String(finding.verification_status || "").toUpperCase();

  const sevStyle =
    sev === "CRITICAL" || sev === "HIGH"
      ? "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300 print:bg-rose-50 print:text-rose-900 print:border-rose-400"
      : sev === "MODERATE"
      ? "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300 print:bg-amber-50 print:text-amber-900 print:border-amber-400"
      : "border-(--text-primary)/15 bg-(--bg-surface) text-(--text-muted) print:bg-neutral-100 print:text-neutral-800 print:border-neutral-300";

  const priorityStyle =
    priority === "MUST_FIX"
      ? "bg-rose-600 text-white print:bg-rose-700 print:text-white"
      : priority === "SHOULD_FIX"
      ? "bg-amber-600 text-white print:bg-amber-700 print:text-white"
      : "bg-(--text-primary)/15 text-(--text-primary) print:bg-neutral-200 print:text-neutral-900";

  const diffSegments = redline && original ? computeWordDiff(original, redline) : [];

  const handleCopyClean = () => {
    if (!redline) return;
    navigator.clipboard.writeText(redline);
    setCopiedClean(true);
    setTimeout(() => setCopiedClean(false), 2000);
  };

  return (
    <article
      id={anchorId}
      data-clause-num={String(finding.clause_number || "").replace(/\D+/g, "")}
      className="rounded-2xl border border-(--text-primary)/12 bg-(--bg-card) overflow-hidden shadow-2xs print:overflow-visible print:border-neutral-300 print:shadow-none scroll-mt-24"
    >
      {/* Header Bar */}
      <div className="px-5 py-4 bg-(--bg-surface)/75 border-b border-(--text-primary)/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:bg-neutral-100 print:border-neutral-300 print:break-after-avoid">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="px-2 py-0.5 rounded bg-(--text-primary) text-(--bg-primary) font-bold">
              {fid}
            </span>
            <span className="font-semibold text-(--text-primary)">
              {finding.clause_number} · {finding.clause_title || finding.title}
            </span>
            {finding.page_number ? (
              onOpenSourcePage ? (
                <button
                  type="button"
                  onClick={() => onOpenSourcePage(finding.page_number!, original)}
                  className="px-2 py-0.5 rounded bg-(--text-primary)/8 hover:bg-(--text-primary)/15 text-(--text-primary) transition-colors cursor-pointer print:bg-transparent"
                  title={isBn ? "মূল দলিলে এই পৃষ্ঠা দেখুন" : "Jump to page in source document"}
                >
                  {isBn ? `পৃষ্ঠা ${finding.page_number} ↗` : `Page ${finding.page_number} ↗`}
                </button>
              ) : (
                <span className="px-1.5 py-0.5 rounded bg-(--text-primary)/8 text-(--text-muted)">
                  {isBn ? `পৃষ্ঠা ${finding.page_number}` : `Page ${finding.page_number}`}
                </span>
              )
            ) : null}
          </div>

          <h3 className="text-sm sm:text-[15px] font-bold text-(--text-primary) leading-snug">
            {finding.issue_headline || finding.clause_title || finding.title}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase ${priorityStyle}`}>
            {priority.replace("_", " ")}
          </span>
          <span className={`px-2 py-0.5 rounded border font-mono text-[10px] font-bold uppercase ${sevStyle}`}>
            {sev}
          </span>
          <span className="px-2 py-0.5 rounded border border-(--text-primary)/10 font-mono text-[10px] text-(--text-muted)">
            {category.replace(/_/g, " ")}
          </span>
          <span
            className="px-2 py-0.5 rounded border border-(--text-primary)/10 font-mono text-[10px] text-(--text-muted)"
            title={isBn ? "এভিডেন্স ও অ্যানালাইসিসের নির্ভরযোগ্যতা" : "Evidence & grounding confidence"}
          >
            CONF: {confidence}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 space-y-4">
        {/* 1. Verbatim Evidence Quote */}
        {original && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-(--text-muted)">
              <span>{isBn ? "চুক্তির মূল উদ্ধৃতি (Evidence)" : "Original Contract Evidence"}</span>
              {finding.is_quote_grounded === false && (
                <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-semibold">
                  <FileWarning className="w-3 h-3" />
                  <span>{isBn ? "ক্লজ টেক্সট পুনরায় যাচাই করুন" : "Verify exact wording in source"}</span>
                </span>
              )}
            </div>
            <blockquote className="pl-3.5 py-2 pr-3 rounded-r-lg border-l-3 border-(--text-primary)/30 bg-(--bg-surface)/60 text-xs sm:text-[13px] text-(--text-primary)/90 italic leading-relaxed print:bg-neutral-50">
              &ldquo;{original}&rdquo;
            </blockquote>
          </div>
        )}

        {/* 2. Legal Authority / Commercial Standard */}
        <div className="rounded-xl border border-(--text-primary)/10 bg-(--bg-surface)/50 p-3.5 space-y-2 print:bg-white print:border-neutral-200">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-(--text-primary)">
              {verificationStatus === "VERIFIED" ? (
                <Scale className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : verificationStatus === "COMMERCIAL_STANDARD" ? (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              ) : (
                <ShieldAlert className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
              )}
              <span>{statuteRef || (isBn ? "বাণিজ্যিক মানদণ্ড" : "Commercial Standard")}</span>
            </div>

            <div className="flex items-center gap-2">
              {finding.statutory_status && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-(--bg-card) border border-(--text-primary)/10 text-(--text-muted)">
                  {finding.statutory_status.replace(/_/g, " ")}
                </span>
              )}
              {finding.is_statute_verified && (
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 print:bg-emerald-50 print:text-emerald-900 print:border-emerald-400">
                  bdlaws verified
                </span>
              )}
              {finding.statute_url && (
                <a
                  href={finding.statute_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline print:hidden"
                >
                  <span>bdlaws</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          {statuteText && (
            <div>
              <button
                type="button"
                onClick={() => setShowStatuteText((v) => !v)}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-(--text-muted) hover:text-(--text-primary) cursor-pointer print:hidden"
              >
                <BookOpen className="w-3 h-3" />
                <span>{showStatuteText ? (isBn ? "আইনের ধারা লুকান" : "Hide statutory text") : (isBn ? "আইনের মূল ধারা দেখুন" : "View statutory text")}</span>
                {showStatuteText ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
              <p className={`${showStatuteText ? "block" : "hidden print:block"} mt-2 text-[11.5px] leading-relaxed text-(--text-primary)/85 bg-(--bg-card) p-3 rounded-lg border border-(--text-primary)/8 font-sans print:bg-neutral-50 print:text-neutral-900 print:border-neutral-300`}>
                {statuteText}
              </p>
            </div>
          )}
        </div>

        {/* 3. Legal & Commercial Analysis */}
        <div className="space-y-2 text-xs sm:text-[13px] leading-relaxed text-(--text-primary)/90">
          {explanation && (
            <p>
              <strong className="font-semibold text-(--text-primary)">
                {isBn ? "আইনি বিশ্লেষণ: " : "Legal Analysis: "}
              </strong>
              {explanation}
            </p>
          )}
          {commercialImpact && (
            <p className="text-(--text-primary)/85">
              <strong className="font-semibold text-(--text-primary)">
                {isBn ? "বাণিজ্যিক ও ব্যবহারিক প্রভাব: " : "Commercial Impact: "}
              </strong>
              {commercialImpact}
            </p>
          )}
          {missingInfo && (
            <div className="p-2.5 rounded-lg bg-amber-500/8 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 print:bg-amber-50 print:text-amber-950 print:border-amber-300">
              <strong>{isBn ? "অসম্পূর্ণ তথ্য / অনুমান: " : "Missing Information / Assumption: "}</strong>
              {missingInfo}
            </div>
          )}
        </div>

        {/* 4. Surgical Redline Viewer (Track Changes vs Clean Draft) */}
        {redline && (
          <div className="rounded-xl border border-(--text-primary)/12 overflow-hidden print:overflow-visible print:border-neutral-300 print:break-inside-avoid">
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-(--bg-surface) border-b border-(--text-primary)/10 print:bg-neutral-100">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase tracking-wider font-semibold text-(--text-muted) mr-2">
                  {isBn ? "সংশোধিত প্রস্তাবনা" : "Proposed Amendment"}
                </span>
                <div className="inline-flex rounded-lg bg-(--bg-card) p-0.5 border border-(--text-primary)/10 print:hidden">
                  <button
                    type="button"
                    onClick={() => setViewMode("diff")}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-medium cursor-pointer transition-colors ${
                      viewMode === "diff"
                        ? "bg-(--accent-solid) text-(--accent-contrast)"
                        : "text-(--text-muted) hover:text-(--text-primary)"
                    }`}
                  >
                    {isBn ? "ট্র্যাক চেঞ্জেস" : "Track Changes"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("clean")}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-medium cursor-pointer transition-colors ${
                      viewMode === "clean"
                        ? "bg-(--accent-solid) text-(--accent-contrast)"
                        : "text-(--text-muted) hover:text-(--text-primary)"
                    }`}
                  >
                    {isBn ? "ক্লিন ড্রাফট" : "Clean Draft"}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyClean}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium bg-(--bg-card) border border-(--text-primary)/10 text-(--text-primary) hover:opacity-80 cursor-pointer print:hidden"
              >
                {copiedClean ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>{copiedClean ? (isBn ? "কপি হয়েছে" : "Copied") : (isBn ? "ক্লিন ড্রাফট কপি" : "Copy Clean Clause")}</span>
              </button>
            </div>

            <div className="p-3.5 text-xs sm:text-[13px] leading-relaxed bg-(--bg-card) print:bg-white">
              {viewMode === "diff" && diffSegments.length > 0 ? (
                <p className="whitespace-pre-wrap">
                  {diffSegments.map((seg, sIdx) => {
                    if (seg.type === "remove") {
                      return (
                        <del
                          key={sIdx}
                          className="bg-rose-500/12 text-rose-800 dark:text-rose-300 line-through decoration-rose-600/70 px-0.5 rounded-xs print:bg-rose-50 print:text-rose-900"
                        >
                          {seg.text}
                        </del>
                      );
                    }
                    if (seg.type === "add") {
                      return (
                        <ins
                          key={sIdx}
                          className="bg-emerald-500/14 text-emerald-900 dark:text-emerald-200 underline decoration-emerald-600/70 font-medium px-0.5 rounded-xs print:bg-emerald-50 print:text-emerald-950"
                        >
                          {seg.text}
                        </ins>
                      );
                    }
                    return <span key={sIdx}>{seg.text}</span>;
                  })}
                </p>
              ) : (
                <p className="whitespace-pre-wrap text-(--text-primary) print:text-neutral-900">{redline}</p>
              )}
            </div>
          </div>
        )}

        {/* 5. Fallback Position, Counsel Negotiation Note & 2-Ply Pushback Tree */}
        {(fallback || negotiation || pushback) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs pt-1 print:break-inside-avoid">
            {negotiation && (
              <div className="p-3 rounded-xl bg-(--bg-surface)/70 border border-(--text-primary)/8">
                <div className="text-[10px] font-mono uppercase tracking-wider text-(--text-muted) mb-1">
                  {isBn ? "নেগোসিয়েশন পরামর্শ" : "Negotiation Guidance"}
                </div>
                <p className="text-(--text-primary)/90 leading-relaxed">{negotiation}</p>
              </div>
            )}
            {fallback && (
              <div className="p-3 rounded-xl bg-(--bg-surface)/70 border border-(--text-primary)/8">
                <div className="text-[10px] font-mono uppercase tracking-wider text-(--text-muted) mb-1">
                  {isBn ? "বিকল্প অবস্থান (Fallback)" : "Fallback Position"}
                </div>
                <p className="text-(--text-primary)/90 leading-relaxed">{fallback}</p>
              </div>
            )}
            {pushback && (
              <div className="sm:col-span-2 p-3 rounded-xl bg-(--bg-surface)/70 border border-(--text-primary)/8">
                <div className="text-[10px] font-mono uppercase tracking-wider text-(--text-muted) mb-1">
                  {isBn ? "সম্ভাব্য আপত্তি ও পাল্টা যুক্তি (২-স্তর)" : "Anticipated Counterparty Pushback & Counter"}
                </div>
                <p className="text-(--text-primary)/90 leading-relaxed">{pushback}</p>
              </div>
            )}
          </div>
        )}

        {/* Card Action Footer */}
        {onDiscussInCopilot && (
          <div className="pt-2 flex justify-end print:hidden">
            <button
              type="button"
              onClick={() => onDiscussInCopilot(finding)}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-(--text-muted) hover:text-(--text-primary) px-2.5 py-1 rounded-lg hover:bg-(--bg-surface) transition-colors cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>{isBn ? "এই ধারাটি কোপাইলটে আলোচনা করুন" : "Discuss Finding in Copilot"}</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
