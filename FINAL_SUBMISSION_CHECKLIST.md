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

**Done (verified live 2026-12-12):**
- [x] Backend GitHub repo is **public** (`legal-copilot-backend`) — validates PASS.
- [x] Render presentation env set by team leader (values never committed):
      `ENABLE_DEMO_LOGIN=true`, `DEMO_PASSWORD`, `ADMIN_DEMO_PASSWORD`, `INSTANT_JUDGE_MODE=true`.
      Live-verified: `demo_login_available: true`; instant login works for general/lawyer/
      enterprise_admin; admin instant is blocked (403, credential-only).
- [x] Demo link + `/docs` load without login (HTTP 200).
- [x] Landing-page stats reconciled to the tracked benchmark (94.4% verified citations,
      38,378 statutes, 35.4s contract-audit p50) in code and READMEs.

**Still open:**
- [ ] **YouTube demo uploaded as Unlisted/Public** (NOT Private): 3–5 min recommended,
      playable without login, thumbnail pullable. A Private/FAIL video = Incomplete = non-rankable.
      Paste URL in §4 below and re-run link validation. (Final video already recorded from the
      updated script; old `VIDEO_SCRIPT.md` removed from repo — double-check the spoken numbers:
      94.4% citations, 38,378 sections, LLM order Gemini → OpenRouter → Groq → ZAI last-resort.)
- [ ] **Judge Access Note pasted in dashboard** (§4 draft) with the private values
      (demo password; admin password or its private companion delivery) — judge+admin visible only.
- [ ] **NRB / mentor involvement** disclosed truthfully in §5 (if none, state none — do not invent).
- [ ] **Prompt Library (§8)**: leader to paste/confirm the actual system-prompt texts or summaries
      (proprietary toggle = judge-only) — empty prompt library blocks Final validation.
- [ ] Check Render logs once: expect `Presentation demo accounts seeded/verified` with **no** WARNING.
- [ ] Leader clicks **Submit → Lock** before **24 Dec 24:00 BST**; verify state = Submitted/Locked, no FAIL links.
- [ ] **After the congress:** set `ENABLE_DEMO_LOGIN=false` (and rotate demo/admin passwords).

## 1) Basics

- **Project name:** JusticeSphere AI — Advotech Copilot (ContractMind)
- **One-line pitch:** Sovereign AI legal intelligence for Bangladesh law — a zero-hallucination
  legal copilot, sub-minute contract auditor, and verified advocate marketplace in one platform.
- **Domain:** Domain 10 — JusticeSphere AI (Legal, Compliance & Trust Technologies)
- **Challenge:** *Leader to select the exact challenge title shown in the team dashboard.*
- **Public summary:** Advotech Copilot grounds every answer in official Ministry of Law gazettes
  (38,378 sections / 1,384 Acts), audits contracts clause-by-clause against Bangladesh statutes
  with protective redlines, escalates high-risk matters to verified Bar Council advocates under a
  3-hour SLA, and redacts personal data in the browser before anything reaches the cloud.
- **Primary team language:** English + Bangla (bilingual UI; Bangla-first legal retrieval)

**Team (Team Outliers):** Mahmudul Hasan Tasin (Lead, AI/ML & Backend) · SM Sayem Hossain (UX)
· Mohammad Shuaib (Full-Stack) · Mohammad Sajjad (Product/Compliance) · Md Jibon Ali (Business Analyst)
· Farhana Afrin Medha (Presentation/Communication) — 6 members (minimum 3 ✓)

## 2) Problem Statement

- **User:** Bangladeshi freelancers, MSMEs/SMEs and corporate HR/procurement teams who sign
  contracts they cannot afford to have lawyers review; and advocates drowning in manual research.
- **Problem today:** (1) Predatory clauses (void non-competes §27 Contract Act 1872, unlawful
  termination §26 Labour Act 2006, uncapped indemnities) go unchecked because consultation costs
  ৳35,000–100,000+; (2) generic LLMs hallucinate Bangladeshi statutes; (3) diaspora workers have
  no affordable access to verified local advocates; (4) 4M+ court backlog makes manual research slow.
- **Why existing solutions fail:** Generic chatbots invent sections and cite repealed/foreign law;
  traditional chambers are slow, opaque and priced for enterprises only.
- **Measurable outcome changed:** Contract review from days → under 2 minutes at ~1/10 cost;
  every cited statute verified verbatim against the gazette before answering.

## 3) Solution

Three pillars, one platform: **(1) Legal Copilot** — LangGraph RAG grounded in bdlaws gazettes
(Path A exact alias lookup + Path B dense e5/Qdrant hybrid retrieval + MCP precedent tools),
deterministic citation verification with abstention on unverified claims.
**(2) ContractMind** — clause segmentation, 0–100 statutory risk score, clause-level redlines,
missing mandatory-clause and stamp-duty advisories, enterprise playbook second pass.
**(3) HITL Advocate Marketplace** — 5-factor server-side matching, 3-hour offer windows with
rotation, certified digital seal, payout workflow. Cross-cutting: client-side PII redaction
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
| Backend repo | https://github.com/mahmudulhasantasin/legal-copilot-backend | **Make public → PASS**, or RESTRICTED + Judge Access Note below |
| MCP server | https://bd-legal-mcp-server-z1ea.onrender.com/mcp | PASS |
| YouTube demo (3–5 min, Unlisted/Public) | **TODO — paste URL; must be non-Private with thumbnail** | FAIL blocks ranking if Private |

**Judge Access Note (draft — paste in dashboard; add private values there ONLY):**
"Demo profiles are one-click from the sign-in modal ('Instant Access for Judge') while the
presentation deployment's server-side instant switch is ON. Profiles: Citizen/SME, Advocate
(fixed demo lawyer — review requests route straight to this queue), Enterprise Admin. The same
demo accounts also have real passwords (seeded in DB) if you prefer manual email+password sign-in —
credentials are in this note's private companion message. <If an access code is configured, judges
instead open `https://advotech-copilot.vercel.app/?demo_code=<CODE>`.>
**Super-admin is credential-only** (never one-click): sign in at the modal with
`superadmin@contractmind.ai` and the password provided in the private companion message.
Backend repo: <public link>."

## 5) Data & AI Provenance

- **Legal corpus:** Official Bangladesh Code / Ministry of Law gazette archive (bdlaws.minlaw.gov.bd)
  — 38,378 sections across 1,384 Acts, scraped/indexed by the team; Qdrant Cloud collection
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
- **NRB / mentor involvement:** *Leader to state truthfully (collaborator name/role or "none").*

## 6) Tooling + IDE + Memory/Context Disclosure

- **IDEs / assistants:** OpenCode, ZCode, VS Code (this repo); Next.js 16 / React 19 / TypeScript,
  FastAPI (Python), Qdrant, Supabase Postgres.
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
