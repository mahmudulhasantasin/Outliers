"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, Loader2 } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import AuditWorkspaceView from "@/components/contractmind/AuditWorkspaceView";
import { useLanguage } from "@/context/LanguageContext";
import { ContractAuditResult, getContractDetail } from "@/lib/apiServices";

export default function DedicatedAuditPage() {
  const params = useParams();
  const router = useRouter();
  const { language } = useLanguage();
  const isBn = language === "bn";

  const contractId = String(params?.id || "");
  const [result, setResult] = useState<ContractAuditResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!contractId) return;
    let active = true;
    setLoading(true);
    setError(null);

    getContractDetail(contractId)
      .then((data) => {
        if (active) setResult(data);
      })
      .catch((err: any) => {
        if (active) {
          setError(
            err?.message ||
              (isBn ? "অডিট রিপোর্ট লোড করা যায়নি।" : "Could not load contract audit report.")
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [contractId, isBn]);

  return (
    <AppShell>
      <div className="w-full min-h-screen font-sans">
        {loading ? (
          <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3 text-xs text-(--text-muted)">
            <Loader2 className="w-6 h-6 animate-spin text-(--text-primary)" />
            <span>{isBn ? "পূর্ণাঙ্গ অডিট রিপোর্ট লোড হচ্ছে..." : "Loading audit memorandum..."}</span>
          </div>
        ) : error || !result ? (
          <div className="max-w-lg mx-auto mt-20 p-6 rounded-2xl border border-rose-500/25 bg-(--bg-card) text-center space-y-3">
            <AlertTriangle className="w-7 h-7 text-rose-500 mx-auto" />
            <h1 className="text-base font-serif font-bold text-(--text-primary)">
              {isBn ? "রিপোর্ট পাওয়া যায়নি" : "Audit Report Unavailable"}
            </h1>
            <p className="text-xs text-(--text-muted)">{error}</p>
            <button
              type="button"
              onClick={() => router.push("/archive")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-(--accent-solid) text-(--accent-contrast) text-xs font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isBn ? "আর্কাইভে ফিরুন" : "Back to Archive"}</span>
            </button>
          </div>
        ) : (
          <AuditWorkspaceView
            result={result}
            isBn={isBn}
            backLabel={isBn ? "আর্কাইভ" : "Archive"}
            onBack={() => router.back()}
          />
        )}
      </div>
    </AppShell>
  );
}
