"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Literata, Figtree, Noto_Serif_Bengali, Hind_Siliguri } from "next/font/google";
import { Check, ArrowDownRight, ShieldCheck, Cpu, Bot, Send, CheckCircle2, KeyRound, Users, Database, Fingerprint, Search, Menu, X, BookOpen, EyeOff, Layers, Lock, Workflow, FileCheck, Zap } from "lucide-react";
import ArchitectureExplorer from "./ArchitectureExplorer";
import DocIllustration, { hasDocIllustration } from "./DocIllustrations";
import Link from "next/link";

const More = ({ children }: { children: React.ReactNode }) => <>{children}</>;
import { useAuth } from "@/context/AuthContext";
import { getToken } from "@/lib/auth";

const literata = Literata({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-literata", display: "swap" });
const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-figtree", display: "swap" });
const notoSerifBengali = Noto_Serif_Bengali({ subsets: ["bengali"], weight: ["400", "500", "600", "700"], variable: "--font-noto-serif-bengali", display: "swap" });
const hindSiliguri = Hind_Siliguri({ subsets: ["bengali"], weight: ["400", "500", "600", "700"], variable: "--font-hind-siliguri", display: "swap" });

// ==========================================
// 🔐 ACCESS CONTROL & SCHEDULING DEFAULTS
// ==========================================
const ACCESS_CONFIG = {
  // No client-side PIN/secret lives in this bundle: docs admin controls are
  // enabled only for a real authenticated ADMIN session (backend enforces
  // require_roles(ADMIN) on every /api/docs/config write).
  defaultStart: "2026-01-01T00:00",
  defaultEnd: "2027-12-31T23:59",
  apiBase: process.env.NEXT_PUBLIC_API_URL || "https://legal-copilot-backend-088i.onrender.com",
};

// ==========================================
// 📁 AUTHORITATIVE CONTENT PAYLOAD
// ==========================================
const INITIAL_DOCS_DATA = {
  meta: {
    company: "Advotech Copilot",
    tagline: "Sovereign AI Legal Intelligence for Bangladesh Law",
    one_liner: "Fast contract audits (typically under 3 min; 35.4s p50 on benchmark), bilingual statutory Q&A grounded in 38,378 Bangladesh Code sections (incl. 2026 amendments), and Bar Council HITL verification.",
    version: "v1.4.0",
    last_updated: "2026-12-25",
  },
  stats: {
    total_users: 45,
    total_audits: 36,
    statutes_indexed: 38378,
    avg_turnaround: "35.4s p50",
    benchmark_pass: "73.8%",
    accuracy_rate: "94.4%",
  },

  pitch: {
    problem: {
      headline: "Addressing the barriers to accessible and reliable legal assistance.",
      cards: [
        {
          num: "01",
          title: "Unmet Legal Needs Worldwide",
          metric: "1.5B People",
          badge: "Global Estimate · WJP 2019",
          desc: "An estimated 1.5 billion people cannot obtain justice for civil, administrative, or criminal problems. Bangladesh also faces significant judicial backlogs, with 4.64M pending cases (World Justice Project, 2019; The Daily Star, 31 March 2026).",
        },
        {
          num: "02",
          title: "The Cost of Accessing Legal Help",
          metric: "16% Financial Barrier",
          badge: "101 Countries · WJP 2019",
          desc: "A global survey found 16% of people experiencing legal problems struggled to afford resolution. Complex legal terminology and English/Bangla language barriers create further obstacles (World Justice Project, 2019).",
        },
        {
          num: "03",
          title: "The Risk of Unverified Legal AI",
          metric: "17%+ Hallucination",
          badge: "Academic Research · 2025",
          desc: "Stanford research found hallucinations in 17%–33% of evaluated queries across commercial AI legal research tools, highlighting fabricated citation risk (Magesh et al., Journal of Empirical Legal Studies, 2025).",
        },
        {
          num: "04",
          title: "Legal Challenges Beyond Borders",
          metric: "8.7M Abroad",
          badge: "Migration Data · 2024",
          desc: "Approximately 8.7M Bangladeshi nationals lived abroad in 2024 (incl. ~3.5M in Saudi Arabia; 752,715 departed in 2025 — BMET via Arab News), navigating unfamiliar employment and residency laws (IOM / UN DESA, 2024).",
        },
      ],
    },

    solution: {
      headline: "An AI-native legal platform with three verified pillars: Ask, Audit & Countersign",
      products: [
        {
          id: "copilot",
          tag: "ENGINE 1: GROUNDED RESEARCH & VOICE",
          tagColor: "green",
          title: "Advotech Copilot (Bilingual Legal Q&A + Voice)",
          desc: "Conversational legal intelligence in Bengali, Banglish, and English with Voice Mode (STT + Edge Neural TTS), grounded in 38,378 codified Bangladesh Code sections including 2026 amendment laws.",
          highlights: [
            "1,384 Bangladesh Acts (38,378 sections, 3,791 aliases) incl. 2026 Labour/Cyber/PDP/Commercial Court Acts",
            "4-tier cloud LLM waterfall: Gemini 3-tier → OpenRouter (Muse Spark) → Groq Qwen 3.8 → ZAI GLM-4.5",
            "Deterministic foreign-law & anti-repeal guards (94.4% citation grounding, 100% injection defense)",
          ],
          metrics: [
            { v: "1,384", l: "Acts indexed" },
            { v: "3", l: "Languages + Voice" },
          ],
          cta: "Test Copilot Simulation Below",
          anchor: "#demo",
        },
        {
          id: "contractmind",
          tag: "ENGINE 2: AUTONOMOUS AUDIT & REDLINE",
          tagColor: "orange",
          title: "ContractMind (Automated Contract Risk Audit)",
          desc: "Upload PDF, DOCX, or scanned image contracts (Chrome Lens hybrid OCR). Obtain a 0–100 risk score (35.4s p50 on benchmark), missing mandatory gaps, Stamp Act 1899 advisory, and annotated DOCX redlines.",
          highlights: [
            "Void non-compete (§ 27), Labour Act (§ 26/§§ 100-108) & verbatim quote-grounded redlines",
            "Browser + server PII redaction, SHA-256 memo cache, Deal Preferences & HMAC expiring share links",
            "Direct HITL Bar Council advocate dispatch (3-hr offer rotation, 3-day SLA auto-refund)",
          ],
          metrics: [
            { v: "35.4s p50", l: "Benchmark audit" },
            { v: "0–100", l: "Risk grade" },
          ],
          cta: "Inspect Sample Audit Below",
          anchor: "#demo-audit",
        },
      ],
    },

    why_now: {
      headline: "Three technological & infrastructural curves just intersected",
      curves: [
        {
          number: "01",
          title: "LLM Reasoning Crossed Legal Reliability",
          subtitle: "Zero-Shot Common Law Comprehension",
          desc: "Modern open-weight and frontier models now consistently parse complex statutory cross-references, conditional exceptions, and multi-clause liabilities when paired with hybrid dense-sparse vector retrievers.",
        },
        {
          number: "02",
          title: "Micro-Payment Infrastructure Maturity",
          subtitle: "SSLCommerz Rails (bKash, Nagad, Cards) — sandbox on demo",
          desc: "Bangladesh processed over $120B in mobile financial transactions in 2025. Collecting ৳28 ($0.25) micro-payments instantly per audit is now frictionless for millions of smartphones.",
        },
        {
          number: "03",
          title: "The Unclaimed Global South Legal Market",
          subtitle: "Western AI Tools Ignore Local Gazettes",
          desc: "Western legal-tech giants (Harvey, CoCounsel) focus on US/UK law at $10k+/seat. The $70B South Asian common-law diaspora remains virtually untouched by specialized sovereign legal AI.",
        },
      ],
    },

    market: {
      headline: "A scalable legal-tech opportunity, starting from Bangladesh.",
      segments: [
        {
          tier: "Global Legal-Tech · 2033",
          value: "$69.7B",
          desc: "Projected global legal technology market (12.2% CAGR, 2026–2033). Source: Grand View Research.",
        },
        {
          tier: "Diaspora · 2024",
          value: "8.7M",
          desc: "Bangladeshi nationals abroad navigating overseas employment and residency laws. Source: IOM / UN DESA.",
        },
        {
          tier: "Freelancers · BD",
          value: "650K+",
          desc: "Registered freelancers, alongside 4,500+ IT & software companies. Source: Invest Bangladesh (BIDA).",
        },
      ],
      growthDrivers: [
        "Freelancers & IT Exporters — Contract review, NDAs, service agreements, and client-related legal documents (650K+ freelancers, 4,500+ IT companies · BIDA).",
        "SMEs & Startups — Business contracts, compliance awareness, and legal documentation without retained counsel.",
        "Corporate Legal & HR Teams — Contract auditing, employment-related research, and compliance workflows.",
        "Overseas Bangladeshis — Bangladesh- and Saudi-specific legal information and access to verified legal professionals (8.7M abroad · IOM 2024).",
        "Expansion Vision: Bangladesh (Live) → Middle East & South Asia (Saudi Phase 1 Live) → Global (Long-term Vision).",
      ],
    },

    business_model: {
      headline: "Three diversified revenue streams anchored on one row-locked billing rail",
      streams: [
        {
          badge: "B2C Consumer",
          title: "Micro-Payment Top-ups",
          price: "৳28 / Audit",
          subtext: "Stage R2 (pre-revenue, SSLCommerz sandbox) · ~87.5% est. gross margin",
          features: [
            "Opaque credit packs for ContractMind audits & chat queries (app/core/pricing.py)",
            "0-credit direct Qdrant statute lookup (/api/chat/statute-lookup)",
            "Row-locked FOR UPDATE credit deduction with failure auto-refund",
            "MD5 IPN + server-side SSLCommerz Order Validation API (HITL net fee ৳500 / $4.46)",
          ],
        },
        {
          badge: "B2B Enterprise",
          title: "ComplianceOS Subscriptions",
          price: "Pooled Team Plans",
          subtext: "Corporate Legal Vaults & Playbooks",
          features: [
            "Pooled company credit balance with per-member quotas",
            "Custom corporate compliance playbook extraction & 2nd-pass audit",
            "Shared team contract vault gated to approved members",
            "HITL advocate dispatch with 3-hr offer rotation & 3-day SLA refund",
          ],
        },
        {
          badge: "Developer / API",
          title: "FastMCP Server Protocol",
          price: "MCP SDK 1.30",
          subtext: "Legal Agent Protocol for Cursor & Claude",
          features: [
            "8 public read-only Bangladesh legal tools over Streamable HTTP",
            "Anti-repeal status verification (check_act_status) & citation lookup",
            "Stateless JSON-RPC POST + local stdio mode (.agents/mcp_config.json)",
            "DNS-rebinding shield & internal tools gated OFF by default",
          ],
        },
      ],
    },

    traction: {
      headline: "Empirical benchmarks on gold-standard statutory datasets — zero vanity metrics",
      metrics: [
        { label: "Contract Audit Pass Rate", value: "77.8%", sub: "28/36 passed · 91.7% overall risk accuracy (33/36)", score: 78 },
        { label: "Citation Grounding", value: "94.4%", sub: "Verified statutory citations on 126-case benchmark", score: 94 },
        { label: "RAG Act Hit@K", value: "90.4%", sub: "Top-K statutory retrieval accuracy (126-case benchmark, 2026-12-11)", score: 90 },
        { label: "Prompt-Injection Defense", value: "100%", sub: "prompt-injection attacks blocked on the 126-case benchmark", score: 100 },
        { label: "Golden Benchmark Suite", value: "73.8%", sub: "93/126 gold cases passed (tracked report, 2026-12-11)", score: 74 },
        { label: "Median E2E Latency", value: "10.4s p50", sub: "Overall p50 across 126-case benchmark (contract p50: 35.4s)", score: 95 },
      ],
    },

    competition: {
      headline: "Comparing sovereign legal AI against global tools, firms, and directories.",
      matrix: [
        {
          feature: "Bangladesh Code Ingestion",
          advotech: "1,384 Acts · 38,378 Sections",
          harvey: "Not disclosed",
          traditional: "Manual research",
          directories: "Listings focus",
        },
        {
          feature: "Bengali & Banglish NLP",
          advotech: "Bangla + Banglish",
          harvey: "Multilingual",
          traditional: "Bangla + English",
          directories: "Varies",
        },
        {
          feature: "Audit Turnaround Time",
          advotech: "Under 3 min",
          harvey: "AI-speed",
          traditional: "1+ days",
          directories: "No audit",
        },
        {
          feature: "Cost per Contract Review",
          advotech: "৳28 ($0.25)",
          harvey: "Custom quote",
          traditional: "৳3.3K+",
          directories: "Free search",
        },
        {
          feature: "Hallucination Defense",
          advotech: "Deterministic guard",
          harvey: "Cited sources",
          traditional: "Lawyer check",
          directories: "No AI audit",
        },
        {
          feature: "Human-in-the-Loop Verifiers",
          advotech: "Bar Council advocates · 3-hr SLA",
          harvey: "User's own lawyers",
          traditional: "Direct lawyer",
          directories: "Referral",
        },
      ],
    },

    unique_advantage: {
      headline: "Three pillars of structural defensibility and sovereign advantage",
      pillars: [
        {
          icon: "🏛",
          title: "Proprietary Bangladesh Code Knowledge Graph",
          desc: "A custom curated database of 3,791 act aliases, section-level embeddings, and statutory definitions mapped from official gazettes (bdlaws.minlaw.gov.bd). Global models cannot replicate this regional ontology without our specialized ETL pipeline.",
        },
        {
          icon: "🛡",
          title: "Deterministic Hallucination Interceptor",
          desc: "A rule-based verification filter intercepting model output before client delivery. If the LLM generates a section that does not exist in the official gazette or references foreign jurisprudence (e.g. Indian IPC), the system deterministically blocks and reroutes the response.",
        },
        {
          icon: "⚖",
          title: "Human-in-the-Loop (HITL) Advocate Marketplace",
          desc: "AI produces the first-pass audit (typically under 3 min; 35.4s p50 on benchmark); verified Bangladesh Bar Council advocates review and apply a digital verification seal under a 3-hour offer rotation and 3-day SLA refund guarantee.",
        },
      ],
    },

    go_to_market: {
      headline: "A 3-phase wedge-and-expand playbook from freelancer contracts to corporate governance",
      phases: [
        {
          step: "Phase 1: The Contract Wedge",
          period: "Months 1 - 6",
          target: "Tech Freelancers, Creators & SMEs",
          strategy: "Drive viral adoption through ৳28 pay-per-audit on Facebook, LinkedIn & freelance communities. Low-friction mobile payment via SSLCommerz (bKash/Nagad/cards) with zero signup friction converts high-intent users immediately.",
        },
        {
          step: "Phase 2: Academic & Advocate Seeding",
          period: "Months 6 - 12",
          target: "Law Students & Junior Advocates",
          strategy: "Distribute Advotech Research Mode to leading law schools (Dhaka University, DIU, BRAC). Junior advocates adopt the platform as their daily statutory drafting and citation assistant.",
        },
        {
          step: "Phase 3: Enterprise & ComplianceOS",
          period: "Months 12 - 24",
          target: "Corporate Legal Vaults & HR Departments",
          strategy: "Upsell high-volume enterprise licenses with automated Labour Act compliance audits, custom enterprise playbooks, pooled team credit accounts, and ERP integrations.",
        },
      ],
    },

    vision: {
      headline: "Becoming the default legal operating system for the 2 billion people of the Global South",
      pillars: [
        {
          title: "Jurisdiction-Agnostic Core Architecture",
          desc: "Our hybrid retrieval pipeline, deterministic safety shields, and HITL verification dispatch are engineered modularly. Bangladesh is our proof-of-concept; expanding requires only localized data ingestion.",
        },
        {
          title: "Multi-Jurisdiction Expansion Pipeline",
          desc: "• Saudi Arabia (Phase 1 LIVE): JSON-direct pack — 10 laws (781 articles + 182 regulations = 963 docs), safe auto-switch, isolated from BD RAG.\n• India (Q1 2027) · Pakistan (Q2 2027) · UAE / DIFC (Q3 2027): Planned following the same modular ingestion path.",
        },
        {
          title: "The Counter-Signature Standard",
          desc: "We envision a future where no commercial contract in South Asia is signed without an autonomous Advotech audit seal attached to protect the parties.",
        },
      ],
    },
  },

  // --- TEAM ---
  team_name: "Team Outliers",
  team: [
    {
      name: "Mahmudul Hasan Tasin",
      role: "Team Lead • AI/ML Engineer • Backend Lead",
      badge: "Leader",
      country: "BD",
      attendance: "Physical (In-person)",
      email: "tasinoutlook@gmail.com",
      avatar: "/team/tasin.webp",
      objPos: "center center",
      expertise: "Team Leadership, AI/ML Pipelines, LangGraph Architecture, Vector RAG,FastAPI",
    },
    {
      name: "SM SAYEM HOSSAIN",
      role: "Product/UX Designer • Full-Stack Developer",
      badge: "Member",
      country: "BD",
      attendance: "Physical (In-person)",
      email: "smsayemhossain1@gmail.com",
      avatar: "/team/sayem.webp",
      objPos: "center center",
      expertise: "Product & UX Design, Design Systems, Human-Centered Interaction, Full-Stack Development",
    },
    {
      name: "Nahida Sarker Nipa",
      role: "Domain Expert",
      badge: "Member",
      country: "BD",
      attendance: "Physical (In-person)",
      email: "nahidasarker5@gmail.com",
      avatar: "/team/nahida.jpg",
      objPos: "center top",
      expertise: "Legal Research, Contract Law, Statutory & Regulatory Compliance",
    },
    {
      name: "MOHAMMAD SAJJAD",
      role: "Product Strategist & Global Compliance Advisor",
      badge: "Member",
      country: "SA",
      attendance: "Virtual (Online)",
      email: "mohammadsajjadksa@gmail.com",
      avatar: "/team/sajjad.webp",
      objPos: "center center",
      expertise: "Product Strategy, Global Regulatory Compliance, Cross-Border Advisory",
    },
    {
      name: "MD JIBON ALI",
      role: "Business Analyst",
      badge: "Member",
      country: "BD",
      attendance: "Physical (In-person)",
      email: "abdussubahan751@gmail.com",
      avatar: "/team/jibon.webp",
      objPos: "center center",
      expertise: "Business Analysis, Market Feasibility, Enterprise Client Workflows",
    },
    {
      name: "Farhana Afrin Medha",
      role: "Presentation & Communication Lead",
      badge: "Member",
      country: "BD",
      attendance: "Physical (In-person)",
      email: "farhanafrinmedha@gmail.com",
      avatar: "/team/medha.webp",
      objPos: "center center",
      expertise: "Product Presentation, Stakeholder Communication, Legal Tech Advocacy",
    },
  ],

  // --- TECHNICAL WHITEPAPER ---
  tech: {
    product_overview: {
      headline: "Comprehensive System Architecture & Use Case Matrix",
      desc: "Advotech Copilot unites an async FastAPI backend, LangGraph agent pipelines, dual-path statutory retrieval (Path A deterministic alias scroll + Path B Qdrant dense vectors), Chrome Lens hybrid OCR, and verified Human-in-the-Loop advocate review workflows.",
      users: [
        {
          persona: "Tech Freelancers & Independent Contractors",
          scenario: "Auditing international vendor contracts to flag void non-compete clauses (§ 27 Contract Act) and missing payment/IP protections.",
        },
        {
          persona: "SME Owners & Startup Founders",
          scenario: "Reviewing commercial lease and service agreements in under 3 minutes (35.4s p50 on benchmark) to spot deposit ceilings under the Premises Rent Control Act 1991 and Stamp Act 1899 duties.",
        },
        {
          persona: "Corporate HR & Compliance Officers",
          scenario: "Running playbook-enforced policy scans across employment agreements against the Bangladesh Labour Act 2006 & Bangladesh Labour (Amendment) Act 2026.",
        },
        {
          persona: "Practicing Advocates & Law Chambers",
          scenario: "Accelerating statutory research across 1,384 Acts (38,378 sections, incl. 2026 amendments) and reviewing escalated HITL contract memos.",
        },
        {
          persona: "Non-Resident Bangladeshi Diaspora",
          scenario: "Checking statutory rights in Bengali/Banglish or Voice Mode and dispatching contracts to Bar-Council-verified Bangladeshi advocates.",
        },
      ],
    },

    architecture: {
      headline: "System Architecture Topology",
      diagramTitle: "Four-Tier Distributed Architecture (Verified Production Topology)",
      layers: [
        {
          label: "01. Presentation Layer (UI)",
          items: ["Next.js 16 App Router (40 routes)", "React 19 + Tailwind CSS v4 + Recharts", "Client-side Regex PII Masker (ASCII + BN)", "Real-time SSE Event Streams"],
          icon: "🖥",
          role: "Sovereign client UI & instant audit rendering",
        },
        {
          label: "02. API Gateway & Auth (API)",
          items: ["FastAPI Async Router (146 paths / 163 ops)", "JWT Auth (tv-claim revocation)", "5-Role RBAC + Approved Enterprise Guards", "Rate Limiting, Magic Bytes & Subprocess Sandbox"],
          icon: "⚙",
          role: "Secure traffic routing & permission gating",
        },
        {
          label: "03. Services & Reasoning (Services)",
          items: ["LangGraph StateGraphs (qa_graph, contract_graph)", "Act Alias & 2026 Amendment Resolver (3,791 aliases)", "4-Tier Waterfall: Gemini → OpenRouter → Groq → ZAI", "Quote Grounding & Anti-Repeal Verifier + FastMCP"],
          icon: "🤖",
          role: "Multi-step reasoning & statutory routing",
        },
        {
          label: "04. Vector & Relational Store (DB)",
          items: ["Qdrant Cloud (bd_laws_e5_small, 384d Cosine)", "Supabase PostgreSQL (asyncpg, statement_cache_size=0)", "Credit Ledger (Row-Locked FOR UPDATE)", "Supabase Storage (Signed URLs) + MetricEvents"],
          icon: "🗄",
          role: "Hybrid vector search & transactional persistence",
        },
      ],
    },

    data_flow: {
      headline: "5-Phase Data Flow Pipeline: Input → Processing → AI → Output → Feedback",
      phases: [
        {
          phase: "01. Input Phase",
          tag: "Input",
          title: "Sandboxed Ingestion, Hybrid OCR & PII Scrubbing",
          desc: "User submits a query, voice audio, or PDF/DOCX/image contract. Client-side regex masks chat/.txt PII; binary files parse in a stripped-env subprocess with Chrome Lens OCR for scanned/Bengali pages, then re-scrub server-side before any LLM call.",
          icon: "📥",
        },
        {
          phase: "02. Processing Phase",
          tag: "Processing",
          title: "API Gateway Auth, RBAC & Dual-Path Retrieval",
          desc: "FastAPI validates JWT token_version and RBAC. Queries split into Path A (3,791-alias deterministic scroll + 2026 amendment expansion) and Path B (Qdrant multilingual-e5-small dense search, 0.36 cutoff) plus Path C FastMCP tools.",
          icon: "⚙",
        },
        {
          phase: "03. AI Phase",
          tag: "AI",
          title: "LangGraph Multi-Step Reasoning & Grounded Synthesis",
          desc: "LangGraph orchestrates qa_graph (6-turn sliding window, 2026 fast-path) and contract_graph (AST clause batches of 4 + playbook 2nd pass) over the Gemini 3-tier → OpenRouter → Groq → ZAI waterfall.",
          icon: "🤖",
        },
        {
          phase: "04. Output Phase",
          tag: "Output",
          title: "Deterministic Guards, Quote Grounding & Export",
          desc: "CitationVerifier cross-checks cited sections against bdlaws; _ground_flagged_quotes withholds unverified AI redlines. Results stream via SSE, cache by SHA-256, and export as annotated DOCX redlines or HMAC share links.",
          icon: "📤",
        },
        {
          phase: "05. Feedback Phase",
          tag: "Feedback",
          title: "Benchmark Telemetry & HITL Advocate Dispatch",
          desc: "Latency and evaluation events log to metric_events. Users can escalate audits to Bar-Council-verified advocates via 5-factor ranking with 3-hour offer rotation and 3-day SLA refund protection.",
          icon: "🔄",
        },
      ],
    },

    feature_matrix: [
      // --- LIVE PRODUCTION CORE ---
      { name: "AI Contract Audit (PDF/DOCX/IMG — Under 3 Min)", status: "LIVE", tier: "Core", note: "35.4s p50 on benchmark, 77.8% pass (28/36), 91.7% risk accuracy (33/36), 100% domain accuracy, verbatim quote grounding & Stamp Act 1899 advisory" },
      { name: "Bilingual Grounded Legal Chat & RAG", status: "LIVE", tier: "Core", note: "1,384 Acts (38,378 sections, 3,791 aliases), 90.4% Act Hit@K, 0.8418 MRR, 94.4% grounded citations in Bengali, Banglish & English" },
      { name: "2026 Enactments & Amendment Expansion", status: "LIVE", tier: "Corpus & RAG", note: "Ingested 2026 Labour (Amendment), Cyber Protection, Personal Data Protection, Commercial Court & NI/CrPC/CPC amendments (latest_amendments_for + post-cutoff fast-path)" },
      { name: "Voice Mode (Bangla/Banglish STT + Edge TTS)", status: "LIVE", tier: "Core", note: "Gemini multimodal STT (primary for bn/banglish/auto) + Groq Whisper (whisper-large-v3) + Microsoft Edge Neural TTS (/api/chat/transcribe, /tts)" },
      { name: "Hybrid PDF OCR & Subprocess Sandbox", status: "LIVE", tier: "Ingestion", note: "Digital text trust gate; pypdfium2 + Pillow + Chrome Lens OCR for scanned/Bengali pages (16/17 OCR benchmark = 94.1%) inside stripped-env sandbox" },
      { name: "Annotated DOCX Redlines, Cache & Share Links", status: "LIVE", tier: "Core", note: "python-docx +/- redline export, SHA-256 audit cache reuse, Quick Deal Preferences, Deadlines Timeline & expiring HMAC share links (/shared/[token])" },
      { name: "Enterprise Workspaces, Playbooks & Vault", status: "LIVE", tier: "Enterprise", note: "Custom policy playbook 2nd-pass audit enforcement, pooled credit wallets, member quotas, approved-member vault & audit logs (/enterprise/admin)" },
      { name: "HITL Advocate Marketplace & SLA Cron", status: "LIVE", tier: "Marketplace", note: "5-factor advocate ranking, 3-hour offer rotation (15-min cron), 3-day SLA auto-refund (1-hr cron), digital review seal & multi-channel payouts (/lawyer/pending)" },
      { name: "SSLCommerz v4 & Row-Locked Credit Ledger", status: "LIVE", tier: "Billing", note: "bKash, Nagad, Upay, Visa & Mastercard checkout with MD5 verify_sign + Order Validation API and FOR UPDATE locks (sandbox keys on demo)" },
      { name: "Client + Server Sovereign PII Redaction", status: "LIVE", tier: "Security", note: "Mirrored regex masking (ASCII + Bengali ০-৯ for BD phone, NID, email, cards) in browser (piiMasker.ts) and backend before LLM calls" },
      { name: "FastMCP Legal Server (bd-legal-mcp)", status: "LIVE", tier: "Developer", note: "8 public legal tools (+3 internal tools gated OFF) over stateless Streamable HTTP (MCP SDK 1.30) with DNS-rebinding shield" },
      { name: "4-Tier Cloud LLM Waterfall", status: "LIVE", tier: "Infrastructure", note: "Google Gemini 3-tier → OpenRouter (Muse Spark) → Groq Qwen 3.8 → Z.AI GLM-4.5 (last resort); dev-time Ollama quick benchmarks tracked separately" },
      { name: "Super Admin Portal & Recharts Analytics", status: "LIVE", tier: "Platform", note: "Advocate/enterprise KYC approvals, Recharts TrendBarChart cashflow, CSV exports, audit logs & RBAC-gated /docs config (/admin)" },

      // --- PLANNED ROADMAP ---
      { name: "Complex Multi-Column Khatiyan/Porcha Table OCR", status: "PLANNED", tier: "Data (Short/Mid-Term)", note: "Closing remaining complex multi-column table layout defect (OCR-SCAN-008) for land deeds and khatiyan/porcha scans" },
      { name: "Autonomous Dispute Preparation AI Agent", status: "PLANNED", tier: "Litigation (Mid-Term)", note: "Pre-litigation statutory demand notice builder, breach chronology constructor, and evidence bundle assembler (Q1 2027)" },
      { name: "WhatsApp & Telegram Voice Legal Bot", status: "PLANNED", tier: "Access (Mid-Term)", note: "Voice-to-text Bengali legal advisory for migrant workers and rural landholders via messaging bots (Q3 2027)" },
      { name: "Cross-Border South Asia / MENA Ingestion", status: "PLANNED", tier: "Expansion (Long-Term)", note: "India (Q1 2027), Pakistan (Q2 2027), and UAE/DIFC (Q3 2027) statutory corpora on the same jurisdiction-agnostic RAG pipeline" },
    ],

    tech_stack: [
      {
        layer: "Frontend Tier",
        items: "Next.js 16 (App Router + Turbopack), React 19, TypeScript 5, Tailwind CSS v4, Recharts, Framer Motion, GSAP, OGL",
        desc: "40 App Router pages with 5-role workspaces, client-side PII masking, and Recharts financial visualizations.",
      },
      {
        layer: "Backend API Gateway",
        items: "FastAPI 0.115+ (Async Python 3.11), SQLAlchemy 2.0 (asyncpg), Pydantic v2, Uvicorn, APScheduler",
        desc: "146 OpenAPI paths / 163 operations / 81 schemas across 12 routers with background cron jobs.",
      },
      {
        layer: "AI, RAG & Document OCR",
        items: "LangGraph StateGraphs, Qdrant Cloud (bd_laws_e5_small, multilingual-e5-small 384d), pypdfium2 + Pillow + chrome-lens-py, python-docx",
        desc: "Dual-path retrieval (3,791 aliases + 0.36 cosine dense) yielding 90.4% Act Hit@K and 94.1% OCR pass rate.",
      },
      {
        layer: "LLM & Voice Engines",
        items: "Gemini 3-tier → OpenRouter (Muse Spark) → Groq Qwen 3.8 → ZAI GLM-4.5; Gemini Multimodal + Groq Whisper STT; Edge TTS",
        desc: "4-tier cloud waterfall achieving 73.8% full benchmark pass (dev-time Ollama quick evals tracked separately).",
      },
      {
        layer: "Database & Storage",
        items: "Supabase PostgreSQL (asyncpg, statement_cache_size=0), Supabase Storage (short-lived signed URLs)",
        desc: "Row-locked credit ledger (FOR UPDATE), audit memos, enterprise playbooks, metric_events, and docs_config.",
      },
      {
        layer: "Payments & MCP",
        items: "SSLCommerz v4 (MD5 verify_sign + Order Validation API) + FastMCP (MCP SDK 1.30 Streamable HTTP)",
        desc: "Idempotent micro-payment credit fulfillment (sandbox keys on demo) and 8 public JSON-RPC legal tools.",
      },
      {
        layer: "Infrastructure & CI/CD",
        items: "Render (FastAPI Backend + FastMCP Server Docker), Vercel (Next.js Frontend), GitHub Actions CI",
        desc: "Automated pytest (261 collected across 21 modules) + ESLint/TypeScript/PII-masker CI checks on every push.",
      },
      {
        layer: "Observability & Evaluation",
        items: "MetricEvent DB telemetry, structured Python logging, 126-case deterministic benchmark harness",
        desc: "Tracks per-suite pass rates, p50/p95 latencies, citation grounding, and failure diagnostics in Git.",
      },
    ],

    api_docs: [
      {
        group: "Auth",
        method: "POST",
        path: "/api/auth/register/email + /verify-otp",
        auth: "Public",
        desc: "Registers with email/password and sends a 6-digit email OTP with brute-force lockout protection.",
        payload: '{ "email": "founder@company.bd", "password": "••••••••", "confirm_password": "••••••••", "full_name": "Tariqul Islam" }',
      },
      {
        group: "Auth",
        method: "POST",
        path: "/api/auth/verify-otp",
        auth: "Public",
        desc: "Verifies the 6-digit email OTP and returns a JWT access token with token_version validation.",
        payload: '{ "email": "founder@company.bd", "otp_code": "123456" }',
      },
      {
        group: "Auth",
        method: "POST",
        path: "/api/auth/logout",
        auth: "Bearer JWT",
        desc: "Increments token_version in the database, instantly invalidating all active sessions across devices.",
        payload: "{}",
      },
      {
        group: "Chat",
        method: "POST",
        path: "/api/chat/query (+ /query-stream)",
        auth: "Bearer JWT",
        desc: "Performs grounded bilingual legal Q&A over 38,378 Bangladesh Code sections via Server-Sent Events (SSE).",
        payload: '{ "query": "চেক বাউন্স হলে নোটিশ পাঠানোর সময় কতদিন?", "language": "auto" }',
      },
      {
        group: "Chat",
        method: "GET",
        path: "/api/chat/statute-lookup",
        auth: "Bearer JWT (0 Credits)",
        desc: "Direct verbatim section lookup from Qdrant bd_laws_e5_small without consuming user credits.",
        payload: "Query params: ?act=The Contract Act, 1872&section=27",
      },
      {
        group: "Chat",
        method: "POST",
        path: "/api/chat/transcribe · /api/chat/tts",
        auth: "Bearer JWT",
        desc: "Voice Mode STT (Gemini multimodal for Bangla/Banglish + Groq Whisper) and Microsoft Edge Neural TTS synthesis.",
        payload: "FormData: { audio: voice.webm, language: 'auto' }",
      },
      {
        group: "Audit",
        method: "POST",
        path: "/api/contracts/upload-async",
        auth: "Bearer JWT",
        desc: "Accepts multipart PDF/DOCX/image contract, runs sandboxed OCR + AST clause audit (35.4s p50), and streams job progress via /jobs/{job_id}/stream.",
        payload: "FormData: { title: 'Employment Agreement', file: document.pdf, audited_for: 'CLIENT', language: 'en' }",
      },
      {
        group: "Audit",
        method: "GET",
        path: "/api/contracts/{contract_id}/download-redline · /share",
        auth: "Bearer JWT (BOLA)",
        desc: "Exports annotated .docx with statutory redlines or generates an expiring HMAC read-only share link (/api/contracts/shared/{token}).",
        payload: "GET /download-redline (DOCX) · POST /share?expires_hours=168",
      },
      {
        group: "Enterprise",
        method: "POST",
        path: "/api/company/playbook/upload · GET /api/company/playbooks",
        auth: "Bearer JWT (Enterprise Admin)",
        desc: "Parses uploaded corporate policy PDF/DOCX/MD into enforceable compliance rules for second-pass contract audits.",
        payload: "FormData: { title: 'Standard IT Vendor Playbook', file: policy.pdf }",
      },
      {
        group: "Enterprise",
        method: "GET",
        path: "/api/company/shared-contracts",
        auth: "Bearer JWT (Approved Enterprise)",
        desc: "Retrieves company shared agreement repository for approved enterprise members and admins.",
        payload: "GET /api/company/shared-contracts",
      },
      {
        group: "Enterprise",
        method: "POST",
        path: "/api/company/members/{user_id}/approve · /quota",
        auth: "Bearer JWT (Enterprise Admin)",
        desc: "Approves pending enterprise members and adjusts monthly credit quota pools.",
        payload: '{ "delta": 250, "reason": "Q1 legal team quota" }',
      },
      {
        group: "Lawyer",
        method: "GET",
        path: "/api/lawyer/queue",
        auth: "Bearer JWT (Verified Advocate)",
        desc: "Polls live escrow audit queue for contracts requiring human-in-the-loop advocate verification under the 3-hour SLA window.",
        payload: "Query params: ?court_tier=supreme_court&status=pending",
      },
      {
        group: "Lawyer",
        method: "POST",
        path: "/api/lawyer/active/{memo_id}/submit",
        auth: "Bearer JWT (Verified Advocate)",
        desc: "Submits advocate-reviewed redlines, statutory citation seals, and cryptographic bar license sign-off to complete audit.",
        payload: '{ "verification_status": "APPROVED", "bar_registration": "SC-10492/BD", "advocate_notes": "Section 74 damages mitigated to actual loss." }',
      },
      {
        group: "Lawyer",
        method: "GET",
        path: "/api/lawyer/earnings",
        auth: "Bearer JWT (Verified Advocate)",
        desc: "Retrieves real-time advocate escrow wallet balance, completed review fee ledgers, and bKash/Bank payout status.",
        payload: "{}",
      },
      {
        group: "Payments",
        method: "POST",
        path: "/api/payments/initiate",
        auth: "Bearer JWT",
        desc: "Initiates SSLCommerz v4 checkout session for a selected credit package. Returns gateway redirect URL.",
        payload: '{ "package_id": 2, "customer_phone": "017XXXXXXXX" }',
      },
      {
        group: "Payments",
        method: "POST",
        path: "/api/payments/sslcommerz/ipn",
        auth: "MD5 verify_sign + Order Validation API",
        desc: "Verifies MD5 verify_sign signature and validates the transaction against SSLCommerz Order Validation API before atomic credit grant.",
        payload: "FormData: { tran_id, val_id, verify_sign, status: 'VALID' }",
      },
      {
        group: "Admin",
        method: "GET",
        path: "/api/admin/dashboard",
        auth: "Bearer JWT (Super Admin)",
        desc: "Aggregates platform-wide metrics: total registered advocates, active enterprise seats, system uptime, and dispute escrow balances.",
        payload: "{}",
      },
      {
        group: "Admin",
        method: "POST",
        path: "/api/admin/enterprises/{enterprise_id}/approve",
        auth: "Bearer JWT (Super Admin)",
        desc: "Approves enterprise corporate account after verifying RJSC certificate and activates pooled credit tier.",
        payload: '{ "approved": true, "corporate_credit_limit": 500, "contract_vault_active": true }',
      },
      {
        group: "Admin",
        method: "POST",
        path: "/api/admin/lawyers/{lawyer_id}/approve",
        auth: "Bearer JWT (Super Admin)",
        desc: "Verifies advocate Bangladesh Bar Council enrollment certificate and activates HITL dispatch queue access.",
        payload: '{ "approved": true, "bar_id_verified": true, "sla_tier": "tier_1_supreme_court" }',
      },
      {
        group: "Admin",
        method: "GET",
        path: "/api/admin/audit-logs",
        auth: "Bearer JWT (Super Admin)",
        desc: "Returns tamper-evident cryptographic system audit trail of all privilege escalations, BOLA checks, and data export events.",
        payload: "Query params: ?page=1&event_type=security_check",
      },
      {
        group: "Platform",
        method: "GET",
        path: "/api/platform/system-status",
        auth: "Public / Monitoring",
        desc: "Reports live system status across FastAPI gateway, Supabase PostgreSQL, Qdrant Cloud, LLM waterfall, and MCP.",
        payload: '{ "status": "HEALTHY", "qdrant_indexed_statutes": 38378 }',
      },
      {
        group: "MCP",
        method: "POST",
        path: "https://bd-legal-mcp-server-z1ea.onrender.com/mcp",
        auth: "None / DNS Shield",
        desc: "FastMCP JSON-RPC 2.0 tool execution endpoint serving 8 tools (statutes, case law, anti-repeal) via proxy-safe stateless HTTP.",
        payload: '{ "jsonrpc": "2.0", "method": "tools/call", "params": { "name": "search_statutes", "arguments": { "query": "bail" } } }',
      },
      {
        group: "MCP",
        method: "GET",
        path: "https://bd-legal-mcp-server-z1ea.onrender.com/health",
        auth: "None",
        desc: "UptimeRobot probe and health endpoint confirming FastMCP server readiness.",
        payload: '{ "status": "ok", "service": "MCP Server" }',
      },
    ],

    data_layer: {
      headline: "Corpus Provenance, Dual-Path Vectorization & Sovereign Privacy",
      points: [
        "Corpus Provenance & 2026 Amendments: Primary base from HuggingFace Ashik2380/bdlaws (43,071 section rows / 1,469 acts across all 56 BDLaws volumes, creator-scraped from bdlaws.minlaw.gov.bd), supplemented by team scraping (scrape_bdlaws_act.py, update_laws_batch.py, manifest_2026.json) for missing Acts and 2026 enactments/amendments — cleaned into 38,378 sections / 1,384 Acts.",
        "Sovereign Client + Server PII Scrubbing: Chat queries and .txt uploads are scrubbed in the browser (piiMasker.ts) before transmission; binary PDF/DOCX uploads are re-scrubbed server-side (sanitize_pii_reversible) before any LLM call, while originals stay owner-only in Supabase Storage.",
        "Dual-Path Retrieval Geometry: Qdrant Cloud collection bd_laws_e5_small embeds statutory sections with intfloat/multilingual-e5-small (384d Cosine, 0.36 cutoff) merged with Path A 3,791-alias deterministic section scroll and 2026 amendment expansion.",
        "Supabase PostgreSQL Schema: Users, chat sessions/messages, contract memos, credit ledger, enterprise playbooks, metric_events, and docs_config stored with app-level RBAC and pessimistic row locks (with_for_update()).",
        "Scoped AI Data Handling: Scrubbed texts are sent to cloud LLM inference; audit memos persist in PostgreSQL and original uploaded contracts are accessed via short-lived Supabase Storage signed URLs.",
      ],
      layers: [
        {
          num: "01",
          category: "Corpus Provenance & 2026 ETL",
          badge: "LAYER 01",
          icon: "book-open",
          title: "Bangladesh Code + 2026 Amendments",
          desc: "Base corpus from HuggingFace Ashik2380/bdlaws (56 volumes) supplemented by direct bdlaws.minlaw.gov.bd scraping for 2026 enactments and amendments (38,378 sections / 1,384 Acts).",
        },
        {
          num: "02",
          category: "Client + Server Redaction",
          badge: "LAYER 02",
          icon: "eye-off",
          title: "Sovereign PII Scrubbing",
          desc: "Mirrored browser + server regex masks BD phones (+8801[3-9], ASCII + ০-৯), NIDs (10/13/17 digits), emails, and cards before any LLM call.",
        },
        {
          num: "03",
          category: "Vector & Alias Indexing",
          badge: "LAYER 03",
          icon: "layers",
          title: "Dual-Path Retrieval Geometry",
          desc: "Qdrant Cloud (multilingual-e5-small, 384d Cosine) dense search merged with 3,791-alias exact section lookup and 2026 amendment auto-expansion.",
        },
        {
          num: "04",
          category: "Transactional Persistence",
          badge: "LAYER 04",
          icon: "database",
          title: "Supabase PostgreSQL & Storage",
          desc: "Async SQLAlchemy with app-level RBAC, row-locked credit ledger (FOR UPDATE), and owner/lawyer-scoped signed URL downloads.",
        },
        {
          num: "05",
          category: "Sandboxed Document Parsing",
          badge: "LAYER 05",
          icon: "lock",
          title: "Subprocess Sandbox & Hybrid OCR",
          desc: "Untrusted PDF/DOCX uploads parse in a stripped-env subprocess; scanned/Bengali pages run Chrome Lens OCR via pypdfium2 + Pillow (16/17 OCR benchmark).",
        },
      ],
    },

    ai_layer: {
      headline: "Multi-Agent LangGraph Orchestration & Hallucination Elimination",
      points: [
        "Hybrid 2-Path Retrieval Engine: Path A executes an exact lookup in the 3,791-alias index (expanding unpinned base acts to 2026 amendments). Path B performs cosine similarity search over Qdrant vectors (0.36 cutoff, 0.42 unfiltered fallback).",
        "LangGraph StateGraphs: qa_graph orchestrates classify_query (with 2026 act fast-path & foreign-law guard) → retrieve → generate_answer; contract_graph orchestrates retrieve_statutes → analyze_risks (4-clause batches + playbook 2nd pass) → synthesize_summary.",
        "Deterministic Guardrails & Quote Grounding: CitationVerifier checks every cited section via FastMCP + act-scoped local fallback; _ground_flagged_quotes verifies verbatim quotes and withholds unverified AI redlines.",
        "Explainable Citation Grounding: Every verified statutory citation carries canonical Act, section, and bdlaws.minlaw.gov.bd gazette URLs (94.4% citation grounding on 126-case benchmark).",
        "4-Tier Cloud LLM Waterfall (+ Dev-Time Local Eval): Primary requests run on Google Gemini 3-tier, failing over through OpenRouter (Muse Spark), Groq Qwen 3.8, and Z.AI GLM-4.5. Local Ollama models (DeepSeek-R1 8B, Gemma 2 9B, Llama 3.1 8B, Qwen 2.5 7B) were benchmarked dev-time only (17 quick cases).",
      ],
      layers: [
        {
          num: "01",
          category: "Hybrid Search Topology",
          badge: "LAYER 01",
          icon: "search",
          title: "Dual-Path + 2026 Amendment Retrieval",
          desc: "Path A executes exact lookup across 3,791 bilingual aliases + 2026 amendment expansion; Path B runs Qdrant dense cosine search (0.36 cutoff) + Path C FastMCP precedent search.",
        },
        {
          num: "02",
          category: "State Machine Control",
          badge: "LAYER 02",
          icon: "workflow",
          title: "LangGraph StateGraphs",
          desc: "qa_graph (classify_query → retrieve → generate_answer) and contract_graph (retrieve_statutes → analyze_risks → synthesize_summary) with deterministic routing.",
        },
        {
          num: "03",
          category: "Deterministic Safety Filter",
          badge: "LAYER 03",
          icon: "shield-check",
          title: "Anti-Repeal & Quote Grounding Guards",
          desc: "Intercepts foreign law queries and prompt injections (100% defense on benchmark), verifies cited sections via FastMCP, and withholds unverified AI redlines.",
        },
        {
          num: "04",
          category: "Verifiable Grounding",
          badge: "LAYER 04",
          icon: "file-check",
          title: "Explainable Citation Grounding",
          desc: "Cited sections map to canonical Bangladesh Code Acts and bdlaws.minlaw.gov.bd gazette URLs (94.4% citation grounding across 126 gold cases).",
        },
        {
          num: "05",
          category: "Fault-Tolerant Inference",
          badge: "LAYER 05",
          icon: "zap",
          title: "4-Tier Cloud LLM Waterfall",
          desc: "Gemini 3-tier waterfall → OpenRouter (Muse Spark) → Groq Qwen 3.8 → Z.AI GLM-4.5 (last resort), with 10.4s overall p50 and 35.4s contract p50.",
        },
      ],
    },

    roadmap: {
      short: {
        label: "Now — Q1 2027",
        title: "Platform Hardening & Beachhead Scaling",
        items: [
          "Complete OCR Table-PDF parser optimization for scanned Bengali rental deeds",
          "Automated 3-hour SLA advocate dispatch with SMS reminder escalations",
          "FastMCP public developer registry launch for Claude & Cursor integrations",
          "Launch 180s interactive video showcase for investor & competition judging",
        ],
      },
      mid: {
        label: "Q1 — Q3 2027",
        title: "Enterprise ComplianceOS & Team Playbooks",
        items: [
          "Visual drag-and-drop compliance playbook designer & CI/CD legal linting",
          "Enterprise ERP/HRIS (SAP, Oracle, Workday) automated billing & SSO integration",
          "Dispute Preparation AI Agent: Autonomous generation of statutory demand notices",
          "Shared audit repositories with cryptographic digital watermark stamps",
        ],
      },
      long: {
        label: "Q3 2027+",
        title: "Pan-South Asia Cross-Border Legal Expansion",
        items: [
          "India Jurisdiction Launch: Ingestion of Companies Act 2013, BNS, and Labour Codes",
          "Pakistan Jurisdiction Launch: Contract Act 1872 & Commercial Court precedents",
          "UAE / DIFC Ingestion: English common law coverage for 4.5M+ South Asian expatriates",
          "Decentralized Advocate Reputation & Verification Protocol on sovereign rails",
        ],
      },
    },

    performance: {
      headline: "Rigorous Production Latency, Scalability & Benchmarks",
      metrics: [
        { label: "Contract Audit Latency", value: "35.4s p50", note: "tracked benchmark (contract p95 75s)" },
        { label: "Overall Latency (p50)", value: "10.4s", note: "tracked benchmark incl. retrieval; SSE streaming" },
        { label: "API System Status", value: "Live", note: "Production on Render & Vercel (no uptime SLA claimed)" },
        { label: "Golden Benchmark Pass", value: "73.8%", note: "93/126 gold cases (tracked report, 2026-12-11)" },
        { label: "Playbook Detection", value: "100%", note: "custom compliance playbook rules detected (tracked benchmark)" },
        { label: "Prompt-Injection Defense", value: "100%", note: "prompt-injection attacks blocked (126-case benchmark)" },
      ],
      strategies: [
        "PgBouncer Async Pooling: SQLAlchemy asyncpg engine configured with statement_cache_size=0, pool_size=15, and max_overflow=10 for Supabase pooling.",
        "Singleton Vector & MCP Clients: Qdrant Cloud client initialized once at module/lifespan scope; FastMCP runs stateless HTTP with retry ladder.",
        "SHA-256 Memo Caching & Boilerplate Skip: Re-auditing identical document+playbook pairs reuses cached memos; signature/witness boilerplate skips LLM audit.",
        "Bounded Stream Ingestion & SSE: 1MB chunked upload caps (read_upload_limited, 20MB contract cap) and Server-Sent Events token streaming.",
      ],
    },

    security: {
      headline: "Defense-in-Depth Security & Role-Based Access Architecture",
      layers: [
        {
          num: "01",
          category: "Identity & Brute-Force Protection",
          icon: "key",
          title: "JWT tv-Claim Revocation & OTP Lockout",
          desc: "Token version (tv) invalidates prior JWTs on logout/password reset/suspension; 5-attempt OTP lockout (15m) + per-IP sliding-window rate limits + Google OAuth unverified-password wipe.",
          extra: null,
        },
        {
          num: "02",
          category: "Role-Based Access Control",
          icon: "users",
          title: "Five-Role RBAC Authorization",
          desc: "Strict dependency-level role enforcement with approved-member enterprise gating.",
          extra: { type: "roles", items: ["GENERAL", "LAWYER", "ENTERPRISE_ADMIN", "ENTERPRISE_MEMBER", "ADMIN"] },
        },
        {
          num: "03",
          category: "Resource Ownership & BOLA",
          icon: "shield-check",
          title: "Unified BOLA & Upload Sandbox",
          desc: "Contract/redline/download access requires owner, APPROVED enterprise colleague, assigned lawyer, or admin; uploads enforce magic bytes and stripped-env subprocess parsing.",
          extra: null,
        },
        {
          num: "04",
          category: "AI, Link & SQL Protection",
          icon: "database",
          title: "Prompt Defense, Safe Links & MCP Allowlist",
          desc: "UNTRUSTED CONTENT IS DATA guards + leak scrubbers, safe URL scheme checks in MarkdownViewer, and comma-join-safe READ ONLY SQL allowlist in MCP.",
          extra: null,
        },
        {
          num: "05",
          category: "Financial & Concurrency Integrity",
          icon: "fingerprint",
          title: "SSLCommerz Validation & Row Locks",
          desc: "MD5 verify_sign (store_passwd overwrite blocked) + Order Validation API verification, plus pessimistic with_for_update() row locks across credits and payouts.",
          extra: null,
        },
      ],
    },

    analytics: {
      headline: "Live Operational KPIs & 126-Case Benchmark Telemetry",
      kpis: [
        { label: "Contract Risk Accuracy", value: "91.7%", sub: "33/36 risk accuracy · 77.8% (28/36) full pass" },
        { label: "Act Hit@K", value: "90.4%", sub: "Top-K statutory retrieval accuracy (MRR 0.8418)" },
        { label: "Prompt-Injection Defense", value: "100%", sub: "deterministic guard intercepts (126-case benchmark)" },
        { label: "Citation Grounding", value: "94.4%", sub: "Verified bdlaws citations across 126 gold cases" },
        { label: "Active Test Users", value: "45", sub: "Synced live from /api/docs/live-stats when online" },
        { label: "Contracts Audited", value: "36", sub: "Synced live from /api/docs/live-stats when online" },
      ],
    },

    contributors: {
      headline: "Engineering Leadership, Governance & CI/CD",
      summary: "Advotech Copilot is built with spec-driven AI-DLC governance (AGENTS.md, .context-engine/, .agents/skills/), automated GitHub Actions CI (261 backend pytest tests collected across 21 modules + frontend ESLint/TypeScript/PII-masker tests), and deterministic 126-case benchmark gating.",
      lead: "Team Outliers Engineering",
      branches: "Active Branch: main • Backend & FastMCP: Render Docker • Frontend: Vercel",
    },

    changelog: [
      { v: "v1.5.0", date: "2026-12-25", changes: "Launched Saudi Arabia Phase 1 Diaspora Pack (JSON-direct: 10 laws, 781 articles + 182 regulations = 963 docs) with safe fresh-session auto-switch, 4-layer BD/SA isolation, verified Embassy/HRSD/WEWB hotlines, citation popup routing (?jurisdiction=sa), repealed-law currency gate, and 261 backend tests collected across 21 modules." },
      { v: "v1.4.0", date: "2026-12-16", changes: "Security & BOLA hardening across docs RBAC, enterprise member approval, MCP read-only SQL, SSLCommerz IPN, Google OAuth merge, and Markdown link sanitization; 202/202 backend pytest cases passing + full docs parity." },
      { v: "v1.3.0", date: "2026-12-12", changes: "Ingested 2026 enactments & amendment laws (Labour, Cyber Protection, PDP, Commercial Court), added OpenRouter tier + Recharts admin cashflow chart, completed 126-case benchmark (73.8% pass, 94.4% grounding, 35.4s contract p50) and dev-time local Ollama quick benchmarks." },
      { v: "v1.2.0", date: "2026-11-27", changes: "Added Voice Mode (Gemini multimodal Bangla/Banglish STT + Groq Whisper + Edge Neural TTS), Hybrid Chrome Lens PDF OCR (16/17 cases), Quick Deal Preferences, Deadlines Timeline, SHA-256 memo cache, and HMAC share links." },
      { v: "v1.0.0", date: "2026-11-20", changes: "Official congress milestone: Legal Copilot, ContractMind AST auditor with verbatim quote grounding and DOCX redlines, HITL advocate marketplace (3h/3d cron), and SSLCommerz v4 billing." },
    ],
  },
};

// ==========================================
// 🎨 GLOBAL STYLES (Preserving Hearth Theme Tokens)
// ==========================================
const STYLES = `
  .hearth-theme {
    --bg-main: #E7E7DD;
    --bg-surface: #FFFFFF;
    --bg-alt: #FFFFFF;
    --bg-accent: #FFFFFF;
    --text-main: #1D1D1B;
    --text-dark: #1D1D1B;
    --text-secondary: #575752;
    --text-body: #575752;
    --border-color: #D6D6CB;
    --sidebar-bg: #1D1D1B;
    --sidebar-text: #d4d4d0;
    --sidebar-active: #f1f4ee;
    --highlight: #D9D9CC;
    --danger: #9B4A45;
    --success: #2F6B55;
    --warning: #7D6535;
    --accent-clay: #1D1D1B;
    --admin-color: #1D1D1B;
    --green-light: #FFFFFF;
    --green-dark: #2F6B55;
    --orange-light: #FFFFFF;
    --orange-dark: #7D6535;
    --font-heading: var(--font-literata), var(--font-noto-serif-bengali), Georgia, serif;
    --font-body: var(--font-figtree), var(--font-hind-siliguri), system-ui, sans-serif;

    background-color: var(--bg-main);
    color: var(--text-main);
    font-family: var(--font-body);
    font-size: 17px;
    line-height: 1.65;
    margin: 0;
    padding: 0;
    scroll-behavior: smooth;
    display: flex;
    min-height: 100vh;
  }
  .hearth-theme * { box-sizing: border-box; }

  /* Typography */
  .font-serif { font-family: var(--font-heading); font-weight: 600; }
  .font-sans { font-family: var(--font-body); }

  /* 403 Gate */
  .gate-wrap { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.5rem; text-align: center; padding: 2rem; background: var(--bg-main); }
  .gate-code { font-size: 5rem; font-weight: 600; color: var(--text-secondary); font-family: var(--font-heading); line-height: 1; }
  .gate-title { font-family: var(--font-heading); font-weight: 600; font-size: 2.25rem; color: var(--text-main); margin: 0; }
  .gate-desc { font-size: 17px; color: var(--text-secondary); max-width: 58ch; line-height: 1.65; margin: 0; }
  .gate-window { font-size: 14px; color: var(--text-main); background: var(--bg-surface); border: 1px solid var(--border-color); padding: 0.6rem 1.1rem; border-radius: 0; font-weight: 600; }
  .gate-admin-link { font-size: 14px; color: var(--sidebar-bg); cursor: pointer; text-decoration: underline; font-weight: 600; }

  /* Admin Toolbar */
  .admin-toolbar { position: fixed; bottom: 0; left: 0; right: 0; background: var(--sidebar-bg); color: var(--sidebar-active); border-top: 1px solid var(--border-color); padding: 0.85rem 2rem; z-index: 200; display: flex; justify-content: space-between; align-items: center; font-size: 14px; font-weight: 600; gap: 1rem; flex-wrap: wrap; }
  .admin-toolbar-left { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
  .admin-status-dot { width: 9px; height: 9px; border-radius: 50%; display: inline-block; margin-right: 0.4rem; }
  .admin-status-dot.on { background: #4ade80; }
  .admin-status-dot.scheduled { background: var(--highlight); }
  .admin-status-dot.off { background: #f87171; }
  .btn-admin { background: rgba(241, 244, 238, 0.12); border: 1px solid rgba(197, 214, 206, 0.35); color: var(--sidebar-active); padding: 0.45rem 0.95rem; cursor: pointer; border-radius: 0; font-size: 14px; font-weight: 600; transition: 0.15s; font-family: inherit; }
  .btn-admin:hover { background: rgba(241, 244, 238, 0.22); }
  .btn-admin.active { background: var(--sidebar-active); color: var(--sidebar-bg); border-color: var(--sidebar-active); }
  .btn-admin.danger { background: var(--danger); border-color: var(--danger); color: var(--sidebar-active); }
  .admin-schedule { display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; }
  .admin-schedule label { font-size: 14px; }
  .admin-schedule input[type="datetime-local"] { background: rgba(241, 244, 238, 0.12); border: 1px solid rgba(197, 214, 206, 0.35); color: var(--sidebar-active); padding: 0.35rem 0.6rem; border-radius: 0; font-size: 14px; color-scheme: dark; font-family: inherit; }

  /* Admin Modals */
  .modal-overlay { position: fixed; inset: 0; background: rgba(20, 35, 31, 0.55); z-index: 300; display: flex; align-items: center; justify-content: center; padding: 1.5rem; }
  .modal-box { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 0; padding: 2.25rem; width: 100%; max-width: 480px; }
  .modal-title { font-family: var(--font-heading); font-weight: 600; font-size: 1.5rem; color: var(--text-main); margin: 0 0 0.5rem 0; }
  .modal-sub { font-size: 15px; color: var(--text-secondary); margin: 0 0 1.5rem 0; line-height: 1.55; }
  .modal-input { width: 100%; padding: 0.75rem 1rem; border: 1px solid var(--border-color); border-radius: 0; background: var(--bg-main); font-size: 16px; color: var(--text-main); margin-bottom: 1rem; font-family: inherit; }
  .modal-input:focus { outline: 2px solid var(--sidebar-bg); border-color: transparent; }
  .modal-error { color: var(--danger); font-size: 14px; margin-bottom: 1rem; font-weight: 600; }
  .modal-actions { display: flex; gap: 0.75rem; }
  .modal-btn { flex: 1; padding: 0.75rem 1rem; border-radius: 0; font-weight: 600; font-size: 15px; cursor: pointer; border: none; font-family: inherit; transition: 0.15s; }
  .modal-btn.primary { background: var(--sidebar-bg); color: var(--sidebar-active); }
  .modal-btn.primary:hover { background: var(--text-main); }
  .modal-btn.secondary { background: transparent; border: 1px solid var(--border-color); color: var(--text-main); }
  .modal-btn.secondary:hover { background: var(--bg-main); }

  /* Layout Structure */
  .sidebar { position: sticky; top: 0; height: 100vh; width: 270px; background: var(--sidebar-bg); color: var(--sidebar-text); border-right: 1px solid #1e1e1e; padding: 2rem 1.5rem; overflow-y: auto; flex-shrink: 0; display: flex; flex-direction: column; }
  .sidebar::-webkit-scrollbar { width: 4px; }
  .sidebar::-webkit-scrollbar-thumb { background: rgba(197, 214, 206, 0.3); }
  .main-content { flex-grow: 1; width: calc(100% - 270px); background: var(--bg-main); }
  .brand { display: inline-flex; align-items: center; gap: 0.65rem; font-family: var(--font-heading); font-size: 1.25rem; color: var(--sidebar-active); margin-bottom: 1.5rem; text-decoration: none; font-weight: 600; letter-spacing: -0.01em; line-height: 1.1; }
  .brand-logo { width: 32px; height: 32px; object-fit: contain; flex-shrink: 0; display: block; filter: brightness(0); }
  .sidebar .brand-logo { background: var(--sidebar-active); padding: 3px; }
  .brand .brand-name { display: inline-flex; align-items: center; gap: 0.35rem; line-height: 1.1; }
  .brand .brand-accent { color: var(--highlight); line-height: 1.1; }
  .search-box-wrap { position: relative; margin-bottom: 1.5rem; }
  .search-box { width: 100%; padding: 0.65rem 0.9rem 0.65rem 2.25rem; background: rgba(241, 244, 238, 0.08); border: 1px solid rgba(197, 214, 206, 0.3); border-radius: 0; font-family: inherit; font-size: 14px; color: var(--sidebar-active); }
  .search-box::placeholder { color: var(--sidebar-text); opacity: 0.8; }
  .search-box:focus { outline: 2px solid var(--highlight); border-color: transparent; }
  .search-icon { position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); color: var(--sidebar-text); pointer-events: none; }
  .toc-title { font-size: 14px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--sidebar-active); margin: 1.5rem 0 0.5rem 0; font-weight: 700; }
  .toc-link { display: flex; align-items: center; justify-content: space-between; font-size: 14.5px; color: var(--sidebar-text); text-decoration: none; margin-bottom: 0.25rem; padding: 0.4rem 0; border-bottom: 2px solid transparent; transition: color 0.15s, border-color 0.15s; font-weight: 500; gap: 0.5rem; }
  .toc-link:hover { color: var(--sidebar-active); }
  .toc-link.active { color: var(--sidebar-active); border-bottom: 2px solid var(--highlight); font-weight: 600; background: transparent; }
  .toc-count { font-size: 14px; color: var(--sidebar-text); opacity: 0.85; font-family: monospace; flex-shrink: 0; }
  .toc-link.active .toc-count { color: var(--highlight); opacity: 1; }
  .sidebar-footer { padding-top: 1rem; border-top: 1px solid rgba(197, 214, 206, 0.25); font-size: 14px; color: var(--sidebar-text); }

  /* Topbar */
  .topbar { padding: 0.75rem 4vw; display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; background: var(--bg-main); border-bottom: 1px solid var(--border-color); position: sticky; top: 0; z-index: 80; }
  .topbar-left { display: flex; gap: 1rem; align-items: center; flex-wrap: wrap; }
  .topbar-brand { display: inline-flex; align-items: center; gap: 0.65rem; line-height: 1; }
  .topbar-brand img { display: block; flex-shrink: 0; filter: brightness(0); }
  .brand-title { font-family: var(--font-heading); font-weight: 600; font-size: 1.05rem; color: var(--text-main); letter-spacing: -0.01em; display: inline-flex; align-items: center; gap: 0.35rem; line-height: 1.1; }
  .topbar-right { display: flex; gap: 0.6rem; align-items: center; }
  .btn { border: 1px solid var(--border-color); background: var(--bg-surface); padding: 0.5rem 0.95rem; font-size: 14px; letter-spacing: 0.03em; cursor: pointer; color: var(--text-main); font-weight: 600; border-radius: 0; transition: 0.15s; font-family: inherit; }
  .btn:hover { background: var(--bg-main); }
  .btn.primary-btn { background: var(--sidebar-bg); color: var(--sidebar-active); border-color: var(--sidebar-bg); }
  .btn.primary-btn:hover { background: var(--text-main); }

  /* Mobile Nav Bar */
  .mobile-header { display: none; padding: 1rem 1.5rem; background: var(--bg-main); border-bottom: 1px solid var(--border-color); justify-content: space-between; align-items: center; position: sticky; top: 0; z-index: 90; }
  .mobile-header .brand { color: var(--text-main); }
  .mobile-header .brand-accent { color: var(--sidebar-bg); }
  .mobile-toggle { background: var(--bg-surface); border: 1px solid var(--border-color); color: var(--text-main); padding: 0.45rem 0.85rem; border-radius: 0; font-size: 14px; font-weight: 600; cursor: pointer; font-family: inherit; display: inline-flex; align-items: center; gap: 0.5rem; }

  /* Sections */
  .doc-section { padding: 4rem 4vw; border-bottom: 1px solid var(--border-color); position: relative; background-color: var(--bg-main); }
  .doc-section.alt { background-color: var(--bg-main); }
  .doc-inner { max-width: 1120px; margin: 0 auto; position: relative; }
  .eyebrow { color: var(--text-secondary); font-size: 14px; text-transform: uppercase; letter-spacing: 0.08em; font-weight: 700; margin-bottom: 0.75rem; display: block; }
  .headline { font-family: var(--font-heading); font-size: clamp(1.85rem, 3.2vw, 2.75rem); color: var(--text-main); line-height: 1.2; margin: 0 0 1.75rem 0; font-weight: 600; max-width: 32ch; }
  .section-lead { font-size: 18px; line-height: 1.65; color: var(--text-main); margin-bottom: 2rem; max-width: 70ch; }
  .paragraph { font-size: 17px; line-height: 1.65; margin-bottom: 1.5rem; color: var(--text-main); max-width: 70ch; }

  /* Grids */
  .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1.75rem; }
  .grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.5rem; }
  .grid-4 { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.25rem; }

  /* Hero Editorial Layout with Lady Justice */
  .hero-editorial-grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 3.5rem; align-items: center; position: relative; margin-top: 0.5rem; }
  @media (max-width: 960px) {
    .hero-editorial-grid { grid-template-columns: 1fr; gap: 2rem; }
    .hero-visual-col { order: 2; }
    .hero-content-col { order: 1; }
  }
  .hero-content-col { display: flex; flex-direction: column; }
  .hero-main-headline { font-family: var(--font-heading); font-size: clamp(2.1rem, 3.6vw, 3.15rem); color: var(--text-main); line-height: 1.18; margin: 0 0 1.5rem 0; font-weight: 600; letter-spacing: -0.015em; }
  .hero-description { font-size: 18px; line-height: 1.65; color: var(--text-main); margin-bottom: 1.5rem; border-left: 3px solid var(--sidebar-bg); padding-left: 1.25rem; max-width: 65ch; }
  .hero-visual-col { display: flex; justify-content: center; align-items: center; }
  .lady-justice-frame { position: relative; width: 100%; max-width: 420px; display: flex; flex-direction: column; align-items: center; }
  .lady-justice-img { width: 100%; height: auto; max-height: 460px; object-fit: contain; mix-blend-mode: multiply; filter: none; display: block; }

  /* Hero Telemetry Ruled Ledger Table */
  .telemetry-panel { margin-top: 3.5rem; border-top: 2px solid var(--text-main); padding-top: 1.25rem; }
  .telemetry-head { display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; padding: 0 0 1rem; font-size: 14px; }
  .telemetry-head-left { display: flex; align-items: center; gap: 0.6rem; }
  .live-telemetry-label { font-weight: 700; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.08em; font-size: 14px; }
  .live-telemetry-status { color: var(--text-secondary); font-weight: 500; font-size: 14px; }
  .telemetry-ledger { width: 100%; border-collapse: collapse; border-top: 1px solid var(--border-color); }
  .telemetry-ledger tr { border-bottom: 1px solid var(--border-color); }
  .telemetry-ledger td { padding: 1rem 0.25rem; vertical-align: baseline; }
  .telemetry-ledger td.tl-right { text-align: right; white-space: nowrap; padding-left: 1.5rem; }
  .tl-label { font-size: 16px; font-weight: 600; color: var(--text-main); display: block; }
  .tl-sub { font-size: 14px; color: var(--text-secondary); line-height: 1.5; display: block; }
  .tl-num { font-family: var(--font-heading); font-size: 1.85rem; color: var(--text-main); line-height: 1.1; font-weight: 600; font-variant-numeric: tabular-nums; }

  /* Ruled Full-Width Rows (Problem, Why Now, Unique Advantage, GTM) */
  .ruled-list { display: flex; flex-direction: column; border-top: 1px solid var(--border-color); margin-top: 1.5rem; }
  .ruled-row { display: grid; grid-template-columns: 230px 1fr; gap: 2rem; padding: 2rem 0; border-bottom: 1px solid var(--border-color); align-items: start; }
  .ruled-left { display: flex; flex-direction: column; gap: 0.35rem; }
  .ruled-right { display: flex; flex-direction: column; gap: 0.5rem; }
  .ruled-num { font-family: var(--font-heading); font-size: 2rem; font-weight: 600; color: var(--text-main); line-height: 1.1; font-variant-numeric: tabular-nums; }
  .ruled-metric { font-family: var(--font-heading); font-size: 1.25rem; font-weight: 600; color: var(--sidebar-bg); line-height: 1.3; }
  .ruled-badge { display: inline-block; align-self: flex-start; font-size: 14px; font-weight: 600; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
  .ruled-title { font-family: var(--font-heading); font-size: 1.35rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.3; }
  .ruled-desc { font-size: 17px; color: var(--text-secondary); line-height: 1.65; margin: 0; max-width: 70ch; }
  .ruled-icon { font-size: 2rem; line-height: 1; color: var(--text-main); }
  .ruled-period { font-family: var(--font-heading); font-size: 1.35rem; font-weight: 600; color: var(--text-main); line-height: 1.25; }
  .ruled-target { font-size: 14px; font-weight: 600; color: var(--success); }

  /* Product Panels (Solution) */
  .product-card { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 0; padding: 2rem; display: flex; flex-direction: column; position: relative; }
  .pc-head { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1.25rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border-color); }
  .pc-icon-tile { width: 40px; height: 40px; border-radius: 0; display: flex; align-items: center; justify-content: center; flex-shrink: 0; background: transparent; border: none; }
  .pc-logo-img { width: 30px; height: 30px; object-fit: contain; filter: brightness(0); }
  .pc-tag { font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-secondary); }
  .pc-card-title { font-family: var(--font-heading); font-size: 1.5rem; font-weight: 600; color: var(--text-main); margin: 0 0 0.85rem 0; line-height: 1.25; }
  .pc-card-desc { font-size: 17px; color: var(--text-secondary); line-height: 1.65; margin-bottom: 1.5rem; max-width: 70ch; }
  .pc-metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; border-top: 1px solid var(--border-color); border-bottom: 1px solid var(--border-color); padding: 1rem 0; margin-bottom: 1.5rem; }
  .pc-metric-cell { display: flex; flex-direction: column; gap: 0.25rem; }
  .pc-metric-num { font-family: var(--font-heading); font-size: 1.65rem; color: var(--text-main); font-weight: 600; line-height: 1.1; font-variant-numeric: tabular-nums; }
  .pc-metric-label { font-size: 14px; color: var(--text-secondary); font-weight: 600; }
  .pc-checks { list-style: none; padding: 0; margin: 0 0 1.75rem 0; flex-grow: 1; }
  .pc-checks li { display: flex; align-items: flex-start; gap: 0.65rem; font-size: 15px; margin-bottom: 0.75rem; line-height: 1.55; color: var(--text-main); }
  .pc-check-chip { width: 18px; height: 18px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 0.2rem; color: var(--success); }
  .pc-btn { background: var(--sidebar-bg); color: var(--sidebar-active); border: 1px solid var(--sidebar-bg); border-radius: 0; padding: 0.85rem 1.25rem; font-weight: 600; font-size: 15px; display: flex; justify-content: space-between; align-items: center; cursor: pointer; transition: background 0.15s; text-decoration: none; font-family: inherit; }
  .pc-btn:hover { background: var(--text-main); }

  /* Interactive Demo Simulation */
  .demo-wrap { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 0; padding: 1.75rem; }
  .demo-top-tabs { display: flex; gap: 0.6rem; margin-bottom: 1.5rem; flex-wrap: wrap; border-bottom: none; padding-bottom: 0.25rem; }
  .demo-tab-btn { background: var(--bg-main); border: 1px solid var(--border-color); padding: 0.5rem 1rem; border-radius: 0; font-size: 14px; font-weight: 600; color: var(--text-main); cursor: pointer; transition: 0.15s; font-family: inherit; }
  .demo-tab-btn:hover { opacity: 0.85; }
  .demo-tab-btn.active { background: var(--sidebar-bg); color: var(--sidebar-active); border-color: var(--sidebar-bg); }
  .demo-sim-box { background: var(--bg-main); border: 1px solid var(--border-color); border-radius: 0; padding: 1.25rem; display: flex; flex-direction: column; gap: 1.5rem; }
  .msg-user-wrap { display: flex; justify-content: flex-end; gap: 1rem; }
  .msg-user { background: var(--sidebar-bg); color: var(--sidebar-active); padding: 1.1rem 1.35rem; border-radius: 0; max-width: 82%; font-size: 16px; line-height: 1.65; }
  .avatar-u { width: 34px; height: 34px; background: var(--border-color); color: var(--text-main); border-radius: 0; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; flex-shrink: 0; }
  .msg-ai-wrap { display: flex; gap: 1rem; }
  .avatar-ai { width: 34px; height: 34px; background: var(--bg-surface); border: 1px solid var(--border-color); color: var(--text-main); border-radius: 0; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 16px; flex-shrink: 0; }
  .msg-ai-content { flex-grow: 1; }
  .msg-ai-meta { display: flex; align-items: center; gap: 0.75rem; font-size: 14px; font-weight: 600; color: var(--text-secondary); margin-bottom: 0.65rem; flex-wrap: wrap; }
  .msg-ai-match { color: var(--success); }
  .msg-ai-bubble { background: var(--bg-surface); border: 1px solid var(--border-color); padding: 1.35rem; border-radius: 0; font-size: 16px; line-height: 1.65; color: var(--text-main); margin-bottom: 1.25rem; }
  .msg-grounding { background: var(--bg-surface); border: 1px solid var(--border-color); border-left: 3px solid var(--success); border-radius: 0; padding: 1.25rem; }
  .grounding-title { font-size: 14px; font-weight: 700; color: var(--success); margin-bottom: 0.6rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; }
  .grounding-text { display: flex; flex-direction: column; gap: 0.5rem; font-size: 15px; line-height: 1.6; color: var(--text-main); }
  .grounding-cite { font-weight: 700; color: var(--text-main); }
  .grounding-link { font-size: 14px; color: var(--sidebar-bg); text-decoration: underline; font-weight: 600; }

  /* Interactive Contract Audit Viewer — Legal Document Quote & Margin Note */
  .audit-viewer { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 0; padding: 1.75rem; margin-top: 2rem; }
  .audit-score-banner { display: flex; justify-content: space-between; align-items: center; background: var(--bg-main); border: 1px solid var(--border-color); border-radius: 0; padding: 1.25rem 1.5rem; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem; }
  .score-number { font-family: var(--font-heading); font-size: 2.25rem; color: var(--text-main); font-weight: 600; line-height: 1.1; }
  .score-badges { display: flex; gap: 0.5rem; flex-wrap: wrap; }
  .badge-ui { padding: 0.3rem 0.7rem; font-size: 14px; font-weight: 600; border-radius: 0; border: 1px solid var(--border-color); background: var(--bg-surface); }
  .badge-ui.danger { border-color: var(--danger); color: var(--danger); }
  .badge-ui.warning { border-color: var(--warning); color: var(--warning); }
  .badge-ui.success { border-color: var(--success); color: var(--success); }
  .audit-clauses { display: flex; flex-direction: column; gap: 1.25rem; }
  .audit-clause-card { border: 1px solid var(--border-color); border-radius: 0; padding: 1.5rem; background: var(--bg-main); }
  .clause-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.9rem; gap: 0.75rem; flex-wrap: wrap; }
  .clause-title { font-family: var(--font-heading); font-weight: 600; font-size: 1.1rem; color: var(--text-main); }
  .clause-text { font-family: var(--font-heading); font-size: 17px; color: var(--text-main); line-height: 1.65; margin-bottom: 1rem; font-style: italic; background: var(--bg-surface); padding: 0.85rem 1.1rem; border-left: 3px solid var(--border-color); border-radius: 0; }
  .audit-clause-card.high-risk .clause-text,
  .audit-clause-card.warning-risk .clause-text { background: var(--highlight); border-left-color: var(--danger); color: var(--text-main); }
  .clause-finding { font-size: 15px; color: var(--text-main); line-height: 1.6; margin-bottom: 0.5rem; border-left: 3px solid var(--border-color); padding-left: 1rem; }
  .audit-clause-card.high-risk .clause-finding { border-left-color: var(--danger); }
  .audit-clause-card.warning-risk .clause-finding { border-left-color: var(--danger); }
  .audit-clause-card.safe .clause-finding { border-left-color: var(--success); }
  .clause-redline { background: var(--bg-surface); border: 1px dashed var(--warning); padding: 0.9rem 1rem; border-radius: 0; font-size: 15px; line-height: 1.6; color: var(--text-main); margin-top: 0.75rem; }
  .redline-tag { font-size: 14px; text-transform: uppercase; font-weight: 700; letter-spacing: 0.05em; display: block; margin-bottom: 0.35rem; color: var(--warning); }
  .clause-redline del { color: var(--danger); }
  .clause-redline ins { color: var(--success); text-decoration: none; font-weight: 600; }

  /* Market Segment Panels */
  .market-card { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 0; padding: 1.75rem; }
  .market-tier { font-size: 14px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-secondary); font-weight: 700; margin-bottom: 0.5rem; }
  .market-val { font-family: var(--font-heading); font-size: 2.35rem; color: var(--text-main); line-height: 1.1; font-weight: 600; margin-bottom: 0.75rem; }
  .market-desc { font-size: 15px; color: var(--text-secondary); line-height: 1.6; margin: 0; }

  /* Business Model Panels */
  .biz-card { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 0; padding: 1.75rem; display: flex; flex-direction: column; justify-content: space-between; }
  .biz-badge { align-self: flex-start; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 700; padding: 0.2rem 0.55rem; border: 1px solid var(--border-color); border-radius: 0; background: var(--bg-main); color: var(--text-main); margin-bottom: 1rem; }
  .biz-title { font-family: var(--font-heading); font-size: 1.35rem; font-weight: 600; color: var(--text-main); margin: 0 0 0.5rem 0; }
  .biz-price { font-family: var(--font-heading); font-size: 1.75rem; color: var(--sidebar-bg); font-weight: 600; margin-bottom: 0.25rem; }
  .biz-subtext { font-size: 14px; color: var(--text-secondary); margin-bottom: 1.25rem; }
  .biz-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.6rem; }
  .biz-list li { font-size: 15px; color: var(--text-main); display: flex; gap: 0.6rem; line-height: 1.5; }
  .biz-list li::before { content: "•"; color: var(--sidebar-bg); font-weight: 700; }

  /* Benchmarks */
  .benchmark-card { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 0; padding: 1.5rem; display: flex; flex-direction: column; gap: 0.5rem; }
  .bench-label { font-size: 14px; text-transform: uppercase; letter-spacing: 0.06em; font-weight: 700; color: var(--text-secondary); }
  .bench-val { font-family: var(--font-heading); font-size: 2.15rem; color: var(--text-main); font-weight: 600; line-height: 1.1; }
  .bench-sub { font-size: 14px; color: var(--text-secondary); line-height: 1.5; }
  .bench-bar { width: 100%; height: 6px; background: var(--border-color); border-radius: 0; overflow: hidden; margin-top: 0.25rem; }
  .bench-fill { height: 100%; background: var(--sidebar-bg); border-radius: 0; transition: width 0.5s ease-out; }

  /* Ruled Tables (Competition, Feature Matrix, Changelog) */
  .comp-table-wrap, .matrix-table-wrap, .changelog-table-wrap { width: 100%; overflow-x: auto; background: transparent; border: none; border-radius: 0; margin-top: 1.5rem; }
  .comp-table, .matrix-table, .changelog-table { width: 100%; border-collapse: collapse; min-width: 640px; text-align: left; font-size: 15px; background: transparent; }
  .comp-table th, .comp-table td,
  .matrix-table th, .matrix-table td,
  .changelog-table th, .changelog-table td { padding: 1rem 1rem; border-bottom: 1px solid var(--border-color); vertical-align: top; }
  .comp-table th, .matrix-table th, .changelog-table th { font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-main); font-weight: 700; background: transparent; border-bottom: 2px solid var(--text-main); }
  .comp-table th.highlight, .comp-table td.highlight { background: transparent; font-weight: 600; color: var(--text-main); }
  .comp-table td, .matrix-table td, .changelog-table td { color: var(--text-secondary); }
  .comp-table td strong, .matrix-table td strong { color: var(--text-main); }

  /* Vision Pillars */
  .pillar-card { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 0; padding: 1.75rem; display: flex; flex-direction: column; gap: 0.85rem; }
  .pillar-title { font-family: var(--font-heading); font-size: 1.3rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.3; }
  .pillar-desc { font-size: 15px; color: var(--text-secondary); line-height: 1.65; margin: 0; max-width: 70ch; }

  /* Team Cards */
  .team-card { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 0; overflow: hidden; display: flex; flex-direction: column; }
  .team-img-wrap { width: 100%; aspect-ratio: 1/1; overflow: hidden; background: var(--bg-main); position: relative; border-bottom: none; }
  .team-img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .team-avatar-fallback { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; font-weight: 600; color: var(--text-main); background: var(--bg-main); letter-spacing: 0.05em; }
  .team-body { padding: 1.25rem 1.5rem 1.5rem 1.5rem; display: flex; flex-direction: column; gap: 0.35rem; flex-grow: 1; }
  .team-name { font-family: var(--font-heading); font-size: 1.2rem; color: var(--text-main); margin: 0; font-weight: 600; }
  .team-role { font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; color: var(--sidebar-bg); margin: 0; font-weight: 700; }
  .team-email { font-size: 14px; color: var(--text-secondary); text-decoration: none; }
  .team-email:hover { text-decoration: underline; color: var(--text-main); }
  .team-exp { font-size: 14px; color: var(--text-secondary); margin-top: 0.5rem; border-top: 1px solid var(--border-color); padding-top: 0.5rem; line-height: 1.5; }

  /* Architecture Topology Cards */
  .arch-topology { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.5rem; margin-top: 2rem; }
  .arch-layer-card { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 0; padding: 1.5rem; display: flex; flex-direction: column; gap: 0.75rem; }
  .arch-layer-head { display: flex; align-items: center; gap: 0.75rem; }
  .arch-layer-icon { font-size: 1.5rem; }
  .arch-layer-title { font-family: var(--font-heading); font-size: 1.15rem; color: var(--text-main); margin: 0; font-weight: 600; }
  .arch-layer-role { font-size: 14px; color: var(--sidebar-bg); font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; }
  .arch-items { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.4rem; }
  .arch-items li { font-size: 15px; color: var(--text-secondary); padding: 0.3rem 0; border-bottom: none; display: flex; gap: 0.5rem; }
  .arch-items li::before { content: "→"; color: var(--sidebar-bg); flex-shrink: 0; font-weight: 700; }
  .arch-items li:last-child { border-bottom: none; }

  /* 5-Phase Data Flow Pipeline Cards */
  .dataflow-pipeline-container { position: relative; margin-top: 2rem; width: 100%; }
  .dataflow-cards-track { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; z-index: 1; }
  .dataflow-pipeline-card { position: relative; z-index: 1; background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 0; padding: 1.5rem; display: flex; flex-direction: column; }
  .dataflow-pipeline-card.final-phase-card { background: var(--sidebar-bg); border-color: var(--sidebar-bg); color: var(--sidebar-active); }
  .dataflow-card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
  .dataflow-step-num { font-size: 14px; font-weight: 700; font-family: monospace; color: var(--text-secondary); }
  .final-phase-card .dataflow-step-num { color: var(--sidebar-text); }
  .dataflow-phase-tag { font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; background: var(--bg-main); color: var(--text-main); border: 1px solid var(--border-color); padding: 0.15rem 0.5rem; border-radius: 0; }
  .final-phase-card .dataflow-phase-tag { background: rgba(241, 244, 238, 0.14); border-color: rgba(197, 214, 206, 0.35); color: var(--sidebar-active); }
  .dataflow-card-icon-wrap { width: 42px; height: 42px; border-radius: 0; background: var(--bg-main); color: var(--sidebar-bg); display: flex; align-items: center; justify-content: center; margin-bottom: 1rem; border: 1px solid var(--border-color); }
  .final-phase-card .dataflow-card-icon-wrap { background: rgba(241, 244, 238, 0.12); color: var(--highlight); border-color: rgba(197, 214, 206, 0.3); }
  .dataflow-card-title { font-family: var(--font-heading); font-size: 1.1rem; font-weight: 600; color: var(--text-main); margin: 0 0 0.6rem 0; line-height: 1.3; }
  .final-phase-card .dataflow-card-title { color: var(--sidebar-active); }
  .dataflow-card-desc { font-size: 15px; color: var(--text-secondary); line-height: 1.6; margin: 0; }
  .final-phase-card .dataflow-card-desc { color: var(--sidebar-text); }
  @media (max-width: 1200px) { .dataflow-cards-track { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 768px) { .dataflow-cards-track { grid-template-columns: 1fr; } }

  /* Feature Matrix Interactive Table */
  .matrix-toolbar { display: flex; justify-content: space-between; align-items: center; margin-top: 1.5rem; margin-bottom: 1rem; flex-wrap: wrap; gap: 0.75rem; }
  .matrix-filters { display: flex; gap: 0.5rem; flex-wrap: wrap; }
  .matrix-filter-btn { background: var(--bg-surface); border: 1px solid var(--border-color); padding: 0.4rem 0.85rem; border-radius: 0; font-size: 14px; font-weight: 600; cursor: pointer; color: var(--text-main); font-family: inherit; }
  .matrix-filter-btn.active { background: var(--sidebar-bg); color: var(--sidebar-active); border-color: var(--sidebar-bg); }
  .badge { display: inline-block; padding: 0.2rem 0.55rem; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; border-radius: 0; border: 1px solid var(--border-color); background: var(--bg-surface); }
  .badge-live { border-color: var(--success); color: var(--success); }
  .badge-beta { border-color: var(--warning); color: var(--warning); }
  .badge-planned { border-color: var(--border-color); color: var(--text-secondary); }
  .badge-method { background: var(--bg-main); border: 1px solid var(--border-color); color: var(--text-main); font-size: 14px; padding: 0.15rem 0.45rem; border-radius: 0; font-weight: 700; font-family: monospace; }
  .badge-auth { background: var(--bg-main); border: 1px solid var(--border-color); color: var(--sidebar-bg); font-size: 14px; padding: 0.15rem 0.45rem; border-radius: 0; font-weight: 600; }

  /* Tech Stack Tier Cards */
  .stack-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; margin-top: 1.5rem; }
  .stack-card { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 0; padding: 1.5rem; display: flex; flex-direction: column; gap: 0.5rem; }
  .stack-layer { font-size: 14px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--sidebar-bg); font-weight: 700; }
  .stack-items { font-family: var(--font-heading); font-size: 1.1rem; font-weight: 600; color: var(--text-main); line-height: 1.4; }
  .stack-desc { font-size: 15px; color: var(--text-secondary); line-height: 1.6; margin: 0; }

  /* API Reference Explorer */
  .api-explorer { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 0; padding: 1.75rem; margin-top: 1.5rem; }
  .api-filter-tabs { display: flex; gap: 0.5rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
  .api-tab-btn { background: var(--bg-main); border: 1px solid var(--border-color); padding: 0.4rem 0.85rem; border-radius: 0; font-size: 14px; font-weight: 600; color: var(--text-main); cursor: pointer; font-family: inherit; }
  .api-tab-btn.active { background: var(--sidebar-bg); color: var(--sidebar-active); border-color: var(--sidebar-bg); }
  .api-list { display: flex; flex-direction: column; gap: 0.85rem; }
  .api-item { border: 1px solid var(--border-color); border-radius: 0; padding: 1.15rem 1.25rem; background: var(--bg-main); display: flex; flex-direction: column; gap: 0.5rem; }
  .api-item-top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; }
  .api-path-wrap { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
  .api-path { font-family: monospace; font-size: 15px; font-weight: 700; color: var(--text-main); }
  .api-copy-btn { background: var(--bg-surface); border: 1px solid var(--border-color); padding: 0.3rem 0.65rem; border-radius: 0; font-size: 14px; font-weight: 600; cursor: pointer; color: var(--text-main); font-family: inherit; }
  .api-copy-btn:hover { opacity: 0.85; }
  .api-desc { font-size: 15px; color: var(--text-secondary); line-height: 1.55; margin: 0; }
  .api-payload { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 0; padding: 0.6rem 0.85rem; font-family: monospace; font-size: 14px; color: var(--text-main); overflow-x: auto; margin-top: 0.25rem; }

  /* Roadmap Timeline Cards */
  .roadmap-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; margin-top: 1.5rem; }
  .roadmap-card { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 0; padding: 1.75rem; display: flex; flex-direction: column; gap: 0.75rem; }
  .roadmap-badge { align-self: flex-start; font-size: 14px; text-transform: uppercase; letter-spacing: 0.06em; font-weight: 700; color: var(--sidebar-bg); background: var(--bg-main); border: 1px solid var(--border-color); padding: 0.2rem 0.6rem; border-radius: 0; }
  .roadmap-title { font-family: var(--font-heading); font-size: 1.25rem; font-weight: 600; color: var(--text-main); margin: 0; }
  .roadmap-items { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.6rem; }
  .roadmap-items li { font-size: 15px; color: var(--text-secondary); padding: 0.3rem 0; border-bottom: none; display: flex; gap: 0.6rem; line-height: 1.5; }
  .roadmap-items li::before { content: "→"; color: var(--sidebar-bg); flex-shrink: 0; font-weight: 700; }
  .roadmap-items li:last-child { border-bottom: none; }

  /* Security & Trust Cards */
  .security-layers { list-style: none; padding: 0; margin: 1.5rem 0 0 0; display: flex; flex-direction: column; gap: 0.85rem; }
  .sec-card { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 0; overflow: hidden; }
  .sec-card-header { display: flex; align-items: center; justify-content: space-between; padding: 0.75rem 1.15rem; border-bottom: 1px solid var(--border-color); }
  .sec-card-left { display: flex; align-items: center; gap: 0.6rem; }
  .sec-card-icon { width: 18px; height: 18px; color: var(--sidebar-bg); flex-shrink: 0; }
  .sec-card-cat { font-size: 14px; font-weight: 700; color: var(--sidebar-bg); letter-spacing: 0.04em; }
  .sec-card-layer { font-size: 14px; font-weight: 600; color: var(--text-secondary); background: var(--bg-main); border: 1px solid var(--border-color); padding: 0.15rem 0.55rem; border-radius: 0; letter-spacing: 0.05em; }
  .sec-card-body { padding: 1rem 1.15rem 1.15rem; }
  .sec-card-title { font-size: 1.1rem; font-weight: 600; color: var(--text-main); margin: 0 0 0.35rem 0; font-family: var(--font-heading); }
  .sec-card-desc { font-size: 15px; color: var(--text-secondary); line-height: 1.6; margin: 0; max-width: 70ch; }
  .sec-roles { display: flex; gap: 0.5rem; margin-top: 0.85rem; flex-wrap: wrap; }
  .sec-role-pill { flex: 1; text-align: center; padding: 0.5rem 0.75rem; border: 1px solid var(--border-color); border-radius: 0; font-size: 14px; font-weight: 600; letter-spacing: 0.05em; color: var(--text-main); background: var(--bg-main); }

  /* Back to Top Button */
  .back-to-top { position: fixed; bottom: 2rem; right: 2rem; background: var(--sidebar-bg); color: var(--sidebar-active); border: 1px solid var(--border-color); width: 42px; height: 42px; border-radius: 0; display: flex; align-items: center; justify-content: center; cursor: pointer; z-index: 100; font-size: 1.1rem; }
  .back-to-top:hover { background: var(--text-main); }

  /* Changelog */
  .version-badge { font-family: monospace; background: var(--bg-surface); border: 1px solid var(--border-color); color: var(--text-main); padding: 0.2rem 0.5rem; border-radius: 0; font-size: 14px; font-weight: 700; }

  /* Divider */
  .whitepaper-divider { display: flex; align-items: center; gap: 1.25rem; padding: 2.5rem max(4vw, calc((100% - 1120px) / 2)); width: 100%; border-bottom: 1px solid var(--border-color); }
  .whitepaper-divider::before, .whitepaper-divider::after { content: ""; flex: 1; height: 0; border-top: 1px solid var(--border-color); }
  .whitepaper-divider-tag { flex-shrink: 0; color: var(--text-secondary); font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; white-space: nowrap; }

  /* Jump pill */
  .jump-pill { font-size: 14px; font-weight: 600; color: var(--text-main); background: var(--bg-surface); border: 1px solid var(--border-color); padding: 0.45rem 0.9rem; border-radius: 0; text-decoration: none; display: inline-flex; align-items: center; gap: 0.4rem; }
  .jump-pill:hover { opacity: 0.85; }

  /* Anchor offset for sticky header */
  .doc-section { scroll-margin-top: 80px; }

  /* Responsive Rules */
  @media (max-width: 960px) {
    .hearth-theme { flex-direction: column; width: 100%; max-width: 100vw; overflow-x: clip; }
    .main-content { width: 100%; min-width: 0; max-width: 100vw; }
    .doc-inner, .grid-2, .grid-3, .grid-4, .hero-editorial-grid { max-width: 100%; }
    .topbar, .mobile-header, .doc-section { max-width: 100vw; box-sizing: border-box; }
    .sidebar { display: none; }
    .sidebar.mobile-open {
      display: flex; position: fixed; top: 0; left: 0; right: 0; bottom: 0;
      width: 100%; height: 100dvh; z-index: 250; background: var(--sidebar-bg);
      padding: 1.25rem 1.5rem 2rem; overflow-y: auto;
      padding-top: max(1.25rem, env(safe-area-inset-top));
    }
    .mobile-header { display: flex; padding: 0.85rem 1.15rem; position: sticky; top: 0; z-index: 90; }
    .topbar { padding: 0.7rem 1.15rem; }
    .topbar-left { display: none; }
    .doc-section { padding: 3rem 1.25rem; scroll-margin-top: 70px; }
    .doc-inner { max-width: 100%; }
    .grid-2, .arch-topology, .grid-3 { grid-template-columns: 1fr; gap: 1.25rem; }
    .grid-4 { grid-template-columns: 1fr 1fr; gap: 1rem; }
    .lady-justice-img { max-height: 300px; }
    .ruled-row { grid-template-columns: 1fr; gap: 0.75rem; padding: 1.5rem 0; }
    .modal-box { padding: 1.5rem 1.25rem; max-width: 92vw; }
    .back-to-top { bottom: 1.25rem; right: 1.25rem; width: 40px; height: 40px; }
    .admin-toolbar { flex-direction: column; align-items: flex-start; padding: 1rem; }
    .whitepaper-divider { padding: 2rem 1.25rem; }
    .matrix-toolbar { flex-direction: column; align-items: flex-start; }
  }

  @media (max-width: 480px) {
    .doc-section { padding: 2.5rem 1rem; }
    .grid-4 { grid-template-columns: 1fr 1fr; }
    .topbar .btn.markdown-btn { display: none; }
    .tl-num { font-size: 1.5rem; }
    .dataflow-pipeline-card { padding: 1.25rem 1rem; }
  }


  /* ===== Light web redesign ===== */
  .hearth-theme{--bg-main:#E7E7DD;--bg-surface:#FFFFFF;--bg-accent:#EFEFE8;flex-direction:column;--font-heading:var(--font-inter),var(--font-bangla),'Tiro Bangla',system-ui,sans-serif;--font-body:var(--font-heading);transition:padding-left .24s cubic-bezier(.16,1,.3,1)}
  @media(min-width:961px){.hearth-theme.drawer-open{padding-left:320px}}
  .mobile-header{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;position:sticky;top:12px;z-index:90;margin:12px auto 0;width:min(1160px,94%);border:0;border-radius:99px;background:#fff;box-shadow:0 8px 30px rgba(0,0,0,.06);padding:.65rem 1.15rem;gap:.75rem}
  .mobile-header .mobile-toggle{justify-self:start}
  .mobile-header .brand{justify-self:center;margin:0;font-size:1.1rem;white-space:nowrap}
  .mobile-header .topbar-right{justify-self:end;display:flex;gap:.5rem;align-items:center}
  @media(max-width:760px){.mobile-header{display:flex;flex-wrap:wrap;justify-content:space-between;border-radius:22px}.mobile-header .brand{order:2}.mobile-header .mobile-toggle{order:1}.mobile-header .topbar-right{order:3;width:100%;justify-content:center;flex-wrap:wrap}}
  .sidebar{display:none}
  .sidebar.mobile-open{display:flex;position:fixed;inset:0 auto 0 0;width:min(320px,90vw);height:100dvh;z-index:250;border:0;border-radius:0 24px 24px 0;background:#F7F7F3;color:#1D1D1B;padding:1.5rem 1.35rem 1.25rem;box-shadow:8px 0 32px rgba(29,29,27,.07);flex-direction:column;overflow:hidden}
  .sidebar-drawer-head{display:flex;align-items:center;justify-content:space-between;gap:.75rem;margin-bottom:1.15rem;flex-shrink:0}
  .sidebar-drawer-head .brand{margin-bottom:0;color:#1D1D1B;font-size:1.12rem;font-weight:700}
  .sidebar-drawer-head .brand-logo{background:transparent;padding:0;width:28px;height:28px;filter:brightness(0)}
  .sidebar-drawer-head .brand-accent{color:#575752;font-weight:500}
  .sidebar-close-btn{width:34px;height:34px;border-radius:99px;border:0;background:#E7E7DD;color:#1D1D1B;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:background .15s}
  .sidebar-close-btn:hover{background:#DCDCD0}
  .sidebar.mobile-open .search-box-wrap{margin-bottom:1rem;flex-shrink:0}
  .sidebar.mobile-open .search-box{background:#ECECE4;border:0;border-radius:99px;color:#1D1D1B;padding:.65rem 1rem .65rem 2.35rem;font-size:14px}
  .sidebar.mobile-open .search-box::placeholder{color:#6E6E68;opacity:1}
  .sidebar.mobile-open .search-box:focus{outline:none;box-shadow:0 0 0 2px rgba(29,29,27,.15);background:#FFFFFF}
  .sidebar.mobile-open .search-icon{color:#6E6E68;left:.85rem}
  .sidebar-scroll{flex:1;overflow-y:auto;padding-right:.25rem;padding-bottom:1.25rem;margin-right:-.25rem}
  .sidebar-scroll::-webkit-scrollbar{width:4px}
  .sidebar-scroll::-webkit-scrollbar-thumb{background:rgba(29,29,27,.16);border-radius:99px}
  .sidebar.mobile-open .toc-title{font-size:11.5px;letter-spacing:.09em;text-transform:uppercase;color:#6E6E68;margin:1.35rem .65rem .45rem;font-weight:700}
  .sidebar.mobile-open .toc-title:first-child{margin-top:.35rem}
  .sidebar.mobile-open .toc-link{padding:.52rem .75rem;margin-bottom:2px;border-radius:12px;border:0;color:#3A3A36;font-size:14px;font-weight:500;transition:background .14s,color .14s}
  .sidebar.mobile-open .toc-link:hover{background:rgba(29,29,27,.05);color:#1D1D1B}
  .sidebar.mobile-open .toc-link.active{background:#E7E7DD;color:#1D1D1B;font-weight:700;border:0}
  .sidebar.mobile-open .toc-count{font-size:12px;color:#7A7A73;opacity:1;font-variant-numeric:tabular-nums}
  .sidebar.mobile-open .toc-link.active .toc-count{color:#1D1D1B;font-weight:700}
  .sidebar.mobile-open .sidebar-footer{border:0;padding:.85rem .65rem .1rem;font-size:12.5px;color:#6E6E68;flex-shrink:0}
  .sidebar-backdrop{position:fixed;inset:0;z-index:240;background:rgba(29,29,27,.22);border:0;padding:0;margin:0;cursor:pointer}
  @media(min-width:961px){.sidebar-backdrop{display:none}}
  .main-content{width:100%}
  .doc-section{border:0;padding:clamp(3.25rem,5.5vw,5.25rem) 5vw;scroll-margin-top:90px;background-color:var(--bg-main)}
  .doc-section.alt{background-color:var(--bg-main)}
  .doc-inner{max-width:1160px}
  .sec-head{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:clamp(2rem,4.5vw,4.25rem);align-items:center;margin-bottom:clamp(2rem,4vw,3.25rem)}
  .sec-head.flip{grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr)}
  .sec-head.flip .sec-head-text{order:2}
  .sec-head.flip .doc-ill-wrap{order:1}
  .sec-head.no-art{grid-template-columns:1fr}
  .sec-head.no-art .headline{max-width:none}
  .sec-head-text{min-width:0}
  .doc-ill-wrap{width:100%;max-width:420px;justify-self:center}
  .doc-ill{display:block;width:100%;height:auto;overflow:visible}
  .sec-head.side{display:block;margin-bottom:clamp(1.75rem,3vw,2.5rem)}
  .sec-head.side .sec-head-text{max-width:none}
  .sec-head.side .headline{max-width:none}
  .sec-body-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:clamp(2.5rem,5vw,4.5rem);align-items:center}
  .sec-body-grid.flip{grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)}
  .sec-body-grid.flip .sec-body{order:2}
  .sec-body-grid.flip .doc-ill-wrap{order:1}
  .sec-body-grid .sec-body{min-width:0}
  .sec-body-grid .doc-ill-wrap{max-width:380px;margin:0 auto;width:100%}
  @media(max-width:960px){.sec-body-grid,.sec-body-grid.flip{grid-template-columns:1fr;gap:1.75rem}.sec-body-grid .sec-body{order:2}.sec-body-grid .doc-ill-wrap{order:1;margin:0 auto;max-width:320px}}

  /* Alternating editorial rows — balanced 1:1 horizontal ratio, vertically centered, no sticky scroll, no divider lines */
  .alt-split-list{display:flex;flex-direction:column;gap:clamp(2.75rem,5vw,4rem);border-top:0}
  .alt-split-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(2.5rem,5vw,5rem);align-items:center;padding:clamp(1rem,2vw,1.5rem) 0;border-bottom:0}
  .alt-split-row.reverse{grid-template-columns:repeat(2,minmax(0,1fr))}
  .alt-split-row.reverse .alt-split-text,.alt-split-row.reverse .product-card{order:2}
  .alt-split-row.reverse .alt-split-art{order:1}
  .alt-split-art{width:100%;max-width:400px;margin:0 auto;display:flex;align-items:center;justify-content:center}
  .alt-split-art .doc-ill{width:100%;height:auto}
  .alt-split-text{min-width:0;max-width:52ch;width:100%;margin:0 auto}
  .alt-split-num{font-size:1.35rem;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--text-dark);margin-bottom:.35rem}
  /* Solution rows: remove heavy white card box for clean editorial balance with illustration */
  .alt-split-row .product-card{background:transparent;box-shadow:none;border:0;border-radius:0;padding:0;max-width:54ch;margin:0 auto;gap:1.1rem}
  .alt-split-row .pc-head{border:0;padding:0;justify-content:flex-start;gap:.75rem;align-items:center}
  .alt-split-row .pc-metrics{border:0;padding:0;justify-content:flex-start;gap:2.5rem}
  .alt-split-row .pc-btn{width:auto;align-self:flex-start;padding:.75rem 1.4rem;margin-top:.25rem}
  @media(max-width:860px){.alt-split-row,.alt-split-row.reverse{grid-template-columns:1fr;gap:1.5rem;padding:1.25rem 0}.alt-split-row.reverse .alt-split-text,.alt-split-row.reverse .product-card{order:2}.alt-split-row.reverse .alt-split-art{order:1}.alt-split-art{max-width:280px}.alt-split-text,.alt-split-row .product-card{max-width:none}}
  .eyebrow{display:inline-flex;align-items:center;gap:.5rem;text-transform:uppercase;letter-spacing:.09em;font-size:.78rem;font-weight:700;color:#575752;margin-bottom:.85rem}
  .headline{font-size:clamp(2rem,3.6vw,3.15rem);font-weight:800;letter-spacing:-.035em;line-height:1.08;margin:0;max-width:none}
  .hero-main-headline{font-size:clamp(2.5rem,5.4vw,4.5rem);font-weight:800;letter-spacing:-.042em;line-height:1.03}
  .hero-description{border:0;padding:0;font-size:18px;max-width:56ch}
  .lady-justice-frame{position:relative}
  .lady-justice-img{position:relative;z-index:1}

  /* Keep cards only where elevation adds clarity */
  .product-card,.biz-card,.team-card,.roadmap-card,.arch-layer-card,.dataflow-pipeline-card,.comp-table-wrap,.matrix-table-wrap,.changelog-table-wrap{border:0;border-radius:22px;background:#fff;box-shadow:0 8px 28px rgba(0,0,0,.04)}
  /* Flatten Interactive Demo & Audit Viewer — clean chat & legal memo, zero nested box soup */
  .demo-wrap,.audit-viewer{background:transparent;border:0;border-radius:0;box-shadow:none;padding:0}
  .demo-tab-btn{background:rgba(255,255,255,.78);border:0;border-radius:99px;padding:.52rem 1.05rem;color:#1D1D1B;transition:background .15s,color .15s}
  .demo-tab-btn:hover{background:#fff}
  .demo-tab-btn.active{background:#1D1D1B;color:#fff}
  .demo-sim-box{background:#fff;border:0;border-radius:24px;box-shadow:0 8px 28px rgba(0,0,0,.04);padding:clamp(1.35rem,3vw,2rem);gap:1.5rem}
  .msg-user{border-radius:18px 18px 4px 18px;padding:.95rem 1.25rem;font-size:15.5px;background:#1D1D1B;color:#fff}
  .avatar-u,.avatar-ai{border-radius:99px;border:0;width:36px;height:36px}
  .avatar-u{background:#E7E7DD;color:#1D1D1B}
  .avatar-ai{background:#EFEFE8;color:#1D1D1B}
  .msg-ai-bubble{background:#F6F6F1;border:0;border-radius:18px;padding:1.25rem 1.4rem;margin-bottom:.9rem;font-size:15.5px}
  .msg-grounding{background:#ECF3EE;border:0;border-radius:14px;padding:1.1rem 1.25rem}
  .audit-viewer{margin-top:3rem}
  .audit-score-banner{background:#fff;border:0;border-radius:22px;box-shadow:0 8px 28px rgba(0,0,0,.04);padding:1.5rem 1.75rem;margin-bottom:1.25rem}
  .badge-ui{border:0;border-radius:99px;padding:.35rem .85rem;font-size:13px;font-weight:700}
  .badge-ui.danger{background:#FBEAE9;color:#B42318}
  .badge-ui.warning{background:#FEF3E2;color:#9A4E10}
  .badge-ui.success{background:#E9F3EC;color:#1F6B3B}
  .audit-clauses{gap:1rem}
  .audit-clause-card{background:#fff;border:0;border-radius:20px;box-shadow:0 6px 24px rgba(0,0,0,.035);padding:1.4rem 1.6rem}
  .clause-text{background:#F6F6F1;border:0;border-radius:12px;padding:.9rem 1.1rem;font-size:15.5px;margin-bottom:.85rem}
  .audit-clause-card.high-risk .clause-text,.audit-clause-card.warning-risk .clause-text{background:#FBF0EF;border:0}
  .clause-finding{border:0;padding-left:0;font-size:14.8px;color:#474742;margin-bottom:0}
  .clause-redline{background:#F8F6EE;border:0;border-radius:12px;padding:.95rem 1.15rem}
  /* Flatten API Reference Explorer — no box-inside-box nesting */
  .api-explorer{background:transparent;border:0;border-radius:0;box-shadow:none;padding:0;margin-top:1rem}
  .api-tab-btn{background:rgba(255,255,255,.75);border:0;border-radius:99px;padding:.45rem .95rem;color:#1D1D1B;transition:background .15s,color .15s}
  .api-tab-btn:hover{background:#fff}
  .api-tab-btn.active{background:#1D1D1B;color:#fff}
  .api-list{gap:.9rem}
  .api-item{background:#fff;border:0;border-radius:20px;box-shadow:0 6px 24px rgba(0,0,0,.035);padding:1.35rem 1.5rem;gap:.6rem}
  .api-copy-btn{background:#EFEFE8;border:0;border-radius:99px;padding:.35rem .85rem;font-size:13px}
  .api-copy-btn:hover{background:#E2E2D8;opacity:1}
  .api-payload{background:#F4F4EF;border:0;border-radius:12px;padding:.7rem .95rem;font-size:13.5px}
  .btn,.pc-btn,.demo-tab-btn,.api-tab-btn,.matrix-filter-btn,.mobile-toggle,.badge,.badge-ui,.jump-pill,.sec-role-pill{border-radius:99px}
  .demo-sim-box,.api-item,.audit-clause-card,.audit-score-banner,.msg-user,.msg-ai-bubble,.msg-grounding,.search-box{border-radius:18px}

  /* Editorial grids — explicit balanced column counts (fixes 4:2 team, etc.) */
  .grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2rem}
  .grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.75rem}
  .stack-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2rem 4rem;margin-top:2rem}
  .roadmap-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.75rem;margin-top:1.5rem}
  [data-section="team"] .grid-3{grid-template-columns:repeat(3,minmax(0,1fr));gap:1.75rem}
  [data-section="team"] .team-img-wrap{aspect-ratio:4/3.6}
  @media(max-width:1080px){.stack-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media(max-width:960px){.grid-3,[data-section="team"] .grid-3,.roadmap-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:1.25rem}}
  @media(max-width:680px){.grid-2,.grid-3,[data-section="team"] .grid-3,.roadmap-grid,.stack-grid{grid-template-columns:1fr;gap:1.1rem}}

  /* Cardless editorial lists where cards aren't needed */
  .telemetry-panel,.telemetry-ledger{border:0}
  .telemetry-ledger tbody{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.25rem 2rem}
  @media(max-width:900px){.telemetry-ledger tbody{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media(max-width:560px){.telemetry-ledger tbody{grid-template-columns:1fr}}
  .telemetry-ledger tr{display:flex;flex-direction:column-reverse;gap:.35rem;background:transparent;border:0;border-radius:0;padding:1.25rem 0}
  .telemetry-ledger td,.telemetry-ledger td.tl-right{padding:0;text-align:left}
  .tl-num{font-size:2.4rem;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-.03em}

  .ruled-list{display:flex;flex-direction:column;border-top:0;margin-top:.5rem;gap:1rem}
  .ruled-row{display:grid;grid-template-columns:minmax(130px,170px) 1fr;gap:1.5rem;background:transparent;border:0;border-radius:0;padding:1.1rem 0;align-items:start}
  @media(max-width:640px){.ruled-row{grid-template-columns:1fr;gap:.5rem;padding:1rem 0}}
  .ruled-metric,.ruled-num{font-size:1.55rem;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
  /* 01. The Problem — clean 2x2 white cards with crisp hierarchy */
  [data-section="problem"] .problem-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.5rem;margin-top:1.75rem}
  @media(max-width:780px){[data-section="problem"] .problem-grid{grid-template-columns:1fr;gap:1.25rem}}
  .problem-card{background:#FFFFFF;border:0;border-radius:22px;box-shadow:0 8px 28px rgba(0,0,0,.04);padding:2rem;display:flex;flex-direction:column;gap:.85rem}
  .problem-card-top{display:flex;align-items:center;justify-content:space-between;gap:.75rem;flex-wrap:wrap}
  .problem-num{font-family:var(--font-heading);font-size:13px;font-weight:800;letter-spacing:.04em;color:#6E6E68;font-variant-numeric:tabular-nums}
  .problem-badge{font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#474742;background:#F2F2EC;padding:.32rem .75rem;border-radius:99px}
  .problem-metric{font-family:var(--font-heading);font-size:clamp(1.5rem,2.2vw,1.85rem);font-weight:800;letter-spacing:-.03em;color:#1D1D1B;line-height:1.15;margin-top:.15rem}
  .problem-title{font-family:var(--font-heading);font-size:1.08rem;font-weight:700;color:#1D1D1B;margin:0;line-height:1.35}
  .problem-desc{font-size:14.8px;line-height:1.65;color:#52524C;margin:0;text-align:justify;text-justify:inter-word}
  [data-section="gtm"] .ruled-row{border:0;padding:1rem 0}

  /* Clean editorial pillars (Vision, Unique Advantage) — no border lines */
  .pillar-card{background:transparent;border:0;border-radius:0;box-shadow:none;padding:1.15rem 0;gap:.5rem}
  .sec-body-grid .pillar-list{display:flex;flex-direction:column;gap:1rem}
  .sec-body-grid .pillar-list .pillar-card{border:0;padding:1rem 0}
  .sec-body-grid .pillar-list .pillar-card:first-child{border:0}

  /* Clean judge-friendly Tech Stack cards — 2x4 grid with pill chips */
  .stack-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.35rem;margin-top:1.75rem}
  @media(max-width:780px){.stack-grid{grid-template-columns:1fr;gap:1.15rem}}
  .stack-card{background:#FFFFFF;border:0;border-radius:22px;box-shadow:0 8px 28px rgba(0,0,0,.04);padding:1.65rem 1.75rem;display:flex;flex-direction:column;gap:.85rem}
  .stack-card-head{display:flex;align-items:center;justify-content:space-between;gap:.75rem}
  .stack-card .stack-layer{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#1D1D1B;background:#F2F2EC;padding:.3rem .8rem;border-radius:99px}
  .stack-num{font-family:monospace;font-size:12px;font-weight:700;color:#7A7A73}
  .stack-chips{display:flex;flex-wrap:wrap;gap:.45rem}
  .stack-chip{display:inline-flex;align-items:center;padding:.32rem .75rem;border-radius:99px;background:#F6F6F1;color:#1D1D1B;font-size:13.2px;font-weight:600;line-height:1.3}
  .stack-card .stack-desc{font-size:14.2px;line-height:1.6;color:#52524C;margin:0;text-align:justify;text-justify:inter-word}

  /* Clean editorial security / data / AI rows (no border lines) */
  .security-layers{gap:1.25rem;border-top:0;margin-top:.5rem}
  .sec-card{background:transparent;border:0;border-radius:0;box-shadow:none;padding:.75rem 0}
  .sec-card-header{border-bottom:0;padding:0 0 .35rem 0}
  .sec-card-body{padding:0}
  /* Fix stretched role pills globally */
  .sec-roles{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.75rem}
  .sec-role-pill{display:inline-flex;align-items:center;flex:0 0 auto;width:auto;padding:.28rem .75rem;border-radius:99px;background:#F2F2EC;border:0;font-size:12px;font-weight:700;letter-spacing:.04em;color:#1D1D1B}
  /* K. Security & RBAC — illustration beside title + crisp white cards */
  [data-section="security"] .security-layers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.25rem;margin-top:1rem}
  [data-section="security"] .sec-card{background:#FFFFFF;border:0;border-radius:22px;box-shadow:0 8px 28px rgba(0,0,0,.04);padding:1.65rem 1.75rem;display:flex;flex-direction:column;gap:.55rem}
  [data-section="security"] .sec-card:last-child{grid-column:1/-1}
  [data-section="security"] .sec-card-layer{background:#F2F2EC;border:0;border-radius:99px;padding:.25rem .7rem;font-size:11.5px;font-weight:700;letter-spacing:.06em;color:#474742}
  @media(max-width:780px){[data-section="security"] .security-layers{grid-template-columns:1fr}}

  /* Clean metric strips (Traction, Performance, Analytics) — no border lines */
  .benchmark-card{background:transparent;border:0;border-radius:0;box-shadow:none;padding:1rem 0}
  .bench-val{font-size:2.4rem;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-.03em}
  .bench-label,.pc-tag,.stack-layer,.market-tier,.team-role{text-transform:none;letter-spacing:0}
  .ring{width:92px;height:92px;border-radius:50%;order:-1;mask:radial-gradient(circle,transparent 58%,#000 59%);margin-bottom:.75rem}

  /* Polished SVG radial gauges for Traction & Benchmarks */
  .traction-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2.5rem 2rem;margin-top:2rem}
  @media(max-width:960px){.traction-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:2rem 1.5rem}}
  @media(max-width:560px){.traction-grid{grid-template-columns:1fr;gap:2rem}}
  .traction-gauge{display:flex;flex-direction:column;align-items:center;text-align:center;gap:.65rem;padding:.5rem .75rem}
  .traction-ring-wrap{position:relative;width:136px;height:136px;display:flex;align-items:center;justify-content:center}
  .traction-ring-svg{width:100%;height:100%;transform:rotate(-90deg);display:block}
  .traction-ring-value{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:var(--font-heading);font-weight:800;font-size:1.45rem;letter-spacing:-.03em;color:#1D1D1B;font-variant-numeric:tabular-nums;line-height:1.1}
  .traction-ring-unit{font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#6E6E68;margin-top:.18rem}
  .traction-label{font-size:1rem;font-weight:700;color:#1D1D1B;margin-top:.15rem}
  .traction-sub{font-size:13.5px;line-height:1.5;color:#575752;max-width:26ch;margin:0;text-align:center !important}

  /* Justify all editorial paragraphs */
  .doc-section p,.section-lead,.hero-description,.paragraph,.ruled-desc,.pillar-desc,.stack-desc,.sec-card-desc,.pc-card-desc,.market-desc,.dataflow-card-desc{text-align:justify;text-justify:inter-word}

  /* Market TAM/SAM/SOM balanced alignment */
  .market-card{text-align:center;background:transparent;box-shadow:none;border:0;display:flex;flex-direction:column;align-items:center}
  .market-card .market-val{display:grid;place-items:center;margin:0 auto 1.25rem;border-radius:50%;background:#fff;box-shadow:0 8px 24px rgba(0,0,0,.04);width:210px;height:210px;font-size:2.6rem}
  .market-card:nth-child(2) .market-val{width:170px;height:170px;margin-top:0}
  .market-card:nth-child(3) .market-val{width:130px;height:130px;margin-top:0;background:#1D1D1B;color:#fff;font-size:1.9rem}
  [data-section="market"] .grid-3{align-items:center}

  .comp-table-wrap,.matrix-table-wrap,.changelog-table-wrap{padding:1rem 1.5rem}
  .comp-table th.highlight,.comp-table td.highlight{background:var(--bg-accent)}
  .dataflow-cards-track{grid-template-columns:1fr;max-width:820px;margin:auto}
  .dataflow-pipeline-card{padding:2rem}.dataflow-card-icon-wrap{width:72px;height:72px;border-radius:50%}.dataflow-card-icon-wrap svg{width:34px;height:34px}

  /* Redesigned Section C — Horizontal Flow Strip + Clean Editorial Step Rows (no stacked card soup, no divider lines) */
  .df-rail{display:flex;align-items:center;justify-content:space-between;gap:.65rem;flex-wrap:wrap;margin:1.75rem 0 2.5rem;padding:1rem 1.25rem;background:rgba(255,255,255,.55);border-radius:99px}
  .df-pill{display:inline-flex;align-items:center;gap:.5rem;padding:.45rem .9rem;border-radius:99px;background:#fff;color:#1D1D1B;font-size:13.5px;font-weight:700;white-space:nowrap}
  .df-pill.final{background:#1D1D1B;color:#fff}
  .df-pill-num{font-family:monospace;font-size:12px;opacity:.65}
  .df-arrow{color:#7A7A73;font-size:14px;font-weight:700;flex-shrink:0}
  @media(max-width:820px){.df-rail{border-radius:20px;justify-content:flex-start;gap:.5rem}.df-arrow{display:none}}
  .df-steps{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2.25rem 3.5rem;margin-top:.5rem}
  .df-step{display:flex;gap:1.25rem;align-items:flex-start}
  .df-step.final{grid-column:1/-1;background:#1D1D1B;color:#F5F5F0;border-radius:24px;padding:1.75rem 2rem;margin-top:.25rem}
  .df-step-icon{width:52px;height:52px;border-radius:99px;background:#fff;color:#1D1D1B;display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 6px 18px rgba(0,0,0,.05)}
  .df-step.final .df-step-icon{background:rgba(255,255,255,.14);color:#fff;box-shadow:none}
  .df-step-body{min-width:0}
  .df-step-meta{font-size:11.5px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#64645E;margin-bottom:.3rem;font-variant-numeric:tabular-nums}
  .df-step.final .df-step-meta{color:rgba(245,245,240,.65)}
  .df-step-title{font-family:var(--font-heading);font-size:1.15rem;font-weight:700;color:#1D1D1B;margin:0 0 .45rem 0;line-height:1.3}
  .df-step.final .df-step-title{color:#FFFFFF}
  .df-step-desc{font-size:14.8px;line-height:1.65;color:#474742;margin:0;text-align:justify;text-justify:inter-word}
  .df-step.final .df-step-desc{color:rgba(245,245,240,.86)}
  @media(max-width:860px){.df-steps{grid-template-columns:1fr;gap:1.75rem}.df-step.final{padding:1.4rem 1.35rem}}

  /* Part II bold dark banner card — full-width container, minimal inline SVG art */
  .whitepaper-divider{padding:clamp(2.5rem,5vw,4rem) 5vw 1rem;border:0;background:transparent;scroll-margin-top:90px;max-width:none;margin:0;display:block}
  .whitepaper-divider::before,.whitepaper-divider::after{display:none}
  .whitepaper-banner{max-width:1160px;margin:0 auto;background:#1D1D1B;color:#FFFFFF;border-radius:28px;padding:clamp(2.5rem,5vw,4rem) clamp(2rem,4.5vw,3.75rem);display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.75fr);gap:clamp(2rem,4vw,3.5rem);align-items:center;box-shadow:none;overflow:hidden;position:relative}
  .whitepaper-banner-text{min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:.95rem;position:relative;z-index:1}
  .whitepaper-part-pill{display:inline-flex;align-items:center;padding:.38rem .95rem;border-radius:99px;background:rgba(255,255,255,.12);color:#FFFFFF;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
  .whitepaper-divider-tag{font-family:var(--font-heading);font-size:clamp(2rem,4vw,3.25rem);font-weight:800;line-height:1.06;letter-spacing:-.04em;text-transform:none;white-space:normal;text-align:left;color:#FFFFFF;background:transparent;padding:0;border:0;max-width:18ch}
  .whitepaper-divider-sub{font-size:15.5px;line-height:1.65;color:rgba(245,245,240,.72);margin:0;max-width:52ch;text-align:left}
  .whitepaper-banner-links{display:flex;flex-wrap:wrap;gap:.55rem;margin-top:.35rem}
  .whitepaper-banner-links a{display:inline-flex;align-items:center;padding:.42rem .9rem;border-radius:99px;background:rgba(255,255,255,.08);color:rgba(255,255,255,.9);font-size:13px;font-weight:600;text-decoration:none;transition:background .15s,color .15s}
  .whitepaper-banner-links a:hover{background:#FFFFFF;color:#1D1D1B}
  .whitepaper-banner-art{display:flex;align-items:center;justify-content:center;position:relative;z-index:1}
  .whitepaper-banner-art svg{width:100%;max-width:290px;height:auto;display:block}
  @media(max-width:860px){.whitepaper-banner{grid-template-columns:1fr;padding:2.25rem 1.75rem;border-radius:24px}.whitepaper-banner-art{order:-1;max-width:220px;margin:0 auto}}
  .arch-master-wrapper{border:0!important;border-radius:24px!important}
  @media(max-width:760px){.sec-head,.sec-head.flip{grid-template-columns:1fr;gap:1.5rem}.sec-head.flip .sec-head-text{order:1}.sec-head.flip .doc-ill-wrap{order:2}.doc-ill-wrap{max-width:340px}.doc-section{padding:3rem 1.1rem}.mobile-header{border-radius:22px}.topbar-right{flex-wrap:wrap}}
  /* ======================================================== */
  /* A4 PRINT PAGINATION                                      */
  /* ======================================================== */
  @page {
    size: A4 portrait;
    margin: 12mm 14mm 14mm 14mm;
  }

  @media print {
    .sidebar, .topbar, .admin-toolbar, .modal-overlay, .btn, .back-to-top, .mobile-header,
    .mobile-toggle, .matrix-filters, .api-filter-tabs, .demo-top-tabs, .admin-schedule, .pc-btn {
      display: none !important;
    }

    .hearth-theme {
      --bg-main: #ffffff;
      --bg-surface: #ffffff;
      --bg-alt: #ffffff;
      --bg-accent: #f6f7f3;
      --text-main: #14231f;
      --text-dark: #14231f;
      --text-secondary: #4c5b55;
      --text-body: #4c5b55;
      --border-color: #c8d0c8;
      display: block;
      background: #ffffff !important;
      color: #14231f !important;
    }

    .hearth-theme * {
      box-shadow: none !important;
      text-shadow: none !important;
    }

    .main-content {
      width: 100% !important;
      max-width: 100% !important;
      padding: 0 !important;
      margin: 0 !important;
      background: #ffffff !important;
    }
    .doc-inner {
      max-width: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
    }

    .doc-section {
      padding: 1.35rem 0.25rem !important;
      break-inside: auto !important;
      page-break-inside: auto !important;
      border-bottom: 1px solid #c8d0c8 !important;
      background: #ffffff !important;
    }

    [data-section="problem"],
    [data-section="solution"],
    [data-section="why-now"],
    [data-section="demo"],
    [data-section="market"],
    [data-section="business-model"],
    [data-section="traction"],
    [data-section="competition"],
    [data-section="advantage"],
    [data-section="gtm"],
    [data-section="vision"],
    [data-section="team"] {
      break-before: page !important;
      page-break-before: always !important;
    }

    #demo-audit {
      break-before: page !important;
      page-break-before: always !important;
      margin-top: 1.5rem !important;
    }

    .whitepaper-divider {
      break-before: page !important;
      page-break-before: always !important;
      break-after: avoid !important;
      page-break-after: avoid !important;
      padding: 1.5rem 0.25rem !important;
    }

    [data-section="data-flow"],
    [data-section="tech-stack"],
    [data-section="api-docs"],
    [data-section="data-layer"],
    [data-section="ai-layer"],
    [data-section="roadmap"],
    [data-section="performance"],
    [data-section="security"],
    [data-section="analytics"],
    [data-section="changelog"] {
      break-before: page !important;
      page-break-before: always !important;
      break-inside: auto !important;
      page-break-inside: auto !important;
    }

    [data-section="overview"],
    [data-section="architecture"],
    [data-section="features"],
    [data-section="contributors"] {
      break-before: auto !important;
      page-break-before: auto !important;
      break-inside: auto !important;
      page-break-inside: auto !important;
    }

    [data-section="top"] {
      break-after: page !important;
      page-break-after: always !important;
    }
    [data-section="top"] .doc-section {
      min-height: 88vh !important;
      display: flex !important;
      flex-direction: column !important;
      justify-content: space-between !important;
      border-bottom: none !important;
      padding-top: 0.5rem !important;
    }
    [data-section="top"] .lady-justice-img {
      max-height: 220px !important;
      width: auto !important;
      mix-blend-mode: multiply !important;
    }
    [data-section="top"] .telemetry-panel {
      margin-top: 1rem !important;
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }

    h1, h2, h3, h4, h5, h6,
    .headline, .hero-main-headline, .eyebrow, .section-lead,
    .whitepaper-divider, .whitepaper-divider-tag,
    .ruled-row, .product-card, .biz-card, .market-card,
    .pillar-card, .team-card, .stack-card, .roadmap-card,
    .sec-card, .benchmark-card, .audit-clause-card, .audit-score-banner,
    .api-item, .arch-layer-card, .dataflow-pipeline-card {
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }

    h1, h2, h3, h4, h5, h6, .headline, .eyebrow {
      break-after: avoid !important;
      page-break-after: avoid !important;
    }

    p, .paragraph, .ruled-desc, .pc-card-desc, .market-desc,
    .pillar-desc, .stack-desc, .api-desc, .sec-card-desc {
      orphans: 3 !important;
      widows: 3 !important;
    }

    .grid-2 { display: grid !important; grid-template-columns: 1fr 1fr !important; gap: 0.85rem !important; }
    .sec-body-grid, .sec-body-grid.flip { display: flex !important; flex-direction: column !important; gap: 0.75rem !important; }
    .sec-body-grid .doc-ill-wrap { order: -1 !important; max-width: 320px !important; margin: 0 0 0.75rem !important; }
    .sec-body-grid .sec-body { order: 0 !important; }
    .grid-3 { display: grid !important; grid-template-columns: repeat(3, 1fr) !important; gap: 0.75rem !important; }
    .grid-4 { display: grid !important; grid-template-columns: repeat(4, 1fr) !important; gap: 0.65rem !important; }

    [data-section="team"] .grid-3 {
      display: grid !important;
      grid-template-columns: repeat(3, 1fr) !important;
      gap: 0.65rem !important;
    }
    .team-img {
      print-color-adjust: exact !important;
      -webkit-print-color-adjust: exact !important;
    }

    .comp-table-wrap, .matrix-table-wrap, .changelog-table-wrap {
      break-inside: auto !important;
      overflow: visible !important;
      width: 100% !important;
    }
    .comp-table, .matrix-table, .changelog-table {
      width: 100% !important;
      min-width: 0 !important;
    }
    .comp-table tr, .matrix-table tr, .changelog-table tr {
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }
    thead { display: table-header-group !important; }

    .arch-svg-canvas, .svg-arch-inner {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      height: auto !important;
    }
    .svg-canvas-container, .svg-arch-wrap {
      overflow: visible !important;
      break-inside: avoid !important;
      page-break-inside: avoid !important;
      padding: 0 !important;
    }

    html, body { background: #ffffff !important; }
    .headline, .hero-main-headline { -webkit-print-color-adjust: exact; }
  }
`

// ==========================================
// 🧩 SECTION COMPONENT
// ==========================================
const Section = ({
  id,
  eyebrow,
  headline,
  children,
  altBg,
  flip,
  side,
  noArt,
}: {
  id?: string;
  eyebrow?: string;
  headline?: string;
  children: React.ReactNode;
  altBg?: boolean;
  flip?: boolean;
  side?: boolean;
  noArt?: boolean;
}) => {
  const artId = !noArt && hasDocIllustration(id) ? id : undefined;
  const sideArt = Boolean(side && artId);
  const headClass = [
    "sec-head",
    sideArt ? "side" : "",
    !sideArt && flip && artId ? "flip" : "",
    !sideArt && !artId ? "no-art" : "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <section id={id} data-section={id} className={`doc-section${altBg ? " alt" : ""}${sideArt ? " art-side" : ""}`}>
      <div className="doc-inner">
        {headline && (
          <div className={headClass}>
            <div className="sec-head-text">
              {eyebrow && <span className="eyebrow">{eyebrow}</span>}
              <h2 className="headline">{headline}</h2>
            </div>
            {!sideArt && artId && (
              <div className="doc-ill-wrap">
                <DocIllustration id={artId} />
              </div>
            )}
          </div>
        )}
        {sideArt && artId ? (
          <div className={`sec-body-grid${flip ? " flip" : ""}`}>
            <div className="sec-body">{children}</div>
            <div className="doc-ill-wrap">
              <DocIllustration id={artId} />
            </div>
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
};

// ==========================================
// 🚫 403 NOT AVAILABLE GATE
// ==========================================
const NotAvailablePage = ({
  onAdminClick,
  scheduleWindow,
}: {
  onAdminClick: () => void;
  scheduleWindow?: { start: string; end: string };
}) => (
  <div className={`hearth-theme ${literata.variable} ${figtree.variable} ${notoSerifBengali.variable} ${hindSiliguri.variable}`}>
    <style dangerouslySetInnerHTML={{ __html: STYLES }} />
    <div className="gate-wrap" style={{ width: "100%" }}>
      <div className="gate-code">403</div>
      <h1 className="gate-title">Documentation Not Available</h1>
      <p className="gate-desc">
        Advotech Copilot live documentation and pitch portal is currently reserved for authorized evaluators, judges, and investors during scheduled evaluation windows.
      </p>
      {scheduleWindow && (
        <div className="gate-window">
          Scheduled Window: {new Date(scheduleWindow.start).toLocaleString()} → {new Date(scheduleWindow.end).toLocaleString()}
        </div>
      )}
      <span className="gate-admin-link" onClick={onAdminClick}>
        Administrator Access Authentication →
      </span>
    </div>
  </div>
);

// ==========================================
// (Architecture data moved to ./architectureData.ts and rendered via <ArchitectureExplorer />)

// ==========================================
// 🚀 MAIN INTERACTIVE COMPONENT
// ==========================================
export default function DocsSystem() {
  const [d, setD] = useState(INITIAL_DOCS_DATA);

  // --- Access Control State (3-State Model matching backend) ---
  const [visibility, setVisibility] = useState<"ON" | "OFF" | "SCHEDULED">("ON");
  const [serverAccessible, setServerAccessible] = useState<boolean | null>(null);
  const [scheduleStart, setScheduleStart] = useState(ACCESS_CONFIG.defaultStart);
  const [scheduleEnd, setScheduleEnd] = useState(ACCESS_CONFIG.defaultEnd);
  const [scheduleStartIso, setScheduleStartIso] = useState<string | null>(null);
  const [scheduleEndIso, setScheduleEndIso] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<"LIVE_DB" | "STANDALONE">("STANDALONE");

  // --- Admin mode: real authenticated ADMIN session only ---
  // (Removed: client-side PIN + ?admin=true/localStorage bypass — a PIN shipped
  // in the JS bundle is public knowledge, and the backend already enforces
  // ADMIN role on every docs-config write.)
  const { user, logout } = useAuth();
  const isAdminMode = user?.role === "admin";
  const [showEditModal, setShowEditModal] = useState(false);

  // --- Quick Edit Form State ---
  const [editTagline, setEditTagline] = useState(d.meta.tagline);
  const [editOneLiner, setEditOneLiner] = useState(d.meta.one_liner);
  const [editProblemHeadline, setEditProblemHeadline] = useState(d.pitch.problem.headline);
  const [editSolutionHeadline, setEditSolutionHeadline] = useState(d.pitch.solution.headline);

  // --- UI Navigation State ---
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSection, setActiveSection] = useState("top");
  const [copied, setCopied] = useState(false);
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  // --- Interactive Demos State ---
  const [demoCategory, setDemoCategory] = useState<"commercial" | "tenant" | "employment">("commercial");
  const [apiFilter, setApiFilter] = useState("All");
  const [matrixFilter, setMatrixFilter] = useState("ALL");
  const [activeAuditTab, setActiveAuditTab] = useState<"findings" | "redlines">("findings");

  // --- Auto-Sync Live Telemetry from Backend on Mount ---
  useEffect(() => {
    // 1. Fetch live access config
    fetch(`${ACCESS_CONFIG.apiBase}/api/docs/access`)
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Access endpoint unavailable");
      })
      .then((data) => {
        if (data && data.visibility) {
          setVisibility(data.visibility);
          if (typeof data.accessible === "boolean") setServerAccessible(data.accessible);
          if (data.schedule_start) {
            setScheduleStartIso(data.schedule_start);
            setScheduleStart(data.schedule_start.slice(0, 16));
          }
          if (data.schedule_end) {
            setScheduleEndIso(data.schedule_end);
            setScheduleEnd(data.schedule_end.slice(0, 16));
          }
        }
      })
      .catch(() => {
        // Fallback to local configuration gracefully
      });

    // 2. Fetch live database KPIs
    fetch(`${ACCESS_CONFIG.apiBase}/api/docs/live-stats`)
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Stats endpoint unavailable");
      })
      .then((data) => {
        if (data && (data.total_users || data.total_audits)) {
          setD((prev) => {
            const users = data.total_users || prev.stats.total_users;
            const audits = data.total_audits || prev.stats.total_audits;
            return {
              ...prev,
              stats: {
                ...prev.stats,
                total_users: users,
                total_audits: audits,
                statutes_indexed: data.statutes_indexed || prev.stats.statutes_indexed,
              },
              tech: {
                ...prev.tech,
                analytics: {
                  ...prev.tech.analytics,
                  kpis: prev.tech.analytics.kpis.map((kpi) => {
                    if (kpi.label === "Active Test Users") {
                      return { ...kpi, value: String(users) };
                    }
                    if (kpi.label === "Contracts Audited") {
                      return { ...kpi, value: String(audits) };
                    }
                    return kpi;
                  }),
                },
              },
            };
          });
          setSyncStatus("LIVE_DB");
        }
      })
      .catch(() => {
        // Banked benchmark metrics
      });

    // 3. Eagerly preload and decode team member avatars for instant, flawless print & display
    if (typeof window !== "undefined") {
      INITIAL_DOCS_DATA.team.forEach((m) => {
        if (m.avatar) {
          const img = new Image();
          img.src = m.avatar;
          if (img.decode) img.decode().catch(() => {});
        }
      });
    }
  }, []);

  // --- Ensure all images are eagerly evaluated on beforeprint ---
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleBeforePrint = () => {
      document.querySelectorAll("img").forEach((img) => {
        img.loading = "eager";
      });
    };
    window.addEventListener("beforeprint", handleBeforePrint);
    return () => window.removeEventListener("beforeprint", handleBeforePrint);
  }, []);

  // --- Intersection Observer for Scroll Tracking ---
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };
    window.addEventListener("scroll", handleScroll);

    const sections = document.querySelectorAll("[data-section]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.getAttribute("data-section") || "");
          }
        });
      },
      { threshold: 0.15, rootMargin: "-80px 0px -65% 0px" }
    );
    sections.forEach((s) => observer.observe(s));

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, []);

  // --- Evaluate Public Reachability ---
  const isAccessibleNow = useMemo(() => {
    if (isAdminMode) return true;
    if (visibility === "ON") return serverAccessible !== false;
    if (visibility === "OFF") return false;
    if (serverAccessible !== null) return serverAccessible;
    // SCHEDULED fallback
    const now = new Date();
    const start = new Date(scheduleStartIso || scheduleStart);
    const end = new Date(scheduleEndIso || scheduleEnd);
    return now >= start && now <= end;
  }, [isAdminMode, visibility, serverAccessible, scheduleStartIso, scheduleEndIso, scheduleStart, scheduleEnd]);

  // --- Update Visibility on Backend & Local (ADMIN session token required) ---
  const updateVisibilitySetting = (newVis: "ON" | "OFF" | "SCHEDULED") => {
    setVisibility(newVis);
    setServerAccessible(newVis === "ON" ? true : newVis === "OFF" ? false : null);
    const token = getToken();
    const sIso = scheduleStart ? new Date(scheduleStart).toISOString() : undefined;
    const eIso = scheduleEnd ? new Date(scheduleEnd).toISOString() : undefined;
    setScheduleStartIso(sIso || null);
    setScheduleEndIso(eIso || null);
    fetch(`${ACCESS_CONFIG.apiBase}/api/docs/config`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({
        visibility: newVis,
        schedule_start: sIso,
        schedule_end: eIso,
      }),
    }).catch(() => {});
  };

  // --- Save In-Page Quick Content Edits ---
  const handleSaveQuickEdit = () => {
    setD((prev) => ({
      ...prev,
      meta: {
        ...prev.meta,
        tagline: editTagline,
        one_liner: editOneLiner,
      },
      pitch: {
        ...prev.pitch,
        problem: {
          ...prev.pitch.problem,
          headline: editProblemHeadline,
        },
        solution: {
          ...prev.pitch.solution,
          headline: editSolutionHeadline,
        },
      },
    }));
    setShowEditModal(false);
  };

  // --- Set Duration Helper ---
  const handleSetDuration = (hours: number) => {
    const start = new Date();
    const end = new Date(start.getTime() + hours * 60 * 60 * 1000);
    const sStr = start.toISOString().slice(0, 16);
    const eStr = end.toISOString().slice(0, 16);
    setScheduleStart(sStr);
    setScheduleEnd(eStr);
    setVisibility("SCHEDULED");
    const token = getToken();
    fetch(`${ACCESS_CONFIG.apiBase}/api/docs/config`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({
        visibility: "SCHEDULED",
        schedule_start: sStr,
        schedule_end: eStr,
        duration_hours: hours,
      }),
    }).catch(() => {});
  };

  // --- Set Default Showcase Window ---
  const handleSetDefaultWindow = () => {
    setScheduleStart(ACCESS_CONFIG.defaultStart);
    setScheduleEnd(ACCESS_CONFIG.defaultEnd);
    setVisibility("SCHEDULED");
  };

  // --- Export PDF (With Synchronous Pre-Decode Barrier for Flawless Printing) ---
  const handlePrint = async () => {
    if (typeof window !== "undefined") {
      const oldTitle = document.title;
      document.title = "Advotech-Copilot-Whitepaper-YC-Pitch";

      try {
        const images = Array.from(document.querySelectorAll("img"));
        await Promise.all(
          images.map((img) => {
            img.loading = "eager";
            if (img.complete && img.naturalHeight !== 0) {
              return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
            }
            return new Promise<void>((resolve) => {
              const timer = setTimeout(resolve, 800);
              img.onload = () => {
                clearTimeout(timer);
                if (img.decode) img.decode().catch(() => {}).then(() => resolve());
                else resolve();
              };
              img.onerror = () => {
                clearTimeout(timer);
                resolve();
              };
            });
          })
        );
      } catch (e) {
        console.warn("Print image pre-decode warning:", e);
      }

      // Small tick for paint layout stabilization
      await new Promise((r) => setTimeout(r, 150));

      window.print();
      setTimeout(() => {
        document.title = oldTitle;
      }, 1500);
    }
  };

  // --- Copy link ---
  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // --- Copy Endpoint ---
  const handleCopyEndpoint = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedEndpoint(text);
      setTimeout(() => setCopiedEndpoint(null), 2000);
    });
  };

  // --- Export Markdown ---
  const handleMarkdownExport = () => {
    const md = `# ${d.meta.company} — Technical Whitepaper & YC Pitch\n\n**Version:** ${d.meta.version} | **Last Updated:** ${d.meta.last_updated}\n\n## Overview\n${d.meta.one_liner}\n\n## Traction (126-Case Gold Benchmark, 2026-12-11)\n- Overall Pass Rate: ${d.stats.benchmark_pass} (93/126)\n- Citation Grounding: ${d.stats.accuracy_rate}\n- Contract Audit: 77.8% pass (28/36), 91.7% risk accuracy (33/36), 100% domain & playbook detection, Clause F1 0.8379, 0.0% contradiction, 35.4s p50\n- Prompt-Injection Defense: 100.0% | OCR Entity Recall: 99.0% (0.9902)\n- Corpus: ${d.stats.statutes_indexed.toLocaleString()} Bangladesh sections (1,384 Acts) + Saudi Arabia Phase 1 JSON-direct pack (963 docs: 781 articles + 182 regulations)\n- Commercial Stage: R2 (pre-revenue, SSLCommerz sandbox) · Evidence Annex: FDE_AND_COMMERCIAL_EVIDENCE.md\n\n## Team\n${d.team.map((m) => `- **${m.name}** — ${m.role}`).join("\n")}\n`;
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "advotech-copilot-whitepaper.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- Scroll to top ---
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // --- Filtered API Docs ---
  const filteredApiDocs = useMemo(() => {
    if (apiFilter === "All") return d.tech.api_docs;
    return d.tech.api_docs.filter((item) => item.group.toLowerCase() === apiFilter.toLowerCase());
  }, [apiFilter, d.tech.api_docs]);

  // --- Filtered Feature Matrix ---
  const filteredMatrix = useMemo(() => {
    if (matrixFilter === "ALL") return d.tech.feature_matrix;
    return d.tech.feature_matrix.filter((item) => item.status === matrixFilter);
  }, [matrixFilter, d.tech.feature_matrix]);

  // --- Demo Simulation Data ---
  const demoData = {
    commercial: {
      query: "চেক বাউন্স (Dishonour) হলে নেগোশিয়েবল ইনস্ট্রুমেন্টস অ্যাক্টের ১৩৮ ধারায় নোটিশ পাঠানোর নির্দিষ্ট সময়সীমা কতদিন?",
      answer: "The Negotiable Instruments Act, 1881-এর ধারা ১৩৮(১)(খ) অনুযায়ী চেক ডিজঅনারের ক্ষেত্রে নোটিশ ও মামলা দায়েরের কঠোর সময়সীমা রয়েছে:\n\n১. ব্যাংক থেকে 'Dishonour Memo' পাওয়ার তারিখ থেকে ঠিক ৩০ দিনের মধ্যে ড্রয়ারকে লিখিত সংবিধিবদ্ধ নোটিশ (Statutory Notice of Demand) পাঠাতে হবে।\n২. নোটিশ প্রাপক নোটিশ প্রাপ্তির তারিখ থেকে ৩০ দিন সময় পাবেন টাকা পরিশোধ করার জন্য (Cure Period)।\n৩. এই ৩০ দিনেও টাকা পরিশোধ না হলে, পরবর্তী ৩০ দিনের মধ্যে উপযুক্ত জুডিশিয়াল ম্যাজিস্ট্রেট আদালতে ফৌজদারি নালিশ দাখিল করতে হবে।",
      statute: "The Negotiable Instruments Act, 1881 (Act XXVI of 1881) — Section 138 & 141",
      citationNote: "Mandatory 30-day statutory notice requirement; failure to serve notice within 30 days forever bars criminal remedies under Section 138.",
      gazetteUrl: "https://bdlaws.minlaw.gov.bd/act-55/section-16016.html",
      // Illustrative sample output (not a live run; no invented match/latency metrics).
    },
    tenant: {
      query: "বাড়িওয়ালা ৩ মাসের অগ্রিম সিকিউরিটি দাবি করছে, আমি কি চুক্তি বাতিল না করে ভাড়া নিয়ন্ত্রণ আইনে প্রতিকার পাব?",
      answer: "Premises Rent Control Act, 1991 (বাড়ি ভাড়া নিয়ন্ত্রণ আইন, ১৯৯১)-এর ধারা ১০ ও ধারা ২৩ অনুযায়ী:\n\n১. ধারা ১০ অনুসারে, কোনো বাড়িওয়ালা এক মাসের ভাড়ার অধিক অর্থ অগ্রিম বা জামানত (Security Deposit/Premium) হিসেবে দাবি বা গ্রহণ করতে পারবেন না।\n২. অতিরিক্ত অগ্রিম গ্রহণ করা আইনত দণ্ডনীয় এবং এই অর্থ মাসিক ভাড়ার সাথে সমন্বয়যোগ্য।\n৩. ভাড়াটিয়া উক্ত অতিরিক্ত অর্থ আদায়ে ভাড়া নিয়ন্ত্রক (Rent Controller) আদালতে আবেদন করতে পারবেন।",
      statute: "The Premises Rent Control Act, 1991 (Act III of 1991) — Section 10 & 23",
      citationNote: "Express statutory prohibition against demanding more than one month advance rent; punishable by fine under Section 23.",
      gazetteUrl: "https://bdlaws.minlaw.gov.bd/act-795.html",
      // Illustrative sample output.
    },
    employment: {
      query: "Can my employer restrict me from working in the same IT software industry for 2 years after resigning in Bangladesh?",
      answer: "Under Section 27 of The Contract Act, 1872 (Act IX of 1872), every agreement by which anyone is restrained from exercising a lawful profession, trade, or business of any kind is to that extent VOID ab initio.\n\n• Post-termination non-compete covenants are fundamentally unenforceable in Bangladesh.\n• Employers cannot restrict your right to take employment at a competitor or launch a startup.\n• Only legitimate Non-Disclosure Agreements (NDAs) protecting proprietary trade secrets remain valid, but not trade restraints.",
      statute: "The Contract Act, 1872 (Act IX of 1872) — Section 27 (Agreement in restraint of trade void)",
      citationNote: "Established Supreme Court precedent (28 DLR 121); non-compete clauses restraining professional employment are void and illegal.",
      gazetteUrl: "https://bdlaws.minlaw.gov.bd/act-26/section-2695.html",
      // Illustrative sample output.
    },
  };

  const activeDemo = demoData[demoCategory];

  // --- Gate Enforcement ---
  if (!isAccessibleNow) {
    return (
      <NotAvailablePage
        onAdminClick={() => {
          window.location.href = "/?auth=login";
        }}
        scheduleWindow={{ start: scheduleStart, end: scheduleEnd }}
      />
    );
  }

  const tocMatch = (label: string) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return label.toLowerCase().includes(q);
  };
  const tocActive = (id: string) => (activeSection === id ? "toc-link active" : "toc-link");

  return (
    <div className={`hearth-theme${mobileMenuOpen ? " drawer-open" : ""} ${literata.variable} ${figtree.variable} ${notoSerifBengali.variable} ${hindSiliguri.variable}`}>
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />

      {/* ✏️ IN-PAGE QUICK CONTENT EDITOR MODAL */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-box" style={{ maxWidth: "540px" }} onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Quick Content Editor</h2>
            <p className="modal-sub">Edit live headlines and value proposition copy across the documentation portal.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1.25rem" }}>
              <div>
                <label style={{ fontSize: "14px", fontWeight: 700, color: "var(--accent-clay)" }}>Tagline</label>
                <input
                  type="text"
                  className="modal-input"
                  style={{ marginBottom: 0 }}
                  value={editTagline}
                  onChange={(e) => setEditTagline(e.target.value)}
                />
              </div>
              <div>
                <label style={{ fontSize: "14px", fontWeight: 700, color: "var(--accent-clay)" }}>One-Liner</label>
                <textarea
                  className="modal-input"
                  style={{ marginBottom: 0, height: "70px", resize: "vertical" }}
                  value={editOneLiner}
                  onChange={(e) => setEditOneLiner(e.target.value)}
                />
              </div>
              <div>
                <label style={{ fontSize: "14px", fontWeight: 700, color: "var(--accent-clay)" }}>Problem Headline</label>
                <input
                  type="text"
                  className="modal-input"
                  style={{ marginBottom: 0 }}
                  value={editProblemHeadline}
                  onChange={(e) => setEditProblemHeadline(e.target.value)}
                />
              </div>
              <div>
                <label style={{ fontSize: "14px", fontWeight: 700, color: "var(--accent-clay)" }}>Solution Headline</label>
                <input
                  type="text"
                  className="modal-input"
                  style={{ marginBottom: 0 }}
                  value={editSolutionHeadline}
                  onChange={(e) => setEditSolutionHeadline(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-actions">
              <button className="modal-btn primary" onClick={handleSaveQuickEdit}>
                Save Changes Live
              </button>
              <button className="modal-btn secondary" onClick={() => setShowEditModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🛠 ADMIN TOOLBAR WITH COMPLETE CONTROLS */}
      {isAdminMode && (
        <div className="admin-toolbar">
          <div className="admin-toolbar-left">
            <div>
              <span className={`admin-status-dot ${visibility === "ON" ? "on" : visibility === "SCHEDULED" ? "scheduled" : "off"}`}></span>
              Status: <strong>{visibility}</strong> ({syncStatus === "LIVE_DB" ? "DB Synced" : "Standalone"})
            </div>

            {/* Visibility Mode Toggles */}
            <div style={{ display: "flex", gap: "0.35rem" }}>
              <button
                className={`btn-admin ${visibility === "ON" ? "active" : ""}`}
                onClick={() => updateVisibilitySetting("ON")}
                title="Always Public"
              >
                Public (ON)
              </button>
              <button
                className={`btn-admin ${visibility === "SCHEDULED" ? "active" : ""}`}
                onClick={() => updateVisibilitySetting("SCHEDULED")}
                title="Only during schedule"
              >
                Scheduled
              </button>
              <button
                className={`btn-admin danger ${visibility === "OFF" ? "active" : ""}`}
                onClick={() => updateVisibilitySetting("OFF")}
                title="Private / Gated (403)"
              >
                Gated (OFF)
              </button>
            </div>
          </div>

          {/* Schedule Window Inputs */}
          <div className="admin-schedule">
            <label>Window:</label>
            <input type="datetime-local" value={scheduleStart} onChange={(e) => setScheduleStart(e.target.value)} />
            <span style={{ opacity: 0.6 }}>→</span>
            <input type="datetime-local" value={scheduleEnd} onChange={(e) => setScheduleEnd(e.target.value)} />

            {/* Quick Duration Presets */}
            <button className="btn-admin" onClick={() => handleSetDuration(1)} title="+1 Hour">
              +1h
            </button>
            <button className="btn-admin" onClick={() => handleSetDuration(24)} title="+24 Hours">
              +24h
            </button>
            <button className="btn-admin" onClick={handleSetDefaultWindow} title="Wide default window (2026-2027)">
              Wide Window
            </button>
          </div>

          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button className="btn-admin" onClick={() => setShowEditModal(true)}>
              ✏ Quick Edit
            </button>
            <a href="/admin/docs" target="_blank" rel="noopener noreferrer" className="btn-admin" style={{ textDecoration: "none" }}>
              Full Studio ↗
            </a>
            <button
              className="btn-admin danger"
              onClick={() => logout()}
              title="Sign out (admin mode is your real session)"
            >
              ✕ Exit
            </button>
          </div>
        </div>
      )}

      {/* 📱 MOBILE HEADER */}
      <div className="mobile-header">
        <button className="mobile-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X size={16} strokeWidth={2.4} /> : <Menu size={16} strokeWidth={2.4} />}
          <span>{mobileMenuOpen ? "Close" : "Sections"}</span>
        </button>
        <Link href="/" className="brand" style={{ margin: 0, fontSize: "1.15rem" }} title="Go to Home">
          <img src="/logo.svg" alt="AdvoTech Copilot" className="brand-logo" style={{ width: "26px", height: "26px" }} />
          <span className="brand-name">
            AdvoTech <span className="brand-accent">Copilot</span>
          </span>
        </Link>
        <div className="topbar-right">
            <button className="btn" onClick={handleCopyLink}>
              {copied ? "✓ Copied!" : "🔗 Share"}
            </button>
            <button className="btn markdown-btn" onClick={handleMarkdownExport}>
              ↓ Markdown
            </button>
            <button className="btn primary-btn" onClick={handlePrint}>
              ⎙ Export PDF
            </button>
          </div>
      </div>

      {/* 🧭 SIDEBAR NAVIGATION */}
      {mobileMenuOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation drawer"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      <aside className={`sidebar ${mobileMenuOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-drawer-head">
          <Link href="/" className="brand" onClick={() => setMobileMenuOpen(false)} title="Go to Home">
            <img src="/logo.svg" alt="AdvoTech Copilot" className="brand-logo" />
            <span className="brand-name">
              AdvoTech <span className="brand-accent">Copilot</span>
            </span>
          </Link>
          <button
            type="button"
            className="sidebar-close-btn"
            aria-label="Close sections menu"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X size={16} strokeWidth={2.3} />
          </button>
        </div>

        <div className="search-box-wrap">
          <Search className="search-icon" size={15} strokeWidth={2.2} />
          <input
            type="text"
            className="search-box"
            placeholder="Quick search sections..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="sidebar-scroll">
          <div className="toc-title">Part I — YC Pitch Deck</div>
          <a href="#top" className={tocActive("top")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Executive Overview") ? undefined : "none" }}>
            <span>Executive Overview</span>
            <span className="toc-count">00</span>
          </a>
          <a href="#problem" className={tocActive("problem")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("The Problem") ? undefined : "none" }}>
            <span>The Problem</span>
            <span className="toc-count">01</span>
          </a>
          <a href="#solution" className={tocActive("solution")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("The Solution") ? undefined : "none" }}>
            <span>The Solution</span>
            <span className="toc-count">02</span>
          </a>
          <a href="#why-now" className={tocActive("why-now")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Why Now") ? undefined : "none" }}>
            <span>Why Now</span>
            <span className="toc-count">03</span>
          </a>
          <a href="#demo" className={tocActive("demo")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Interactive Demo") ? undefined : "none" }}>
            <span>Interactive Demo</span>
            <span className="toc-count">04</span>
          </a>
          <a href="#market" className={tocActive("market")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Market Opportunity") ? undefined : "none" }}>
            <span>Market Opportunity</span>
            <span className="toc-count">05</span>
          </a>
          <a href="#business-model" className={tocActive("business-model")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Business Model") ? undefined : "none" }}>
            <span>Business Model</span>
            <span className="toc-count">06</span>
          </a>
          <a href="#traction" className={tocActive("traction")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Traction & Benchmarks") ? undefined : "none" }}>
            <span>Traction & Benchmarks</span>
            <span className="toc-count">07</span>
          </a>
          <a href="#competition" className={tocActive("competition")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Competition Matrix") ? undefined : "none" }}>
            <span>Competition Matrix</span>
            <span className="toc-count">08</span>
          </a>
          <a href="#advantage" className={tocActive("advantage")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Unique Advantage") ? undefined : "none" }}>
            <span>Unique Advantage</span>
            <span className="toc-count">09</span>
          </a>
          <a href="#gtm" className={tocActive("gtm")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Go-To-Market") ? undefined : "none" }}>
            <span>Go-To-Market</span>
            <span className="toc-count">10</span>
          </a>
          <a href="#vision" className={tocActive("vision")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Long-term Vision") ? undefined : "none" }}>
            <span>Long-term Vision</span>
            <span className="toc-count">11</span>
          </a>
          <a href="#team" className={tocActive("team")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Team Outliers") || tocMatch("Outliers") || tocMatch("Team") ? undefined : "none" }}>
            <span>Team Outliers</span>
            <span className="toc-count">12</span>
          </a>

          <div className="toc-title">Part II — Technical Whitepaper</div>
          <a href="#overview" className={tocActive("overview")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Product Overview") ? undefined : "none" }}>
            <span>Product Overview</span>
            <span className="toc-count">A</span>
          </a>
          <a href="#architecture" className={tocActive("architecture")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("System Architecture") ? undefined : "none" }}>
            <span>System Architecture</span>
            <span className="toc-count">B</span>
          </a>
          <a href="#data-flow" className={tocActive("data-flow")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Data Flow") || tocMatch("5-Phase Data Flow") ? undefined : "none" }}>
            <span>Data Flow</span>
            <span className="toc-count">C</span>
          </a>
          <a href="#features" className={tocActive("features")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Feature Matrix") ? undefined : "none" }}>
            <span>Feature Matrix</span>
            <span className="toc-count">D</span>
          </a>
          <a href="#tech-stack" className={tocActive("tech-stack")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Technology Stack") ? undefined : "none" }}>
            <span>Technology Stack</span>
            <span className="toc-count">E</span>
          </a>
          <a href="#api-docs" className={tocActive("api-docs")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("API Reference") ? undefined : "none" }}>
            <span>API Reference</span>
            <span className="toc-count">F</span>
          </a>
          <a href="#data-layer" className={tocActive("data-layer")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Data & Sovereignty") ? undefined : "none" }}>
            <span>Data & Sovereignty</span>
            <span className="toc-count">G</span>
          </a>
          <a href="#ai-layer" className={tocActive("ai-layer")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("AI & RAG Mechanics") ? undefined : "none" }}>
            <span>AI & RAG Mechanics</span>
            <span className="toc-count">H</span>
          </a>
          <a href="#roadmap" className={tocActive("roadmap")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Product Roadmap") ? undefined : "none" }}>
            <span>Product Roadmap</span>
            <span className="toc-count">I</span>
          </a>
          <a href="#performance" className={tocActive("performance")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Performance & SLA") ? undefined : "none" }}>
            <span>Performance & SLA</span>
            <span className="toc-count">J</span>
          </a>
          <a href="#security" className={tocActive("security")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Security & RBAC") ? undefined : "none" }}>
            <span>Security & RBAC</span>
            <span className="toc-count">K</span>
          </a>
          <a href="#analytics" className={tocActive("analytics")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Operational KPIs") ? undefined : "none" }}>
            <span>Operational KPIs</span>
            <span className="toc-count">L</span>
          </a>
          <a href="#contributors" className={tocActive("contributors")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Team & Governance") ? undefined : "none" }}>
            <span>Team & Governance</span>
            <span className="toc-count">N</span>
          </a>
          <a href="#changelog" className={tocActive("changelog")} onClick={() => setMobileMenuOpen(false)} style={{ display: tocMatch("Changelog History") ? undefined : "none" }}>
            <span>Changelog History</span>
            <span className="toc-count">O</span>
          </a>
        </div>

        <div className="sidebar-footer">
          v1.0.0 • Dhaka, Bangladesh
        </div>
      </aside>

      {/* 📄 MAIN CONTENT CONTAINER */}
      <main className="main-content" style={{ paddingBottom: isAdminMode ? "6rem" : "2rem" }}>
        {/* ======================================================== */}
        {/* 00. EXECUTIVE HERO — LADY JUSTICE VISUAL INTEGRATION      */}
        {/* ======================================================== */}
        <div data-section="top">
          <Section
            id="top"
            altBg
          >
            <div className="hero-editorial-grid">
              {/* Left Column: Headlines & Editorial Lead */}
              <div className="hero-content-col">
                <h1 className="hero-main-headline">{d.meta.tagline}</h1>
                <p className="hero-description" style={{ marginBottom: 0 }}>
                  {d.meta.one_liner}
                </p>
              </div>

              {/* Right Column: Lady Justice Silhouette (Preserving exact asset & silhouette) */}
              <div className="hero-visual-col">
                <div className="lady-justice-frame">
                  <img
                    src="/lady-justice-silhouette.webp"
                    alt="Lady Justice — Emblem of Statutory Authority & Balanced Justice"
                    className="lady-justice-img"
                  />
                </div>
              </div>
            </div>

            {/* Live Telemetry Panel */}
            <div className="telemetry-panel">
              <div className="telemetry-head">
                <span className="telemetry-head-left">
                  <span className="live-telemetry-label">Live System Telemetry</span>
                </span>
                <span className="live-telemetry-status">
                  {syncStatus === "LIVE_DB" ? "Direct PostgreSQL Production Sync" : "Continuous Production Telemetry"}
                </span>
              </div>
              <table className="telemetry-ledger">
                <tbody>
                  <tr>
                    <td>
                      <span className="tl-label">Active Users</span>
                      <span className="tl-sub">Live verified accounts</span>
                    </td>
                    <td className="tl-right">
                      <span className="tl-num">{d.stats.total_users}</span>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <span className="tl-label">Audits Completed</span>
                      <span className="tl-sub">Autonomous statutory audits</span>
                    </td>
                    <td className="tl-right">
                      <span className="tl-num">{d.stats.total_audits}</span>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <span className="tl-label">Statutes Ingested</span>
                      <span className="tl-sub">Official bdlaws.minlaw gazettes</span>
                    </td>
                    <td className="tl-right">
                      <span className="tl-num">{d.stats.statutes_indexed.toLocaleString()}+</span>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <span className="tl-label">Citation Grounding</span>
                      <span className="tl-sub">Verified citations (126-case suite)</span>
                    </td>
                    <td className="tl-right">
                      <span className="tl-num">{d.stats.accuracy_rate}</span>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <span className="tl-label">Turnaround SLA</span>
                      <span className="tl-sub">Median contract audit p50</span>
                    </td>
                    <td className="tl-right">
                      <span className="tl-num">{d.stats.avg_turnaround}</span>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <span className="tl-label">Benchmark Pass Rate</span>
                      <span className="tl-sub">93 of 126 gold cases passing</span>
                    </td>
                    <td className="tl-right">
                      <span className="tl-num">{d.stats.benchmark_pass}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* 01. THE PROBLEM                                          */}
        {/* ======================================================== */}
        <div data-section="problem">
          <Section id="problem" eyebrow="01. The Problem" headline={d.pitch.problem.headline}>
            <p className="section-lead">
              Across Bangladesh and globally, individuals and businesses face financial barriers, judicial backlogs, unverified AI, and cross-border legal complexity that limit access to justice.
            </p>
            <div className="problem-grid">
              {d.pitch.problem.cards.map((card, i) => (
                <div key={i} className="problem-card">
                  <div className="problem-card-top">
                    <span className="problem-num">{card.num}</span>
                    <span className="problem-badge">{card.badge}</span>
                  </div>
                  <div className="problem-metric">{card.metric}</div>
                  <h3 className="problem-title">{card.title}</h3>
                  <More><p className="problem-desc">{card.desc}</p></More>
                </div>
              ))}
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* 02. THE SOLUTION                                         */}
        {/* ======================================================== */}
        <div data-section="solution">
          <Section id="solution" eyebrow="02. The Solution" headline={d.pitch.solution.headline} altBg noArt>
            <div className="alt-split-list">
              {d.pitch.solution.products.map((p, i) => {
                const illIds = ["solution", "features"];
                return (
                  <div key={i} className={`alt-split-row${i % 2 === 1 ? " reverse" : ""}`}>
                    <div className="product-card" style={{ width: "100%" }}>
                      <div className="pc-head">
                        <span className={`pc-icon-tile ${p.tagColor}`}>
                          <img
                            src={p.id === "copilot" ? "/legal-copilot.png" : "/contractmind.png"}
                            alt={p.id === "copilot" ? "Legal Copilot engine logo" : "ContractMind engine logo"}
                            className="pc-logo-img"
                          />
                        </span>
                        <span className={`pc-tag ${p.tagColor}`}>{p.tag}</span>
                      </div>
                      <h3 className="pc-card-title">{p.title}</h3>
                      <p className="pc-card-desc">{p.desc}</p>
                      <div className="pc-metrics">
                        {p.metrics.map((m, j) => (
                          <div key={j} className="pc-metric-cell">
                            <span className="pc-metric-num">{m.v}</span>
                            <span className="pc-metric-label">{m.l}</span>
                          </div>
                        ))}
                      </div>
                      <More><ul className={`pc-checks ${p.tagColor}`}>
                        {p.highlights.map((h, j) => (
                          <li key={j}>
                            <span className="pc-check-chip"><Check size={11} strokeWidth={3.5} /></span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul></More>
                      <a href={p.anchor} className="pc-btn">
                        <span>{p.cta}</span>
                        <ArrowDownRight size={16} strokeWidth={2.5} />
                      </a>
                    </div>
                    <div className="alt-split-art">
                      <DocIllustration id={illIds[i % illIds.length]} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* 03. WHY NOW                                              */}
        {/* ======================================================== */}
        <div data-section="why-now">
          <Section id="why-now" eyebrow="03. Why Now" headline={d.pitch.why_now.headline} noArt>
            <div className="alt-split-list">
              {d.pitch.why_now.curves.map((curve, i) => {
                const illIds = ["ai-layer", "why-now", "market"];
                return (
                  <div key={i} className={`alt-split-row${i % 2 === 1 ? " reverse" : ""}`}>
                    <div className="alt-split-text">
                      <div className="alt-split-num">{curve.number}</div>
                      <div className="ruled-badge">{curve.subtitle}</div>
                      <h3 className="ruled-title">{curve.title}</h3>
                      <More><p className="ruled-desc">{curve.desc}</p></More>
                    </div>
                    <div className="alt-split-art">
                      <DocIllustration id={illIds[i % illIds.length]} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* 04. PRODUCT DEMO (Interactive Copilot + Audit Viewer)     */}
        {/* ======================================================== */}
        <div data-section="demo">
          <Section id="demo" eyebrow="04. Interactive Product Showcase" headline="Illustrative Grounded Legal Q&A & Contract Audit Simulation" altBg>
            {/* --- COPILOT SIMULATOR --- */}
            <div className="demo-wrap">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem", flexWrap: "wrap", gap: "0.5rem" }}>
                <div>
                  <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "1.25rem", margin: 0, color: "var(--text-dark)" }}>
                    1. Advotech Copilot — Bilingual Grounded Inquiry
                  </h3>
                  <span style={{ fontSize: "14px", color: "var(--text-body)" }}>
                    Select a scenario to inspect an illustrative sample output — for real runs use the
                    {" "}<Link href="/copilot" style={{ fontWeight: 700, color: "var(--green-dark)" }}>live Copilot ↗</Link>{" "}
                    and{" "}
                    <Link href="/contractmind" style={{ fontWeight: 700, color: "var(--green-dark)" }}>live ContractMind ↗</Link>:
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "var(--green-dark)", fontWeight: 700, fontSize: "14px" }}>
                  <span>✓</span> Illustrative sample — not a live run
                </div>
              </div>

              <div className="demo-top-tabs">
                <button
                  className={`demo-tab-btn ${demoCategory === "commercial" ? "active" : ""}`}
                  onClick={() => setDemoCategory("commercial")}
                >
                  Commercial Law (Dishonoured Cheques)
                </button>
                <button
                  className={`demo-tab-btn ${demoCategory === "tenant" ? "active" : ""}`}
                  onClick={() => setDemoCategory("tenant")}
                >
                  Tenant Rights (Banglish Deposit Limit)
                </button>
                <button
                  className={`demo-tab-btn ${demoCategory === "employment" ? "active" : ""}`}
                  onClick={() => setDemoCategory("employment")}
                >
                  Employment & Tech (Void Non-Compete)
                </button>
              </div>

              <div className="demo-sim-box">
                {/* User Message */}
                <div className="msg-user-wrap">
                  <div className="msg-user">{activeDemo.query}</div>
                  <div className="avatar-u">U</div>
                </div>

                {/* AI Message */}
                <div className="msg-ai-wrap">
                  <div className="avatar-ai">⚖</div>
                  <div className="msg-ai-content">
                    <div className="msg-ai-meta">
                      <span>Advotech Copilot</span> •
                      <span className="msg-ai-match">Illustrative sample output</span>
                    </div>

                    <div className="msg-ai-bubble" style={{ whiteSpace: "pre-line" }}>
                      {activeDemo.answer}
                    </div>

                    {/* Grounding Citation Box */}
                    <div className="msg-grounding">
                      <div className="grounding-title">
                        <span>⚖ VERIFIED BANGLADESH STATUTORY CITATION:</span>
                        <a href={activeDemo.gazetteUrl} target="_blank" rel="noopener noreferrer" className="grounding-link">
                          Inspect Official Gazette ↗
                        </a>
                      </div>
                      <div className="grounding-text">
                        <div className="grounding-cite">{activeDemo.statute}</div>
                        <div>{activeDemo.citationNote}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* --- CONTRACT AUDIT SIMULATOR --- */}
            <div id="demo-audit" className="audit-viewer">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "0.5rem" }}>
                <div>
                  <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "1.25rem", margin: 0, color: "var(--text-dark)" }}>
                    2. ContractMind — Automated Contract Audit Report Sample
                  </h3>
                  <span style={{ fontSize: "14px", color: "var(--text-body)" }}>
                    Document: <code>Software_Engineer_Consultancy_Agreement.pdf</code> (12 pages)
                  </span>
                </div>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    className={`matrix-filter-btn ${activeAuditTab === "findings" ? "active" : ""}`}
                    onClick={() => setActiveAuditTab("findings")}
                  >
                    Risk Findings
                  </button>
                  <button
                    className={`matrix-filter-btn ${activeAuditTab === "redlines" ? "active" : ""}`}
                    onClick={() => setActiveAuditTab("redlines")}
                  >
                    Statutory Redlines
                  </button>
                </div>
              </div>

              <div className="audit-score-banner">
                <div>
                  <span style={{ fontSize: "14px", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 800, color: "var(--accent-clay)" }}>
                    Executive Health Score
                  </span>
                  <div className="score-number">82 / 100</div>
                  <span style={{ fontSize: "0.85rem", color: "var(--text-body)" }}>
                    Moderate Risk — 2 non-compliant statutory provisions detected
                  </span>
                </div>
                <div className="score-badges">
                  <span className="badge-ui danger">1 High Risk Clause</span>
                  <span className="badge-ui warning">1 Void Covenant</span>
                  <span className="badge-ui success">3 Compliant Sections</span>
                </div>
              </div>

              <div className="audit-clauses">
                {/* Clause 1 */}
                <div className="audit-clause-card safe">
                  <div className="clause-head">
                    <span className="clause-title">Clause 1.2 — Scope of Deliverables & Milestones</span>
                    <span className="badge-ui success">Compliant</span>
                  </div>
                  <div className="clause-text">
                    "Consultant shall furnish deliverables specified in Schedule A according to sprint intervals."
                  </div>
                  <div className="clause-finding">
                    Standard service scope definition with clear acceptance criteria. Complies fully with Section 37 of The Contract Act 1872.
                  </div>
                </div>

                {/* Clause 2 (High Risk) */}
                <div className="audit-clause-card high-risk">
                  <div className="clause-head">
                    <span className="clause-title">Clause 4.3 — Liquidated Damages & Daily Penalty</span>
                    <span className="badge-ui danger">High Risk</span>
                  </div>
                  <div className="clause-text">
                    "In the event of delay, Consultant shall pay liquidated damages of ৳15,000 per calendar day regardless of actual damages incurred."
                  </div>
                  <div className="clause-finding">
                    <strong>Statutory Conflict:</strong> Conflicts directly with <strong>Section 74 of The Contract Act 1872</strong>. The Supreme Court has repeatedly established that punitive damages cannot exceed reasonable compensation for actual proven losses.
                  </div>
                  {activeAuditTab === "redlines" && (
                    <div className="clause-redline">
                      <span className="redline-tag">Actionable Redline Diff:</span>
                      <del>
                        "pay liquidated damages of ৳15,000 per calendar day regardless of actual damages"
                      </del>
                      <br />
                      <ins>
                        + "pay reasonable compensation not exceeding 5% of monthly fees upon actual evidence of direct losses directly caused by such delay."
                      </ins>
                    </div>
                  )}
                </div>

                {/* Clause 3 (Void Non-Compete) */}
                <div className="audit-clause-card warning-risk">
                  <div className="clause-head">
                    <span className="clause-title">Clause 8.1 — Post-Termination Restraint of Trade</span>
                    <span className="badge-ui warning">Void Ab Initio</span>
                  </div>
                  <div className="clause-text">
                    "For a period of 24 months post-termination, Consultant shall not render software services to any entity in Bangladesh."
                  </div>
                  <div className="clause-finding">
                    <strong>Statutory Conflict:</strong> <strong>Section 27 of The Contract Act 1872</strong> declares agreements in restraint of trade fundamentally void. This covenant cannot be enforced in any court of law.
                  </div>
                  {activeAuditTab === "redlines" && (
                    <div className="clause-redline">
                      <span className="redline-tag">Actionable Redline Diff:</span>
                      <del>
                        "shall not render software services to any entity in Bangladesh for 24 months"
                      </del>
                      <br />
                      <ins>
                        + "shall strictly protect Company proprietary Trade Secrets under Section 9 (Non-Disclosure), without restricting Consultant's constitutional right to lawful employment."
                      </ins>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* 05. MARKET OPPORTUNITY                                   */}
        {/* ======================================================== */}
        <div data-section="market">
          <Section id="market" eyebrow="05. Market Opportunity" headline={d.pitch.market.headline} flip>
            <div className="grid-3">
              {d.pitch.market.segments.map((seg, i) => (
                <div key={i} className="market-card">
                  <div className="market-tier">{seg.tier}</div>
                  <div className="market-val">{seg.value}</div>
                  <p className="market-desc">{seg.desc}</p>
                </div>
              ))}
            </div>

            <div style={{ marginTop: "2rem", background: "var(--bg-surface)", border: "1px solid var(--border-color)", borderRadius: "0", padding: "1.75rem" }}>
              <h4 style={{ fontFamily: "var(--font-heading)", fontSize: "1.15rem", margin: "0 0 1rem 0", color: "var(--text-dark)" }}>
                Who We Aim to Serve &amp; Expansion Vision
              </h4>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {d.pitch.market.growthDrivers.map((driver, idx) => (
                  <li key={idx} style={{ fontSize: "0.95rem", color: "var(--text-body)", display: "flex", gap: "0.75rem", lineHeight: 1.5 }}>
                    <span style={{ color: "var(--accent-clay)", fontWeight: "bold" }}>→</span>
                    {driver}
                  </li>
                ))}
              </ul>
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* 06. BUSINESS MODEL                                       */}
        {/* ======================================================== */}
        <div data-section="business-model">
          <Section id="business-model" eyebrow="06. Business Model" headline={d.pitch.business_model.headline} altBg>
            <div className="grid-3">
              {d.pitch.business_model.streams.map((stream, i) => (
                <div key={i} className="biz-card">
                  <div>
                    <span className="biz-badge">{stream.badge}</span>
                    <h3 className="biz-title">{stream.title}</h3>
                    <div className="biz-price">{stream.price}</div>
                    <div className="biz-subtext">{stream.subtext}</div>
                  </div>
                  <More><ul className="biz-list">
                    {stream.features.map((f, j) => (
                      <li key={j}>{f}</li>
                    ))}
                  </ul></More>
                </div>
              ))}
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* 07. TRACTION & BENCHMARKS                                */}
        {/* ======================================================== */}
        <div data-section="traction">
          <Section id="traction" eyebrow="07. Traction & Benchmarks" headline={d.pitch.traction.headline}>
            <p className="section-lead">
              Our models and retrieval pipelines are benchmarked continuously against gold-standard statutory provisions and case law corpora.
            </p>
            <div className="traction-grid">
              {d.pitch.traction.metrics.map((m, i) => {
                const R = 54;
                const C = 2 * Math.PI * R;
                const pct = Math.max(0, Math.min(100, m.score));
                const dashOffset = C - (pct / 100) * C;
                const accents = ["#6B9E78", "#5B8EC9", "#D98E6C", "#1D1D1B", "#7A86B6", "#C89B4F"];
                const strokeColor = accents[i % accents.length];
                const isLatency = !m.value.endsWith("%");
                const mainVal = isLatency ? m.value.replace(/\s*p50$/i, "") : m.value;
                return (
                  <div key={i} className="traction-gauge">
                    <div className="traction-ring-wrap">
                      <svg viewBox="0 0 132 132" className="traction-ring-svg" aria-hidden="true">
                        <circle
                          cx="66"
                          cy="66"
                          r={R}
                          fill="none"
                          stroke="rgba(29, 29, 27, 0.08)"
                          strokeWidth="12"
                        />
                        <circle
                          cx="66"
                          cy="66"
                          r={R}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth="12"
                          strokeLinecap="round"
                          strokeDasharray={C}
                          strokeDashoffset={dashOffset}
                        />
                      </svg>
                      <div className="traction-ring-value">
                        <span>{mainVal}</span>
                        {isLatency && <span className="traction-ring-unit">p50</span>}
                      </div>
                    </div>
                    <div className="traction-label">{m.label}</div>
                    <p className="traction-sub">{m.sub}</p>
                  </div>
                );
              })}
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* 08. COMPETITION                                          */}
        {/* ======================================================== */}
        <div data-section="competition">
          <Section id="competition" eyebrow="08. Competition" headline={d.pitch.competition.headline} altBg flip>
            <p className="section-lead">
              Global legal-tech tools ignore regional statutory gazettes, while traditional chambers lack software scale and accessibility.
            </p>
            <div className="comp-table-wrap">
              <table className="comp-table">
                <thead>
                  <tr>
                    <th>Capability & Dimension</th>
                    <th className="highlight">Advotech Copilot</th>
                    <th>Harvey AI / Lexis+</th>
                    <th>Traditional BD Law Firms</th>
                    <th>Online Directories</th>
                  </tr>
                </thead>
                <tbody>
                  {d.pitch.competition.matrix.map((row, i) => (
                    <tr key={i}>
                      <td><strong>{row.feature}</strong></td>
                      <td className="highlight">{row.advotech}</td>
                      <td>{row.harvey}</td>
                      <td>{row.traditional}</td>
                      <td>{row.directories}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* 09. UNIQUE ADVANTAGE                                     */}
        {/* ======================================================== */}
        <div data-section="advantage">
          <Section id="advantage" eyebrow="09. Unique Advantage" headline={d.pitch.unique_advantage.headline} noArt>
            <div className="alt-split-list">
              {d.pitch.unique_advantage.pillars.map((pillar, i) => {
                const illIds = ["data-layer", "advantage", "overview"];
                return (
                  <div key={i} className={`alt-split-row${i % 2 === 1 ? " reverse" : ""}`}>
                    <div className="alt-split-text">
                      <div className="ruled-icon" style={{ marginBottom: "0.5rem" }}>{pillar.icon}</div>
                      <h3 className="pillar-title">{pillar.title}</h3>
                      <p className="pillar-desc">{pillar.desc}</p>
                    </div>
                    <div className="alt-split-art">
                      <DocIllustration id={illIds[i % illIds.length]} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* 10. GO-TO-MARKET                                         */}
        {/* ======================================================== */}
        <div data-section="gtm">
          <Section id="gtm" eyebrow="10. Go-To-Market" headline={d.pitch.go_to_market.headline} altBg noArt>
            <div className="alt-split-list">
              {d.pitch.go_to_market.phases.map((p, i) => {
                const illIds = ["gtm", "features", "roadmap"];
                return (
                  <div key={i} className={`alt-split-row${i % 2 === 1 ? " reverse" : ""}`}>
                    <div className="alt-split-text">
                      <div className="ruled-badge" style={{ marginBottom: "0.35rem" }}>
                        {p.period} • {p.target}
                      </div>
                      <h3 className="ruled-title">{p.step}</h3>
                      <More><p className="ruled-desc">{p.strategy}</p></More>
                    </div>
                    <div className="alt-split-art">
                      <DocIllustration id={illIds[i % illIds.length]} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* 11. VISION                                               */}
        {/* ======================================================== */}
        <div data-section="vision">
          <Section id="vision" eyebrow="11. Long-Term Vision" headline={d.pitch.vision.headline} noArt>
            <div className="alt-split-list">
              {d.pitch.vision.pillars.map((v, i) => {
                const illIds = ["architecture", "vision", "security"];
                return (
                  <div key={i} className={`alt-split-row${i % 2 === 1 ? " reverse" : ""}`}>
                    <div className="alt-split-text">
                      <h3 className="pillar-title">{v.title}</h3>
                      <p className="pillar-desc" style={{ whiteSpace: "pre-line" }}>
                        {v.desc}
                      </p>
                    </div>
                    <div className="alt-split-art">
                      <DocIllustration id={illIds[i % illIds.length]} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* 12. THE TEAM (Uniform, Real Images, Correct Positions)    */}
        {/* ======================================================== */}
        <div data-section="team">
          <Section id="team" eyebrow="12. The Team" headline={d.team_name} altBg>
            <p className="section-lead">
              A multidisciplinary collective combining full-stack systems engineering, distributed AI retrieval, Bangladesh Supreme Court jurisprudence, and growth marketing.
            </p>
            <div className="grid-3">
              {d.team.map((member, i) => (
                <div key={i} className="team-card">
                  <div className="team-img-wrap">
                    {imgErrors[member.name] ? (
                      <div className="team-avatar-fallback font-serif">
                        {member.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                    ) : (
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="team-img"
                        loading="eager"
                        decoding="sync"
                        style={{ objectPosition: member.objPos || "center center" }}
                        onError={() => setImgErrors((prev) => ({ ...prev, [member.name]: true }))}
                      />
                    )}
                  </div>
                  <div className="team-body">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.25rem" }}>
                      <span style={{ fontSize: "14px", fontWeight: 800, color: "var(--text-body)", opacity: 0.85, letterSpacing: "0.08em" }}>
                        {member.country} • {member.attendance}
                      </span>
                      {member.badge && (
                        <span style={{
                          fontSize: "14px",
                          fontWeight: 800,
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                          padding: "0.2rem 0.55rem",
                          borderRadius: "0",
                          background: member.badge === "Leader" ? "rgba(30, 92, 64, 0.12)" : "var(--bg-accent)",
                          color: member.badge === "Leader" ? "var(--green-dark)" : "var(--accent-clay)",
                          border: member.badge === "Leader" ? "1px solid rgba(30, 92, 64, 0.25)" : "none"
                        }}>
                          {member.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="team-name">{member.name}</h3>
                    <p className="team-role">{member.role}</p>
                    {member.email ? (
                      <a href={`mailto:${member.email}`} className="team-email">
                        {member.email}
                      </a>
                    ) : null}
                    <More><div className="team-exp">{member.expertise}</div></More>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* ——— WHITEPAPER DIVIDER BAR ———                            */}
        {/* ======================================================== */}
        <div id="part-ii" className="whitepaper-divider">
          <div className="whitepaper-banner">
            <div className="whitepaper-banner-text">
              <span className="whitepaper-part-pill">Part II</span>
              <span className="whitepaper-divider-tag">Technical Whitepaper &amp; Architecture</span>
              <p className="whitepaper-divider-sub">
                System topology, dual-path statutory RAG, API &amp; FastMCP specifications, security &amp; RBAC layers, live benchmarks, and deployment changelog.
              </p>
              <div className="whitepaper-banner-links">
                <a href="#architecture">Architecture →</a>
                <a href="#data-flow">Data Flow →</a>
                <a href="#api-docs">API &amp; FastMCP →</a>
                <a href="#security">Security →</a>
              </div>
            </div>
            <div className="whitepaper-banner-art" aria-hidden="true">
              <svg viewBox="0 0 280 220" fill="none">
                <circle cx="140" cy="110" r="88" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="4 6" />
                <circle cx="140" cy="110" r="62" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                {/* Bottom isometric layer */}
                <path d="M140 162 L212 130 L140 98 L68 130 Z" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" fill="rgba(255,255,255,0.04)" strokeLinejoin="round" />
                {/* Middle isometric layer */}
                <path d="M140 132 L212 100 L140 68 L68 100 Z" stroke="rgba(255,255,255,0.62)" strokeWidth="1.5" fill="rgba(255,255,255,0.07)" strokeLinejoin="round" />
                {/* Top isometric layer */}
                <path d="M140 102 L212 70 L140 38 L68 70 Z" stroke="#FFFFFF" strokeWidth="1.8" fill="rgba(255,255,255,0.13)" strokeLinejoin="round" />
                {/* Vertical connector nodes */}
                <circle cx="140" cy="70" r="4" fill="#FFFFFF" />
                <circle cx="140" cy="100" r="3" fill="rgba(255,255,255,0.75)" />
                <circle cx="140" cy="130" r="3" fill="rgba(255,255,255,0.45)" />
                <line x1="140" y1="74" x2="140" y2="97" stroke="rgba(255,255,255,0.4)" strokeWidth="1" strokeDasharray="2 3" />
                <line x1="140" y1="103" x2="140" y2="127" stroke="rgba(255,255,255,0.3)" strokeWidth="1" strokeDasharray="2 3" />
                {/* Subtle orbital spark dots */}
                <circle cx="62" cy="58" r="2.5" fill="rgba(255,255,255,0.55)" />
                <circle cx="222" cy="158" r="2.5" fill="rgba(255,255,255,0.45)" />
                <circle cx="206" cy="48" r="2" fill="rgba(255,255,255,0.35)" />
              </svg>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* A. PRODUCT OVERVIEW                                      */}
        {/* ======================================================== */}
        <div data-section="overview">
          <Section id="overview" eyebrow="A. Product Overview" headline={d.tech.product_overview.headline} altBg flip>
            <p className="paragraph">{d.tech.product_overview.desc}</p>
            <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "1.4rem", margin: "2rem 0 1rem 0", color: "var(--text-dark)" }}>
              Core Target User Personas & Workflows
            </h3>
            <div className="grid-2">
              {d.tech.product_overview.users.map((u, i) => (
                <div key={i} style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)", borderRadius: "0", padding: "1.75rem" }}>
                  <div style={{ fontFamily: "var(--font-heading)", fontSize: "1.15rem", fontWeight: 700, color: "var(--text-dark)", marginBottom: "0.6rem" }}>
                    {u.persona}
                  </div>
                  <p style={{ fontSize: "1rem", color: "var(--text-body)", margin: 0, lineHeight: 1.65 }}>
                    {u.scenario}
                  </p>
                </div>
              ))}
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* B. ARCHITECTURE (Interactive 4-System Topology)          */}
        {/* ======================================================== */}
        <div data-section="architecture">
          <Section id="architecture" eyebrow="B. System Architecture" headline={d.tech.architecture.headline}>
            <p className="section-lead">
              A four-tier distributed microservice architecture executing client-side sovereign redaction, async FastAPI gateway routing, LangGraph state reasoning, and hybrid vector indexing.
            </p>

            {/* ENTERPRISE INTERACTIVE ARCHITECTURE EXPLORER */}
            <ArchitectureExplorer apiBase={ACCESS_CONFIG.apiBase} initialSystemId="chat" />

            <div className="arch-topology">
              {d.tech.architecture.layers.map((layer, i) => (
                <div key={i} className="arch-layer-card">
                  <div className="arch-layer-head">
                    <span className="arch-layer-icon">{layer.icon}</span>
                    <div>
                      <h4 className="arch-layer-title">{layer.label}</h4>
                      <span className="arch-layer-role">{layer.role}</span>
                    </div>
                  </div>
                  <ul className="arch-items">
                    {layer.items.map((item, j) => (
                      <li key={j}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* C. 5-PHASE DATA FLOW: Input → Processing → AI → Output → Feedback */}
        {/* ======================================================== */}
        <div data-section="data-flow">
          <Section id="data-flow" eyebrow="C. Data Flow Architecture" headline={d.tech.data_flow.headline} altBg flip>
            <p className="section-lead">
              A five-stage sequential pipeline guaranteeing sovereign data privacy, measured citation grounding (94.4% on the tracked benchmark), and verifiable statutory grounding before output delivery.
            </p>
            <div className="df-rail" aria-label="Pipeline stages">
              {d.tech.data_flow.phases.map((ph, i) => {
                const isFinal = i === d.tech.data_flow.phases.length - 1;
                return (
                  <React.Fragment key={i}>
                    <span className={`df-pill${isFinal ? " final" : ""}`}>
                      <span className="df-pill-num">0{i + 1}</span>
                      <span>{ph.tag}</span>
                    </span>
                    {!isFinal && <span className="df-arrow" aria-hidden="true">→</span>}
                  </React.Fragment>
                );
              })}
            </div>
            <div className="df-steps">
              {d.tech.data_flow.phases.map((ph, i) => {
                const Icon = [ShieldCheck, Cpu, Bot, Send, CheckCircle2][i] || ShieldCheck;
                const isFinal = i === d.tech.data_flow.phases.length - 1;
                return (
                  <div key={i} className={`df-step${isFinal ? " final" : ""}`}>
                    <div className="df-step-icon">
                      <Icon size={22} strokeWidth={isFinal ? 2.2 : 1.9} />
                    </div>
                    <div className="df-step-body">
                      <div className="df-step-meta">0{i + 1} · {ph.tag}</div>
                      <h4 className="df-step-title">{ph.title}</h4>
                      <p className="df-step-desc">{ph.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* D. FEATURE MATRIX                                        */}
        {/* ======================================================== */}
        <div data-section="features">
          <Section id="features" eyebrow="D. Feature Matrix" headline="Production Capabilities & Deployment Status">
            <div className="matrix-toolbar">
              <span style={{ fontSize: "0.85rem", color: "var(--text-body)" }}>
                Showing <strong>{filteredMatrix.length}</strong> system capabilities:
              </span>
              <div className="matrix-filters">
                {["ALL", "LIVE", "BETA", "PLANNED"].map((st) => (
                  <button
                    key={st}
                    className={`matrix-filter-btn ${matrixFilter === st ? "active" : ""}`}
                    onClick={() => setMatrixFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="matrix-table-wrap">
              <table className="matrix-table">
                <thead>
                  <tr>
                    <th>Capability Name</th>
                    <th>Status</th>
                    <th>Module Tier</th>
                    <th>Technical Notes & Coverage</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMatrix.map((f, i) => (
                    <tr key={i}>
                      <td><strong>{f.name}</strong></td>
                      <td>
                        <span className={`badge badge-${f.status.toLowerCase()}`}>{f.status}</span>
                      </td>
                      <td>
                        <span style={{ fontSize: "14px", color: "var(--text-dark)", fontWeight: 600 }}>{f.tier}</span>
                      </td>
                      <td style={{ color: "var(--text-body)", fontSize: "0.88rem" }}><More>{f.note}</More></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* E. TECH STACK                                            */}
        {/* ======================================================== */}
        <div data-section="tech-stack">
          <Section id="tech-stack" eyebrow="E. Technology Stack" headline="Tiered Production Infrastructure Breakdown" altBg flip>
            <div className="stack-grid">
              {d.tech.tech_stack.map((st, i) => {
                // Split by commas/semicolons outside parentheses so labels like "(asyncpg, statement_cache_size=0)" stay intact
                const chips = st.items
                  .split(/[,;](?![^(]*\))/)
                  .map((s) => s.trim())
                  .filter(Boolean);
                return (
                  <div key={i} className="stack-card">
                    <div className="stack-card-head">
                      <span className="stack-layer">{st.layer}</span>
                      <span className="stack-num">0{i + 1}</span>
                    </div>
                    <div className="stack-chips">
                      {chips.map((chip, j) => (
                        <span key={j} className="stack-chip">{chip}</span>
                      ))}
                    </div>
                    <More><p className="stack-desc">{st.desc}</p></More>
                  </div>
                );
              })}
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* F. API REFERENCE                                         */}
        {/* ======================================================== */}
        <div data-section="api-docs">
          <Section id="api-docs" eyebrow="F. API Reference & Explorer" headline="REST Endpoints & FastMCP Protocol Specification">
            <div className="api-explorer">
              {/* TELEMETRY / COVERAGE BANNER */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 0 0.75rem 0", background: "transparent", border: "none", marginBottom: "1rem", flexWrap: "wrap", gap: "0.75rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                  <span style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "50%", background: "var(--success)" }}></span>
                  <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-dark)" }}>
                    {filteredApiDocs.length} Core Documented Specification Endpoints
                  </span>
                  <span style={{ fontSize: "14px", color: "var(--text-body)", opacity: 0.85 }}>
                    • 135 Total FastAPI Microservice Routes Active
                  </span>
                </div>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "14px", background: "var(--bg-accent)", color: "var(--accent-clay)", padding: "0.2rem 0.55rem", borderRadius: "0", fontWeight: 800 }}>
                    OpenAPI 3.1 & Redoc
                  </span>
                  <span style={{ fontSize: "14px", background: "var(--bg-accent)", color: "var(--accent-clay)", padding: "0.2rem 0.55rem", borderRadius: "0", fontWeight: 800 }}>
                    FastMCP JSON-RPC 2.0
                  </span>
                </div>
              </div>

              <div className="api-filter-tabs">
                {["All", "Auth", "Chat", "Audit", "Enterprise", "Lawyer", "Payments", "Admin", "Platform", "MCP"].map((group) => (
                  <button
                    key={group}
                    className={`api-tab-btn ${apiFilter === group ? "active" : ""}`}
                    onClick={() => setApiFilter(group)}
                  >
                    {group}
                  </button>
                ))}
              </div>

              <div className="api-list">
                {filteredApiDocs.map((api, i) => (
                  <div key={i} className="api-item">
                    <div className="api-item-top">
                      <div className="api-path-wrap">
                        <span className="badge-method">{api.method}</span>
                        <span className="api-path">{api.path}</span>
                        <span className="badge-auth">{api.auth}</span>
                      </div>
                      <button
                        className="api-copy-btn"
                        onClick={() => handleCopyEndpoint(`${api.method} ${api.path}`)}
                      >
                        {copiedEndpoint === `${api.method} ${api.path}` ? "✓ Copied" : "Copy Endpoint"}
                      </button>
                    </div>
                    <p className="api-desc">{api.desc}</p>
                    <More>{api.payload && (
                      <div className="api-payload">
                        <span style={{ opacity: 0.6 }}>Sample Payload / Query: </span>
                        {api.payload}
                      </div>
                    )}</More>
                  </div>
                ))}
              </div>
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* G. DATA LAYER                                            */}
        {/* ======================================================== */}
        <div data-section="data-layer">
          <Section id="data-layer" eyebrow="G. Data & Privacy Layer" headline={d.tech.data_layer.headline} altBg side>
            {(() => {
              const DATA_ICONS: Record<string, React.ReactNode> = {
                "book-open":    <BookOpen className="sec-card-icon" />,
                "eye-off":      <EyeOff className="sec-card-icon" />,
                "layers":       <Layers className="sec-card-icon" />,
                "database":     <Database className="sec-card-icon" />,
                "lock":         <Lock className="sec-card-icon" />,
              };
              return (
                <ul className="security-layers">
                  {d.tech.data_layer.layers.map((layer, i) => (
                    <li key={i} className="sec-card">
                      <div className="sec-card-header">
                        <div className="sec-card-left">
                          {DATA_ICONS[layer.icon]}
                          <span className="sec-card-cat">{String(layer.num).padStart(2, "0")} · {layer.category}</span>
                        </div>
                        <span className="sec-card-layer">{layer.badge}</span>
                      </div>
                      <div className="sec-card-body">
                        <p className="sec-card-title">{layer.title}</p>
                        <p className="sec-card-desc">{layer.desc}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              );
            })()}
          </Section>
        </div>

        {/* ======================================================== */}
        {/* H. AI LAYER                                              */}
        {/* ======================================================== */}
        <div data-section="ai-layer">
          <Section id="ai-layer" eyebrow="H. AI & RAG Mechanics" headline={d.tech.ai_layer.headline} side flip>
            {(() => {
              const AI_ICONS: Record<string, React.ReactNode> = {
                "search":       <Search className="sec-card-icon" />,
                "workflow":     <Workflow className="sec-card-icon" />,
                "shield-check": <ShieldCheck className="sec-card-icon" />,
                "file-check":   <FileCheck className="sec-card-icon" />,
                "zap":          <Zap className="sec-card-icon" />,
              };
              return (
                <ul className="security-layers">
                  {d.tech.ai_layer.layers.map((layer, i) => (
                    <li key={i} className="sec-card">
                      <div className="sec-card-header">
                        <div className="sec-card-left">
                          {AI_ICONS[layer.icon]}
                          <span className="sec-card-cat">{String(layer.num).padStart(2, "0")} · {layer.category}</span>
                        </div>
                        <span className="sec-card-layer">{layer.badge}</span>
                      </div>
                      <div className="sec-card-body">
                        <p className="sec-card-title">{layer.title}</p>
                        <p className="sec-card-desc">{layer.desc}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              );
            })()}
          </Section>
        </div>

        {/* ======================================================== */}
        {/* I. PRODUCT ROADMAP                                       */}
        {/* ======================================================== */}
        <div data-section="roadmap">
          <Section id="roadmap" eyebrow="I. Product Roadmap" headline="Multi-Phase Engineering & Jurisdictional Milestones" altBg flip>
            <div className="roadmap-grid">
              {[
                { phase: "Short-Term", ...d.tech.roadmap.short },
                { phase: "Mid-Term", ...d.tech.roadmap.mid },
                { phase: "Long-Term", ...d.tech.roadmap.long },
              ].map((rm, i) => (
                <div key={i} className="roadmap-card">
                  <span className="roadmap-badge">{rm.phase}</span>
                  <h3 className="roadmap-title">{rm.label}</h3>
                  <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-dark)", marginBottom: "0.5rem" }}>
                    {rm.title}
                  </div>
                  <ul className="roadmap-items">
                    {rm.items.map((item, j) => (
                      <li key={j}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* J. PERFORMANCE & SCALABILITY                             */}
        {/* ======================================================== */}
        <div data-section="performance">
          <Section id="performance" eyebrow="J. Performance & Scalability" headline={d.tech.performance.headline}>
            <div className="grid-3">
              {d.tech.performance.metrics.map((m, i) => (
                <div key={i} className="benchmark-card">
                  <span className="bench-label">{m.label}</span>
                  <div className="bench-val">{m.value}</div>
                  <div className="bench-sub">{m.note}</div>
                </div>
              ))}
            </div>

            <div className="perf-opt-box" style={{ marginTop: "2rem", background: "var(--bg-surface)", border: "1px solid var(--border-color)", borderRadius: "0", padding: "1.75rem" }}>
              <h4 style={{ fontFamily: "var(--font-heading)", fontSize: "1.2rem", margin: "0 0 1rem 0", color: "var(--text-dark)" }}>
                Production Latency & Concurrency Optimization
              </h4>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {d.tech.performance.strategies.map((st, i) => (
                  <li key={i} style={{ fontSize: "0.92rem", color: "var(--text-body)", display: "flex", gap: "0.75rem", lineHeight: 1.55 }}>
                    <span style={{ color: "var(--accent-clay)", fontWeight: "bold" }}>✓</span>
                    {st}
                  </li>
                ))}
              </ul>
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* K. SECURITY & RBAC                                       */}
        {/* ======================================================== */}
        <div data-section="security">
          <Section id="security" eyebrow="K. Security & RBAC" headline={d.tech.security.headline} altBg flip>
            {(() => {
              const SEC_ICONS: Record<string, React.ReactNode> = {
                "key":          <KeyRound className="sec-card-icon" />,
                "users":        <Users className="sec-card-icon" />,
                "shield-check": <ShieldCheck className="sec-card-icon" />,
                "database":     <Database className="sec-card-icon" />,
                "fingerprint":  <Fingerprint className="sec-card-icon" />,
              };
              return (
                <ul className="security-layers">
                  {d.tech.security.layers.map((layer, i) => (
                    <li key={i} className="sec-card">
                      <div className="sec-card-header">
                        <div className="sec-card-left">
                          {SEC_ICONS[layer.icon]}
                          <span className="sec-card-cat">{String(layer.num).padStart(2,"0")} · {layer.category}</span>
                        </div>
                        <span className="sec-card-layer">LAYER {String(layer.num).padStart(2,"0")}</span>
                      </div>
                      <div className="sec-card-body">
                        <p className="sec-card-title">{layer.title}</p>
                        <p className="sec-card-desc">{layer.desc}</p>
                        {layer.extra?.type === "roles" && (
                          <div className="sec-roles">
                            {layer.extra.items.map((r, ri) => (
                              <span key={ri} className="sec-role-pill">{r}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              );
            })()}
          </Section>
        </div>

        {/* ======================================================== */}
        {/* L. ANALYTICS & KPIS                                      */}
        {/* ======================================================== */}
        <div data-section="analytics">
          <Section id="analytics" eyebrow="L. Analytics & Telemetry" headline={d.tech.analytics.headline}>
            <div className="grid-3">
              {d.tech.analytics.kpis.map((kpi, i) => {
                const liveVal =
                  kpi.label === "Active Test Users"
                    ? String(d.stats.total_users)
                    : kpi.label === "Contracts Audited"
                    ? String(d.stats.total_audits)
                    : kpi.value;
                return (
                  <div key={i} className="benchmark-card">
                    <span className="bench-label">{kpi.label}</span>
                    <div className="bench-val">{liveVal}</div>
                    <div className="bench-sub">{kpi.sub}</div>
                  </div>
                );
              })}
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* N. TEAM & CONTRIBUTORS (Linked to Section 12)             */}
        {/* ======================================================== */}
        <div data-section="contributors">
          <Section id="contributors" eyebrow="N. Team & Contributors" headline={d.tech.contributors.headline} altBg side flip>
            <p className="section-lead">{d.tech.contributors.summary}</p>
            <div className="governance-box" style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)", borderRadius: "0", padding: "1.75rem", marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
                <span style={{ fontSize: "0.85rem", fontWeight: 800, color: "var(--accent-clay)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Active Engineering Core & Code Governance
                </span>
                <a href="#team" className="jump-pill" style={{ margin: 0 }}>
                  Jump to Team Directory ↑
                </a>
              </div>
              <p style={{ fontSize: "0.95rem", color: "var(--text-body)", lineHeight: 1.6, margin: "0 0 1rem 0" }}>
                All source modifications, vector retrieval optimizations, and statutory embeddings are managed under strict peer reviews, signed CI/CD commits, and automated security regression test suites (202 backend tests, 73.8% gold benchmark pass rate).
              </p>
              <div style={{ fontFamily: "monospace", fontSize: "14px", background: "var(--bg-main)", padding: "0.75rem", borderRadius: "0", color: "var(--text-dark)" }}>
                {d.tech.contributors.branches}
              </div>
            </div>
          </Section>
        </div>

        {/* ======================================================== */}
        {/* O. CHANGELOG                                             */}
        {/* ======================================================== */}
        <div data-section="changelog">
          <Section id="changelog" eyebrow="O. Version History" headline="Continuous Deployment Changelog" flip>
            <div className="changelog-table-wrap">
              <table className="changelog-table">
                <thead>
                  <tr>
                    <th>Release</th>
                    <th>Release Date</th>
                    <th>Engineering Highlights</th>
                  </tr>
                </thead>
                <tbody>
                  {d.tech.changelog.map((entry, i) => (
                    <tr key={i}>
                      <td>
                        <span className="version-badge">{entry.v}</span>
                      </td>
                      <td style={{ color: "var(--text-body)", fontSize: "14px", fontWeight: 600 }}>{entry.date}</td>
                      <td style={{ color: "var(--text-body)", fontSize: "15px" }}><More>{entry.changes}</More></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        </div>
      </main>

      {/* 🔝 BACK TO TOP BUTTON */}
      {showBackToTop && (
        <button className="back-to-top" onClick={scrollToTop} title="Back to top">
          ↑
        </button>
      )}
    </div>
  );
}
