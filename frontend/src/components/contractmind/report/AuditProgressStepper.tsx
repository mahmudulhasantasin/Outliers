"use client";

import React from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Clock,
  FileText,
  Loader2,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import AuditErrorPanel from "../AuditErrorPanel";
import { StructuredAuditError } from "../auditErrorUtils";

export interface AuditProgressStepperProps {
  status: "PROCESSING" | "COMPLETED" | "FAILED";
  stage: string;
  stageLabel?: string;
  progressPct?: number | null;
  detail?: string;
  elapsedSeconds: number;
  fileName?: string;
  fileSizeBytes?: number;
  auditedFor: string;
  isBn: boolean;
  supportingDocs?: string[];
  activePrefsSummary?: string;
  executionMode?: "stream" | "sync_fallback";
  failureError?: StructuredAuditError | null;
  onRetry?: () => void;
  onCancel?: () => void;
  onBackToIntake?: () => void;
}

const PIPELINE_STEPS = [
  {
    key: "EXTRACTING_TEXT",
    num: "01",
    en: "Extract Text / OCR",
    bn: "টেক্সট উদ্ধার ও OCR",
    descEn: "Parse PDF, DOCX, or scanned pages into indexed structural text.",
    descBn: "PDF, DOCX বা স্ক্যান করা পৃষ্ঠা থেকে সূচিবদ্ধ টেক্সট উদ্ধার করা হচ্ছে।",
  },
  {
    key: "SCRUBBING_PII",
    num: "02",
    en: "Scrub PII",
    bn: "ব্যক্তিগত তথ্য (PII) সুরক্ষা",
    descEn: "Apply reversible tokenization to phone numbers, NIDs, and emails.",
    descBn: "ফোন, NID ও ইমেইল ঠিকানা রিভার্সিবল টোকেন দিয়ে সুরক্ষিত করা হচ্ছে।",
  },
  {
    key: "PARSING_CLAUSES",
    num: "03",
    en: "Segment Clauses",
    bn: "ধারা ও শর্ত বিভাজন",
    descEn: "Build clause AST, identify parties, and extract key dates & deadlines.",
    descBn: "চুক্তির ধারাগুলো আলাদা করে পক্ষসমূহ ও সময়সীমা নির্ণয় করা হচ্ছে।",
  },
  {
    key: "RETRIEVING_STATUTES",
    num: "04",
    en: "Match Bangladesh Statutes",
    bn: "বাংলাদেশ সংবিধিবদ্ধ আইন মিলানো",
    descEn: "Query Qdrant & statutory index under Bangladesh Civil & Labour law.",
    descBn: "বাংলাদেশ শ্রম আইন ও চুক্তি আইনের প্রাসঙ্গিক ধারা খোঁজা হচ্ছে।",
  },
  {
    key: "ANALYZING_CLAUSES",
    num: "05",
    en: "Audit Risks",
    bn: "ঝুঁকি ও নীতিমালা বিশ্লেষণ",
    descEn: "Evaluate unilateral exposures, perspective rules, and SOW conflicts.",
    descBn: "একতরফা দায়বদ্ধতা, ডিল প্রেফারেন্স ও নথির অসঙ্গতি পরীক্ষা করা হচ্ছে।",
  },
  {
    key: "VERIFYING_CITATIONS",
    num: "06",
    en: "Verify Citations",
    bn: "উদ্ধৃতি ও প্রমাণ যাচাই",
    descEn: "Enforce verbatim source quote grounding and statutory citation gates.",
    descBn: "মূল চুক্তির উদ্ধৃতি ও আইনি রেফারেন্সের সত্যতা যাচাই করা হচ্ছে।",
  },
  {
    key: "SYNTHESIZING_MEMO",
    num: "07",
    en: "Draft Memo & Redlines",
    bn: "অডিট মেমো ও রেডলাইন প্রস্তুত",
    descEn: "Compile risk score, executive decision brief, and counter-clause redlines.",
    descBn: "ঝুঁকি স্কোর, নির্বাহী সারসংক্ষেপ ও সংশোধিত ধারা সংকলন করা হচ্ছে।",
  },
];

function formatBytes(bytes?: number): string | null {
  if (!bytes || bytes <= 0) return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AuditProgressStepper({
  status,
  stage,
  stageLabel,
  progressPct,
  detail,
  elapsedSeconds,
  fileName,
  fileSizeBytes,
  auditedFor,
  isBn,
  supportingDocs = [],
  activePrefsSummary,
  executionMode = "stream",
  failureError,
  onRetry,
  onCancel,
  onBackToIntake,
}: AuditProgressStepperProps) {
  const mins = Math.floor(elapsedSeconds / 60).toString().padStart(2, "0");
  const secs = (elapsedSeconds % 60).toString().padStart(2, "0");

  const isComplete = status === "COMPLETED" || stage === "COMPLETED";
  const isFailed = status === "FAILED" || stage === "FAILED";
  const isSyncFallback = executionMode === "sync_fallback";

  const matchedIdx = PIPELINE_STEPS.findIndex((s) => s.key === stage);
  const currentIdx = isComplete
    ? PIPELINE_STEPS.length - 1
    : matchedIdx >= 0
    ? matchedIdx
    : 0;

  const hasBackendPct =
    typeof progressPct === "number" && Number.isFinite(progressPct) && progressPct > 0;
  const displayPct = isComplete ? 100 : hasBackendPct ? Math.min(99, Math.round(progressPct!)) : null;

  const formattedSize = formatBytes(fileSizeBytes);

  return (
    <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Execution Summary Header Card */}
      <div className="rounded-[10px] border border-(--cm-border) bg-(--cm-surface) p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono font-semibold border ${
                  isFailed
                    ? "bg-(--cm-danger-soft) text-(--cm-danger) border-(--cm-danger-border)"
                    : isComplete
                    ? "bg-(--cm-success-soft) text-(--cm-success) border-(--cm-success-border)"
                    : "bg-(--cm-accent-soft) text-(--cm-accent) border-(--cm-accent)/25"
                }`}
              >
                {isFailed ? (
                  <>
                    <XCircle className="w-3.5 h-3.5" />
                    <span>{isBn ? "বিশ্লেষণ ব্যর্থ" : "EXECUTION HALTED"}</span>
                  </>
                ) : isComplete ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>{isBn ? "সম্পন্ন" : "COMPLETED"}</span>
                  </>
                ) : (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{isBn ? "অডিট চলমান" : "PIPELINE RUNNING"}</span>
                  </>
                )}
              </span>

              <span className="text-[11px] font-mono text-(--cm-text-secondary) uppercase">
                {auditedFor} · BANGLADESH LAW
              </span>
            </div>

            <h1 className="text-base sm:text-lg font-semibold text-(--cm-text) truncate">
              {fileName || (isBn ? "চুক্তি অডিট" : "Contract Document")}
            </h1>

            <p className="text-xs text-(--cm-text-secondary)">
              {isFailed
                ? isBn
                  ? `ধাপ ${PIPELINE_STEPS[currentIdx]?.num || "01"}-এ প্রক্রিয়াকরণ বন্ধ হয়েছে`
                  : `Stopped during ${PIPELINE_STEPS[currentIdx]?.en || "audit execution"}`
                : isSyncFallback && !isComplete
                ? isBn
                  ? "সার্ভারের সরাসরি এন্ডপয়েন্টে বিশ্লেষণ চলছে — পূর্ণাঙ্গ রিপোর্টের জন্য অপেক্ষা করা হচ্ছে।"
                  : "Executing full statutory pipeline via synchronous server endpoint — awaiting final report."
                : stageLabel ||
                  (isBn ? PIPELINE_STEPS[currentIdx].bn : PIPELINE_STEPS[currentIdx].en)}
            </p>
          </div>

          {/* Real Telemetry Metrics & Action */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center gap-4 px-3.5 py-2 rounded-lg bg-(--cm-surface-subtle) border border-(--cm-border)">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-(--cm-text-secondary)">
                  {isBn ? "ব্যয়িত সময়" : "Elapsed"}
                </div>
                <div className="text-sm font-mono font-semibold tabular-nums text-(--cm-text) flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-(--cm-text-secondary)" />
                  <span>
                    {mins}:{secs}
                  </span>
                </div>
              </div>

              <div className="w-px h-7 bg-(--cm-border)" />

              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-(--cm-text-secondary)">
                  {isBn ? "অগ্রগতি" : "Backend Progress"}
                </div>
                <div className="text-sm font-mono font-semibold tabular-nums text-(--cm-text)">
                  {isSyncFallback && !isComplete
                    ? isBn
                      ? "চলমান"
                      : "Running"
                    : displayPct !== null
                    ? `${displayPct}%`
                    : "—"}
                </div>
              </div>
            </div>

            {!isComplete && !isFailed && onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-3 py-2 rounded-lg border border-(--cm-border) bg-(--cm-surface) text-xs font-medium text-(--cm-text-secondary) hover:text-(--cm-danger) hover:border-(--cm-danger-border) transition-colors cursor-pointer"
              >
                {isBn ? "বাতিল করুন" : "Cancel"}
              </button>
            )}

            {(isFailed || isComplete) && onBackToIntake && (
              <button
                type="button"
                onClick={onBackToIntake}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-(--cm-border) bg-(--cm-surface) text-xs font-medium text-(--cm-text) hover:bg-(--cm-surface-subtle) transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{isBn ? "ইনটেকে ফিরুন" : "Back to Workspace"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Truthful Progress Track (only fills when server reports real pct or complete) */}
        <div className="mt-4">
          <div className="w-full h-1.5 rounded-full bg-(--cm-surface-subtle) overflow-hidden border border-(--cm-border)">
            {isSyncFallback && !isComplete && !isFailed ? (
              <div className="h-full w-1/3 bg-(--cm-accent) rounded-full animate-pulse" />
            ) : (
              <div
                className={`h-full transition-all duration-300 ${
                  isFailed
                    ? "bg-(--cm-danger)"
                    : isComplete
                    ? "bg-(--cm-success)"
                    : "bg-(--cm-accent)"
                }`}
                style={{ width: `${displayPct ?? 4}%` }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Failure Diagnostic Surface (if pipeline failed) */}
      {isFailed && failureError && (
        <AuditErrorPanel
          error={failureError}
          isBn={isBn}
          onRetry={failureError.canRetry ? onRetry : undefined}
          onDismiss={onBackToIntake}
        />
      )}

      {/* 2-Column Execution Workspace: Vertical Stage Timeline + Execution Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
        {/* Left: 7-Stage Vertical Legal Analysis Timeline */}
        <section className="rounded-[10px] border border-(--cm-border) bg-(--cm-surface) overflow-hidden">
          <div className="px-4 sm:px-5 py-3 border-b border-(--cm-border) flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-(--cm-text-secondary)">
              {isBn ? "আইনি বিশ্লেষণ পাইপলাইন (৭ ধাপ)" : "Statutory Analysis Pipeline"}
            </h2>
            <span className="text-[11px] font-mono text-(--cm-text-secondary)">
              {isComplete
                ? "7 / 7 Complete"
                : isSyncFallback
                ? isBn
                  ? "একত্রে প্রসেস হচ্ছে"
                  : "Batch Execution"
                : `Stage ${currentIdx + 1} of ${PIPELINE_STEPS.length}`}
            </span>
          </div>

          <ol className="divide-y divide-(--cm-border)">
            {PIPELINE_STEPS.map((step, idx) => {
              let state: "completed" | "active" | "failed" | "pending" = "pending";
              if (isComplete) {
                state = "completed";
              } else if (isFailed) {
                if (idx < currentIdx) state = "completed";
                else if (idx === currentIdx) state = "failed";
                else state = "pending";
              } else if (isSyncFallback) {
                state = idx === 0 ? "active" : "pending";
              } else {
                if (idx < currentIdx) state = "completed";
                else if (idx === currentIdx) state = "active";
                else state = "pending";
              }

              const isStageActive = state === "active";
              const isStageDone = state === "completed";
              const isStageFailed = state === "failed";

              return (
                <li
                  key={step.key}
                  className={`px-4 sm:px-5 py-3.5 transition-colors ${
                    isStageActive
                      ? "bg-(--cm-accent-soft)/60"
                      : isStageFailed
                      ? "bg-(--cm-danger-soft)/70"
                      : "bg-(--cm-surface)"
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    {/* State Icon */}
                    <div
                      className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-mono font-semibold ${
                        isStageDone
                          ? "bg-(--cm-success-soft) border-(--cm-success-border) text-(--cm-success)"
                          : isStageActive
                          ? "bg-(--cm-surface) border-(--cm-accent) text-(--cm-accent)"
                          : isStageFailed
                          ? "bg-(--cm-surface) border-(--cm-danger) text-(--cm-danger)"
                          : "bg-(--cm-surface-subtle) border-(--cm-border) text-(--cm-text-secondary)"
                      }`}
                    >
                      {isStageDone ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : isStageActive ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : isStageFailed ? (
                        <AlertCircle className="w-3.5 h-3.5" />
                      ) : (
                        step.num
                      )}
                    </div>

                    {/* Stage Body */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`text-xs sm:text-[13px] font-semibold ${
                            state === "pending"
                              ? "text-(--cm-text-secondary)"
                              : "text-(--cm-text)"
                          }`}
                        >
                          {isBn ? step.bn : step.en}
                        </span>

                        <span
                          className={`text-[10px] font-mono uppercase tracking-wider font-medium ${
                            isStageDone
                              ? "text-(--cm-success)"
                              : isStageActive
                              ? "text-(--cm-accent)"
                              : isStageFailed
                              ? "text-(--cm-danger)"
                              : "text-(--cm-text-secondary)"
                          }`}
                        >
                          {isStageDone
                            ? isBn
                              ? "সম্পন্ন"
                              : "Complete"
                            : isStageActive
                            ? isBn
                              ? "চলমান"
                              : "In Progress"
                            : isStageFailed
                            ? isBn
                              ? "ব্যর্থ"
                              : "Failed"
                            : isBn
                            ? "অপেক্ষমাণ"
                            : "Queued"}
                        </span>
                      </div>

                      <p
                        className={`text-xs mt-0.5 leading-relaxed ${
                          state === "pending"
                            ? "text-(--cm-text-secondary)/80"
                            : "text-(--cm-text-secondary)"
                        }`}
                      >
                        {isStageActive && detail && detail !== fileName
                          ? detail
                          : isBn
                          ? step.descBn
                          : step.descEn}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Right: Execution Context & Document Bundle */}
        <aside className="rounded-[10px] border border-(--cm-border) bg-(--cm-surface) p-4 sm:p-5 space-y-4">
          <div className="pb-3 border-b border-(--cm-border) flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-(--cm-text-secondary)">
              {isBn ? "অডিট কনটেক্সট" : "Execution Dossier"}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-(--cm-accent)">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>PII Shield</span>
            </span>
          </div>

          <dl className="space-y-3 text-xs">
            <div className="space-y-0.5">
              <dt className="text-[11px] font-mono uppercase tracking-wider text-(--cm-text-secondary)">
                {isBn ? "মূল ডকুমেন্ট" : "Primary Document"}
              </dt>
              <dd className="font-medium text-(--cm-text) flex items-center gap-1.5 break-all">
                <FileText className="w-3.5 h-3.5 text-(--cm-text-secondary) shrink-0" />
                <span>{fileName || "Agreement"}</span>
                {formattedSize && (
                  <span className="text-[11px] font-mono text-(--cm-text-secondary) shrink-0">
                    ({formattedSize})
                  </span>
                )}
              </dd>
            </div>

            <div className="space-y-0.5">
              <dt className="text-[11px] font-mono uppercase tracking-wider text-(--cm-text-secondary)">
                {isBn ? "পর্যালোচনার পক্ষ" : "Represented Party"}
              </dt>
              <dd className="font-medium text-(--cm-text)">{auditedFor}</dd>
            </div>

            <div className="space-y-0.5">
              <dt className="text-[11px] font-mono uppercase tracking-wider text-(--cm-text-secondary)">
                {isBn ? "ডিল প্রেফারেন্স" : "Deal Preferences"}
              </dt>
              <dd className="text-(--cm-text)">
                {activePrefsSummary ||
                  (isBn
                    ? "স্ট্যান্ডার্ড বাংলাদেশ আইন ও বাণিজ্যিক মানদণ্ড"
                    : "Standard Bangladesh statutory baseline")}
              </dd>
            </div>

            {supportingDocs.length > 0 && (
              <div className="space-y-1.5">
                <dt className="text-[11px] font-mono uppercase tracking-wider text-(--cm-text-secondary)">
                  {isBn ? "সহায়ক নথিসমূহ" : "Supporting Schedules"}
                </dt>
                <dd className="space-y-1">
                  {supportingDocs.map((doc, idx) => (
                    <div
                      key={idx}
                      className="px-2.5 py-1.5 rounded-md bg-(--cm-surface-subtle) border border-(--cm-border) text-[11px] font-mono text-(--cm-text) truncate"
                    >
                      + {doc}
                    </div>
                  ))}
                </dd>
              </div>
            )}
          </dl>

          <div className="pt-3 border-t border-(--cm-border) text-[11px] text-(--cm-text-secondary) leading-relaxed">
            {isBn
              ? "প্রতিটি ঝুঁকি ও সংশোধিত ধারা মূল চুক্তির উদ্ধৃতির সাথে যাচাই না হওয়া পর্যন্ত চূড়ান্ত মেমোতে যুক্ত হয় না।"
              : "Every flagged finding and redline draft passes a verbatim quote & Bangladesh statutory citation verification gate prior to output."}
          </div>
        </aside>
      </div>
    </div>
  );
}
