"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  FilePlus2,
  FileText,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

const MAX_FILE_BYTES = 20 * 1024 * 1024;
const ALLOWED_EXT_REGEX = /\.(pdf|docx|doc|png|jpe?g|txt)$/i;

interface DocumentDropzonePanelProps {
  selectedFile: File | null;
  supportingFiles: File[];
  isBn: boolean;
  isSignedIn: boolean;
  creditBalance?: number | null;
  onSelectPrimaryFile: (file: File) => void;
  onClearPrimaryFile: () => void;
  onAddSupportingFiles: (files: File[]) => void;
  onRemoveSupportingFile: (index: number) => void;
  onValidationError: (message: string) => void;
  onStartAudit: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileExt(name: string): string {
  const parts = name.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : "FILE";
}

export default function DocumentDropzonePanel({
  selectedFile,
  supportingFiles,
  isBn,
  isSignedIn,
  creditBalance,
  onSelectPrimaryFile,
  onClearPrimaryFile,
  onAddSupportingFiles,
  onRemoveSupportingFile,
  onValidationError,
  onStartAudit,
}: DocumentDropzonePanelProps) {
  const primaryInputRef = useRef<HTMLInputElement>(null);
  const supportingInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [txtSnippet, setTxtSnippet] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!selectedFile || !selectedFile.name.toLowerCase().endsWith(".txt")) {
      setTxtSnippet(null);
      return;
    }
    selectedFile
      .slice(0, 800)
      .text()
      .then((content) => {
        if (!active) return;
        const clean = content.replace(/\s+/g, " ").trim().slice(0, 260);
        setTxtSnippet(clean ? `${clean}${content.length > 260 ? "..." : ""}` : null);
      })
      .catch(() => {
        if (active) setTxtSnippet(null);
      });
    return () => {
      active = false;
    };
  }, [selectedFile]);

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_EXT_REGEX.test(file.name)) {
      return isBn
        ? `অসমর্থিত ফাইল ফরম্যাট (${file.name})। সমর্থিত: .PDF, .DOCX, .DOC, .TXT, .PNG, .JPG`
        : `Unsupported file format (${file.name}). Allowed formats: .PDF, .DOCX, .DOC, .TXT, .PNG, .JPG.`;
    }
    if (file.size === 0) {
      return isBn
        ? `নির্বাচিত ফাইলটি খালি (${file.name})।`
        : `The selected file (${file.name}) appears to be empty (0 bytes).`;
    }
    if (file.size > MAX_FILE_BYTES) {
      return isBn
        ? `ফাইলটি (${formatBytes(file.size)}) সর্বোচ্চ ২০ মেগাবাইট সীমা অতিক্রম করেছে।`
        : `File "${file.name}" (${formatBytes(file.size)}) exceeds the 20 MB maximum size limit.`;
    }
    return null;
  };

  const handlePrimaryPicked = (file: File | undefined) => {
    if (!file) return;
    const err = validateFile(file);
    if (err) {
      onValidationError(err);
      return;
    }
    onSelectPrimaryFile(file);
  };

  const handleSupportingPicked = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const valid: File[] = [];
    for (const f of Array.from(files)) {
      const err = validateFile(f);
      if (err) {
        onValidationError(err);
        return;
      }
      valid.push(f);
    }
    onAddSupportingFiles(valid);
  };

  return (
    <section className="rounded-[10px] border border-(--cm-border) bg-(--cm-surface) overflow-hidden">
      <input
        ref={primaryInputRef}
        type="file"
        accept=".pdf,.docx,.doc,.png,.jpg,.jpeg,.txt"
        className="hidden"
        onChange={(e) => {
          handlePrimaryPicked(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <input
        ref={supportingInputRef}
        type="file"
        multiple
        accept=".pdf,.docx,.doc,.png,.jpg,.jpeg,.txt"
        className="hidden"
        onChange={(e) => {
          handleSupportingPicked(e.target.files);
          e.target.value = "";
        }}
      />

      {/* Section Top Bar */}
      <div className="px-4 sm:px-5 py-3 border-b border-(--cm-border) flex flex-wrap items-center justify-between gap-2 bg-(--cm-surface)">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-(--cm-text-secondary)">
            {isBn ? "ডকুমেন্ট ইনটেক" : "Document Intake"}
          </span>
          <span className="text-(--cm-border-strong)">·</span>
          <span className="text-xs text-(--cm-text-secondary)">
            {isBn ? "মূল চুক্তি ও সংযুক্তি" : "Primary agreement & schedules"}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-(--cm-accent)">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>{isBn ? "রিভার্সিবল PII সুরক্ষা সক্রিয়" : "Reversible PII Shield Active"}</span>
        </span>
      </div>

      {/* Main Upload / Staged Preview Surface */}
      <div className="p-4 sm:p-5">
        {!selectedFile ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handlePrimaryPicked(e.dataTransfer.files?.[0]);
            }}
            className={`rounded-[10px] border border-dashed p-6 sm:p-8 transition-colors ${
              isDragging
                ? "border-(--cm-accent) bg-(--cm-accent-soft)"
                : "border-(--cm-border-strong) bg-(--cm-surface-subtle)/65 hover:border-(--cm-primary)/50"
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex items-start gap-4">
                <div
                  className={`w-11 h-11 rounded-[10px] border flex items-center justify-center shrink-0 transition-colors ${
                    isDragging
                      ? "bg-(--cm-surface) border-(--cm-accent) text-(--cm-accent)"
                      : "bg-(--cm-surface) border-(--cm-border) text-(--cm-primary)"
                  }`}
                >
                  <UploadCloud className="w-5 h-5" />
                </div>

                <div className="space-y-1">
                  <h2 className="text-sm sm:text-[15px] font-semibold text-(--cm-text)">
                    {isBn
                      ? "চুক্তির ফাইল এখানে ড্রপ করুন, অথবা ব্রাউজ করুন"
                      : "Drop contract document here, or browse files"}
                  </h2>
                  <p className="text-xs text-(--cm-text-secondary) leading-relaxed">
                    {isBn
                      ? "বাংলাদেশের সংবিধিবদ্ধ আইন ও নির্ধারিত ডিল প্রেফারেন্সের ভিত্তিতে ধারা-ভিত্তিক অডিট।"
                      : "Clause-level statutory risk analysis under Bangladesh law with verified citation grounding."}
                  </p>
                  <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-(--cm-text-secondary)">
                    <span>.PDF · .DOCX · .DOC · .TXT · .PNG · .JPG</span>
                    <span className="text-(--cm-border-strong)">|</span>
                    <span>{isBn ? "সর্বোচ্চ ২০ MB" : "Max 20 MB"}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => primaryInputRef.current?.click()}
                className="px-4 py-2.5 rounded-lg bg-(--cm-primary) text-(--accent-contrast) text-xs font-semibold hover:opacity-92 transition-opacity shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-(--cm-accent)"
              >
                {isBn ? "ফাইল বাছাই করুন" : "Browse Document"}
              </button>
            </div>
          </div>
        ) : (
          /* Staged File Metadata Preview */
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handlePrimaryPicked(e.dataTransfer.files?.[0]);
            }}
            className={`rounded-[10px] border p-4 sm:p-5 transition-colors ${
              isDragging
                ? "border-(--cm-accent) bg-(--cm-accent-soft)"
                : "border-(--cm-border-strong) bg-(--cm-surface-subtle)/50"
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-lg bg-(--cm-surface) border border-(--cm-border) flex flex-col items-center justify-center shrink-0">
                  <span className="text-[10px] font-mono font-bold text-(--cm-primary)">
                    {getFileExt(selectedFile.name)}
                  </span>
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-(--cm-text) break-all">
                      {selectedFile.name}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-(--cm-success-soft) text-(--cm-success) border border-(--cm-success-border)">
                      {isBn ? "প্রস্তুত" : "READY"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-(--cm-text-secondary)">
                    <span>{formatBytes(selectedFile.size)}</span>
                    <span>·</span>
                    <span>
                      {selectedFile.type || `${getFileExt(selectedFile.name)} Document`}
                    </span>
                    <span>·</span>
                    <span>
                      {new Date(selectedFile.lastModified).toLocaleDateString(
                        isBn ? "bn-BD" : "en-US",
                        { month: "short", day: "numeric", year: "numeric" }
                      )}
                    </span>
                  </div>

                  {txtSnippet && (
                    <div className="mt-2.5 p-2.5 rounded-md border border-(--cm-border) bg-(--cm-surface) text-[11px] font-mono text-(--cm-text-secondary) leading-relaxed">
                      {txtSnippet}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => primaryInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-(--cm-border) bg-(--cm-surface) text-xs font-medium text-(--cm-text) hover:bg-(--cm-surface-subtle) transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-(--cm-text-secondary)" />
                  <span>{isBn ? "পরিবর্তন" : "Replace"}</span>
                </button>
                <button
                  type="button"
                  onClick={onClearPrimaryFile}
                  aria-label={isBn ? "ফাইল সরান" : "Remove file"}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-(--cm-border) bg-(--cm-surface) text-xs font-medium text-(--cm-text-secondary) hover:text-(--cm-danger) hover:border-(--cm-danger-border) transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isBn ? "সরান" : "Remove"}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Supporting Documents Strip (SOW / Addendum) */}
        <div className="mt-3.5 pt-3.5 border-t border-(--cm-border) flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => supportingInputRef.current?.click()}
              disabled={supportingFiles.length >= 3}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-(--cm-border) bg-(--cm-surface) text-xs font-medium text-(--cm-text) hover:bg-(--cm-surface-subtle) transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <FilePlus2 className="w-3.5 h-3.5 text-(--cm-accent)" />
              <span>
                {isBn
                  ? "সহায়ক নথি যুক্ত করুন (SOW / সংযোজনী)"
                  : "Attach Supporting Docs (SOW / Addendum)"}
              </span>
            </button>

            {supportingFiles.map((sf, idx) => (
              <span
                key={`${sf.name}-${idx}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-(--cm-surface-subtle) border border-(--cm-border) text-[11px] font-mono text-(--cm-text)"
              >
                <FileText className="w-3 h-3 text-(--cm-text-secondary) shrink-0" />
                <span className="max-w-[150px] truncate">{sf.name}</span>
                <span className="text-(--cm-text-secondary)">({formatBytes(sf.size)})</span>
                <button
                  type="button"
                  onClick={() => onRemoveSupportingFile(idx)}
                  aria-label={`Remove ${sf.name}`}
                  className="text-(--cm-text-secondary) hover:text-(--cm-danger) cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          <span className="text-[11px] font-mono text-(--cm-text-secondary) shrink-0">
            {supportingFiles.length}/3 {isBn ? "সংযুক্ত" : "schedules"}
          </span>
        </div>
      </div>

      {/* Integrated Action Footer */}
      <div className="px-4 sm:px-5 py-3 border-t border-(--cm-border) bg-(--cm-surface-subtle)/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-(--cm-text-secondary)">
          {!isSignedIn ? (
            <span>
              {isBn
                ? "নিজস্ব ফাইল অডিট করতে সাইন ইন প্রয়োজন। স্যাম্পল অডিট বিনামূল্যে দেখা যাবে।"
                : "Sign in required to run custom audits. Interactive sample audits cost 0 credits."}
            </span>
          ) : typeof creditBalance === "number" ? (
            <span>
              {isBn
                ? `বর্তমান ব্যালেন্স: ${creditBalance} ক্রেডিট · ক্রেডিট প্রয়োজন হবে ১টি`
                : `Available balance: ${creditBalance} credit${creditBalance === 1 ? "" : "s"} · 1 credit per full audit`}
            </span>
          ) : (
            <span>
              {isBn
                ? "স্ট্যান্ডার্ড ৭-ধাপের সংবিধিবদ্ধ অডিট পাইপলাইন"
                : "7-stage statutory audit with verbatim quote verification"}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onStartAudit}
          disabled={!selectedFile}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-(--cm-primary) text-(--accent-contrast) text-xs font-semibold hover:opacity-92 transition-opacity cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-(--cm-accent)"
        >
          <span>
            {isSignedIn
              ? isBn
                ? "চুক্তি অডিট শুরু করুন"
                : "Run Contract Audit"
              : isBn
              ? "সাইন ইন ও অডিট করুন"
              : "Sign In & Run Audit"}
          </span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
}
