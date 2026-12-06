"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  CheckCircle2,
  Coins,
  FileSearch,
  LogIn,
  Scale,
  ShieldCheck,
} from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import AuditWorkspaceView from "@/components/contractmind/AuditWorkspaceView";
import AuditProgressStepper from "@/components/contractmind/report/AuditProgressStepper";
import AuditErrorPanel from "@/components/contractmind/AuditErrorPanel";
import ContractPerspectiveControl, {
  AuditPerspective,
} from "@/components/contractmind/ContractPerspectiveControl";
import DealPreferencesPanel from "@/components/contractmind/DealPreferencesPanel";
import DocumentDropzonePanel from "@/components/contractmind/DocumentDropzonePanel";
import SampleAuditLibrary from "@/components/contractmind/SampleAuditLibrary";
import {
  classifyAuditError,
  StructuredAuditError,
} from "@/components/contractmind/auditErrorUtils";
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

function buildSampleAuditResult(
  sample: SampleContract,
  audit: ContractAudit,
  prefs: DealPreferences,
  auditedFor: string,
  isBn: boolean
): ContractAuditResult {
  const mappedClauses: ContractClause[] = audit.clauses.map((c, idx) => {
    const sev: ContractClause["risk_level"] =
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
      risk_level: sev,
      priority: sev === "HIGH" ? "MUST_FIX" : sev === "MODERATE" ? "SHOULD_FIX" : "NONE",
      confidence: "HIGH",
      original_text: c.originalText,
      is_quote_grounded: true,
      statute_reference:
        (isBn ? c.statuteCitationBn : c.statuteCitationEn) || "Commercial Standard",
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
      is_statute_verified: false,
      verification_status: "PLAYBOOK_RULE",
    });
  }

  return {
    contract_id: sample.id,
    title: isBn ? sample.titleBn : sample.titleEn,
    overall_risk: audit.riskScore >= 75 ? "HIGH" : "MODERATE",
    risk_score: audit.riskScore,
    risk_grade: isBn ? audit.riskGradeBn : audit.riskGradeEn,
    executive_summary: isBn ? audit.summaryBn : audit.summaryEn,
    executive_decision: {
      decision: audit.riskScore >= 75 ? "DO_NOT_SIGN" : "SIGN_WITH_AMENDMENTS",
      bottom_line: isBn ? audit.summaryBn : audit.summaryEn,
      top_issues: mappedClauses
        .filter((c) => !c.is_compliant)
        .slice(0, 3)
        .map((c) => `${c.clause_number}: ${c.issue_headline}`),
      exposure_summary: isBn
        ? "উচ্চ একতরফা দায়বদ্ধতা ঝুঁকি"
        : "Uncapped indemnity & unilateral penalty exposure",
    },
    audited_for: auditedFor,
    party_a: isBn ? sample.parties.firstPartyBn : sample.parties.firstPartyEn,
    party_b: isBn ? sample.parties.secondPartyBn : sample.parties.secondPartyEn,
    source_pages: [{ page_number: 1, text: sample.sampleText }],
    clauses: mappedClauses,
    missing_provisions: [],
  };
}

export default function ContractMindPage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const { language } = useLanguage();
  const { toast } = useNotification();
  const isBn = language === "bn";

  const abortRef = useRef<AbortController | null>(null);

  // Configuration State
  const [auditedFor, setAuditedFor] = useState<AuditPerspective>("CLIENT");
  const [dealPrefs, setDealPrefs] = useState<DealPreferences>({
    payment_days: null,
    ip_ownership: "",
    liability_cap: "",
    termination_notice_days: null,
    governing_law: "",
  });

  // Document Intake State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [supportingFiles, setSupportingFiles] = useState<File[]>([]);
  const [intakeError, setIntakeError] = useState<StructuredAuditError | null>(null);

  // Execution State
  const [executionOpen, setExecutionOpen] = useState(false);
  const [executionMode, setExecutionMode] = useState<"stream" | "sync_fallback">("stream");
  const [executionError, setExecutionError] = useState<StructuredAuditError | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [jobProgress, setJobProgress] = useState<ContractJobStatus>({
    job_id: "",
    status: "PROCESSING",
    stage: "EXTRACTING_TEXT",
    stage_label: "",
    progress_pct: 0,
    detail: "",
  });

  // Sample / ?id= Report Workspace
  const [inlineResult, setInlineResult] = useState<ContractAuditResult | null>(null);
  const [isGuestPreview, setIsGuestPreview] = useState(false);

  const userRole = String(user?.role || "").toUpperCase();
  const entStatus = String(user?.enterpriseProfile?.verificationStatus || "").toLowerCase();
  const isPendingEnterpriseAdmin =
    Boolean(
      user?.enterpriseProfile && !user?.enterpriseProfile?.isTeamMember && entStatus !== "verified"
    ) ||
    entStatus === "pending" ||
    entStatus === "pending_approval";
  const isPendingLawyer =
    user?.lawyerProfile?.verificationStatus === "pending" || userRole === "LAWYER";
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
    if (!executionOpen || jobProgress.status !== "PROCESSING") {
      return;
    }
    const timer = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [executionOpen, jobProgress.status]);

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

  const activePrefsSummary = useMemo(() => {
    const parts: string[] = [];
    if (dealPrefs.payment_days) parts.push(`Net ${dealPrefs.payment_days}d`);
    if (dealPrefs.ip_ownership) parts.push(dealPrefs.ip_ownership.replace(/_/g, " "));
    if (dealPrefs.liability_cap) parts.push("12-mo fee cap");
    if (dealPrefs.termination_notice_days) parts.push(`${dealPrefs.termination_notice_days}d notice`);
    if (dealPrefs.governing_law) parts.push("BD Law (Dhaka)");
    return parts.join(" · ");
  }, [dealPrefs]);

  const executeAudit = async (fileToAudit: File) => {
    setIntakeError(null);
    setExecutionError(null);

    if (!getToken()) {
      toast.info(
        isBn
          ? "নিজস্ব ফাইল অডিট করতে সাইন ইন করুন — অথবা নিচের নমুনা অডিট পরীক্ষা করুন।"
          : "Sign in to audit private files, or open any 0-credit sample audit below."
      );
      router.push("/login?redirect=/contractmind");
      return;
    }

    setElapsedSeconds(0);
    setExecutionMode("stream");
    setExecutionOpen(true);
    setJobProgress({
      job_id: "",
      status: "PROCESSING",
      stage: "EXTRACTING_TEXT",
      stage_label: isBn
        ? "ডকুমেন্ট প্রেরণ ও টেক্সট উদ্ধার শুরু হচ্ছে..."
        : "Uploading document bundle & extracting text",
      progress_pct: 0,
      detail: fileToAudit.name,
    });

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    let lastStage = "EXTRACTING_TEXT";

    try {
      let result: ContractAuditResult;
      try {
        const job = await uploadContractAsync(
          fileToAudit,
          undefined,
          auditedFor,
          true,
          language as "en" | "bn",
          dealPrefs,
          supportingFiles
        );
        if (job.stage) lastStage = job.stage;
        setJobProgress(job);

        result = await monitorContractJob(
          job.job_id,
          (st) => {
            if (st.stage) lastStage = st.stage;
            setJobProgress(st);
          },
          controller.signal
        );
      } catch (asyncErr: unknown) {
        const statusCode = (asyncErr as { status?: number } | null)?.status;
        if (statusCode === 404 || statusCode === 405) {
          setExecutionMode("sync_fallback");
          setJobProgress((prev) => ({
            ...prev,
            stage: "EXTRACTING_TEXT",
            stage_label: isBn
              ? "সার্ভারে সরাসরি পূর্ণাঙ্গ অডিট চলছে..."
              : "Running synchronous statutory audit on server...",
            progress_pct: 0,
          }));
          result = await uploadContract(
            fileToAudit,
            undefined,
            auditedFor,
            true,
            language as "en" | "bn",
            dealPrefs,
            supportingFiles
          );
        } else {
          throw asyncErr;
        }
      }

      setJobProgress((prev) => ({
        ...prev,
        status: "COMPLETED",
        stage: "COMPLETED",
        progress_pct: 100,
      }));
      if (refreshUser) refreshUser().catch(() => {});
      setExecutionOpen(false);
      router.push(`/audit/${result.contract_id}`);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        setExecutionOpen(false);
        return;
      }
      const structured = classifyAuditError(err, {
        stage: lastStage,
        fileName: fileToAudit.name,
      });
      setExecutionError(structured);
      setJobProgress((prev) => ({
        ...prev,
        status: "FAILED",
        stage: lastStage,
        error: structured.summaryEn,
      }));
    }
  };

  const handleOpenSample = (sample: SampleContract) => {
    const audit = CONTRACT_AUDITS[sample.id];
    if (!audit) return;
    setIsGuestPreview(true);
    setInlineResult(buildSampleAuditResult(sample, audit, dealPrefs, auditedFor, isBn));
  };

  // 1. Report Workspace (Sample Audit or ?id= view)
  if (inlineResult) {
    return (
      <AppShell className="contractmind-theme" mainClassName="contractmind-theme">
        <div className="w-full min-h-screen font-sans">
          {isGuestPreview && (
            <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 print:hidden">
              <div className="rounded-[10px] border border-(--cm-warning-border) bg-(--cm-warning-soft) px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-(--cm-text)">
                  {isBn
                    ? "ইন্টারেক্টিভ স্যাম্পল প্রিভিউ — নিজস্ব চুক্তি অডিট, DOCX ডাউনলোড বা লইয়ার ভেরিফিকেশনের জন্য সাইন ইন করুন।"
                    : "Interactive Sample Preview — Sign in to audit your own files, download redlined DOCX, or request advocate verification."}
                </span>
                <button
                  type="button"
                  onClick={() => router.push("/login?redirect=/contractmind")}
                  className="px-3 py-1 rounded-md bg-(--cm-primary) text-(--accent-contrast) text-xs font-semibold cursor-pointer"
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
            backLabel={isBn ? "ওয়ার্কস্পেসে ফিরুন" : "Back to Workspace"}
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

  // 2. Audit Execution Workspace
  if (executionOpen && selectedFile) {
    return (
      <AppShell className="contractmind-theme" mainClassName="contractmind-theme">
        <div className="w-full min-h-screen font-sans">
          <WorkspaceHeader isBn={isBn} user={user} subtitle={isBn ? "অডিট এক্সিকিউশন" : "Audit Execution"} />
          <AuditProgressStepper
            status={jobProgress.status}
            stage={jobProgress.stage}
            stageLabel={jobProgress.stage_label}
            progressPct={jobProgress.progress_pct}
            detail={jobProgress.detail}
            elapsedSeconds={elapsedSeconds}
            fileName={selectedFile.name}
            fileSizeBytes={selectedFile.size}
            auditedFor={auditedFor}
            isBn={isBn}
            supportingDocs={supportingFiles.map((f) => f.name)}
            activePrefsSummary={activePrefsSummary}
            executionMode={executionMode}
            failureError={executionError}
            onRetry={() => executeAudit(selectedFile)}
            onCancel={() => {
              abortRef.current?.abort();
              setExecutionOpen(false);
            }}
            onBackToIntake={() => {
              abortRef.current?.abort();
              setExecutionOpen(false);
              if (executionError) setIntakeError(executionError);
            }}
          />
        </div>
      </AppShell>
    );
  }

  // 3. Main Structured Contract Audit Intake Workspace
  const perspectiveLabel =
    auditedFor === "VENDOR"
      ? isBn
        ? "ভেন্ডর / সেবাদাতা সুরক্ষা"
        : "Protect Vendor (Supplier Counsel)"
      : auditedFor === "NEUTRAL"
      ? isBn
        ? "নিরপেক্ষ দ্বিপাক্ষিক পর্যালোচনা"
        : "Neutral Balanced Review"
      : isBn
      ? "ক্লায়েন্ট / ক্রেতা সুরক্ষা"
      : "Protect Client (Buyer Counsel)";

  const signedIn = Boolean(getToken() || user);

  return (
    <AppShell className="contractmind-theme" mainClassName="contractmind-theme">
      <div className="w-full min-h-screen pb-16 font-sans">
        <WorkspaceHeader isBn={isBn} user={user} />

        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-6 space-y-6">
          {/* Structured Intake Validation / Execution Error Feedback */}
          {intakeError && (
            <AuditErrorPanel
              error={intakeError}
              isBn={isBn}
              onRetry={selectedFile && intakeError.canRetry ? () => executeAudit(selectedFile) : undefined}
              onDismiss={() => setIntakeError(null)}
            />
          )}

          {/* Primary 2-Column Audit Configuration & Intake Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
            {/* Left Main Column */}
            <div className="space-y-5 min-w-0">
              <ContractPerspectiveControl
                value={auditedFor}
                onChange={setAuditedFor}
                isBn={isBn}
              />

              <DocumentDropzonePanel
                selectedFile={selectedFile}
                supportingFiles={supportingFiles}
                isBn={isBn}
                isSignedIn={signedIn}
                creditBalance={user?.creditBalance}
                onSelectPrimaryFile={(file) => {
                  setIntakeError(null);
                  setSelectedFile(file);
                }}
                onClearPrimaryFile={() => {
                  setSelectedFile(null);
                  setIntakeError(null);
                }}
                onAddSupportingFiles={(files) => {
                  setIntakeError(null);
                  setSupportingFiles((prev) => [...prev, ...files].slice(0, 3));
                }}
                onRemoveSupportingFile={(idx) =>
                  setSupportingFiles((prev) => prev.filter((_, i) => i !== idx))
                }
                onValidationError={(msg) =>
                  setIntakeError(classifyAuditError(msg, { stage: "DOCUMENT_INTAKE" }))
                }
                onStartAudit={() => {
                  if (selectedFile) executeAudit(selectedFile);
                }}
              />

              <DealPreferencesPanel
                value={dealPrefs}
                onChange={setDealPrefs}
                isBn={isBn}
              />
            </div>

            {/* Right Contextual Rail: Audit Specification & Verification Scope */}
            <aside className="rounded-[10px] border border-(--cm-border) bg-(--cm-surface) p-4 sm:p-5 space-y-4 lg:sticky lg:top-6">
              <div className="pb-3 border-b border-(--cm-border) flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileSearch className="w-4 h-4 text-(--cm-primary)" />
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-(--cm-text-secondary)">
                    {isBn ? "অডিট স্পেসিফিকেশন" : "Audit Specification"}
                  </h2>
                </div>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-medium ${
                    selectedFile
                      ? "bg-(--cm-success-soft) text-(--cm-success)"
                      : "bg-(--cm-surface-subtle) text-(--cm-text-secondary)"
                  }`}
                >
                  {selectedFile ? (isBn ? "ফাইল প্রস্তুত" : "STAGED") : isBn ? "অপেক্ষমাণ" : "AWAITING FILE"}
                </span>
              </div>

              <dl className="space-y-3 text-xs">
                <div>
                  <dt className="text-[11px] font-mono uppercase tracking-wider text-(--cm-text-secondary)">
                    {isBn ? "অধিক্ষেত্র ও আইন" : "Jurisdiction Scope"}
                  </dt>
                  <dd className="font-medium text-(--cm-text) mt-0.5">
                    {isBn
                      ? "বাংলাদেশ সংবিধিবদ্ধ আইন (bdlaws)"
                      : "Bangladesh Law · Contract Act 1872 & Labour Act 2006"}
                  </dd>
                </div>

                <div>
                  <dt className="text-[11px] font-mono uppercase tracking-wider text-(--cm-text-secondary)">
                    {isBn ? "প্রতিনিধিত্বকারী পক্ষ" : "Active Perspective"}
                  </dt>
                  <dd className="font-medium text-(--cm-text) mt-0.5">{perspectiveLabel}</dd>
                </div>

                <div>
                  <dt className="text-[11px] font-mono uppercase tracking-wider text-(--cm-text-secondary)">
                    {isBn ? "ডিল প্রেফারেন্স" : "Deal Tolerances"}
                  </dt>
                  <dd className="text-(--cm-text) mt-0.5">
                    {activePrefsSummary ||
                      (isBn
                        ? "ডিফল্ট সংবিধিবদ্ধ ও বাণিজ্যিক বেসলাইন"
                        : "Baseline statutory & commercial checks")}
                  </dd>
                </div>

                <div>
                  <dt className="text-[11px] font-mono uppercase tracking-wider text-(--cm-text-secondary)">
                    {isBn ? "ডকুমেন্ট বান্ডেল" : "Document Bundle"}
                  </dt>
                  <dd className="text-(--cm-text) mt-0.5 break-all">
                    {selectedFile
                      ? `${selectedFile.name}${
                          supportingFiles.length > 0
                            ? ` + ${supportingFiles.length} schedule(s)`
                            : ""
                        }`
                      : isBn
                      ? "কোনো ফাইল নির্বাচিত হয়নি"
                      : "No primary contract selected"}
                  </dd>
                </div>
              </dl>

              <div className="pt-3 border-t border-(--cm-border) space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-(--cm-text-secondary)">
                  {isBn ? "নিরাপত্তা ও যাচাই নীতি" : "Verification Controls"}
                </div>
                <ul className="space-y-1.5 text-[11px] text-(--cm-text-secondary)">
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-(--cm-accent) shrink-0 mt-0.5" />
                    <span>
                      {isBn
                        ? "AI বিশ্লেষণের পূর্বে ব্যক্তিগত ফোন, ইমেইল ও NID মাস্ক করা হয়।"
                        : "Phone numbers, NIDs, and emails are reversibly masked before AI inference."}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-(--cm-success) shrink-0 mt-0.5" />
                    <span>
                      {isBn
                        ? "প্রতিটি উদ্ধৃতি মূল দলিলের টেক্সটের সাথে মিলিয়ে যাচাই করা হয়।"
                        : "Every clause quote and statute citation passes verbatim grounding verification."}
                    </span>
                  </li>
                </ul>
              </div>
            </aside>
          </div>

          {/* Interactive Sample Document Library */}
          <SampleAuditLibrary isBn={isBn} onOpenSample={handleOpenSample} />
        </div>
      </div>
    </AppShell>
  );
}

function WorkspaceHeader({
  isBn,
  user,
  subtitle,
}: {
  isBn: boolean;
  user: ReturnType<typeof useAuth>["user"];
  subtitle?: string;
}) {
  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-1">
      <header className="w-full rounded-[10px] border border-(--cm-border) bg-(--cm-surface) px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-(--cm-primary) text-(--accent-contrast) flex items-center justify-center shrink-0">
            <Scale className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm sm:text-base font-semibold tracking-tight text-(--cm-text)">
                ContractMind
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-(--cm-surface-subtle) border border-(--cm-border) text-(--cm-text-secondary)">
                {subtitle || (isBn ? "চুক্তি অডিট ওয়ার্কস্পেস" : "Audit Workspace")}
              </span>
            </div>
            <p className="text-xs text-(--cm-text-secondary) truncate">
              {isBn
                ? "বাংলাদেশ সংবিধিবদ্ধ আইন ও প্রমাণ-ভিত্তিক ঝুঁকি বিশ্লেষণ প্ল্যাটফর্ম"
                : "Bangladesh statutory compliance, clause risk analysis & redline intelligence"}
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-2 shrink-0">
          {user && (
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-(--cm-border) bg-(--cm-surface-subtle) text-xs font-mono text-(--cm-text) hover:border-(--cm-border-strong) transition-colors"
            >
              <Coins className="w-3.5 h-3.5 text-(--cm-accent)" />
              <span>
                {user.creditBalance ?? 0} {isBn ? "ক্রেডিট" : "credits"}
              </span>
            </Link>
          )}

          <Link
            href="/archive"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-(--cm-border) bg-(--cm-surface) text-xs font-medium text-(--cm-text) hover:bg-(--cm-surface-subtle) transition-colors"
          >
            <Archive className="w-3.5 h-3.5 text-(--cm-text-secondary)" />
            <span>{isBn ? "অডিট আর্কাইভ" : "Archive"}</span>
          </Link>

          {!user && (
            <Link
              href="/login?redirect=/contractmind"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-(--cm-primary) text-(--accent-contrast) text-xs font-medium hover:opacity-92 transition-opacity"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{isBn ? "সাইন ইন" : "Sign In"}</span>
            </Link>
          )}
        </nav>
      </header>
    </div>
  );
}
