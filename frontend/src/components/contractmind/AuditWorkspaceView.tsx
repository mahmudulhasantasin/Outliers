"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  FileText,
  Loader2,
  MoreHorizontal,
  Printer,
  Share2,
  Shield,
  ShieldCheck,
  Square,
  Volume2,
} from "lucide-react";
import {
  ContractAuditResult,
  ContractClause,
  createContractShareLink,
  downloadRedlineDocx,
  requestLawyerVerification,
  synthesizeVoiceSpeech,
} from "@/lib/apiServices";
import { getToken } from "@/lib/auth";
import { useAuth } from "@/context/AuthContext";
import { useNotification } from "@/context/NotificationContext";
import ReportDocument from "./report/ReportDocument";
import SourceDocumentPane from "./report/SourceDocumentPane";

interface AuditWorkspaceViewProps {
  result: ContractAuditResult;
  isBn: boolean;
  backLabel?: string;
  onBack?: () => void;
  readOnly?: boolean;
  isGuestPreview?: boolean;
  onRequireAuth?: () => void;
}

export default function AuditWorkspaceView({
  result,
  isBn,
  backLabel,
  onBack,
  readOnly = false,
  isGuestPreview = false,
  onRequireAuth,
}: AuditWorkspaceViewProps) {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const { toast } = useNotification();
  const isLawyerViewer = String(user?.role || "").toLowerCase() === "lawyer";

  const [sourceOpen, setSourceOpen] = useState(false);
  const [activeSourcePage, setActiveSourcePage] = useState<number>(1);
  const [highlightQuote, setHighlightQuote] = useState<string | null>(null);

  const [isDownloadingRedline, setIsDownloadingRedline] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchedLawyerName, setDispatchedLawyerName] = useState<string | null>(
    result.lawyer_name || null
  );
  const [hitlStatusOverride, setHitlStatusOverride] = useState<string | null>(null);

  const [isSharing, setIsSharing] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const toolsRef = useRef<HTMLDivElement | null>(null);

  // Audio Brief state
  const [audioState, setAudioState] = useState<"idle" | "loading" | "playing">("idle");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    if (toolsOpen) {
      document.addEventListener("mousedown", handleOutside);
    }
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [toolsOpen]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const sourcePages = useMemo(() => result.source_pages || [], [result.source_pages]);
  const hasSourcePages = sourcePages.length > 0;
  const effectiveHitlStatus = hitlStatusOverride || result.hitl_status || "NOT_REQUESTED";

  // Report memorandum language matches the contract document's language (full Bangla -> full Bangla, English -> English)
  const reportIsBn = useMemo(() => {
    const sample = [
      ...(sourcePages.slice(0, 2).map((p) => p.text || "")),
      ...(result.clauses || []).slice(0, 5).map((c) => c.original_text || ""),
      result.party_a || "",
      result.party_b || "",
    ].join(" ");
    const bnCount = (sample.match(/[\u0980-\u09FF]/g) || []).length;
    const enCount = (sample.match(/[A-Za-z]/g) || []).length;
    const total = bnCount + enCount;
    if (total >= 20) {
      if (bnCount >= 30 && (bnCount / total >= 0.25 || bnCount > enCount)) return true;
      if (enCount >= 40 && bnCount < enCount * 0.2) return false;
    }
    const metaLang = String(result.audit_metadata?.language || "").toLowerCase();
    if (metaLang === "bn") return true;
    if (metaLang === "en") return false;
    return isBn;
  }, [sourcePages, result.clauses, result.party_a, result.party_b, result.audit_metadata?.language, isBn]);

  const handleOpenSourcePage = (pageNum: number, quote?: string) => {
    if (!hasSourcePages) return;
    setActiveSourcePage(pageNum || 1);
    setHighlightQuote(quote || null);
    setSourceOpen(true);
  };

  const handleDownloadReport = () => {
    window.print();
  };

  const handleDownloadRedlineDocx = async () => {
    if (isGuestPreview || !getToken()) {
      onRequireAuth?.();
      return;
    }
    setIsDownloadingRedline(true);
    try {
      const blob = await downloadRedlineDocx(result.contract_id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Redlined_Contract_${result.contract_id}.docx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : null;
      toast.error(
        msg ||
          (isBn ? "রেডলাইন DOCX ডাউনলোড করতে সমস্যা হয়েছে।" : "Failed to download redlined DOCX.")
      );
    } finally {
      setIsDownloadingRedline(false);
    }
  };

  const handleShareLink = async () => {
    if (isGuestPreview || !getToken()) {
      onRequireAuth?.();
      return;
    }
    setIsSharing(true);
    try {
      const res = await createContractShareLink(result.contract_id, 168);
      const fullUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}${res.share_path}`
          : res.share_path;
      await navigator.clipboard.writeText(fullUrl);
      setShareCopied(true);
      toast.success(
        isBn
          ? "৭ দিনের জন্য রিড-অনলি ভেরিফিকেশন লিংক কপি হয়েছে।"
          : "Read-only 7-day verification link copied."
      );
      setTimeout(() => setShareCopied(false), 2500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : null;
      toast.error(msg || (isBn ? "শেয়ার লিংক তৈরি করা যায়নি।" : "Could not create share link."));
    } finally {
      setIsSharing(false);
    }
  };

  const handleToggleAudioBrief = async () => {
    if (audioState === "playing") {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setAudioState("idle");
      return;
    }

    const exec = result.executive_decision || {};
    const topIssues = (exec.top_issues || []).slice(0, 3).join(". ");
    const briefText = [
      result.title || "Contract Audit",
      exec.bottom_line || result.executive_summary || "",
      topIssues ? (isBn ? `প্রধান ঝুঁকিসমূহ: ${topIssues}` : `Priority risks: ${topIssues}`) : "",
    ]
      .filter(Boolean)
      .join(". ")
      .slice(0, 1400);

    if (!briefText.trim()) return;

    if (!getToken() || isGuestPreview) {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const utter = new SpeechSynthesisUtterance(briefText);
        utter.lang = isBn ? "bn-BD" : "en-US";
        utter.onend = () => setAudioState("idle");
        utter.onerror = () => setAudioState("idle");
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
        setAudioState("playing");
      }
      return;
    }

    setAudioState("loading");
    try {
      const blob = await synthesizeVoiceSpeech({
        text: briefText,
        language: isBn ? "bn" : "en",
      });
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      const url = URL.createObjectURL(blob);
      audioUrlRef.current = url;
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => setAudioState("idle");
      audio.onerror = () => setAudioState("idle");
      await audio.play();
      setAudioState("playing");
    } catch {
      setAudioState("idle");
      toast.error(isBn ? "অডিও সারাংশ চালানো যায়নি।" : "Could not play audio brief.");
    }
  };

  const handleOpenInCopilot = (finding?: ContractClause) => {
    if (isGuestPreview || !getToken()) {
      onRequireAuth?.();
      return;
    }
    if (typeof window !== "undefined") {
      sessionStorage.setItem(
        "active_audit_contract",
        JSON.stringify({
          contractId: result.contract_id,
          title: result.title || "Audited Contract",
          overallRisk: result.overall_risk || "MODERATE",
          riskScore: result.risk_score || 50,
          summary: result.executive_summary || "",
          clauses: result.clauses || [],
          focusFinding: finding
            ? {
                finding_id: finding.finding_id,
                clause_number: finding.clause_number,
                clause_title: finding.clause_title || finding.title,
                issue_headline: finding.issue_headline,
                statute_reference: finding.statute_reference,
                original_text: finding.original_text,
                proposed_safe_redline: finding.proposed_safe_redline,
              }
            : null,
        })
      );
    }
    router.push("/copilot?source=contract_audit");
  };

  const handleSendToAdvocate = async () => {
    if (isGuestPreview || !getToken()) {
      onRequireAuth?.();
      return;
    }
    setIsDispatching(true);
    try {
      const res = await requestLawyerVerification(result.contract_id);
      setDispatchedLawyerName(res.assigned_lawyer_name || null);
      setHitlStatusOverride("QUEUED_FOR_LAWYER");
      await refreshUser();
      toast.success(
        isBn
          ? "চুক্তিপত্রটি আইনজীবী যাচাইয়ের জন্য পাঠানো হয়েছে।"
          : "Contract dispatched for enrolled advocate review."
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : null;
      toast.error(
        msg ||
          (isBn ? "যাচাইয়ের অনুরোধ পাঠানো যায়নি।" : "Failed to submit verification request.")
      );
    } finally {
      setIsDispatching(false);
    }
  };

  return (
    <div
      className={`mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24 print:pt-0 print:px-0 print:max-w-none print:bg-white ${
        sourceOpen && hasSourcePages ? "max-w-[1440px]" : "max-w-5xl"
      }`}
    >
      {/* Sticky Top Action Bar — Clear Hierarchy: Primary Deliverables + Secondary Tools */}
      <div className="sticky top-2 z-20 mb-6 rounded-2xl border border-(--text-primary)/12 bg-(--bg-card)/95 backdrop-blur-md px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shadow-xs print:hidden">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack || (() => router.push("/archive"))}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-(--text-muted) hover:text-(--text-primary) px-2 py-1 rounded-lg hover:bg-(--bg-surface) transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{backLabel || (isBn ? "ফিরে যান" : "Back")}</span>
          </button>

          {result.pii_redactions_count && result.pii_redactions_count > 0 ? (
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="w-3 h-3 shrink-0" />
              <span>
                {isBn
                  ? `${result.pii_redactions_count}টি PII সুরক্ষিত`
                  : `${result.pii_redactions_count} PII masked`}
              </span>
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          {hasSourcePages && (
            <button
              type="button"
              onClick={() => setSourceOpen((v) => !v)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                sourceOpen
                  ? "border-(--text-primary) bg-(--accent-solid) text-(--accent-contrast)"
                  : "border-(--text-primary)/12 text-(--text-primary) hover:bg-(--bg-surface)"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{isBn ? "মূল দলিল" : "Source Text"}</span>
            </button>
          )}

          {!readOnly && (
            <>
              <button
                type="button"
                onClick={handleDownloadRedlineDocx}
                disabled={isDownloadingRedline}
                className="px-3.5 py-1.5 rounded-xl border border-emerald-600/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-500/20 flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                {isDownloadingRedline ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FileText className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                )}
                <span>{isBn ? "রেডলাইন (.docx)" : "Redline (.docx)"}</span>
              </button>

              {effectiveHitlStatus === "NOT_REQUESTED" && !dispatchedLawyerName && !isLawyerViewer && (
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById("advocate-signoff");
                    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                    else handleSendToAdvocate();
                  }}
                  className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-(--accent-solid) text-(--accent-contrast) text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{isBn ? "লইয়ার ভেরিফাই" : "Verify by Lawyer"}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleOpenInCopilot()}
                className="px-3 py-1.5 rounded-xl border border-(--text-primary)/12 text-(--text-primary) hover:bg-(--bg-surface) text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Bot className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isBn ? "কোপাইলট" : "Copilot"}</span>
              </button>
            </>
          )}

          {/* Overflow Utility Menu: Audio Brief, Share Link, Print/PDF */}
          <div className="relative" ref={toolsRef}>
            <button
              type="button"
              onClick={() => setToolsOpen((v) => !v)}
              aria-expanded={toolsOpen}
              aria-label={isBn ? "আরও অপশন" : "More export & audio tools"}
              className="px-2.5 py-1.5 rounded-xl border border-(--text-primary)/12 text-xs font-medium text-(--text-primary) hover:bg-(--bg-surface) flex items-center gap-1 transition-colors cursor-pointer"
            >
              {audioState === "playing" ? (
                <Square className="w-3.5 h-3.5 text-rose-600" />
              ) : (
                <MoreHorizontal className="w-4 h-4" />
              )}
              <span className="hidden lg:inline">{isBn ? "টুলস" : "Tools"}</span>
            </button>

            {toolsOpen && (
              <div className="absolute right-0 mt-1.5 w-48 rounded-xl border border-(--text-primary)/12 bg-(--bg-card) shadow-lg py-1 z-30">
                <button
                  type="button"
                  onClick={() => {
                    handleToggleAudioBrief();
                    setToolsOpen(false);
                  }}
                  disabled={audioState === "loading"}
                  className="w-full px-3.5 py-2 text-left text-xs text-(--text-primary) hover:bg-(--bg-surface) flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {audioState === "loading" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : audioState === "playing" ? (
                    <Square className="w-3.5 h-3.5 text-rose-600" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-(--text-muted)" />
                  )}
                  <span>
                    {audioState === "playing"
                      ? isBn
                        ? "অডিও থামান"
                        : "Stop Audio Brief"
                      : isBn
                      ? "সারাংশ শুনুন"
                      : "Listen Audio Brief"}
                  </span>
                </button>

                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => {
                      handleShareLink();
                      setToolsOpen(false);
                    }}
                    disabled={isSharing}
                    className="w-full px-3.5 py-2 text-left text-xs text-(--text-primary) hover:bg-(--bg-surface) flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {shareCopied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Share2 className="w-3.5 h-3.5 text-(--text-muted)" />
                    )}
                    <span>
                      {shareCopied
                        ? isBn
                          ? "লিংক কপি হয়েছে"
                          : "Link Copied"
                        : isBn
                        ? "৭-দিনের শেয়ার লিংক"
                        : "Copy 7-Day Share Link"}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setToolsOpen(false);
                    handleDownloadReport();
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs text-(--text-primary) hover:bg-(--bg-surface) flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-(--text-muted)" />
                  <span>{isBn ? "প্রিন্ট / PDF সেভ" : "Print / Save PDF"}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Split-Pane Layout */}
      <div
        className={
          sourceOpen && hasSourcePages
            ? "grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_430px] gap-6 items-start"
            : ""
        }
      >
        <div className="min-w-0 space-y-6">
          <ReportDocument
            result={result}
            isBn={reportIsBn}
            onDiscussInCopilot={!readOnly ? handleOpenInCopilot : undefined}
            onOpenSourcePage={hasSourcePages ? handleOpenSourcePage : undefined}
          />

          {!readOnly && (isLawyerViewer ? effectiveHitlStatus !== "NOT_REQUESTED" : true) && (
            <div
              id="advocate-signoff"
              className="p-4 sm:p-6 rounded-2xl border border-(--text-primary)/12 bg-(--bg-card) shadow-xs scroll-mt-24 print:hidden"
            >
              {!dispatchedLawyerName && effectiveHitlStatus === "NOT_REQUESTED" ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-amber-500" />
                      <h3 className="text-sm sm:text-base font-serif font-bold text-(--text-primary)">
                        {isBn ? "আইনজীবী যাচাইকরণ ও অনুমোদন" : "Advocate Verification & Sign-Off"}
                      </h3>
                    </div>
                    <p className="text-xs text-(--text-muted) max-w-xl leading-relaxed">
                      {isBn
                        ? "বাংলাদেশের নিবন্ধিত আইনজীবীর মাধ্যমে এই অডিট ও সংশোধিত ধারাগুলো যাচাই করান।"
                        : "Dispatch this agreement and audit findings to an enrolled Bangladesh advocate for formal review."}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 flex-wrap">
                    <button
                      type="button"
                      onClick={handleSendToAdvocate}
                      disabled={isDispatching}
                      className="px-5 py-2.5 rounded-xl text-xs font-bold bg-(--accent-solid) text-(--accent-contrast) hover:opacity-90 flex items-center gap-2 transition-opacity cursor-pointer shadow-xs disabled:opacity-50"
                    >
                      {isDispatching ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>{isBn ? "আইনজীবী নির্বাচন হচ্ছে..." : "Assigning Lawyer..."}</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          <span>{isBn ? "লইয়ার দ্বারা ভেরিফাই করুন" : "Verify by Lawyer"}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-emerald-700 dark:text-emerald-400">
                        {effectiveHitlStatus === "COMPLETED"
                          ? isBn ? "আইনজীবী কর্তৃক যাচাইকৃত" : "Advocate Verification Completed"
                          : isBn ? "চুক্তিপত্রটি আইনজীবী যাচাইকরণের জন্য পাঠানো হয়েছে" : "Verification Request Submitted"}
                      </h3>
                      {(dispatchedLawyerName || result.lawyer_name) && (
                        <p className="text-xs text-(--text-primary) mt-1 font-semibold">
                          {dispatchedLawyerName || result.lawyer_name}
                        </p>
                      )}
                      {effectiveHitlStatus === "COMPLETED" && result.lawyer_notes && (
                        <p className="text-xs text-(--text-primary) mt-2 p-2.5 rounded-xl bg-(--bg-surface) border border-(--text-primary)/10 italic">
                          &ldquo;{result.lawyer_notes}&rdquo;
                        </p>
                      )}
                      {effectiveHitlStatus === "COMPLETED" && (result.lawyer_signature || result.lawyer_verified_at) && (
                        <p className="text-[11px] font-mono text-(--text-muted) mt-1.5">
                          {result.lawyer_signature ? `Seal: ${result.lawyer_signature}` : ""}
                          {result.lawyer_signature && result.lawyer_verified_at ? " · " : ""}
                          {result.lawyer_verified_at
                            ? `Verified: ${new Date(result.lawyer_verified_at).toLocaleString()}`
                            : ""}
                        </p>
                      )}
                      <p className="text-xs text-(--text-muted) mt-0.5">
                        {isBn
                          ? "আইনজীবীর পর্যালোচনার অগ্রগতি আর্কাইভ পেজে দেখতে পারবেন।"
                          : "Track live advocate review progress from your Contract Archive."}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => router.push(isLawyerViewer ? "/lawyer/archive" : "/archive")}
                    className="px-4 py-2 rounded-xl border border-(--text-primary)/15 text-xs font-semibold text-(--text-primary) hover:bg-(--text-primary)/5 cursor-pointer shrink-0"
                  >
                    {isBn ? "আর্কাইভে দেখুন →" : "View in Archive →"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {sourceOpen && hasSourcePages && (
          <SourceDocumentPane
            pages={sourcePages}
            activePage={activeSourcePage}
            onChangePage={setActiveSourcePage}
            highlightQuote={highlightQuote}
            onClose={() => setSourceOpen(false)}
            isBn={reportIsBn}
            supportingDocuments={result.supporting_documents}
          />
        )}
      </div>
    </div>
  );
}
