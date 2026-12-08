"use client";

import React from "react";
import { useAdminData } from "../admin-data";
import { useLanguage } from "@/context/LanguageContext";
import {
  AdminCard, SectionHeading, Eyebrow, StatusPill, MonoChip, SkeletonRows,
} from "@/components/admin/ui";
import { Activity, Cpu, Database, ShieldAlert, Lock, Clock } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// /admin/health — AI Quality, Latency Percentiles, Dependency Probes,
// Upload Security Posture, Cron Heartbeats & Security Watchlist.
// ─────────────────────────────────────────────────────────────────────────────

export default function AdminHealthPage() {
  const { language } = useLanguage();
  const isBn = language === "bn";
  const { isLoading, metrics, systemHealth, financialDays } = useAdminData();

  if (isLoading) return <SkeletonRows rows={5} />;

  const deps = systemHealth?.dependencies;
  const uploadSec = systemHealth?.upload_security;
  const cron = systemHealth?.cron;
  const sec = systemHealth?.security_watchlist;

  return (
    <div className="space-y-6">
      <SectionHeading
        title={isBn ? "AI টেলিমেট্রি ও সিস্টেম হেলথ" : "AI Telemetry & System Health"}
        sub={isBn ? `গত ${financialDays} দিনের পারফরম্যান্স, ডিপেনডেন্সি প্রোব ও নিরাপত্তা ওয়াচলিস্ট` : `Last ${financialDays}d AI quality, dependency probes, cron heartbeats & security watchlist`}
      />

      {/* AI Quality & Latency */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AdminCard className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-(--text-muted)" />
            <Eyebrow>AI QUALITY & PIPELINE METRICS ({financialDays}D)</Eyebrow>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { k: "Citation Verified", v: `${Math.round((metrics?.ai_quality.citation_verify_rate || 0) * 100)}%`, sub: `${metrics?.ai_quality.citation_verified ?? 0}/${metrics?.ai_quality.citation_total ?? 0}` },
              { k: "LLM Fallback Rate", v: `${Math.round((metrics?.ai_quality.llm_fallback_rate || 0) * 100)}%`, sub: `${metrics?.ai_quality.llm_total_calls ?? 0} calls` },
              { k: "HITL Completion", v: `${Math.round((metrics?.business.hitl_completion_rate || 0) * 100)}%`, sub: `${metrics?.business.hitl_completed ?? 0}/${metrics?.business.hitl_requests ?? 0}` },
              { k: "Chat P50 / P95", v: metrics?.performance.chat_p50_ms ? `${(metrics.performance.chat_p50_ms / 1000).toFixed(1)}s` : "—", sub: `P95: ${metrics?.performance.chat_p95_ms ? `${(metrics.performance.chat_p95_ms / 1000).toFixed(1)}s` : "—"}` },
              { k: "Audit P50 / P95", v: metrics?.performance.audit_p50_ms ? `${(metrics.performance.audit_p50_ms / 1000).toFixed(1)}s` : "—", sub: `P95: ${metrics?.performance.audit_p95_ms ? `${(metrics.performance.audit_p95_ms / 1000).toFixed(1)}s` : "—"}` },
              { k: "Volume", v: String((metrics?.business.chat_queries ?? 0) + (metrics?.business.audits ?? 0)), sub: `${metrics?.business.chat_queries ?? 0} chat · ${metrics?.business.audits ?? 0} audit` },
            ].map((m) => (
              <div key={m.k} className="p-3 rounded-xl bg-(--bg-surface) border border-(--text-primary)/8">
                <p className="text-[9px] font-mono uppercase tracking-wider text-(--text-muted)">{m.k}</p>
                <p className="text-lg font-mono font-bold text-(--text-primary) mt-0.5 tabular-nums">{m.v}</p>
                <p className="text-[10px] text-(--text-muted) mt-0.5">{m.sub}</p>
              </div>
            ))}
          </div>
        </AdminCard>

        {/* Infrastructure & Upload Security Posture */}
        <AdminCard className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-(--text-muted)" />
              <Eyebrow>DEPENDENCIES & UPLOAD SECURITY</Eyebrow>
            </div>
            {systemHealth?.environment && <MonoChip>{systemHealth.environment.toUpperCase()}</MonoChip>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-(--bg-surface) flex items-center justify-between">
              <span className="font-medium">PostgreSQL</span>
              <StatusPill label={deps?.database.ok ? `OK (${deps.database.latency_ms}ms)` : "DOWN"} tone={deps?.database.ok ? "good" : "bad"} />
            </div>
            <div className="p-3 rounded-xl bg-(--bg-surface) flex items-center justify-between">
              <span className="font-medium">Qdrant Vector</span>
              <StatusPill label={deps?.qdrant.ok ? "Connected" : "Error"} tone={deps?.qdrant.ok ? "good" : "bad"} />
            </div>
            <div className="p-3 rounded-xl bg-(--bg-surface) flex items-center justify-between">
              <span className="font-medium">Supabase Storage</span>
              <StatusPill label={deps?.supabase_storage.configured ? "Configured" : "Missing"} tone={deps?.supabase_storage.configured ? "good" : "warn"} />
            </div>
            <div className="p-3 rounded-xl bg-(--bg-surface) flex items-center justify-between">
              <span className="font-medium">SSLCommerz</span>
              <StatusPill label={deps?.sslcommerz.configured ? (deps.sslcommerz.sandbox ? "Sandbox" : "Live") : "Missing"} tone={deps?.sslcommerz.configured ? "good" : "warn"} />
            </div>
            <div className="p-3 rounded-xl bg-(--bg-surface) flex items-center justify-between">
              <span className="font-medium">Sandbox Parser</span>
              <StatusPill label={uploadSec?.sandbox_parser_enabled ? `ON (${uploadSec.sandbox_timeout_s}s)` : "OFF"} tone={uploadSec?.sandbox_parser_enabled ? "good" : "warn"} />
            </div>
            <div className="p-3 rounded-xl bg-(--bg-surface) flex items-center justify-between">
              <span className="font-medium">ClamAV Scanner</span>
              <StatusPill label={uploadSec?.clamav_enabled ? (uploadSec.clamav_required ? "Required" : "Enabled") : "Disabled"} tone={uploadSec?.clamav_enabled ? "good" : "neutral"} />
            </div>
          </div>
          {deps?.llm_providers && (
            <div className="flex flex-wrap gap-2 pt-1">
              <MonoChip>PRIMARY: {deps.llm_providers.primary.toUpperCase()}</MonoChip>
              <MonoChip>GEMINI: {deps.llm_providers.gemini_configured ? "YES" : "NO"}</MonoChip>
              <MonoChip>ZAI: {deps.llm_providers.zai_configured ? "YES" : "NO"}</MonoChip>
              <MonoChip>GROQ: {deps.llm_providers.groq_configured ? "YES" : "NO"}</MonoChip>
            </div>
          )}
        </AdminCard>
      </div>

      {/* Cron Heartbeats + Security Watchlist */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AdminCard className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-(--text-muted)" />
              <Eyebrow>BACKGROUND SCHEDULER (APSCHEDULER)</Eyebrow>
            </div>
            <StatusPill label={cron?.running ? "Running" : "Stopped"} tone={cron?.running ? "good" : "bad"} />
          </div>
          <div className="space-y-2.5">
            {Object.entries(cron?.heartbeats || {}).map(([jobId, hb]) => (
              <div key={jobId} className="p-3 rounded-xl bg-(--bg-surface) border border-(--text-primary)/8 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-mono font-bold text-(--text-primary)">{jobId}</p>
                  <p className="text-[10px] text-(--text-muted)">
                    Runs: {hb.run_count} · Last: {hb.last_run_at ? new Date(hb.last_run_at).toLocaleString("en-GB") : "Not yet run"}
                  </p>
                  {hb.last_error && <p className="text-[10px] text-(--status-risk-high) mt-1">{hb.last_error}</p>}
                </div>
                <StatusPill label={hb.last_status.toUpperCase()} tone={hb.last_status === "error" ? "bad" : hb.last_status === "ok" ? "good" : "neutral"} />
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-(--text-muted)" />
            <Eyebrow>SECURITY WATCHLIST</Eyebrow>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-(--bg-surface) text-center">
              <p className="text-[9px] font-mono uppercase text-(--text-muted)">OTP Locked</p>
              <p className="text-xl font-mono font-bold text-(--text-primary) mt-1">{sec?.otp_locked_users ?? 0}</p>
            </div>
            <div className="p-3 rounded-xl bg-(--bg-surface) text-center">
              <p className="text-[9px] font-mono uppercase text-(--text-muted)">Suspended</p>
              <p className="text-xl font-mono font-bold text-(--text-primary) mt-1">{sec?.suspended_users ?? 0}</p>
            </div>
            <div className="p-3 rounded-xl bg-(--bg-surface) text-center">
              <p className="text-[9px] font-mono uppercase text-(--text-muted)">Critical (7d)</p>
              <p className="text-xl font-mono font-bold text-(--text-primary) mt-1">{sec?.critical_audit_events_7d ?? 0}</p>
            </div>
          </div>
          <div className="space-y-2">
            {(sec?.recent_alerts || []).slice(0, 5).map((a) => (
              <div key={a.id} className="p-2.5 rounded-xl bg-(--bg-surface) flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <Lock className="w-3 h-3 text-(--text-muted) shrink-0" />
                  <span className="font-mono font-bold text-(--text-primary) shrink-0">{a.action}</span>
                  <span className="text-(--text-muted) truncate">{a.description}</span>
                </div>
                <StatusPill label={a.severity} tone={a.severity === "CRITICAL" ? "bad" : "warn"} />
              </div>
            ))}
            {(sec?.recent_alerts || []).length === 0 && (
              <p className="text-xs text-(--text-muted) py-4 text-center">No recent security alerts.</p>
            )}
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
