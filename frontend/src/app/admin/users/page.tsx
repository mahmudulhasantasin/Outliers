"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useAdminData } from "../admin-data";
import { useLanguage } from "@/context/LanguageContext";
import { getAdminUsersPaged, AdminUser } from "@/lib/apiServices";
import { UserDetailModal, AdjustCreditsModal, AdjustTarget } from "../_components/modals";
import {
  AdminCard, SectionHeading, RoleBadge, StatusPill, AdminButton, SearchInput, SelectInput,
  EmptyState, Skeleton, SkeletonTable, statusTone,
} from "@/components/admin/ui";
import {
  Eye, Coins, ChevronLeft, ChevronRight, CheckCircle2, X,
  LayoutGrid, List, Mail, Phone, Calendar,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// /admin/users — full platform directory: per-person card grid (default) +
// table view toggle, quick role chips, server search & pagination.
// ─────────────────────────────────────────────────────────────────────────────

const PAGE_SIZE = 15;

export default function AdminUsersPage() {
  const { language } = useLanguage();
  const isBn = language === "bn";
  const { load } = useAdminData();

  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [rows, setRows] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [viewingId, setViewingId] = useState<number | null>(null);
  const [adjustTarget, setAdjustTarget] = useState<AdjustTarget | null>(null);

  const fetchPage = useCallback(async (targetPage: number, q: string, role: string, status: string) => {
    setLoading(true);
    try {
      const res = await getAdminUsersPaged({
        search: q || undefined,
        role,
        is_active: status === "ACTIVE" ? true : status === "SUSPENDED" ? false : null,
        limit: PAGE_SIZE,
        offset: (targetPage - 1) * PAGE_SIZE,
      });
      setRows(res.items || []);
      setTotal(res.total || 0);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPage(page, search, roleFilter, statusFilter);
    }, 250);
    return () => clearTimeout(timer);
  }, [page, search, roleFilter, statusFilter, fetchPage]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const hasFilters = Boolean(search.trim() || roleFilter !== "ALL" || statusFilter !== "ALL");

  const quickChips = [
    { label: isBn ? "সব" : "All", role: "ALL", status: "ALL" },
    { label: isBn ? "সাধারণ" : "General", role: "GENERAL", status: "ALL" },
    { label: isBn ? "আইনজীবী" : "Lawyers", role: "LAWYER", status: "ALL" },
    { label: isBn ? "এন্টারপ্রাইজ" : "Ent. Admin", role: "ENTERPRISE_ADMIN", status: "ALL" },
    { label: isBn ? "সাসপেন্ডেড" : "Suspended", role: "ALL", status: "SUSPENDED" },
  ];

  const openAdjust = (u: AdminUser) => {
    setAdjustTarget({
      kind: "user",
      id: u.id,
      label: u.full_name || u.email,
      currentBalance: u.credit_balance,
      enterpriseId: u.enterprise_id,
    });
  };

  const formatJoined = (iso?: string) =>
    iso
      ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "2-digit" })
      : "—";

  const paginationControls = total > 0 ? (
    <div className="flex items-center justify-between">
      <span className="text-[10px] font-mono text-(--text-muted) tabular-nums">
        {((safePage - 1) * PAGE_SIZE) + 1}–{Math.min(safePage * PAGE_SIZE, total)} / {total}
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={safePage <= 1}
          aria-label="Previous page"
          className="p-1.5 rounded-lg text-(--text-muted) hover:text-(--text-primary) hover:bg-(--text-primary)/10 disabled:opacity-30 cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <span className="text-[10px] font-mono text-(--text-muted) tabular-nums px-2">
          {safePage} / {totalPages}
        </span>
        <button
          type="button"
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={safePage >= totalPages}
          aria-label="Next page"
          className="p-1.5 rounded-lg text-(--text-muted) hover:text-(--text-primary) hover:bg-(--text-primary)/10 disabled:opacity-30 cursor-pointer transition-colors"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  ) : null;

  return (
    <div className="space-y-4">
      <SectionHeading
        title={isBn ? "সব প্ল্যাটফর্ম ইউজার" : "All Platform Users"}
        sub={isBn ? "সার্ভার-সাইড সার্চ, ফিল্টার ও পেজিনেশন" : "Server-side search, filtering & pagination"}
        count={total}
      />

      {/* Filter Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-(--text-primary)/12 bg-(--bg-surface) p-1 w-fit">
          {quickChips.map((chip) => {
            const active = roleFilter === chip.role && statusFilter === chip.status;
            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => {
                  setRoleFilter(chip.role);
                  setStatusFilter(chip.status);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                  active
                    ? "bg-(--accent-solid) text-(--accent-contrast) shadow-xs"
                    : "text-(--text-muted) hover:text-(--text-primary)"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={(v) => { setSearch(v); setPage(1); }}
            placeholder={isBn ? "নাম বা ইমেইল..." : "Search name or email..."}
          />
          <SelectInput
            value={roleFilter}
            onChange={(v) => { setRoleFilter(v); setPage(1); }}
            options={[
              { value: "ALL", label: isBn ? "সব রোল" : "All Roles" },
              { value: "GENERAL", label: "General" },
              { value: "LAWYER", label: "Lawyer" },
              { value: "ENTERPRISE_ADMIN", label: "Ent. Admin" },
              { value: "ENTERPRISE_MEMBER", label: "Ent. Member" },
              { value: "ADMIN", label: "Admin" },
            ]}
          />
          <SelectInput
            value={statusFilter}
            onChange={(v) => { setStatusFilter(v); setPage(1); }}
            options={[
              { value: "ALL", label: isBn ? "সব স্ট্যাটাস" : "All Status" },
              { value: "ACTIVE", label: "Active" },
              { value: "SUSPENDED", label: "Suspended" },
            ]}
          />
          {hasFilters && (
            <AdminButton
              variant="ghost"
              onClick={() => { setSearch(""); setRoleFilter("ALL"); setStatusFilter("ALL"); setPage(1); }}
              title="Reset filters"
            >
              <X className="w-3.5 h-3.5" /> {isBn ? "রিসেট" : "Clear"}
            </AdminButton>
          )}
          <div className="inline-flex rounded-xl border border-(--text-primary)/12 bg-(--bg-surface) p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              aria-label="Card view"
              title="Card view"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === "cards"
                  ? "bg-(--accent-solid) text-(--accent-contrast) shadow-xs"
                  : "text-(--text-muted) hover:text-(--text-primary)"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-label="Table view"
              title="Table view"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-(--accent-solid) text-(--accent-contrast) shadow-xs"
                  : "text-(--text-muted) hover:text-(--text-primary)"
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        viewMode === "cards" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-44 rounded-2xl" />
            ))}
          </div>
        ) : (
          <SkeletonTable rows={8} cols={6} />
        )
      ) : viewMode === "cards" ? (
        <div className="space-y-4">
          {rows.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {rows.map((u) => (
                <div
                  key={u.id}
                  onClick={() => setViewingId(u.id)}
                  className="rounded-2xl border border-(--text-primary)/8 bg-(--bg-card) shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-md hover:border-(--text-primary)/18 transition-all cursor-pointer flex flex-col justify-between overflow-hidden"
                >
                  <div className="p-4 space-y-3">
                    {/* Card Header: Avatar, Name, ID, Status */}
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        {u.profile_photo_url ? (
                          <Image
                            src={u.profile_photo_url}
                            alt={u.full_name || "User"}
                            width={40}
                            height={40}
                            className="w-10 h-10 rounded-xl object-cover ring-1 ring-(--text-primary)/12 shrink-0"
                            unoptimized
                          />
                        ) : (
                          <span className="w-10 h-10 rounded-xl bg-(--bg-surface) border border-(--text-primary)/10 flex items-center justify-center text-sm font-serif font-bold text-(--text-primary) shrink-0">
                            {u.full_name?.charAt(0)?.toUpperCase() || "—"}
                          </span>
                        )}
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-(--text-primary) truncate" title={u.full_name || ""}>
                            {u.full_name || "—"}
                          </h3>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] font-mono text-(--text-muted)">#{u.id}</span>
                            <RoleBadge role={u.role} />
                          </div>
                        </div>
                      </div>
                      <StatusPill
                        label={u.is_active ? "Active" : "Suspended"}
                        tone={statusTone(u.is_active ? "ACTIVE" : "SUSPENDED")}
                        pulse={u.is_active}
                      />
                    </div>

                    {/* Contact & Joined Meta */}
                    <div className="space-y-1.5 text-xs text-(--text-muted) pt-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Mail className="w-3.5 h-3.5 shrink-0 opacity-70" />
                        <span className="text-(--text-primary) font-medium truncate" title={u.email}>
                          {u.email}
                        </span>
                        {u.is_verified && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-(--status-risk-low) shrink-0" aria-label="Verified" />
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <Phone className="w-3 h-3 shrink-0 opacity-70" />
                          {u.phone || "—"}
                        </span>
                        <span className="inline-flex items-center gap-1 shrink-0">
                          <Calendar className="w-3 h-3 opacity-70" />
                          {formatJoined(u.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Strip: Credits + Quick Actions */}
                  <div
                    className="px-4 py-2.5 bg-(--bg-surface) border-t border-(--text-primary)/8 flex items-center justify-between gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div>
                      <span className={`font-mono font-bold text-xs tabular-nums ${u.credit_balance === 0 ? "text-(--text-muted)" : "text-(--text-primary)"}`}>
                        {u.credit_balance.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-(--text-muted)"> cr</span>
                      {u.enterprise_id && (
                        <span className="ml-1.5 text-[9px] text-(--text-muted) italic">
                          ({isBn ? "ব্যক্তিগত" : "Personal"})
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <AdminButton variant="ghost" onClick={() => openAdjust(u)}>
                        <Coins className="w-3 h-3" /> {isBn ? "সমন্বয়" : "Adjust"}
                      </AdminButton>
                      <AdminButton variant="outline" onClick={() => setViewingId(u.id)}>
                        <Eye className="w-3 h-3" /> {isBn ? "দেখুন" : "View"}
                      </AdminButton>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              message={hasFilters ? (isBn ? "এই ফিল্টারে কোনো ইউজার মেলেনি।" : "No users match your filter.") : (isBn ? "কোনো ইউজার নেই।" : "No users found.")}
            />
          )}

          {paginationControls && (
            <AdminCard className="px-5 py-3">{paginationControls}</AdminCard>
          )}
        </div>
      ) : (
        <AdminCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-(--bg-surface) border-b border-(--text-primary)/10">
                  <th className="px-5 py-3.5 font-mono font-bold text-(--text-muted) text-[10px] uppercase tracking-widest">User</th>
                  <th className="px-5 py-3.5 font-mono font-bold text-(--text-muted) text-[10px] uppercase tracking-widest">Contact</th>
                  <th className="px-5 py-3.5 font-mono font-bold text-(--text-muted) text-[10px] uppercase tracking-widest">Role</th>
                  <th className="px-5 py-3.5 font-mono font-bold text-(--text-muted) text-[10px] uppercase tracking-widest text-right">Credits</th>
                  <th className="px-5 py-3.5 font-mono font-bold text-(--text-muted) text-[10px] uppercase tracking-widest">Joined</th>
                  <th className="px-5 py-3.5 font-mono font-bold text-(--text-muted) text-[10px] uppercase tracking-widest">Status</th>
                  <th className="px-5 py-3.5 font-mono font-bold text-(--text-muted) text-[10px] uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--text-primary)/5">
                {rows.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => setViewingId(u.id)}
                    className="hover:bg-(--bg-surface)/60 transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3 min-w-0">
                        {u.profile_photo_url ? (
                          <Image src={u.profile_photo_url} alt={u.full_name || "User"} width={36} height={36} className="w-9 h-9 rounded-xl object-cover ring-1 ring-(--text-primary)/12 shrink-0" unoptimized />
                        ) : (
                          <span className="w-9 h-9 rounded-xl bg-(--bg-surface) border border-(--text-primary)/10 flex items-center justify-center text-sm font-serif font-bold text-(--text-primary) shrink-0">
                            {u.full_name?.charAt(0)?.toUpperCase() || "—"}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-(--text-primary) truncate max-w-[210px]">{u.full_name || "—"}</p>
                          <p className="text-[10px] text-(--text-muted) font-mono">#{u.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-(--text-primary) font-medium truncate max-w-[240px]">{u.email}</span>
                        {u.is_verified && (
                          <CheckCircle2 className="w-3 h-3 text-(--status-risk-low) shrink-0" aria-label="Verified" />
                        )}
                      </div>
                      <p className="text-[10px] font-mono text-(--text-muted) mt-0.5">{u.phone || "—"}</p>
                    </td>
                    <td className="px-5 py-3.5"><RoleBadge role={u.role} /></td>
                    <td className="px-5 py-3.5 text-right">
                      <span className={`font-mono font-bold tabular-nums ${u.credit_balance === 0 ? "text-(--text-muted)" : "text-(--text-primary)"}`}>
                        {u.credit_balance.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-(--text-muted)"> cr</span>
                      {u.enterprise_id && (
                        <p className="text-[9px] text-(--text-muted) italic">{isBn ? "ব্যক্তিগত ওয়ালেট" : "Personal wallet"}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-[11px] font-mono text-(--text-muted) whitespace-nowrap">
                      {formatJoined(u.created_at)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusPill
                        label={u.is_active ? "Active" : "Suspended"}
                        tone={statusTone(u.is_active ? "ACTIVE" : "SUSPENDED")}
                        pulse={u.is_active}
                      />
                    </td>
                    <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <AdminButton variant="ghost" onClick={() => openAdjust(u)}>
                          <Coins className="w-3 h-3" /> {isBn ? "সমন্বয়" : "Adjust"}
                        </AdminButton>
                        <AdminButton variant="outline" onClick={() => setViewingId(u.id)}>
                          <Eye className="w-3 h-3" /> {isBn ? "দেখুন" : "View"}
                        </AdminButton>
                      </div>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-4">
                      <EmptyState
                        message={hasFilters ? (isBn ? "এই ফিল্টারে কোনো ইউজার মেলেনি।" : "No users match your filter.") : (isBn ? "কোনো ইউজার নেই।" : "No users found.")}
                      />
                    </td>
                  </tr>
                )}
              </tbody>
              {paginationControls && (
                <tfoot>
                  <tr className="border-t border-(--text-primary)/10 bg-(--bg-surface)/50">
                    <td colSpan={7} className="px-5 py-3">{paginationControls}</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </AdminCard>
      )}

      <UserDetailModal
        userId={viewingId}
        onClose={() => setViewingId(null)}
        onAdjustCredits={(detail) => {
          setAdjustTarget({
            kind: "user",
            id: detail.id,
            label: detail.full_name || detail.email,
            currentBalance: detail.credit_balance,
            enterpriseId: detail.enterprise_id,
            enterpriseName: detail.enterprise_details?.name || null,
            enterpriseBalance: detail.enterprise_details?.pool_balance ?? null,
          });
        }}
        onStatusChanged={() => {
          fetchPage(safePage, search, roleFilter, statusFilter);
          load(true);
        }}
      />

      {adjustTarget && (
        <AdjustCreditsModal
          target={adjustTarget}
          onClose={() => setAdjustTarget(null)}
          onSaved={() => {
            fetchPage(safePage, search, roleFilter, statusFilter);
            load(true);
          }}
        />
      )}
    </div>
  );
}
