"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import LawyerEarningsHub from "@/components/lawyer/LawyerEarningsHub";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";

export default function LawyerWalletPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const { language } = useLanguage();
  const isBn = language === "bn";

  const userRole = String(user?.role || "").toUpperCase();
  const verificationStatus = String(user?.lawyerProfile?.verificationStatus || "").toLowerCase();
  const isVerifiedLawyerOrAdmin = Boolean(
    user && (userRole === "ADMIN" || (userRole === "LAWYER" && verificationStatus === "verified"))
  );

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (userRole !== "LAWYER" && userRole !== "ADMIN") {
      router.replace("/credits");
      return;
    }
    if (userRole === "LAWYER" && verificationStatus !== "verified") {
      router.replace("/pending");
    }
  }, [user, isLoading, userRole, verificationStatus, router]);

  if (isLoading || !isVerifiedLawyerOrAdmin) {
    return (
      <AppShell>
        <div className="min-h-[50vh] flex items-center justify-center">
          <div className="w-7 h-7 rounded-full border-2 border-[var(--text-primary)]/20 border-t-[var(--text-primary)] animate-spin" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto px-4 py-8 md:py-12 space-y-8 font-sans">
        <div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)]">
            {isBn ? "ওয়ালেট" : "Wallet"}
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)] mt-2">
            {isBn
              ? "আপনার উপার্জিত অর্থ, ব্যালেন্স এবং পে-আউট রিকোয়েস্ট পরিচালনা করুন।"
              : "Track your review earnings, wallet balance, and multi-channel payouts."}
          </p>
        </div>

        <LawyerEarningsHub />
      </div>
    </AppShell>
  );
}
