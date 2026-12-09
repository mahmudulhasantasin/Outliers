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
  AdminCard, SectionHeading, AdminButton, EmptyState,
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
    <div className="space-y-5">
      <SectionHeading
        title={isBn ? "আইনজীবী ও বার কাউন্সিল" : "Advocates & Bar Council"}
        sub={isBn ? "আবেদন যাচাই ও অনুমোদিত আইনজীবীদের পারফরম্যান্স পরিচালনা" : "Review applications and manage advocate performance"}
        count={tab === "pending" ? lawyersList.length : directory.length}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-(--text-primary)/10 bg-(--bg-surface) p-1">
          {(["pending", "directory"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                tab === t
                  ? "bg-(--accent-solid) text-(--accent-contrast)"
                  : "text-(--text-muted) hover:text-(--text-primary)"
              }`}
            >
              {t === "pending" ? `Pending (${lawyersList.length})` : "All Advocates"}
            </button>
          ))}
        </div>

        {tab === "directory" && (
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
        )}
      </div>

      {tab === "pending" ? (
        <AdminCard className="overflow-hidden">
          {lawyersList.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-(--text-primary)/8 text-xs font-semibold text-(--text-muted)">
                    <th className="px-6 py-4">{isBn ? "আইনজীবী" : "Advocate"}</th>
                    <th className="px-6 py-4">{isBn ? "বার কাউন্সিল আইডি" : "Bar Council ID"}</th>
                    <th className="px-6 py-4">{isBn ? "অভিজ্ঞতা" : "Experience"}</th>
                    <th className="px-6 py-4 text-right">{isBn ? "অ্যাকশন" : "Actions"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-(--text-primary)/6">
                  {lawyersList.map((lawyer) => (
                    <tr key={lawyer.lawyer_id} className="hover:bg-(--bg-surface)/60 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <InitialAvatar name={lawyer.full_name} size={38} />
                          <div className="min-w-0">
                            <p className="font-semibold text-(--text-primary) truncate">{lawyer.full_name}</p>
                            <p className="text-xs text-(--text-muted) truncate mt-0.5">{lawyer.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono text-sm text-(--text-primary)">
                        {lawyer.bar_council_id}
                      </td>
                      <td className="px-6 py-4 text-sm text-(--text-muted)">
                        {lawyer.experience_years} {isBn ? "বছর" : "years"}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-2">
                          <AdminButton variant="solid" onClick={() => handleApprove(lawyer)}>
                            <UserCheck className="w-3.5 h-3.5" /> {isBn ? "অনুমোদন" : "Approve"}
                          </AdminButton>
                          <AdminButton variant="danger" onClick={() => setRejecting(lawyer)}>
                            <XCircle className="w-3.5 h-3.5" /> {isBn ? "প্রত্যাখ্যান" : "Reject"}
                          </AdminButton>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-6">
              <EmptyState message={isBn ? "কোনো অপেক্ষমান আইনজীবী নেই।" : "No pending lawyer verifications."} />
            </div>
          )}
        </AdminCard>
      ) : dirLoading ? (
        <SkeletonRows rows={4} />
      ) : (
        <AdminCard className="overflow-hidden">
          {directory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-(--text-primary)/8 text-xs font-semibold text-(--text-muted)">
                    <th className="px-6 py-4">{isBn ? "আইনজীবী" : "Advocate"}</th>
                    <th className="px-6 py-4">{isBn ? "রেটিং ও রিভিউ" : "Rating & Reviews"}</th>
                    <th className="px-6 py-4">{isBn ? "কাজ" : "Workload"}</th>
                    <th className="px-6 py-4 text-right">{isBn ? "ওয়ালেট" : "Wallet"}</th>
                    <th className="px-6 py-4">{isBn ? "স্ট্যাটাস" : "Status"}</th>
                    <th className="px-6 py-4 text-right">{isBn ? "অ্যাকশন" : "Action"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-(--text-primary)/6">
                  {directory.map((l) => (
                    <tr key={l.lawyer_id} className="hover:bg-(--bg-surface)/60 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <InitialAvatar name={l.full_name} size={38} />
                          <div className="min-w-0">
                            <p className="font-semibold text-(--text-primary) truncate">{l.full_name}</p>
                            <p className="text-xs text-(--text-muted) truncate mt-0.5">
                              {l.email} · <span className="font-mono">{l.bar_council_id}</span>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="inline-flex items-center gap-1 font-medium text-(--text-primary)">
                          <Star className="w-3.5 h-3.5 text-(--text-muted)" /> {l.rating_average.toFixed(1)}
                        </p>
                        <p className="text-xs text-(--text-muted) mt-0.5">
                          {l.completed_reviews_count} completed · {l.disputed_reviews_count} disputed
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="font-mono text-sm text-(--text-primary)">
                          {l.active_task_count}/{l.max_concurrent_tasks} active
                        </p>
                        <p className="text-xs text-(--text-muted) mt-0.5">{l.availability}</p>
                      </td>
                      <td className="px-6 py-4 text-right font-mono font-semibold text-(--text-primary) whitespace-nowrap">
                        ৳{l.wallet_balance.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusPill label={l.status} tone={statusTone(l.status)} />
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        {l.status === "APPROVED" ? (
                          <AdminButton variant="danger" onClick={() => setSuspending(l)}>
                            <ShieldBan className="w-3.5 h-3.5" /> {isBn ? "সাসপেন্ড" : "Suspend"}
                          </AdminButton>
                        ) : l.status === "SUSPENDED" || l.status === "REJECTED" ? (
                          <AdminButton variant="solid" onClick={() => handleReactivate(l.lawyer_id)}>
                            <ShieldCheck className="w-3.5 h-3.5" /> {isBn ? "সক্রিয় করুন" : "Reactivate"}
                          </AdminButton>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-6">
              <EmptyState message={isBn ? "কোনো আইনজীবী পাওয়া যায়নি।" : "No advocates match the filter."} />
            </div>
          )}
        </AdminCard>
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
