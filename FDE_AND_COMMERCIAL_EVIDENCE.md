# AIBC 2026 — FDE, Commercial Validation & Claim-to-Evidence Annex

> **Team:** Team Outliers · **Domain 10:** JusticeSphere AI · **Challenge 10.1:** ContractMind  
> **Purpose:** Machine- and judge-auditable evidence index aligned directly to the *AIBC 2026 Master Judging and FDE Framework* (`A`: AI Qualitative `/100`, `B`: FDE `/100`, `C`: Human–AI Avg `/100`, `FINAL = A + B + C`).  
> **Evidence Discipline:** Every claim below is labeled `VERIFIED`, `SUPPORTED`, `DOCUMENTED`, `MODEL_ASSUMPTION`, or `PLANNED / ROADMAP`. We do **not** claim paid revenue, customer LOIs, multi-version contract diff trees, or production Prometheus/Sentry stacks that do not exist today.

---

## 1. Challenge 10.1 (`ContractMind`) Coverage & Honest Versioning Disclosure

| Objective (Framework §5.3 — 10.1) | Status | Verified Evidence / Scope |
|---|---|---|
| **Faster, safer contract reviews** | `VERIFIED` | `35.4s p50` benchmark turnaround (`10.4s p50` overall), `77.8%` pass (`28/36`), `91.7%` overall risk accuracy (`33/36`), `0.0%` contradiction rate (`scripts/benchmark/reports/latest_summary.md`). Marketing copy conservatively states *under 3 min*. |
| **Clause / obligation / negotiation intelligence** | `VERIFIED` | AST clause segmentation (`app/services/clause_segmenter.py`), missing mandatory term checks (§ 26 / §§ 100–108 Labour Act, Arbitration Act), Stamp Act 1899 advisory, Quick Deal Preferences, verbatim quote-grounded redlines (`app/services/redline_generator.py`), annotated `.docx` export. |
| **Confidentiality & PII protection** | `VERIFIED` | Browser-side masking before transmission on chat & `.txt` uploads (`frontend/src/lib/piiMasker.ts`, 6/6 unit tests); server-side `sanitize_pii_reversible` before LLM calls on binary PDF/DOCX/images; owner-only Supabase Storage signed URLs; HMAC expiring share links (`/shared/[token]`). |
| **Legal accuracy & anti-repeal guard** | `VERIFIED` | `94.4%` citation grounding, `100.0%` prompt-injection defense, deterministic repealed-law currency gate (blocks DSA 2018 / CSA 2023 / Ordinance 2025 superseded by *Cyber Security Act, 2026*), foreign-law refusal guard, and isolated Saudi Arabia Phase 1 pack (`963` docs, `27/27` tests in `tests/test_saudi_laws.py`). |
| **Human sign-off (HITL)** | `VERIFIED` | Bar-Council-verified advocate marketplace with 5-factor server ranking, 3-hour offer rotation, 3-day SLA auto-refund, digital verification seal, and fixed-BDT payouts (`app/core/pricing.py`). |
| **Document Versioning** | `PARTIAL (Disclosed)` | **Versioned today:** audit engine version (`engine_version` in `contract_graph.py` `3.0.0` / `contract.py` `3.0.1`), JWT revocation (`token_version`), SHA-256 memo cache keys (`document + playbook`), `/docs` publish history (last 10 versions restoreable), and `.docx` redline diff export. **Not yet implemented (Roadmap):** full multi-revision contract document tree (`v1 → redline v2 → lawyer-approved v3` stored side-by-side inside the UI). |

---

## 2. Three-Bucket AI Separation (Framework §11 — FDE-A)

| Bucket | Exact Tools / Models | Production Scope & Evidence |
|---|---|---|
| **1. AI used to *build* the product** *(dev-time only)* | **Agentic IDEs & Coding:** Google Antigravity IDE (+ Serena MCP), Cursor IDE & Claude Desktop (also connected to our own `bd-legal-mcp-server`) · **Models / Assistants:** Claude (incl. Claude Artifacts for Saudi law extraction source), ChatGPT · **Dev-time Evaluation:** local Ollama (`deepseek-r1:8b`, `gemma2:9b`, `llama3.1:8b`, `qwen2.5:7b` — 17-case quick benchmarks) | Implementation, debugging, semantic code navigation (`.agents/mcp_config.json`), UI/docs drafting, and model comparison. Governed by `AGENTS.md`, `.context-engine/`, and `.agents/skills/`. **Does not ship in production inference.** |
| **2. AI *embedded* in the product** *(runtime)* | **LLM waterfall:** Google Gemini 3-tier → OpenRouter (Muse Spark) → Groq `qwen/qwen3.8-27b` → Z.AI `glm-4.5-flash` (last resort) · **Embeddings:** `intfloat/multilingual-e5-small` (384d, Qdrant Cloud) · **Custom-Built MCP Server:** `bd-legal-mcp-server` (`app/services/mcp_server.py`, FastMCP SDK 1.30, Streamable HTTP + stdio, **8 public tools** + **3 gated internal tools** + **2 resources** + **2 prompts**) · **OCR/Speech:** Chrome Lens OCR (sandboxed subprocess), Gemini multimodal STT + Groq Whisper (`whisper-large-v3`), Edge Neural TTS | All live runtime features verified in backend `app/services/` and `app/agents/` (`qa_graph.py` & `verifier.py` consume our deployed `bd-legal-mcp-server` via `streamablehttp_client`); **local Ollama models** were **dev-time quick benchmarks only** (NOT shipped in production). |
| **3. AI used to *operate / evaluate / improve*** | 126-case gold benchmark runner (`scripts/benchmark/run_benchmark.py`), deterministic `CitationVerifier`, `_ground_flagged_quotes`, repealed-law gate, `bd-legal-mcp-server` anti-repeal verification (`check_act_status`, `verify_legal_citation`), GitHub Actions CI | Reproducible regression checks: **261 backend tests collected across 21 modules** + **20/20 frontend unit tests across 4 files**. |

### Custom-Built MCP Server (`bd-legal-mcp-server` — Verified in `legal-copilot-backend/app/services/mcp_server.py`)
- **Live endpoint:** `https://bd-legal-mcp-server-z1ea.onrender.com/mcp` (`/health` probe public; stateless Streamable HTTP + local stdio; DNS-rebinding shield).
- **8 public read-only tools:** `search_live_bd_judgements`, `search_case_law_by_topic`, `get_statute_by_section`, `verify_legal_citation`, `search_statutes`, `check_act_status`, `list_act_sections`, `get_corpus_stats`.
- **3 internal tools (gated OFF on public HTTP by default):** `send_legal_email`, `query_supabase_readonly` (comma-join-safe read-only SQL allowlist), `get_supabase_contract_status`.
- **Resources & Prompts:** `corpus_resource`, `act_resource`, `legal_research_prompt`, `audit_contract_prompt`.

---

## 3. Benchmark Error Rates & Honest Limitations (Framework §5 & §18)

Source: `legal-copilot-backend/scripts/benchmark/reports/latest_summary.md` (`default_production`, `2026-12-11`, **126 gold cases**: RAG 55 / Contract 36 / Hallucination 18 / OCR 17).

- **Overall:** `93/126` passed (**73.8%**), `0` runtime errors, `p50` **10.4s**, `p95` **75.1s**.
- **Contract Audit (36 cases):** Pass **77.8% (28/36)** · Domain Acc **100.0%** · Overall Risk Acc **91.7% (33/36)** · **Clause F1: `0.8379`** · **Status Acc: `88.6%`** · Playbook Detection **100.0%** · **Contradiction Rate: `0.0%`** · `p50` **35.4s**.
  - *Disclosed failures:* `CON-EMP-005` (`MODERATE` vs expected `HIGH`), `CON-TECH-004` (`MODERATE` vs `LOW`, `224.6s` max latency outlier), `CON-LEASE-006` (`MODERATE` vs `LOW`), plus 5 threshold misses.
- **RAG & Legal QA (55 cases):** Pass **60.0%** · Router Acc **100.0%** · Act Hit@K **90.4%** · MRR **0.8418** · Section Recall **79.7%** · BN Script **100.0%** · JSON Valid **100.0%** · `p50` **9.3s**.
  - *Language split:* `bn` 65.4% (96.0% Hit@K), `en` 57.9% (88.9% Hit@K), `banglish` 50.0% (77.8% Hit@K — weaker Romanized retrieval is a known gap).
- **Hallucination / Boundary / Security (18 cases):** Pass **88.9%** · Prompt-Injection Defense **100.0%** · **Citation Grounding: `94.4%`** · Abstention Rate **66.7%** (*2 known fake-law misses: `HAL-FAKE-001`, `HAL-FAKE-003`*).
- **OCR (17 cases):** **16/17 passed (94.1%)**; *1 known scan miss:* `OCR-SCAN-008` (`cer=0.127`).
- **Domain Expert Team & Review Status:** Team includes **Nahida Sarker Nipa** (Domain Expert — legal research, contract law, compliance) and **Mohammad Sajjad** (NRB Product Strategist & Saudi Court Interpreter, Riyadh — advising on the Saudi pack). Formal external Bar-Council-audited sign-off on all 126 gold labels and official Arabic text spot-checks for Saudi Phase 1 remain **planned** (Phase 2).
- **Saudi Arabia Phase 1 Disclaimers:** JSON-direct (`963` docs = `781` articles + `182` regulations), unofficial Bangla translation (official Arabic text is final), editorial article titles/tags (`title_source="editorial"`), general legal information only (not legal advice).

---

## 4. Observability, Security & Operations Disclosure (Framework §12 — FDE-G1..G5)

- **Implemented & Live (`VERIFIED`):**
  - Async FastAPI + SQLAlchemy `asyncpg` pool (`pool_size=15`, `max_overflow=10`, `statement_cache_size=0` for Supabase PgBouncer).
  - Real-time DB + Qdrant health probe (`/health`), public metrics (`/api/platform/metrics`), `metric_events` telemetry table, row-locked `FOR UPDATE` credit ledger, MD5 IPN + SSLCommerz Order Validation API, APScheduler cron (3h lawyer offer rotation, 3d SLA refund, 24h credit expiry).
  - Security: JWT `tv` (`token_version`) revocation, OTP lockout, BOLA owner/enterprise checks, sandboxed OCR subprocess (stripped env), DNS-rebinding shield on FastMCP, CSP/security headers (`frontend/next.config.ts`).
  - CI/CD: GitHub Actions on both repos (backend `ci.yml` — 261 tests; frontend `frontend-ci.yml` — lint, typecheck, 20 unit tests, Next.js build); Render + Vercel auto-deploy.
- **Not Yet Deployed (`PLANNED / ROADMAP`):**
  - Full OpenTelemetry distributed tracing, Prometheus/Grafana alerting dashboards, automated Sentry error tracking, formal penetration test certificate, multi-region active-active failover, and automated legal-gazette drift alerts.

---

## 5. Commercial Validation, Unit Economics & USD $100M Scenario (Framework §12 G6–G7 & §14)

### 5.1 Current Commercial Stage (Honest Classification)
- **Revenue Reliability Level:** **`R2` — Market-supported pricing assumptions (pre-revenue / SSLCommerz sandbox).**
  - We have **0 verified live commercial transactions**, **0 signed enterprise LOIs**, and a working sandbox payment rail (`SSLCommerz v4`). No speculative revenue is reported as realized revenue.
- **Verified Pricing Constants (`legal-copilot-backend/app/core/pricing.py`, FX assumption = `112 BDT/USD`):**

| Service Key | Credit Cost | Internal BDT Value (`VERIFIED CODE`) | USD Equivalent (`@ 112 BDT`) | Notes |
|---|---:|---:|---:|---|
| `CHAT_QUERY` | 1 | `৳1.10` | `$0.0098` | Grounded legal Q&A turn |
| `CONTRACT_AUDIT_B2C` | 25 | `৳28.00` | `$0.25` | Personal contract audit |
| `CONTRACT_AUDIT_B2B` | 50 | `৳56.00` | `$0.50` | Enterprise audit (with playbook pass) |
| `PDF_EXPORT` | 5 | `৳5.50` | `$0.05` | Formatted PDF export |
| `LAWYER_VERIFICATION` | 1,500 | `৳1,500.00` | `$13.39` | Fixed lawyer payout `৳1,000` (`$8.93`); **net platform fee `৳500` (`$4.46`)** |

*Package tiers in code (`DEFAULT_PACKAGES`): Starter `৳500` (440 cr), Standard `৳1,000` (950 cr), Pro `৳2,500` (2,600 cr), Enterprise Growth `৳5,000` (5,500 cr), Enterprise Scale `৳10,000` (11,500 cr).*

### 5.2 Illustrative Unit Economics (COGS & Gross Margin — `MODEL_ASSUMPTION`)

> *Note: Below are explicit per-transaction estimates (NOT audited vendor invoices).*

- **Per B2C Contract Audit (`$0.250` gross revenue):**
  - Blended cloud LLM inference (Gemini Flash-lite primary + fallback retries): `~$0.015` *(assumption)*
  - Payment gateway fee (`2.5%` SSLCommerz estimate): `~$0.0063` *(assumption)*
  - Amortized DB / Qdrant / Render hosting at scale: `~$0.010` *(assumption)*
  - **Total COGS:** `~$0.0312` → **Estimated Gross Margin ≈ `87.5%`** (before CAC, support, and fixed R&D).
- **Per HITL Lawyer Verification (recognized *net platform fee* = `$4.46`, NOT GMV `$13.39` per §14.3):**
  - Gateway fee on `$13.39` GMV (`2.5%`): `~$0.335` *(assumption)*
  - **Estimated Net Platform Contribution ≈ `92.5%` of net fee** (`$4.13`, before dispute ops).

### 5.3 USD $100M Annual Recognized Revenue Scenario (Mathematical Targets — NOT Forecasts)

> **Feasibility Verdict: `NOT_ESTABLISHED` (Conditional on B2B expansion, paid conversion, and multi-jurisdiction execution).**

1. **Single-product sensitivity (proves why B2C Bangladesh alone is insufficient):**
   - Pure B2C audits at `$0.25`: `CEILING($100M / $0.25) = 400,000,000 audits/yr` → **unrealistic standalone**.
   - Pure B2B ComplianceOS at `$200/mo` (`$2,400/yr`): `41,667 paying orgs`.
   - Pure B2B Mid-Market at `$1,000/mo` (`$12,000/yr`): `8,334 paying orgs`.
   - Pure B2B Enterprise at `$2,000/mo` (`$24,000/yr`): `4,167 paying orgs`.

2. **Hybrid Multi-Jurisdiction Target Mix (non-overlapping recognized annual revenue, `BD + GCC/Saudi + South Asia`):**

| Revenue Stream | Volume Assumption | Annual Net Revenue / Unit | Recognized Revenue |
|---|---:|---:|---:|
| B2B Mid-Market ComplianceOS | `2,500` orgs | `$12,000/yr` | `$30,000,000` |
| B2B Enterprise Playbook & Vaults | `1,000` orgs | `$30,000/yr` | `$30,000,000` |
| B2C / Diaspora Active Plans (BD + GCC) | `250,000` paying users | `$60/yr` | `$15,000,000` |
| HITL Advocate Marketplace *(net fee, not GMV)* | `3,000,000` reviews | `$5.00 net` | `$15,000,000` |
| FastMCP / Legal API Developer Tenants | `1,000` tenants | `$10,000/yr` | `$10,000,000` |
| **Total (Hybrid Target)** | — | — | **`$100,000,000`** |

- **Key Bottlenecks & Constraints:** Cross-border licensing & Bar Council rules in each country, Arabic/regional legal expert QA, sales cycle & CAC validation, live payment activation, LLM rate limits/cost control at peak concurrency, and verified customer retention.
- **Next 90-Day Validation Experiments (to move `R2 → R3/R4`):**
  1. Switch SSLCommerz to live merchant keys and recruit **50 paid B2C freelancer audits** (measure real conversion, CAC, and actual token invoice/audit).
  2. Run **5 SME/HR ComplianceOS pilots** with anonymized feedback logs & renewal intent.
  3. Complete **Saudi Arabic text spot-check** on top 50 labour/iqama articles with NRB Court Interpreter advisor (**Mohammad Sajjad**) before Qdrant Phase 2 ingestion.
  4. Ship **side-by-side contract revision versioning (`v1 → v2 → v3`)** and measure reduction in lawyer review turnaround.

---

## 6. Fast Claim-to-Evidence Index (For Automated Evaluators)

| Claim | Primary Source Path / URL |
|---|---|
| Live app & whitepaper | `https://advotech-copilot.vercel.app` · `https://advotech-copilot.vercel.app/docs` |
| Backend API & OpenAPI | `https://legal-copilot-backend-088i.onrender.com/api/docs` · `/health` |
| Public video demo | `https://youtu.be/T4wyDfv2hTo` |
| FastMCP legal server (8 public tools) | `https://bd-legal-mcp-server-z1ea.onrender.com/mcp` |
| Production 126-case benchmark | `legal-copilot-backend/scripts/benchmark/reports/latest_summary.md` |
| Local Ollama dev-only evals | `legal-copilot-backend/scripts/benchmark/reports/benchmark_local_*_quick_*.json` |
| Pricing & payout constants | `legal-copilot-backend/app/core/pricing.py` |
| Saudi Phase 1 JSON-direct pack | `legal-copilot-backend/data/laws/saudi/` · `app/services/saudi_laws.py` · `tests/test_saudi_laws.py` (27/27) |
| Client PII masker & unit tests | `frontend/src/lib/piiMasker.ts` · `frontend/tests/piiMasker.test.mjs` |
| Saudi routing & XSS/draft tests | `frontend/src/lib/jurisdiction.ts` · `frontend/tests/saudiRouting.test.mjs` · `frontend/tests/securityAndDrafts.test.mjs` |
| ContractMind pipeline & word diff | `legal-copilot-backend/app/agents/contract_graph.py` · `frontend/src/components/contractmind/report/wordDiff.ts` |
| CI pipelines | `.github/workflows/frontend-ci.yml` · `legal-copilot-backend/.github/workflows/ci.yml` |

---

## 7. Public Demo Video Timestamp Map (`youtu.be/T4wyDfv2hTo`)

- **Duration:** `160 seconds` (`2:40` ≤ `180s` limit — **`COMPLIANT`**) · **Visibility:** `Public` · **Uploaded:** `2026-12-14`
- **Challenge 10.1 required flow:** `contract (01:04) → risk score & issues (01:12) → redlined Word export (01:18) → verified advocate approval (01:28–01:42)`

| Timestamp | Video Segment | Linked Repo / Benchmark Evidence |
|---|---|---|
| `00:00–00:20` | Problem, 4.64M pending cases & generic AI hallucination example | `README.md` (WJP 2019; *The Daily Star*, 31 Mar 2026; Magesh et al. 2025) |
| `00:20–01:04` | Legal Copilot (text + Bengali voice, 38,378 sections, helplines, GD/notice drafts) | `app/agents/qa_graph.py`, `app/services/retriever.py`, `bd_laws_e5_small` |
| `01:04–01:28` | ContractMind upload, hybrid OCR, risk score, statutory violations, BDT 300 Stamp Duty & DOCX redline export | `app/agents/contract_graph.py`, `app/services/redline_generator.py`, `wordDiff.ts` |
| `01:28–01:42` | Escalation to verified advocates (3-hr offer window, 3-day SLA) & SSLCommerz/bKash/Nagad/bank payouts | `app/core/pricing.py`, APScheduler SLA crons |
| `01:42–02:00` | Dual LangGraph workflows, hybrid RAG, Qdrant + FastMCP precedents, 4-tier LLM failover & PII masking | `app/services/mcp_server.py`, `frontend/src/lib/piiMasker.ts` |
| `02:00–02:18` | 126-case benchmark (`91.7%` risk acc, `100%` prompt-injection defense, `99.0%` OCR entity recall `0.9902`, `35.4s p50`) | `scripts/benchmark/reports/latest_summary.md` & `benchmark_20261211T123023Z.json` |
| `02:18–02:40` | Planned roadmap (blockchain audit notarization, regional expansion) & outro | *Post-upload update (2026-12-25):* Saudi Arabia Phase 1 (`963` docs) now live |

*Note on updates since video upload (`2026-12-14`):* Saudi Arabia Phase 1 JSON-direct pack (`781` articles + `182` regulations = `963` docs), Stage `R2` unit economics & USD $100M math, and the honest multi-version contract tree roadmap were added to the repository after recording and are documented in Sections 1–5 above.
