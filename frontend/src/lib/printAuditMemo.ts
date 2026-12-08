import type { ContractAuditResult, ContractClause } from "./apiServices";

function escapeHtml(text: unknown): string {
  if (text === null || text === undefined) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatRiskLabel(level: string | undefined, isBn: boolean): string {
  const upper = String(level || "").toUpperCase();
  if (upper === "CRITICAL") return isBn ? "সংকটপূর্ণ" : "CRITICAL";
  if (upper === "HIGH" || upper === "HIGH RISK") return isBn ? "উচ্চ ঝুঁকি" : "HIGH RISK";
  if (upper === "MODERATE" || upper === "MEDIUM" || upper === "REVIEW NEEDED") {
    return isBn ? "পর্যালোচনা প্রয়োজন" : "REVIEW NEEDED";
  }
  if (upper === "LOW" || upper === "COMPLIANT") return isBn ? "আইনসম্মত" : "COMPLIANT";
  return upper || (isBn ? "অনির্ধারিত" : "UNSPECIFIED");
}

function renderClauseBlock(clause: ContractClause, index: number, isBn: boolean): string {
  const title = clause.clause_title || clause.title || (isBn ? `ধারা ${clause.clause_number || index + 1}` : `Clause ${clause.clause_number || index + 1}`);
  const risk = formatRiskLabel(clause.risk_level, isBn);
  const statute = clause.statute_reference || clause.statute_citation || "";
  const analysis =
    clause.issue_summary ||
    clause.detailed_analysis ||
    clause.legal_explanation ||
    "";
  const redline = clause.proposed_safe_redline || clause.redline_suggestion || "";
  const original = clause.original_text || "";

  return `
    <section class="clause-block">
      <div class="clause-header">
        <div class="clause-title">${escapeHtml(clause.clause_number ? `${clause.clause_number}. ` : "")}${escapeHtml(title)}</div>
        <div class="clause-risk">${escapeHtml(risk)}</div>
      </div>
      ${statute ? `<div class="clause-meta"><strong>${isBn ? "আইনি সূত্র:" : "Statutory Reference:"}</strong> ${escapeHtml(statute)}</div>` : ""}
      ${original ? `<div class="clause-quote">${escapeHtml(original)}</div>` : ""}
      ${analysis ? `<p class="clause-text"><strong>${isBn ? "বিশ্লেষণ:" : "Analysis:"}</strong> ${escapeHtml(analysis)}</p>` : ""}
      ${redline ? `<p class="clause-redline"><strong>${isBn ? "প্রস্তাবিত সংশোধন:" : "Recommended Redline:"}</strong> ${escapeHtml(redline)}</p>` : ""}
    </section>
  `;
}

export function buildPrintableAuditHtml(result: ContractAuditResult, isBn: boolean): string {
  const title = result.title || result.file_name || (isBn ? "চুক্তি অডিট মেমো" : "Contract Audit Memo");
  const score = typeof result.risk_score === "number" ? result.risk_score : 0;
  const grade = formatRiskLabel(result.overall_risk || result.risk_grade, isBn);
  const dateStr = result.created_at
    ? new Date(result.created_at).toLocaleDateString(isBn ? "bn-BD" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : new Date().toLocaleDateString(isBn ? "bn-BD" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });

  const highCount =
    result.high_risk_count ??
    ((result.counts?.critical ?? 0) + (result.counts?.high_risk ?? 0) || result.counts?.HIGH || 0);
  const medCount =
    result.medium_risk_count ??
    (result.counts?.review_needed ?? result.counts?.MODERATE ?? 0);
  const compCount =
    result.compliant_count ??
    (result.counts?.compliant ?? result.counts?.LOW ?? 0);

  const summary = result.executive_summary || result.summary || "";
  const clauses = Array.isArray(result.clauses) ? result.clauses : [];
  const missing = Array.isArray(result.missing_provisions) ? result.missing_provisions : [];

  const clausesHtml = clauses.map((c, idx) => renderClauseBlock(c, idx, isBn)).join("");

  const missingHtml =
    missing.length > 0
      ? `
      <div class="section">
        <h2 class="section-title">${isBn ? "অনুপস্থিত প্রয়োজনীয় ধারা" : "Missing Statutory Provisions"}</h2>
        ${missing
          .map(
            (m) => `
          <div class="clause-block">
            <div class="clause-header">
              <div class="clause-title">${escapeHtml(m.title)}</div>
              <div class="clause-risk">${escapeHtml(formatRiskLabel(m.severity, isBn))}</div>
            </div>
            ${m.statutory_reference ? `<div class="clause-meta"><strong>${isBn ? "আইনি সূত্র:" : "Statutory Reference:"}</strong> ${escapeHtml(m.statutory_reference)}</div>` : ""}
            ${m.risk_explanation ? `<p class="clause-text">${escapeHtml(m.risk_explanation)}</p>` : ""}
            ${m.suggested_clause_draft ? `<p class="clause-redline"><strong>${isBn ? "প্রস্তাবিত খসড়া:" : "Suggested Draft:"}</strong> ${escapeHtml(m.suggested_clause_draft)}</p>` : ""}
          </div>
        `
          )
          .join("")}
      </div>
    `
      : "";

  const lawyerHtml =
    result.lawyer_name || result.lawyer_notes
      ? `
      <div class="section lawyer-box">
        <h2 class="section-title">${isBn ? "আইনজীবী যাচাইকরণ" : "Advocate Verification"}</h2>
        ${result.lawyer_name ? `<p class="clause-text"><strong>${isBn ? "আইনজীবী:" : "Advocate:"}</strong> ${escapeHtml(result.lawyer_name)}</p>` : ""}
        ${result.lawyer_notes ? `<p class="clause-text"><strong>${isBn ? "মন্তব্য:" : "Notes:"}</strong> ${escapeHtml(result.lawyer_notes)}</p>` : ""}
      </div>
    `
      : "";

  return `<!DOCTYPE html>
<html lang="${isBn ? "bn" : "en"}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)} — Legal Audit Memo</title>
  <style>
    @page {
      size: A4;
      margin: 0;
    }
    * {
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff !important;
      color: #18181b !important;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      font-size: 10pt;
      line-height: 1.6;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body {
      padding: 18mm 18mm 20mm 18mm;
    }
    .memo-header {
      padding-bottom: 16px;
      margin-bottom: 20px;
    }
    .memo-kicker {
      font-size: 8pt;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #71717a;
      margin-bottom: 8px;
    }
    .memo-title {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 20pt;
      font-weight: 500;
      line-height: 1.25;
      margin: 0 0 10px 0;
      color: #09090b;
    }
    .meta-grid {
      display: table;
      width: 100%;
      font-size: 9pt;
      color: #52525b;
      margin-top: 4px;
    }
    .meta-row {
      display: table-row;
    }
    .meta-cell {
      display: table-cell;
      padding: 2px 16px 2px 0;
    }
    .meta-cell strong {
      color: #18181b;
      font-weight: 600;
    }
    .summary-strip {
      display: table;
      width: 100%;
      background: #f4f4f5;
      border-radius: 10px;
      padding: 12px 16px;
      margin-bottom: 22px;
      break-inside: avoid;
    }
    .summary-item {
      display: table-cell;
      width: 20%;
      vertical-align: top;
    }
    .summary-label {
      font-size: 7.5pt;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: #71717a;
      margin-bottom: 3px;
    }
    .summary-value {
      font-size: 11pt;
      font-weight: 600;
      color: #09090b;
      font-variant-numeric: tabular-nums;
    }
    .section {
      margin-bottom: 22px;
    }
    .section-title {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 13pt;
      font-weight: 500;
      color: #09090b;
      margin: 0 0 12px 0;
      break-after: avoid;
    }
    .exec-summary {
      margin: 0;
      color: #27272a;
      white-space: pre-line;
      font-size: 10pt;
      line-height: 1.65;
    }
    .clause-block {
      border-radius: 10px;
      padding: 14px 16px;
      margin-bottom: 12px;
      background: #fafafa;
      break-inside: avoid;
    }
    .clause-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 12px;
      margin-bottom: 6px;
    }
    .clause-title {
      font-weight: 600;
      font-size: 10.5pt;
      color: #09090b;
    }
    .clause-risk {
      font-size: 8pt;
      font-weight: 600;
      letter-spacing: 0.06em;
      color: #52525b;
      white-space: nowrap;
    }
    .clause-meta {
      font-size: 8.8pt;
      color: #52525b;
      margin-bottom: 8px;
    }
    .clause-quote {
      font-size: 9pt;
      color: #52525b;
      background: #f4f4f5;
      padding: 8px 12px;
      border-radius: 6px;
      margin: 8px 0;
      white-space: pre-wrap;
    }
    .clause-text {
      margin: 6px 0;
      font-size: 9.5pt;
      color: #27272a;
      line-height: 1.6;
    }
    .clause-redline {
      margin: 8px 0 0 0;
      font-size: 9.2pt;
      color: #18181b;
      background: #f4f4f5;
      padding: 8px 12px;
      border-radius: 6px;
      line-height: 1.55;
    }
    .memo-footer {
      margin-top: 28px;
      padding-top: 10px;
      font-size: 8pt;
      color: #a1a1aa;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>
  <header class="memo-header">
    <div class="memo-kicker">${isBn ? "অ্যাডভোটেক লিগ্যাল ইন্টেলিজেন্স · বাংলাদেশ আইন" : "Advotech Legal Intelligence · Bangladesh Jurisdiction"}</div>
    <h1 class="memo-title">${escapeHtml(title)}</h1>
    <div class="meta-grid">
      <div class="meta-row">
        <div class="meta-cell"><strong>${isBn ? "রেফারেন্স:" : "Reference:"}</strong> ${escapeHtml(result.contract_id)}</div>
        <div class="meta-cell"><strong>${isBn ? "তারিখ:" : "Date:"}</strong> ${escapeHtml(dateStr)}</div>
      </div>
      <div class="meta-row">
        <div class="meta-cell"><strong>${isBn ? "প্রথম পক্ষ:" : "Party A:"}</strong> ${escapeHtml(result.party_a || (isBn ? "প্রথম পক্ষ" : "First Party"))}</div>
        <div class="meta-cell"><strong>${isBn ? "দ্বিতীয় পক্ষ:" : "Party B:"}</strong> ${escapeHtml(result.party_b || (isBn ? "দ্বিতীয় পক্ষ" : "Second Party"))}</div>
      </div>
    </div>
  </header>

  <div class="summary-strip">
    <div class="summary-item">
      <div class="summary-label">${isBn ? "ঝুঁকি স্কোর" : "Risk Score"}</div>
      <div class="summary-value">${score}/100</div>
    </div>
    <div class="summary-item">
      <div class="summary-label">${isBn ? "সামগ্রিক ঝুঁকি" : "Overall Grade"}</div>
      <div class="summary-value">${escapeHtml(grade)}</div>
    </div>
    <div class="summary-item">
      <div class="summary-label">${isBn ? "উচ্চ ঝুঁকি" : "High Risk"}</div>
      <div class="summary-value">${highCount}</div>
    </div>
    <div class="summary-item">
      <div class="summary-label">${isBn ? "পর্যালোচনা" : "Review Needed"}</div>
      <div class="summary-value">${medCount}</div>
    </div>
    <div class="summary-item">
      <div class="summary-label">${isBn ? "আইনসম্মত" : "Compliant"}</div>
      <div class="summary-value">${compCount}</div>
    </div>
  </div>

  ${
    summary
      ? `<div class="section">
          <h2 class="section-title">${isBn ? "নির্বাহী সারসংক্ষেপ" : "Executive Summary"}</h2>
          <p class="exec-summary">${escapeHtml(summary)}</p>
        </div>`
      : ""
  }

  ${
    clauses.length > 0
      ? `<div class="section">
          <h2 class="section-title">${isBn ? "ধারা-ভিত্তিক আইনি বিশ্লেষণ" : "Clause-by-Clause Legal Analysis"}</h2>
          ${clausesHtml}
        </div>`
      : ""
  }

  ${missingHtml}
  ${lawyerHtml}

  <footer class="memo-footer">
    <span>${isBn ? "অ্যাডভোটেক কোপাইলট দ্বারা প্রস্তুতকৃত" : "Generated by Advotech Copilot"}</span>
    <span>${isBn ? "গোপনীয় আইনি অডিট মেমো" : "Confidential Legal Audit Memo"}</span>
  </footer>
</body>
</html>`;
}

export function printAuditMemo(result: ContractAuditResult, isBn: boolean): void {
  const html = buildPrintableAuditHtml(result, isBn);
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.style.visibility = "hidden";
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const triggerPrint = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 1500);
    }
  };

  setTimeout(triggerPrint, 150);
}
