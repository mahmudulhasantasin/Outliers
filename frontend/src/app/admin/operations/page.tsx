"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useAdminData } from "../admin-data";
import { useNotification } from "@/context/NotificationContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  getAdminPackages,
  updateAdminPackage,
  getAdminFeedback,
  updateAdminFeedbackStatus,
  getAdminSubscribers,
  getAdminSystemConfig,
  updateAdminSystemConfig,
  AdminCreditPackage,
  AdminFeedbackItem,
  AdminSubscriberItem,
  AdminSystemConfig,
} from "@/lib/apiServices";
import {
  AdminCard, SectionHeading, Eyebrow, StatusPill, MonoChip, AdminButton, EmptyState,
  SkeletonRows, Modal,
} from "@/components/admin/ui";
import { Coins, MessageSquare, Mail, Zap, Loader2, Pencil, CheckCheck } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// /admin/operations — Credit Packages, Feedback & Subscribers Inbox,
// and Platform Feature Flags (Instant Judge Mode).
// ─────────────────────────────────────────────────────────────────────────────

export default function AdminOperationsPage() {
  const { language } = useLanguage();
  const isBn = language === "bn";
  const { toast } = useNotification();
  const { financials } = useAdminData();

  const [tab, setTab] = useState<"packages" | "inbox" | "flags">("packages");

  // Packages
  const [packages, setPackages] = useState<AdminCreditPackage[]>([]);
  const [pkgLoading, setPkgLoading] = useState(true);
  const [editingPkg, setEditingPkg] = useState<AdminCreditPackage | null>(null);
  const [pkgForm, setPkgForm] = useState({ price_bdt: "", base_credits: "", bonus_credits: "", badge_text: "" });
  const [savingPkg, setSavingPkg] = useState(false);

  // Feedback & subscribers
  const [feedback, setFeedback] = useState<AdminFeedbackItem[]>([]);
  const [subscribers, setSubscribers] = useState<AdminSubscriberItem[]>([]);
  const [inboxLoading, setInboxLoading] = useState(false);

  // Platform flags (Instant Judge Mode)
  const [sysConfig, setSysConfig] = useState<AdminSystemConfig | null>(null);
  const [configLoading, setConfigLoading] = useState(true);
  const [togglingJudge, setTogglingJudge] = useState(false);
  const [updatingLawyer, setUpdatingLawyer] = useState(false);

  const loadPackages = useCallback(async () => {
    setPkgLoading(true);
    try {
      setPackages(await getAdminPackages());
    } finally {
      setPkgLoading(false);
    }
  }, []);

  const loadInbox = useCallback(async () => {
    setInboxLoading(true);
    try {
      const [fb, subs] = await Promise.all([getAdminFeedback(100), getAdminSubscribers(100)]);
      setFeedback(fb);
      setSubscribers(subs);
    } finally {
      setInboxLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPackages();
    getAdminSystemConfig().then((cfg) => {
      setSysConfig(cfg);
      setConfigLoading(false);
    });
  }, [loadPackages]);

  useEffect(() => {
    if (tab === "inbox" && feedback.length === 0 && subscribers.length === 0) {
      loadInbox();
    }
  }, [tab, feedback.length, subscribers.length, loadInbox]);

  const togglePackageActive = async (pkg: AdminCreditPackage) => {
    try {
      await updateAdminPackage(pkg.id, { is_active: !pkg.is_active });
      setPackages((prev) => prev.map((p) => (p.id === pkg.id ? { ...p, is_active: !p.is_active } : p)));
      toast.success(`Package '${pkg.name}' is now ${!pkg.is_active ? "active" : "inactive"}.`);
    } catch {
      toast.error("Failed to update package.");
    }
  };

  const openEditPkg = (pkg: AdminCreditPackage) => {
    setEditingPkg(pkg);
    setPkgForm({
      price_bdt: String(pkg.price_bdt),
      base_credits: String(pkg.base_credits),
      bonus_credits: String(pkg.bonus_credits),
      badge_text: pkg.badge_text || "",
    });
  };

  const saveEditPkg = async () => {
    if (!editingPkg) return;
    setSavingPkg(true);
    try {
      await updateAdminPackage(editingPkg.id, {
        price_bdt: parseFloat(pkgForm.price_bdt),
        base_credits: parseInt(pkgForm.base_credits, 10),
        bonus_credits: parseInt(pkgForm.bonus_credits, 10),
        badge_text: pkgForm.badge_text,
      });
      toast.success(`Updated '${editingPkg.name}'.`);
      setEditingPkg(null);
      loadPackages();
    } catch {
      toast.error("Failed to save package changes.");
    } finally {
      setSavingPkg(false);
    }
  };

  const handleFeedbackStatus = async (id: number, status: "NEW" | "REVIEWED" | "RESOLVED" | "ARCHIVED") => {
    try {
      await updateAdminFeedbackStatus(id, status);
      setFeedback((prev) => prev.map((f) => (f.id === id ? { ...f, status } : f)));
      toast.success(`Feedback #${id} marked ${status}.`);
    } catch {
      toast.error("Failed to update feedback status.");
    }
  };

  const handleToggleJudgeMode = async () => {
    if (!sysConfig) return;
    setTogglingJudge(true);
    try {
      const res = await updateAdminSystemConfig({ instant_judge_mode: !sysConfig.instant_judge_mode });
      setSysConfig((prev) => (prev ? { ...prev, instant_judge_mode: res.instant_judge_mode } : prev));
      toast.success(`Instant Judge Mode is now ${res.instant_judge_mode ? "ON" : "OFF"}`);
    } catch {
      toast.error("Failed to toggle judge mode.");
    } finally {
      setTogglingJudge(false);
    }
  };

  const handleSelectJudgeLawyer = async (lawyerIdStr: string) => {
    const lawyerId = lawyerIdStr ? parseInt(lawyerIdStr, 10) : null;
    setUpdatingLawyer(true);
    try {
      const res = await updateAdminSystemConfig({ fixed_judge_lawyer_id: lawyerId });
      const matched = sysConfig?.approved_lawyers.find((l) => l.lawyer_id === lawyerId);
      setSysConfig((prev) =>
        prev
          ? {
              ...prev,
              fixed_judge_lawyer_id: res.fixed_judge_lawyer_id,
              fixed_judge_lawyer_name: matched ? matched.name : null,
            }
          : prev
      );
      toast.success(`Designated advocate updated: ${matched?.name || "Default"}`);
    } catch {
      toast.error("Failed to update designated lawyer.");
    } finally {
      setUpdatingLawyer(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SectionHeading
          title={isBn ? "অপারেশনস ও কনফিগারেশন" : "Operations & Governance"}
          sub={isBn ? "ক্রেডিট প্যাকেজ, ইউজার ফিডব্যাক ও প্ল্যাটফর্ম ফ্ল্যাগ" : "Manage credit packages, user feedback inbox, and platform flags"}
        />
        <div className="inline-flex rounded-xl border border-(--text-primary)/12 bg-(--bg-surface) p-1">
          {(["packages", "inbox", "flags"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                tab === t
                  ? "bg-(--accent-solid) text-(--accent-contrast) shadow-xs"
                  : "text-(--text-muted) hover:text-(--text-primary)"
              }`}
            >
              {t === "packages" ? "Packages" : t === "inbox" ? "Feedback & Subs" : "Feature Flags"}
            </button>
          ))}
        </div>
      </div>

      {tab === "packages" && (
        <div className="space-y-4">
          {pkgLoading ? (
            <SkeletonRows rows={4} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {packages.map((pkg) => (
                <AdminCard key={pkg.id} className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-sm text-(--text-primary)">{pkg.name}</h3>
                        <StatusPill label={pkg.is_active ? "ACTIVE" : "HIDDEN"} tone={pkg.is_active ? "good" : "neutral"} />
                        {pkg.badge_text && <MonoChip>{pkg.badge_text}</MonoChip>}
                      </div>
                      <p className="text-xs text-(--text-muted) mt-1">{pkg.description || "—"}</p>
                    </div>
                    <span className="font-mono font-bold text-lg text-(--text-primary)">৳{pkg.price_bdt.toLocaleString()}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <MonoChip><Coins className="w-3 h-3" /> {pkg.base_credits} + {pkg.bonus_credits} BONUS</MonoChip>
                    <MonoChip>{pkg.tier}</MonoChip>
                    <MonoChip>FOR: {pkg.applies_to}</MonoChip>
                  </div>
                  <div className="flex justify-end gap-2 pt-2 border-t border-(--text-primary)/8">
                    <AdminButton variant="outline" onClick={() => openEditPkg(pkg)}>
                      <Pencil className="w-3 h-3" /> Edit
                    </AdminButton>
                    <AdminButton variant={pkg.is_active ? "danger" : "solid"} onClick={() => togglePackageActive(pkg)}>
                      {pkg.is_active ? "Disable" : "Enable"}
                    </AdminButton>
                  </div>
                </AdminCard>
              ))}
            </div>
          )}

          {financials?.internal_service_costs_bdt && (
            <AdminCard className="p-5 space-y-3">
              <Eyebrow>INTERNAL SERVICE PRICING & LAWYER SPLIT</Eyebrow>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                {Object.entries(financials.internal_service_costs_bdt).map(([k, v]) => (
                  <div key={k} className="p-2.5 rounded-xl bg-(--bg-surface)">
                    <span className="block text-[9px] font-mono uppercase text-(--text-muted)">{k}</span>
                    <span className="font-mono font-bold text-(--text-primary)">৳{v}</span>
                  </div>
                ))}
                <div className="p-2.5 rounded-xl bg-(--bg-surface)">
                  <span className="block text-[9px] font-mono uppercase text-(--text-muted)">HITL Lawyer / Fee</span>
                  <span className="font-mono font-bold text-(--text-primary)">
                    ৳{financials.lawyer_verification_split_bdt.lawyer_payout} / ৳{financials.lawyer_verification_split_bdt.platform_fee}
                  </span>
                </div>
              </div>
            </AdminCard>
          )}
        </div>
      )}

      {tab === "inbox" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-(--text-muted)" />
              <Eyebrow>USER FEEDBACK & SUGGESTIONS ({feedback.length})</Eyebrow>
            </div>
            {inboxLoading ? (
              <SkeletonRows rows={3} />
            ) : (
              feedback.map((f) => (
                <AdminCard key={f.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-(--text-primary)">{f.name} <span className="font-mono text-(--text-muted) font-normal">· {f.contact}</span></p>
                      <p className="text-xs text-(--text-primary) mt-1.5 leading-relaxed">{f.suggestion}</p>
                    </div>
                    <StatusPill label={f.status} tone={f.status === "RESOLVED" ? "good" : f.status === "NEW" ? "warn" : "neutral"} />
                  </div>
                  <div className="flex justify-end gap-1.5 pt-2 border-t border-(--text-primary)/8">
                    {(["REVIEWED", "RESOLVED", "ARCHIVED"] as const).map((st) => (
                      <AdminButton key={st} variant="ghost" onClick={() => handleFeedbackStatus(f.id, st)} disabled={f.status === st}>
                        {st}
                      </AdminButton>
                    ))}
                  </div>
                </AdminCard>
              ))
            )}
            {!inboxLoading && feedback.length === 0 && <EmptyState message="No user feedback submitted yet." />}
          </div>

          <AdminCard className="p-5 space-y-3 h-fit">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-(--text-muted)" />
              <Eyebrow>NEWSLETTER SUBSCRIBERS ({subscribers.length})</Eyebrow>
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-(--text-primary)/8">
              {subscribers.map((s) => (
                <div key={s.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono truncate text-(--text-primary)">{s.email}</span>
                  <StatusPill label={s.is_active ? "ACTIVE" : "OFF"} tone={s.is_active ? "good" : "neutral"} />
                </div>
              ))}
              {subscribers.length === 0 && <p className="text-xs text-(--text-muted) py-4 text-center">No subscribers yet.</p>}
            </div>
          </AdminCard>
        </div>
      )}

      {tab === "flags" && (
        <AdminCard className="p-6 border-amber-500/30 bg-gradient-to-br from-amber-500/[0.04] via-(--bg-card) to-(--bg-card)">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-xl">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4 fill-current" />
                </div>
                <div>
                  <Eyebrow>HACKATHON & EVALUATOR ROUTING</Eyebrow>
                  <h2 className="text-base font-serif font-bold text-(--text-primary) flex items-center gap-2">
                    Instant Judge Mode
                    <StatusPill
                      label={sysConfig?.instant_judge_mode ? "ACTIVE (ON)" : "OFF (Algorithm)"}
                      tone={sysConfig?.instant_judge_mode ? "good" : "neutral"}
                      pulse={Boolean(sysConfig?.instant_judge_mode)}
                    />
                  </h2>
                </div>
              </div>
              <p className="text-xs text-(--text-muted) leading-relaxed">
                When enabled, the login screen exposes the Instant Judge Access shortcut and routes HITL verifications directly to the designated advocate below. Keep OFF in live production.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <div className="flex flex-col gap-1 min-w-[220px]">
                <label className="text-[10px] font-mono uppercase tracking-wider text-(--text-muted)">
                  Designated Advocate
                </label>
                <select
                  disabled={configLoading || updatingLawyer}
                  value={sysConfig?.fixed_judge_lawyer_id || ""}
                  onChange={(e) => handleSelectJudgeLawyer(e.target.value)}
                  className="text-xs rounded-xl px-3 py-2 bg-(--bg-surface) border border-(--text-primary)/15 text-(--text-primary)"
                >
                  <option value="">Default (Adv. Tanvir Ahmed)</option>
                  {sysConfig?.approved_lawyers.map((l) => (
                    <option key={l.lawyer_id} value={l.lawyer_id}>
                      {l.name} ({l.bar_council_id})
                    </option>
                  ))}
                </select>
              </div>
              <AdminButton
                variant={sysConfig?.instant_judge_mode ? "danger" : "solid"}
                disabled={configLoading || togglingJudge}
                onClick={handleToggleJudgeMode}
              >
                {togglingJudge ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                {sysConfig?.instant_judge_mode ? "Turn OFF" : "Turn ON"}
              </AdminButton>
            </div>
          </div>
        </AdminCard>
      )}

      {editingPkg && (
        <Modal open onClose={() => setEditingPkg(null)} title={`Edit Package: ${editingPkg.name}`} icon={Coins}>
          <div className="space-y-3">
            {[
              { key: "price_bdt", label: "Price (BDT)", type: "number" },
              { key: "base_credits", label: "Base Credits", type: "number" },
              { key: "bonus_credits", label: "Bonus Credits", type: "number" },
              { key: "badge_text", label: "Badge Text", type: "text" },
            ].map((f) => (
              <div key={f.key} className="space-y-1">
                <label className="block text-[10px] font-mono uppercase text-(--text-muted)">{f.label}</label>
                <input
                  type={f.type}
                  value={(pkgForm as any)[f.key]}
                  onChange={(e) => setPkgForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  className="w-full p-2.5 rounded-xl text-xs font-mono bg-(--bg-surface) border border-(--text-primary)/15 text-(--text-primary)"
                />
              </div>
            ))}
            <div className="flex justify-end gap-2 pt-2">
              <AdminButton variant="ghost" onClick={() => setEditingPkg(null)}>Cancel</AdminButton>
              <AdminButton variant="solid" onClick={saveEditPkg} disabled={savingPkg}>
                {savingPkg ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCheck className="w-3.5 h-3.5" />}
                Save
              </AdminButton>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
