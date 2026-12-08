"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft } from "lucide-react";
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
    let hasPrefetch = false;

    if (typeof window !== "undefined") {
      const cacheKey = `cm_audit_prefetch_${contractId}`;
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        try {
          const parsed = JSON.parse(cached) as ContractAuditResult;
          if (parsed && String(parsed.contract_id) === contractId) {
            hasPrefetch = true;
            setResult(parsed);
            setLoading(false);
            sessionStorage.removeItem(cacheKey);
          }
        } catch {
          sessionStorage.removeItem(cacheKey);
        }
      }
    }

    if (!hasPrefetch) {
      setLoading(true);
      setError(null);
    }

    getContractDetail(contractId)
      .then((data) => {
        if (active) setResult(data);
      })
      .catch((err: unknown) => {
        if (active && !hasPrefetch) {
          const msg = err instanceof Error ? err.message : null;
          setError(
            msg ||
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
          <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-20 space-y-5 animate-pulse">
            <div className="h-12 rounded-2xl bg-(--bg-surface) border border-(--text-primary)/8" />
            <div className="rounded-3xl bg-(--bg-card) border border-(--text-primary)/8 p-6 space-y-4">
              <div className="h-6 w-2/3 rounded bg-(--text-primary)/10" />
              <div className="h-4 w-1/3 rounded bg-(--text-primary)/8" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="h-20 rounded-2xl bg-(--bg-surface)" />
                <div className="h-20 rounded-2xl bg-(--bg-surface)" />
                <div className="h-20 rounded-2xl bg-(--bg-surface)" />
              </div>
            </div>
            <div className="rounded-3xl bg-(--bg-card) border border-(--text-primary)/8 p-6 space-y-3">
              <div className="h-5 w-1/4 rounded bg-(--text-primary)/10" />
              <div className="h-16 rounded-2xl bg-(--bg-surface)" />
              <div className="h-16 rounded-2xl bg-(--bg-surface)" />
            </div>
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
