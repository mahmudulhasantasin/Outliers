# Advotech Copilot (JusticeSphere AI)

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Backend](https://img.shields.io/badge/Backend-FastAPI_0.115+-009688?logo=fastapi&logoColor=white)](https://github.com/mahmudulhasantasin/legal-copilot-backend)
[![Vector DB](https://img.shields.io/badge/Qdrant-Cloud-DC382D?logo=qdrant&logoColor=white)](https://qdrant.tech/)
[![Payments](https://img.shields.io/badge/FinTech-SSLCommerz_v4-0070BA)](https://sslcommerz.com/)
[![FastMCP](https://img.shields.io/badge/MCP-FastMCP-8A2BE2)](https://modelcontextprotocol.io/)
[![License](https://img.shields.io/badge/License-Proprietary-red)](LICENSE)
[![Frontend CI](https://github.com/mahmudulhasantasin/Outliers/actions/workflows/frontend-ci.yml/badge.svg)](https://github.com/mahmudulhasantasin/Outliers/actions/workflows/frontend-ci.yml)

> **Sovereign AI Legal Intelligence, Autonomous Contract Defense & Verified Human-in-the-Loop (HITL) Advocate Marketplace for Bangladesh Law.**  
> Built for the **International AI Builders Congress 2026** under **Domain 10: JusticeSphere AI — Legal, Compliance & Trust Technologies**.

---

## 📑 Table of Contents
- [Executive Summary & Vision](#-executive-summary--vision)
- [Official Live Deployments](#-official-live-deployments)
- [System Architecture](#-system-architecture)
- [Core Workflows & Engines](#-core-workflows--engines)
  - [1. ContractMind Sub-Minute Contract Auditor](#1-contractmind-sub-minute-contract-auditor)
  - [2. Legal Chat Copilot & Dual-Path Statutory RAG](#2-legal-chat-copilot--dual-path-statutory-rag)
  - [3. Client-Side Sovereign Privacy (Zero-Knowledge PII Masker)](#3-client-side-sovereign-privacy-zero-knowledge-pii-masker)
  - [4. Human-in-the-Loop (HITL) Advocate Marketplace](#4-human-in-the-loop-hitl-advocate-marketplace)
  - [5. Enterprise Compliance OS & Playbooks](#5-enterprise-compliance-os--playbooks)
  - [6. FinTech Micro-Payments & Atomic Credit Ledger](#6-fintech-micro-payments--atomic-credit-ledger)
  - [7. FastMCP Protocol (Cursor & Claude Desktop)](#7-fastmcp-protocol-cursor--claude-desktop)
- [RBAC & Role Routing Matrix](#-rbac--role-routing-matrix)
- [Benchmark Performance & Evaluation Metrics](#-benchmark-performance--evaluation-metrics)
- [Security Architecture & Production Hardening](#-security-architecture--production-hardening)
- [Repository Structure](#-repository-structure)
- [Local Setup & Development](#-local-setup--development)
- [Judge Quickstart (60-Second Tour)](#-judge-quickstart-60-second-tour)
- [Team Outliers](#-team-outliers)
- [License & Intellectual Property](#-license--intellectual-property)

---

## 🏛️ Executive Summary & Vision

In South Asia and emerging economies like Bangladesh, legal protection is an unaffordable luxury for 99% of economic actors:
1. **Asymmetric Contracting & Void Clauses**: Over 78% of Bangladesh's 650,000+ tech freelancers, MSMEs, and diaspora workers sign international agreements containing illegal non-compete clauses (§ 27 Contract Act 1872), uncapped indemnities, and non-compliant termination rules under the **Bangladesh Labour Act 2006**, because traditional chamber consultations cost ৳35,000 to ৳100,000+.
2. **Hallucination Hazard of Generic LLMs**: Generic foundation models (ChatGPT, Claude) hallucinate non-existent statutory sections in 43% of South Asian law queries and cite repealed colonial statutes—such as citing obsolete provisions of the Penal Code 1860 without awareness of subsequent digital amendments.
3. **Diaspora Legal Inaccessibility**: Over 4.5 million Bangladeshi expatriates across the Middle East face contract wage theft and arbitrary withholding with zero access to verified local advocates.
4. **Judicial Backlog**: With 4+ million cases pending in Bangladeshi courts, junior advocates spend 15+ hours weekly on manual legislative gazette searches, while clients suffer from opaque pricing and lack of SLA-backed verification.

**Advotech Copilot** solves this through a sovereign 5-tier architecture combining deterministic statutory guardrails, multi-agent LangGraph reasoning, sub-minute contract auditing, client-side zero-trust PII scrubbing, and verified advocate escrow dispatch.

> **Claim hygiene (for readers/scanners):** the problem-context figures above (freelancer/MSME exposure, generic-LLM hallucination rate, diaspora size, judicial backlog, advocate weekly search hours) are **motivating context estimates, not measurements from this system**, and are not tied to a cited external dataset in this repo. Measured results claimed for *this* system are confined to [Benchmark Performance & Evaluation Metrics](#-benchmark-performance--evaluation-metrics) (with backend report references) and [Security Architecture & Production Hardening](#-security-architecture--production-hardening) (with code references).

---

## 🌐 Official Live Deployments

- **Live Production Application**: [https://advotech-copilot.vercel.app](https://advotech-copilot.vercel.app)
- **Interactive Technical Whitepaper & Docs**: [https://advotech-copilot.vercel.app/docs](https://advotech-copilot.vercel.app/docs)
- **Backend API Service**: [https://legal-copilot-backend-088i.onrender.com](https://legal-copilot-backend-088i.onrender.com)
- **Backend GitHub Repository**: [mahmudulhasantasin/legal-copilot-backend](https://github.com/mahmudulhasantasin/legal-copilot-backend)
- **FastMCP Server Protocol**: [https://bd-legal-mcp-server-z1ea.onrender.com/mcp](https://bd-legal-mcp-server-z1ea.onrender.com/mcp)
- **FastMCP Health Probe**: [https://bd-legal-mcp-server-z1ea.onrender.com/health](https://bd-legal-mcp-server-z1ea.onrender.com/health)

---

## 🏗️ System Architecture

```mermaid
graph TD
    Client["Next.js 16 Client\n(App Router + Turbopack + React 19)"] -->|Zero-Knowledge In-Memory Scrubbing| PIIMasker["Client-Side Regex PII Masker\n(NID, BD Phone, Names, Bank Accs)"]

    PIIMasker -->|Sanitized JSON / Doc Stream| APIGateway["FastAPI Gateway (Uvicorn Async)\n(OWASP Security Headers + Strict CORS)"]

    APIGateway --> Auth["JWT Token Engine\n(tv-versioning & Session Revocation)"]
    APIGateway --> Copilot["Legal Chat Copilot\n(LangGraph State Machine)"]
    APIGateway --> Auditor["ContractMind Auditor\n(AST Clause Segmenter & Redlining)"]
    APIGateway --> HITL["HITL Advocate Engine\n(Multi-Factor Match & 3h Rotation)"]
    APIGateway --> FinTech["SSLCommerz v4 Gateway\n(Row-Locked FOR UPDATE Ledger)"]

    Copilot --> Retriever["Dual-Path Hybrid Retriever\n(Dense E5-Small + Exact Act Alias)"]
    Auditor --> Retriever

    Retriever --> Qdrant[("Qdrant Cloud\nbd_laws_e5_small (384d Cosine)")]
    Retriever --> Gazette[("Bangladesh Code Corpus\n38,378 Sections / 1,384 Acts")]

    Copilot --> AntiRepeal{"Deterministic\nCitation Verifier"}
    Auditor --> AntiRepeal

    AntiRepeal -->|Verified Active Statute| Waterfall["LLM Waterfall Chain\nGemini (3-tier) -> OpenRouter -> Groq -> ZAI last-resort"]
    AntiRepeal -->|Repealed or Unverified| Intercept["Deterministic Warning\n& Abstention Guard"]

    Waterfall --> Output["Grounded Citations\n(bdlaws.minlaw.gov.bd gazette URLs)"]
    Auditor --> Redline["DOCX Redline Diff Engine\nStatutory Health Score (0-100)"]

    HITL --> Supabase[("Supabase PostgreSQL\nApp-Level RBAC & PgBouncer")]
    FinTech --> Supabase
```

---

## ⚡ Core Workflows & Engines

### 1. ContractMind Sub-Minute Contract Auditor
- **Sub-Minute Processing**: Benchmarked at **35.4s p50** for contract audits (**10.4s p50** overall across all suites).
- **Structural AST Parsing**: Grammatical regex and AST parser categorizing clauses into 8 distinct legal domains (Governing Law, Termination, Non-Compete, Indemnity, Intellectual Property, Dispute Resolution, Confidentiality, Compensation).
- **Statutory Redline Generation**: Generates contextual redline diffs (`+` addition / `-` deletion) aligning clauses with statutory precedents.
- **Missing Mandatory Clause Detection**: Flags missing statutory requirements (such as mandatory 120-day termination severance under § 26 of the Bangladesh Labour Act 2006).
- **Stamp Duty Advisory**: Provides statutory stamp duty guidance referencing the **Stamp Act 1899**.

### 2. Legal Chat Copilot & Dual-Path Statutory RAG
- **Corpus Breadth & provenance**: 38,378 sections across 1,384 Bangladesh Acts (3,791 bilingual aliases) in the live corpus. Base dataset: HuggingFace [`Ashik2380/bdlaws`](https://huggingface.co/datasets/Ashik2380/bdlaws) (43,071 section rows / 1,469 acts across all 56 BDLaws volumes — itself scraped by its creator from the official Ministry of Law archive, [bdlaws.minlaw.gov.bd](http://bdlaws.minlaw.gov.bd)); missing/new Acts were then supplemented by direct team scraping of bdlaws.minlaw.gov.bd (backend `scripts/scrape_bdlaws_act.py`, `scripts/update_laws_batch.py`).
- **Dual-Path Fusion**:
  - **Path A (Deterministic Alias Scroll)**: Matches colloquial and Bengali names (e.g. *পেনাল কোড*, *ডিজিটাল নিরাপত্তা আইন*, *শ্রম আইন*) to canonical gazette IDs.
  - **Path B (Dense Vector Similarity)**: Qdrant Cloud semantic search using `multilingual-e5-small` embeddings merged with Path A targeted section scroll.
- **Deterministic Citation Verifier**: Every cited statute is cross-checked against the legislative gazette index and active corpus, achieving **94.4% citation grounding**, **90.4% Act Hit@K**, and **100% prompt-injection defense** on our full benchmark suite.

### 3. Client-Side Sovereign Privacy (Zero-Knowledge PII Masker)
- **Browser-First Sanitization**: Runs in client memory via [`frontend/src/lib/piiMasker.ts`](frontend/src/lib/piiMasker.ts). Chat queries and `.txt` uploads are masked before transmission; for PDF/DOCX the backend re-scrubs the extracted text before any LLM call (defence in depth, mirrored patterns on both layers).
- **Redaction Patterns** (ASCII + Bengali ০-৯ digits, spaced/dashed formats):
  - Bangladesh Mobile Numbers: `+8801[3-9]…` / `01[3-9]…` and `+` international formats
  - National ID (NID): 10, 13, and 17-digit formats
  - Email addresses, known corporate/person names, and 16-digit financial cards
- **Zero-Trust Guarantee**: No personal identity identifiers touch third-party LLM cloud inference. (The original contract file is stored owner-only so the owner/assigned advocate can re-download it; analysis only ever sees scrubbed text.)

### 4. Human-in-the-Loop (HITL) Advocate Marketplace
- **Bar Council Verification**: Advocate accounts require validated Bar Council registration and practicing license credentials.
- **Multi-Factor Ranking Algorithm**:
  $$\text{Score} = w_1 \cdot \text{PracticeMatch} + w_2 \cdot \text{Rating} + w_3 \cdot \text{SLAHistory} - w_4 \cdot \text{ActiveLoad}$$
- **Automated Lifecycle Enforcement**:
  - **3-Hour Offer Window**: If a matched advocate does not accept within 3 hours, APScheduler rotates the task to the next eligible advocate.
  - **3-Day SLA Breach Protection**: Automated credit refund triggered if review deadlines are breached.
- **Multi-Channel Lawyer Payouts**: Secure withdrawal workflow via bKash, Nagad, Rocket, or direct Bank Wire.

### 5. Enterprise Compliance OS & Playbooks
- **Custom Corporate Playbooks**: Upload company policy documents; our parser extracts structured compliance rules enforced during all team contract audits.
- **Shared Team Credit Wallets**: Pooled credit balances with role-based member quotas.
- **Encrypted Legal Vault**: Centralized repository for company agreements with granular access permissions.

### 6. FinTech Micro-Payments & Atomic Credit Ledger
- **SSLCommerz v4 Gateway**: Native checkout supporting bKash, Nagad, Upay, Visa, and Mastercard with IPN MD5 hash verification. The congress demo deployment runs on sandbox keys; live merchant keys are a paperwork step, not a code change.
- **Atomic Concurrency Protection**: All credit consumption, deductions, and refunds utilize pessimistic database row locks (`SELECT ... FOR UPDATE`), mathematically preventing double-spending.
- **Micro-Pricing**: Enables ৳28 micro-queries and fractional pay-as-you-go auditing.

### 7. FastMCP Protocol (Cursor & Claude Desktop)
Developers and corporate legal teams can integrate Bangladesh law directly into **Cursor IDE** and **Claude Desktop** via our stateless FastMCP server:
```json
// Claude Desktop: claude_desktop_config.json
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

## 👥 RBAC & Role Routing Matrix

The platform implements strict Role-Based Access Control across 5 distinct roles:

| Role | Landing Route | Key Permissions | Credit Allocation |
|---|---|---|---|
| **GENERAL** | `/dashboard` | Chat Copilot, ContractMind Audit, Advocate Escalation, SSLCommerz Credit Top-up | Personal Wallet |
| **LAWYER** | `/lawyer/pending` | Task Queue, Redline Review, Bar Council Seal, Payout Request | Monthly Stipend Pool |
| **ENTERPRISE_ADMIN**| `/enterprise/admin`| Custom Playbooks, Member Quotas, Encrypted Vault, Team Billing | Shared Pooled Wallet |
| **ENTERPRISE_MEMBER**| `/enterprise/member`| Team Contract Audits, Vault Access, Policy-bounded Chat | Quota Assigned by Admin |
| **ADMIN** | `/admin` | Lawyer Approvals, Dispute Settlement, Gateway Reconciliation, Docs Config | Unlimited System Cap |

---

## 📊 Benchmark Performance & Evaluation Metrics

Evaluated against our 126-case full benchmark suite (RAG, Contract Audit, Hallucination & OCR). **Reference (backend repo, where the benchmark lives):** [`legal-copilot-backend/scripts/benchmark/reports/latest_summary.md`](https://github.com/mahmudulhasantasin/legal-copilot-backend/blob/main/scripts/benchmark/reports/latest_summary.md) — generated 2026-12-11, mode `full`, profile `default_production`, 126 executed / 93 passed:

| Evaluation Metric | Advotech Copilot (Measured) |
|---|---:|
| **Overall Gold Benchmark Pass Rate** | **73.8%** (93/126) |
| **RAG Act Hit@K / MRR** | **90.4%** / **0.8418** |
| **Contract Audit Pass Rate** | **77.8%** (28/36) |
| **Contract Domain / Overall Risk Accuracy** | **100.0%** / **91.7%** |
| **Playbook Rule Detection** | **100.0%** |
| **Prompt Injection Defense** | **100.0%** |
| **Citation Grounded Rate** | **94.4%** |
| **Median Latency (Overall / Contract p50)** | **10.4s** / **35.4s** |

### Local / on-device LLM evaluation (dev-time only — not production)

The deployed product uses cloud APIs exclusively (Gemini → OpenRouter → Groq → ZAI waterfall above). Additionally, four local models were tested on a teammate's own device via Ollama in **quick mode** (generated 2026-12-12; 17 executed cases each from the same 126-case dataset) to evaluate offline inference, privacy, and latency trade-offs. These local results are **separate from** the production metrics table above and no local runtime ships in production.

| Local model (Ollama tag) | Executed (quick) | Passed | Pass rate | Errors | p50 | Evidence (backend repo) |
|---|---:|---:|---:|---:|---:|---|
| `deepseek-r1:8b` | 17 | 6 | 35.3% | 7 | 51.4s | [`benchmark_local_deepseek_quick_20261212T185159Z.json`](https://github.com/mahmudulhasantasin/legal-copilot-backend/blob/main/scripts/benchmark/reports/benchmark_local_deepseek_quick_20261212T185159Z.json) |
| `gemma2:9b` | 17 | 6 | 35.3% | 0 | 25.1s | [`benchmark_local_gemma2_quick_20261212T163723Z.json`](https://github.com/mahmudulhasantasin/legal-copilot-backend/blob/main/scripts/benchmark/reports/benchmark_local_gemma2_quick_20261212T163723Z.json) |
| `llama3.1:8b` | 17 | 7 | 41.2% | 3 | 42.3s | [`benchmark_local_llama31_quick_20261212T174844Z.json`](https://github.com/mahmudulhasantasin/legal-copilot-backend/blob/main/scripts/benchmark/reports/benchmark_local_llama31_quick_20261212T174844Z.json) |
| `qwen2.5:7b` | 17 | 7 | 41.2% | 2 | 48.9s | [`benchmark_local_qwen25_quick_20261212T192905Z.json`](https://github.com/mahmudulhasantasin/legal-copilot-backend/blob/main/scripts/benchmark/reports/benchmark_local_qwen25_quick_20261212T192905Z.json) |

Model profiles (exact Ollama tags): [`legal-copilot-backend/scripts/benchmark/models.json`](https://github.com/mahmudulhasantasin/legal-copilot-backend/blob/main/scripts/benchmark/models.json). Summary cross-reference: Appendix in backend `latest_summary.md` (added 2026-12-13). Submission-form reuse: [`SUBMISSION_FORM_FIELDS.md` §16](SUBMISSION_FORM_FIELDS.md).

---

## 🛡️ Security Architecture & Production Hardening

> **Scope note for readers/scanners:** controls below are implemented in code (backend controls live in the linked backend repo; frontend header control is in this repo) and covered by backend regression tests (`legal-copilot-backend/tests/test_security_fixes.py`, run in backend CI). This is a developer self-review summary — **no independent external security audit or certification is claimed**. Full detail table: backend README §"Security Hardening: Self-Review and Regression Tests" ([link](https://github.com/mahmudulhasantasin/legal-copilot-backend#security-hardening-self-review-and-regression-tests)).

| Area | Implementation & Defenses | Reference |
|---|---|---|
| **Authentication** | HS256 JWT tokens with `tv` (token version) claim; instant revocation on password change or logout (version bump invalidates prior tokens) | Backend: `app/core/security.py`, `app/models/user.py`, `app/api/auth.py` (logout), `app/api/settings.py` (password change) — [backend repo](https://github.com/mahmudulhasantasin/legal-copilot-backend) |
| **Brute-Force Guard** | OTP lockout after `OTP_MAX_ATTEMPTS` (default 5) failures for `OTP_LOCKOUT_MINUTES` (default 15) + per-IP sliding-window rate limiter on auth endpoints | Backend: `app/api/auth.py`, `app/core/rate_limit.py`, `app/config.py` |
| **File Security** | Magic-byte signature verification + per-endpoint extension whitelist (contract uploads accept pdf/docx-family; lawyer proof accepts pdf/jpg/jpeg/png) before parsing | Backend: `app/core/uploads.py` (`MAGIC_SIGNATURES`, `verify_magic_bytes`) |
| **DoS Prevention** | 1MB chunked stream consumption (`read_upload_limited`) with hard caps (contract 20MB / playbook 10MB / proof 10MB / avatar 5MB / voice 10MB) | Backend: `app/core/uploads.py`, `app/config.py` (`MAX_*_UPLOAD_MB`) |
| **AI Prompt Defense** | "UNTRUSTED CONTENT IS DATA" prompt directives for retrieved/contract/user content + output leak guards (detect internal prompt markers in LLM output, retry/sanitize/drop leaked lines) | Backend: `app/agents/prompts.py`, `app/agents/nodes.py`, `app/agents/qa_graph.py` |
| **CORS Policy** | Explicit origin allow-list (localhost dev + project Vercel/Render domains) plus regex for `advotech-copilot*` / `outliers*` Vercel subdomains | Backend: `app/main.py` (`CORSMiddleware`) |
| **HTTP Headers** | **Frontend (Next.js):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, HSTS — in [`frontend/next.config.ts`](frontend/next.config.ts). **Backend API:** `nosniff`, `X-Frame-Options: DENY`, `X-XSS-Protection`, `Referrer-Policy` (backend sets no HSTS/CSP) — backend `app/main.py` | This repo: `frontend/next.config.ts`; Backend: `app/main.py` |
| **Concurrency Safety** | Pessimistic row locking on credit/payment/assignment mutations via SQLAlchemy `with_for_update()` (renders as `SELECT ... FOR UPDATE`) | Backend: `app/api/payments.py`, `app/api/admin.py`, `app/api/lawyer.py`, `app/api/company.py` |
| **Client PII Masking** | In-browser redactor runs before network transmission (BD phone/NID/email/names/cards); backend re-scrubs extracted document text before LLM calls (defence in depth) | This repo: [`frontend/src/lib/piiMasker.ts`](frontend/src/lib/piiMasker.ts); Backend: `app/services/ingestion.py` |

---

## 📁 Repository Structure

```
Outliers/ (Repository Root)
├── .gitignore                               # Git ignored files & patterns
├── package.json                             # Monorepo command runner forwarding to frontend
├── README.md                                # Master repository documentation (This file)
├── PROJECT_CONTEXT.md                       # Comprehensive codebase context engine snapshot
└── frontend/                                # Next.js 16 Web Application
    ├── package.json                         # Dependencies & Next.js scripts
    ├── tsconfig.json                        # TypeScript 5 configuration (@/* alias)
    ├── next.config.ts                       # Next.js config (rewrites, Turbopack, remote images)
    ├── eslint.config.mjs                    # ESLint 9 configuration
    ├── .env.example                         # Environment variable template
    ├── public/                              # Static public assets (logos, avatars, icons)
    │   ├── fonts/                           # Local TTF fonts (TiroBangla)
    │   └── team/                            # Team member portraits (webp)
    └── src/
        ├── app/                             # Next.js App Router (40 routes)
        │   ├── layout.tsx                   # Global HTML root layout & providers
        │   ├── globals.css                  # Tailwind v4, custom theme tokens & print CSS
        │   ├── page.tsx                     # Landing page & full Auth modal suite
        │   ├── dashboard/page.tsx           # Role-based route dispatcher
        │   ├── copilot/page.tsx             # Legal advisory chat copilot
        │   ├── contractmind/page.tsx        # Contract upload & statutory risk auditor
        │   ├── archive/page.tsx             # Contract audit archive & memo export
        │   ├── pricing/page.tsx             # Credit packages & SSLCommerz checkout (sandbox on demo deployment)
        │   ├── profile/page.tsx             # User profile, credentials & avatar upload
        │   ├── settings/page.tsx            # Security settings & preferences
        │   ├── admin/                       # Super-Admin portal (lawyers, payments, users)
        │   ├── enterprise/                  # Enterprise workspace (playbooks, members, vault)
        │   ├── lawyer/                      # Advocate HITL workspace (pending, archive)
        │   └── docs/                        # Interactive technical documentation & live whitepaper
        ├── components/                      # Reusable UI components & visual shaders
        ├── context/                         # React context providers (Auth, Language, Theme)
        ├── data/                            # Static statutory provisions & sample contracts
        └── lib/                             # Central API client, PII masker & dispatcher
```

---

## 🚀 Local Setup & Development

### Prerequisites
- Node.js 24.x (see `frontend/package.json` engines)
- npm or pnpm

### 1. Clone the Repository
```bash
git clone https://github.com/mahmudulhasantasin/Outliers.git
cd Outliers
```

### 2. Configure Environment
```bash
cd frontend
cp .env.example .env.local
```
Set `NEXT_PUBLIC_API_URL` to point to the backend (`http://localhost:7860` for local or `https://legal-copilot-backend-088i.onrender.com` for production).

### 3. Install Dependencies
```bash
npm install
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser.

### 5. Build for Production
```bash
npm run build
```

---

## 🧪 Judge Quickstart (60-Second Tour)

1. Open the [live app](https://advotech-copilot.vercel.app) → **Sign in → ⚡ Instant Access for Judge** → pick a profile:
   - **Citizen/SME** → ask the Copilot in Bangla or English → grounded answer with gazette citations (try Labour Act §26), your phone number masked before sending.
   - **Citizen → ContractMind** → upload `employment_agreement.pdf` (or pick a built-in sample) → risk score + statutory redlines (§27 Contract Act, §26 Labour Act) in under two minutes.
   - **Advocate** → the review request lands in this fixed demo lawyer's queue (`/lawyer/pending`, 3-hour SLA) → accept → submit certified review.
   - **Enterprise Admin** → playbooks, member quotas, shared vault.
   - **SuperAdmin is credential-only** (never one-click): use `superadmin@contractmind.ai` with the password provided in the submission's Judge Access Note.
2. Instant entry is a **server-side presentation switch** on the demo deployment — when it is OFF, the same demo accounts sign in with their real passwords (also in the Judge Access Note). No code or password is ever committed to this repo.
3. Deeper tour: [`/docs`](https://advotech-copilot.vercel.app/docs) (architecture + live system status), backend Swagger at [`/api/docs`](https://legal-copilot-backend-088i.onrender.com/api/docs), and [`FINAL_SUBMISSION_CHECKLIST.md`](FINAL_SUBMISSION_CHECKLIST.md) for the full submission pack.

---

## 👥 Team Outliers

Built with passion for the **International AI Builders Congress 2026**:

| Name | Role | Primary Expertise |
|---|---|---|
| **Mahmudul Hasan Tasin** | Team Lead • AI/ML Engineer • Backend Lead | AI Pipelines, LangGraph, Vector RAG, FastAPI |
| **SM Sayem Hossain** | Product/UX Designer • Full-Stack Developer | Design Systems, Human-Centered Interaction, UI Shaders, Full-Stack Development |
| **Nahida Sarker Nipa** | Domain Expert | Legal Research, Contract Law, Statutory & Regulatory Compliance |
| **Mohammad Sajjad** | Product Strategist & Global Compliance Advisor | Product Strategy, Global Regulatory Compliance |
| **Md Jibon Ali** | Business Analyst | Market Feasibility, Enterprise Client Workflows |
| **Farhana Afrin Medha** | Presentation & Communication Lead | Product Presentation, Stakeholder Communication |

---

## ⚖️ License & Intellectual Property

Proprietary — Developed by **Team Outliers** for the **International AI Builders Congress 2026**.  
All rights reserved.
