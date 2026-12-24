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
import type { ReviewDecision } from "./ReportDocument";

interface ClauseFindingCardProps {
  finding: ContractClause;
  index: number;
  isBn: boolean;
  reviewDecision?: ReviewDecision | null;
  onReviewChange?: (next: ReviewDecision | null) => void;
  onDiscussInCopilot?: (finding: ContractClause) => void;
  onOpenSourcePage?: (pageNum: number, quote?: string) => void;
}

function getCategoryLabel(category: string, isBn: boolean): string {
  switch (category) {
    case "STATUTORY_VIOLATION":
      return isBn ? "আইনি লঙ্ঘন" : "Statutory";
    case "DRAFTING_CONTRADICTION":
      return isBn ? "স্ববিরোধিতা" : "Contradiction";
    case "MISSING_INFO":
      return isBn ? "তথ্য ঘাটতি" : "Missing Info";
    default:
      return isBn ? "বাণিজ্যিক ঝুঁকি" : "Commercial";
  }
}

function getPriorityLabel(priority: string, isBn: boolean): string {
  switch (priority) {
    case "MUST_FIX":
      return isBn ? "আবশ্যিক সংশোধন" : "Must Fix";
    case "CONSIDER":
      return isBn ? "বিবেচ্য" : "Consider";
    default:
      return isBn ? "সংশোধনযোগ্য" : "Should Fix";
  }
}

function getSeverityLabel(sev: string, isBn: boolean): string {
  if (!isBn) return sev;
  switch (sev) {
    case "CRITICAL":
      return "সংকটপূর্ণ";
    case "HIGH":
      return "উচ্চ";
    case "MODERATE":
      return "মধ্যম";
    case "LOW":
      return "স্বল্প";
    default:
      return sev;
  }
}

export default function ClauseFindingCard({
  finding,
  index,
  isBn,
  reviewDecision = null,
  onReviewChange,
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

  const sevBadgeClass =
    sev === "CRITICAL" || sev === "HIGH"
      ? "bg-rose-600/12 text-rose-700 dark:text-rose-300 border-rose-600/25 print:bg-rose-50 print:text-rose-900 print:border-rose-400"
      : sev === "MODERATE"
      ? "bg-amber-600/12 text-amber-800 dark:text-amber-300 border-amber-600/25 print:bg-amber-50 print:text-amber-900 print:border-amber-400"
      : "bg-(--bg-card) text-(--text-muted) border-(--text-primary)/15 print:bg-neutral-100 print:text-neutral-800";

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
      className={`rounded-2xl border bg-(--bg-card) overflow-hidden shadow-2xs print:overflow-visible print:border-neutral-300 print:shadow-none scroll-mt-24 transition-opacity ${
        reviewDecision === "waived"
          ? "border-(--text-primary)/10 opacity-70"
          : "border-(--text-primary)/12"
      }`}
    >
      {/* Header Bar — Clean 2-Signal Hierarchy (Reduced Badge Clutter) */}
      <div className="px-5 py-4 bg-(--bg-surface)/75 border-b border-(--text-primary)/10 flex flex-col sm:flex-row sm:items-start justify-between gap-3 print:bg-neutral-100 print:border-neutral-300 print:break-after-avoid">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="font-bold text-(--text-primary)">{fid}</span>
            <span className="text-(--text-muted)">·</span>
            <span className="font-semibold text-(--text-primary)">
              {finding.clause_number}
              {finding.clause_title || finding.title
                ? ` — ${finding.clause_title || finding.title}`
                : ""}
            </span>
            {finding.page_number ? (
              onOpenSourcePage ? (
                <button
                  type="button"
                  onClick={() => onOpenSourcePage(finding.page_number!, original)}
                  className="text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer print:hidden"
                  title={isBn ? "মূল দলিলে এই পৃষ্ঠা দেখুন" : "Jump to page in source document"}
                >
                  {isBn ? `পৃষ্ঠা ${finding.page_number} ↗` : `p.${finding.page_number} ↗`}
                </button>
              ) : (
                <span className="text-(--text-muted)">
                  {isBn ? `পৃষ্ঠা ${finding.page_number}` : `p.${finding.page_number}`}
                </span>
              )
            ) : null}
          </div>

          <h3 className="text-sm sm:text-[15px] font-bold text-(--text-primary) leading-snug">
            {finding.issue_headline || finding.clause_title || finding.title}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 sm:pt-0.5">
          <span className="text-[11px] font-mono text-(--text-muted)">
            {getCategoryLabel(category, isBn)}
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-md border font-mono text-[10px] font-bold uppercase ${sevBadgeClass}`}
          >
            {getSeverityLabel(sev, isBn)} · {getPriorityLabel(priority, isBn)}
          </span>
          {confidence !== "HIGH" && (
            <span
              className="px-2 py-0.5 rounded border border-amber-500/30 bg-amber-500/10 font-mono text-[10px] text-amber-800 dark:text-amber-300"
              title={
                isBn
                  ? "কম আত্মবিশ্বাস — মূল টেক্সট যাচাই করুন"
                  : "Lower grounding confidence — verify against source"
              }
            >
              {isBn ? "যাচাই প্রয়োজন" : `${confidence} CONF`}
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 space-y-4">
        {/* 1. Verbatim Evidence Quote */}
        {original && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-(--text-muted)">
              <span>{isBn ? "চুক্তির মূল উদ্ধৃতি" : "Contract Evidence"}</span>
              {finding.is_quote_grounded === false && (
                <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-semibold">
                  <FileWarning className="w-3 h-3" />
                  <span>
                    {isBn ? "ক্লজ টেক্সট পুনরায় যাচাই করুন" : "Verify exact wording in source"}
                  </span>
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
              {verificationStatus === "REPEALED" ? (
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
              ) : verificationStatus === "VERIFIED" ? (
                <Scale className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : verificationStatus === "COMMERCIAL_STANDARD" ? (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              ) : (
                <ShieldAlert className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
              )}
              <span>
                {!statuteRef || /^commercial standard$/i.test(statuteRef)
                  ? isBn
                    ? "বাণিজ্যিক মানদণ্ড"
                    : "Commercial Standard"
                  : statuteRef}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {verificationStatus === "REPEALED" ? (
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-rose-500/12 text-rose-700 dark:text-rose-300 border border-rose-500/25 print:bg-rose-50 print:text-rose-900 print:border-rose-400">
                  {finding.replaced_by
                    ? isBn
                      ? `রহিত — ব্যবহার করুন: ${finding.replaced_by}`
                      : `Repealed — Use ${finding.replaced_by}`
                    : isBn
                    ? "রহিত আইন"
                    : "Repealed Law"}
                </span>
              ) : verificationStatus === "PLAYBOOK_RULE" ? (
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/25 print:bg-sky-50 print:text-sky-900 print:border-sky-400">
                  {isBn ? "কোম্পানি প্লেবুক" : "Playbook Rule"}
                </span>
              ) : verificationStatus === "UNVERIFIED" ? (
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-amber-500/12 text-amber-800 dark:text-amber-300 border border-amber-500/25 print:bg-amber-50 print:text-amber-900 print:border-amber-400">
                  {isBn ? "অযাচাইকৃত রেফারেন্স" : "Unverified Ref"}
                </span>
              ) : finding.is_statute_verified ? (
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 print:bg-emerald-50 print:text-emerald-900 print:border-emerald-400">
                  {isBn ? "bdlaws যাচাইকৃত" : "bdlaws verified"}
                </span>
              ) : null}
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

          {verificationStatus === "REPEALED" && finding.repeal_note && (
            <p className="text-[11px] text-rose-700 dark:text-rose-300 leading-snug">
              {finding.repeal_note}
            </p>
          )}

          {statuteText && (
            <div>
              <button
                type="button"
                onClick={() => setShowStatuteText((v) => !v)}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-(--text-muted) hover:text-(--text-primary) cursor-pointer print:hidden"
              >
                <BookOpen className="w-3 h-3" />
                <span>
                  {showStatuteText
                    ? isBn
                      ? "আইনের ধারা লুকান"
                      : "Hide statutory text"
                    : isBn
                    ? "আইনের মূল ধারা দেখুন"
                    : "View statutory text"}
                </span>
                {showStatuteText ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
              <p
                className={`${
                  showStatuteText ? "block" : "hidden print:block"
                } mt-2 text-[11.5px] leading-relaxed whitespace-pre-line max-h-80 overflow-y-auto print:max-h-none print:overflow-visible text-(--text-primary)/85 bg-(--bg-card) p-3 rounded-lg border border-(--text-primary)/8 font-sans print:bg-neutral-50 print:text-neutral-900 print:border-neutral-300`}
              >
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
              <strong>
                {isBn ? "অসম্পূর্ণ তথ্য / অনুমান: " : "Missing Information / Assumption: "}
              </strong>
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
                {copiedClean ? (
                  <Check className="w-3 h-3 text-emerald-600" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                <span>
                  {copiedClean
                    ? isBn
                      ? "কপি হয়েছে"
                      : "Copied"
                    : isBn
                    ? "ক্লিন ড্রাফট কপি"
                    : "Copy Clean Clause"}
                </span>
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
                <p className="whitespace-pre-wrap text-(--text-primary) print:text-neutral-900">
                  {redline}
                </p>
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
                  {isBn
                    ? "সম্ভাব্য আপত্তি ও পাল্টা যুক্তি"
                    : "Anticipated Counterparty Pushback & Counter"}
                </div>
                <p className="text-(--text-primary)/90 leading-relaxed">{pushback}</p>
              </div>
            )}
          </div>
        )}

        {/* Card Footer: Counsel Triage Decision + Copilot Link */}
        {(onReviewChange || onDiscussInCopilot) && (
          <div className="pt-3 border-t border-(--text-primary)/8 flex flex-wrap items-center justify-between gap-2 print:hidden">
            {onReviewChange ? (
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-(--text-muted) font-mono mr-1">
                  {isBn ? "সিদ্ধান্ত:" : "Triage:"}
                </span>
                {redline && (
                  <button
                    type="button"
                    onClick={() =>
                      onReviewChange(reviewDecision === "accepted" ? null : "accepted")
                    }
                    className={`px-2.5 py-1 rounded-lg border font-medium transition-colors cursor-pointer ${
                      reviewDecision === "accepted"
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-(--bg-surface) border-(--text-primary)/12 text-(--text-primary) hover:border-emerald-600/40"
                    }`}
                  >
                    {isBn ? "রেডলাইন গ্রহণ" : "Accept Redline"}
                  </button>
                )}
                {fallback && (
                  <button
                    type="button"
                    onClick={() =>
                      onReviewChange(reviewDecision === "fallback" ? null : "fallback")
                    }
                    className={`px-2.5 py-1 rounded-lg border font-medium transition-colors cursor-pointer ${
                      reviewDecision === "fallback"
                        ? "bg-amber-600 text-white border-amber-600"
                        : "bg-(--bg-surface) border-(--text-primary)/12 text-(--text-primary) hover:border-amber-600/40"
                    }`}
                  >
                    {isBn ? "বিকল্প ধারা" : "Use Fallback"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    onReviewChange(reviewDecision === "waived" ? null : "waived")
                  }
                  className={`px-2.5 py-1 rounded-lg border font-medium transition-colors cursor-pointer ${
                    reviewDecision === "waived"
                      ? "bg-(--text-primary) text-(--bg-card) border-(--text-primary)"
                      : "bg-(--bg-surface) border-(--text-primary)/12 text-(--text-muted) hover:text-(--text-primary)"
                  }`}
                >
                  {isBn ? "ঝুঁকি উপেক্ষা" : "Waive"}
                </button>
              </div>
            ) : (
              <span />
            )}

            {onDiscussInCopilot && (
              <button
                type="button"
                onClick={() => onDiscussInCopilot(finding)}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-(--text-muted) hover:text-(--text-primary) px-2.5 py-1 rounded-lg hover:bg-(--bg-surface) transition-colors cursor-pointer"
              >
                <Bot className="w-3.5 h-3.5" />
                <span>
                  {isBn ? "কোপাইলটে আলোচনা করুন" : "Discuss in Copilot"}
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
