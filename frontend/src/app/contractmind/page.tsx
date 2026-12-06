"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import AuditWorkspaceView from "@/components/contractmind/AuditWorkspaceView";
import AuditProgressStepper from "@/components/contractmind/report/AuditProgressStepper";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useNotification } from "@/context/NotificationContext";
import { CONTRACT_AUDITS, ContractAudit } from "@/data/contractAudits";
import { SAMPLE_CONTRACTS, SampleContract } from "@/data/sampleContracts";
import { getToken } from "@/lib/auth";
import {
  ContractAuditResult,
  ContractClause,
  ContractJobStatus,
  DealPreferences,
  monitorContractJob,
  uploadContract,
  uploadContractAsync,
} from "@/lib/apiServices";
import {
  AlertTriangle,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Lock,
  Scale,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Upload,
} from "lucide-react";

function buildSampleAuditResult(
  sample: SampleContract,
  audit: ContractAudit,
  prefs: DealPreferences,
  auditedFor: string,
  isBn: boolean
): ContractAuditResult {
  const mappedClauses = audit.clauses.map((c, idx) => {
    const sev =
      c.riskLevel === "COMPLIANT"
        ? "COMPLIANT"
        : c.riskLevel === "MEDIUM"
        ? "MODERATE"
        : c.riskLevel;
    const isComp = sev === "COMPLIANT";
    return {
      finding_id: isComp ? "" : `F-${String(idx + 1).padStart(2, "0")}`,
      clause_number: `Clause ${c.clauseNumber}`,
      clause_title: isBn ? c.titleBn : c.titleEn,
      page_number: 1,
      risk_level: sev as ContractClause["risk_level"],
      priority: sev === "HIGH" ? "MUST_FIX" : sev === "MODERATE" ? "SHOULD_FIX" : "NONE",
      confidence: "HIGH",
      original_text: c.originalText,
      is_quote_grounded: true,
      statute_reference: (isBn ? c.statuteCitationBn : c.statuteCitationEn) || "Commercial Standard",
      issue_headline: isBn ? c.issueSummaryBn : c.issueSummaryEn,
      legal_explanation: isBn ? c.detailedAnalysisBn : c.detailedAnalysisEn,
      proposed_safe_redline: isComp
        ? ""
        : (isBn ? c.redlineSuggestionBn : c.redlineSuggestionEn) || "",
      is_compliant: isComp,
      is_statute_verified: Boolean(c.statutoryReferenceId),
      verification_status: c.statutoryReferenceId ? "VERIFIED" : "COMMERCIAL_STANDARD",
    };
  });

  if (prefs.governing_law === "BANGLADESH" && !/bangladesh/i.test(sample.sampleText)) {
    mappedClauses.push({
      finding_id: `F-${String(mappedClauses.length + 1).padStart(2, "0")}`,
      clause_number: "Clause 1",
      clause_title: isBn ? "প্রযোজ্য আইন (প্রেফারেন্স)" : "Governing Law (Preference)",
      page_number: 1,
      risk_level: "HIGH",
      priority: "MUST_FIX",
      confidence: "HIGH",
      original_text: sample.sampleText.slice(0, 180),
      is_quote_grounded: true,
      statute_reference: "Internal Playbook PREF-LAW-01",
      issue_headline: isBn
        ? "বাংলাদেশ আইন ও ঢাকা সালিস ধারা স্পষ্ট করা প্রয়োজন"
        : "Confirm Bangladesh governing law and Dhaka dispute venue per preference",
      legal_explanation: isBn
        ? "আপনার ডিল প্রেফারেন্স অনুযায়ী চুক্তিতে স্পষ্টভাবে বাংলাদেশ আইন ও ঢাকা সালিস উল্লেখ থাকা উচিত।"
        : "Your selected deal preference requires explicit Bangladesh governing law and Dhaka seat.",
      proposed_safe_redline:
        "This Agreement shall be governed by the laws of Bangladesh, with disputes resolved by arbitration seated in Dhaka.",
      is_compliant: false,
      is_statute_verified: true,
      verification_status: "PLAYBOOK_RULE",
    });
  }

  return {
    contract_id: sample.id,
    title: isBn ? sample.titleBn : sample.titleEn,
    overall_risk: audit.stats.highRiskCount > 0 ? "HIGH" : "MODERATE",
    risk_grade: audit.stats.highRiskCount > 0 ? "HIGH" : "MODERATE",
    risk_score: audit.riskScore,
    executive_summary: isBn ? audit.summaryBn : audit.summaryEn,
    executive_decision: {
      decision: audit.stats.highRiskCount >= 2 ? "DO_NOT_SIGN" : "SIGN_WITH_AMENDMENTS",
      bottom_line: isBn ? audit.summaryBn : audit.summaryEn,
      top_issues: mappedClauses
        .filter((c) => !c.is_compliant)
        .slice(0, 3)
        .map((c) => `${c.clause_number}: ${c.issue_headline}`),
    },
    counts: {
      high_risk: audit.stats.highRiskCount,
      review_needed: audit.stats.mediumRiskCount,
      compliant: audit.stats.compliantCount,
    },
    clauses: mappedClauses,
    domain_name: isBn ? sample.categoryBn : sample.categoryEn,
    party_a: isBn ? sample.parties.firstPartyBn : sample.parties.firstPartyEn,
    party_b: isBn ? sample.parties.secondPartyBn : sample.parties.secondPartyEn,
    audited_for: auditedFor,
    hitl_status: "NOT_REQUESTED",
    source_pages: [{ page_number: 1, text: sample.sampleText }],
    audit_metadata: {
      engine_version: "3.0.0",
      total_parsed_clauses: mappedClauses.length,
      verified_citations_count: mappedClauses.filter((c) => c.is_statute_verified).length,
      language: isBn ? "bn" : "en",
    },
  };
}

export default function ContractMindPage() {
  const router = useRouter();
  const { language } = useLanguage();
  const { user, refreshUser } = useAuth();
  const { toast } = useNotification();
  const isBn = language === "bn";

  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [auditedFor, setAuditedFor] = useState<"CLIENT" | "VENDOR" | "NEUTRAL">("CLIENT");
  const [showPrefs, setShowPrefs] = useState(false);
  const [dealPrefs, setDealPrefs] = useState<DealPreferences>({
    payment_days: null,
    ip_ownership: "",
    liability_cap: "",
    termination_notice_days: null,
    governing_law: "",
  });

  const [auditPhase, setAuditPhase] = useState<
    "IDLE" | "UPLOADING" | "PROCESSING" | "COMPLETED" | "FAILED"
  >("IDLE");
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [uploadPct, setUploadPct] = useState(0);
  const [isSyncFallback, setIsSyncFallback] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [uploadFileName, setUploadFileName] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [jobProgress, setJobProgress] = useState<ContractJobStatus>({
    job_id: "",
    status: "PROCESSING",
    stage: "EXTRACTING_TEXT",
    stage_label: "",
    progress_pct: 0,
    detail: "",
  });

  const isRunVisible = auditPhase !== "IDLE";
  const isActivelyRunning = auditPhase === "UPLOADING" || auditPhase === "PROCESSING";

  // Backward-compatible inline view for ?id= or interactive guest sample preview
  const [inlineResult, setInlineResult] = useState<ContractAuditResult | null>(null);
  const [isGuestPreview, setIsGuestPreview] = useState(false);

  const userRole = String(user?.role || "").toUpperCase();
  const entStatus = String(user?.enterpriseProfile?.verificationStatus || "").toLowerCase();
  const isPendingEnterpriseAdmin =
    Boolean(user?.enterpriseProfile && !user?.enterpriseProfile?.isTeamMember && entStatus !== "verified") ||
    entStatus === "pending" ||
    entStatus === "pending_approval";
  const isPendingLawyer = user?.lawyerProfile?.verificationStatus === "pending" || userRole === "LAWYER";
  const isPendingMember =
    (userRole === "ENTERPRISE_MEMBER" || user?.enterpriseProfile?.isTeamMember) &&
    ((user as { member_approval_status?: string } | null)?.member_approval_status === "PENDING" ||
      user?.enterpriseProfile?.memberApprovalStatus === "PENDING");

  useEffect(() => {
    if (!user) return;
    if (isPendingEnterpriseAdmin) router.replace("/enterprise/pending");
    else if (isPendingLawyer) router.replace("/lawyer/pending");
    else if (isPendingMember) router.replace("/enterprise/member");
  }, [user, isPendingEnterpriseAdmin, isPendingLawyer, isPendingMember, router]);

  useEffect(() => {
    if (!isActivelyRunning) {
      if (auditPhase === "IDLE") setElapsedSeconds(0);
      return;
    }
    const timer = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [isActivelyRunning, auditPhase]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get("id");
    if (!idParam) return;

    if (CONTRACT_AUDITS[idParam]) {
      const sample = SAMPLE_CONTRACTS.find((s) => s.id === idParam) || SAMPLE_CONTRACTS[0];
      setIsGuestPreview(true);
      setInlineResult(
        buildSampleAuditResult(sample, CONTRACT_AUDITS[idParam], dealPrefs, auditedFor, isBn)
      );
      return;
    }

    if (!isNaN(Number(idParam))) {
      router.replace(`/audit/${idParam}`);
    }
  }, [router]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const activePrefsCount = [
    dealPrefs.payment_days,
    dealPrefs.ip_ownership,
    dealPrefs.liability_cap,
    dealPrefs.termination_notice_days,
    dealPrefs.governing_law,
  ].filter(Boolean).length;

  const processFile = async (file: File) => {
    if (!file) return;
    setUploadError(null);

    if (!getToken()) {
      toast.info(
        isBn
          ? "চুক্তি অডিট করতে সাইন ইন করুন।"
          : "Please sign in to audit contracts."
      );
      router.push("/login?redirect=/contractmind");
      return;
    }

    const isSupported = /\.(pdf|docx|doc|png|jpe?g|txt)$/i.test(file.name);
    if (!isSupported) {
      setUploadError(
        isBn
          ? "ফাইল ফরম্যাট সমর্থিত নয়। সমর্থিত: .pdf, .docx, .doc, .png, .jpg, .txt"
          : "Unsupported file format. Allowed: .pdf, .docx, .doc, .png, .jpg, .txt."
      );
      return;
    }

    if (file.size === 0) {
      setUploadError(
        isBn ? "নির্বাচিত ফাইলটি খালি।" : "The selected file is empty (0 bytes)."
      );
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setUploadError(
        isBn
          ? "ফাইলটি সর্বোচ্চ ২০ মেগাবাইট সীমা অতিক্রম করেছে।"
          : "File exceeds the 20 MB maximum size limit."
      );
      return;
    }

    setActiveFile(file);
    setUploadFileName(file.name);
    setUploadPct(0);
    setIsSyncFallback(false);
    setElapsedSeconds(0);
    setAuditPhase("UPLOADING");
    setJobProgress({
      job_id: "",
      status: "PROCESSING",
      stage: "EXTRACTING_TEXT",
      stage_label: "",
      progress_pct: 0,
      detail: file.name,
    });

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      let result: ContractAuditResult;
      try {
        const job = await uploadContractAsync(
          file,
          undefined,
          auditedFor,
          true,
          language as "en" | "bn",
          dealPrefs,
          undefined,
          controller.signal,
          (pct) => setUploadPct(pct)
        );
        setAuditPhase("PROCESSING");
        setJobProgress(job);
        result = await monitorContractJob(
          job.job_id,
          (st) => {
            setJobProgress(st);
          },
          controller.signal
        );
      } catch (asyncErr: unknown) {
        const statusCode = (asyncErr as { status?: number } | null)?.status;
        if (statusCode === 404 || statusCode === 405) {
          setIsSyncFallback(true);
          setUploadPct(0);
          result = await uploadContract(
            file,
            undefined,
            auditedFor,
            true,
            language as "en" | "bn",
            dealPrefs,
            undefined,
            controller.signal,
            (pct) => {
              setUploadPct(pct);
              if (pct >= 100) {
                setAuditPhase("PROCESSING");
              }
            }
          );
        } else {
          throw asyncErr;
        }
      }

      if (typeof window !== "undefined") {
        try {
          sessionStorage.setItem(
            `cm_audit_prefetch_${result.contract_id}`,
            JSON.stringify(result)
          );
        } catch {
          /* ignore storage quota limits */
        }
      }

      if (refreshUser) refreshUser().catch(() => {});
      setAuditPhase("COMPLETED");
      router.push(`/audit/${result.contract_id}`);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        setAuditPhase("IDLE");
        return;
      }
      const msg = err instanceof Error ? err.message : "Upload failed.";
      setUploadError(msg);
      setAuditPhase("FAILED");
    }
  };

  if (inlineResult) {
    return (
      <AppShell>
        <div className="w-full min-h-screen font-sans">
          {isGuestPreview && (
            <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 print:hidden">
              <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-(--text-primary)">
                  {isBn
                    ? "ইন্টারেক্টিভ স্যাম্পল প্রিভিউ — নিজস্ব চুক্তি আপলোড বা লইয়ার রিভিউয়ের জন্য সাইন ইন করুন।"
                    : "Interactive Sample Preview — Sign in to audit your own files, download DOCX, or request lawyer verification."}
                </span>
                <button
                  type="button"
                  onClick={() => router.push("/login?redirect=/contractmind")}
                  className="px-3 py-1 rounded-lg bg-(--accent-solid) text-(--accent-contrast) font-semibold cursor-pointer"
                >
                  {isBn ? "সাইন ইন করুন" : "Sign In"}
                </button>
              </div>
            </div>
          )}

          <AuditWorkspaceView
            result={inlineResult}
            isBn={isBn}
            isGuestPreview={isGuestPreview}
            backLabel={isBn ? "নতুন অডিট" : "New Audit"}
            onBack={() => {
              setInlineResult(null);
              setIsGuestPreview(false);
              router.replace("/contractmind");
            }}
            onRequireAuth={() => router.push("/login?redirect=/contractmind")}
          />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="w-full min-h-screen pb-28 font-sans">
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.doc,.png,.jpg,.jpeg,.txt"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) processFile(f);
            e.target.value = "";
          }}
        />

        <div
          className={`mx-auto pt-4 sm:pt-14 px-4 flex flex-col items-center text-center transition-all ${
            isRunVisible ? "max-w-3xl" : "max-w-3xl"
          }`}
        >
          <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight mb-2 text-(--text-primary)">
            {isBn ? "কন্ট্রাক্টমাইন্ড" : "ContractMind"}
          </h1>
          <p className="text-xs sm:text-sm text-(--text-muted) max-w-lg mx-auto leading-relaxed mb-7">
            {isBn
              ? "চুক্তিপত্র আপলোড করে বাংলাদেশ আইনের আলোকে প্রমাণভিত্তিক ঝুঁকি অডিট ও নিরাপদ রেডলাইন প্রস্তুত করুন।"
              : "Upload agreements to surface statutory risks, cross-document conflicts, and verified redlines under Bangladesh law."}
          </p>

          {isRunVisible ? (
            /* Focus Mode Locked Context Bar */
            <div className="w-full max-w-3xl mb-4 px-4 py-2 rounded-2xl bg-(--bg-surface) border border-(--text-primary)/10 flex flex-wrap items-center justify-between gap-2 text-xs text-(--text-muted)">
              <div className="flex flex-wrap items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="font-semibold text-(--text-primary)">
                  {auditedFor === "VENDOR"
                    ? isBn
                      ? "ভেন্ডর সুরক্ষা"
                      : "Protect Vendor"
                    : auditedFor === "NEUTRAL"
                    ? isBn
                      ? "নিরপেক্ষ পর্যালোচনা"
                      : "Neutral Review"
                    : isBn
                    ? "ক্লায়েন্ট সুরক্ষা"
                    : "Protect Client"}
                </span>
                <span>·</span>
                <span>{isBn ? "বাংলাদেশ আইন" : "Bangladesh Law"}</span>
                <span>·</span>
                <span>
                  {activePrefsCount > 0
                    ? isBn
                      ? `${activePrefsCount}টি কাস্টম রুল`
                      : `${activePrefsCount} custom rule${activePrefsCount === 1 ? "" : "s"}`
                    : isBn
                    ? "স্ট্যান্ডার্ড রুল"
                    : "Standard rules"}
                </span>
              </div>
              <span className="text-[11px] font-mono">
                {isBn ? "কনফিগারেশন লকড" : "Locked for run"}
              </span>
            </div>
          ) : (
            <>
              {/* Perspective Selector */}
              <div className="w-full max-w-xl mb-3 p-1.5 rounded-2xl bg-(--bg-surface) border border-(--text-primary)/10 shadow-2xs flex items-center justify-between gap-2">
                <span className="hidden sm:flex text-xs font-semibold text-(--text-primary) px-2 items-center gap-1.5 shrink-0">
                  <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{isBn ? "পার্সপেক্টিভ:" : "Perspective:"}</span>
                </span>
                <div className="grid grid-cols-3 w-full sm:w-auto sm:flex items-center gap-1">
                  {[
                    { key: "CLIENT", icon: Shield, en: "Protect Client", bn: "ক্লায়েন্ট" },
                    { key: "VENDOR", icon: Briefcase, en: "Protect Vendor", bn: "ভেন্ডর" },
                    { key: "NEUTRAL", icon: Scale, en: "Neutral", bn: "নিরপেক্ষ" },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = auditedFor === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setAuditedFor(opt.key as "CLIENT" | "VENDOR" | "NEUTRAL")}
                        className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          active
                            ? "bg-(--accent-solid) text-(--accent-contrast) font-bold shadow-2xs"
                            : "text-(--text-muted) hover:text-(--text-primary)"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{isBn ? opt.bn : opt.en}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Collapsible 5-Rule Quick Deal Preferences */}
              <div className="w-full max-w-xl mb-4 rounded-2xl border border-(--text-primary)/10 bg-(--bg-card) overflow-hidden text-left">
                <button
                  type="button"
                  onClick={() => setShowPrefs((v) => !v)}
                  className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-(--text-primary) hover:bg-(--bg-surface)/60 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-(--text-muted)" />
                    <span>
                      {isBn
                        ? "কুইক ডিল প্রেফারেন্স (৫টি রুল)"
                        : "Quick Deal Preferences (5 Rules)"}
                    </span>
                    {activePrefsCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono text-[10px]">
                        {activePrefsCount} active
                      </span>
                    )}
                  </div>
                  {showPrefs ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {showPrefs && (
                  <div className="px-4 pb-4 pt-2 border-t border-(--text-primary)/8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <label className="space-y-1 block">
                      <span className="text-[11px] font-medium text-(--text-muted)">
                        {isBn ? "সর্বোচ্চ পেমেন্ট সময়" : "Max Payment Window"}
                      </span>
                      <select
                        value={dealPrefs.payment_days ?? ""}
                        onChange={(e) =>
                          setDealPrefs((p) => ({
                            ...p,
                            payment_days: e.target.value ? Number(e.target.value) : null,
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-(--bg-surface) border border-(--text-primary)/12 text-(--text-primary)"
                      >
                        <option value="">{isBn ? "ডিফল্ট" : "Default"}</option>
                        <option value="15">Net 15 Days</option>
                        <option value="30">Net 30 Days</option>
                        <option value="45">Net 45 Days</option>
                      </select>
                    </label>

                    <label className="space-y-1 block">
                      <span className="text-[11px] font-medium text-(--text-muted)">
                        {isBn ? "মেধাস্বত্ব (IP)" : "IP Ownership"}
                      </span>
                      <select
                        value={dealPrefs.ip_ownership || ""}
                        onChange={(e) =>
                          setDealPrefs((p) => ({
                            ...p,
                            ip_ownership: e.target.value as NonNullable<DealPreferences["ip_ownership"]>,
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-(--bg-surface) border border-(--text-primary)/12 text-(--text-primary)"
                      >
                        <option value="">{isBn ? "ডিফল্ট" : "Default"}</option>
                        <option value="CLIENT_ON_PAYMENT">Client Upon Full Payment</option>
                        <option value="CLIENT_FULL">Client Full Work-for-Hire</option>
                        <option value="VENDOR_LICENSE">Vendor Retains + License</option>
                      </select>
                    </label>

                    <label className="space-y-1 block">
                      <span className="text-[11px] font-medium text-(--text-muted)">
                        {isBn ? "দায়বদ্ধতা সীমা" : "Liability Cap"}
                      </span>
                      <select
                        value={dealPrefs.liability_cap || ""}
                        onChange={(e) =>
                          setDealPrefs((p) => ({
                            ...p,
                            liability_cap: e.target.value as NonNullable<DealPreferences["liability_cap"]>,
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-(--bg-surface) border border-(--text-primary)/12 text-(--text-primary)"
                      >
                        <option value="">{isBn ? "ডিফল্ট" : "Default"}</option>
                        <option value="FEE_CAPPED">Cap at 12-Month Fees</option>
                      </select>
                    </label>

                    <label className="space-y-1 block">
                      <span className="text-[11px] font-medium text-(--text-muted)">
                        {isBn ? "চুক্তি বাতিল নোটিশ" : "Termination Notice"}
                      </span>
                      <select
                        value={dealPrefs.termination_notice_days ?? ""}
                        onChange={(e) =>
                          setDealPrefs((p) => ({
                            ...p,
                            termination_notice_days: e.target.value ? Number(e.target.value) : null,
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-(--bg-surface) border border-(--text-primary)/12 text-(--text-primary)"
                      >
                        <option value="">{isBn ? "ডিফল্ট" : "Default"}</option>
                        <option value="15">15 Days Mutual Notice</option>
                        <option value="30">30 Days Mutual Notice</option>
                        <option value="60">60 Days Mutual Notice</option>
                      </select>
                    </label>

                    <label className="sm:col-span-2 space-y-1 block">
                      <span className="text-[11px] font-medium text-(--text-muted)">
                        {isBn ? "প্রযোজ্য আইন ও অধিক্ষেত্র" : "Governing Law"}
                      </span>
                      <select
                        value={dealPrefs.governing_law || ""}
                        onChange={(e) =>
                          setDealPrefs((p) => ({
                            ...p,
                            governing_law: e.target.value as NonNullable<DealPreferences["governing_law"]>,
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-(--bg-surface) border border-(--text-primary)/12 text-(--text-primary)"
                      >
                        <option value="">{isBn ? "ডিফল্ট" : "Default"}</option>
                        <option value="BANGLADESH">Require Bangladesh Law & Dhaka Seat</option>
                      </select>
                    </label>
                  </div>
                )}
              </div>

              {/* PII Shield Status (Truthful copy without fake static hash badge) */}
              <div className="w-full max-w-xl flex items-center justify-between px-1 mb-2.5 text-[11px] text-(--text-muted)">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    {isBn
                      ? "রিভার্সিবল PII সুরক্ষা (ফোন, NID ও ইমেইল বিশ্লেষণের আগে মাস্ক হয়)"
                      : "Phone, NID & email masked before AI inference"}
                  </span>
                </div>
              </div>
            </>
          )}

          {/* Primary Dropzone / Split Scan Execution Card */}
          <div
            role={isRunVisible ? undefined : "button"}
            tabIndex={isRunVisible ? undefined : 0}
            aria-label={
              isRunVisible
                ? undefined
                : isBn
                ? "চুক্তির ফাইল আপলোড করুন"
                : "Upload contract file for audit"
            }
            onKeyDown={(e) => {
              if (!isRunVisible && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              if (!isRunVisible) setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              if (!isRunVisible && e.dataTransfer.files?.[0]) {
                processFile(e.dataTransfer.files[0]);
              }
            }}
            onClick={() => {
              if (!isRunVisible) fileInputRef.current?.click();
            }}
            className={`rounded-3xl flex flex-col items-center justify-center bg-(--bg-surface) border shadow-2xs transition-all mb-4 ${
              isRunVisible
                ? "w-full max-w-3xl p-5 sm:p-7 border-(--text-primary)/12 cursor-default"
                : isDragOver
                ? "w-full max-w-xl p-6 sm:p-12 border-emerald-600 dark:border-emerald-400 bg-emerald-500/[0.04] cursor-pointer"
                : "w-full max-w-xl p-6 sm:p-12 border-(--text-primary)/12 cursor-pointer hover:border-(--text-primary)/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--text-primary)/40"
            }`}
          >
            {isRunVisible ? (
              <AuditProgressStepper
                phase={auditPhase}
                uploadPct={uploadPct}
                stage={jobProgress.stage}
                stageLabel={jobProgress.stage_label}
                progressPct={jobProgress.progress_pct}
                detail={jobProgress.detail}
                elapsedSeconds={elapsedSeconds}
                file={activeFile}
                fileName={uploadFileName}
                fileSizeBytes={activeFile?.size}
                auditedFor={auditedFor}
                isBn={isBn}
                isSyncFallback={isSyncFallback}
                errorMessage={uploadError}
                onRetry={() => {
                  if (activeFile) processFile(activeFile);
                }}
                onChooseAnother={() => {
                  abortRef.current?.abort();
                  setAuditPhase("IDLE");
                  setUploadError(null);
                  setActiveFile(null);
                  fileInputRef.current?.click();
                }}
                onCancel={() => {
                  abortRef.current?.abort();
                  setAuditPhase("IDLE");
                  setUploadError(null);
                }}
              />
            ) : (
              <>
                {uploadError && (
                  <div
                    role="alert"
                    onClick={(e) => e.stopPropagation()}
                    className="w-full mb-5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-700 dark:text-rose-300 flex items-start gap-2.5 text-left"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div className="flex-1 text-xs leading-relaxed">
                      <p className="font-semibold">{uploadError}</p>
                    </div>
                  </div>
                )}
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 bg-(--bg-card) text-(--text-primary) border border-(--text-primary)/10 shadow-2xs">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-base font-semibold mb-1 text-(--text-primary)">
                  {isBn
                    ? "চুক্তির ফাইল এখানে ড্রপ করুন অথবা ব্রাউজ করুন"
                    : "Drop contract PDF or DOCX here, or browse"}
                </p>
                <p className="text-xs text-(--text-muted)">
                  {isBn
                    ? "সমর্থিত: .PDF, .DOCX, .DOC, .TXT, .PNG, .JPG (সর্বোচ্চ ২০ MB)"
                    : "Supported: .PDF, .DOCX, .DOC, .TXT, .PNG, .JPG (Max 20MB)"}
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="mt-5 px-5 py-2.5 rounded-full bg-(--accent-solid) text-(--accent-contrast) text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {isBn ? "ফাইল নির্বাচন করুন" : "Browse Files"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
