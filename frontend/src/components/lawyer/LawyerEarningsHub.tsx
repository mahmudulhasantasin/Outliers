"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useNotification } from "@/context/NotificationContext";
import {
  getLawyerEarnings,
  listWithdrawals,
  requestWithdrawal,
  EarningsDashboard,
  WithdrawalRequest,
  PayoutMethodType,
  CreateWithdrawalPayload,
} from "@/lib/apiServices";
import { CheckCircle2, Send, Star, Wallet } from "lucide-react";

export default function LawyerEarningsHub() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const { toast } = useNotification();
  const isBn = language === "bn";

  const isVerified = user?.lawyerProfile?.verificationStatus === "verified";
  const borderClass = "border-[var(--text-primary)]/10";

  const [earnings, setEarnings] = useState<EarningsDashboard | null>(null);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [payoutMethod, setPayoutMethod] = useState<PayoutMethodType>("BKASH");
  const [bankName, setBankName] = useState("");
  const [branchName, setBranchName] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState<number>(500);
  const [bkashNumber, setBkashNumber] = useState<string>(() => user?.mobile || "");
  const [isSubmittingWithdrawal, setIsSubmittingWithdrawal] = useState(false);
  const [withdrawalSuccess, setWithdrawalSuccess] = useState<string | null>(null);

  const fetchEarningsData = async () => {
    if (!isVerified) {
      setEarnings({
        total_earned_credits: 0,
        pending_payout_credits: 0,
        completed_reviews: 0,
        rating: 5.0,
        total_earned_bdt: 0,
        wallet_balance_bdt: 0,
        avg_rating: 5.0,
      });
      setWithdrawals([]);
      return;
    }

    try {
      const [earnRes, withRes] = await Promise.allSettled([
        getLawyerEarnings(),
        listWithdrawals(),
      ]);

      if (earnRes.status === "fulfilled" && earnRes.value) {
        setEarnings(earnRes.value);
      }
      if (withRes.status === "fulfilled" && Array.isArray(withRes.value)) {
        setWithdrawals(withRes.value);
      }
    } catch (err) {
      console.warn("Could not fetch earnings/withdrawals:", err);
    }
  };

  useEffect(() => {
    fetchEarningsData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVerified]);

  const handleWithdrawalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawAccount = bkashNumber.trim();
    if (!withdrawAmount || withdrawAmount < 500) {
      toast.error(isBn ? "ন্যূনতম উত্তোলনের পরিমাণ ৳৫০০।" : "Minimum withdrawal amount is ৳500.");
      return;
    }

    if (payoutMethod === "BANK") {
      if (bankName.trim().length < 2) {
        toast.error(isBn ? "ব্যাংকের নাম লিখুন।" : "Please enter your bank name.");
        return;
      }
      if (rawAccount.length < 6) {
        toast.error(isBn ? "সঠিক ব্যাংক অ্যাকাউন্ট নম্বর দিন।" : "Please enter a valid bank account number.");
        return;
      }
    } else {
      let normalized = rawAccount.replace(/[\s\-()]/g, "");
      if (normalized.startsWith("+88")) normalized = normalized.slice(3);
      else if (normalized.startsWith("88") && normalized.length === 13) normalized = normalized.slice(2);
      if (!/^01[3-9]\d{8}$/.test(normalized)) {
        toast.error(
          isBn
            ? `${payoutMethod} নম্বরের জন্য সঠিক ১১ ডিজিটের মোবাইল নম্বর (01XXXXXXXXX) দিন।`
            : `Please enter a valid 11-digit Bangladeshi mobile number for ${payoutMethod}.`
        );
        return;
      }
    }

    try {
      setIsSubmittingWithdrawal(true);
      setWithdrawalSuccess(null);
      const payload: CreateWithdrawalPayload = {
        amount_bdt: withdrawAmount,
        payout_method: payoutMethod,
        account_number: rawAccount,
        bank_name: payoutMethod === "BANK" ? bankName.trim() : undefined,
        branch_name: payoutMethod === "BANK" ? branchName.trim() || undefined : undefined,
        account_holder_name: user?.name || "Advocate",
      };
      const res = await requestWithdrawal(payload);
      const refId = (res as { withdrawal_id?: string | number; id?: string | number })?.withdrawal_id ?? res?.id ?? "OK";
      setWithdrawalSuccess(
        isBn
          ? `উইথড্রয়াল রিকোয়েস্ট সফল হয়েছে (${payoutMethod})! রেফারেন্স আইডি: ${refId}`
          : `Withdrawal request submitted via ${payoutMethod}! Ref: ${refId}`
      );
      setBkashNumber("");
      setBankName("");
      setBranchName("");
      fetchEarningsData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : (isBn ? "উইথড্রয়াল রিকোয়েস্ট ব্যর্থ হয়েছে।" : "Failed to submit withdrawal request."));
    } finally {
      setIsSubmittingWithdrawal(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className={`p-4 rounded-2xl border ${borderClass} bg-[var(--bg-card)]`}>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {isBn ? "মোট উপার্জিত অর্থ" : "Total Earned"}
          </p>
          <p className="text-xl sm:text-2xl font-bold font-mono text-[var(--text-primary)] mt-1 truncate">
            ৳{(earnings?.total_earned_bdt ?? earnings?.total_earned_credits ?? 0).toLocaleString()}
          </p>
          <span className="text-xs text-[var(--text-muted)] truncate block mt-0.5">
            {isBn ? "আইনি ফি থেকে" : "From statutory reviews"}
          </span>
        </div>

        <div className={`p-4 rounded-2xl border ${borderClass} bg-[var(--bg-card)]`}>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {isBn ? "উত্তোলনযোগ্য ব্যালেন্স" : "Wallet Balance"}
          </p>
          <p className="text-xl sm:text-2xl font-bold font-mono text-[var(--text-primary)] mt-1 truncate">
            ৳{(earnings?.wallet_balance_bdt ?? earnings?.pending_payout_credits ?? 0).toLocaleString()}
          </p>
          <span className="text-xs text-[var(--text-muted)] truncate block mt-0.5">
            {isBn ? "পেআউট যোগ্য" : "Available (bKash/Nagad/Bank)"}
          </span>
        </div>

        <div className={`p-4 rounded-2xl border ${borderClass} bg-[var(--bg-card)]`}>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {isBn ? "সম্পন্ন অডিট" : "Reviews Sealed"}
          </p>
          <p className="text-xl sm:text-2xl font-bold font-mono text-[var(--text-primary)] mt-1 truncate">
            {earnings?.completed_reviews ?? 0}
          </p>
          <span className="text-xs text-[var(--text-muted)] truncate block mt-0.5">
            {isBn ? "আইনগত সিলমোহরকৃত" : "Digitally sealed"}
          </span>
        </div>

        <div className={`p-4 rounded-2xl border ${borderClass} bg-[var(--bg-card)]`}>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {isBn ? "রেটিং" : "Advocate Rating"}
          </p>
          <p className="text-xl sm:text-2xl font-bold font-mono text-[var(--text-primary)] mt-1 truncate inline-flex items-center gap-1.5">
            <span>{earnings?.rating ?? earnings?.avg_rating ?? 5.0}</span>
            <Star className="w-4 h-4 text-[var(--text-muted)] fill-[var(--text-muted)] shrink-0" />
          </p>
          <span className="text-xs text-[var(--text-muted)] truncate block mt-0.5">
            {isBn ? "ক্লায়েন্ট সন্তুষ্টি" : "Client feedback"}
          </span>
        </div>
      </div>

      {/* Multi-Channel Payout Box */}
      <div className={`p-6 rounded-2xl border ${borderClass} bg-[var(--bg-card)] space-y-5`}>
        <div className="flex items-center gap-3">
          <Wallet className="w-5 h-5 text-[var(--text-muted)] shrink-0" />
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              {isBn ? "অর্থ উত্তোলন রিকোয়েস্ট (MFS ও ব্যাংক)" : "Request Multi-Channel Payout"}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {isBn
                ? "bKash, Nagad, Rocket অথবা ব্যাংক অ্যাকাউন্টে অর্থ গ্রহণ করুন (ন্যূনতম ৳৫০০)।"
                : "Receive your legal review earnings via bKash, Nagad, Rocket, or Bank Transfer (min ৳500)."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "BKASH", label: "bKash" },
              { id: "NAGAD", label: "Nagad" },
              { id: "ROCKET", label: "Rocket" },
              { id: "BANK", label: isBn ? "ব্যাংক ট্রান্সফার (BEFTN)" : "Bank Transfer" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setPayoutMethod(m.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer border ${
                payoutMethod === m.id
                  ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-transparent"
                  : `${borderClass} bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]`
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {withdrawalSuccess && (
          <div className="p-3.5 rounded-xl border border-[var(--text-primary)]/10 bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{withdrawalSuccess}</span>
          </div>
        )}

        <form onSubmit={handleWithdrawalSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              {isBn ? "উত্তোলনের পরিমাণ (ন্যূনতম ৳৫০০)" : "Withdrawal Amount (Min ৳500)"}
            </label>
            <input
              type="number"
              min="500"
              step="50"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(Number(e.target.value))}
              required
              className={`w-full px-4 py-2.5 rounded-xl text-sm border outline-none font-mono ${borderClass} bg-[var(--bg-surface)] text-[var(--text-primary)]`}
            />
          </div>

          {payoutMethod === "BANK" && (
            <>
              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  {isBn ? "ব্যাংকের নাম" : "Bank Name"}
                </label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="e.g. City Bank PLC / BRAC Bank"
                  required
                  className={`w-full px-4 py-2.5 rounded-xl text-sm border outline-none ${borderClass} bg-[var(--bg-surface)] text-[var(--text-primary)]`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  {isBn ? "ব্রাঞ্চের নাম (ঐচ্ছিক)" : "Branch Name (Optional)"}
                </label>
                <input
                  type="text"
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  placeholder="e.g. Gulshan Avenue Branch"
                  className={`w-full px-4 py-2.5 rounded-xl text-sm border outline-none ${borderClass} bg-[var(--bg-surface)] text-[var(--text-primary)]`}
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              {payoutMethod === "BANK"
                ? isBn
                  ? "ব্যাংক অ্যাকাউন্ট নম্বর"
                  : "Bank Account Number"
                : isBn
                ? `${payoutMethod} মোবাইল নম্বর`
                : `${payoutMethod} Wallet Number`}
            </label>
            <input
              type="text"
              value={bkashNumber}
              onChange={(e) => setBkashNumber(e.target.value)}
              placeholder={payoutMethod === "BANK" ? "e.g. 1234567890123" : "017XXXXXXXX"}
              required
              className={`w-full px-4 py-2.5 rounded-xl text-sm border outline-none font-mono ${borderClass} bg-[var(--bg-surface)] text-[var(--text-primary)]`}
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={isSubmittingWithdrawal}
              className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent-solid)] text-[var(--accent-contrast)] hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>
                {isSubmittingWithdrawal
                  ? isBn ? "পাঠানো হচ্ছে..." : "Submitting..."
                  : isBn ? "উত্তোলন রিকোয়েস্ট" : `Request via ${payoutMethod}`}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Recent Payout Requests */}
      <div className={`p-6 rounded-2xl border ${borderClass} bg-[var(--bg-card)] space-y-4`}>
        <h3 className="text-base font-semibold text-[var(--text-primary)]">
          {isBn ? "সাম্প্রতিক পেআউট রিকোয়েস্ট" : "Recent Payout Requests"}
        </h3>
        {withdrawals.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] py-4 text-center">
            {isBn ? "এখনো কোনো উত্তোলন রিকোয়েস্ট করা হয়নি।" : "No withdrawal requests made yet."}
          </p>
        ) : (
          <div className="divide-y divide-[var(--text-primary)]/6 text-sm">
            {withdrawals.map((w) => (
              <div key={w.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-mono font-semibold text-[var(--text-primary)]">
                    ৳{w.amount_bdt.toLocaleString()} · {w.payout_method || "BKASH"}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {w.account_number || w.bkash_number}
                    {w.bank_name ? ` (${w.bank_name})` : ""}
                  </p>
                </div>
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  {w.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
