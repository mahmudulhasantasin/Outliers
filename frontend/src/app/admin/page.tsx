"use client";

import React from "react";
import Link from "next/link";
import { useAdminData } from "./admin-data";
import { useLanguage } from "@/context/LanguageContext";
import { StatTile, AdminCard, Skeleton, SkeletonRows, ErrorBanner, StatusPill } from "@/components/admin/ui";
import { DonutChart, HairlineMeter, TrendBarChart } from "@/components/admin/charts";
import {
  Banknote, TrendingDown, TrendingUp, Coins,
  ShieldAlert, AlertTriangle, ArrowUpRight,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// /admin — Production Operations Overview: live alerts, time-series revenue,
// credit liability, checkout funnel, AI telemetry, and action queues.
// ─────────────────────────────────────────────────────────────────────────────

export default function AdminOverviewPage() {
  const { language } = useLanguage();
  const isBn = language === "bn";
  const {
    isLoading, loadError, load,
    financialDays, setFinancialDays,
    stats, financials, metrics, systemHealth, hitlQueue,
    paymentsList, lawyersList, enterprisesList, withdrawalsList,
  } = useAdminData();

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
        <SkeletonRows rows={1} />
      </div>
    );
  }

  const totalUsers = stats?.users.total || 0;
  const generalUsers = stats?.users.general || 0;
  const lawyerUsers = stats?.users.lawyers || 0;
  const entUsers = (stats?.users.enterprise_admins || 0) + (stats?.users.enterprise_members || 0);

  const revBdt = financials?.aggregates.total_revenue_bdt || 0;
  const winRevBdt = financials?.aggregates.window_revenue_bdt ?? 0;
  const pendingPayouts = financials?.aggregates.pending_payouts_bdt || 0;
  const netPosition = financials?.aggregates.net_platform_position_bdt || 0;
  const paidPayouts = financials?.aggregates.paid_payouts_bdt || 0;
  const outstandingCredits = financials?.credit_liability?.total_outstanding_credits || 0;

  const fallbackPct = Math.round((metrics?.ai_quality.llm_fallback_rate || 0) * 100);
  const citationPct = Math.round((metrics?.ai_quality.citation_verify_rate || 0) * 100);
  const dbOk = systemHealth?.dependencies.database.ok ?? true;
  const qdrantOk = systemHealth?.dependencies.qdrant.ok ?? true;
  const sandboxOn = systemHealth?.upload_security.sandbox_parser_enabled ?? true;
  const secWatch = systemHealth?.security_watchlist;
  const disputedOrUrgentHitl = hitlQueue.filter(
    (h) => h.hitl_status === "DISPUTED" || (h.days_until_deadline !== null && h.days_until_deadline !== undefined && h.days_until_deadline < 1)
  ).length;

  const funnel = financials?.checkout_funnel || {};
  const totalCheckouts = Object.values(funnel).reduce((s, n) => s + (n || 0), 0);
  const approvedCheckouts = funnel["APPROVED"] || 0;
  const conversionPct = totalCheckouts > 0 ? Math.round((approvedCheckouts / totalCheckouts) * 100) : 0;

  const attention = [
    { label: isBn ? "সক্রিয় HITL" : "Active HITL", value: hitlQueue.length, href: "/admin/hitl" },
    { label: isBn ? "অপেক্ষমান পেমেন্ট" : "Pending Payments", value: paymentsList.length, href: "/admin/payments" },
    { label: isBn ? "আইনজীবী যাচাই" : "Lawyer Reviews", value: lawyersList.length, href: "/admin/lawyers" },
    { label: isBn ? "এন্টারপ্রাইজ" : "Enterprises", value: enterprisesList.length, href: "/admin/enterprises" },
    { label: isBn ? "উইথড্রয়াল" : "Withdrawals", value: withdrawalsList.length, href: "/admin/payouts" },
  ];

  return (
    <div className="space-y-5">
      {loadError && <ErrorBanner message={isBn ? "প্ল্যাটফর্ম ডাটা লোড ব্যর্থ।" : "Platform data failed to load."} onRetry={() => load(true)} isRetrying={false} />}

      {/* ── LIVE OPS & WINDOW BAR ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-1">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/admin/health">
            <StatusPill label={dbOk ? `DB ${systemHealth?.dependencies.database.latency_ms ?? ""}ms` : "DB DOWN"} tone={dbOk ? "good" : "bad"} pulse={!dbOk} />
          </Link>
          <Link href="/admin/health">
            <StatusPill label={qdrantOk ? "Qdrant OK" : "Qdrant Error"} tone={qdrantOk ? "good" : "bad"} />
          </Link>
          <Link href="/admin/health">
            <StatusPill label={`LLM Fallback ${fallbackPct}%`} tone={fallbackPct > 25 ? "warn" : "good"} />
          </Link>
          <Link href="/admin/health">
            <StatusPill label={sandboxOn ? "Sandbox ON" : "Sandbox OFF"} tone={sandboxOn ? "good" : "warn"} />
          </Link>
          {disputedOrUrgentHitl > 0 && (
            <Link href="/admin/hitl">
              <StatusPill label={`${disputedOrUrgentHitl} Urgent HITL`} tone="bad" pulse />
            </Link>
          )}
          {secWatch && (secWatch.otp_locked_users > 0 || secWatch.critical_audit_events_7d > 0) && (
            <Link href="/admin/health">
              <StatusPill
                label={`${secWatch.otp_locked_users} OTP Lock · ${secWatch.critical_audit_events_7d} Critical (7d)`}
                tone="warn"
              />
            </Link>
          )}
        </div>

        <div className="inline-flex rounded-xl border border-(--text-primary)/10 bg-(--bg-card) p-0.5">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setFinancialDays(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                financialDays === d
                  ? "bg-(--accent-solid) text-(--accent-contrast)"
                  : "text-(--text-muted) hover:text-(--text-primary)"
              }`}
            >
              {d}D
            </button>
          ))}
        </div>
      </div>

      {/* Stat tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatTile
          label={isBn ? "মোট রেভিনিউ" : "Total Revenue"}
          value={revBdt}
          sub={isBn ? `গত ${financialDays} দিনে ৳${winRevBdt.toLocaleString()}` : `৳${winRevBdt.toLocaleString()} in last ${financialDays}d`}
          prefix="৳"
          icon={Banknote}
        />
        <StatTile
          label={isBn ? "নেট পজিশন" : "Net Position"}
          value={netPosition}
          sub={isBn ? `৳${paidPayouts.toLocaleString()} পরিশোধের পর` : `After ৳${paidPayouts.toLocaleString()} paid payouts`}
          prefix="৳"
          icon={TrendingUp}
        />
        <StatTile
          label={isBn ? "অপেক্ষমান পে-আউট" : "Pending Payouts"}
          value={pendingPayouts}
          sub={isBn ? "আইনজীবীদের প্রাপ্য" : "Owed to advocates"}
          prefix="৳"
          icon={TrendingDown}
        />
        <StatTile
          label={isBn ? "অব্যবহৃত ক্রেডিট দায়" : "Credit Liability"}
          value={outstandingCredits}
          sub={isBn ? `${totalUsers} ইউজার ও পুল মিলিয়ে (cr)` : `Unspent credits across ${totalUsers} accounts`}
          icon={Coins}
        />
      </div>

      {/* Unified 5-column Action Queue Strip */}
      <AdminCard className="overflow-hidden">
        <div className="grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-(--text-primary)/6">
          {attention.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="p-4 sm:p-5 hover:bg-(--bg-surface)/60 transition-colors cursor-pointer group flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-(--text-muted) group-hover:text-(--text-primary) transition-colors">
                  {item.label}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-(--text-muted) opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-2xl font-mono font-bold text-(--text-primary) tabular-nums">
                  {item.value}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-(--text-muted)">
                  <span className={`w-1.5 h-1.5 rounded-full ${item.value > 0 ? "bg-(--status-risk-med)" : "bg-(--status-risk-low)"}`} />
                  {item.value > 0 ? (isBn ? "অপেক্ষমান" : "Pending") : (isBn ? "সম্পন্ন" : "Clear")}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </AdminCard>

      {/* Time-Series Trend + AI & Funnel Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <AdminCard className="p-6 space-y-5 lg:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-(--text-primary)">
                {isBn ? "দৈনিক রেভিনিউ বনাম পে-আউট (BDT)" : "Daily Revenue vs Payouts (BDT)"}
              </h3>
              <p className="text-xs text-(--text-muted) mt-0.5">
                {isBn ? `গত ${financialDays} দিনের নগদ প্রবাহ` : `${financialDays}-day cashflow trend`}
              </p>
            </div>
            <span className="text-xs font-mono text-(--text-muted) shrink-0">
              {conversionPct}% checkout conv.
            </span>
          </div>
          <TrendBarChart
            series={financials?.daily_series || []}
            revenueLabel={isBn ? "রেভিনিউ" : "Revenue"}
            payoutLabel={isBn ? "পে-আউট" : "Payouts"}
          />
        </AdminCard>

        <AdminCard className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-(--text-primary)">
                {isBn ? "AI টেলিমেট্রি" : "AI Telemetry"}
              </h3>
              <p className="text-xs text-(--text-muted) mt-0.5">
                {isBn ? `গত ${financialDays} দিন` : `Last ${financialDays} days`}
              </p>
            </div>
            <Link href="/admin/health" className="text-xs font-medium text-(--text-muted) hover:text-(--text-primary)">
              Full Health →
            </Link>
          </div>
          <div className="divide-y divide-(--text-primary)/6 text-sm">
            {[
              { k: "Citation Verified", v: `${citationPct}%`, dot: citationPct >= 80 ? "bg-(--status-risk-low)" : "bg-(--status-risk-med)" },
              { k: "LLM Fallback", v: `${fallbackPct}%`, dot: fallbackPct <= 15 ? "bg-(--status-risk-low)" : "bg-(--status-risk-med)" },
              { k: "Chat P95 Latency", v: metrics?.performance.chat_p95_ms ? `${(metrics.performance.chat_p95_ms / 1000).toFixed(1)}s` : "—" },
              { k: "Audit P95 Latency", v: metrics?.performance.audit_p95_ms ? `${(metrics.performance.audit_p95_ms / 1000).toFixed(1)}s` : "—" },
              { k: "Chat Queries", v: String(metrics?.business.chat_queries ?? 0) },
              { k: "Contract Audits", v: String(metrics?.business.audits ?? 0) },
            ].map((item) => (
              <div key={item.k} className="py-2.5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs text-(--text-muted)">
                  {item.dot && <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />}
                  {item.k}
                </span>
                <span className="font-mono font-semibold text-(--text-primary) tabular-nums">{item.v}</span>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>

      {/* Demographics & Financial Meters */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AdminCard className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-(--text-primary)">
                {isBn ? "ইউজার ডেমোগ্রাফিক্স" : "User Demographics"}
              </h3>
              <p className="text-xs text-(--text-muted) mt-0.5">
                {isBn ? "রোল অনুযায়ী বিতরণ" : "Distribution by account role"}
              </p>
            </div>
            <span className="text-xs font-mono text-(--text-muted)">{totalUsers} {isBn ? "মোট" : "total"}</span>
          </div>
          <DonutChart
            segments={[
              { value: generalUsers, label: isBn ? "সাধারণ ইউজার" : "General Users" },
              { value: lawyerUsers, label: isBn ? "আইনজীবী" : "Lawyers" },
              { value: entUsers, label: isBn ? "এন্টারপ্রাইজ" : "Enterprise" },
            ]}
          />
        </AdminCard>

        <AdminCard className="p-6 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-(--text-primary)">
              {isBn ? "রেভিনিউ ও চেকআউট ফানেল" : "Revenue & Checkout Funnel"}
            </h3>
            <p className="text-xs text-(--text-muted) mt-0.5">
              {isBn ? "রেভিনিউ বনাম পেআউট (BDT)" : "Revenue vs payouts breakdown"}
            </p>
          </div>
          <div className="space-y-4">
            <HairlineMeter label={isBn ? "মোট রেভিনিউ" : "Total Revenue"} value={revBdt} max={revBdt} amount={`৳${revBdt.toLocaleString()}`} />
            <HairlineMeter label={isBn ? "আইনজীবীদের পরিশোধিত" : "Paid to Lawyers"} value={paidPayouts} max={revBdt} amount={`৳${paidPayouts.toLocaleString()}`} />
            <HairlineMeter label={isBn ? "অপেক্ষমান পে-আউট" : "Pending Payouts"} value={pendingPayouts} max={revBdt} amount={`৳${pendingPayouts.toLocaleString()}`} />
            <div className="flex flex-wrap gap-5 pt-2 text-xs font-mono text-(--text-muted)">
              <span>Approved: <strong className="text-(--text-primary)">{funnel["APPROVED"] || 0}</strong></span>
              <span>Pending: <strong className="text-(--text-primary)">{funnel["PENDING"] || 0}</strong></span>
              <span>Failed/Exp: <strong className="text-(--text-primary)">{(funnel["FAILED"] || 0) + (funnel["EXPIRED"] || 0) + (funnel["CANCELLED"] || 0)}</strong></span>
            </div>
          </div>
        </AdminCard>
      </div>

      {/* Recent security alerts preview */}
      {secWatch && secWatch.recent_alerts.length > 0 && (
        <AdminCard className="overflow-hidden">
          <div className="px-6 py-4 border-b border-(--text-primary)/8 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {secWatch.critical_audit_events_7d > 0 ? (
                <ShieldAlert className="w-4 h-4 text-(--status-risk-high)" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-(--status-risk-med)" />
              )}
              <h3 className="text-base font-semibold text-(--text-primary)">
                {isBn ? "সাম্প্রতিক নিরাপত্তা সতর্কতা" : "Recent Security & Audit Alerts"}
              </h3>
            </div>
            <Link href="/admin/audit-logs" className="text-xs font-medium text-(--text-muted) hover:text-(--text-primary)">
              View All →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-(--text-primary)/6">
                {secWatch.recent_alerts.slice(0, 4).map((a) => (
                  <tr key={a.id} className="hover:bg-(--bg-surface)/60 transition-colors">
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <StatusPill label={a.severity} tone={a.severity === "CRITICAL" ? "bad" : "warn"} />
                    </td>
                    <td className="px-6 py-3.5 font-mono text-xs font-semibold text-(--text-primary) whitespace-nowrap">
                      {a.action}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-(--text-muted) max-w-[440px] truncate">
                      {a.description}
                    </td>
                    <td className="px-6 py-3.5 text-right text-xs font-mono text-(--text-muted) whitespace-nowrap">
                      {a.timestamp ? new Date(a.timestamp).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>
      )}
    </div>
  );
}
