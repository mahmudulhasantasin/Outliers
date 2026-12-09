"use client";

import React, { useState } from "react";
import { useAdminData } from "../admin-data";
import { useNotification } from "@/context/NotificationContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  getAdminPayments,
  reconcileAdminPayment,
  approveAdminPayment,
  rejectAdminPayment,
  downloadAdminCsv,
  AdminPaymentRecord,
} from "@/lib/apiServices";
import { ReasonModal } from "../_components/modals";
import {
  AdminCard, SectionHeading, StatusPill, AdminButton, SearchInput, SelectInput,
  EmptyState, SkeletonRows, InfoBanner, Modal, DetailGrid, DetailRow, statusTone,
} from "@/components/admin/ui";
import { RefreshCw, CheckCheck, ShieldCheck, Download, XCircle, Eye } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// /admin/payments — Clean payment ledger with click-to-inspect telemetry modal.
// ─────────────────────────────────────────────────────────────────────────────

export default function AdminPaymentsPage() {
  const { language } = useLanguage();
  const isBn = language === "bn";
  const { toast } = useNotification();
  const {
    isLoading, gatewayPayments, setGatewayPayments,
    paymentsList, setPaymentsList,
  } = useAdminData();

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [reconcilingId, setReconcilingId] = useState<string | number | null>(null);
  const [rejectingPaymentId, setRejectingPaymentId] = useState<string | number | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<AdminPaymentRecord | null>(null);
  const [exporting, setExporting] = useState(false);

  const applyFilter = async (status: string, query: string) => {
    setGatewayPayments(await getAdminPayments({ status, search: query }));
  };

  const handleReconcile = async (id: string | number) => {
    setReconcilingId(id);
    try {
      const res = await reconcileAdminPayment(id);
      if (res.status === "APPROVED") {
        toast.success(
          isBn
            ? `SSLCommerz থেকে যাচাইকৃত: ${res.credits_granted} ক্রেডিট যুক্ত হয়েছে।`
            : `Reconciled via SSLCommerz (+${res.credits_granted} credits).`
        );
      } else {
        toast.error(res.message || (isBn ? "পেমেন্ট সম্পন্ন নয়।" : "Payment is not completed on SSLCommerz."));
      }
      setGatewayPayments(await getAdminPayments({ status: statusFilter, search }));
    } catch (e: any) {
      toast.error(e?.message || (isBn ? "রিকনসিল ব্যর্থ।" : "Reconcile request failed."));
    } finally {
      setReconcilingId(null);
    }
  };

  const handleApproveLegacy = async (id: string | number) => {
    try {
      await approveAdminPayment(id);
      setPaymentsList((prev) => prev.filter((p) => p.payment_id !== id));
      toast.success(isBn ? "পেমেন্ট অনুমোদিত ও ক্রেডিট যুক্ত হয়েছে।" : "Payment approved & credits added.");
    } catch {
      toast.error(isBn ? "অনুমোদন ব্যর্থ।" : "Failed to approve payment.");
    }
  };

  const handleRejectPayment = async (reason: string) => {
    if (rejectingPaymentId == null) return;
    await rejectAdminPayment(rejectingPaymentId, reason);
    setPaymentsList((prev) => prev.filter((p) => p.payment_id !== rejectingPaymentId));
    setGatewayPayments(await getAdminPayments({ status: statusFilter, search }));
    toast.success(isBn ? "পেমেন্ট প্রত্যাখ্যাত হয়েছে।" : "Payment rejected.");
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      await downloadAdminCsv("payments", statusFilter);
    } catch {
      toast.error(isBn ? "CSV ডাউনলোড ব্যর্থ।" : "Failed to export CSV.");
    } finally {
      setExporting(false);
    }
  };

  if (isLoading) return <SkeletonRows rows={4} />;

  return (
    <div className="space-y-5">
      <SectionHeading
        title={isBn ? "SSLCommerz পেমেন্ট ও গেটওয়ে লেজার" : "SSLCommerz Payments & Gateway Ledger"}
        sub={isBn ? "val_id, bank_tran_id, কার্ড ও রিকনসিলিয়েশন দেখুন" : "Inspect gateway telemetry and reconcile against SSLCommerz"}
        count={gatewayPayments.length}
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          value={search}
          onChange={setSearch}
          onSubmit={() => applyFilter(statusFilter, search)}
          placeholder={isBn ? "Ref, val_id, ইমেইল খুঁজুন..." : "Search ref, val_id, email..."}
        />
        <SelectInput
          value={statusFilter}
          onChange={(v) => { setStatusFilter(v); applyFilter(v, search); }}
          options={[
            { value: "ALL", label: "All Statuses" },
            { value: "APPROVED", label: "Approved" },
            { value: "PENDING", label: "Pending" },
            { value: "FAILED", label: "Failed" },
            { value: "CANCELLED", label: "Cancelled" },
            { value: "EXPIRED", label: "Expired" },
          ]}
        />
        <AdminButton variant="outline" onClick={() => applyFilter(statusFilter, search)}>
          <RefreshCw className="w-3.5 h-3.5" /> {isBn ? "ফিল্টার" : "Filter"}
        </AdminButton>
        <AdminButton variant="outline" onClick={handleExportCsv} disabled={exporting}>
          <Download className="w-3.5 h-3.5" /> {exporting ? "Exporting…" : "Export CSV"}
        </AdminButton>
      </div>

      {/* Legacy manual verification queue */}
      {paymentsList.length > 0 && (
        <InfoBanner icon={ShieldCheck} title={isBn ? "লিগ্যাসি ম্যানুয়াল যাচাই কিউ" : `Legacy Pending Verification Queue (${paymentsList.length})`}>
          <div className="space-y-3 mt-2">
            {paymentsList.map((p) => (
              <div key={p.payment_id} className="flex flex-col sm:flex-row justify-between gap-3 pt-2 border-t border-(--text-primary)/6 first:border-0 first:pt-0">
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-(--text-primary)">
                    ৳{p.amount_bdt} · {p.total_credits} cr · <span className="font-mono">{p.reference_code}</span>
                  </p>
                  <p className="text-(--text-muted) font-mono">
                    TrxID: {p.trx_id} · {isBn ? "প্রেরক" : "From"}: {p.sender_number}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0 items-start">
                  <AdminButton variant="solid" onClick={() => handleApproveLegacy(p.payment_id)}>
                    <CheckCheck className="w-3.5 h-3.5" /> {isBn ? "অনুমোদন" : "Approve"}
                  </AdminButton>
                  <AdminButton variant="danger" onClick={() => setRejectingPaymentId(p.payment_id)}>
                    <XCircle className="w-3.5 h-3.5" /> {isBn ? "বাতিল" : "Reject"}
                  </AdminButton>
                </div>
              </div>
            ))}
          </div>
        </InfoBanner>
      )}

      {/* Gateway ledger */}
      <AdminCard className="overflow-hidden">
        {gatewayPayments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-(--text-primary)/8 text-xs font-semibold text-(--text-muted)">
                  <th className="px-6 py-4">{isBn ? "ক্রেতা ও প্যাকেজ" : "Payer & Package"}</th>
                  <th className="px-6 py-4">{isBn ? "রেফারেন্স ও মাধ্যম" : "Reference & Method"}</th>
                  <th className="px-6 py-4 text-right">{isBn ? "পরিমাণ" : "Amount"}</th>
                  <th className="px-6 py-4">{isBn ? "স্ট্যাটাস" : "Status"}</th>
                  <th className="px-6 py-4 text-right">{isBn ? "অ্যাকশন" : "Action"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--text-primary)/6">
                {gatewayPayments.map((p) => {
                  const st = (p.status || "").toUpperCase();
                  const canReconcile = p.method === "SSLCOMMERZ" && (st === "PENDING" || st === "FAILED" || st === "EXPIRED");
                  const payerName = p.enterprise_name
                    ? `${p.enterprise_name} (${p.user_name || "Admin"})`
                    : p.user_name || p.user_email || `User #${p.user_id}`;

                  return (
                    <tr
                      key={p.payment_id}
                      onClick={() => setSelectedPayment(p)}
                      className="hover:bg-(--bg-surface)/60 transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-(--text-primary) truncate max-w-[260px]">
                          {payerName}
                        </p>
                        <p className="text-xs text-(--text-muted) mt-0.5 truncate max-w-[260px]">
                          {p.package_name || (isBn ? "ক্রেডিট টপ-আপ" : "Credit Top-up")}
                          {p.user_email ? ` · ${p.user_email}` : ""}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-mono text-sm font-medium text-(--text-primary)">
                          {p.reference_code}
                        </p>
                        <p className="text-xs text-(--text-muted) mt-0.5">
                          {p.card_type || p.method}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <p className="font-mono font-bold text-base text-(--text-primary) tabular-nums">
                          ৳{p.amount_bdt.toLocaleString()}
                        </p>
                        <p className="text-xs text-(--text-muted) tabular-nums mt-0.5">
                          +{p.total_credits.toLocaleString()} cr
                        </p>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusPill label={st} tone={statusTone(st)} />
                      </td>

                      <td className="px-6 py-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center justify-end gap-2">
                          {canReconcile && (
                            <AdminButton
                              variant="outline"
                              onClick={() => handleReconcile(p.payment_id)}
                              disabled={reconcilingId === p.payment_id}
                            >
                              {reconcilingId === p.payment_id ? (
                                <span className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                              ) : (
                                <RefreshCw className="w-3.5 h-3.5" />
                              )}
                              {isBn ? "রিকনসিল" : "Reconcile"}
                            </AdminButton>
                          )}
                          <AdminButton variant="ghost" onClick={() => setSelectedPayment(p)}>
                            <Eye className="w-3.5 h-3.5" />
                            {isBn ? "বিস্তারিত" : "Details"}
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
            <EmptyState
              message={isBn ? "কোনো পেমেন্ট রেকর্ড পাওয়া যায়নি।" : "No gateway payments match the current filter."}
            />
          </div>
        )}
      </AdminCard>

      {selectedPayment && (
        <Modal
          open
          onClose={() => setSelectedPayment(null)}
          title={`${isBn ? "পেমেন্ট বিবরণ" : "Payment Details"} · ${selectedPayment.reference_code}`}
          wide
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-2xl font-bold text-(--text-primary) tabular-nums">
                  ৳{selectedPayment.amount_bdt.toLocaleString()}
                </p>
                <p className="text-xs text-(--text-muted) mt-0.5">
                  +{selectedPayment.total_credits.toLocaleString()} credits · {selectedPayment.package_name || "Credit Pack"}
                </p>
              </div>
              <StatusPill label={(selectedPayment.status || "").toUpperCase()} tone={statusTone(selectedPayment.status)} />
            </div>

            <div className="pt-4 border-t border-(--text-primary)/8">
              <DetailGrid>
                <DetailRow label={isBn ? "ক্রেতা" : "Payer"}>
                  {selectedPayment.enterprise_name
                    ? `${selectedPayment.enterprise_name} (${selectedPayment.user_name || "Admin"})`
                    : selectedPayment.user_name || `User #${selectedPayment.user_id}`}
                </DetailRow>
                <DetailRow label={isBn ? "ইমেইল" : "Email"}>{selectedPayment.user_email || "—"}</DetailRow>
                <DetailRow label={isBn ? "মাধ্যম" : "Method"}>{selectedPayment.card_type || selectedPayment.method}</DetailRow>
                <DetailRow label="val_id"><span className="font-mono">{selectedPayment.val_id || "—"}</span></DetailRow>
                <DetailRow label="bank_tran_id"><span className="font-mono">{selectedPayment.bank_tran_id || selectedPayment.trx_id || "—"}</span></DetailRow>
                <DetailRow label={isBn ? "স্টোর নিট (BDT)" : "Store Net (BDT)"}>
                  {selectedPayment.store_amount_bdt != null ? `৳${selectedPayment.store_amount_bdt.toLocaleString()}` : "—"}
                </DetailRow>
                <DetailRow label={isBn ? "গেটওয়ে স্ট্যাটাস" : "Gateway Status"}>{selectedPayment.gateway_status || "—"}</DetailRow>
                {selectedPayment.admin_note && (
                  <DetailRow label={isBn ? "নোট" : "Note"}>{selectedPayment.admin_note}</DetailRow>
                )}
              </DetailGrid>
            </div>
          </div>
        </Modal>
      )}

      {rejectingPaymentId != null && (
        <ReasonModal
          title={isBn ? "পেমেন্ট প্রত্যাখ্যান করুন" : "Reject Payment"}
          subject={`Payment #${rejectingPaymentId}`}
          confirmLabel={isBn ? "প্রত্যাখ্যান নিশ্চিত" : "Confirm Reject"}
          onClose={() => setRejectingPaymentId(null)}
          onConfirm={handleRejectPayment}
        />
      )}
    </div>
  );
}
