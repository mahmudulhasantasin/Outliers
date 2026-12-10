"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  FileCode2,
  FileText,
  Loader2,
  Printer,
  ShieldCheck,
  Upload,
} from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import ReportDocument from "@/components/contractmind/report/ReportDocument";
import SourceDocumentPane from "@/components/contractmind/report/SourceDocumentPane";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useNotification } from "@/context/NotificationContext";
import {
  ActiveTask,
  ContractAuditResult,
  downloadRedlineDocx,
  getActiveTasks,
  getContractDetail,
  getContractDownloadUrl,
  submitReview,
  uploadLawyerProof,
} from "@/lib/apiServices";

type EditableClause = {
  clause_number: string;
  clause_title: string;
  risk_level: string;
  statute_reference?: string;
  original_text?: string;
  legal_explanation?: string;
  proposed_safe_redline?: string;
  [key: string]: unknown;
};

function normalizeRiskLevel(raw?: string): string {
  const s = String(raw || "").toUpperCase();
  if (s === "CRITICAL" || s === "HIGH" || s === "HIGH RISK") return "HIGH";
  if (s === "MODERATE" || s === "MEDIUM" || s === "REVIEW NEEDED") return "MODERATE";
  if (s === "LOW" || s === "COMPLIANT") return "LOW";
  return s || "MODERATE";
}

function AutoResizeTextarea({
  value,
  onChange,
  placeholder,
  minRows = 2,
  className = "",
}: {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  minRows?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLTextAreaElement>(null);

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={minRows}
      className={`w-full text-sm leading-relaxed p-3.5 rounded-xl bg-(--bg-surface) border border-(--text-primary)/12 text-(--text-primary) placeholder:text-(--text-muted) outline-none focus:border-(--text-primary)/35 focus:ring-1 focus:ring-(--text-primary)/20 transition-colors resize-none overflow-hidden ${className}`}
    />
  );
}

export default function DedicatedLawyerReviewPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { language } = useLanguage();
  const { toast } = useNotification();
  const isBn = language === "bn";

  const userRole = String(user?.role || "").toUpperCase();
  const verificationStatus = String(user?.lawyerProfile?.verificationStatus || "").toLowerCase();
  const isAuthorizedLawyer = Boolean(
    user && (userRole === "ADMIN" || (userRole === "LAWYER" && verificationStatus === "verified"))
  );

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (userRole !== "LAWYER" && userRole !== "ADMIN") {
      router.replace("/dashboard");
      return;
    }
    if (userRole === "LAWYER" && verificationStatus !== "verified") {
      router.replace("/pending");
    }
  }, [authLoading, user, userRole, verificationStatus, router]);

  const contractId = String(params?.id || "");
  const [task, setTask] = useState<ActiveTask | null>(null);
  const [detail, setDetail] = useState<ContractAuditResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"report" | "edit" | "signoff">("report");
  const [sourceOpen, setSourceOpen] = useState(false);
  const [activePage, setActivePage] = useState(1);
  const [highlightQuote, setHighlightQuote] = useState<string | null>(null);

  const [editableClauses, setEditableClauses] = useState<EditableClause[]>([]);
  const [advocateNotes, setAdvocateNotes] = useState("");
  const [sealMethod, setSealMethod] = useState<"digital" | "physical">("digital");
  const [signaturePath, setSignaturePath] = useState("");
  const [signedPdfPath, setSignedPdfPath] = useState("");
  const [isUploadingSign, setIsUploadingSign] = useState(false);
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sealedOk, setSealedOk] = useState(false);
  const [isDownloadingRedline, setIsDownloadingRedline] = useState(false);

  useEffect(() => {
    if (!contractId || authLoading || !isAuthorizedLawyer) return;
    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([getContractDetail(contractId), getActiveTasks()])
      .then(([memoDetail, tasks]) => {
        if (!active) return;
        setDetail(memoDetail);
        const matchedTask =
          tasks.find(
            (t) =>
              String(t.contract_id) === contractId || String(t.memo_id) === String(memoDetail.memo_id)
          ) || null;
        setTask(matchedTask);
        if (memoDetail.hitl_status === "COMPLETED") {
          setSealedOk(true);
          if (memoDetail.lawyer_notes) setAdvocateNotes(memoDetail.lawyer_notes);
          if (memoDetail.lawyer_signature) setSignaturePath(memoDetail.lawyer_signature);
        }

        const initialClauses: EditableClause[] = (memoDetail.clauses || []).map((c) => ({
          ...c,
          clause_number: String(c.clause_number || ""),
          clause_title: String(c.clause_title || c.title || "Clause"),
          risk_level: normalizeRiskLevel(c.risk_level),
          statute_reference: c.statute_reference ?? undefined,
          original_text: c.original_text,
          legal_explanation: c.legal_explanation ?? undefined,
          proposed_safe_redline: c.proposed_safe_redline ?? undefined,
        }));

        if (typeof window !== "undefined") {
          const draftRaw = localStorage.getItem(`lawyer_review_draft_${contractId}`);
          if (draftRaw) {
            try {
              const parsed = JSON.parse(draftRaw);
              if (Array.isArray(parsed.clauses) && parsed.clauses.length > 0) {
                setEditableClauses(parsed.clauses);
              } else {
                setEditableClauses(initialClauses);
              }
              if (typeof parsed.notes === "string") setAdvocateNotes(parsed.notes);
              return;
            } catch {
              // ignore corrupt draft
            }
          }
        }
        setEditableClauses(initialClauses);
      })
      .catch((err: any) => {
        if (active) {
          setError(
            err?.message ||
              (isBn ? "রিভিউ টাস্ক লোড করা যায়নি।" : "Could not load contract review task.")
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [contractId, isBn]);

  const sourcePages = detail?.source_pages || [];
  const hasSourcePages = sourcePages.length > 0;

  const handleOpenSourcePage = (pageNum: number, quote?: string) => {
    if (!hasSourcePages) return;
    setActivePage(pageNum || 1);
    setHighlightQuote(quote || null);
    setSourceOpen(true);
  };

  const handleClauseChange = (idx: number, field: string, val: string) => {
    setEditableClauses((prev) =>
      prev.map((c, i) => {
        if (i !== idx) return c;
        if (field !== "risk_level") return { ...c, [field]: val };
        const isLow = val === "LOW";
        const nextStatus = isLow
          ? "FULLY_COMPLIANT"
          : c.statutory_status === "FULLY_COMPLIANT"
          ? "COMMERCIAL_ISSUE"
          : c.statutory_status;
        return {
          ...c,
          risk_level: val,
          is_compliant: isLow,
          statutory_status: nextStatus,
        };
      })
    );
  };

  const handleSaveDraft = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem(
        `lawyer_review_draft_${contractId}`,
        JSON.stringify({
          clauses: editableClauses,
          notes: advocateNotes,
          saved_at: new Date().toISOString(),
        })
      );
      toast.success(isBn ? "খসড়া সংরক্ষিত হয়েছে।" : "Draft saved locally.");
    }
  };

  const handleUploadProof = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: "sign" | "pdf"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (kind === "sign") setIsUploadingSign(true);
    else setIsUploadingPdf(true);
    try {
      const res = await uploadLawyerProof(file);
      if (kind === "sign") setSignaturePath(res.file_path);
      else setSignedPdfPath(res.file_path);
      toast.success(isBn ? "ফাইল আপলোড হয়েছে।" : "Proof uploaded.");
    } catch (err: any) {
      toast.error(err?.message || (isBn ? "আপলোড ব্যর্থ হয়েছে।" : "Upload failed."));
    } finally {
      if (kind === "sign") setIsUploadingSign(false);
      else setIsUploadingPdf(false);
    }
  };

  const handleSubmitSeal = async () => {
    const memoId = task?.memo_id ?? detail?.memo_id;
    if (!memoId) {
      toast.error(isBn ? "মেমো আইডি পাওয়া যায়নি।" : "Missing memo ID for submission.");
      return;
    }
    if (sealMethod === "physical" && (!signaturePath || !signedPdfPath)) {
      toast.warning(
        isBn
          ? "ফিজিক্যাল মোডে স্বাক্ষর ও সাইনড পিডিএফ আপলোড করুন অথবা ডিজিটাল সিল ব্যবহার করুন।"
          : "Upload signature & signed PDF, or choose 1-Click Digital Bar Seal."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await submitReview(memoId, {
        notes:
          advocateNotes ||
          (isBn
            ? "সংবিধিবদ্ধ অডিট ও আইনজীবী সিলমোহর সম্পন্ন।"
            : "Statutory audit review and advocate seal verified."),
        lawyer_notes:
          advocateNotes ||
          (isBn
            ? "সংবিধিবদ্ধ অডিট ও আইনজীবী সিলমোহর সম্পন্ন।"
            : "Statutory audit review and advocate seal verified."),
        verified: true,
        updated_clauses: editableClauses,
        signature_url:
          signaturePath || `digital_seal_${user?.id || "advocate"}_${Date.now()}`,
        signed_pdf_url: signedPdfPath || task?.file_path || "",
      });
      if (typeof window !== "undefined") {
        localStorage.removeItem(`lawyer_review_draft_${contractId}`);
      }
      setSealedOk(true);
      toast.success(
        isBn
          ? "রিভিউ অনুমোদিত ও ক্লায়েন্টের কাছে ডেলিভারি সম্পন্ন হয়েছে।"
          : "Review sealed & delivered to client."
      );
    } catch (err: any) {
      toast.error(err?.message || (isBn ? "সাবমিট ব্যর্থ হয়েছে।" : "Failed to submit review."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenOriginal = async () => {
    try {
      const res = await getContractDownloadUrl(contractId, true);
      if (res.download_url) window.open(res.download_url, "_blank");
    } catch {
      toast.info(isBn ? "উৎস টেক্সট ভিউ ব্যবহার করুন।" : "Use the Source Text pane to inspect content.");
    }
  };

  const handleDownloadRedline = async () => {
    setIsDownloadingRedline(true);
    try {
      const blob = await downloadRedlineDocx(contractId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Redlined_Agreement_${contractId}.docx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error(isBn ? "রেডলাইন DOCX ডাউনলোড করা যায়নি।" : "Could not download DOCX.");
    } finally {
      setIsDownloadingRedline(false);
    }
  };

  if (authLoading || !isAuthorizedLawyer) {
    return (
      <AppShell>
        <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3 text-xs text-(--text-muted)">
          <Loader2 className="w-6 h-6 animate-spin text-(--text-primary)" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="w-full min-h-screen font-sans pb-24">
        {loading ? (
          <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3 text-xs text-(--text-muted)">
            <Loader2 className="w-6 h-6 animate-spin text-(--text-primary)" />
            <span>{isBn ? "রিভিউ ওয়ার্কস্পেস লোড হচ্ছে..." : "Loading advocate review workspace..."}</span>
          </div>
        ) : error || !detail ? (
          <div className="max-w-lg mx-auto mt-20 p-6 rounded-2xl border border-rose-500/25 bg-(--bg-card) text-center space-y-3">
            <AlertTriangle className="w-7 h-7 text-rose-500 mx-auto" />
            <h1 className="text-base font-serif font-bold text-(--text-primary)">
              {isBn ? "রিভিউ লোড করা যায়নি" : "Review Unavailable"}
            </h1>
            <p className="text-xs text-(--text-muted)">{error}</p>
            <button
              type="button"
              onClick={() => router.push("/pending")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-(--accent-solid) text-(--accent-contrast) text-xs font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isBn ? "কিউ-তে ফিরুন" : "Back to Queue"}</span>
            </button>
          </div>
        ) : (
          <div
            className={`mx-auto px-4 sm:px-6 pt-4 sm:pt-6 ${
              sourceOpen && hasSourcePages ? "max-w-[1440px]" : "max-w-5xl"
            }`}
          >
            {/* Sticky Review Header */}
            <div className="sticky top-2 z-20 mb-6 rounded-2xl border border-(--text-primary)/12 bg-(--bg-card)/95 backdrop-blur-md px-4 py-3 space-y-3 shadow-xs print:hidden">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => router.push("/pending")}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-(--text-muted) hover:text-(--text-primary) px-2 py-1 rounded-lg hover:bg-(--bg-surface) cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{isBn ? "রিভিউ কিউ" : "Queue"}</span>
                  </button>
                  <div className="min-w-0">
                    <h1 className="text-sm sm:text-base font-serif font-bold text-(--text-primary) truncate">
                      {detail.title}
                    </h1>
                    <div className="flex items-center gap-2 text-[11px] font-mono text-(--text-muted)">
                      <span>Contract #{detail.contract_id}</span>
                      {task?.payout_bdt ? <span>· ৳{task.payout_bdt}</span> : null}
                      {task?.hours_left !== undefined ? (
                        <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                          <Clock className="w-3 h-3" />
                          {task.hours_left}h left
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {hasSourcePages && (
                    <button
                      type="button"
                      onClick={() => setSourceOpen((v) => !v)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                        sourceOpen
                          ? "border-(--text-primary) bg-(--accent-solid) text-(--accent-contrast)"
                          : "border-(--text-primary)/12 text-(--text-primary) hover:bg-(--bg-surface)"
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{isBn ? "মূল দলিল" : "Source Text"}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleOpenOriginal}
                    className="px-3 py-1.5 rounded-xl border border-(--text-primary)/12 text-xs font-medium text-(--text-primary) hover:bg-(--bg-surface) cursor-pointer"
                  >
                    {isBn ? "মূল ফাইল" : "Original File"}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadRedline}
                    disabled={isDownloadingRedline}
                    className="px-3 py-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{isBn ? "রেডলাইন (.docx)" : "Redline (.docx)"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3 py-1.5 rounded-xl border border-(--text-primary)/12 text-xs font-medium text-(--text-muted) hover:text-(--text-primary) flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{isBn ? "প্রিন্ট" : "Print"}</span>
                  </button>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-(--text-primary)/8">
                <div className="flex items-center gap-1 bg-(--bg-surface) p-1 rounded-xl border border-(--text-primary)/10 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setActiveTab("report")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg cursor-pointer ${
                      activeTab === "report"
                        ? "bg-(--accent-solid) text-(--accent-contrast)"
                        : "text-(--text-muted) hover:text-(--text-primary)"
                    }`}
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    <span>{isBn ? "অডিট মেমো" : "Audit Memorandum"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("edit")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg cursor-pointer ${
                      activeTab === "edit"
                        ? "bg-(--accent-solid) text-(--accent-contrast)"
                        : "text-(--text-muted) hover:text-(--text-primary)"
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isBn ? "ধারা সম্পাদনা" : "Edit Clauses"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("signoff")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg cursor-pointer ${
                      activeTab === "signoff"
                        ? "bg-(--accent-solid) text-(--accent-contrast)"
                        : "text-(--text-muted) hover:text-(--text-primary)"
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{isBn ? "সিলমোহর ও জমা" : "Seal & Submit"}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="px-3 py-1.5 rounded-xl border border-(--text-primary)/12 text-xs font-semibold text-(--text-primary) hover:bg-(--bg-surface) cursor-pointer"
                >
                  {isBn ? "খসড়া সংরক্ষণ" : "Save Draft"}
                </button>
              </div>
            </div>

            <div
              className={
                sourceOpen && hasSourcePages
                  ? "grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_430px] gap-6 items-start"
                  : ""
              }
            >
              <div className="min-w-0">
                {activeTab === "report" && (
                  <ReportDocument
                    result={detail}
                    isBn={isBn}
                    onOpenSourcePage={hasSourcePages ? handleOpenSourcePage : undefined}
                  />
                )}

                {activeTab === "edit" && (
                  <div className="space-y-4">
                    {editableClauses.map((clause, idx) => (
                      <div
                        key={idx}
                        className="p-5 rounded-2xl border border-(--text-primary)/12 bg-(--bg-card) space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="font-bold text-sm text-(--text-primary)">
                            {clause.clause_number || `§ ${idx + 1}`} · {clause.clause_title}
                          </span>
                          <select
                            value={clause.risk_level}
                            onChange={(e) => handleClauseChange(idx, "risk_level", e.target.value)}
                            className="text-xs px-2.5 py-1 rounded-lg bg-(--bg-surface) border border-(--text-primary)/15 font-semibold text-(--text-primary)"
                          >
                            <option value="HIGH">HIGH</option>
                            <option value="MODERATE">MODERATE</option>
                            <option value="LOW">LOW</option>
                          </select>
                        </div>

                        {clause.original_text && (
                          <blockquote className="pl-3 py-1.5 border-l-2 border-(--text-primary)/25 text-xs italic text-(--text-muted)">
                            &ldquo;{clause.original_text}&rdquo;
                          </blockquote>
                        )}

                        <div>
                          <label className="text-xs font-medium text-(--text-muted) block mb-1.5">
                            {isBn ? "আইনি ব্যাখ্যা" : "Legal Explanation"}
                          </label>
                          <AutoResizeTextarea
                            value={clause.legal_explanation || ""}
                            onChange={(e) =>
                              handleClauseChange(idx, "legal_explanation", e.target.value)
                            }
                            minRows={2}
                          />
                        </div>

                        <div>
                          <label className="text-xs font-medium text-(--text-muted) block mb-1.5">
                            {isBn ? "সংশোধিত প্রস্তাবিত ধারা" : "Proposed Safe Redline"}
                          </label>
                          <AutoResizeTextarea
                            value={clause.proposed_safe_redline || ""}
                            onChange={(e) =>
                              handleClauseChange(idx, "proposed_safe_redline", e.target.value)
                            }
                            minRows={2}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === "signoff" && (
                  <div className="max-w-2xl mx-auto rounded-2xl border border-(--text-primary)/12 bg-(--bg-card) p-6 space-y-5">
                    <div className="p-4 rounded-xl bg-(--bg-surface) border border-(--text-primary)/10 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-(--text-primary)">
                          {user?.name || "Enrolled Advocate"}
                        </p>
                        <p className="text-xs font-mono text-(--text-muted)">
                          Bar Council: {user?.lawyerProfile?.barCouncilNo || "Verified Member"}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                        Verified Advocate
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setSealMethod("digital")}
                        className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                          sealMethod === "digital"
                            ? "border-emerald-500 bg-emerald-500/10"
                            : "border-(--text-primary)/10 bg-(--bg-surface)"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-bold text-xs text-(--text-primary)">
                          <BadgeCheck className="w-4 h-4 text-emerald-600" />
                          <span>{isBn ? "১-ক্লিক ডিজিটাল সিল" : "1-Click Digital Bar Seal"}</span>
                        </div>
                        <p className="text-[11px] text-(--text-muted) mt-1">
                          {isBn
                            ? "স্বয়ংক্রিয়ভাবে বার কাউন্সিল সিল ও রেফারেন্স যুক্ত হবে।"
                            : "Stamps verified Bar digital seal & timestamp."}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSealMethod("physical")}
                        className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                          sealMethod === "physical"
                            ? "border-emerald-500 bg-emerald-500/10"
                            : "border-(--text-primary)/10 bg-(--bg-surface)"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-bold text-xs text-(--text-primary)">
                          <Upload className="w-4 h-4 text-(--text-primary)" />
                          <span>{isBn ? "স্বাক্ষরিত পিডিএফ আপলোড" : "Upload Signed Proof"}</span>
                        </div>
                        <p className="text-[11px] text-(--text-muted) mt-1">
                          {isBn
                            ? "স্বাক্ষর ও সিলসহ স্ক্যানকৃত PDF আপলোড করুন।"
                            : "Attach scanned signature image & signed PDF."}
                        </p>
                      </button>
                    </div>

                    {sealMethod === "physical" && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-(--bg-surface) border border-(--text-primary)/10 text-xs">
                        <label className="space-y-1.5 block">
                          <span className="font-semibold text-(--text-primary) block">
                            {isBn ? "স্বাক্ষরের ছবি" : "Signature Image"}
                          </span>
                          <input
                            type="file"
                            accept=".png,.jpg,.jpeg"
                            onChange={(e) => handleUploadProof(e, "sign")}
                            className="text-xs w-full"
                          />
                          {isUploadingSign && <span className="text-[10px]">Uploading...</span>}
                          {signaturePath && (
                            <span className="text-[10px] text-emerald-600 block truncate">
                              Uploaded: {signaturePath}
                            </span>
                          )}
                        </label>
                        <label className="space-y-1.5 block">
                          <span className="font-semibold text-(--text-primary) block">
                            {isBn ? "সাইনড PDF" : "Signed PDF"}
                          </span>
                          <input
                            type="file"
                            accept=".pdf"
                            onChange={(e) => handleUploadProof(e, "pdf")}
                            className="text-xs w-full"
                          />
                          {isUploadingPdf && <span className="text-[10px]">Uploading...</span>}
                          {signedPdfPath && (
                            <span className="text-[10px] text-emerald-600 block truncate">
                              Uploaded: {signedPdfPath}
                            </span>
                          )}
                        </label>
                      </div>
                    )}

                    <div>
                      <label className="text-xs font-semibold text-(--text-primary) block mb-1.5">
                        {isBn ? "আইনজীবীর চূড়ান্ত পর্যবেক্ষণ / নোট" : "Advocate Review Notes"}
                      </label>
                      <AutoResizeTextarea
                        value={advocateNotes}
                        onChange={(e) => setAdvocateNotes(e.target.value)}
                        minRows={4}
                        placeholder={
                          isBn
                            ? "চুক্তির প্রধান সংশোধন ও আইনি পরামর্শ লিখুন..."
                            : "Summarize statutory verification notes and execution advice..."
                        }
                      />
                    </div>

                    {sealedOk ? (
                      <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{isBn ? "সফলভাবে জমা ও সিলমোহর সম্পন্ন!" : "Sealed & Submitted!"}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => router.push("/archive")}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          {isBn ? "আর্কাইভ দেখুন" : "View Archive"}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSubmitSeal}
                        disabled={isSubmitting || isUploadingSign || isUploadingPdf}
                        className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {isSubmitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Check className="w-4 h-4" />
                        )}
                        <span>
                          {isBn ? "অনুমোদন ও সিলমোহর জমা দিন" : "Approve, Seal & Deliver to Client"}
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {sourceOpen && hasSourcePages && (
                <SourceDocumentPane
                  pages={sourcePages}
                  activePage={activePage}
                  onChangePage={setActivePage}
                  highlightQuote={highlightQuote}
                  onClose={() => setSourceOpen(false)}
                  isBn={isBn}
                  supportingDocuments={detail.supporting_documents}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
