"use client";

import React from "react";
import { CheckCircle2, Clock, FileText, Loader2, ShieldCheck } from "lucide-react";

interface AuditProgressStepperProps {
  stage: string;
  stageLabel: string;
  progressPct: number;
  detail?: string;
  elapsedSeconds: number;
  fileName?: string;
  auditedFor: string;
  isBn: boolean;
}

const PIPELINE_STEPS = [
  { key: "EXTRACTING_TEXT", en: "Extract Text / OCR", bn: "টেক্সট ও OCR প্রসেসিং" },
  { key: "SCRUBBING_PII", en: "Scrub PII", bn: "ব্যক্তিগত তথ্য সুরক্ষা" },
  { key: "PARSING_CLAUSES", en: "Segment Clauses", bn: "ধারা বিভাজন" },
  { key: "RETRIEVING_STATUTES", en: "Match BD Statutes", bn: "বাংলাদেশ আইন ম্যাচিং" },
  { key: "ANALYZING_CLAUSES", en: "Audit Risks", bn: "ঝুঁকি ও প্লেবুক বিশ্লেষণ" },
  { key: "VERIFYING_CITATIONS", en: "Verify Citations", bn: "ধারা ও উদ্ধৃতি যাচাই" },
  { key: "SYNTHESIZING_MEMO", en: "Draft Memo & Redlines", bn: "মেমো ও রেডলাইন তৈরি" },
];

export default function AuditProgressStepper({
  stage,
  stageLabel,
  progressPct,
  detail,
  elapsedSeconds,
  fileName,
  auditedFor,
  isBn,
}: AuditProgressStepperProps) {
  const mins = Math.floor(elapsedSeconds / 60).toString().padStart(2, "0");
  const secs = (elapsedSeconds % 60).toString().padStart(2, "0");
  const activeIdx = Math.max(0, PIPELINE_STEPS.findIndex((s) => s.key === stage));
  const clampedPct = Math.max(8, Math.min(100, progressPct || 15));

  return (
    <div className="w-full max-w-lg mx-auto py-4 text-left space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {fileName && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono text-(--text-primary) bg-(--bg-card) border border-(--text-primary)/10 max-w-[220px] truncate">
              <FileText className="w-3 h-3 text-(--text-muted) shrink-0" />
              <span className="truncate">{fileName}</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-(--bg-card) border border-(--text-primary)/10 text-(--text-primary)">
            <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{auditedFor}</span>
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-(--bg-card) border border-(--text-primary)/10 text-xs font-mono font-bold text-(--text-primary)">
          <Clock className="w-3 h-3 text-(--text-muted)" />
          <span>{mins}:{secs}</span>
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-(--text-primary)">{stageLabel}</span>
          <span className="font-mono text-(--text-muted)">{clampedPct}%</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-(--text-primary)/10 overflow-hidden">
          <div
            className="h-full bg-emerald-600 dark:bg-emerald-400 transition-all duration-300"
            style={{ width: `${clampedPct}%` }}
          />
        </div>
        {detail && <p className="text-[11px] text-(--text-muted)">{detail}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
        {PIPELINE_STEPS.map((step, idx) => {
          const isDone = idx < activeIdx || stage === "COMPLETED";
          const isCurrent = idx === activeIdx && stage !== "COMPLETED";
          return (
            <div
              key={step.key}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] border ${
                isCurrent
                  ? "border-emerald-500/35 bg-emerald-500/10 text-(--text-primary) font-semibold"
                  : isDone
                  ? "border-(--text-primary)/10 bg-(--bg-card) text-(--text-primary)"
                  : "border-transparent text-(--text-muted)/70"
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : isCurrent ? (
                <Loader2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 animate-spin shrink-0" />
              ) : (
                <span className="w-3.5 h-3.5 rounded-full border border-current/30 shrink-0" />
              )}
              <span className="truncate">{isBn ? step.bn : step.en}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
