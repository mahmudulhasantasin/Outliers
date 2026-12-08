"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AlertTriangle, Loader2, ShieldCheck } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import AuditWorkspaceView from "@/components/contractmind/AuditWorkspaceView";
import { useLanguage } from "@/context/LanguageContext";
import { ContractAuditResult, getSharedContractReport } from "@/lib/apiServices";

export default function SharedAuditPage() {
  const params = useParams();
  const router = useRouter();
  const { language } = useLanguage();
  const isBn = language === "bn";

  const token = String(params?.token || "");
  const [result, setResult] = useState<ContractAuditResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let active = true;
    setLoading(true);
    setError(null);

    getSharedContractReport(token)
      .then((data) => {
        if (active) setResult(data);
      })
      .catch((err: any) => {
        if (active) {
          setError(
            err?.message ||
              (isBn ? "শেয়ার লিংকটি অবৈধ বা মেয়াদ শেষ হয়েছে।" : "This shared verification link is invalid or expired.")
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, isBn]);

  return (
    <AppShell hideDock>
      <div className="w-full min-h-screen font-sans">
        <div className="border-b border-(--text-primary)/10 bg-(--bg-card) px-4 sm:px-6 py-3 flex items-center justify-between text-xs print:hidden">
          <div className="flex items-center gap-2 font-serif font-bold text-(--text-primary)">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Advotech Copilot · Shared Verification Report</span>
          </div>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="text-(--text-muted) hover:text-(--text-primary) font-medium cursor-pointer"
          >
            {isBn ? "হোমে যান" : "Visit Platform"}
          </button>
        </div>

        {loading ? (
          <div className="min-h-[65vh] flex flex-col items-center justify-center gap-3 text-xs text-(--text-muted)">
            <Loader2 className="w-6 h-6 animate-spin text-(--text-primary)" />
            <span>{isBn ? "ভেরিফিকেশন রিপোর্ট লোড হচ্ছে..." : "Loading verified audit report..."}</span>
          </div>
        ) : error || !result ? (
          <div className="max-w-md mx-auto mt-20 p-6 rounded-2xl border border-rose-500/25 bg-(--bg-card) text-center space-y-3">
            <AlertTriangle className="w-7 h-7 text-rose-500 mx-auto" />
            <h1 className="text-base font-serif font-bold text-(--text-primary)">
              {isBn ? "লিংকটি সক্রিয় নয়" : "Link Unavailable"}
            </h1>
            <p className="text-xs text-(--text-muted)">{error}</p>
          </div>
        ) : (
          <AuditWorkspaceView
            result={result}
            isBn={isBn}
            readOnly
            backLabel={isBn ? "হোম" : "Home"}
            onBack={() => router.push("/")}
          />
        )}
      </div>
    </AppShell>
  );
}
