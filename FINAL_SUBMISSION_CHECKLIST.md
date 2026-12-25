# Final Submission Pack — Team Outliers (JusticeSphere AI)

> **Form-field copy-paste source:** [`SUBMISSION_FORM_FIELDS.md`](SUBMISSION_FORM_FIELDS.md)
> contains every CloudCamp dashboard field (AI Depth sections, MCP, builders, automation,
> local LLMs, AI-DLC) with verified text + checkbox states. Edit that file first, paste
> into the dashboard second — keep the two in sync.

> **Deadline:** Final Submission closes **24 Dec 2026, 24:00 BST (UTC+6)**, server-side lock.
> Only the **team leader** can Submit/Lock. Source of requirements: CloudCamp Bangladesh
> Submission Rules v1.1 + official Congress KB (submission sections 1–8).
> Preliminary submission was already completed (team advanced); this pack covers the
> **Final** phase fields. Keep secrets OUT of this file — demo code / admin password go
> only into the platform's Judge Access Note (judge+admin visible), never into GitHub.

## ⛔ Gaps to close before locking (leader checklist)

**Done (verified live 2026-12-12; re-verified 2026-12-14):**
- [x] Backend GitHub repo is **public** (`legal-copilot-backend`) — validates PASS.
      Frontend repo (`mahmudulhasantasin/Outliers`) is also **public** — validates PASS.
- [x] Render presentation env set by team leader (values never committed):
      `ENABLE_DEMO_LOGIN=true`, `DEMO_PASSWORD`, `ADMIN_DEMO_PASSWORD`, `INSTANT_JUDGE_MODE=true`.
      Live-verified: `demo_login_available: true`; instant login works for general/lawyer/
      enterprise_admin; admin instant is blocked (403, credential-only).
- [x] Demo credentials live-verified 2026-12-14: email+password login succeeds for
      General / Lawyer / Enterprise Admin (demo password) and Super Admin (admin password);
      one-click demo-login succeeds for the three non-admin roles. Values live **only** in
      Render env + the dashboard Judge Access Note — never in this repo.
- [x] Demo link + `/docs` load without login (HTTP 200; re-verified 2026-12-14, both the
      frontend whitepaper `/docs` and the backend `/docs`).
- [x] Landing-page stats reconciled to the tracked benchmark (94.4% verified citations,
      38,378 statutes, 35.4s contract-audit p50) in code and READMEs.
- [x] **YouTube demo published as Public** (2026-12-14): https://youtu.be/T4wyDfv2hTo
      (oEmbed + watch-page verified: title "AdvoTech Copilot", not Private/Unlisted, playable
      without login). Spoken numbers double-checked: 94.4% citations, 38,378 sections,
      LLM order Gemini → OpenRouter → Groq → ZAI last-resort.

**Still open:**
- [ ] **Judge Access Note pasted in dashboard** (§4 draft) with the private values
      (demo password; admin password or its private companion delivery) — judge+admin visible only.
- [x] **NRB / mentor involvement** disclosed truthfully in §5 (Mohammad Sajjad — Riyadh, Saudi Arabia; Saudi Court Interpreter & Al-Imam Muhammad ibn Saud Islamic University, 2019–Present).
- [ ] **Prompt Library (§8)**: leader to paste/confirm the actual system-prompt texts or summaries
      (proprietary toggle = judge-only) — empty prompt library blocks Final validation.
- [ ] Check Render logs once: expect `Presentation demo accounts seeded/verified` with **no** WARNING.
- [ ] Leader clicks **Submit → Lock** before **24 Dec 24:00 BST**; verify state = Submitted/Locked, no FAIL links.
- [ ] **After the congress:** set `ENABLE_DEMO_LOGIN=false` (and rotate demo/admin passwords).

## 1) Basics

- **Project name:** JusticeSphere AI — Advotech Copilot (ContractMind)
- **One-line pitch:** Sovereign AI legal intelligence for Bangladesh law — a citation-verified
  legal copilot, contract auditor (median 35.4s on the tracked benchmark; large/scanned
  contracts take longer), and verified advocate marketplace in one platform.
- **Domain:** Domain 10 — JusticeSphere AI (Legal, Compliance & Trust Technologies)
- **Challenge:** ContractMind (locked in dashboard for finalist submissions).
- **Public summary:** Advotech Copilot addresses asymmetric legal risk for freelancers, MSMEs,
  enterprises, and 8.7M Bangladeshi workers abroad (IOM–UN DESA, 2024). Built on an asynchronous
  FastAPI + Next.js 16 architecture, it unites three pillars: a bilingual Legal Copilot, the
  ContractMind contract auditor, and a verified advocate marketplace. Dual-path retrieval —
  exact alias scroll (3,791 aliases) plus dense Qdrant search (multilingual-e5-small) — grounds
  answers across 38,378 Bangladesh Code sections (1,384 Acts), reinforced by live precedent search
  and 8 public tools on our own MCP server, with deterministic anti-repeal guardrails and citation
  verification. ContractMind segments clauses, checks them against Bangladesh statutes, flags
  missing mandatory provisions and stamp-duty issues, and produces a 0–100 risk score with
  quote-grounded redlines and DOCX export. On the tracked 126-case benchmark it achieves a 73.8%
  overall pass rate (93/126), 94.4% citation grounding, and 91.7% overall risk accuracy, with a
  median contract-audit time of 35.4s (p50 on benchmark contracts; large or scanned contracts can
  take longer depending on length, OCR, and provider latency). High-risk matters escalate to
  Bar-Council-verified advocates under a 3-hour offer window with 3-day SLA protection and
  multi-channel payouts. For enterprises, uploaded company playbooks are extracted into compliance
  rules and enforced as a second pass on every team audit, with shared credit pools, member quotas,
  shared vault, and role-based access. PII is scrubbed in the browser and again server-side before
  any LLM call, payments run through the SSLCommerz gateway (bKash, Nagad, cards), and a **Saudi Arabia Phase 1 JSON-direct pack** (`781` articles + `182` regulations = `963` docs, safe fresh-session auto-switch, verified Embassy/HRSD/WEWB hotlines) is live alongside Bangladesh law. The backend suite collects **261 tests across 21 modules**.
- **Primary team language:** English + Bangla (bilingual UI; Bangla-first legal retrieval)

**Team (Team Outliers):** Mahmudul Hasan Tasin (Lead, AI/ML & Backend) · SM Sayem Hossain (UX + Full-Stack)
· Nahida Sarker Nipa (Domain Expert) · Mohammad Sajjad (Product/Compliance, NRB — Riyadh, Saudi Court Interpreter) · Md Jibon Ali (Business Analyst)
· Farhana Afrin Medha (Presentation/Communication) — 6 members (minimum 3 ✓)

## 2) Problem Statement

- **User:** Bangladeshi freelancers, MSMEs/SMEs and corporate HR/procurement teams who sign
  contracts they cannot afford to have lawyers review; and advocates drowning in manual research.
- **Problem today:** (1) 4.64M cases pending across Bangladesh's judiciary (as of 31 March 2026,
  Parliament via The Daily Star) with manual research over 1,384 Acts; (2) predatory clauses
  (void non-competes §27 Contract Act 1872, unlawful termination §26 Labour Act 2006, uncapped
  indemnities, one-sided IP terms) signed unchecked because chamber review is slow and priced
  beyond most freelancers/MSMEs; (3) generic LLMs invent statutory sections and cite repealed law
  (e.g. Digital Security Act 2018 / Cyber Security Act 2023 / Ordinance 2025, superseded by সাইবার সুরক্ষা আইন, ২০২৬) with no gazette
  verification; (4) 8.7M Bangladeshi workers abroad (IOM Migration Snapshot 2024, UN DESA data;
  4.9M+ in Western Asia/GCC — **~3.5M in Saudi Arabia, 752,715 departed in 2025**, BMET via *Arab News*, Jan 2026) face wage theft and iqama/contract disputes with little affordable access to local law or verified advocates.
- **Why existing solutions fail:** Generic chatbots invent sections and cite repealed/foreign law;
  traditional chambers are slow, opaque and priced for enterprises only.
- **Measurable outcome changed:** Contract audits at a median 35.4s on the tracked benchmark
  (p50; large/scanned contracts take longer) at fractional credit cost; every cited statute
  verified verbatim against the gazette before answering (94.4% citation grounding, 73.8%
  overall benchmark pass on 126 tracked cases).

## 3) Solution

Three pillars, one platform: **(1) Legal Copilot** — LangGraph RAG grounded in bdlaws gazettes
(Path A exact alias lookup + Path B dense e5/Qdrant hybrid retrieval + MCP precedent tools),
deterministic citation verification with abstention on unverified claims.
**(2) ContractMind** — clause segmentation, 0–100 statutory risk score, clause-level redlines,
missing mandatory-clause and stamp-duty advisories, enterprise playbook second pass.
**(3) HITL Advocate Marketplace** — 5-factor server-side matching, 3-hour offer windows with
rotation, 3-day SLA with automatic credit refund on breach, certified digital seal, and
multi-channel payouts (bKash, Nagad, Rocket, bank transfer). Cross-cutting: client-side PII redaction
(browser) + backend scrubbing before any LLM call, role-based workspaces (General / Lawyer /
Enterprise Admin / Member / Super-Admin), credit ledger with row-locked concurrency.

User journey (video): freelancer asks Copilot in Bangla → grounded answer cites Labour Act §26
with gazette link, phone number masked pre-send → uploads employment contract → 78/100 HIGH risk,
§27 + §26 violations with redlines → one-click advocate dispatch → lawyer queue (3h window) →
certified review seal.

## 4) Demo & Links

| Link | URL | Expected validation |
|---|---|---|
| Live demo (frontend) | https://advotech-copilot.vercel.app | PASS (no login needed to open) |
| Docs / whitepaper | https://advotech-copilot.vercel.app/docs | PASS |
| Backend API docs | https://legal-copilot-backend-088i.onrender.com/api/docs | PASS |
| Frontend repo | https://github.com/mahmudulhasantasin/Outliers | PASS (public) |
| Backend repo | https://github.com/mahmudulhasantasin/legal-copilot-backend | PASS (public, verified 2026-12-14) |
| MCP server | https://bd-legal-mcp-server-z1ea.onrender.com/mcp | PASS |
| YouTube demo (Public) | https://youtu.be/T4wyDfv2hTo | PASS (Public, published 2026-12-14; Private would FAIL/block) |

**Judge Access Note (draft — paste in dashboard; add private values there ONLY):**
"Demo profiles are one-click from the sign-in modal ('Instant Access for Judge') while the
presentation deployment's server-side instant switch is ON. Profiles: Citizen/SME, Advocate
(fixed demo lawyer — review requests route straight to this queue), Enterprise Admin. The same
demo accounts also have real passwords (seeded in DB) if you prefer manual email+password sign-in —
credentials are in this note's private companion message. <If an access code is configured, judges
instead open `https://advotech-copilot.vercel.app/?demo_code=<CODE>`.>
**Super-admin is credential-only** (never one-click): sign in at the modal with
`superadmin@contractmind.ai` and the password provided in the private companion message.
Backend repo: https://github.com/mahmudulhasantasin/legal-copilot-backend."

## 5) Data & AI Provenance

- **Legal corpus:** Official Bangladesh Code / Ministry of Law gazette archive (bdlaws.minlaw.gov.bd)
  — PRIMARY base: Hugging Face `Ashik2380/bdlaws` (43,071 rows / 1,469 acts, creator-scraped from the
  gazette portal), PLUS team supplement scraping (`scripts/scrape_bdlaws_act.py`,
  `scripts/update_laws_batch.py`) for missing/new Acts, cleaned into the live corpus of
  38,378 sections across 1,384 Acts (3,791 aliases); Qdrant Cloud collection
  `bd_laws_e5_small` (multilingual-e5-small, 384d). Live precedent/gazette via MCP tools + Tavily search.
- **Models:** Google Gemini (3-tier flash waterfall) → OpenRouter → Groq (Qwen) → ZAI GLM last-resort,
  with automatic fallback; embeddings via Qdrant cloud inference (multilingual-e5-small).
- **Personal data:** No real personal data in the public demo (seeded fictional demo accounts +
  sample contracts). Production flow: PII is redacted in the browser (BD phone/NID/email/cards,
  ASCII + Bengali digits) and scrubbed again server-side before retrieval/LLM calls; reversible
  token maps stay ephemeral in memory. The original uploaded contract file is stored owner-only
  (Supabase Storage) solely so the owner/assigned advocate can re-download it — LLM analysis only
  ever sees the scrubbed text.
- **Payments:** SSLCommerz v4 integration complete; demo deployment uses **sandbox** keys (disclosed).
- **NRB / mentor involvement:** **Mohammad Sajjad** (Team Outliers — Product Strategist & Global Compliance Advisor, NRB based in **Riyadh, Saudi Arabia**). Works at **Al-Imam Muhammad ibn Saud Islamic University** (2019–Present) and serves as a **Saudi Court Interpreter** (languages: Arabic, Bangla, Urdu, Persian, and English). Advised on the Saudi Arabia Phase 1 diaspora legal pack (10 laws / 781 articles + 182 regulations, unofficial Bangla translation) and leads Phase 2 spot-check verification against official Arabic statutory text.

## 6) Tooling + IDE + Memory/Context Disclosure

- **IDEs / assistants:** Google Antigravity (primary agentic IDE), OpenCode (secondary), ZCode,
  VS Code; Next.js 16 / React 19 / TypeScript, FastAPI (Python), Qdrant, Supabase Postgres.
- **Memory/context files:** `frontend/AGENTS.md` (agent rules), `.context-engine/PROJECT_CONTEXT.md`
  + `project_map.md` (frontend), root `PROJECT_CONTEXT.md`, backend `AGENTS.md`.

## 7) MCP Usage Disclosure

- **We built and deploy a FastMCP server** (`bd-legal-mcp-server…/mcp`, stateless HTTP) exposing
  read-only Bangladesh-law tools (corpus statistics, statute section retrieval/search, citation
  verification, precedent lookup — 8 tools; *leader verify exact list via tools/list*).
- **We are also an MCP client:** the backend calls MCP tools for live precedent retrieval
  (Path C) with per-call timeouts/failover, and external judges/developers can connect via
  Cursor / Claude Desktop (`mcp-remote` config in README).
- **Why:** deterministic, verbatim gazette access for agents without hallucinated citations.

## 8) Prompt Library

| # | Prompt (purpose) | Output summary | Visibility |
|---|---|---|---|
| 1 | Legal QA agent system prompt — grounded answering, citation discipline, abstention (`backend/app/agents/qa_graph`) | Verified, gazette-linked legal answers in EN/BN | Proprietary (judge-only) |
| 2 | Contract audit agent prompt — clause analysis, risk scoring, redlines (`backend/app/agents/contract_graph`) | Clause matrix + 0–100 risk + protective redlines | Proprietary (judge-only) |
| 3 | End-user slash-command expansions in Copilot prompt bar (frontend `PromptBar`) | Structured query scaffolds for common legal tasks | Team-only |
| 4 | Benchmark/eval prompt sets (`backend/scripts/benchmark`) | 126-case gold suite: RAG, contract, injection, OCR | Team-only |

*Note: PII redaction is deterministic code (regex), not an LLM prompt — disclosed in §5.*

## 9) Code Reference Index (verified 2026-12-14 — no secrets in this file)

| Submission claim | Code / evidence reference | Commit / report |
|---|---|---|
| Corpus 38,378 sections / 1,384 Acts / 3,791 aliases | backend `README.md` §1; `act_aliases.json` (3,791 keys); `data/laws/`; `scripts/reingest_small.py`; Qdrant `bd_laws_e5_small` | backend `c592351` |
| Benchmark 93/126 = 73.8%, 94.4% grounding, 90.4% Hit@K, contract p50 35.4s | `scripts/benchmark/reports/latest_summary.md` (full run 2026-12-11) | backend `c592351` |
| Backend tests **261 collected (21 modules)** | `tests/` (incl. `test_saudi_laws.py` 27/27, `test_repealed_law_gate.py`, `test_security_fixes.py`), `.github/workflows/ci.yml` | backend `ddd3ae8` |
| Saudi Arabia Phase 1 pack (JSON-direct, 963 docs) + safe auto-switch + verified Embassy/HRSD/WEWB contacts | `app/services/saudi_laws.py`, `data/laws/saudi/`, `scripts/extract_saudi_laws.py`, `app/agents/qa_graph.py`, `app/agents/prompts.py`, `app/services/verifier.py`, `app/api/platform.py` | backend `831b511`, `ddd3ae8` (live-tested 2026-12-25) |
| Repealed-law currency gate (`DSA 2018 → CSA 2023 → সাইবার সুরক্ষা আইন, ২০২৬`) | `app/services/legal_normalizer.py`, `app/services/verifier.py`, `app/services/mcp_server.py`, `tests/test_repealed_law_gate.py` | backend `4899c04` |
| LLM waterfall Gemini 3-tier → OpenRouter → Groq → ZAI | `app/services/llm_provider.py` (`CustomFallbackLLM`), `app/config.py` (model envs) | backend `c592351` |
| Embeddings e5-small via Qdrant inference | `app/config.py` (`EMBED_MODEL`), `app/services/vector_store.py` | backend `c592351` |
| Voice STT/TTS | `app/services/voice.py` (Gemini STT primary, Groq Whisper fallback, Edge TTS) | backend `c592351` |
| MCP 8 public tools + 3 gated | `app/services/mcp_server.py` (`@mcp.tool` definitions; `ENABLE_MCP_INTERNAL_TOOLS` gate), deployed `bd-legal-mcp-server-z1ea.onrender.com/mcp` | backend `c592351` |
| QA graph classify→retrieve→generate | `app/agents/qa_graph.py` (compiled `StateGraph`, conditional edges) | backend `c592351` |
| ContractMind pipeline + quote grounding | `app/agents/contract_graph.py` (`analyze_contract_risk_async`), `app/agents/nodes.py`, `app/services/clause_segmenter.py`, `app/services/redline_generator.py` | backend `c592351` |
| Ingestion gates + OCR | `app/services/ingestion.py` (`_is_digital_text_trustworthy`, Chrome Lens) | backend `c592351` |
| HITL ranking / 3h offers / 3-day SLA / payouts | `app/services/lawyer_assignment.py`, `app/services/cron.py` (15min/1h jobs), `app/api/lawyer.py` | backend `c592351` |
| Payments SSLCommerz + ledger | `app/api/payments.py`, `app/services/sslcommerz.py` (`verify_ipn_signature`, `validate_order`), `app/services/payment_fulfillment.py`, `app/core/pricing.py` | backend `c592351` |
| Enterprise playbooks | `app/services/playbook_parser.py`, `app/api/company.py` | backend `c592351` |
| Auth/security (JWT tv, OTP lockout, rate limits, upload caps) | `app/core/security.py`, `app/api/auth.py`, `app/core/rate_limit.py`, `app/core/uploads.py`, `app/models/audit.py` (AuditLog), `app/services/metrics.py` (MetricEvent) | backend `c592351` |
| Demo accounts (seed names only — NO passwords here) | `app/services/demo_seed.py`, `app/api/auth.py` (`demo_login`, admin never issued), env names in `app/config.py` | backend `c592351` |
| Frontend Next.js 16 / Recharts / charts | `frontend/package.json` (`next ^16.4.6`, `recharts ^3.11.3`), `frontend/src/components/admin/charts.tsx` (TrendBarChart/DonutChart/HairlineMeter) | frontend `2e86a8d` |
| Frontend /docs whitepaper + landing stats 94.4% / 38,378 / 35.4s | `frontend/src/app/docs/`, `frontend/src/app/page.tsx` | frontend `2e86a8d` |
| Live links verified 2026-12-14 | `advotech-copilot.vercel.app` (+`/docs`), `legal-copilot-backend-088i.onrender.com` (`/health`, `/api/docs`, `/docs`) — all HTTP 200 without login; video `youtu.be/T4wyDfv2hTo` Public (oEmbed verified) | live 2026-12-14 |

*Last updated: 2026-12-25 — added NRB advisor disclosure (Mohammad Sajjad, Riyadh, Saudi Court Interpreter), Saudi Arabia Phase 1 pack (781 articles + 182 regs = 963 docs, live-tested 2026-12-25), repealed-law currency gate, updated backend test count (261 collected / 21 modules), and 2026 laws wording.*
