"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useAdminData } from "../admin-data";
import { useAuth } from "@/context/AuthContext";
import { useNotification } from "@/context/NotificationContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  getAdminLawyers,
  suspendLawyer,
  reactivateAdminLawyer,
  AdminPendingLawyer,
  AdminLawyerDirectoryItem,
} from "@/lib/apiServices";
import { RejectLawyerModal, ReasonModal } from "../_components/modals";
import {
  AdminCard, SectionHeading, MonoChip, AdminButton, EmptyState,
  SkeletonRows, InitialAvatar, SearchInput, SelectInput, StatusPill, statusTone,
} from "@/components/admin/ui";
import { UserCheck, XCircle, ShieldBan, ShieldCheck, Star } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// /admin/lawyers — Bar Council verification queue + full lawyer directory.
// ─────────────────────────────────────────────────────────────────────────────

export default function AdminLawyersPage() {
  const { language } = useLanguage();
  const isBn = language === "bn";
  const { toast } = useNotification();
  const { approveLawyerByAdmin } = useAuth();
  const { isLoading, lawyersList, setLawyersList, load } = useAdminData();

  const [tab, setTab] = useState<"pending" | "directory">("pending");
  const [rejecting, setRejecting] = useState<AdminPendingLawyer | null>(null);

  const [directory, setDirectory] = useState<AdminLawyerDirectoryItem[]>([]);
  const [dirLoading, setDirLoading] = useState(false);
  const [dirSearch, setDirSearch] = useState("");
  const [dirStatus, setDirStatus] = useState("ALL");
  const [suspending, setSuspending] = useState<AdminLawyerDirectoryItem | null>(null);

  const fetchDirectory = useCallback(async () => {
    setDirLoading(true);
    try {
      setDirectory(await getAdminLawyers({ status: dirStatus, search: dirSearch }));
    } finally {
      setDirLoading(false);
    }
  }, [dirStatus, dirSearch]);

  useEffect(() => {
    if (tab !== "directory") return;
    const t = setTimeout(fetchDirectory, 250);
    return () => clearTimeout(t);
  }, [tab, fetchDirectory]);

  const handleApprove = async (lawyer: AdminPendingLawyer) => {
    try {
      await approveLawyerByAdmin(lawyer.lawyer_id);
      setLawyersList((prev) => prev.filter((l) => l.lawyer_id !== lawyer.lawyer_id));
      toast.success(isBn ? `আইনজীবী ${lawyer.full_name} অনুমোদিত হয়েছেন।` : `Advocate ${lawyer.full_name} approved.`);
      load(true);
    } catch {
      toast.error(isBn ? "অনুমোদন ব্যর্থ।" : "Approval failed.");
    }
  };

  const handleSuspend = async (reason: string) => {
    if (!suspending) return;
    await suspendLawyer(suspending.lawyer_id, reason);
    toast.success(isBn ? "আইনজীবী সাসপেন্ড করা হয়েছে।" : `Advocate ${suspending.full_name} suspended.`);
    fetchDirectory();
    load(true);
  };

  const handleReactivate = async (lawyerId: number) => {
    try {
      await reactivateAdminLawyer(lawyerId);
      toast.success(isBn ? "আইনজীবী পুনরায় সক্রিয় করা হয়েছে।" : "Advocate reactivated.");
      fetchDirectory();
      load(true);
    } catch {
      toast.error(isBn ? "সক্রিয় করা ব্যর্থ।" : "Failed to reactivate.");
    }
  };

  if (isLoading) return <SkeletonRows rows={3} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SectionHeading
          title={isBn ? "আইনজীবী ও বার কাউন্সিল" : "Advocates & Bar Council"}
          sub={isBn ? "আবেদন যাচাই ও অনুমোদিত আইনজীবীদের পারফরম্যান্স পরিচালনা" : "Review applications and manage advocate performance"}
          count={tab === "pending" ? lawyersList.length : directory.length}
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
              {t === "pending" ? `Pending (${lawyersList.length})` : "All Advocates"}
            </button>
          ))}
        </div>
      </div>

      {tab === "pending" ? (
        <div className="space-y-3">
          {lawyersList.map((lawyer) => (
            <AdminCard key={lawyer.lawyer_id} className="p-5">
              <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <InitialAvatar name={lawyer.full_name} size={40} />
                  <div className="space-y-1.5 min-w-0">
                    <h3 className="font-bold text-sm text-(--text-primary)">{lawyer.full_name}</h3>
                    <p className="text-xs text-(--text-muted)">{lawyer.email}</p>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <MonoChip>BAR ID: {lawyer.bar_council_id}</MonoChip>
                      <MonoChip>{lawyer.experience_years}Y EXP.</MonoChip>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0 items-start">
                  <AdminButton variant="solid" onClick={() => handleApprove(lawyer)}>
                    <UserCheck className="w-3.5 h-3.5" /> {isBn ? "অনুমোদন" : "Approve"}
                  </AdminButton>
                  <AdminButton variant="danger" onClick={() => setRejecting(lawyer)}>
                    <XCircle className="w-3.5 h-3.5" /> {isBn ? "প্রত্যাখ্যান" : "Reject"}
                  </AdminButton>
                </div>
              </div>
            </AdminCard>
          ))}
          {lawyersList.length === 0 && (
            <EmptyState message={isBn ? "কোনো অপেক্ষমান আইনজীবী নেই।" : "No pending lawyer verifications."} />
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={dirSearch}
              onChange={setDirSearch}
              placeholder={isBn ? "নাম, ইমেইল বা বার আইডি..." : "Search name, email, Bar ID..."}
            />
            <SelectInput
              value={dirStatus}
              onChange={setDirStatus}
              options={[
                { value: "ALL", label: "All Statuses" },
                { value: "APPROVED", label: "Approved" },
                { value: "PENDING_VERIFICATION", label: "Pending" },
                { value: "SUSPENDED", label: "Suspended" },
                { value: "REJECTED", label: "Rejected" },
              ]}
            />
          </div>

          {dirLoading ? (
            <SkeletonRows rows={4} />
          ) : (
            <div className="space-y-3">
              {directory.map((l) => (
                <AdminCard key={l.lawyer_id} className="p-5">
                  <div className="flex flex-col lg:flex-row justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <InitialAvatar name={l.full_name} size={40} />
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-sm text-(--text-primary)">{l.full_name}</h3>
                          <StatusPill label={l.status} tone={statusTone(l.status)} />
                          <MonoChip>{l.availability}</MonoChip>
                        </div>
                        <p className="text-xs text-(--text-muted)">{l.email} · Bar ID: <span className="font-mono">{l.bar_council_id}</span></p>
                        <div className="flex flex-wrap items-center gap-2">
                          <MonoChip><Star className="w-3 h-3" /> {l.rating_average.toFixed(1)}</MonoChip>
                          <MonoChip>{l.completed_reviews_count} COMPLETED</MonoChip>
                          <MonoChip>{l.disputed_reviews_count} DISPUTED</MonoChip>
                          <MonoChip>{l.active_task_count}/{l.max_concurrent_tasks} ACTIVE</MonoChip>
                          <MonoChip>WALLET: ৳{l.wallet_balance.toLocaleString()}</MonoChip>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 shrink-0">
                      {l.status === "APPROVED" ? (
                        <AdminButton variant="danger" onClick={() => setSuspending(l)}>
                          <ShieldBan className="w-3.5 h-3.5" /> {isBn ? "সাসপেন্ড" : "Suspend"}
                        </AdminButton>
                      ) : l.status === "SUSPENDED" || l.status === "REJECTED" ? (
                        <AdminButton variant="solid" onClick={() => handleReactivate(l.lawyer_id)}>
                          <ShieldCheck className="w-3.5 h-3.5" /> {isBn ? "সক্রিয় করুন" : "Reactivate"}
                        </AdminButton>
                      ) : null}
                    </div>
                  </div>
                </AdminCard>
              ))}
              {directory.length === 0 && (
                <EmptyState message={isBn ? "কোনো আইনজীবী পাওয়া যায়নি।" : "No advocates match the filter."} />
              )}
            </div>
          )}
        </div>
      )}

      {rejecting && (
        <RejectLawyerModal
          lawyerId={rejecting.lawyer_id}
          lawyerName={rejecting.full_name}
          onClose={() => setRejecting(null)}
          onRejected={() => setLawyersList((prev) => prev.filter((l) => l.lawyer_id !== rejecting.lawyer_id))}
        />
      )}

      {suspending && (
        <ReasonModal
          title={isBn ? "আইনজীবী সাসপেন্ড করুন" : "Suspend Advocate"}
          subject={`${suspending.full_name} (${suspending.bar_council_id})`}
          confirmLabel={isBn ? "সাসপেন্ড নিশ্চিত" : "Confirm Suspend"}
          onClose={() => setSuspending(null)}
          onConfirm={handleSuspend}
        />
      )}
    </div>
  );
}
