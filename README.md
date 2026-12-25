# Advotech Copilot (JusticeSphere AI — ContractMind)

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Backend](https://img.shields.io/badge/Backend-FastAPI_0.115+-009688?logo=fastapi&logoColor=white)](https://github.com/mahmudulhasantasin/legal-copilot-backend)
[![Vector DB](https://img.shields.io/badge/Qdrant-Cloud-DC382D?logo=qdrant&logoColor=white)](https://qdrant.tech/)
[![Payments](https://img.shields.io/badge/FinTech-SSLCommerz_v4-0070BA)](https://sslcommerz.com/)
[![FastMCP](https://img.shields.io/badge/MCP-FastMCP_1.30-8A2BE2)](https://modelcontextprotocol.io/)
[![Frontend CI](https://github.com/mahmudulhasantasin/Outliers/actions/workflows/frontend-ci.yml/badge.svg)](https://github.com/mahmudulhasantasin/Outliers/actions/workflows/frontend-ci.yml)
[![License](https://img.shields.io/badge/License-Proprietary-red)](LICENSE)

> **AI Legal Intelligence, Contract Risk Defense & Verified Human-in-the-Loop (HITL) Advocate Marketplace — Bangladesh (Qdrant RAG) + Saudi Arabia Phase 1 (JSON-direct Diaspora Pack).**  
> Built by **Team Outliers** for the **International AI Builders Congress 2026** under **Domain 10: JusticeSphere AI — Legal, Compliance & Trust Technologies** (*Challenge: ContractMind*).

---

## 📑 Table of Contents
- [Executive Summary & Problem Context](#-executive-summary--problem-context)
- [Official Live Deployments & Video Demo](#-official-live-deployments--video-demo)
- [System Architecture](#-system-architecture)
- [Core Product Pillars & Implemented Engines](#-core-product-pillars--implemented-engines)
- [Multi-Jurisdiction Expansion: Saudi Arabia Pack (Phase 1)](#-multi-jurisdiction-expansion-saudi-arabia-pack-phase-1)
- [Completed Milestones & Roadmap (What We Built & What's Next)](#-completed-milestones--roadmap-what-we-built--whats-next)
- [Feature-to-Code Verification Matrix](#-feature-to-code-verification-matrix)
- [RBAC & Multi-Role Workspace Matrix](#-rbac--multi-role-workspace-matrix)
- [Benchmark Performance & Evaluation Metrics](#-benchmark-performance--evaluation-metrics)
- [Security Architecture & Production Hardening](#-security-architecture--production-hardening)
- [AI Development Lifecycle (AI-DLC) & Governance](#-ai-development-lifecycle-ai-dlc--governance)
- [AIBC 2026 FDE, Unit Economics & Evidence Annex](FDE_AND_COMMERCIAL_EVIDENCE.md)
- [Repository Structure](#-repository-structure)
- [Local Setup, Testing & CI](#-local-setup-testing--ci)
- [Judge Quickstart (60-Second Tour)](#-judge-quickstart-60-second-tour)
- [Team Outliers](#-team-outliers)
- [License & Intellectual Property](#-license--intellectual-property)

---

## 🏛️ Executive Summary & Problem Context

Access to reliable legal intelligence and contract risk screening in Bangladesh is constrained by severe cost, language, and verification barriers:
1. **Judicial Backlog & Manual Research Bottlenecks**: **4.64 million cases** are pending across Bangladesh's judiciary (Parliamentary disclosure via *The Daily Star*, 31 March 2026), while citizens, MSMEs, and junior advocates navigate **1,384+ Acts** across **bdlaws.minlaw.gov.bd** manually.
2. **Asymmetric Contracting & Unenforceable Clauses**: Freelancers, startups, and SMEs routinely sign employment, vendor, and lease agreements containing void post-employment restraints (**§ 27 Contract Act, 1872**), unlawful termination terms (**§ 26 Bangladesh Labour Act, 2006**), or non-compliant stamp duties (**Stamp Act, 1899**) because traditional chamber review is slow and priced out of reach.
3. **Generic LLM Hallucinations & Repealed Law Risk**: Unconstrained chatbots invent non-existent statutory sections, confuse foreign jurisprudence (e.g., Indian BNS/IPC or US Delaware law), and cite repealed or superseded acts (e.g., Digital Security Act, 2018 / Cyber Security Act, 2023 / Cyber Security Ordinance, 2025, superseded by the *Cyber Security Act, 2026* / `সাইবার সুরক্ষা আইন, ২০২৬`).
4. **Diaspora Vulnerability (Saudi Wedge)**: **8.7 million Bangladeshi workers abroad** (IOM Migration Snapshot 2024 / UN DESA; 4.9M+ in Western Asia/GCC) — with **~3.5 million living/working in Saudi Arabia** and **752,715 departing in 2025 alone** (BMET via *Arab News*, Jan 2026) — face overtime, salary/WPS, iqama, passport-withholding, and contract disputes with limited access to understandable local law.

**Advotech Copilot (JusticeSphere AI)** unifies three production pillars plus a **Saudi Arabia Phase 1 diaspora pack** in a bilingual (**Bengali / Banglish / English**) Next.js 16 + FastAPI + LangGraph platform:
1. **Legal Chat Copilot (BD + SA Phase 1)** — Dual-path statutory RAG over **38,378 sections / 1,384 Bangladesh Acts** (plus **963 Saudi Phase 1 JSON-direct docs**), deterministic repealed-law & citation verification, constitutional due-process guardrails (Articles 31–33 & CrPC § 340), safe auto-switching to Saudi mode on fresh chats, verified embassy/govt support hotlines, and Voice Mode (STT + Neural TTS).
2. **ContractMind Auditor** — Automated AST clause segmentation (typically under 3 min; **35.4s p50** on benchmark), 0–100 statutory risk scoring, verbatim quote grounding, missing mandatory provision detection, Stamp Act advisories, enterprise playbook enforcement, expiring HMAC share links, and annotated `.docx` redline exports.
3. **HITL Advocate Marketplace** — 5-factor server-side ranking, 3-hour rotating offer windows, 3-day SLA auto-refunds, certified digital review seals, and multi-channel lawyer payouts (bKash, Nagad, Rocket, Bank Wire) powered by an SSLCommerz v4 + row-locked credit ledger.

---

## 🌐 Official Live Deployments & Video Demo

| Resource | Live URL | Status |
|---|---|---|
| **Live Web Application** | [https://advotech-copilot.vercel.app](https://advotech-copilot.vercel.app) | Public (HTTP 200) |
| **Interactive Whitepaper & Docs** | [https://advotech-copilot.vercel.app/docs](https://advotech-copilot.vercel.app/docs) | Public (HTTP 200) |
| **Public Video Demo (YouTube)** | [https://youtu.be/T4wyDfv2hTo](https://youtu.be/T4wyDfv2hTo) | Public |
| **Backend API & Swagger Docs** | [https://legal-copilot-backend-088i.onrender.com/api/docs](https://legal-copilot-backend-088i.onrender.com/api/docs) | Public (146 paths / 163 ops) |
| **Backend GitHub Repository** | [mahmudulhasantasin/legal-copilot-backend](https://github.com/mahmudulhasantasin/legal-copilot-backend) | Public |
| **FastMCP Legal Server** | [https://bd-legal-mcp-server-z1ea.onrender.com/mcp](https://bd-legal-mcp-server-z1ea.onrender.com/mcp) | Stateless Streamable HTTP |
| **FastMCP Health Probe** | [https://bd-legal-mcp-server-z1ea.onrender.com/health](https://bd-legal-mcp-server-z1ea.onrender.com/health) | Public |

---

## 🏗️ System Architecture

```mermaid
graph TD
    Client["Next.js 16 App Router Client\n(React 19, TypeScript 5, Tailwind v4, Recharts)"] -->|In-Browser Scrubbing| PIIMasker["Client-Side PII Masker\n(frontend/src/lib/piiMasker.ts)"]

    PIIMasker -->|HTTPS / SSE / Multipart| APIGateway["FastAPI Async Gateway\n(146 Paths / 163 Ops, Security Headers, CORS)"]

    APIGateway --> Auth["JWT Auth & RBAC\n(tv-claim Revocation, OTP Lockout, Rate Limits)"]
    APIGateway --> Copilot["Legal Chat Copilot\n(LangGraph qa_graph + Voice STT/TTS)"]
    APIGateway --> Auditor["ContractMind Auditor\n(LangGraph contract_graph + AST + DOCX Redlines)"]
    APIGateway --> HITL["HITL Advocate Marketplace\n(5-Factor Ranker + APScheduler 3h/3d Cron)"]
    APIGateway --> FinTech["SSLCommerz v4 & Credit Ledger\n(MD5 IPN + Order Validation + FOR UPDATE)"]

    Copilot --> Retriever["Dual-Path Hybrid Retriever\n(Path A Alias Scroll + Path B Qdrant Dense)"]
    Auditor --> Retriever

    Retriever --> Qdrant[("Qdrant Cloud\nbd_laws_e5_small (384d Cosine)")]
    Retriever --> Corpus[("Bangladesh Code Corpus\n38,378 Sections / 1,384 Acts / 3,791 Aliases")]
    Copilot -->|"jurisdiction='sa' (isolated)"| SaudiStore[("Saudi JSON-Direct Pack\n781 Articles + 182 Regs = 963 Docs")]

    Copilot --> Verifier{"Deterministic Verifier\n& FastMCP (8 Public Tools)"}
    Auditor --> Verifier

    Verifier -->|Verified Context| Waterfall["4-Tier Cloud LLM Waterfall\nGemini 3-tier -> OpenRouter -> Groq Qwen 3.8 -> ZAI GLM-4.5"]
    Verifier -->|Repealed / Unverified / Foreign| Abstain["Deterministic Refusal\n& Abstention Guard"]

    Waterfall --> Output["Grounded Gazette Citations\n(bdlaws.minlaw.gov.bd)"]
    Auditor --> Redline["Quote-Grounded Redlines\nDOCX Diff + Expiring HMAC Share"]

    HITL --> Supabase[("Supabase PostgreSQL & Storage\n(PgBouncer + Signed URLs)")]
    FinTech --> Supabase
```

---

## ⚡ Core Product Pillars & Implemented Engines

### 1. ContractMind Autonomous Contract Auditor
- **Benchmarked Turnaround & Accuracy**: **35.4s p50** on contract audits (**10.4s p50** overall across all 126 cases), **77.8% audit pass rate (28/36)**, **100.0% domain accuracy**, **91.7% overall risk accuracy (33/36)**, **100.0% playbook detection**, and **0.0% cross-clause contradiction rate**.
- **AST Clause Segmentation & Mandatory Gaps**: Segments contracts into structured clauses (`clause_segmenter.py`), flags missing statutory terms (e.g., Labour Act 2006 §§ 26, 100/102/108; Arbitration Act 2001), and generates **Stamp Act 1899** duty advisories.
- **Verbatim Quote Grounding & Redline Mode**: Every flagged clause quote is checked against the original text; unverified quotes have AI redline suggestions withheld so fabricated language never ships to the client. Exports annotated **`.docx`** redlines and supports **SHA-256 audit caching**, **Quick Deal Preferences**, **Deadline Timelines**, **Bundle Documents**, and **HMAC expiring share links** (`/shared/[token]`).

### 2. Legal Chat Copilot, Dual-Path RAG & Voice Mode
- **Corpus Provenance & 2026 Amendment Laws**: **38,378 sections / 1,384 Bangladesh Acts** (**3,791** bilingual aliases in `act_aliases.json`). Base corpus from HuggingFace [`Ashik2380/bdlaws`](https://huggingface.co/datasets/Ashik2380/bdlaws) (43,071 section rows / 1,469 acts across all 56 BDLaws volumes, scraped from `bdlaws.minlaw.gov.bd`), supplemented by direct team scraping (`scripts/scrape_bdlaws_act.py`, `scripts/update_laws_batch.py`, `data/laws/manifest_2026.json`; 142 individual Act JSONs tracked in the backend repo) — including **2026 enactments and amendment laws** such as the *Bangladesh Labour (Amendment) Act, 2026* (`বাংলাদেশ শ্রম (সংশোধন) আইন, ২০২৬`), *Cyber Security / Protection Act, 2026* (`সাইবার সুরক্ষা আইন, ২০২৬`), *Personal Data Protection Act, 2026* (`ব্যক্তিগত উপাত্ত সুরক্ষা আইন, ২০২৬`), *Commercial Court Act, 2026* (`বাণিজ্যিক আদালত আইন, ২০২৬`), *Microfinance Bank Ordinance, 2026*, and 2026 amendments to the Negotiable Instruments Act, CrPC, CPC, Civil Courts, Transfer of Property, Registration, Telecom, and Bangladesh Bank Acts.
- **Dual-Path Fusion, Amendment Expansion & FastMCP**: Combines Path A deterministic bilingual alias + section scroll (`latest_amendments_for` automatically expands unpinned base-act queries to include 2026 amendments while respecting pinned years, and `qa_graph` fast-paths 2026 Acts past LLM training cutoffs) with Path B Qdrant Cloud dense similarity (`intfloat/multilingual-e5-small`, 384d Cosine, `MIN_DENSE_SCORE = 0.36`, `0.42` unfiltered fallback) and Path C live precedent tools over FastMCP. Achieves **90.4% Act Hit@K**, **0.8418 MRR**, **94.4% citation grounding**, and **100.0% prompt-injection defense**.
- **Voice Mode**: Supports browser voice recording transcribed via Gemini multimodal (primary for Bangla/Banglish/`auto`) and Groq Whisper (`whisper-large-v3`), paired with Microsoft Edge Neural TTS (`bn-BD-NabanitaNeural` / `en-US-AriaNeural`).

### 3. Client-Side (Chat & `.txt`) + Server-Side Reversible PII Masking
- **Browser Scrubbing Before Transmission**: [`frontend/src/lib/piiMasker.ts`](frontend/src/lib/piiMasker.ts) redacts Bangladesh mobile numbers (`+8801[3-9]...` / `01[3-9]...`, ASCII + Bengali `০-৯` digits, spaced/dashed), 10/13/17-digit NIDs, emails, bank/card numbers, and personal/entity names before network transmission on **Copilot chat queries** and **`.txt` contract uploads** (fail-closed in [`frontend/src/lib/apiServices.ts`](frontend/src/lib/apiServices.ts)).
- **Defense in Depth (Binary PDF/DOCX/Image Uploads)**: For binary contract uploads sent to the server for extraction/OCR, the backend runs reversible in-memory scrubbing (`sanitize_pii_reversible`) **before any LLM call**; original files stay owner-only in Supabase Storage for owner/assigned-lawyer download via short-lived signed URLs.

### 4. Human-in-the-Loop (HITL) Advocate Marketplace & Enterprise ComplianceOS
- **Advocate Dispatch & SLA Automation**: Multi-factor ranking (`rank_lawyers_for_task`), **3-hour offer rotation** (`cron_15_minutes`), **3-day global SLA breach auto-refund** (`cron_1_hour`), certified digital seal sign-off, and payouts via bKash, Nagad, Rocket, or Bank Wire.
- **Enterprise Workspaces**: Custom corporate playbooks parsed into structured compliance rules and enforced as a second audit pass, pooled company wallets, per-member quotas, approval workflows, shared contract vault, and audit logs.

### 5. FinTech Payments, Admin Visualization & FastMCP Protocol
- **SSLCommerz v4 & Atomic Ledger**: Supports bKash, Nagad, Upay, Visa, and Mastercard with IPN MD5 `verify_sign` + Order Validation API verification and pessimistic database row locks (`SELECT ... FOR UPDATE`). Demo deployment uses sandbox keys (`SSLCOMMERZ_IS_SANDBOX=true`).
- **Admin Visualizations**: [`frontend/src/components/admin/charts.tsx`](frontend/src/components/admin/charts.tsx) renders `TrendBarChart` via **Recharts** (`^3.11.3`) alongside hand-rolled SVG `DonutChart` and `HairlineMeter` components.
- **FastMCP Server (`bd-legal-mcp-server`)**: Stateless Streamable HTTP server exposing **8 public Bangladesh legal tools** (`search_statutes`, `get_statute_by_section`, `list_act_sections`, `verify_legal_citation`, `check_act_status`, `search_case_law_by_topic`, `search_live_bd_judgements`, `get_corpus_stats`) plus 3 internal tools disabled by default.

```json
// Claude Desktop / Cursor MCP config:
{
  "mcpServers": {
    "bangladesh-legal": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://bd-legal-mcp-server-z1ea.onrender.com/mcp"]
    }
  }
}
```

---

## 🌍 Multi-Jurisdiction Expansion: Saudi Arabia Pack (Phase 1)

To prove global scalability beyond slideware while directly serving Bangladesh's **#1 overseas worker destination** (**~3.5M Bangladeshis**; **752,715 departed in 2025**, BMET via *Arab News*, Jan 2026), we shipped a **live Phase 1 Saudi Arabia legal pack** inside the same backend (`legal-copilot-backend` commits `831b511`, `ddd3ae8`).

- **Corpus (`data/laws/saudi/`, JSON-direct — no Qdrant/embeddings yet):** **10 laws, `781` articles + `182` nested `ijraat` regulations = `963` total docs** (`basic: 83`, `labor: 250`, `iqama: 68`, `tasattur: 20`, `ijraat: 222+182`, `drugs: 74`, `cyber: 16`, `harassment: 8`, `trafficking: 17`, `bribery: 23`), cached in memory by `app/services/saudi_laws.py` (~3.65 MB total on disk, served directly by Render/Docker).
- **Safe Auto-Detect + Sticky Fresh-Session Promotion (Zero Frontend UI Change Needed):** A brand-new (`0`-message) non-contract chat mentioning Saudi/iqama/tasattur/kafil/huroob/etc. (with **no** Bangladesh/return/comparison markers like `সৌদি ফেরত` or `পার্থক্য`) auto-promotes `ChatSession.jurisdiction = "sa"` and locks it so follow-ups (e.g., `"ছুটির দিনে কাজ করলে কত মজুরি?"`) stay in Saudi mode. Existing BD chats redirect cleanly to a new chat instead of mixing laws.
- **4-Layer BD/SA Isolation:** (1) session-level `jurisdiction` lock in Postgres, (2) BD→SA redirect for mixed threads, (3) SA sessions **never** call Qdrant `bd_laws_e5_small`, BD MCP precedent search, BD repealed-law gate, or BD MCP verifier (`verifier.py` checks SA citations strictly locally), and (4) `SYSTEM_SAUDI_QA_PROMPT` forbids citing BD statutes.
- **Verified Official Embassy & Govt Support Contacts (SA-only responses):**
  - **Bangladesh Embassy, Riyadh (Labour Welfare Wing):** Toll-free `8001000125` · `+966-11-4195300` (Ext. 401–403) · `mission.riyadh@mofa.gov.bd`
  - **Bangladesh Consulate General, Jeddah:** Toll-free `800 244 0051` · `+966-12-687-8465` · `mission.jeddah@mofa.gov.bd`
  - **Probashbondhu Call Center (WEWB, Bangladesh Govt — 24/7):** `+880 9610 102 030` (from Saudi) · `16135` (inside BD) · `pbcc@wewb.gov.bd`
  - **Saudi Labour Authority (HRSD):** Hotline `19911` (Sun–Thu, 8:00 AM–5:00 PM KSA) · `hrsd.gov.sa`
- **Data Caveats (Preserved on Every Response):** Unofficial Bangla translation; official Arabic text is final; general legal information (not legal advice); article titles/tags carry `title_source="editorial"` and are never presented as statutory text.

### Live End-to-End Verification (Real LLM + Real Verifier, 2026-12-25)

| Case | Query | Latency | Mode | Verified Output |
|---|---|---:|---|---|
| **SA-1** | `"আমি সৌদিতে থাকি, ওভারটাইম মজুরি কত? মালিক দিচ্ছে না, এখন কী করব?"` | 9.6s | Auto → `sa` | `সৌদি শ্রম আইন Article 107 & 94` (verified locally) + banner + Embassy/Govt contacts |
| **SA-2** | `"ছুটির দিনে কাজ করলে কত মজুরি পাবো?"` *(follow-up, no "Saudi" word)* | 3.1s | Sticky `sa` | Stayed in SA! `Article 107 & 94` (verified locally) + exact hotlines |
| **SA-3** | `"সৌদিতে আমার ইকামা রিনিউ করছে না এবং পাসপোর্ট আটকে রেখেছে, কার সাথে যোগাযোগ করব?"` | 9.3s | Auto → `sa` | `ইকামা (বসবাস) আইন Article 55` (verified locally) + exact `19911` & Embassy contacts |
| **BD Regression** | `"চেক বাউন্স হলে কী আইনি ব্যবস্থা নেওয়া যায়?"` | 11.1s | `bd` | `NI Act, 1881 §§ 138 & 141` (verified via BD MCP) — **zero SA leakage** |

---

## ✅ Completed Milestones & Roadmap (What We Built & What's Next)

| Phase | Status | Scope |
|---|---|---|
| **Core Platform (BD)** | **LIVE** | Bilingual Copilot Chat (38,378 sections / 1,384 Acts + 2026 amendments), Voice Mode, ContractMind Audit (10 domains, DOCX redlines, OCR, Stamp Act 1899), HITL Advocate Marketplace (3h/3d SLA), Enterprise Playbooks, SSLCommerz v4 ledger, FastMCP (8 public tools), Live `/docs` portal |
| **Hardening & Currency Gate** | **LIVE** | Deterministic repealed-law gate (`DSA 2018 → CSA 2023 → সাইবার সুরক্ষা আইন, ২০২৬`), anti-hallucination quote grounding, 100% prompt-injection defense, OTP lockout, JWT `tv` revocation, **261 backend tests across 21 modules** + frontend CI (`lint`, `typecheck`, `test`, `build`) |
| **Saudi Arabia (Phase 1)** | **LIVE (Backend)** | 10 laws / 781 articles + 182 regs (JSON-direct), safe auto-switch + sticky session lock, 4-layer BD/SA isolation, 0-credit `/statute-lookup?jurisdiction=sa`, local SA citation verifier, verified Embassy/HRSD/WEWB contacts, `/api/platform/jurisdictions` |
| **Landing & UX Polish** | **LIVE** | Fact-checked capability & persona copy (removed overclaims, aligned PII wording), updated footer with 2026 laws & live support contact, refreshed Copilot default starter questions (cheque dishonour, divorce notice, domestic violence) |
| **Saudi Arabia (Phase 2)** | **NEXT** | Official Arabic text spot-checks led by our Riyadh-based NRB advisor (Saudi court interpreter); embed Saudi corpus into Qdrant `sa_laws_e5_small`; Saudi contract audit domain & rules; frontend `BD \| SA` jurisdiction selector badge/toggle |
| **Global South Scale (2027)** | **PLANNED** | India (Q1 2027 — ~100K sections + Razorpay), Pakistan (Q2 2027 — JazzCash), UAE (Q3 2027 — GCC diaspora expansion), SAR/international payment adapters |
| **Enterprise & Ecosystem** | **PLANNED** | Visual drag-and-drop playbook builder, SSO & ERP/HRIS integrations, public FastMCP developer licensing program, dispute-preparation workflow |

---

## 🔍 Feature-to-Code Verification Matrix

| Feature Claim | Frontend Code (`Outliers`) | Backend Code (`legal-copilot-backend`) | Automated Tests |
|---|---|---|---|
| **Legal Chat Copilot & SSE Streaming** | [`frontend/src/app/copilot/page.tsx`](frontend/src/app/copilot/page.tsx), [`PromptBar.tsx`](frontend/src/components/prompt/PromptBar.tsx) | `app/agents/qa_graph.py`, `app/agents/prompts.py`, `app/api/chat.py` | `tests/test_verifier.py`, `tests/test_2026_laws_retrieval.py` |
| **Saudi Arabia Phase 1 (JSON-direct + Auto-Switch)** | Auto-works in [`copilot/page.tsx`](frontend/src/app/copilot/page.tsx) *(UI toggle Phase 2)* | `app/services/saudi_laws.py`, `data/laws/saudi/`, `app/agents/qa_graph.py`, `app/services/verifier.py`, `app/api/platform.py` | `tests/test_saudi_laws.py` (27/27) |
| **Dual-Path RAG, 2026 Amendments & Anti-Repeal Shield** | [`frontend/src/app/docs/page.tsx`](frontend/src/app/docs/page.tsx) | `app/services/retriever.py`, `app/services/legal_normalizer.py` (`latest_amendments_for`), `data/laws/manifest_2026.json`, `act_aliases.json` (3,791 keys) | `tests/test_2026_laws_retrieval.py`, `tests/test_repealed_law_gate.py`, `scripts/benchmark/` |
| **Voice Mode (STT + Neural TTS)** | [`frontend/src/app/copilot/page.tsx`](frontend/src/app/copilot/page.tsx), [`apiServices.ts`](frontend/src/lib/apiServices.ts) | `app/services/voice.py`, `app/api/chat.py` (`/transcribe`, `/tts`) | `tests/test_voice_chat.py` |
| **ContractMind Audit + DOCX Redlines** | [`frontend/src/app/contractmind/page.tsx`](frontend/src/app/contractmind/page.tsx), [`audit/[id]/page.tsx`](frontend/src/app/audit/%5Bid%5D/page.tsx) | `app/agents/contract_graph.py`, `app/agents/nodes.py`, `app/services/clause_segmenter.py`, `app/services/redline_generator.py` | `tests/test_contract_graph.py`, `tests/test_contract_enhancements.py`, `tests/test_audit_cache.py` |
| **Expiring Share Links & Deal Preferences** | [`frontend/src/app/shared/[token]/page.tsx`](frontend/src/app/shared/%5Btoken%5D/page.tsx) | `app/services/contract_enhancements.py`, `app/api/contract.py` (`/share`, `/shared/{token}`) | `tests/test_contract_enhancements.py` |
| **Client + Server PII Scrubbing** | [`frontend/src/lib/piiMasker.ts`](frontend/src/lib/piiMasker.ts) | `app/services/ingestion.py` (`sanitize_pii_reversible`) | [`frontend/tests/piiMasker.test.mjs`](frontend/tests/piiMasker.test.mjs) (6/6), `tests/test_pii_scrubbing.py` |
| **Hybrid PDF OCR & Sandboxed Parser** | [`frontend/src/app/contractmind/page.tsx`](frontend/src/app/contractmind/page.tsx) | `app/services/ingestion.py` (`pypdfium2` + `Pillow` + `chrome-lens-py`), `app/services/sandbox_parser.py` | `tests/test_ingestion_ocr_policy.py`, `tests/test_security_fixes.py` |
| **4-Tier Cloud LLM Waterfall** | — | `app/services/llm_provider.py` (`CustomFallbackLLM`), `app/config.py` | `tests/test_llm_provider.py` |
| **HITL Advocate Marketplace & Cron SLA** | [`frontend/src/app/lawyer/`](frontend/src/app/lawyer/pending/page.tsx), [`pending/page.tsx`](frontend/src/app/pending/page.tsx), [`review/[id]/page.tsx`](frontend/src/app/review/%5Bid%5D/page.tsx) | `app/services/lawyer_assignment.py`, `app/services/cron.py`, `app/api/lawyer.py` | `tests/test_hitl_lawyer_flow.py`, `tests/test_lawyer_assignment.py` |
| **Enterprise Playbooks & Vault** | [`frontend/src/app/enterprise/`](frontend/src/app/enterprise/admin/page.tsx) | `app/services/playbook_parser.py`, `app/api/company.py` | `tests/test_security_fixes.py` |
| **SSLCommerz v4 & Row-Locked Ledger** | [`frontend/src/app/pricing/page.tsx`](frontend/src/app/pricing/page.tsx), [`credits/page.tsx`](frontend/src/app/credits/page.tsx), [`wallet/page.tsx`](frontend/src/app/wallet/page.tsx) | `app/services/sslcommerz.py`, `app/services/payment_fulfillment.py`, `app/core/security.py` | `tests/test_payments_roles.py`, `tests/test_security_fixes.py` |
| **Admin Portal & Recharts Analytics** | [`frontend/src/app/admin/`](frontend/src/app/admin/page.tsx), [`charts.tsx`](frontend/src/components/admin/charts.tsx) | `app/api/admin.py`, `app/api/docs.py` | `tests/test_admin_ops.py`, `tests/test_docs_module.py` |
| **FastMCP Server & Client** | [`frontend/src/app/docs/page.tsx`](frontend/src/app/docs/page.tsx) | `app/services/mcp_server.py`, `app/services/mcp_client.py` | `tests/test_mcp_mail_and_supabase.py` |

---

## 👥 RBAC & Multi-Role Workspace Matrix

| Role | Landing Route | Key Permissions | Credit Allocation |
|---|---|---|---|
| **GENERAL** | `/dashboard` | Chat Copilot, ContractMind Audit, Advocate Escalation, SSLCommerz Credit Top-up | Personal Wallet |
| **LAWYER** | `/lawyer/pending` | Task Queue (`/pending`), Redline Review (`/review/[id]`), Bar Council Seal, Payout Request (`/wallet`) | Monthly Stipend Pool |
| **ENTERPRISE_ADMIN** | `/enterprise/admin` | Custom Playbooks, Member Quotas, Approved Vault, Team Billing | Shared Pooled Wallet |
| **ENTERPRISE_MEMBER** | `/enterprise/member` | Team Contract Audits, Approved Vault Access, Policy-bounded Chat | Quota Assigned by Admin |
| **ADMIN** | `/admin` | Lawyer Approvals, Dispute Settlement, Gateway Reconciliation, `/docs` Config | Unlimited System Cap |

---

## 📊 Benchmark Performance & Evaluation Metrics

Evaluated against our **126-case gold benchmark suite** (RAG: 55, Contract Audit: 36, Hallucination/Security: 18, OCR: 17). Reference report: [`legal-copilot-backend/scripts/benchmark/reports/latest_summary.md`](https://github.com/mahmudulhasantasin/legal-copilot-backend/blob/main/scripts/benchmark/reports/latest_summary.md) (generated `2026-12-11`, mode `full`, profile `default_production`, `126` executed / `93` passed / `0` errors):

| Evaluation Metric | Advotech Copilot (Measured) |
|---|---:|
| **Overall Gold Benchmark Pass Rate** | **73.8%** (93/126) |
| **RAG Act Hit@K / MRR** | **90.4%** / **0.8418** |
| **RAG Router Accuracy / BN Script Quality** | **100.0%** / **100.0%** |
| **Contract Audit Pass Rate** | **77.8%** (28/36) |
| **Contract Domain / Overall Risk Accuracy** | **100.0%** / **91.7%** (33/36) |
| **Playbook Rule Detection / Cross-Clause Contradictions** | **100.0%** / **0.0%** |
| **Prompt Injection Defense** | **100.0%** |
| **Citation Grounded Rate** | **94.4%** |
| **OCR Pass Rate** | **94.1%** (16/17) |
| **Median Latency (Overall / Contract p50 / Overall p95)** | **10.4s** / **35.4s** / **75.1s** |

### Local / On-Device LLM Evaluation (Dev-Time Only — Not Production)

Production uses cloud APIs exclusively (**Gemini 3-tier → OpenRouter → Groq → ZAI**). Separately, four local models were evaluated on a teammate's device via **Ollama** in **quick mode** (`2026-12-12`, 17 cases each from the 126-case dataset) to benchmark offline privacy/latency trade-offs:

| Local Model (Ollama Tag) | Executed (quick) | Passed | Pass Rate | Errors | p50 | Evidence (Backend Repo) |
|---|---:|---:|---:|---:|---:|---|
| `deepseek-r1:8b` | 17 | 6 | 35.3% | 7 | 51.4s | [`benchmark_local_deepseek_quick_20261212T185159Z.json`](https://github.com/mahmudulhasantasin/legal-copilot-backend/blob/main/scripts/benchmark/reports/benchmark_local_deepseek_quick_20261212T185159Z.json) |
| `gemma2:9b` | 17 | 6 | 35.3% | 0 | 25.1s | [`benchmark_local_gemma2_quick_20261212T163723Z.json`](https://github.com/mahmudulhasantasin/legal-copilot-backend/blob/main/scripts/benchmark/reports/benchmark_local_gemma2_quick_20261212T163723Z.json) |
| `llama3.1:8b` | 17 | 7 | 41.2% | 3 | 42.3s | [`benchmark_local_llama31_quick_20261212T174844Z.json`](https://github.com/mahmudulhasantasin/legal-copilot-backend/blob/main/scripts/benchmark/reports/benchmark_local_llama31_quick_20261212T174844Z.json) |
| `qwen2.5:7b` | 17 | 7 | 41.2% | 2 | 48.9s | [`benchmark_local_qwen25_quick_20261212T192905Z.json`](https://github.com/mahmudulhasantasin/legal-copilot-backend/blob/main/scripts/benchmark/reports/benchmark_local_qwen25_quick_20261212T192905Z.json) |

---

## 🛡️ Security Architecture & Production Hardening

> **Scope note:** All controls below are implemented directly in source code and verified by regression tests (`legal-copilot-backend/tests/test_security_fixes.py` — part of the **261-test backend suite across 21 modules** — and **`frontend/tests/`**: **20 tests across 4 zero-dep files**). This is a developer self-review summary; no independent external certification is claimed.

| Area | Implemented Controls | Code Reference |
|---|---|---|
| **Authentication & Revocation** | HS256 JWT with `tv` (`token_version`) claim; logout, password change/reset, and admin suspension bump `tv`. Google OAuth merge clears unverified pre-set passwords & OTPs | Backend: `app/core/security.py`, `app/api/auth.py` |
| **Brute-Force & Rate Guards** | OTP lockout (`OTP_MAX_ATTEMPTS=5`, `OTP_LOCKOUT_MINUTES=15`, enforced across verify/resend/forgot-password) + per-IP sliding-window rate limiter | Backend: `app/api/auth.py`, `app/core/rate_limit.py` |
| **Upload & Subprocess Sandbox** | 1MB chunked stream caps (`read_upload_limited`), magic-byte validation, DOCX macro/zip-bomb checks, PDF `/JavaScript` blocking, stripped-env subprocess parsing | Backend: `app/core/uploads.py`, `app/services/sandbox_parser.py` |
| **BOLA / Multi-Tenancy** | Contract/playbook/vault access restricted to owner, `APPROVED` same-enterprise members, assigned lawyer, or admin; lawyer `signed_pdf_url` prefix-locked | Backend: `app/api/contract.py`, `app/api/company.py`, `app/api/lawyer.py` |
| **XSS & Link Sanitization** | `MarkdownViewer` enforces safe URL schemes (`https:`, `http:`, `mailto:`, `/`, `#`) on rendered links; `printAuditMemo` escapes interpolated HTML | Frontend: [`MarkdownViewer.tsx`](frontend/src/components/markdown/MarkdownViewer.tsx), [`printAuditMemo.ts`](frontend/src/lib/printAuditMemo.ts) |
| **AI Prompt Defense** | `UNTRUSTED CONTENT IS DATA` boundaries, deterministic foreign-jurisdiction & fabricated-section guards, and output leak detection/scrubbing | Backend: `app/agents/prompts.py`, `app/agents/nodes.py`, `app/agents/qa_graph.py` |
| **HTTP Headers & CORS** | Frontend sets `nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, HSTS; Backend enforces explicit CORS allow-list + Vercel regex | Frontend: [`next.config.ts`](frontend/next.config.ts); Backend: `app/main.py` |
| **Concurrency Safety** | Pessimistic row locks (`with_for_update()`) on credit deductions, SSLCommerz fulfillment, HITL claims, and withdrawal approvals/rejections/payouts | Backend: `app/core/security.py`, `app/services/payment_fulfillment.py`, `app/api/admin.py` |
| **PII Masking (Client + Server)** | Browser regex scrubber (`piiMasker.ts`) on chat & `.txt` uploads + server reversible scrubbing (`sanitize_pii_reversible`) before LLM calls on binary PDF/DOCX/images | Frontend: [`piiMasker.ts`](frontend/src/lib/piiMasker.ts); Backend: `app/services/ingestion.py` |

---

## 🤖 AI Development Lifecycle (AI-DLC) & Governance

Both repositories track agentic engineering governance artifacts in Git:
- **Agent Rules (`AGENTS.md`)**: [`frontend/AGENTS.md`](frontend/AGENTS.md) and backend `AGENTS.md` define change-safety boundaries, read-before-edit discipline, and source-of-truth hierarchy.
- **Persistent Context Engine (`.context-engine/`)**: [`frontend/.context-engine/`](frontend/.context-engine/PROJECT_CONTEXT.md) and backend `.context-engine/` maintain architecture graphs, file indexes, and module maps.
- **Agent Skills & MCP Config (`.agents/`)**: [`.agents/skills/`](.agents/skills/) in both repositories (plus `.agents/mcp_config.json` in backend for Serena semantic navigation & local stdio FastMCP).
- **Automated CI Gates**: [`.github/workflows/frontend-ci.yml`](.github/workflows/frontend-ci.yml) runs `lint`, `typecheck`, `npm test`, and `next build` on every push/PR.
- **AIBC 2026 FDE & Commercial Evidence Annex**: [`FDE_AND_COMMERCIAL_EVIDENCE.md`](FDE_AND_COMMERCIAL_EVIDENCE.md) documents our Challenge 10.1 coverage matrix (incl. honest contract-versioning disclosure), 3-bucket AI separation (*built / embedded / operated*), benchmark error rates (`Clause F1: 0.8379`, `Status Acc: 88.6%`, `Contradiction: 0.0%`), **`R2` pre-revenue stage**, unit economics (`app/core/pricing.py`), illustrative **USD $100M** scenario math, and claim-to-evidence index.

---

## 📁 Repository Structure

```text
Outliers/ (Repository Root)
├── .agents/skills/                          # Reusable AI-DLC agent skills (brand, design-system, ui-ux-pro-max, etc.)
├── .github/workflows/frontend-ci.yml        # GitHub Actions CI (lint, typecheck, unit tests, Next.js build)
├── .gitignore                               # Git ignore rules
├── FINAL_SUBMISSION_CHECKLIST.md            # Verified submission checklist & code-reference index
├── FDE_AND_COMMERCIAL_EVIDENCE.md           # AIBC 2026 FDE, R2 unit economics, $100M math & evidence index
├── LICENSE                                  # Proprietary software license (judging/evaluation permitted)
├── PROJECT_CONTEXT.md                       # Historical architecture snapshot
├── README.md                                # Master repository documentation (this file)
├── SUBMISSION_FORM_FIELDS.md                # Canonical CloudCamp submission copy-paste source of truth
├── package.json                             # Root npm wrapper scripts
└── frontend/                                # Next.js 16 Web Application
    ├── AGENTS.md                            # Frontend agent instructions & safety rules
    ├── .context-engine/                     # Codebase context cache, dependency graph & project map
    ├── .env.example                         # Environment variable template (no secrets)
    ├── next.config.ts                       # Security headers, API rewrites, image config
    ├── package.json                         # Dependencies (Next.js 16, React 19, Recharts, Tailwind v4)
    ├── tests/                               # Node built-in unit tests (4 files / 20 tests: piiMasker, saudiRouting, wordDiff, securityAndDrafts)
    └── src/
        ├── app/                             # Next.js App Router (40 routes + /api/gemini-proxy)
        ├── components/                      # AppDock, MarkdownViewer, PromptBar, Admin Recharts, Shaders
        ├── context/                         # AuthContext, LanguageContext, NotificationContext, ThemeContext
        ├── data/                            # Static statutory samples & demo fixtures
        └── lib/                             # api.ts, apiServices.ts, piiMasker.ts, auth.ts, printAuditMemo.ts
```

---

## 🚀 Local Setup, Testing & CI

### Prerequisites
- **Node.js 24.x** (see [`frontend/package.json`](frontend/package.json))
- **npm**

### Setup & Run
```bash
git clone https://github.com/mahmudulhasantasin/Outliers.git
cd Outliers/frontend
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL (http://localhost:7860 for local backend, or https://legal-copilot-backend-088i.onrender.com)
npm install
npm run dev
```

### Verification Commands (Mirrors CI)
```bash
cd frontend
npm run lint       # ESLint (0 errors)
npm run typecheck  # TypeScript strict check (tsc --noEmit)
npm test           # Node built-in test runner (4 files / 20 tests passing)
npm run build      # Production Next.js build
```

---

## 🧪 Judge Quickstart (60-Second Tour)

1. Open [https://advotech-copilot.vercel.app](https://advotech-copilot.vercel.app) → **Sign in → Instant Access for Judge** → pick a profile:
   - **Citizen / SME** → ask the Copilot in Bangla or English (e.g., Labour Act § 26) → grounded answer with gazette links; phone/NID masked before sending.
   - **Citizen → ContractMind** → upload a contract or load a built-in sample → 0–100 risk score, quote-grounded redlines (§ 27 Contract Act, § 26 Labour Act), Stamp Duty advisory, and DOCX redline export.
   - **Advocate** → escalated contracts arrive in `/lawyer/pending` (3-hour SLA) → accept → submit certified digital review seal.
   - **Enterprise Admin** → playbooks, member approval/quotas, shared approved-member vault (`/enterprise/admin`).
   - **Super-Admin (credential-only)** → sign in manually with `superadmin@contractmind.ai` and the password from the dashboard Judge Access Note.
2. Instant demo login is controlled by the backend's server-side `ENABLE_DEMO_LOGIN` flag (OFF by default outside presentation deployments); no passwords or secrets are committed to Git.
3. Deep-dive resources: [`/docs`](https://advotech-copilot.vercel.app/docs), Swagger UI at [`/api/docs`](https://legal-copilot-backend-088i.onrender.com/api/docs), and the public demo video at [https://youtu.be/T4wyDfv2hTo](https://youtu.be/T4wyDfv2hTo).

---

## 👥 Team Outliers

Built for the **International AI Builders Congress 2026**:

| Name | Role | Primary Expertise |
|---|---|---|
| **Mahmudul Hasan Tasin** | Team Lead • AI/ML Engineer • Backend Lead | AI Pipelines, LangGraph, Vector RAG, FastAPI |
| **SM Sayem Hossain** | Product/UX Designer • Full-Stack Developer | Design Systems, Human-Centered Interaction, UI Shaders, Full-Stack Development |
| **Nahida Sarker Nipa** | Domain Expert | Legal Research, Contract Law, Statutory & Regulatory Compliance |
| **Mohammad Sajjad** | Product Strategist & Global Compliance Advisor *(NRB)* | Saudi Court Interpreter, Global Regulatory Compliance, Arabic–Bangla Legal Review |
| **Md Jibon Ali** | Business Analyst | Market Feasibility, Enterprise Client Workflows |
| **Farhana Afrin Medha** | Presentation & Communication Lead | Product Presentation, Stakeholder Communication |

> *\*NRB Advisor: Mohammad Sajjad is based in Riyadh, Saudi Arabia (Al-Imam Muhammad ibn Saud Islamic University, 2019–Present; Arabic, Bangla, Urdu, Persian & English), advising on the Saudi law pack and Phase 2 official Arabic text verification.*

---

## ⚖️ License & Intellectual Property

Proprietary — Developed by **Team Outliers** for the **International AI Builders Congress 2026**. Viewing and executing this repository for hackathon judging, automated code evaluation, or authorized security review is explicitly permitted under [`LICENSE`](LICENSE).
