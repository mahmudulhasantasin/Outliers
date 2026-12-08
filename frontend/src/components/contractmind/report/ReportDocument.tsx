"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { ContractAuditResult, ContractClause } from "@/lib/apiServices";
import AuditCover from "./AuditCover";
import DecisionBanner from "./DecisionBanner";
import RiskDashboard from "./RiskDashboard";
import FindingsTable from "./FindingsTable";
import ClauseFindingCard from "./ClauseFindingCard";
import CompliantClausesAccordion from "./CompliantClausesAccordion";
import GapAnalysis from "./GapAnalysis";
import ExecutionChecklist from "./ExecutionChecklist";
import ProvenanceFooter from "./ProvenanceFooter";
import TimelineSection from "./TimelineSection";
import { normalizeFindingSeverity } from "./wordDiff";

export type ReviewDecision = "accepted" | "fallback" | "waived";

interface ReportDocumentProps {
  result: ContractAuditResult;
  isBn: boolean;
  onDiscussInCopilot?: (finding?: ContractClause) => void;
  onOpenSourcePage?: (pageNum: number, quote?: string) => void;
}

export default function ReportDocument({
  result,
  isBn,
  onDiscussInCopilot,
  onOpenSourcePage,
}: ReportDocumentProps) {
  const [priorityFilter, setPriorityFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [reviewMap, setReviewMap] = useState<Record<string, ReviewDecision>>({});
  const [copiedApproved, setCopiedApproved] = useState(false);

  const storageKey = `cm_review_${result.contract_id}`;

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) setReviewMap(JSON.parse(saved));
    } catch {
      /* ignore */
    }
  }, [storageKey]);

  const setFindingDecision = (key: string, next: ReviewDecision | null) => {
    setReviewMap((prev) => {
      const updated = { ...prev };
      if (next === null) delete updated[key];
      else updated[key] = next;
      if (typeof window !== "undefined") {
        try {
          sessionStorage.setItem(storageKey, JSON.stringify(updated));
        } catch {
          /* ignore */
        }
      }
      return updated;
    });
  };

  const { actionableFindings, compliantClauses } = useMemo(() => {
    const actionable: ContractClause[] = [];
    const compliant: ContractClause[] = [];
    for (const c of result.clauses || []) {
      const sev = normalizeFindingSeverity(c.risk_level, c.is_compliant);
      if (sev === "COMPLIANT" || c.is_compliant) {
        compliant.push(c);
      } else {
        actionable.push(c);
      }
    }
    return { actionableFindings: actionable, compliantClauses: compliant };
  }, [result.clauses]);

  const filteredFindings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return actionableFindings.filter((f) => {
      if (priorityFilter !== "ALL") {
        const p = String(f.priority || "SHOULD_FIX").toUpperCase();
        if (p !== priorityFilter) return false;
      }
      if (categoryFilter !== "ALL") {
        const cat = String(f.finding_category || "COMMERCIAL_EXPOSURE").toUpperCase();
        if (cat !== categoryFilter) return false;
      }
      if (q) {
        const blob = [
          f.finding_id,
          f.clause_number,
          f.clause_title,
          f.title,
          f.issue_headline,
          f.statute_reference,
          f.legal_explanation,
          f.original_text,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!blob.includes(q)) return false;
      }
      return true;
    });
  }, [actionableFindings, priorityFilter, categoryFilter, searchQuery]);

  const reviewedCount = actionableFindings.filter((f, idx) => {
    const k = f.finding_id || `F-${idx + 1}`;
    return Boolean(reviewMap[k]);
  }).length;

  const approvedAmendmentsText = useMemo(() => {
    const lines: string[] = [];
    actionableFindings.forEach((f, idx) => {
      const k = f.finding_id || `F-${idx + 1}`;
      const dec = reviewMap[k];
      if (dec === "accepted" || dec === "fallback") {
        const text =
          dec === "fallback" && f.fallback_position
            ? f.fallback_position
            : f.proposed_safe_redline || f.redline_suggestion || "";
        if (text.trim()) {
          lines.push(
            `${f.clause_number}${f.clause_title || f.title ? ` (${f.clause_title || f.title})` : ""}:\n${text.trim()}`
          );
        }
      }
    });
    return lines.join("\n\n");
  }, [actionableFindings, reviewMap]);

  const handleCopyApproved = () => {
    if (!approvedAmendmentsText) return;
    navigator.clipboard.writeText(approvedAmendmentsText);
    setCopiedApproved(true);
    setTimeout(() => setCopiedApproved(false), 2000);
  };

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const scrollToClauseQuery = (query: string) => {
    const numMatch = query.match(/(\d+)/);
    if (numMatch) {
      const byAttr = document.querySelector(`[data-clause-num="${numMatch[1]}"]`);
      if (byAttr) {
        byAttr.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    const idMatch = query.match(/F-\d+/i);
    if (idMatch) {
      const cards = Array.from(document.querySelectorAll<HTMLElement>("[id^='finding-']"));
      const match = cards.find((c) => c.id.toUpperCase().includes(idMatch[0].toUpperCase()));
      if (match) {
        match.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const timelineItems =
    result.deadlines_timeline || result.deal_metadata?.deadlines_timeline || [];
  const missingItems = result.missing_provisions || [];
  const hasChecklist =
    Boolean((result.stamp_duty_advisory || "").trim()) ||
    (result.executive_decision?.next_steps?.length || 0) > 0 ||
    result.deal_metadata?.has_tax_tds_clause === false;

  const navLinks = [
    { id: "sec-decision", en: "01 Decision", bn: "০১ সিদ্ধান্ত" },
    { id: "sec-risk", en: "02 Risk", bn: "০২ ঝুঁকি" },
    { id: "sec-register", en: "03 Register", bn: "০৩ রেজিস্টার" },
    { id: "sec-findings", en: "04 Findings", bn: "০৪ বিশ্লেষণ" },
    ...(missingItems.length > 0
      ? [{ id: "sec-gaps", en: "05 Gaps", bn: "০৫ ঘাটতি" }]
      : []),
    ...(hasChecklist
      ? [{ id: "sec-checklist", en: "06 Checklist", bn: "০৬ চেকলিস্ট" }]
      : []),
    { id: "sec-record", en: "07 Record", bn: "০৭ রেকর্ড" },
  ];

  return (
    <div className="space-y-6 print:space-y-4">
      <AuditCover result={result} isBn={isBn} />

      {/* Section Jump Strip */}
      <nav
        aria-label={isBn ? "রিপোর্ট সেকশন নেভিগেশন" : "Report sections"}
        className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-(--text-primary)/10 print:hidden"
      >
        {navLinks.map((nav) => (
          <button
            key={nav.id}
            type="button"
            onClick={() => scrollToElement(nav.id)}
            className="px-2.5 py-1.5 text-[11px] font-mono text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-surface) rounded-lg whitespace-nowrap transition-colors cursor-pointer"
          >
            {isBn ? nav.bn : nav.en}
          </button>
        ))}
        {actionableFindings.length > 0 && (
          <span className="ml-auto pl-3 text-[11px] font-mono text-(--text-muted) whitespace-nowrap shrink-0">
            {isBn
              ? `পর্যালোচিত ${reviewedCount}/${actionableFindings.length}`
              : `Triaged ${reviewedCount}/${actionableFindings.length}`}
          </span>
        )}
      </nav>

      <div id="sec-decision" className="scroll-mt-20">
        <DecisionBanner
          result={result}
          isBn={isBn}
          onJumpToClause={scrollToClauseQuery}
        />
      </div>

      <div id="sec-risk" className="scroll-mt-20">
        <RiskDashboard result={result} isBn={isBn} />
      </div>

      <div id="sec-register" className="scroll-mt-20">
        <FindingsTable
          findings={filteredFindings}
          isBn={isBn}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          onSelectFinding={scrollToElement}
          onOpenSourcePage={onOpenSourcePage}
          reviewMap={reviewMap}
        />
      </div>

      {/* Section 04: Detailed Clause Findings */}
      <section id="sec-findings" className="space-y-4 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="text-base font-serif font-bold text-(--text-primary)">
            {isBn
              ? "০৪ · ধারাভিত্তিক প্রমাণ ও সংশোধনী বিশ্লেষণ"
              : "04 · Evidence-Linked Findings & Redlines"}
          </h2>
          <div className="flex items-center gap-2.5">
            {approvedAmendmentsText && (
              <button
                type="button"
                onClick={handleCopyApproved}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-(--bg-card) border border-emerald-600/30 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 cursor-pointer print:hidden"
              >
                {copiedApproved ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                <span>
                  {copiedApproved
                    ? isBn
                      ? "অনুমোদিত ধারা কপি হয়েছে"
                      : "Copied Schedule"
                    : isBn
                    ? "অনুমোদিত ধারা কপি"
                    : "Copy Approved Clauses"}
                </span>
              </button>
            )}
            <span className="text-[11px] font-mono text-(--text-muted)">
              {filteredFindings.length} {isBn ? "টি আইটেম" : "FINDING(S)"}
            </span>
          </div>
        </div>

        {filteredFindings.length > 0 ? (
          <div className="space-y-4">
            {filteredFindings.map((finding, idx) => {
              const key = finding.finding_id || `F-${idx + 1}`;
              return (
                <ClauseFindingCard
                  key={`${key}-${finding.clause_number}`}
                  finding={finding}
                  index={idx}
                  isBn={isBn}
                  reviewDecision={reviewMap[key] || null}
                  onReviewChange={(dec) => setFindingDecision(key, dec)}
                  onDiscussInCopilot={onDiscussInCopilot}
                  onOpenSourcePage={onOpenSourcePage}
                />
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-(--text-primary)/10 bg-(--bg-card) p-6 text-center text-xs text-(--text-muted)">
            {actionableFindings.length === 0
              ? isBn
                ? "এই চুক্তিতে কোনো ঝুঁকিপূর্ণ ধারা পাওয়া যায়নি।"
                : "No material risks or redlines flagged across the audited clauses."
              : isBn
              ? "সক্রিয় ফিল্টারের সাথে মিলে এমন কোনো ফাইন্ডিং নেই।"
              : "No findings match the current filter."}
          </div>
        )}
      </section>

      <CompliantClausesAccordion clauses={compliantClauses} isBn={isBn} />

      <TimelineSection
        items={timelineItems}
        isBn={isBn}
        onJumpToPage={onOpenSourcePage ? (p) => onOpenSourcePage(p) : undefined}
      />

      <div id="sec-gaps" className="scroll-mt-20">
        <GapAnalysis items={missingItems} isBn={isBn} />
      </div>

      <div id="sec-checklist" className="scroll-mt-20">
        <ExecutionChecklist result={result} isBn={isBn} />
      </div>

      <div id="sec-record" className="scroll-mt-20">
        <ProvenanceFooter result={result} isBn={isBn} />
      </div>
    </div>
  );
}
