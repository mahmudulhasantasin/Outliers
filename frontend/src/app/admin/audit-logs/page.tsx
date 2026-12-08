"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { getAdminAuditLogs, AdminAuditLogEntry } from "@/lib/apiServices";
import {
  AdminCard, SectionHeading, StatusPill, MonoChip, AdminButton, SearchInput, SelectInput,
  EmptyState, SkeletonRows,
} from "@/components/admin/ui";
import { RefreshCw, ChevronDown, ChevronRight } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// /admin/audit-logs — Immutable Admin & Security Audit Trail.
// ─────────────────────────────────────────────────────────────────────────────

export default function AdminAuditLogsPage() {
  const { language } = useLanguage();
  const isBn = language === "bn";

  const [logs, setLogs] = useState<AdminAuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [severity, setSeverity] = useState("ALL");
  const [entity, setEntity] = useState("ALL");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAdminAuditLogs({
        severity,
        target_entity: entity,
        search,
        limit: 150,
      });
      setLogs(data);
    } finally {
      setLoading(false);
    }
  }, [severity, entity, search]);

  useEffect(() => {
    const t = setTimeout(fetchLogs, 250);
    return () => clearTimeout(t);
  }, [fetchLogs]);

  return (
    <div className="space-y-4">
      <SectionHeading
        title={isBn ? "ইমিউটেবল অডিট লগ" : "Immutable Audit Logs"}
        sub={isBn ? "পেমেন্ট, ক্রেডিট, সাসপেনশন ও HITL পরিবর্তনের পূর্ণ রেকর্ড" : "Track all administrative actions, credit changes, and security events"}
        count={logs.length}
      />

      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={isBn ? "ইমেইল বা বিবরণ..." : "Search actor email or description..."}
        />
        <SelectInput
          value={severity}
          onChange={setSeverity}
          options={[
            { value: "ALL", label: "All Severities" },
            { value: "INFO", label: "INFO" },
            { value: "WARNING", label: "WARNING" },
            { value: "CRITICAL", label: "CRITICAL" },
          ]}
        />
        <SelectInput
          value={entity}
          onChange={setEntity}
          options={[
            { value: "ALL", label: "All Entities" },
            { value: "user", label: "User" },
            { value: "lawyer_profile", label: "Lawyer" },
            { value: "enterprise", label: "Enterprise" },
            { value: "payment", label: "Payment" },
            { value: "withdrawal", label: "Withdrawal" },
            { value: "contract_memo", label: "HITL Memo" },
            { value: "credit_package", label: "Package" },
          ]}
        />
        <AdminButton variant="outline" onClick={fetchLogs}>
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </AdminButton>
      </div>

      {loading ? (
        <SkeletonRows rows={6} />
      ) : (
        <div className="space-y-2.5">
          {logs.map((l) => {
            const hasDiff = Boolean(l.before || l.after);
            const isOpen = expandedId === l.id;
            return (
              <AdminCard key={l.id} className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <StatusPill
                        label={l.severity}
                        tone={l.severity === "CRITICAL" ? "bad" : l.severity === "WARNING" ? "warn" : "neutral"}
                      />
                      <span className="font-mono text-xs font-bold text-(--text-primary)">{l.action}</span>
                      {l.target_entity && (
                        <MonoChip>{l.target_entity}{l.target_id != null ? ` #${l.target_id}` : ""}</MonoChip>
                      )}
                    </div>
                    <p className="text-xs text-(--text-primary)">{l.description || "—"}</p>
                    <p className="text-[10px] font-mono text-(--text-muted)">
                      Actor: {l.actor_email || "system"} ({l.actor_role || "—"}) ·{" "}
                      {new Date(l.timestamp).toLocaleString("en-GB")}
                    </p>
                  </div>
                  {hasDiff && (
                    <AdminButton
                      variant="ghost"
                      onClick={() => setExpandedId(isOpen ? null : l.id)}
                      className="shrink-0"
                    >
                      {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                      State Diff
                    </AdminButton>
                  )}
                </div>
                {isOpen && hasDiff && (
                  <div className="mt-3 pt-3 border-t border-(--text-primary)/8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] font-mono">
                    <div className="p-2.5 rounded-xl bg-(--bg-surface)">
                      <span className="block text-[9px] uppercase text-(--text-muted) mb-1">Before</span>
                      <pre className="whitespace-pre-wrap break-all text-(--text-primary)">
                        {JSON.stringify(l.before || {}, null, 2)}
                      </pre>
                    </div>
                    <div className="p-2.5 rounded-xl bg-(--bg-surface)">
                      <span className="block text-[9px] uppercase text-(--text-muted) mb-1">After</span>
                      <pre className="whitespace-pre-wrap break-all text-(--text-primary)">
                        {JSON.stringify(l.after || {}, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
              </AdminCard>
            );
          })}
          {logs.length === 0 && (
            <EmptyState message={isBn ? "কোনো অডিট লগ পাওয়া যায়নি।" : "No audit entries match the current filter."} />
          )}
        </div>
      )}
    </div>
  );
}
