"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import AppShell from "@/components/layout/AppShell";
import { CompanyDataProvider, useCompanyData } from "./company-data";
import {
  TrendingUp, Users, BookOpen, FolderLock, RefreshCw,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// Enterprise admin layout — guard (ENTERPRISE_ADMIN / ADMIN / ENTERPRISE),
// shared company data provider, AppShell (left dock) + top section tabs.
// ─────────────────────────────────────────────────────────────────────────────

function ShellContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { language } = useLanguage();
  const isBn = language === "bn";
  const { isLoading, isRefreshing, refetchAll, organization, pendingMembers, members, playbookRules } = useCompanyData();

  const nav = [
    { href: "/enterprise/admin", icon: TrendingUp, labelEn: "Overview", labelBn: "ওভারভিউ" },
    { href: "/enterprise/admin/members", icon: Users, labelEn: "Members", labelBn: "সদস্য", count: pendingMembers.length > 0 ? pendingMembers.length : members.length },
    { href: "/enterprise/admin/playbook", icon: BookOpen, labelEn: "Playbook", labelBn: "প্লেবুক", count: playbookRules.length },
    { href: "/enterprise/admin/vault", icon: FolderLock, labelEn: "Vault", labelBn: "ভল্ট" },
  ];

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-6 font-sans">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-(--text-muted) mb-1">
              {isBn ? "এন্টারপ্রাইজ অ্যাডমিন পোর্টাল" : "Enterprise Admin Portal"}
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-(--text-primary)">
              {organization?.name || (isBn ? "প্রতিষ্ঠান" : "Organization")}
            </h1>
            {organization && organization.registrationNo !== "—" && (
              <p className="text-xs font-mono text-(--text-muted) mt-1">
                RJSC: {organization.registrationNo}
                {organization?.referCode ? ` · Invite: ${organization.referCode}` : ""}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={refetchAll}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-(--text-primary)/15 bg-(--bg-card) hover:bg-(--bg-surface) text-(--text-primary) transition-colors cursor-pointer disabled:opacity-50 self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>{isBn ? "রিফ্রেশ" : "Refresh"}</span>
          </button>
        </div>

        {/* Clean Top Navigation Tabs */}
        <div className="inline-flex flex-wrap gap-1 rounded-xl border border-(--text-primary)/10 bg-(--bg-card) p-1">
          {nav.map((item) => {
            const active =
              item.href === pathname ||
              (item.href !== "/enterprise/admin" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? "bg-(--accent-solid) text-(--accent-contrast)"
                    : "text-(--text-muted) hover:text-(--text-primary)"
                }`}
              >
                <item.icon className="w-3.5 h-3.5" />
                <span>{isBn ? item.labelBn : item.labelEn}</span>
                {item.count !== undefined && item.count > 0 && (
                  <span className="opacity-75 font-mono">({item.count})</span>
                )}
              </Link>
            );
          })}
        </div>

        {isLoading ? (
          <div className="py-16 flex justify-center">
            <div className="w-7 h-7 rounded-full border-2 border-(--text-primary)/20 border-t-(--text-primary) animate-spin" />
          </div>
        ) : (
          children
        )}
      </div>
    </AppShell>
  );
}

export default function EnterpriseAdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { language } = useLanguage();
  const isBn = language === "bn";

  const roleUpper = user ? String(user.role).toUpperCase() : "";
  const isAdmin = roleUpper === "ENTERPRISE_ADMIN" || roleUpper === "ADMIN";
  const isAllowed = !!user && (isAdmin || roleUpper === "ENTERPRISE");

  // Guard — mirrors the previous page-level redirects.
  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/login"); return; }
    if (roleUpper === "LAWYER") { router.replace("/pending"); return; }
    if (user?.enterpriseProfile?.verificationStatus === "pending") { router.replace("/enterprise/pending"); return; }
    if (!isAllowed) router.replace("/dashboard");
  }, [user, authLoading, roleUpper, isAllowed, router]);

  if (authLoading || !user || !isAllowed) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "var(--bg-primary)" }}>
        <div className="w-7 h-7 rounded-full border-2 border-(--text-primary)/20 border-t-(--text-primary) animate-spin" />
      </div>
    );
  }

  return (
    <CompanyDataProvider>
      <ShellContent>{children}</ShellContent>
    </CompanyDataProvider>
  );
}
