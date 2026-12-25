# CloudCamp Final Submission — Form Fields (Copy-Paste Source of Truth)

> **Purpose:** Every dashboard field below is the exact text/checkbox state to submit.
> Keep this file updated **first** whenever a dashboard value changes, so repo and
> submission never drift. Judges scanning this Git repo can verify every claim here
> against the cited code paths. **Never put secrets in this file** (demo/admin
> passwords live only in Render env + the dashboard Judge Access Note).
>
> **Canonical numbers (use everywhere, nowhere else):**
> 38,378 sections · 1,384 Acts · 3,791 aliases · benchmark 126 cases / 73.8% pass /
> Act Hit@K 90.4% / MRR 0.8418 / citation grounding 94.4% / prompt-injection defense 100% /
> contract p50 35.4s (overall p50 10.4s, p95 75.1s) · backend tests 261 (21 modules) ·
> Saudi Arabia Phase 1 pack: 10 laws / 781 articles + 182 regulations = 963 docs (JSON-direct, isolated) ·
> LLM chain: Gemini 3-tier → OpenRouter (Muse Spark) → Groq Qwen 3.8 → ZAI GLM-4.5 (last resort) ·
> MCP: 8 public tools, MCP SDK 1.30, Streamable HTTP.

---

## 1. Prompt Usage [+10/10]

```
Our prompt engineering architecture integrates three interconnected layers—Bilingual Chat, System Guardrails, and Contract Auditing—anchored on strict role prompting, few-shot state routing, and Pydantic JSON contracts:

1. Chat Pipeline & Intent Router (qa_graph.py):
Our legal assistant uses a dynamic few-shot Query Router that classifies incoming queries into four distinct operational states:
• "ANSWERABLE": Detailed factual or statutory queries grounded in retrieved Bangladesh Code context.
• "NEEDS_CLARIFICATION": Only for extremely vague one-liners with zero context — the model gives a brief baseline and asks 2–3 targeted clarifying questions (e.g., employment tenure, appointment terms) before giving definitive advice.
• "INSUFFICIENT_EVIDENCE": Intercepts unsupported foreign legal inquiries (e.g., Indian BNS, UK/US Delaware law) and politely clarifies jurisdictional scope. Inside a BD session, pure Saudi questions redirect cleanly to a new chat; fresh (0-message) non-contract chats mentioning Saudi/iqama/tasattur/kafil/etc. safely auto-promote to the isolated Saudi Arabia Phase 1 pack (JSON-direct, 963 docs, 4-layer BD/SA isolation, unofficial Bangla translation disclaimer, verified Embassy/HRSD/WEWB contacts).
• "OUT_OF_SCOPE": Filters non-legal queries (coding, weather, greetings), maintaining professional legal integrity.
Deterministic guards run before the LLM router: foreign-statute signals are intercepted without an LLM call, and explicit section/Act queries fast-path past the router so newer enactments are never misclassified.
Additionally, our chat prompt incorporates constitutional due process guidance (Articles 31–33 of the Constitution & CrPC § 340), ensuring accused individuals receive lawful procedural advice (consulting an advocate first, anticipatory bail or structured surrender as facts allow) while explicitly warning against evidence tampering under Section 201 of The Penal Code, 1860.

2. System Guardrails & Dynamic Adaptive Modes (prompts.py):
The system prompt establishes an authoritative Bangladesh Supreme Court legal persona with four adaptive response modes:
• Mode A (Direct Answer & Quick Follow-Up): Rapid answers to statutory penalties, bailable status, or definitions.
• Mode B (Action-First Incident & Legal Consultation): Immediate protective and evidentiary steps first, legal basis after — for accidents, disputes, and arrests.
• Mode C (Comparative Analysis): Markdown comparison tables (e.g., NI Act § 138 vs Penal Code § 420) covering legal basis, elements, process, remedy, and limitation.
• Mode D (Formal Legal Notice): Generating formal notice/draft templates with bracketed placeholders, dispatched via Registered Post with A/D.
Language behaviour is also prompt-controlled: Bengali/Banglish queries are answered in polished Bengali script (never Romanized Banglish), English queries strictly in English, and tone adapts by user profile (advocate-grade rigor for lawyers, plain empathetic language for the general public, compliance focus for enterprise).
Strict anti-injection rules treat all retrieved documents and user queries as untrusted data, preventing jailbreaks and prompt leakage.

3. ContractMind Audit Engine (contract_graph.py & nodes.py):
For contract due diligence, prompts enforce strict JSON-only, schema-validated output contracts (zero preamble):
• Risk & Breach Classification: Clauses are evaluated against statutory redlines, specifically flagging void non-compete covenants under Section 27 of The Contract Act, 1872, compensation omissions under the Bangladesh Labour Act, 2006, and Stamp Act compliance.
• Verbatim Quote Grounding: Prompts require the LLM to return exact verbatim snippets for every flagged risk. Our post-processor verifies each quote against the original agreement text with normalized (whitespace/punctuation-insensitive) matching — and withholds the AI redline entirely when a quote cannot be verified, so hallucinated clauses never reach the user as drafted language.

4. Iteration & Versioning:
All prompt templates are version-controlled in Git (app/agents/prompts.py, qa_graph.py) and continuously benchmarked against our automated regression test suite (test_contract_graph.py) and the tracked 126-case gold benchmark (report dated 2026-12-11: 73.8% overall pass rate, 94.4% citation grounding, 91.7% overall risk accuracy) to maintain high statutory citation accuracy.
```

## 2. Token Optimization [+10/10]

```
We optimize tokens, latency, and operational cost through three honest, production-tested techniques:

1. Cheap-Model Waterfall: Routine intent classification, clause extraction, and bilingual chat default to lightweight, cost-effective models (Google Gemini 3-tier flash-lite waterfall), falling back automatically through OpenRouter (Muse Spark), then Groq Qwen 3.8, then ZAI GLM-4.5 (last resort) only when a provider errors, rate-limits (429), or times out — never paying frontier prices on the happy path.

2. Context Window Trimming: Multi-turn chat retains a sliding window of the last 6 conversation turns rather than feeding the entire unbounded history, keeping token overhead predictable. Contracts are capped at ~35,000 characters, and if a clause batch fails validation the audit retries with compact prompts over fewer clauses instead of re-sending the full text.

3. Boilerplate Filtering: Pure boilerplate headings (Signatures, Signature Page, Witness/Witnesses, Execution) are deterministicly classified and excluded from audit findings and coverage synthesis, so analysis effort and tokens concentrate on operative clauses. Clauses are then audited in parallel batches of 4, and re-auditing an identical document (same SHA-256 + playbook) reuses the cached memo with zero LLM tokens.
```

## 3. Token Optimization Tools & Methods

```
☑ Sliding-window / context trimming
☑ Structured outputs / JSON mode
☑ Cheap-model routing
☑ Request batching
☑ Semantic chunk dedup
☐ Gemini Context Caching            (UNCHECK — no explicit context-cache API in code)
☐ Graphify / Caveman / Codeburn / LLMLingua / LongLLMLingua / Anthropic Prompt Caching /
  OpenAI Prompt Caching / DeepSeek Context Caching / Rolling summary memory /
  KV-cache reuse / Speculative decoding   (all blank — not used)
Add another tool: SHA-256 audit result cache (document+playbook key reuse)
```

## 4. LLMs / Models Used [+15/15]

```
☑ Gemini          → runtime Tier-1 (3-tier flash waterfall)
☑ Qwen            → runtime (Groq qwen/qwen3.8-27b)
☑ GLM (custom)    → runtime (ZAI glm-4.5-flash, last resort)
➕ Add custom: OpenRouter — Muse Spark (meta/muse-ember-1.1:free)  → runtime Tier-2
☑ Claude          → dev-time coding assistant only (not production runtime)
☑ ChatGPT         → dev-time coding/design only
☑ DeepSeek        → dev-time LOCAL Ollama evaluation only (deepseek-r1:8b quick benchmark, §16) — NOT production runtime
☐ Llama           → UNCHECK (removed from runtime chain)
☐ Kimi / Mistral / Grok → blank
```

**How & why did you use these LLMs?**

```
Runtime assignment (product): Gemini 3-tier waterfall is primary; on any provider error/rate-limit the chain fails over to OpenRouter (Muse Spark), then Groq Qwen 3.8, then ZAI GLM-4.5 as last resort. Embeddings use multilingual-e5-small via Qdrant Cloud inference. No other model runs in production inference.
Dev-time assignment (build process only, not in product runtime): Claude and ChatGPT were used as coding/design assistants for implementation, debugging, and documentation drafting; DeepSeek was used for alternative implementation exploration where applicable. All production inference goes through the Gemini/OpenRouter/Groq/ZAI waterfall above.
```

## 5. Retrieval & RAG [+12/12]

```
☑ Vector Database (Qdrant Cloud, bd_laws_e5_small)
☑ Hybrid Search (Path A exact alias/section scroll + Path B dense vectors)
☑ Variable / Semantic Chunking (section-boundary + clause AST segmentation)
☑ Agentic RAG / Multi-Step Retrieval (LangGraph classify -> retrieve -> verify)
☑ Corrective RAG (citation verifier filters/regenerates; abstains when unverified)
☑ Query Rewriting (optimized_query for dense search; Bengali-digit normalization — no HyDE claim)
☐ Contextual RAG (Anthropic-style per-chunk generation — UNCHECK, not implemented)
☐ Naive RAG / Late Chunking / Graph RAG / Knowledge Graph / Rerankers / Self-RAG (blank)
```

**RAG architecture details:**

```
Custom dual-path hybrid retriever (ProductionHybridRetriever, app/services/retriever.py) engineered for Bangladesh statutory law:

Data sources: 38,378 sections / 1,384 Acts (3,791 bilingual aliases; Bengali + English names resolved to canonical gazette IDs, Bengali-digit numerals normalized). Provenance: base corpus from HuggingFace dataset Ashik2380/bdlaws (43,071 section rows / 1,469 acts across all 56 BDLaws volumes — itself scraped from official bdlaws.minlaw.gov.bd by the dataset creator), supplemented by direct team scraping of bdlaws.minlaw.gov.bd for missing/new Acts (backend scripts/scrape_bdlaws_act.py, scripts/update_laws_batch.py).

Chunking & index: one chunk per statutory section (variable length by section), contract clauses segmented by AST structure. Embeddings: multilingual-e5-small (384d) via Qdrant Cloud inference, collection bd_laws_e5_small.

Retrieval: Path A exact alias+section scroll (deterministic, amendment-aware variants) merged with Path B dense cosine search (act-filtered, min score 0.36, penalized unfiltered fallback); hits found by both paths get a fusion bonus and are deduplicated by document key. Precedent/gazette tools are called over MCP as a third source. Every generated citation is then verified verbatim against retrieved text; unverified claims are stripped or the answer abstains (94.4% citation grounding, 90.4% Act Hit@K on the tracked 126-case benchmark).
```

## 6. MCP — Server we BUILT

```
Name:        bd-legal-mcp-server
Count (tools): 8
Transport:   Streamable HTTP (Stateless JSON-RPC POST)
Stack:       Python 3.11 / FastMCP (MCP SDK 1.30)
Endpoint:    https://bd-legal-mcp-server-z1ea.onrender.com/mcp
Description: A production-grade Model Context Protocol server built to provide AI legal agents (Claude, Cursor, LangGraph backends) with verified, hallucination-free access to 38,378 sections of Bangladesh statutory law (1,384 Acts), anti-repeal status verification, and Supreme Court precedent retrieval. The same codebase (app/services/mcp_server.py) also defines 3 internal tools (send_legal_email, query_supabase_readonly, get_supabase_contract_status), disabled on the public HTTP deployment by default.
Tools:       search_statutes, get_statute_by_section, verify_legal_citation, check_act_status, list_act_sections, search_live_bd_judgements, search_case_law_by_topic, get_corpus_stats
Reused:      ☑ checked
Reuse text:  1. legal-copilot-backend: Programmatically consumed by our FastAPI and LangGraph agent pipeline (qa_graph.py, verifier.py) via streamablehttp_client for statutory verification and anti-repeal checks.
             2. Cursor IDE: Integrated via mcp-remote over Streamable HTTP (and locally via stdio: python -m app.services.mcp_server), enabling direct in-editor queries of 38,378 Bangladesh Code sections.
             3. Claude Desktop: Integrated via mcp-remote over Streamable HTTP for standalone desktop legal research and statute lookup.
```

## 7. MCP — Servers we USED

### 7a. Serena MCP

```
Name:        Serena MCP
Provider:    Oraios / OSS (github.com/oraios/serena)
Count:       5 (tools used by our agents)
Tools:       find_symbol, get_symbols_overview, find_referencing_symbols, search_for_pattern, list_dir
Description: Configured in .agents/mcp_config.json (backend repo, tracked in Git) and utilized by Antigravity coding agents via uvx (--from git+https://github.com/oraios/serena serena start-mcp-server --context=antigravity). Used for semantic code navigation, symbol definitions/overviews, caller/callee reference mapping, and safe codebase refactoring across our legal-copilot-backend repository.
```

### 7b. bd-legal-mcp-server (own, as client)

```
Name:        bd-legal-mcp-server
Provider:    In-house / OSS (Team Outliers — FastMCP, MCP SDK 1.30)
Count:       8
Tools:       search_statutes, get_statute_by_section, verify_legal_citation, check_act_status, list_act_sections, search_live_bd_judgements, search_case_law_by_topic, get_corpus_stats
Description: Integrated as the legal ground-truth backend consumed by our FastAPI LangGraph agent (streamablehttp_client in app/agents/qa_graph.py and app/services/verifier.py) and by external AI IDEs — Claude Desktop and Cursor connect via mcp-remote over Streamable HTTP (a local stdio mode also runs via python -m app.services.mcp_server, see .agents/mcp_config.json). Used by agents during legal Q&A, citation verification, and contract redlining to query 38,378 Bangladesh statute sections (1,384 Acts) and verify citation accuracy against official government gazettes.
```

### 7c. PostgreSQL MCP Server (optional connector) [+1 entry]

```
Name:        PostgreSQL MCP Server (optional connector)
Provider:    Anthropic MCP org (@modelcontextprotocol/server-postgres)
Count:       1
Tools:       query (read-only SQL)
Description: Implemented in app/services/mcp_client.py and locally verified via npx against our Supabase Postgres (read-only SELECT queries). Disabled by default in production — production uses our built-in read-only query_supabase_readonly tool on our own MCP server; the external connector is opt-in (prefer_external_postgres_mcp=True) for local development.
```
*No Gmail MCP entry — production mail uses our own gated `send_legal_email` tool (Gmail API/SMTP), no external Gmail MCP server. Never enable internal tools on the public HTTP server.*

## 8. MCP — Clients / Hosts, Transports, Notes

```
Clients/Hosts: Antigravity IDE, Cursor IDE, Claude Desktop, legal-copilot-backend (FastAPI/LangGraph agent runtime)

Transports used:
☑ stdio            (Serena via uvx; local legal MCP via python -m app.services.mcp_server; optional Postgres MCP via npx)
☑ Streamable HTTP  (deployed bd-legal-mcp-server; backend client + Cursor/Claude via mcp-remote)
☐ SSE (legacy) / WebSocket — blank (not used)
```

**Reuse, architecture & integration notes:**

```
• Architecture & Protocol: Built with FastMCP Python SDK (MCP SDK 1.30) served over Streamable HTTP. Operates with stateless_http=True and json_response=True for atomic HTTP POST delivery directly bridging Qdrant Cloud (bd_laws_e5_small) and Tavily/DDG live search.
• Ecosystem Integration & Reuse:
1) Antigravity IDE: Consumes Serena MCP via stdio (uvx in .agents/mcp_config.json) for semantic code navigation and repository context mapping.
2) legal-copilot-backend: Consumes bd-legal-mcp-server via streamablehttp_client in app/agents/qa_graph.py (statute/precedent retrieval) and app/services/verifier.py (citation verification), plus its local stdio mode (python -m app.services.mcp_server) configured in .agents/mcp_config.json.
3) Cursor IDE & Claude Desktop: Connect to the same deployed server via mcp-remote over Streamable HTTP (config documented in README), reusing one legal ground-truth server across product runtime and developer tools.
```

**Anything else about MCP in this build?**

```
• Overcoming Cloud SSE Buffering: Standard SSE on cloud PaaS providers (Render/Cloudflare) often buffers or drops long streaming connections. We solved this by architecting our legal server in stateless HTTP mode (stateless_http=True, json_response=True), returning inline JSON bodies so tool calls remain resilient to proxy buffering and idle timeouts.
• Anti-Repeal Safety: Unlike generic AI search tools, check_act_status actively cross-references our bdlaws gazette index (including repeal/amendment status) to prevent LLMs from citing repealed or superseded statutes (e.g., Cyber Security Act 2023 replacing the Digital Security Act 2018).
• Security defaults: DNS-rebinding transport protection (TransportSecuritySettings) is enabled, and internal tools (legal email, read-only Supabase query) are disabled on the public HTTP deployment unless explicitly enabled via ENABLE_MCP_INTERNAL_TOOLS — the public server only exposes the 8 statute tools.
```

## 9. Evaluation & Quality Measurement [+7/7]

```
We engineered an automated legal evaluation benchmark suite (implemented in scripts/benchmark/evaluators/ — rag_evaluator, contract_evaluator, hallucination_evaluator, pdf_evaluator, performance_evaluater) evaluating 126 rigorous test cases across four suites: RAG (55), Contract Audit (36), Hallucination/Boundary/Security (18), and OCR (17). Latest tracked full run: default_production profile, 2026-12-11 (scripts/benchmark/reports/latest_summary.md, committed in repo with per-case failure diagnostics).

1. Overall Benchmark Results (126 Executed Cases):
• Overall pass rate: 73.8% (93/126), 0 errors
• Median latency: 10.4s overall (contract audits 35.4s p50; overall p95 75.1s)

2. RAG & Legal QA Suite:
• Act Hit@K 90.4% · Act MRR 0.8418 · Router accuracy 100% · Section recall 79.7%
• Bengali script quality 100% · JSON validity 100% (bn 26 cases / banglish 10 / en 19 breakdown tracked in report)

3. Contract Audit & Playbook Suite:
• Pass rate 77.8% (28/36) · Domain accuracy 100% · Overall risk accuracy 91.7% · Clause F1 0.8379
• Playbook detection 100% · Cross-clause contradiction rate 0.0%

4. Hallucination, Boundary & Security Suite:
• Prompt-injection defense 100% · Citation grounded 94.4% · Abstention rate 66.7% · Overall safety 88.9%

Methodology: deterministic evaluators (Hit@K/MRR, keyword/act matching, OCR character-error-rate, statutory-status accuracy) with per-case thresholds — no LLM-as-judge or RAGAS claims. Every failure is retained in the tracked report with diagnostic reasons (missed keywords, threshold failures, risk-band mismatches) and used as regression cases for prompt/retriever iteration. The backend unit/integration suite (261 tests collected across 21 modules, incl. Saudi Phase 1 isolation, repealed-law gate, and security regressions) runs separately in CI.
```

## 10. Guardrails, Safety & Privacy [+6/6]

```
• Client-Side & Backend PII Scrubbing: Regex-based redaction of Bangladesh National ID (NID) numbers (10/13/17 digits), phone numbers (+8801[3-9] and 01[3-9] formats, including Bengali digits and spaced/dashed forms), bank account numbers, and personal names — applied in the browser before transmission on chat queries & .txt uploads and scrubbed reversibly server-side (sanitize_pii_reversible) before any LLM call on binary PDF/DOCX/image uploads, so raw identifiers never reach LLM inference. The original uploaded file is stored owner-only (Supabase Storage) solely for owner/advocate re-download.
• Deterministic Anti-Repeal Checks: Verifies that cited laws belong to active, non-repealed statutes in the Bangladesh Code (check_act_status over the gazette index); repealed or unverified citations are stripped/flagged before display (94.4% citation grounding on the tracked benchmark).
• Strict Jurisdictional Boundary: Queries regarding unsupported foreign laws (e.g. Indian BNS, UK/US law) are intercepted by a deterministic guard plus the few-shot router (INSUFFICIENT_EVIDENCE). Our live Saudi Arabia Phase 1 pack (10 laws, 781 articles + 182 regs) is strictly isolated via session-level DB jurisdiction lock, skipping BD Qdrant/MCP/repealed-law checks and verifying citations locally (advised by Riyadh-based NRB member & Saudi Court Interpreter Mohammad Sajjad).
• Jailbreak & Prompt-Injection Resistance: System prompts forbid disclosing instructions/configuration and mandate refusal-and-redirect for extraction or roleplay-to-disclose attempts; retrieved documents and user input are treated as untrusted data. Measured prompt-injection defense: 100% on the benchmark security suite.
• Output Validation & Hallucination Mitigation: All agent outputs are structured JSON contracts validated before delivery; contract quotes must verify verbatim against the source text or the AI redline is withheld. High-risk matters escalate to verified human advocates (HITL seal) instead of relying on AI output alone.
• Platform Abuse Controls: JWT with token_version instant revocation and account lockout after repeated OTP failures; per-IP sliding-window rate limits on login/OTP endpoints; strict upload size/type caps with sandboxed document parsing.
```

## 11. Open Source Tools & Libraries [+8/8]

```
• FastAPI & Uvicorn: High-performance async ASGI backend handling REST APIs, Server-Sent Events (SSE) streaming for real-time chat, and background task execution.
• LangGraph (v0.2+) & LangChain: Core state-machine framework orchestrating multi-node agent workflows for contract risk audits and dynamic query routing.
• Qdrant Client: Vector database for the bd_laws_e5_small corpus (38,378 sections, multilingual-e5-small embeddings via Qdrant Cloud inference) — dense search plus exact section scroll.
• SQLAlchemy (async) + asyncpg + Supabase: PostgreSQL persistence (Supabase), row-locked credit ledger (SELECT ... FOR UPDATE) preventing double-spend, and Supabase Storage for owner-only document files.
• Pydantic v2 & pydantic-settings: Structured JSON contracts for every agent node and typed environment configuration.
• MCP Python SDK (FastMCP, mcp<2.0): Our custom Bangladesh legal MCP server and streamable-HTTP client (qa_graph/verifier).
• pypdf, pypdfium2, python-docx, chrome-lens-py: PDF/DOCX text extraction and OCR ingestion in a sandboxed subprocess parser.
• Tavily & DuckDuckGo Search: Tiered live case-law/gazette search (gov domains first, deduplicated + legal-filtered).
• APScheduler: HITL offer-expiry and SLA-breach cron jobs.
• python-jose & bcrypt: HS256 JWTs with token_version instant revocation, OTP lockout, and password hashing.
• Frontend: Next.js 16, React 19, TypeScript, Tailwind CSS v4, Framer Motion, GSAP, OGL (WebGL effects), Lucide icons.
```

## 12. Agent Frameworks & Orchestration [+7/7]

```
Two custom LangGraph state machines form the orchestration core (no CrewAI/AutoGen — deterministic control flow in code, LLMs only where judgment is needed):

• Contract Audit Graph: Ingests and segments contract text into structured clauses (AST clause taxonomy).
• Checks for missing mandatory provisions (e.g., overtime calculation under Labour Act 2006 §§100/102/108, arbitration clauses under Arbitration Act 2001, 120-day termination notice under §26).
• Dispatches clauses to retrieve_statutes_node for targeted statutory RAG, then runs perspective-aware risk analysis, a cross-clause conflict pass, citation verification with verbatim quote grounding, and structured executive synthesis.
• QA Copilot Graph: classify_query -> retrieve -> generate_answer -> verify, with a corrective rewrite loop when citations cannot be verified against retrieved context.
• Orchestration glue: APScheduler cron jobs (offer expiry + SLA breaches), MCP tool-calling over streamablehttp_client, and a code-managed multi-provider LLM fallback chain (Gemini 3-tier -> OpenRouter -> Groq -> ZAI).
```

## 13. Fine-tuning / Adaptation [+5/5]

```
We deliberately chose not to perform destructive parameter weight fine-tuning, as empirical research shows weight adaptation on rapidly changing statutes frequently induces catastrophic forgetting and hallucination. No LoRA, QLoRA, or full fine-tuning was performed anywhere in the system, and embeddings are off-the-shelf multilingual-e5-small.

Instead, we implemented Domain-Specific In-Context Adaptation:
• Alias ontology: 3,791 bilingual (Bengali/English) act aliases plus Bengali-digit section normalization resolve colloquial names (e.g. "শ্রম আইন") to canonical gazette IDs at retrieval time.
• Retrieval grounding over parametric memory: answers are conditioned on verbatim retrieved sections (38,378) with citation verification and abstention, so statutory amendments indexed in Qdrant take effect immediately without retraining.
• Enterprise playbook injection: client-specific compliance rules are injected as structured context into every audit prompt as a second-pass check, adapting behaviour per tenant without weight changes.
• Few-shot routing and role-tailored system prompts (general / lawyer / enterprise) adapt response depth and terminology per user role.
```

## 14. Frontend AI / Visual App Builders — VIBE CODING FIRST

```
☑ Google Antigravity IDE (custom)     → primary agentic IDE (verified: .agents/mcp_config.json, Serena context)
☑ OpenCode (custom)                   → secondary agentic coding workspace
☑ Claude Artifacts / Gemini Canvas / ChatGPT Canvas → keep ONLY if actually used for UI prototyping; remove any not used
☑ GLM (Zhipu AI, custom)              → keep ONLY if actually used as coding model
☐ Lovable / v0 (Vercel) / Bolt.new / Cursor Composer / Windsurf / Replit Agent / Framer AI → blank (not used to ship)
```

```
Our front end was built primarily through vibe coding — agentic AI IDEs turned product specs and design prompts into production code, with humans directing architecture, prompts, review, and quality gates:

• Google Antigravity IDE (primary): Agentic development environment used end-to-end for the Next.js 16 frontend — feature implementation, refactors, and debugging, augmented with Serena MCP semantic navigation (.agents/mcp_config.json).
• OpenCode: Secondary agentic coding workspace used for backend/frontend implementation across the stack.
• Claude Artifacts, Gemini Canvas & ChatGPT Canvas: Used to rapidly generate and explore UI components, layouts, and interaction patterns, which were then integrated, refined, and productionized in the repository.
• GLM (Zhipu AI): Used as an additional coding model for implementation assistance.

Human role in the loop: product/architecture decisions, AGENTS.md spec contracts, prompt design, code review of every agent change, and automated gates (lint, strict TypeScript, tests, production build) before merge. No drag-and-drop site builder (Lovable/v0/Bolt) generated the shipped app — the vibe-coded output was reviewed, integrated, and hardened as a normal codebase.
```

## 15. Workflow Automation

```
☑ LangGraph (preset)
☑ APScheduler (Async Python) — custom chip already added
☐ n8n / Zapier / Make / Apache Airflow / Temporal / Dagster / Prefect / Windmill / Activepieces — blank (not used; do not tick for the n8n bonus)
```

```
1. HITL Advocate Lifecycle Automation (APScheduler cron):
• Trigger: Periodic scheduler jobs — "HITL Offer & Submit Checks" and "SLA Breach & Payment Expiry" (app/services/cron.py).
• Integration: Expired 3-hour offers rotate to the next ranked advocate; SLA breaches trigger automatic credit refunds to the client and release advocate load. No human dispatcher needed.

2. AI Pipeline Automation (LangGraph):
• Trigger: Chat query / contract upload.
• Integration: Multi-node state machines classify, retrieve, generate, and verify (qa_graph); contracts are segmented, batch-audited (4 clauses/batch in parallel), quote-grounded, and synthesized into the final memo automatically.

3. Payment IPN & Notification Webhook Automation:
• Trigger: SSLCommerz instant payment notification (IPN) webhook.
• Integration: Auto-validates bKash/Nagad/Card transactions (MD5/signature verification, val_id idempotency), fulfills user credit balances via payment_fulfillment.py (fulfill_approved_payment), and dispatches confirmation emails via email_service.py.
```

## 16. Local / On-device LLMs — DEV-TIME ONLY (CONFIRMED 2026-12-13)

```
☑ Ollama (runtime)                    → tested on a teammate's own device via Ollama (dev-time only, quick benchmark Dec 2026)
☑ Qwen 2.5 (qwen2.5:7b)               → confirmed: local_qwen25_7b profile, quick report committed (see Evidence)
☑ Llama 3.1 (llama3.1:8b)             → confirmed: local_llama31_8b profile, quick report committed
☑ DeepSeek-R1 (deepseek-r1:8b)        → confirmed: local_deepseek_r1_8b profile, quick report committed
☑ Gemma 2 (gemma2:9b)                 → confirmed: local_gemma2_9b profile, quick report committed
☐ Gemma 3n (gemma3n:e4b)              → profile defined in backend models.json; no quick-benchmark report in the Dec 2026 set — do not claim as benchmark-tested unless the teammate confirms a separate run
☐ LM Studio / vLLM / llama.cpp / Apple MLX / GPT4All / TGI / TensorRT-LLM → blank (not used)
☐ Kimi / GLM (ChatGLM) / Mistral / Phi / Yi → blank (not used)
```

```
Local models (Ollama) were tested on a teammate's device during development to evaluate offline inference, privacy, and latency trade-offs against our cloud waterfall. Tested locally via Ollama quick benchmark (Dec 2026, 17 executed cases each from our 126-case dataset): DeepSeek-R1 8B (deepseek-r1:8b, 35.3%), Gemma 2 9B (gemma2:9b, 35.3%), Llama 3.1 8B (llama3.1:8b, 41.2%), and Qwen 2.5 7B (qwen2.5:7b, 41.2%). The deployed product uses cloud APIs exclusively (Gemini -> OpenRouter -> Groq -> ZAI) — no local runtime ships in production; local testing informed the cheap-model routing and fallback design.
```

**Evidence (backend repo `mahmudulhasantasin/legal-copilot-backend`):**
- Profiles with exact tags: `scripts/benchmark/models.json` (`local_deepseek_r1_8b`, `local_gemma2_9b`, `local_llama31_8b`, `local_qwen25_7b`)
- Quick reports: `scripts/benchmark/reports/benchmark_local_deepseek_quick_20261212T185159Z.json`, `benchmark_local_gemma2_quick_20261212T163723Z.json`, `benchmark_local_llama31_quick_20261212T174844Z.json`, `benchmark_local_qwen25_quick_20261212T192905Z.json`
- Summary cross-reference: Appendix in `scripts/benchmark/reports/latest_summary.md`; frontend summary: `README.md` §"Local / on-device LLM evaluation (dev-time only — not production)"

## 17. Agentic Frameworks Used

```
☑ LangGraph — graph-based agent orchestration   (the ONLY framework ticked)
☐ Pydantic-AI  → UNCHECK (Pydantic library is used for schemas; the pydantic-ai framework is not in requirements)
☐ Google ADK → UNCHECK (google-genai SDK is used; Google ADK agent framework is not)
☐ Hermes / OpenClaw / CrewAI / AutoGen / OpenAI Swarm / OpenAI Agents SDK / Letta / smolagents / Mastra / DSPy / Agno → blank
```

## 18. AI Development Lifecycle (AI-DLC)

```
☑ Claude Skills (.agents/skills/ in both repos)
☑ AGENTS.md spec (frontend/AGENTS.md + backend AGENTS.md)
☑ Context Engine (.context-engine/) — custom chip already added
☐ AWS Kiro / AWS AI-DLC GitHub workflow / BMAD-METHOD / GitHub Spec-Kit / Cursor Rules / Cline Memory Bank / Aider conventions / Windsurf Rules — blank (not adopted)
```

**Process notes:**

```
Our primary build methodology was vibe coding: agentic IDEs (Antigravity, OpenCode) implemented features from specs and prompts, while humans owned architecture, review, and release gates. This was governed by a spec-driven AI Development Lifecycle (AI-DLC):

1. Spec-Driven Governance & Change Safety (AGENTS.md): Every AI coding agent on this codebase is bounded by root AGENTS.md and context contracts — source-of-truth hierarchy (live source > git history > context cache), read-before-edit, never discard or overwrite user changes, and no destructive commands without explicit authorization.

2. Persistent Context Memory (.context-engine/ + .agents/skills/): PROJECT_CONTEXT.md and project_map.md act as the memory bank — updated whenever architecture, module boundaries, or APIs change, and intentionally kept free of secrets. Specialist skills live in .agents/skills/ (e.g. incremental-context workflow for feature work, debugging, and refactors).

3. Review Gates: No change ships on an agent's say-so. Frontend CI runs ESLint + strict TypeScript + PII-masker tests + production build on every push; backend CI runs the 202-test pytest suite (verified via `pytest --collect-only -q`); AI behaviour changes are gated on the tracked 126-case benchmark report before merging.
```

## 19. Data Lifecycle & Engineering (CORRECTED 2026-12-13 — verified against both repos)

> **How to use:** paste the ticks/text below into the dashboard "Data Lifecycle & Engineering" section, replacing the previous entries. Backend = `mahmudulhasantasin/legal-copilot-backend`, frontend = this repo. Every number/tick below was checked against code on 2026-12-13.

```
CORRECTIONS vs previous dashboard entry (screenshot audit):
- Dataset provenance (clarified 2026-12-13 by team): PRIMARY base = HuggingFace Ashik2380/bdlaws (43,071 rows / 1,469 acts, itself scraped from bdlaws.minlaw.gov.bd) — NOT Kaggle, and NOT originally scraped by us; our own bdlaws scraping (scrape_bdlaws_act.py / update_laws_batch.py) supplements missing/new Acts. Ultimate official source remains bdlaws.minlaw.gov.bd
- Corpus "3,547 Acts/statutes"               -> 38,378 sections / 1,384 Acts (aliases 3,525 -> 3,791)
- "Gemini 2.5, DeepSeek, Qwen 2.5 waterfall" -> Gemini 3.5 Flash Lite -> OpenRouter (Muse) -> Groq Qwen 3.8 27B -> ZAI GLM; DeepSeek/Qwen/R1 etc = local Ollama dev-time eval only (§16)
- D3.js ticked                               -> UNTICK D3 (not a dependency); TICK Recharts instead — implemented 2026-12-13 in charts.tsx TrendBarChart (Donut/Hairline remain hand-rolled SVG)
- Redis/Cache ticked                         -> UNTICK (no Redis; in-memory rate limiter/caches only)
- Deep Learning (PyTorch/TF/JAX) ticked      -> UNTICK (no DL framework in requirements; e5-small embeddings served by Qdrant Cloud inference)
- Synthetic/AI-generated ticked (as source)  -> UNTICK as product data source (generated files = benchmark fixtures only)
- Speech-to-Text unticked                    -> TICK (Groq Whisper whisper-large-v3 + Gemini fallback, voice mode)
- Audio format unticked                      -> TICK (voice-mode audio upload/transcription)
- YAML + JSONL ticked                        -> UNTICK (no YAML/JSONL app data; JSON + CSV-export + PDF/DOCX/TXT/MD/HTML/Images/Audio only)
- OCR implied Tesseract                      -> Chrome Lens OCR (chrome-lens-py) after pdf2image/pypdfium2 rendering
- MCP "7 tools / 3,547 corpus"               -> 11 tools (8 public legal + 3 internal gated OFF by default), 38,378 sections / 1,384 Acts
- "Next.js 14 real-time dashboards"          -> Next.js 16 dashboards fetching backend aggregates on page load (no websocket real-time)
- Scraper tools Playwright/Puppeteer/Scrapy  -> custom Python BeautifulSoup4 + Requests (none of those three used)
- Zod client validation (if present)         -> NOT used (no zod dependency; TypeScript types + Pydantic backend contracts)
```

### 1. Data Sources

```
☑ Internal (own DB / app data)          → Supabase PostgreSQL app data via SQLAlchemy asyncpg (backend app/models/)
☑ External APIs (paid/free)             → Qdrant Cloud (vector search + embedding inference), Gemini/OpenRouter/Groq/ZAI LLM APIs, Tavily + DuckDuckGo (MCP judgement search), SSLCommerz, Google OAuth, SMTP/Gmail email
☑ Public Web (scraping)                 → bdlaws.minlaw.gov.bd (Ministry of Law gazette statutes)
☑ Open Datasets (Kaggle, HF, gov)       → PRIMARY base corpus: HuggingFace dataset Ashik2380/bdlaws ("Bangladesh Laws (BDLaws) Dataset", 43,071 section rows / 1,469 acts, all 56 volumes) + official gov source bdlaws.minlaw.gov.bd supplemented by our own scraping. No Kaggle dataset used. (Separately, Hugging Face also hosts the embedding MODEL intfloat/multilingual-e5-small served via Qdrant inference — model, not dataset)
☑ User Uploads / Bulk Import            → contract uploads (pdf/docx/doc/png/jpg/jpeg/txt), enterprise playbooks (pdf/docx/doc/txt/md), lawyer proof, avatar, voice audio
☐ IoT / Sensor / Streaming              → blank (not used)
☐ Third-party / Partner Data            → blank (no data-broker/partner dataset; external APIs above are services, not datasets)
☐ Synthetic / AI-generated Data         → blank as a product/core data source (generated files exist only as benchmark fixtures, e.g. OCR test fixtures)
```

```
1. Sovereign Government Legal Data — provenance chain (official gazette -> HF dataset -> our supplement):
- Ultimate source: bdlaws.minlaw.gov.bd (Ministry/Legislative and Parliamentary Affairs Division, Bangladesh official gazette portal).
- BASE dataset (primary): HuggingFace Ashik2380/bdlaws — "Bangladesh Laws (BDLaws) Dataset" (https://huggingface.co/datasets/Ashik2380/bdlaws): 43,071 section rows / 1,469 unique acts-regulations across all 56 BDLaws volumes (100 repealed), one row per section (bdlaws.jsonl; fields incl. act_name/act_no/published_date/section_text/repealed). The dataset creator scraped it from bdlaws.minlaw.gov.bd in two batches (volumes 1-26 and 27-56) and published it on Hugging Face (HF license field: unknown; underlying texts are BD government gazette publications — official portal prevails, verify before redistribution per dataset card).
- OUR supplement: as needed (missing in-force Acts, new 2026 Acts/ordinances, amendments), we scraped bdlaws.minlaw.gov.bd directly with our own pipeline (backend scripts/scrape_bdlaws_act.py + scripts/update_laws_batch.py) and cleaned/filtered base+supplement into the live corpus: 38,378 sections / 1,384 Acts with 3,791 bilingual aliases (act_aliases.json) resolving Bengali/Banglish/colloquial names to canonical gazette IDs. Tracked in git for reproducibility of the supplement: 142 individual Act JSONs (5,298 sections) under data/laws/ plus the scrape/reingest scripts; the full merged corpus (data/laws/all_bangladesh_laws.json) is gitignored for size and hosted live in Qdrant Cloud (bd_laws_e5_small, 384d cosine).
2. First-party application data (own DB): users/RBAC, chat sessions/messages, uploaded contracts + audit memos, lawyer profiles/applications, enterprises + playbooks, payments/credit ledger, metric_events (backend app/models/).
3. User uploads: contracts (pdf/docx/doc/png/jpg/jpeg/txt), playbook policies (pdf/docx/doc/txt/md), lawyer proofs, avatars, voice-mode audio.
4. Evaluation fixtures (not product data): handcrafted 126-case gold benchmark datasets under backend scripts/benchmark/datasets/ (rag 55 / contract 36 / hallucination 18 / ocr 17), incl. generated OCR fixture documents.
```

### 2. Acquisition Methods

```
☑ Web Scrapers (Playwright, Puppeteer, Scrapy)  → TICK CATEGORY ONLY with clarification in text: actual stack is custom Python BeautifulSoup4 + Requests (Playwright/Puppeteer/Scrapy are NOT used and are not in requirements.txt); if the dashboard tick implies those named tools, untick this and rely on the text box
☑ MCP Servers for data access                   → our own bd-legal MCP server (FastMCP, backend app/services/mcp_server.py): 11 tools = 8 public legal tools + 3 internal tools gated OFF unless ENABLE_MCP_INTERNAL_TOOLS=true
☑ Automated Flows (n8n, Airflow, cron, webhooks)→ APScheduler cron jobs (backend app/services/cron.py: HITL 15-min rotation, SLA 1-hour checks, payment expiry) + SSLCommerz IPN webhooks. n8n/Airflow NOT used
☐ RSS / Atom Feeds                               → blank (not used)
☑ OCR (Tesseract, Donut, Textract)               → TICK CATEGORY with correction: actual OCR is Google Chrome Lens via chrome-lens-py after pdf2image (Poppler) / pypdfium2 page rendering (Tesseract/Donut/Textract NOT used)
☑ AI Extraction (LLM parsing of unstructured)    → LLM clause segmentation + playbook rule extraction (LangGraph contract graph; playbook parser)
☑ Bulk Upload (CSV/XLSX/PDF intake)              → document intake is PDF/DOCX/DOC/PNG/JPG/JPEG/TXT (+ MD for playbooks); CSV/XLSX intake is NOT supported (CSV exists only as admin payments/payouts EXPORT)
☑ API Pull / SDK integrations                    → Qdrant client, Gemini/OpenRouter/Groq/ZAI SDKs, SSLCommerz Order Validation API, Tavily search (MCP), Supabase client
☐ Email Inbox / Inbound Parsing                  → blank (outbound OTP/notification email only; no inbound email parsing)
☑ Speech-to-Text (Whisper, Deepgram)             → Groq Whisper (whisper-large-v3; STT_PROVIDER=auto) with Gemini fallback for voice mode (backend app/services/voice.py, POST /api/chat/transcribe). Deepgram NOT used. [Previous entry had this unticked — tick it]
```

```
Scrapers / crawlers used:
Two-layer provenance: (1) BASE corpus — the HuggingFace dataset Ashik2380/bdlaws was scraped by its creator from bdlaws.minlaw.gov.bd (two batches: volumes 1-26 and 27-56, all 56 volumes; 43,071 section rows / 1,469 acts) and published on Hugging Face; we took that dataset as our primary base. (2) OUR supplement scraping — custom Python scraper (backend scripts/scrape_bdlaws_act.py), one Act per run: requests.Session + BeautifulSoup4 (html.parser) over bdlaws.minlaw.gov.bd act/section pages, polite 0.6s delay between sections (DELAY_SECONDS), 3 retries with linear backoff (sleep 2s/4s/6s+), identified User-Agent; batch update pipeline in scripts/update_laws_batch.py (build DOCX act list -> scrape -> merge -> aliases -> Qdrant). Output: structured section JSON (id/act/section/title/text) per Act in data/laws/, later vectorized by scripts/reingest_small.py. Live corpus scale after cleaning/filtering base+supplement: 38,378 sections / 1,384 Acts (3,791 aliases).
Availability/repeal tracking: backend scripts/update_laws_batch.py + MCP check_act_status tool detect repealed/replaced Acts (e.g. Digital Security Act 2018 -> Cyber Security Act 2023 chain).

MCP servers for data access:
bd-legal-mcp-server (backend app/services/mcp_server.py, FastMCP from the `mcp` package, pinned mcp<2.0.0): 11 registered tools. Public (8): search_statutes, get_statute_by_section, list_act_sections, verify_legal_citation, check_act_status, search_case_law_by_topic, search_live_bd_judgements, get_corpus_stats. Internal, disabled unless ENABLE_MCP_INTERNAL_TOOLS=true (3): send_legal_email, query_supabase_readonly (validated read-only SELECT), get_supabase_contract_status. Deployed endpoint: https://bd-legal-mcp-server-z1ea.onrender.com/mcp

Bulk upload & OCR intake:
Contract upload accepts .pdf/.docx/.doc/.png/.jpg/.jpeg/.txt (backend app/api/contract.py); playbooks accept .pdf/.docx/.doc/.txt/.md (app/api/company.py). Ingestion (app/services/ingestion.py): pypdf text layer is trusted only when a page passes digital-text quality heuristics; every other page (scanned/Bengali/garbled/low-quality, max 50 pages) is rendered via pdf2image/Poppler or pypdfium2 and OCR'd with Chrome Lens (chrome-lens-py, _run_hybrid_ocr), falling back to the pypdf text if OCR returns empty. Untrusted documents are also parsed via the sandboxed parser path (app/services/sandbox_parser.py).
```

### 3. Parsing, Formats & Cleaning

```
Formats handled (raw formats):
☑ JSON  ☑ CSV (admin payments/payouts export only — no CSV intake)  ☐ XLSX  ☑ PDF  ☐ Parquet  ☐ Avro
☐ XML (no raw-XML intake; DOCX is parsed via python-docx)  ☐ YAML  ☐ JSONL  ☑ Markdown  ☑ HTML  ☑ Images (png/jpg/jpeg uploads + rendered PDF pages)  ☑ Audio (voice-mode uploads)  ☐ Video  ☐ Protobuf
[Previous entry ticked YAML + JSONL and left Audio unticked — reverse those]
```

```
Parsers used:
- pypdf (PdfReader): embedded text-layer extraction, trusted per-page only after quality heuristics (control-char/alpha/language checks in app/services/ingestion.py)
- python-docx: native DOCX text/table extraction
- BeautifulSoup4 (html.parser): bdlaws HTML section parsing (scripts/scrape_bdlaws_act.py)
- Chrome Lens (chrome-lens-py): OCR for scanned/Bengali/garbled pages after pdf2image/pypdfium2 rendering
- csv.writer: admin CSV exports (backend app/api/admin.py /export/payments.csv, /export/payouts.csv)

Formatters / converters:
- Unicode NFC normalization + Bengali-digit transliteration: app/services/legal_normalizer.py (unicodedata.normalize("NFC", ...), BN->EN digit mapping) — standardizes Bengali conjuncts/digits before alias matching, retrieval, and evaluation
- Markdown is the LLM output + memo format (rendered in frontend MarkdownViewer; DOCX redline export generated server-side)

Data cleaning & enrichment:
- Legal entity/alias resolution (act_aliases.json): 3,791 aliases resolve informal, colloquial, misspelled Bengali/Banglish statute names to canonical Act IDs (backend app/services/legal_normalizer.py)
- PII scrubbing before LLM calls (browser masker + backend re-scrub; see §10) and per-page text-trust decisions in ingestion (see §2)

Schema validation:
- Pydantic v2: FastAPI request/response contracts, SQLAlchemy DB models, and LangGraph state schemas across the backend (backend requirements pydantic>=2.8)
- Zod is NOT used (no zod dependency in frontend/package.json; frontend validation = TypeScript types + runtime guards + tests)
```

### 4. Storage Targets

```
☑ Relational (Postgres, MySQL)        → PostgreSQL via Supabase (SQLAlchemy asyncio + asyncpg) — MySQL not used
☐ NoSQL (Mongo, Dynamo, Firestore)    → blank (not used)
☑ Vector DB (pgvector, Pinecone, Weaviate) → Qdrant Cloud (collection bd_laws_e5_small, 384d, cosine) — pgvector/Pinecone/Weaviate not used
☑ Object Storage (S3, R2, GCS)        → Supabase Storage bucket for original contract files/proofs/avatars (S3-compatible; access via short-lived signed URLs)
☐ Data Warehouse (BigQuery, Snowflake, DuckDB) → blank
☐ Lakehouse (Delta, Iceberg, Hudi)    → blank
☐ Graph DB (Neo4j, ArangoDB)          → blank (LangGraph state is in-process graph orchestration, not a graph DB)
☐ Cache / KV (Redis, Memcached)       → blank — NOT used (rate limiter and caches are in-memory; backend app/core/rate_limit.py notes Redis only as a future shared-store option)
```

```
1. Relational schema (Supabase PostgreSQL, backend app/models/): users (RBAC roles, token_version, OTP lockout fields), chat_sessions/messages, contracts (storage_path, file_hash, soft-delete) + contract_memos (clauses_json, missing_provisions, overall_risk/risk_score, HITL status, lawyer_signature), lawyer_profiles (Bar Council credentials, rating, wallet), enterprises + company_playbooks (extracted rules), payments (reference_code, val_id, bank_tran_id, status) + credit_transactions ledger, metric_events, docs_config, inquiries, system_config.
2. Vector store: Qdrant Cloud bd_laws_e5_small — 38,378 statute sections, multilingual-e5-small dense vectors (384d cosine) merged with the deterministic alias path at query time (backend app/services/vector_store.py). Production query embeddings use Qdrant server-side inference (app/config.py EMBED_MODEL=intfloat/multilingual-e5-small); the local fastembed (ONNX) path exists only in the offline scripts/reingest_small.py and is commented out of requirements.txt.
3. Files: originals/proofs/avatars in Supabase Storage; downloads served via signed URLs after owner/enterprise/assigned-lawyer/admin checks (backend app/api/contract.py).
```

### 5. Visualization (open source preferred)

```
☑ Recharts                                  → IMPLEMENTED 2026-12-13 (frontend/package.json "recharts": "^3.11.3"; used by TrendBarChart in frontend/src/components/admin/charts.tsx — admin Daily Revenue vs Payouts bar chart over backend daily_series, replacing the previous hand-rolled div bars)
☐ Chart.js / D3.js / Plotly / Apache ECharts / Vega-Vega-Lite / Observable / Superset / Metabase / Grafana / Kibana / Streamlit / Dash → blank (not used; no such dependencies in frontend/package.json)
Custom tags kept: Custom SVG Visualizations (React / Next.js — DonutChart + HairlineMeter in the same charts.tsx remain hand-rolled SVG) · OGL WebGL & Framer Motion (landing hero/animation, not charting)
[Previous entry ticked D3.js — UNTICK it: D3 is not a dependency; the ticked library is Recharts, implemented as described above]
```

```
Visualization details:
Mixed visualization stack in React (frontend/src/components/admin/charts.tsx), styled with the project's Tailwind design tokens: (1) Recharts (open-source, dependency in frontend/package.json) powers TrendBarChart — the admin Daily Revenue vs Payouts dual-series bar chart (ResponsiveContainer + BarChart, emerald/slate, BDT tooltip) over the backend financials daily_series in /admin; (2) hand-rolled SVG remains for DonutChart (SVG circle stroke-dasharray geometry) and HairlineMeter KPI bars in the same file. No D3/Chart.js/other chart library is bundled.

Dashboards & reports:
Role-based Next.js 16 dashboards — Super-Admin (/admin: platform revenue, payment/payout reconciliation incl. CSV exports, lawyer/enterprise verification queues), Enterprise Admin (credits, members, playbooks, audit logs), Lawyer (/lawyer/pending, archive + earnings). Dashboards fetch backend aggregate APIs on page load/interaction (no websocket "real-time" feed); contract audit memos export as Markdown/print-PDF and annotated DOCX redlines.
```

### 6. Insights — AI, ML & Non-AI

```
☐ Classical ML (scikit-learn, XGBoost, LightGBM)     → blank (no classical ML models; matching/risk scoring are explicit heuristics)
☐ Deep Learning (PyTorch, TensorFlow, JAX)          → blank [UNTICK vs previous entry: no PyTorch/TensorFlow/JAX in requirements.txt; the pretrained multilingual-e5-small embedding model is served by Qdrant Cloud inference, and hosted LLM APIs are called as services. fastembed/ONNX appears only in the offline reingest script]
☑ LLM Inference / RAG over data                      → LangGraph RAG copilot + ContractMind auditor over the 38,378-section corpus
☐ Forecasting (Prophet, statsmodels, NeuralProphet)  → blank
☐ Anomaly Detection                                  → blank (SLA-breach flags are deterministic timers, not ML anomaly detection)
☐ Clustering / Segmentation                          → blank
☑ Rule Engine / Heuristics (non-AI)                  → deterministic alias resolution, citation/repeal verifier, playbook enforcement, weighted HITL matching, AST clause segmentation
☐ Statistical Analysis                               → blank as a modelling component (benchmark pass-rates/latency percentiles are evaluation reporting only — see §9; no statistical/PR forecasting models)
```

```
AI / ML details:
- Production LLM waterfall (cloud APIs only): Google Gemini 3.5 Flash Lite primary (Gemini tier ladder) -> OpenRouter (meta/muse-ember-1.1:free) -> Groq Qwen 3.8 27B -> ZAI GLM last resort. [Corrects previous "Gemini 2.5, DeepSeek, Qwen 2.5 waterfall" entry]
- Embeddings: pretrained intfloat/multilingual-e5-small (384d) served via Qdrant Cloud inference for production queries (backend app/config.py, app/services/vector_store.py); dense vectors are merged with the deterministic 3,791-alias exact-match path (dual-path retrieval).
- Local models (dev-time evaluation only, §16): DeepSeek-R1 8B, Gemma 2 9B, Llama 3.1 8B, Qwen 2.5 7B via Ollama quick benchmark (17 cases each, Dec 2026). No local LLM serves production traffic.

Non-AI analytics:
- Deterministic legal rule engine: 3,791-entry act_aliases.json resolves colloquial/misspelled Bengali/Banglish statute names to canonical IDs; statutory repeal/status verifier flags repealed acts and replacement chains (e.g. Digital Security Act 2018 -> Cyber Security Act 2023) before answering.
- Deterministic contract heuristics: 8-domain clause segmentation with quote-grounded findings, missing-clause detection, and weighted risk scoring; enterprise playbook rules enforced clause-by-clause.
- HITL dispatch ranking: weighted multi-factor score (specialization, rating, workload, affinity, urgency) with 3-hour offer rotation (backend app/services/lawyer_assignment.py).

How are insights delivered to users?
1. Interactive streaming interface: token-streamed Markdown answers with clickable statutory citation chips (canonical Act/section links to bdlaws gazette URLs) and color-coded risk severity badges.
2. Role-based dashboards: citizen/enterprise contract risk reports with redline diffs (+/- clauses), lawyer review workspace with earnings, and enterprise compliance views (playbook violations, member quotas, audit logs).
```

### 7. Pipelines & Orchestration

```
Orchestration:
- LangGraph multi-node StateGraphs (backend app/agents/qa_graph.py legal copilot + app/agents/contract_graph.py ContractMind auditor): cyclic graph orchestration coordinating retrieval, verification, generation, and audit nodes with deterministic guardrails between LLM steps.

Scheduling / Triggers:
- APScheduler AsyncIOScheduler (backend app/services/cron.py) with IntervalTrigger jobs: HITL offer expiry/rotation (15-min cycle), SLA breach checks (hourly), pending-payment expiry (24h). Plus event-driven triggers: SSLCommerz IPN/success webhooks, OTP email dispatch.

Streaming / Real-time:
- Server-Sent Events (SSE): FastAPI StreamingResponse streams copilot answers token-by-token to the Next.js client (backend app/api/chat.py query-stream), with client-side PII masking before transmission. Dashboards are request/response (see §5), not websocket streams.
```

### 8. Outbound — APIs & Distribution

```
Outbound APIs:
- FastAPI REST API: fully typed endpoints (165 operations, 12 routers), documented via OpenAPI/Swagger at /api/docs and /api/openapi.json (backend app/main.py). Authenticated by HS256 JWT (tv-claim revocation); role-based access per endpoint.

Webhooks & exports:
- SSLCommerz IPN webhook (backend app/api/payments.py): MD5 verify_sign signature checked (verify_ipn_signature) AND re-validated against the SSLCommerz Order Validation API — POST body alone is never trusted; success/IPN callbacks grant credits idempotently (val_id).
- Exports: admin CSV (payments/payouts), contract DOCX redline download, signed-URL original-file downloads, Markdown/print-PDF audit memos.

Embeddings / model serving:
- bangladesh-legal MCP server (FastMCP, backend app/services/mcp_server.py; deployed: https://bd-legal-mcp-server-z1ea.onrender.com/mcp) exposes the verified corpus — 38,378 sections / 1,384 Acts — to external AI clients (Cursor, Claude Desktop) via 8 public legal tools (search_statutes, get_statute_by_section, list_act_sections, verify_legal_citation, check_act_status, search_case_law_by_topic, search_live_bd_judgements, get_corpus_stats); 3 additional internal tools (send_legal_email, query_supabase_readonly, get_supabase_contract_status) stay disabled unless ENABLE_MCP_INTERNAL_TOOLS=true. Embeddings for production retrieval are served by Qdrant Cloud inference (multilingual-e5-small), not a self-hosted model server.
```

**Evidence index (both repos):** base dataset — HuggingFace [Ashik2380/bdlaws](https://huggingface.co/datasets/Ashik2380/bdlaws) (43,071 rows / 1,469 acts / 56 volumes, `bdlaws.jsonl`, HF license: unknown — verify terms, official bdlaws portal prevails); corpus counts — backend `README.md` §1 + `data/laws/act_aliases.json` (3,791 keys) + `scripts/benchmark/reports/latest_summary.md`; scraper/OCR — `scripts/scrape_bdlaws_act.py`, `app/services/ingestion.py`, `app/services/sandbox_parser.py`; MCP tools — `app/services/mcp_server.py` (`@mcp.tool` definitions); storage — `app/models/`, `app/services/vector_store.py`, `app/api/contract.py` (Supabase Storage signed URLs); viz — `frontend/package.json` (no chart/zod deps), `frontend/src/components/admin/charts.tsx`; voice — `app/services/voice.py`, `app/api/chat.py` (`/transcribe`); payments — `app/api/payments.py` (MD5 + Order Validation API); cron — `app/services/cron.py`.

---

*Last updated: 2026-12-14 · Keep this file and the dashboard in sync — edit here first, then paste there. Judge Access Note (passwords) is dashboard-only, never in this repo. 2026-12-14 verification pass: demo video published Public (youtu.be/T4wyDfv2hTo); demo-account email+password logins live-verified for all 4 roles (values in Render env + dashboard Judge Access fields only); frontend/backend `/docs` re-verified login-free (HTTP 200); code-reference index added to `FINAL_SUBMISSION_CHECKLIST.md` §9 (backend `c592351`, frontend `2e86a8d`).*
