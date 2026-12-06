"use client";

import React, { useState } from "react";
import { AlertCircle, ChevronDown, ChevronUp, RotateCcw, X } from "lucide-react";
import { StructuredAuditError } from "./auditErrorUtils";

interface AuditErrorPanelProps {
  error: StructuredAuditError;
  isBn: boolean;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export default function AuditErrorPanel({
  error,
  isBn,
  onRetry,
  onDismiss,
}: AuditErrorPanelProps) {
  const [showDiagnostics, setShowDiagnostics] = useState(false);

  const title = isBn ? error.titleBn : error.titleEn;
  const summary = isBn ? error.summaryBn : error.summaryEn;
  const steps = isBn ? error.nextStepsBn : error.nextStepsEn;

  return (
    <div
      role="alert"
      className="rounded-[10px] border border-(--cm-danger-border) bg-(--cm-danger-soft) p-4 sm:p-5 text-(--cm-text)"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-(--cm-surface) border border-(--cm-danger-border) flex items-center justify-center shrink-0 mt-0.5">
            <AlertCircle className="w-4 h-4 text-(--cm-danger)" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-(--cm-text)">{title}</h3>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-(--cm-surface) border border-(--cm-danger-border) text-(--cm-danger)">
                {error.code}
                {error.httpStatus ? ` · ${error.httpStatus}` : ""}
              </span>
            </div>
            <p className="text-xs sm:text-[13px] text-(--cm-text-secondary) mt-1 leading-relaxed">
              {summary}
            </p>
          </div>
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label={isBn ? "বন্ধ করুন" : "Dismiss error"}
            className="p-1 rounded-md text-(--cm-text-secondary) hover:text-(--cm-text) hover:bg-(--cm-surface) transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Next Steps */}
      <div className="mt-3.5 pl-11 space-y-2">
        <div className="text-[11px] font-medium uppercase tracking-wider text-(--cm-text-secondary)">
          {isBn ? "পরবর্তী করণীয়" : "What you can do next"}
        </div>
        <ul className="space-y-1 text-xs text-(--cm-text) list-disc pl-4">
          {steps.map((step, idx) => (
            <li key={idx} className="leading-relaxed">
              {step}
            </li>
          ))}
        </ul>

        {/* Action & Diagnostic Toggle Row */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {error.canRetry && onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-(--cm-primary) text-(--accent-contrast) text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isBn ? "পুনরায় চেষ্টা করুন" : "Retry Audit"}</span>
              </button>
            )}
          </div>

          {error.technicalDetails && (
            <button
              type="button"
              aria-expanded={showDiagnostics}
              onClick={() => setShowDiagnostics((v) => !v)}
              className="inline-flex items-center gap-1 text-[11px] font-mono text-(--cm-text-secondary) hover:text-(--cm-text) transition-colors cursor-pointer"
            >
              <span>
                {isBn ? "ডায়াগনস্টিক বিবরণ" : "Technical diagnostics"}
              </span>
              {showDiagnostics ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>

        {showDiagnostics && error.technicalDetails && (
          <div className="mt-2 rounded-lg border border-(--cm-border) bg-(--cm-surface) p-3 text-[11px] font-mono text-(--cm-text-secondary) space-y-1">
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] uppercase tracking-wider text-(--cm-text-secondary)">
              <span>CODE: {error.code}</span>
              {error.httpStatus !== undefined && <span>STATUS: {error.httpStatus}</span>}
              {error.stage && <span>STAGE: {error.stage}</span>}
            </div>
            <div className="text-(--cm-text) break-words leading-relaxed pt-1 border-t border-(--cm-border)">
              {error.technicalDetails}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
