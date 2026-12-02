"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  getAdminDashboardStats,
  getAdminFinancials,
  getAdminPendingLawyers,
  getAdminPendingWithdrawals,
  getAdminPendingPayments,
  getAdminPayments,
  getAdminPendingEnterprises,
  getPlatformMetrics,
  getAdminSystemHealth,
  getAdminHitlQueue,
  AdminDashboardStats,
  AdminFinancials,
  AdminPendingLawyer,
  WithdrawalRequest,
  AdminPendingPayment,
  AdminPaymentRecord,
  AdminPendingEnterprise,
  PlatformMetricsSummary,
  AdminSystemHealth,
  AdminHitlItem,
} from "@/lib/apiServices";

// ─────────────────────────────────────────────────────────────────────────────
// Super-admin data context — loads platform overview, queues, telemetry,
// system health, and HITL queue at layout level.
// ─────────────────────────────────────────────────────────────────────────────

interface AdminDataContextValue {
  isLoading: boolean;
  isRefreshing: boolean;
  loadError: boolean;
  financialDays: number;
  setFinancialDays: (days: number) => void;
  stats: AdminDashboardStats | null;
  financials: AdminFinancials | null;
  metrics: PlatformMetricsSummary | null;
  systemHealth: AdminSystemHealth | null;
  hitlQueue: AdminHitlItem[];
  setHitlQueue: React.Dispatch<React.SetStateAction<AdminHitlItem[]>>;
  lawyersList: AdminPendingLawyer[];
  setLawyersList: React.Dispatch<React.SetStateAction<AdminPendingLawyer[]>>;
  withdrawalsList: WithdrawalRequest[];
  setWithdrawalsList: React.Dispatch<React.SetStateAction<WithdrawalRequest[]>>;
  paymentsList: AdminPendingPayment[];
  setPaymentsList: React.Dispatch<React.SetStateAction<AdminPendingPayment[]>>;
  gatewayPayments: AdminPaymentRecord[];
  setGatewayPayments: React.Dispatch<React.SetStateAction<AdminPaymentRecord[]>>;
  enterprisesList: AdminPendingEnterprise[];
  setEnterprisesList: React.Dispatch<React.SetStateAction<AdminPendingEnterprise[]>>;
  load: (silent?: boolean, overrideDays?: number) => Promise<void>;
  totalPendingActions: number;
}

const AdminDataContext = createContext<AdminDataContextValue | null>(null);

export function useAdminData() {
  const ctx = useContext(AdminDataContext);
  if (!ctx) throw new Error("useAdminData must be used within AdminDataProvider");
  return ctx;
}

export function AdminDataProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [financialDays, setFinancialDaysState] = useState(30);

  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [financials, setFinancials] = useState<AdminFinancials | null>(null);
  const [metrics, setMetrics] = useState<PlatformMetricsSummary | null>(null);
  const [systemHealth, setSystemHealth] = useState<AdminSystemHealth | null>(null);
  const [hitlQueue, setHitlQueue] = useState<AdminHitlItem[]>([]);
  const [lawyersList, setLawyersList] = useState<AdminPendingLawyer[]>([]);
  const [withdrawalsList, setWithdrawalsList] = useState<WithdrawalRequest[]>([]);
  const [paymentsList, setPaymentsList] = useState<AdminPendingPayment[]>([]);
  const [gatewayPayments, setGatewayPayments] = useState<AdminPaymentRecord[]>([]);
  const [enterprisesList, setEnterprisesList] = useState<AdminPendingEnterprise[]>([]);

  const load = useCallback(async (silent = false, overrideDays?: number) => {
    const days = overrideDays ?? financialDays;
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    try {
      const [
        statsRes,
        finRes,
        lawyersRes,
        withRes,
        payRes,
        gwPayRes,
        entRes,
        metricsRes,
        healthRes,
        hitlRes,
      ] = await Promise.allSettled([
        getAdminDashboardStats(),
        getAdminFinancials(days),
        getAdminPendingLawyers(),
        getAdminPendingWithdrawals(),
        getAdminPendingPayments(),
        getAdminPayments(),
        getAdminPendingEnterprises(),
        getPlatformMetrics(days),
        getAdminSystemHealth(),
        getAdminHitlQueue("ACTIVE"),
      ]);
      const results = [statsRes, finRes, lawyersRes, withRes, payRes, gwPayRes, entRes, metricsRes, healthRes, hitlRes];
      const fulfilled = results.filter((r) => r.status === "fulfilled").length;
      setLoadError(fulfilled === 0);
      if (statsRes.status === "fulfilled" && statsRes.value) setStats(statsRes.value);
      if (finRes.status === "fulfilled" && finRes.value) setFinancials(finRes.value);
      if (lawyersRes.status === "fulfilled" && Array.isArray(lawyersRes.value)) setLawyersList(lawyersRes.value);
      if (withRes.status === "fulfilled" && Array.isArray(withRes.value)) setWithdrawalsList(withRes.value);
      if (payRes.status === "fulfilled" && Array.isArray(payRes.value)) setPaymentsList(payRes.value);
      if (gwPayRes.status === "fulfilled" && Array.isArray(gwPayRes.value)) setGatewayPayments(gwPayRes.value);
      if (entRes.status === "fulfilled" && Array.isArray(entRes.value)) setEnterprisesList(entRes.value);
      if (metricsRes.status === "fulfilled" && metricsRes.value) setMetrics(metricsRes.value);
      if (healthRes.status === "fulfilled" && healthRes.value) setSystemHealth(healthRes.value);
      if (hitlRes.status === "fulfilled" && Array.isArray(hitlRes.value)) setHitlQueue(hitlRes.value);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [financialDays]);

  const setFinancialDays = useCallback((days: number) => {
    setFinancialDaysState(days);
    load(true, days);
  }, [load]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/login"); return; }
    if (String(user.role).toUpperCase() !== "ADMIN") { router.replace("/dashboard"); return; }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading, router]);

  const totalPendingActions = useMemo(
    () => paymentsList.length + lawyersList.length + enterprisesList.length + withdrawalsList.length,
    [paymentsList, lawyersList, enterprisesList, withdrawalsList]
  );

  const value: AdminDataContextValue = {
    isLoading, isRefreshing, loadError,
    financialDays, setFinancialDays,
    stats, financials, metrics, systemHealth,
    hitlQueue, setHitlQueue,
    lawyersList, setLawyersList,
    withdrawalsList, setWithdrawalsList,
    paymentsList, setPaymentsList,
    gatewayPayments, setGatewayPayments,
    enterprisesList, setEnterprisesList,
    load, totalPendingActions,
  };

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}
