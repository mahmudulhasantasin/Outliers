"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Building,
  CircleDollarSign,
  CreditCard,
  FileText,
  Gavel,
  LayoutDashboard,
  Menu,
  RefreshCw,
  Scale,
  ScrollText,
  Search,
  Settings,
  SlidersHorizontal,
  User,
  Users,
  X,
} from "lucide-react";
import { Eyebrow } from "./ui";

// ─────────────────────────────────────────────────────────────────────────────
// Dedicated admin shell — replaces the floating dock inside admin areas with a
// proper sidebar (desktop) / drawer (mobile), Linear-style. URL-routed nav.
// ─────────────────────────────────────────────────────────────────────────────

export interface AdminNavItem {
  href: string;
  icon: React.ElementType;
  labelEn: string;
  labelBn: string;
  count?: number;
  section?: string;
}

export const ADMIN_BASE_NAV: AdminNavItem[] = [
  { section: "Operations", href: "/admin", icon: LayoutDashboard, labelEn: "Overview", labelBn: "ওভারভিউ" },
  { section: "Operations", href: "/admin/hitl", icon: Scale, labelEn: "HITL & SLA", labelBn: "HITL ও SLA" },
  { section: "Operations", href: "/admin/health", icon: Activity, labelEn: "AI & Health", labelBn: "AI ও হেলথ" },
  { section: "Finance", href: "/admin/payments", icon: CreditCard, labelEn: "Payments", labelBn: "পেমেন্টস" },
  { section: "Finance", href: "/admin/payouts", icon: CircleDollarSign, labelEn: "Payouts", labelBn: "পে-আউট" },
  { section: "Directory", href: "/admin/lawyers", icon: Gavel, labelEn: "Lawyers", labelBn: "আইনজীবী" },
  { section: "Directory", href: "/admin/enterprises", icon: Building, labelEn: "Enterprises", labelBn: "এন্টারপ্রাইজ" },
  { section: "Directory", href: "/admin/users", icon: Users, labelEn: "All Users", labelBn: "সব ইউজার" },
  { section: "Governance", href: "/admin/audit-logs", icon: ScrollText, labelEn: "Audit Logs", labelBn: "অডিট লগ" },
  { section: "Governance", href: "/admin/operations", icon: SlidersHorizontal, labelEn: "Packages & Flags", labelBn: "প্যাকেজ ও ফ্ল্যাগ" },
  { section: "Governance", href: "/admin/docs", icon: FileText, labelEn: "Live Docs", labelBn: "লাইভ ডক্স" },
];

interface AdminShellProps {
  nav: AdminNavItem[];
  eyebrow: string;
  title: string;
  subtitle?: React.ReactNode;
  /** Rendered in the top-right of the page header (refresh, primary actions). */
  headerActions?: React.ReactNode;
  /** Wired to the data context's silent refresh. */
  onRefresh?: () => void;
  isRefreshing?: boolean;
  /** Sidebar footer identity block. */
  footerEmail?: string;
  children: React.ReactNode;
}

export default function AdminShell({
  nav,
  eyebrow,
  title,
  subtitle,
  headerActions,
  onRefresh,
  isRefreshing,
  footerEmail,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");

  // Close the mobile drawer whenever the route changes.
  useEffect(() => { setDrawerOpen(false); }, [pathname]);

  // Global Ctrl+K / Cmd+K quick navigation palette
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filteredNav = nav.filter((item) => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.labelEn.toLowerCase().includes(q) ||
      item.labelBn.toLowerCase().includes(q) ||
      item.href.toLowerCase().includes(q)
    );
  });

  const commandButton = (
    <button
      type="button"
      onClick={() => { setCmdQuery(""); setCmdOpen(true); }}
      className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-sans border border-(--text-primary)/15 bg-(--bg-card) hover:bg-(--bg-surface) text-(--text-muted) hover:text-(--text-primary) transition-colors cursor-pointer shadow-xs"
      title="Quick jump (Ctrl+K)"
    >
      <Search className="w-3.5 h-3.5" />
      <span className="hidden lg:inline">Quick Jump</span>
      <kbd className="px-1.5 py-0.5 rounded bg-(--bg-surface) border border-(--text-primary)/10 text-[9px]">⌘K</kbd>
    </button>
  );

  const refreshButton = onRefresh ? (
    <button
      type="button"
      onClick={onRefresh}
      disabled={isRefreshing}
      aria-label={isRefreshing ? "Refreshing" : "Refresh"}
      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[11px] font-bold border border-(--text-primary)/15 bg-(--bg-card) hover:bg-(--bg-surface) transition-colors cursor-pointer shadow-xs disabled:opacity-60 ${
        drawerOpen ? "" : "hidden sm:inline-flex"
      }`}
    >
      <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
      <span className="hidden lg:inline">Refresh</span>
    </button>
  ) : null;

  const sidebar = (
    <div className="flex flex-col h-full w-60 bg-(--bg-card) print:hidden">
      {/* Identity block */}
      <div className="px-5 pt-5 pb-4 border-b border-(--text-primary)/10">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="text-base font-serif font-bold text-(--text-primary) tracking-tight mt-0.5 truncate">
          {title}
        </h2>
        {subtitle && <div className="text-[10px] text-(--text-muted) mt-1">{subtitle}</div>}
      </div>

      {/* Section nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5" aria-label="Admin sections">
        {nav.map((item, idx) => {
          const active =
            item.href === pathname ||
            (item.href !== "/admin" && item.href !== "/enterprise/admin" && pathname.startsWith(item.href));
          const prevSection = idx > 0 ? nav[idx - 1]?.section : undefined;
          const showSectionHeader = item.section && item.section !== prevSection;
          return (
            <React.Fragment key={item.href}>
              {showSectionHeader && (
                <p className={`px-3 text-[11px] font-sans font-semibold uppercase tracking-wider text-(--text-muted) opacity-70 ${idx > 0 ? "pt-4 pb-1.5" : "pb-1.5"}`}>
                  {item.section}
                </p>
              )}
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-sans font-medium transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-(--text-primary) ${
                  active
                    ? "bg-emerald-500/12 text-emerald-900 dark:text-emerald-300 border border-emerald-500/25 shadow-2xs"
                    : "text-(--text-muted) hover:text-(--text-primary) hover:bg-(--text-primary)/5 border border-transparent"
                }`}
              >
                <item.icon className={`w-3.5 h-3.5 shrink-0 ${active ? "text-emerald-700 dark:text-emerald-400" : ""}`} />
                <span className="flex-1 truncate">{item.labelEn}</span>
                {item.count !== undefined && item.count > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[9px] leading-none tabular-nums ${
                      active
                        ? "bg-emerald-600/15 text-emerald-800 dark:text-emerald-200"
                        : "bg-(--status-risk-med)/18 text-(--text-primary)"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </Link>
            </React.Fragment>
          );
        })}
      </nav>

      {/* Footer links */}
      <div className="px-3 pb-3 pt-2.5 border-t border-(--text-primary)/10 space-y-0.5">
        <Link
          href="/settings"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-sans font-medium text-(--text-muted) hover:text-(--text-primary) hover:bg-(--text-primary)/5 transition-colors cursor-pointer"
        >
          <Settings className="w-3.5 h-3.5 shrink-0" />
          <span className="flex-1">Settings</span>
        </Link>
        <Link
          href="/profile"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-sans font-medium text-(--text-muted) hover:text-(--text-primary) hover:bg-(--text-primary)/5 transition-colors cursor-pointer"
        >
          <User className="w-3.5 h-3.5 shrink-0" />
          <span className="flex-1 truncate">Profile</span>
        </Link>
        {footerEmail && (
          <p className="px-3 pt-1.5 text-xs font-sans text-(--text-muted) truncate opacity-80">{footerEmail}</p>
        )}
      </div>
    </div>
  );

  return (
    <div
      className="admin-shell-theme relative flex min-h-screen w-full"
      style={{ backgroundColor: "var(--bg-primary)", color: "var(--text-primary)" }}
    >
      {/* Desktop sidebar */}
      <aside className="hidden md:block fixed inset-y-0 left-0 z-40 border-r border-(--text-primary)/10">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="md:hidden fixed inset-0 z-50" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <div className="absolute inset-y-0 left-0 border-r border-(--text-primary)/10 shadow-2xl">
            {sidebar}
          </div>
        </div>
      )}

      {/* Main column */}
      <div className="flex-1 min-w-0 md:pl-60 print:pl-0">
        {/* Mobile top bar */}
        <div className="md:hidden sticky top-0 z-40 h-14 flex items-center gap-3 px-4 bg-(--bg-primary)/95 backdrop-blur border-b border-(--text-primary)/10 print:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation"
            className="p-2 -ml-2 rounded-xl hover:bg-(--text-primary)/10 transition-colors cursor-pointer text-(--text-muted)"
          >
            {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex-1 min-w-0">
            <Eyebrow>{eyebrow}</Eyebrow>
            <p className="text-sm font-serif font-bold text-(--text-primary) truncate leading-tight">{title}</p>
          </div>
          {refreshButton}
        </div>

        {/* Page header (desktop) */}
        <header className="hidden md:flex items-end justify-between gap-4 px-8 pt-8 pb-5 max-w-[1400px] print:hidden">
          <div className="min-w-0">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1 className="text-xl font-serif font-bold text-(--text-primary) tracking-tight mt-0.5">{title}</h1>
            {subtitle && <div className="text-[11px] text-(--text-muted) mt-1">{subtitle}</div>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {commandButton}
            {headerActions}
            {refreshButton}
          </div>
        </header>

        {/* Page body */}
        <main className="px-4 pb-24 md:px-8 md:pb-10 pt-5 md:pt-0 max-w-[1400px] print:p-0 print:max-w-none">
          {children}
        </main>
      </div>

      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/60 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) setCmdOpen(false); }}
          role="dialog"
          aria-modal="true"
          aria-label="Quick navigation"
        >
          <div className="w-full max-w-md rounded-2xl border border-(--text-primary)/15 bg-(--bg-card) shadow-2xl overflow-hidden">
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-(--text-primary)/10">
              <Search className="w-4 h-4 text-(--text-muted)" />
              <input
                autoFocus
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && filteredNav[0]) {
                    router.push(filteredNav[0].href);
                    setCmdOpen(false);
                  }
                }}
                placeholder="Jump to admin section…"
                className="flex-1 bg-transparent text-xs text-(--text-primary) placeholder:text-(--text-muted) outline-none"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-(--bg-surface) text-(--text-muted) cursor-pointer"
              >
                ESC
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-0.5">
              {filteredNav.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => { router.push(item.href); setCmdOpen(false); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-xs hover:bg-(--bg-surface) transition-colors cursor-pointer"
                >
                  <item.icon className="w-4 h-4 text-(--text-muted) shrink-0" />
                  <span className="flex-1 font-semibold text-(--text-primary)">{item.labelEn}</span>
                  <span className="text-[10px] font-mono text-(--text-muted)">{item.href}</span>
                </button>
              ))}
              {filteredNav.length === 0 && (
                <p className="py-6 text-center text-xs text-(--text-muted)">No matching section.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
