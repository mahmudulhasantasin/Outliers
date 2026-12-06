"use client";

import React, { useMemo, useState } from "react";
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

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const scrollToClauseNum = (clauseNum: string) => {
    const el = document.querySelector(`[data-clause-num="${clauseNum}"]`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="space-y-6 print:space-y-4">
      <AuditCover result={result} isBn={isBn} />

      <DecisionBanner
        result={result}
        isBn={isBn}
        onJumpToClause={scrollToClauseNum}
      />

      <RiskDashboard result={result} isBn={isBn} />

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
      />

      {/* Section 04: Detailed Clause Findings */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base font-serif font-bold text-(--text-primary)">
            {isBn ? "০৪ · ধারাভিত্তিক প্রমাণ ও সংশোধনী বিশ্লেষণ" : "04 · Evidence-Linked Findings & Redlines"}
          </h2>
          <span className="text-[11px] font-mono text-(--text-muted)">
            {filteredFindings.length} {isBn ? "টি আইটেম" : "FINDING(S)"}
          </span>
        </div>

        {filteredFindings.length > 0 ? (
          <div className="space-y-4">
            {filteredFindings.map((finding, idx) => (
              <ClauseFindingCard
                key={`${finding.finding_id || idx}-${finding.clause_number}`}
                finding={finding}
                index={idx}
                isBn={isBn}
                onDiscussInCopilot={onDiscussInCopilot}
                onOpenSourcePage={onOpenSourcePage}
              />
            ))}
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
        items={result.deadlines_timeline || result.deal_metadata?.deadlines_timeline || []}
        isBn={isBn}
        onJumpToPage={onOpenSourcePage ? (p) => onOpenSourcePage(p) : undefined}
      />

      <GapAnalysis items={result.missing_provisions || []} isBn={isBn} />

      <ExecutionChecklist result={result} isBn={isBn} />

      <ProvenanceFooter result={result} isBn={isBn} />
    </div>
  );
}
