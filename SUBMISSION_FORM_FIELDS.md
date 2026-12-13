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
> contract p50 35.4s (overall p50 10.4s, p95 75.1s) · backend tests 198 ·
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
• "INSUFFICIENT_EVIDENCE": Intercepts foreign legal inquiries (e.g., Indian BNS, UK/US Delaware law), politely clarifying that jurisdiction is strictly confined to Bangladesh law.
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
☑ DeepSeek        → keep ONLY if team actually used it dev-time; otherwise UNCHECK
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

Data sources: 38,378 sections / 1,384 Acts from official bdlaws gazettes, 3,791 bilingual aliases (Bengali + English names resolved to canonical gazette IDs, Bengali-digit numerals normalized).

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

Methodology: deterministic evaluators (Hit@K/MRR, keyword/act matching, OCR character-error-rate, statutory-status accuracy) with per-case thresholds — no LLM-as-judge or RAGAS claims. Every failure is retained in the tracked report with diagnostic reasons (missed keywords, threshold failures, risk-band mismatches) and used as regression cases for prompt/retriever iteration. The backend unit/integration suite (198 tests, incl. security regressions) runs separately in CI.
```

## 10. Guardrails, Safety & Privacy [+6/6]

```
• Client-Side & Backend PII Scrubbing: Regex-based redaction of Bangladesh National ID (NID) numbers (10/13/17 digits), phone numbers (+8801[3-9] and 01[3-9] formats, including Bengali digits and spaced/dashed forms), bank account numbers, and personal names — applied in the browser before transmission and re-applied server-side before any LLM call, so raw identifiers never reach LLM inference. The original uploaded file is stored owner-only (Supabase Storage) solely for owner/advocate re-download.
• Deterministic Anti-Repeal Checks: Verifies that cited laws belong to active, non-repealed statutes in the Bangladesh Code (check_act_status over the gazette index); repealed or unverified citations are stripped/flagged before display (94.4% citation grounding on the tracked benchmark).
• Strict Jurisdictional Boundary: Queries regarding foreign laws (e.g. Indian BNS, UK/US law) are intercepted by a deterministic guard plus the few-shot router (INSUFFICIENT_EVIDENCE) and politely redirected to Bangladesh law only.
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

3. Review Gates: No change ships on an agent's say-so. Frontend CI runs ESLint + strict TypeScript + PII-masker tests + production build on every push; backend CI runs the 198-test pytest suite; AI behaviour changes are gated on the tracked 126-case benchmark report before merging.
```

---

*Last updated: 2026-12-13 · Keep this file and the dashboard in sync — edit here first, then paste there. Judge Access Note (passwords) is dashboard-only, never in this repo.*
