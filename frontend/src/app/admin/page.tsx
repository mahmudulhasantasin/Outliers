"use client";

import React from "react";
import Link from "next/link";
import { useAdminData } from "./admin-data";
import { useLanguage } from "@/context/LanguageContext";
import { StatTile, AdminCard, Eyebrow, Skeleton, SkeletonRows, ErrorBanner, StatusPill, MonoChip } from "@/components/admin/ui";
import { DonutChart, HairlineMeter, TrendBarChart } from "@/components/admin/charts";
import {
  Banknote, TrendingDown, TrendingUp, Coins, Activity, DollarSign,
  ShieldAlert, Cpu, AlertTriangle, Scale, SlidersHorizontal,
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
      <AdminCard className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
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
            <StatusPill label={sandboxOn ? "Upload Sandbox ON" : "Sandbox OFF"} tone={sandboxOn ? "good" : "warn"} />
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
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-(--text-primary)/12 bg-(--bg-surface) p-0.5">
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setFinancialDays(d)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-colors cursor-pointer ${
                  financialDays === d
                    ? "bg-(--accent-solid) text-(--accent-contrast) shadow-xs"
                    : "text-(--text-muted) hover:text-(--text-primary)"
                }`}
              >
                {d}D
              </button>
            ))}
          </div>
          <Link
            href="/admin/operations"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold border border-(--text-primary)/15 bg-(--bg-surface) hover:bg-(--bg-card) text-(--text-primary) transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {isBn ? "প্যাকেজ ও ফ্ল্যাগ" : "Packages & Flags"}
          </Link>
        </div>
      </AdminCard>

      {/* Stat tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatTile
          label={isBn ? "মোট রেভিনিউ" : "Total Revenue"}
          value={revBdt}
          sub={isBn ? `গত ${financialDays} দিনে ৳${winRevBdt.toLocaleString()}` : `৳${winRevBdt.toLocaleString()} in last ${financialDays}d`}
          prefix="৳"
          icon={Banknote}
          iconTone="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        />
        <StatTile
          label={isBn ? "নেট পজিশন" : "Net Position"}
          value={netPosition}
          sub={isBn ? `৳${paidPayouts.toLocaleString()} পরিশোধের পর` : `After ৳${paidPayouts.toLocaleString()} paid payouts`}
          prefix="৳"
          icon={TrendingUp}
          iconTone="bg-sky-500/10 text-sky-600 dark:text-sky-400"
        />
        <StatTile
          label={isBn ? "অপেক্ষমান পে-আউট" : "Pending Payouts"}
          value={pendingPayouts}
          sub={isBn ? "আইনজীবীদের প্রাপ্য" : "Owed to advocates"}
          prefix="৳"
          icon={TrendingDown}
          iconTone="bg-amber-500/10 text-amber-600 dark:text-amber-400"
        />
        <StatTile
          label={isBn ? "অব্যবহৃত ক্রেডিট দায়" : "Credit Liability"}
          value={outstandingCredits}
          sub={isBn ? `${totalUsers} ইউজার ও পুল মিলিয়ে (cr)` : `Unspent credits across ${totalUsers} accounts`}
          icon={Coins}
          iconTone="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
        />
      </div>

      {/* Time-Series Trend + AI & Funnel Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <AdminCard className="p-6 space-y-4 lg:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <Eyebrow>{isBn ? `গত ${financialDays} দিনের ট্রেন্ড` : `${financialDays}-DAY CASHFLOW TREND`}</Eyebrow>
              <h3 className="text-sm font-serif font-bold text-(--text-primary) mt-0.5 flex items-center gap-2">
                <DollarSign className="w-3.5 h-3.5 text-(--text-muted)" />
                {isBn ? "দৈনিক রেভিনিউ বনাম পে-আউট (BDT)" : "Daily Revenue vs Payouts (BDT)"}
              </h3>
            </div>
            <MonoChip>{conversionPct}% CHECKOUT CONV.</MonoChip>
          </div>
          <TrendBarChart
            series={financials?.daily_series || []}
            revenueLabel={isBn ? "রেভিনিউ" : "Revenue"}
            payoutLabel={isBn ? "পে-আউট" : "Payouts"}
          />
        </AdminCard>

        <AdminCard className="p-6 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <Eyebrow>{isBn ? "AI ও মার্কেটপ্লেস টেলিমেট্রি" : "AI & MARKETPLACE TELEMETRY"}</Eyebrow>
              <h3 className="text-sm font-serif font-bold text-(--text-primary) mt-0.5 flex items-center gap-2">
                <Cpu className="w-3.5 h-3.5 text-(--text-muted)" />
                {isBn ? `গত ${financialDays} দিন` : `Last ${financialDays} Days`}
              </h3>
            </div>
            <Link href="/admin/health" className="text-[10px] font-mono underline text-(--text-muted) hover:text-(--text-primary)">
              Full Health →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { k: "Citation Verified", v: `${citationPct}%`, dot: citationPct >= 80 ? "bg-(--status-risk-low)" : "bg-(--status-risk-med)" },
              { k: "LLM Fallback", v: `${fallbackPct}%`, dot: fallbackPct <= 15 ? "bg-(--status-risk-low)" : "bg-(--status-risk-med)" },
              { k: "Chat P95", v: metrics?.performance.chat_p95_ms ? `${(metrics.performance.chat_p95_ms / 1000).toFixed(1)}s` : "—" },
              { k: "Audit P95", v: metrics?.performance.audit_p95_ms ? `${(metrics.performance.audit_p95_ms / 1000).toFixed(1)}s` : "—" },
              { k: "Chat Queries", v: String(metrics?.business.chat_queries ?? 0) },
              { k: "Contract Audits", v: String(metrics?.business.audits ?? 0) },
            ].map((item) => (
              <div key={item.k} className="p-2.5 rounded-xl bg-(--bg-surface) border border-(--text-primary)/8">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-[9px] font-mono uppercase tracking-wider text-(--text-muted)">{item.k}</p>
                  {item.dot && <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />}
                </div>
                <p className="text-sm font-mono font-bold text-(--text-primary) mt-0.5 tabular-nums">{item.v}</p>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>

      {/* Demographics & Financial Meters */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AdminCard className="p-6 space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <Eyebrow>{isBn ? "ইউজার ডেমোগ্রাফিক্স" : "USER DEMOGRAPHICS"}</Eyebrow>
              <h3 className="text-sm font-serif font-bold text-(--text-primary) mt-0.5 flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-(--text-muted)" />
                {isBn ? "রোল অনুযায়ী বিতরণ" : "Distribution by role"}
              </h3>
            </div>
            <StatusPill label={`${totalUsers} ${isBn ? "মোট" : "total"}`} />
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
            <Eyebrow>{isBn ? "আর্থিক ও চেকআউট বিবরণ" : "FINANCIALS & CHECKOUT FUNNEL"}</Eyebrow>
            <h3 className="text-sm font-serif font-bold text-(--text-primary) mt-0.5 flex items-center gap-2">
              <Scale className="w-3.5 h-3.5 text-(--text-muted)" />
              {isBn ? "রেভিনিউ বনাম পেআউট (BDT)" : "Revenue vs payouts (BDT)"}
            </h3>
          </div>
          <div className="space-y-4 pt-1">
            <HairlineMeter label={isBn ? "মোট রেভিনিউ" : "Total Revenue"} value={revBdt} max={revBdt} amount={`৳${revBdt.toLocaleString()}`} />
            <HairlineMeter label={isBn ? "আইনজীবীদের পরিশোধিত" : "Paid to Lawyers"} value={paidPayouts} max={revBdt} amount={`৳${paidPayouts.toLocaleString()}`} />
            <HairlineMeter label={isBn ? "অপেক্ষমান পে-আউট" : "Pending Payouts"} value={pendingPayouts} max={revBdt} amount={`৳${pendingPayouts.toLocaleString()}`} />
            <div className="flex flex-wrap gap-2 pt-1 border-t border-(--text-primary)/8">
              <MonoChip>APPROVED: {funnel["APPROVED"] || 0}</MonoChip>
              <MonoChip>PENDING: {funnel["PENDING"] || 0}</MonoChip>
              <MonoChip>FAILED/EXP: {(funnel["FAILED"] || 0) + (funnel["EXPIRED"] || 0) + (funnel["CANCELLED"] || 0)}</MonoChip>
            </div>
          </div>
        </AdminCard>
      </div>

      {/* Needs-attention row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {attention.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={`p-4 rounded-2xl border bg-(--bg-card) hover:bg-(--bg-surface) transition-colors cursor-pointer block ${
              item.value > 0 ? "border-(--status-risk-med)/40" : "border-(--text-primary)/10"
            }`}
          >
            <p className="text-[10px] font-mono uppercase tracking-widest text-(--text-muted) mb-1">{item.label}</p>
            <p className="text-3xl font-mono font-bold text-(--text-primary) tabular-nums">{item.value}</p>
            <div className="flex items-center gap-1.5 text-[10px] text-(--text-muted) mt-1 font-medium">
              <span className={`w-1.5 h-1.5 rounded-full ${item.value > 0 ? "bg-(--status-risk-med) animate-pulse" : "bg-(--status-risk-low)"}`} />
              {item.value > 0 ? (isBn ? "মনোযোগ প্রয়োজন" : "Needs attention") : (isBn ? "সব সম্পন্ন" : "All clear")}
            </div>
          </Link>
        ))}
      </div>

      {/* Recent security alerts preview */}
      {secWatch && secWatch.recent_alerts.length > 0 && (
        <AdminCard className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {secWatch.critical_audit_events_7d > 0 ? (
                <ShieldAlert className="w-4 h-4 text-(--status-risk-high)" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-(--status-risk-med)" />
              )}
              <Eyebrow>{isBn ? "সাম্প্রতিক নিরাপত্তা ও অডিট সতর্কতা" : "RECENT SECURITY & AUDIT ALERTS"}</Eyebrow>
            </div>
            <Link href="/admin/audit-logs" className="text-[11px] font-mono underline text-(--text-muted) hover:text-(--text-primary)">
              View All →
            </Link>
          </div>
          <div className="divide-y divide-(--text-primary)/8">
            {secWatch.recent_alerts.slice(0, 4).map((a) => (
              <div key={a.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <StatusPill label={a.severity} tone={a.severity === "CRITICAL" ? "bad" : "warn"} />
                  <span className="font-mono font-bold text-(--text-primary)">{a.action}</span>
                  <span className="text-(--text-muted) truncate">{a.description}</span>
                </div>
                <span className="text-[10px] font-mono text-(--text-muted) shrink-0">
                  {a.timestamp ? new Date(a.timestamp).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : ""}
                </span>
              </div>
            ))}
          </div>
        </AdminCard>
      )}
    </div>
  );
}
