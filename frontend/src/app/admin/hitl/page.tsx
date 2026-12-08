"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useAdminData } from "../admin-data";
import { useNotification } from "@/context/NotificationContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  getAdminHitlQueue,
  getAdminLawyers,
  reassignAdminHitl,
  refundAdminHitl,
  AdminHitlItem,
  AdminLawyerDirectoryItem,
} from "@/lib/apiServices";
import { ReasonModal } from "../_components/modals";
import {
  AdminCard, SectionHeading, StatusPill, MonoChip, AdminButton, SelectInput,
  EmptyState, SkeletonRows, Modal, statusTone,
} from "@/components/admin/ui";
import { RefreshCw, RotateCcw, ArrowRightLeft, Clock, Loader2 } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// /admin/hitl — Live HITL Marketplace & SLA Command Center.
// ─────────────────────────────────────────────────────────────────────────────

export default function AdminHitlPage() {
  const { language } = useLanguage();
  const isBn = language === "bn";
  const { toast } = useNotification();
  const { load } = useAdminData();

  const [statusFilter, setStatusFilter] = useState("ACTIVE");
  const [items, setItems] = useState<AdminHitlItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [approvedLawyers, setApprovedLawyers] = useState<AdminLawyerDirectoryItem[]>([]);

  const [reassigning, setReassigning] = useState<AdminHitlItem | null>(null);
  const [targetLawyerId, setTargetLawyerId] = useState<string>("");
  const [reassignReason, setReassignReason] = useState("Admin SLA intervention");
  const [submittingReassign, setSubmittingReassign] = useState(false);

  const [refunding, setRefunding] = useState<AdminHitlItem | null>(null);

  const fetchQueue = useCallback(async () => {
    setLoading(true);
    try {
      const [q, lawyers] = await Promise.all([
        getAdminHitlQueue(statusFilter),
        getAdminLawyers({ status: "APPROVED" }),
      ]);
      setItems(q);
      setApprovedLawyers(lawyers);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchQueue();
  }, [fetchQueue]);

  const handleReassign = async () => {
    if (!reassigning) return;
    setSubmittingReassign(true);
    try {
      const lid = targetLawyerId ? parseInt(targetLawyerId, 10) : null;
      await reassignAdminHitl(reassigning.memo_id, lid, reassignReason.trim() || "Admin SLA reassignment");
      toast.success(lid ? "Task reassigned directly to advocate." : "Task re-queued to matching algorithm.");
      setReassigning(null);
      fetchQueue();
      load(true);
    } catch (e: any) {
      toast.error(e?.message || "Failed to reassign task.");
    } finally {
      setSubmittingReassign(false);
    }
  };

  const handleRefund = async (reason: string) => {
    if (!refunding) return;
    const res = await refundAdminHitl(refunding.memo_id, reason);
    toast.success(`Refunded ${res.refunded_credits} credits to client.`);
    fetchQueue();
    load(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SectionHeading
          title={isBn ? "HITL মার্কেটপ্লেস ও SLA মনিটর" : "HITL Marketplace & SLA Monitor"}
          sub={isBn ? "আটকে থাকা রিভিউ রি-অ্যাসাইন বা রিফান্ড করুন" : "Monitor lawyer SLAs, reassign stuck offers, or force-refund disputes"}
          count={items.length}
        />
        <div className="flex items-center gap-2">
          <SelectInput
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "ACTIVE", label: "Active & Disputed" },
              { value: "ALL", label: "All HITL Tasks" },
              { value: "QUEUED_FOR_LAWYER", label: "Queued" },
              { value: "OFFERED", label: "Offered (3h)" },
              { value: "ASSIGNED", label: "Assigned" },
              { value: "IN_REVIEW", label: "In Review" },
              { value: "DISPUTED", label: "Disputed" },
              { value: "EXPIRED", label: "SLA Expired" },
              { value: "COMPLETED", label: "Completed" },
              { value: "REFUNDED", label: "Refunded" },
            ]}
          />
          <AdminButton variant="outline" onClick={fetchQueue}>
            <RefreshCw className="w-3.5 h-3.5" /> {isBn ? "রিফ্রেশ" : "Refresh"}
          </AdminButton>
        </div>
      </div>

      {loading ? (
        <SkeletonRows rows={4} />
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const isTerminal = ["COMPLETED", "REFUNDED"].includes(item.hitl_status);
            const urgentSla = item.days_until_deadline !== null && item.days_until_deadline !== undefined && item.days_until_deadline < 1;
            return (
              <AdminCard key={item.memo_id} className="p-5">
                <div className="flex flex-col lg:flex-row justify-between gap-4">
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-(--text-muted)">MEMO #{item.memo_id}</span>
                      <StatusPill
                        label={item.hitl_status}
                        tone={item.hitl_status === "DISPUTED" || item.hitl_status === "EXPIRED" ? "bad" : item.hitl_status === "COMPLETED" ? "good" : "warn"}
                        pulse={urgentSla && !isTerminal}
                      />
                      <MonoChip>RISK: {item.overall_risk} ({item.risk_score})</MonoChip>
                      <MonoChip>{item.hitl_credits_paid} CR PAID</MonoChip>
                    </div>
                    <h3 className="text-sm font-bold text-(--text-primary) truncate">{item.contract_title}</h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-(--text-muted)">
                      <span>Client: <strong className="text-(--text-primary)">{item.client_name}</strong> ({item.client_email})</span>
                      {item.assigned_lawyer_name && (
                        <span>Assigned: <strong className="text-(--text-primary)">{item.assigned_lawyer_name}</strong></span>
                      )}
                      {!item.assigned_lawyer_name && item.current_offer_lawyer_name && (
                        <span>Offered to: <strong className="text-(--text-primary)">{item.current_offer_lawyer_name}</strong></span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {item.days_until_deadline != null && !isTerminal && (
                        <MonoChip className={urgentSla ? "border-(--status-risk-high)/40 text-(--status-risk-high)" : ""}>
                          <Clock className="w-3 h-3" /> Global SLA: {item.days_until_deadline}d left
                        </MonoChip>
                      )}
                      {item.hours_until_submit != null && !isTerminal && (
                        <MonoChip>Submit SLA: {item.hours_until_submit}h left</MonoChip>
                      )}
                    </div>
                    {item.dispute_reason && (
                      <p className="text-xs text-(--status-risk-high) bg-(--bg-surface) p-2.5 rounded-xl border border-(--status-risk-high)/20">
                        Dispute: {item.dispute_reason}
                      </p>
                    )}
                  </div>
                  {!isTerminal && (
                    <div className="flex items-start gap-2 shrink-0">
                      <AdminButton
                        variant="outline"
                        onClick={() => {
                          setReassigning(item);
                          setTargetLawyerId("");
                          setReassignReason("Admin SLA intervention");
                        }}
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" /> Reassign
                      </AdminButton>
                      <AdminButton variant="danger" onClick={() => setRefunding(item)}>
                        <RotateCcw className="w-3.5 h-3.5" /> Force Refund
                      </AdminButton>
                    </div>
                  )}
                </div>
              </AdminCard>
            );
          })}
          {items.length === 0 && (
            <EmptyState message={isBn ? "এই ফিল্টারে কোনো HITL টাস্ক নেই।" : "No HITL tasks match the current filter."} />
          )}
        </div>
      )}

      {reassigning && (
        <Modal open onClose={() => setReassigning(null)} title={`Reassign Memo #${reassigning.memo_id}`} icon={ArrowRightLeft}>
          <div className="space-y-4">
            <p className="text-xs text-(--text-muted)">{reassigning.contract_title}</p>
            <div className="space-y-1.5">
              <label className="block text-[10px] font-mono uppercase tracking-wider text-(--text-muted)">
                Target Approved Advocate (or leave auto-requeue)
              </label>
              <select
                value={targetLawyerId}
                onChange={(e) => setTargetLawyerId(e.target.value)}
                className="w-full p-2.5 rounded-xl text-xs bg-(--bg-surface) border border-(--text-primary)/15 text-(--text-primary)"
              >
                <option value="">Auto-requeue via Matching Algorithm</option>
                {approvedLawyers.map((l) => (
                  <option key={l.lawyer_id} value={l.lawyer_id}>
                    {l.full_name} ({l.bar_council_id}) · Active: {l.active_task_count}/{l.max_concurrent_tasks}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={reassignReason}
              onChange={(e) => setReassignReason(e.target.value)}
              placeholder="Audit reason..."
              className="w-full p-2.5 rounded-xl text-xs bg-(--bg-surface) border border-(--text-primary)/15 text-(--text-primary)"
            />
            <div className="flex justify-end gap-2">
              <AdminButton variant="ghost" onClick={() => setReassigning(null)}>Cancel</AdminButton>
              <AdminButton variant="solid" onClick={handleReassign} disabled={submittingReassign}>
                {submittingReassign ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowRightLeft className="w-3.5 h-3.5" />}
                Confirm Reassign
              </AdminButton>
            </div>
          </div>
        </Modal>
      )}

      {refunding && (
        <ReasonModal
          title={`Force Refund Memo #${refunding.memo_id}`}
          subject={`${refunding.contract_title} — returns ${refunding.hitl_credits_paid} credits to ${refunding.client_email}.`}
          confirmLabel="Confirm Refund"
          onClose={() => setRefunding(null)}
          onConfirm={handleRefund}
        />
      )}
    </div>
  );
}
