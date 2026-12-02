"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useAdminData } from "../admin-data";
import { useNotification } from "@/context/NotificationContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  approveAdminEnterprise,
  rejectAdminEnterprise,
  reactivateAdminEnterprise,
  getAdminEnterprises,
  AdminEnterpriseItem,
  AdminPendingEnterprise,
} from "@/lib/apiServices";
import { AdjustCreditsModal, AdjustTarget, ReasonModal } from "../_components/modals";
import {
  AdminCard, SectionHeading, MonoChip, AdminButton, EmptyState, SkeletonRows,
  InitialAvatar, SearchInput, SelectInput, StatusPill, statusTone,
} from "@/components/admin/ui";
import { CheckCheck, XCircle, Coins, ShieldCheck } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// /admin/enterprises — pending approvals + active corporate tenant directory.
// ─────────────────────────────────────────────────────────────────────────────

export default function AdminEnterprisesPage() {
  const { language } = useLanguage();
  const isBn = language === "bn";
  const { toast } = useNotification();
  const { isLoading, enterprisesList, setEnterprisesList, load } = useAdminData();

  const [tab, setTab] = useState<"pending" | "directory">("pending");
  const [rejectingPending, setRejectingPending] = useState<AdminPendingEnterprise | null>(null);
  const [rejectingActive, setRejectingActive] = useState<AdminEnterpriseItem | null>(null);
  const [adjustTarget, setAdjustTarget] = useState<AdjustTarget | null>(null);

  const [directory, setDirectory] = useState<AdminEnterpriseItem[]>([]);
  const [dirLoading, setDirLoading] = useState(false);
  const [dirSearch, setDirSearch] = useState("");
  const [dirStatus, setDirStatus] = useState("ALL");

  const fetchDirectory = useCallback(async () => {
    setDirLoading(true);
    try {
      setDirectory(await getAdminEnterprises({ status: dirStatus, search: dirSearch }));
    } finally {
      setDirLoading(false);
    }
  }, [dirStatus, dirSearch]);

  useEffect(() => {
    if (tab !== "directory") return;
    const t = setTimeout(fetchDirectory, 250);
    return () => clearTimeout(t);
  }, [tab, fetchDirectory]);

  const handleApprove = async (id: number) => {
    try {
      await approveAdminEnterprise(id);
      setEnterprisesList((prev) => prev.filter((e) => e.enterprise_id !== id));
      toast.success(isBn ? "এন্টারপ্রাইজ অনুমোদিত হয়েছে।" : "Enterprise approved.");
      load(true);
    } catch {
      toast.error(isBn ? "অনুমোদন ব্যর্থ।" : "Failed to approve enterprise.");
    }
  };

  const handleReject = async (id: number, reason: string) => {
    await rejectAdminEnterprise(id, reason);
    setEnterprisesList((prev) => prev.filter((e) => e.enterprise_id !== id));
    toast.success(isBn ? "এন্টারপ্রাইজ প্রত্যাখ্যাত/সাসপেন্ড হয়েছে।" : "Enterprise rejected / suspended.");
    fetchDirectory();
    load(true);
  };

  const handleReactivate = async (id: number) => {
    try {
      await reactivateAdminEnterprise(id);
      toast.success(isBn ? "এন্টারপ্রাইজ সক্রিয় হয়েছে।" : "Enterprise reactivated.");
      fetchDirectory();
    } catch {
      toast.error(isBn ? "সক্রিয় করা ব্যর্থ।" : "Failed to reactivate enterprise.");
    }
  };

  if (isLoading) return <SkeletonRows rows={3} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SectionHeading
          title={isBn ? "এন্টারপ্রাইজ টেন্যান্ট" : "Enterprise Tenants"}
          sub={isBn ? "অনুমোদন, ক্রেডিট পুল ও মেম্বার কোটা পরিচালনা" : "Approvals, credit pools & tenant governance"}
          count={tab === "pending" ? enterprisesList.length : directory.length}
        />
        <div className="inline-flex rounded-xl border border-(--text-primary)/12 bg-(--bg-surface) p-1">
          {(["pending", "directory"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                tab === t
                  ? "bg-(--accent-solid) text-(--accent-contrast) shadow-xs"
                  : "text-(--text-muted) hover:text-(--text-primary)"
              }`}
            >
              {t === "pending" ? `Pending (${enterprisesList.length})` : "All Tenants"}
            </button>
          ))}
        </div>
      </div>

      {tab === "pending" ? (
        <div className="space-y-3">
          {enterprisesList.map((e) => (
            <AdminCard key={e.enterprise_id} className="p-5">
              <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <InitialAvatar name={e.name} size={36} />
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-(--text-primary) truncate">{e.name}</h3>
                      <p className="text-[10px] text-(--text-muted) font-mono">REF: {e.referral_code}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap mt-1">
                    <MonoChip>{e.member_limit} {isBn ? "সদস্য" : "MEMBERS"}</MonoChip>
                    <span className="text-[11px] text-(--text-muted)">
                      {isBn ? "প্রশাসক" : "Admin"}:{" "}
                      <span className="font-semibold text-(--text-primary)">{e.requested_admin?.full_name}</span>
                      <span className="ml-1 opacity-60">({e.requested_admin?.email})</span>
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0 items-start">
                  <AdminButton variant="solid" onClick={() => handleApprove(e.enterprise_id)}>
                    <CheckCheck className="w-3.5 h-3.5" /> {isBn ? "অনুমোদন" : "Approve"}
                  </AdminButton>
                  <AdminButton variant="danger" onClick={() => setRejectingPending(e)}>
                    <XCircle className="w-3.5 h-3.5" /> {isBn ? "প্রত্যাখ্যান" : "Reject"}
                  </AdminButton>
                </div>
              </div>
            </AdminCard>
          ))}
          {enterprisesList.length === 0 && (
            <EmptyState message={isBn ? "কোনো অপেক্ষমান এন্টারপ্রাইজ নেই।" : "No pending enterprises."} />
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={dirSearch}
              onChange={setDirSearch}
              placeholder={isBn ? "কোম্পানির নাম, ডোমেইন বা Ref..." : "Search company, domain, ref..."}
            />
            <SelectInput
              value={dirStatus}
              onChange={setDirStatus}
              options={[
                { value: "ALL", label: "All Statuses" },
                { value: "ACTIVE", label: "Active" },
                { value: "PENDING_APPROVAL", label: "Pending" },
                { value: "SUSPENDED", label: "Suspended" },
              ]}
            />
          </div>

          {dirLoading ? (
            <SkeletonRows rows={4} />
          ) : (
            <div className="space-y-3">
              {directory.map((ent) => (
                <AdminCard key={ent.enterprise_id} className="p-5">
                  <div className="flex flex-col lg:flex-row justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <InitialAvatar name={ent.name} size={38} />
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-sm text-(--text-primary)">{ent.name}</h3>
                          <StatusPill label={ent.status} tone={statusTone(ent.status)} />
                          <MonoChip>REF: {ent.referral_code}</MonoChip>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <MonoChip>POOL: {ent.credit_balance.toLocaleString()} CR</MonoChip>
                          <MonoChip>MEMBERS: {ent.member_count}/{ent.member_limit}</MonoChip>
                          <MonoChip>QUOTA/MO: {ent.contract_quota_monthly}</MonoChip>
                          {ent.domain && <MonoChip>{ent.domain}</MonoChip>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 shrink-0">
                      <AdminButton
                        variant="outline"
                        onClick={() =>
                          setAdjustTarget({
                            kind: "enterprise",
                            id: ent.enterprise_id,
                            label: `${ent.name} (Pool)`,
                            currentBalance: ent.credit_balance,
                            enterpriseId: ent.enterprise_id,
                            enterpriseBalance: ent.credit_balance,
                          })
                        }
                      >
                        <Coins className="w-3.5 h-3.5" /> {isBn ? "পুল ক্রেডিট" : "Adjust Pool"}
                      </AdminButton>
                      {ent.status === "ACTIVE" ? (
                        <AdminButton variant="danger" onClick={() => setRejectingActive(ent)}>
                          <XCircle className="w-3.5 h-3.5" /> {isBn ? "সাসপেন্ড" : "Suspend"}
                        </AdminButton>
                      ) : ent.status === "SUSPENDED" ? (
                        <AdminButton variant="solid" onClick={() => handleReactivate(ent.enterprise_id)}>
                          <ShieldCheck className="w-3.5 h-3.5" /> {isBn ? "সক্রিয়" : "Reactivate"}
                        </AdminButton>
                      ) : null}
                    </div>
                  </div>
                </AdminCard>
              ))}
              {directory.length === 0 && (
                <EmptyState message={isBn ? "কোনো এন্টারপ্রাইজ পাওয়া যায়নি।" : "No enterprises match the filter."} />
              )}
            </div>
          )}
        </div>
      )}

      {rejectingPending && (
        <ReasonModal
          title={isBn ? "এন্টারপ্রাইজ প্রত্যাখ্যান" : "Reject Enterprise"}
          subject={rejectingPending.name}
          confirmLabel={isBn ? "প্রত্যাখ্যান নিশ্চিত" : "Confirm Reject"}
          onClose={() => setRejectingPending(null)}
          onConfirm={(r) => handleReject(rejectingPending.enterprise_id, r)}
        />
      )}

      {rejectingActive && (
        <ReasonModal
          title={isBn ? "এন্টারপ্রাইজ সাসপেন্ড" : "Suspend Enterprise"}
          subject={rejectingActive.name}
          confirmLabel={isBn ? "সাসপেন্ড নিশ্চিত" : "Confirm Suspend"}
          onClose={() => setRejectingActive(null)}
          onConfirm={(r) => handleReject(rejectingActive.enterprise_id, r)}
        />
      )}

      {adjustTarget && (
        <AdjustCreditsModal
          target={adjustTarget}
          onClose={() => setAdjustTarget(null)}
          onSaved={() => {
            fetchDirectory();
            load(true);
          }}
        />
      )}
    </div>
  );
}
