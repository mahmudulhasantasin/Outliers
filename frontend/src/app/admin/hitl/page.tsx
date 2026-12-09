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
  AdminCard, SectionHeading, StatusPill, AdminButton, SelectInput,
  EmptyState, SkeletonRows, Modal, DetailGrid, DetailRow,
} from "@/components/admin/ui";
import { RefreshCw, RotateCcw, ArrowRightLeft, Loader2, Eye } from "lucide-react";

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
  const [selectedItem, setSelectedItem] = useState<AdminHitlItem | null>(null);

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

  const formatSla = (item: AdminHitlItem) => {
    if (["COMPLETED", "REFUNDED"].includes(item.hitl_status)) return "Closed";
    if (item.hours_until_submit != null) {
      return item.hours_until_submit < 0
        ? `Overdue ${Math.abs(item.hours_until_submit).toFixed(1)}h`
        : `${item.hours_until_submit.toFixed(1)}h left`;
    }
    if (item.days_until_deadline != null) {
      return item.days_until_deadline < 0
        ? `Overdue ${Math.abs(item.days_until_deadline).toFixed(1)}d`
        : `${item.days_until_deadline}d left`;
    }
    return "—";
  };

  return (
    <div className="space-y-5">
      <SectionHeading
        title={isBn ? "HITL মার্কেটপ্লেস ও SLA মনিটর" : "HITL Marketplace & SLA Monitor"}
        sub={isBn ? "আটকে থাকা রিভিউ রি-অ্যাসাইন বা রিফান্ড করুন" : "Monitor lawyer SLAs, reassign stuck offers, or force-refund disputes"}
        count={items.length}
      />

      <div className="flex flex-wrap items-center gap-2">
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

      {loading ? (
        <SkeletonRows rows={4} />
      ) : (
        <AdminCard className="overflow-hidden">
          {items.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-(--text-primary)/8 text-xs font-semibold text-(--text-muted)">
                    <th className="px-6 py-4">{isBn ? "চুক্তি ও ক্লায়েন্ট" : "Contract & Client"}</th>
                    <th className="px-6 py-4">{isBn ? "ঝুঁকি ও ক্রেডিট" : "Risk & Credits"}</th>
                    <th className="px-6 py-4">{isBn ? "স্ট্যাটাস ও আইনজীবী" : "Status & Advocate"}</th>
                    <th className="px-6 py-4">{isBn ? "SLA" : "SLA"}</th>
                    <th className="px-6 py-4 text-right">{isBn ? "অ্যাকশন" : "Actions"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-(--text-primary)/6">
                  {items.map((item) => {
                    const isTerminal = ["COMPLETED", "REFUNDED"].includes(item.hitl_status);
                    const overdue =
                      (item.hours_until_submit != null && item.hours_until_submit < 0) ||
                      (item.days_until_deadline != null && item.days_until_deadline < 1);
                    const advocateName = item.assigned_lawyer_name || item.current_offer_lawyer_name;

                    return (
                      <tr
                        key={item.memo_id}
                        onClick={() => setSelectedItem(item)}
                        className="hover:bg-(--bg-surface)/60 transition-colors cursor-pointer"
                      >
                        <td className="px-6 py-4">
                          <p className="font-semibold text-(--text-primary) truncate max-w-[260px]" title={item.contract_title}>
                            {item.contract_title}
                          </p>
                          <p className="text-xs text-(--text-muted) mt-0.5 truncate max-w-[260px]">
                            #{item.memo_id} · {item.client_name} ({item.client_email})
                          </p>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          <p className="font-medium text-(--text-primary)">
                            {item.overall_risk} ({item.risk_score})
                          </p>
                          <p className="text-xs font-mono text-(--text-muted) mt-0.5">
                            {item.hitl_credits_paid.toLocaleString()} cr
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <StatusPill
                            label={item.hitl_status.replace(/_/g, " ")}
                            tone={item.hitl_status === "DISPUTED" || item.hitl_status === "EXPIRED" ? "bad" : item.hitl_status === "COMPLETED" ? "good" : "warn"}
                          />
                          <p className="text-xs text-(--text-muted) mt-1 truncate max-w-[200px]">
                            {advocateName || (isBn ? "আইনজীবী অপেক্ষমাণ" : "Awaiting advocate")}
                          </p>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`text-sm font-mono font-medium ${overdue && !isTerminal ? "text-(--status-risk-high)" : "text-(--text-primary)"}`}>
                            {formatSla(item)}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex items-center justify-end gap-2">
                            {!isTerminal && (
                              <>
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
                                  <RotateCcw className="w-3.5 h-3.5" /> Refund
                                </AdminButton>
                              </>
                            )}
                            <AdminButton variant="ghost" onClick={() => setSelectedItem(item)}>
                              <Eye className="w-3.5 h-3.5" />
                            </AdminButton>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-6">
              <EmptyState message={isBn ? "এই ফিল্টারে কোনো HITL টাস্ক নেই।" : "No HITL tasks match the current filter."} />
            </div>
          )}
        </AdminCard>
      )}

      {selectedItem && (
        <Modal
          open
          onClose={() => setSelectedItem(null)}
          title={`Memo #${selectedItem.memo_id} · ${selectedItem.contract_title}`}
          wide
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-base font-semibold text-(--text-primary)">{selectedItem.client_name}</p>
                <p className="text-xs text-(--text-muted) mt-0.5">{selectedItem.client_email}</p>
              </div>
              <StatusPill
                label={selectedItem.hitl_status.replace(/_/g, " ")}
                tone={selectedItem.hitl_status === "DISPUTED" || selectedItem.hitl_status === "EXPIRED" ? "bad" : selectedItem.hitl_status === "COMPLETED" ? "good" : "warn"}
              />
            </div>

            <div className="pt-4 border-t border-(--text-primary)/8">
              <DetailGrid>
                <DetailRow label="Risk Level">{selectedItem.overall_risk} ({selectedItem.risk_score})</DetailRow>
                <DetailRow label="Credits Paid"><span className="font-mono">{selectedItem.hitl_credits_paid.toLocaleString()} cr</span></DetailRow>
                <DetailRow label="Assigned Advocate">{selectedItem.assigned_lawyer_name || "—"}</DetailRow>
                <DetailRow label="Offered To">{selectedItem.current_offer_lawyer_name || "—"}</DetailRow>
                <DetailRow label="Global SLA">
                  {selectedItem.days_until_deadline != null ? `${selectedItem.days_until_deadline}d left` : "—"}
                </DetailRow>
                <DetailRow label="Submit SLA">
                  {selectedItem.hours_until_submit != null ? `${selectedItem.hours_until_submit}h` : "—"}
                </DetailRow>
                {selectedItem.dispute_reason && (
                  <DetailRow label="Dispute Reason">
                    <span className="text-(--status-risk-high)">{selectedItem.dispute_reason}</span>
                  </DetailRow>
                )}
              </DetailGrid>
            </div>
          </div>
        </Modal>
      )}

      {reassigning && (
        <Modal open onClose={() => setReassigning(null)} title={`Reassign Memo #${reassigning.memo_id}`} icon={ArrowRightLeft}>
          <div className="space-y-4">
            <p className="text-xs text-(--text-muted)">{reassigning.contract_title}</p>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-(--text-muted)">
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
