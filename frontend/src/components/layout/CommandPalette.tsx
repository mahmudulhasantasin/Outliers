"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  Building2,
  CreditCard,
  FileSearch,
  MessageSquare,
  Scale,
  Search,
  Settings,
  Shield,
  User,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";

interface PaletteRoute {
  href: string;
  labelEn: string;
  labelBn: string;
  hintEn: string;
  hintBn: string;
  icon: React.ElementType;
  roles?: string[];
}

const ROUTES: PaletteRoute[] = [
  {
    href: "/copilot",
    labelEn: "Legal Copilot Chat",
    labelBn: "লিগ্যাল কোপাইলট চ্যাট",
    hintEn: "Statutory Q&A, citations & voice mode",
    hintBn: "আইনি প্রশ্নোত্তর ও ভয়েস মোড",
    icon: MessageSquare,
  },
  {
    href: "/contractmind",
    labelEn: "ContractMind Auditor",
    labelBn: "কন্ট্রাক্টমাইন্ড অডিটর",
    hintEn: "Upload contracts & generate redlines",
    hintBn: "চুক্তি আপলোড ও রেডলাইন তৈরি",
    icon: FileSearch,
  },
  {
    href: "/archive",
    labelEn: "Contract Archive",
    labelBn: "চুক্তির আর্কাইভ",
    hintEn: "Saved audits & lawyer verifications",
    hintBn: "সংরক্ষিত অডিট ও আইনজীবী যাচাই",
    icon: Archive,
  },
  {
    href: "/credits",
    labelEn: "Credits & Billing",
    labelBn: "ক্রেডিট ও পেমেন্ট",
    hintEn: "Top-up packages & SSLCommerz history",
    hintBn: "প্যাকেজ ও SSLCommerz ইতিহাস",
    icon: CreditCard,
  },
  {
    href: "/pending",
    labelEn: "Advocate Review Queue",
    labelBn: "আইনজীবী রিভিউ কিউ",
    hintEn: "Pending offers & active reviews",
    hintBn: "অফার ও চলমান রিভিউ",
    icon: Scale,
    roles: ["LAWYER"],
  },
  {
    href: "/archive",
    labelEn: "Advocate Archive & Payouts",
    labelBn: "আইনজীবী আর্কাইভ ও আয়",
    hintEn: "Completed reviews & earnings",
    hintBn: "সম্পন্ন রিভিউ ও উত্তোলন",
    icon: Scale,
    roles: ["LAWYER"],
  },
  {
    href: "/enterprise/admin",
    labelEn: "Enterprise Workspace",
    labelBn: "এন্টারপ্রাইজ ওয়ার্কস্পেস",
    hintEn: "Team credit pool, playbooks & vault",
    hintBn: "টিম ক্রেডিট, প্লেবুক ও ভল্ট",
    icon: Building2,
    roles: ["ENTERPRISE_ADMIN"],
  },
  {
    href: "/enterprise/member",
    labelEn: "Team Vault",
    labelBn: "টিম ভল্ট",
    hintEn: "Shared company contracts & playbooks",
    hintBn: "কোম্পানির শেয়ার্ড চুক্তি",
    icon: Building2,
    roles: ["ENTERPRISE_MEMBER"],
  },
  {
    href: "/admin",
    labelEn: "System Admin Console",
    labelBn: "সিস্টেম অ্যাডমিন প্যানেল",
    hintEn: "Approvals, ledger & platform health",
    hintBn: "অনুমোদন ও প্ল্যাটফর্ম ড্যাশবোর্ড",
    icon: Shield,
    roles: ["ADMIN"],
  },
  {
    href: "/profile",
    labelEn: "Profile & Ledger",
    labelBn: "প্রোফাইল ও লেজার",
    hintEn: "Account details & credit balance",
    hintBn: "অ্যাকাউন্ট তথ্য ও ব্যালেন্স",
    icon: User,
  },
  {
    href: "/settings",
    labelEn: "Settings & Security",
    labelBn: "সেটিংস ও নিরাপত্তা",
    hintEn: "Preferences & password",
    hintBn: "পছন্দ ও পাসওয়ার্ড",
    icon: Settings,
  },
];

export default function CommandPalette() {
  const router = useRouter();
  const { user } = useAuth();
  const { language } = useLanguage();
  const isBn = language === "bn";

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const userRole = String(user?.role || "").toUpperCase();

  const availableRoutes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ROUTES.filter((r) => {
      if (r.roles && !r.roles.includes(userRole)) return false;
      if (!q) return true;
      return (
        r.labelEn.toLowerCase().includes(q) ||
        r.labelBn.toLowerCase().includes(q) ||
        r.hintEn.toLowerCase().includes(q) ||
        r.href.toLowerCase().includes(q)
      );
    });
  }, [query, userRole]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuery("");
        setActiveIndex(0);
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!open) return null;

  const navigate = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (availableRoutes.length ? (prev + 1) % availableRoutes.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        availableRoutes.length ? (prev - 1 + availableRoutes.length) % availableRoutes.length : 0
      );
    } else if (e.key === "Enter" && availableRoutes[activeIndex]) {
      e.preventDefault();
      navigate(availableRoutes[activeIndex].href);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 bg-black/55 backdrop-blur-xs print:hidden"
      onClick={() => setOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Quick navigation"
        className="w-full max-w-lg rounded-2xl border border-(--text-primary)/15 bg-(--bg-card) shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-(--text-primary)/10 bg-(--bg-surface)/60">
          <Search className="w-4 h-4 text-(--text-muted) shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            autoFocus
            placeholder={
              isBn
                ? "পেজ বা টুল খুঁজুন (Copilot, ContractMind, Archive...)"
                : "Jump to workspace (Copilot, ContractMind, Archive, Pricing...)"
            }
            className="flex-1 bg-transparent text-sm text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="p-1 rounded-lg text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
            aria-label="Close quick jump"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[52vh] overflow-y-auto py-2">
          {availableRoutes.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-(--text-muted)">
              {isBn ? "কোনো মিল পাওয়া যায়নি।" : "No matching routes found."}
            </div>
          ) : (
            availableRoutes.map((item, idx) => {
              const Icon = item.icon;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={`${item.href}-${item.labelEn}`}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => navigate(item.href)}
                  className={`w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    isActive ? "bg-(--text-primary)/8" : "hover:bg-(--text-primary)/5"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-(--bg-surface) border border-(--text-primary)/10 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-(--text-primary)" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-(--text-primary) truncate">
                        {isBn ? item.labelBn : item.labelEn}
                      </div>
                      <div className="text-[11px] text-(--text-muted) truncate">
                        {isBn ? item.hintBn : item.hintEn}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-(--text-muted) shrink-0">
                    {item.href}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-(--text-primary)/10 bg-(--bg-surface)/40 flex items-center justify-between text-[10px] font-mono text-(--text-muted)">
          <span>↑↓ Navigate · ↵ Open · Esc Close</span>
          <span>Ctrl+K / ⌘K</span>
        </div>
      </div>
    </div>
  );
}
