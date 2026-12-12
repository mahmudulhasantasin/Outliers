"use client";

import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { ShieldCheck } from "lucide-react";

/**
 * Admin access is credential-only — there is intentionally no one-click /
 * password-less admin entry (that pattern was removed as an auth-bypass risk).
 * Reviewers sign in with the seeded judge-admin account
 * (superadmin@contractmind.ai); the password is provided to judges through
 * the private submission pack, never published in code.
 */
export default function DemoAdminPage() {
  const router = useRouter();
  const { language } = useLanguage();
  const isBn = language === "bn";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-primary)] px-4">
      <div className="flex flex-col items-center text-center max-w-sm p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--text-primary)]/10 shadow-lg">
        <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-4">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h1 className="text-lg font-serif font-bold text-[var(--text-primary)] mb-1">
          {isBn ? "অ্যাডমিন অ্যাক্সেস — পাসওয়ার্ড প্রয়োজন" : "Admin Access — Password Required"}
        </h1>
        <p className="text-xs text-[var(--text-muted)] mb-2 leading-relaxed">
          {isBn
            ? "সুপার-অ্যাডমিন অ্যাকাউন্টে পাসওয়ার্ড ছাড়া ঢোকা যায় না। জাজ-অ্যাডমিন অ্যাকাউন্ট (superadmin@contractmind.ai) দিয়ে সাইন ইন করুন — পাসওয়ার্ডটি প্রাইভেট সাবমিশন প্যাকে দেওয়া হয়েছে।"
            : "The super-admin account cannot be entered without a password. Sign in with the judge-admin account (superadmin@contractmind.ai) — its password is provided in the private submission pack."}
        </p>
        <p className="text-[11px] text-[var(--text-muted)] mb-4 leading-relaxed">
          {isBn
            ? "সাধারণ/আইনজীবী/এন্টারপ্রাইজ ডেমো প্রোফাইলগুলো সাইন-ইন মডালে ওয়ান-ক্লিকে খোলে।"
            : "General / lawyer / enterprise demo profiles still open one-click from the sign-in modal."}
        </p>
        <button
          type="button"
          onClick={() => router.push("/")}
          className="px-4 py-2 rounded-full text-xs font-semibold border border-[var(--text-primary)]/25 bg-[var(--text-primary)] text-[var(--bg-primary)] cursor-pointer hover:opacity-90 transition-opacity"
        >
          {isBn ? "সাইন-ইনে যান" : "Go to sign-in"}
        </button>
      </div>
    </div>
  );
}
