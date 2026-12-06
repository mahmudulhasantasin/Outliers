"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  FolderOpen,
  Loader2,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

export interface AuditProgressStepperProps {
  phase: "UPLOADING" | "PROCESSING" | "COMPLETED" | "FAILED";
  uploadPct: number;
  stage: string;
  stageLabel?: string;
  progressPct?: number | null;
  detail?: string;
  elapsedSeconds: number;
  file?: File | null;
  fileName?: string;
  fileSizeBytes?: number;
  auditedFor: string;
  isBn: boolean;
  isSyncFallback?: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
  onChooseAnother?: () => void;
  onCancel?: () => void;
}

const TECHNICAL_STAGES = [
  { key: "EXTRACTING_TEXT", en: "Read text & OCR", bn: "টেক্সট ও OCR পঠন" },
  { key: "SCRUBBING_PII", en: "Mask personal details", bn: "ব্যক্তিগত তথ্য মাস্কিং" },
  { key: "PARSING_CLAUSES", en: "Find clauses & dates", bn: "ধারা ও তারিখ বিভাজন" },
  { key: "RETRIEVING_STATUTES", en: "Check Bangladesh statutes", bn: "বাংলাদেশ আইন ম্যাচিং" },
  { key: "ANALYZING_CLAUSES", en: "Audit risks & preferences", bn: "ঝুঁকি ও রুল বিশ্লেষণ" },
  { key: "VERIFYING_CITATIONS", en: "Verify verbatim quotes", bn: "উদ্ধৃতি প্রমাণ যাচাই" },
  { key: "SYNTHESIZING_MEMO", en: "Prepare report & redlines", bn: "রিপোর্ট ও রেডলাইন তৈরি" },
];

const SIMPLE_PHASES = [
  {
    id: "READ",
    keys: ["EXTRACTING_TEXT", "SCRUBBING_PII"],
    en: "Reading your document",
    bn: "ডকুমেন্ট পড়া ও তথ্য সুরক্ষা",
    subEn: "Reading text & masking phone, NID, and email",
    subBn: "টেক্সট উদ্ধার এবং ব্যক্তিগত তথ্য মাস্ক করা হচ্ছে",
  },
  {
    id: "CHECK",
    keys: ["PARSING_CLAUSES", "RETRIEVING_STATUTES", "ANALYZING_CLAUSES"],
    en: "Checking Bangladesh law",
    bn: "বাংলাদেশ আইন ও ঝুঁকি যাচাই",
    subEn: "Matching Contract Act, Labour Act & deal rules",
    subBn: "সংবিধিবদ্ধ আইন ও ডিল প্রেফারেন্সের সাথে মিলানো হচ্ছে",
  },
  {
    id: "PREPARE",
    keys: ["VERIFYING_CITATIONS", "SYNTHESIZING_MEMO"],
    en: "Preparing report & redlines",
    bn: "রিপোর্ট ও সংশোধিত ধারা তৈরি",
    subEn: "Verifying quotes and drafting safe clause fixes",
    subBn: "মূল উদ্ধৃতি যাচাই ও নিরাপদ রেডলাইন সংকলন হচ্ছে",
  },
];

function formatBytes(bytes?: number): string | null {
  if (!bytes || bytes <= 0) return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileExtension(name?: string): string {
  if (!name) return "DOC";
  const parts = name.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : "DOC";
}

function formatUserError(raw: string, isBn: boolean): { headline: string; hint: string } {
  const lower = raw.toLowerCase();
  if (lower.includes("expecting value") || lower.includes("json") || lower.includes("unexpected server")) {
    return {
      headline: isBn
        ? "ডকুমেন্ট বিশ্লেষণ থেকে অসম্পূর্ণ সাড়া পাওয়া গেছে"
        : "Document analysis returned an incomplete response",
      hint: isBn
        ? "ফাইলটি পাসওয়ার্ড-সুরক্ষিত বা ক্ষতিগ্রস্ত নয় তা নিশ্চিত হয়ে আবার চেষ্টা করুন।"
        : "Try retrying, or verify the file isn't corrupted or password-protected.",
    };
  }
  if (lower.includes("could not read text") || lower.includes("ocr") || lower.includes("password")) {
    return {
      headline: isBn
        ? "এই ফাইল থেকে পাঠযোগ্য লেখা উদ্ধার করা যায়নি"
        : "Could not read readable text from this file",
      hint: isBn
        ? "পাসওয়ার্ড ছাড়া পরিষ্কার PDF বা DOCX ফাইল দিয়ে চেষ্টা করুন।"
        : "Try an unlocked PDF, cleaner scan, or original DOCX version.",
    };
  }
  if (lower.includes("credit") || lower.includes("quota") || lower.includes("402")) {
    return {
      headline: isBn ? "পর্যাপ্ত অডিট ক্রেডিট নেই" : "Insufficient audit credits",
      hint: isBn
        ? "প্রাইসিং পেজ থেকে আপনার ক্রেডিট ব্যালেন্স দেখুন।"
        : "Please check your credit balance on the Pricing page.",
    };
  }
  if (lower.includes("timed out") || lower.includes("network") || lower.includes("408") || lower.includes("503")) {
    return {
      headline: isBn ? "সার্ভারের সাথে সংযোগ বিচ্ছিন্ন বা সময় শেষ হয়েছে" : "Connection interrupted or timed out",
      hint: isBn
        ? "ইন্টারনেট ঠিক থাকলে Retry চাপুন — বড় চুক্তিতে ১-২ মিনিট সময় লাগতে পারে।"
        : "Check your connection and retry — large agreements can take up to 2 minutes.",
    };
  }
  return {
    headline: isBn ? "চুক্তি অডিট সম্পন্ন করা যায়নি" : "Couldn't finish auditing this file",
    hint: isBn
      ? "আবার চেষ্টা করুন অথবা অন্য একটি PDF/DOCX ফাইল নির্বাচন করুন।"
      : "Retry this audit or choose another PDF/DOCX file.",
  };
}

export default function AuditProgressStepper({
  phase,
  uploadPct,
  stage,
  stageLabel,
  progressPct,
  detail,
  elapsedSeconds,
  file,
  fileName,
  fileSizeBytes,
  auditedFor,
  isBn,
  isSyncFallback = false,
  errorMessage,
  onRetry,
  onChooseAnother,
  onCancel,
}: AuditProgressStepperProps) {
  const [showAllSteps, setShowAllSteps] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [showErrorDetails, setShowErrorDetails] = useState(false);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file || !/\.(png|jpe?g)$/i.test(file.name)) {
      setImagePreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setImagePreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const mins = Math.floor(elapsedSeconds / 60).toString().padStart(2, "0");
  const secs = (elapsedSeconds % 60).toString().padStart(2, "0");

  const isUploading = phase === "UPLOADING";
  const isComplete = phase === "COMPLETED" || stage === "COMPLETED";
  const isFailed = phase === "FAILED" || stage === "FAILED";
  const isActivelyScanning = phase === "PROCESSING" && !isComplete && !isFailed;

  const techIdxRaw = TECHNICAL_STAGES.findIndex((s) => s.key === stage);
  const techIdx = isComplete ? TECHNICAL_STAGES.length - 1 : Math.max(0, techIdxRaw);

  const activeSimpleIdx = isComplete
    ? SIMPLE_PHASES.length - 1
    : isUploading
    ? 0
    : Math.max(
        0,
        SIMPLE_PHASES.findIndex((p) => p.keys.includes(stage))
      );

  const safeUploadPct = Math.max(0, Math.min(100, Math.round(uploadPct || 0)));
  const hasRealBackendPct =
    !isUploading &&
    !isSyncFallback &&
    typeof progressPct === "number" &&
    Number.isFinite(progressPct) &&
    progressPct > 0;

  const barPct = isComplete
    ? 100
    : isUploading
    ? safeUploadPct
    : hasRealBackendPct
    ? Math.min(99, Math.round(progressPct!))
    : 0;

  const showIndeterminate =
    !isFailed &&
    !isComplete &&
    ((isUploading && safeUploadPct >= 100) || (phase === "PROCESSING" && isSyncFallback));

  const headlineText = isFailed
    ? isBn
      ? "অডিট বন্ধ হয়েছে"
      : "Audit paused due to an issue"
    : isComplete
    ? isBn
      ? "রিপোর্ট প্রস্তুত"
      : "Audit report ready"
    : isUploading
    ? safeUploadPct < 100
      ? isBn
        ? "নিরাপদভাবে ডকুমেন্ট আপলোড হচ্ছে…"
        : "Uploading document securely…"
      : isBn
      ? "ডকুমেন্ট পড়া ও প্রস্তুত করা হচ্ছে…"
      : "Extracting text & preparing audit…"
    : isSyncFallback
    ? isBn
      ? "সার্ভারে পূর্ণাঙ্গ বিশ্লেষণ চলছে…"
      : "Analyzing agreement on server…"
    : SIMPLE_PHASES[activeSimpleIdx]
    ? isBn
      ? SIMPLE_PHASES[activeSimpleIdx].bn
      : SIMPLE_PHASES[activeSimpleIdx].en
    : stageLabel || (isBn ? "বিশ্লেষণ চলছে" : "Analyzing agreement");

  const resolvedFileName = file?.name || fileName || (isBn ? "চুক্তি নথি" : "Contract Document");
  const resolvedSize = formatBytes(file?.size ?? fileSizeBytes);
  const extBadge = getFileExtension(resolvedFileName);
  const formattedErr = errorMessage ? formatUserError(errorMessage, isBn) : null;

  // Highlight region on miniature document moves gently from top to bottom across phases
  const activeRegionTop =
    activeSimpleIdx === 0 ? "18%" : activeSimpleIdx === 1 ? "42%" : "66%";

  return (
    <div className="w-full max-w-3xl mx-auto text-left">
      <div className="grid grid-cols-1 md:grid-cols-[224px_minmax(0,1fr)] gap-6 items-start">
        {/* Left: Visual Document Scan Sheet (Desktop) + Compact File Strip (Mobile) */}
        <div className="space-y-2.5">
          {/* Mobile compact document bar */}
          <div className="flex md:hidden items-center justify-between gap-2 px-3 py-2 rounded-xl bg-(--bg-card) border border-(--text-primary)/10 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-1.5 py-0.5 rounded bg-(--bg-surface) border border-(--text-primary)/10 font-mono text-[10px] font-bold text-(--text-primary) shrink-0">
                {extBadge}
              </span>
              <span className="font-medium text-(--text-primary) truncate">
                {resolvedFileName}
              </span>
            </div>
            {resolvedSize && (
              <span className="font-mono text-[11px] text-(--text-muted) shrink-0">
                {resolvedSize}
              </span>
            )}
          </div>

          {/* Desktop Miniature Contract Page Visual */}
          <div
            className={`hidden md:flex flex-col justify-between relative rounded-2xl border bg-(--bg-card) p-4 aspect-[3/4] overflow-hidden shadow-2xs transition-colors ${
              isFailed
                ? "border-rose-500/40"
                : isActivelyScanning
                ? "border-emerald-700/25 dark:border-emerald-400/25"
                : "border-(--text-primary)/12"
            }`}
          >
            {isActivelyScanning && <div className="cm-doc-scanline z-20" />}

            {/* Soft active clause region highlight while scanning */}
            {isActivelyScanning && !imagePreviewUrl && (
              <div
                aria-hidden="true"
                className="absolute left-3 right-3 h-12 rounded-lg bg-emerald-600/[0.06] dark:bg-emerald-400/[0.08] border border-emerald-600/15 transition-all duration-700 pointer-events-none"
                style={{ top: activeRegionTop }}
              />
            )}

            {imagePreviewUrl ? (
              <div className="relative flex-1 rounded-lg overflow-hidden border border-(--text-primary)/10 bg-(--bg-surface)">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreviewUrl}
                  alt={resolvedFileName}
                  className="w-full h-full object-cover opacity-90"
                />
              </div>
            ) : (
              <div className="relative z-10 space-y-3 select-none" aria-hidden="true">
                {/* Tiny document masthead */}
                <div className="flex items-center justify-between pb-2 border-b border-(--text-primary)/10">
                  <div className="space-y-1">
                    <div className="h-2 w-20 rounded-full bg-(--text-primary)/22" />
                    <div className="h-1.5 w-12 rounded-full bg-(--text-primary)/10" />
                  </div>
                  <span className="px-1.5 py-0.5 rounded bg-(--bg-surface) border border-(--text-primary)/10 font-mono text-[9px] font-bold text-(--text-muted)">
                    {extBadge}
                  </span>
                </div>

                {/* Structured legal clause blocks */}
                <div className="space-y-2.5 pt-1">
                  <div className="space-y-1">
                    <div className="h-1.5 w-14 rounded-full bg-(--text-primary)/18" />
                    <div className="h-1.5 w-full rounded-full bg-(--text-primary)/8" />
                    <div className="h-1.5 w-11/12 rounded-full bg-(--text-primary)/8" />
                  </div>
                  <div className="space-y-1">
                    <div className="h-1.5 w-16 rounded-full bg-(--text-primary)/18" />
                    <div className="h-1.5 w-full rounded-full bg-(--text-primary)/8" />
                    <div className="h-1.5 w-4/5 rounded-full bg-(--text-primary)/8" />
                    <div className="h-1.5 w-5/6 rounded-full bg-(--text-primary)/8" />
                  </div>
                  <div className="space-y-1">
                    <div className="h-1.5 w-12 rounded-full bg-(--text-primary)/18" />
                    <div className="h-1.5 w-full rounded-full bg-(--text-primary)/8" />
                    <div className="h-1.5 w-3/4 rounded-full bg-(--text-primary)/8" />
                  </div>
                </div>
              </div>
            )}

            {/* Document sheet bottom label */}
            <div className="relative z-10 pt-2.5 mt-2 border-t border-(--text-primary)/10 flex items-center justify-between text-[10px] font-mono text-(--text-muted)">
              <span className="truncate max-w-[125px]">{resolvedFileName}</span>
              <span>{resolvedSize || extBadge}</span>
            </div>
          </div>

          {/* Quiet privacy & posture metadata under sheet */}
          <div className="hidden md:flex items-center justify-between px-1 text-[11px] text-(--text-muted)">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{isBn ? "PII সুরক্ষিত" : "PII masked"}</span>
            </span>
            <span className="font-mono text-[10px] uppercase">{auditedFor}</span>
          </div>
        </div>

        {/* Right: Honest Progress, 3-Phase Status & Actionable Error/Cancel */}
        <div className="space-y-4 min-w-0">
          {/* Status Header + Real Timer & Percentage */}
          <div className="space-y-2" aria-live="polite">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-semibold text-(--text-primary) leading-snug">
                  {headlineText}
                </h2>
                <p className="text-xs text-(--text-muted) mt-0.5 truncate">
                  {isFailed
                    ? resolvedFileName
                    : detail && detail !== resolvedFileName
                    ? detail
                    : isBn
                    ? "সাধারণত ৩০–৬০ সেকেন্ড সময় লাগে"
                    : "Usually takes 30–60s under Bangladesh statute corpus"}
                </p>
              </div>

              <div className="text-right shrink-0 space-y-0.5">
                {!isFailed && (
                  <div className="text-sm font-mono font-bold tabular-nums text-(--text-primary)">
                    {showIndeterminate ? "…" : `${barPct}%`}
                  </div>
                )}
                <div className="inline-flex items-center gap-1 text-[11px] font-mono tabular-nums text-(--text-muted)">
                  <Clock className="w-3 h-3" />
                  <span>{mins}:{secs}</span>
                </div>
              </div>
            </div>

            {/* 8px Accessible Progress Bar */}
            {!isFailed && (
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={showIndeterminate ? undefined : barPct}
                aria-label={headlineText}
                className="w-full h-2 rounded-full bg-(--text-primary)/10 overflow-hidden"
              >
                {showIndeterminate ? (
                  <div className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400 cm-progress-indeterminate" />
                ) : (
                  <div
                    className="h-full rounded-full bg-emerald-700 dark:bg-emerald-400 transition-all duration-500 ease-out"
                    style={{ width: `${Math.max(4, barPct)}%` }}
                  />
                )}
              </div>
            )}
          </div>

          {/* Actionable Error View inside card when FAILED */}
          {isFailed && formattedErr ? (
            <div
              role="alert"
              className="rounded-2xl border border-rose-500/30 bg-rose-500/8 p-4 space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <div className="min-w-0 space-y-1">
                  <p className="text-xs sm:text-[13px] font-semibold text-(--text-primary)">
                    {formattedErr.headline}
                  </p>
                  <p className="text-xs text-(--text-muted) leading-relaxed">
                    {formattedErr.hint}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  {onRetry && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRetry();
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-(--accent-solid) text-(--accent-contrast) text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{isBn ? "আবার চেষ্টা করুন" : "Retry"}</span>
                    </button>
                  )}
                  {onChooseAnother && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onChooseAnother();
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-(--bg-card) border border-(--text-primary)/15 text-xs font-medium text-(--text-primary) hover:border-(--text-primary)/30 transition-colors cursor-pointer"
                    >
                      <FolderOpen className="w-3.5 h-3.5 text-(--text-muted)" />
                      <span>{isBn ? "অন্য ফাইল দিন" : "Choose another file"}</span>
                    </button>
                  )}
                </div>

                {errorMessage && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowErrorDetails((v) => !v);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
                  >
                    <span>{isBn ? "বিবরণ" : "Details"}</span>
                    {showErrorDetails ? (
                      <ChevronUp className="w-3 h-3" />
                    ) : (
                      <ChevronDown className="w-3 h-3" />
                    )}
                  </button>
                )}
              </div>

              {showErrorDetails && errorMessage && (
                <div className="rounded-xl bg-(--bg-card) border border-(--text-primary)/10 px-3 py-2 text-[11px] font-mono text-(--text-muted) break-words">
                  {errorMessage}
                </div>
              )}
            </div>
          ) : (
            /* 3-Phase Clean Checklist + Optional Expandable 7 Technical Stages */
            <div className="space-y-2.5">
              <ol className="space-y-1.5">
                {SIMPLE_PHASES.map((p, idx) => {
                  const done =
                    isComplete ||
                    (!isUploading && !isSyncFallback && idx < activeSimpleIdx);
                  const active =
                    !isComplete &&
                    ((isUploading && idx === 0) ||
                      (!isUploading && !isSyncFallback && idx === activeSimpleIdx) ||
                      (isSyncFallback && idx === 1));

                  return (
                    <li
                      key={p.id}
                      className={`flex items-start gap-3 px-3 py-2 rounded-xl border transition-colors ${
                        active
                          ? "bg-(--bg-card) border-emerald-700/25 dark:border-emerald-400/30 shadow-2xs"
                          : "border-transparent"
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[10px] ${
                          done
                            ? "bg-emerald-600 dark:bg-emerald-500 text-white"
                            : active
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "border border-(--text-primary)/20 text-(--text-muted)/50"
                        }`}
                      >
                        {done ? (
                          <Check className="w-2.5 h-2.5 stroke-[2.7]" />
                        ) : active ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-current opacity-40" />
                        )}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-xs ${
                            active
                              ? "font-semibold text-(--text-primary)"
                              : done
                              ? "font-medium text-(--text-primary)"
                              : "text-(--text-muted)/70"
                          }`}
                        >
                          {isBn ? p.bn : p.en}
                        </div>
                        {active && (
                          <div className="text-[11px] text-(--text-muted) mt-0.5">
                            {isBn ? p.subBn : p.subEn}
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>

              {/* Expandable Full 7-Stage Pipeline Breakdown */}
              <div className="pt-1 border-t border-(--text-primary)/10 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowAllSteps((v) => !v);
                  }}
                  aria-expanded={showAllSteps}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
                >
                  <span>
                    {showAllSteps
                      ? isBn
                        ? "বিস্তারিত ৭ ধাপ লুকান"
                        : "Hide detailed steps"
                      : isBn
                      ? "সব ৭টি ধাপ দেখুন"
                      : "View all 7 steps"}
                  </span>
                  {showAllSteps ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                {onCancel && !isComplete && (
                  <div className="flex items-center gap-2 text-[11px]">
                    {confirmCancel ? (
                      <>
                        <span className="text-(--text-muted)">
                          {isBn ? "অডিট বন্ধ করবেন?" : "Stop audit?"}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmCancel(false);
                            onCancel();
                          }}
                          className="font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                        >
                          {isBn ? "হ্যাঁ, বন্ধ করুন" : "Yes, stop"}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmCancel(false);
                          }}
                          className="text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
                        >
                          {isBn ? "চালু রাখুন" : "Keep running"}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmCancel(true);
                        }}
                        className="inline-flex items-center gap-1 text-(--text-muted) hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{isBn ? "বাতিল" : "Cancel"}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {showAllSteps && (
                <ol className="pt-1 pl-1 space-y-1 text-[11px] text-(--text-muted)">
                  {TECHNICAL_STAGES.map((st, idx) => {
                    const stDone =
                      isComplete || (!isUploading && !isSyncFallback && idx < techIdx);
                    const stCurrent =
                      !isComplete &&
                      ((isUploading && idx === 0) ||
                        (!isUploading && !isSyncFallback && idx === techIdx));
                    return (
                      <li key={st.key} className="flex items-center gap-2">
                        <span className="w-3.5 text-center font-mono">
                          {stDone ? "✓" : stCurrent ? "●" : "○"}
                        </span>
                        <span
                          className={
                            stCurrent
                              ? "font-semibold text-(--text-primary)"
                              : stDone
                              ? "text-(--text-primary)"
                              : "opacity-65"
                          }
                        >
                          {isBn ? st.bn : st.en}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Hidden icon reference kept only when mobile fails */}
      {isFailed && (
        <div className="sr-only">
          <FileText />
        </div>
      )}
    </div>
  );
}
