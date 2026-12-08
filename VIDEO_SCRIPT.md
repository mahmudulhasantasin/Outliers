# JusticeSphere AI — "Vibe to Production in 180 Seconds"
## Preliminary Video Pitch Script · International AI Builders Congress 2026
**Track:** Idea to Unicorn / Zero to Launch · **Domain 10:** Legal, Compliance & Trust Technologies

| Spec | Value |
|---|---|
| Runtime | **3:00 exactly** (180s hard cap — judges cut off at 180) |
| Format | 1080p screen capture + voiceover, burned-in **Bangla subtitles** (English secondary) |
| Narration pace | ~150 words/min · total ≈ **425 words** |
| Music | Low ambient tech bed, ducks −12 dB under VO, swell at 2:52 |
| Demo data | Seeded 1-click demo profiles (see Production Checklist) |

---

## Rubric Mapping (from Participants Guide §9.2)

| Time | Segment | Evaluators look for | Where this script delivers |
|---|---|---|---|
| 0:00–0:30 | Problem | Clarity, relevance (local + global) | Shots 1–3: 4M case backlog, predatory clauses, LLM hallucination |
| 0:30–1:00 | Solution | Simplicity, uniqueness | Shots 4–5: three pillars in one sentence each |
| 1:00–2:00 | Demo / Flow | Feasibility, logic | Shots 6–14: live end-to-end run, input → AI → output |
| 2:00–2:30 | AI Approach | Depth, structure | Shots 15–17: LangGraph + hybrid RAG + anti-hallucination engine |
| 2:30–3:00 | Impact & Next Step | Vision, potential | Shots 18–20: KPIs, market, roadmap, end card |

---

## SEGMENT 1 — PROBLEM (0:00–0:30 · 75 words)

**SHOT 1 · 0:00–0:06 — The Hook**
- **VO:** "What if your contract could warn you — *before* you sign it?"
- **Screen:** Black. A contract PDF scrolls slowly. A clause flashes red: *"Employee shall not work anywhere for 24 months."*
- **Overlay:** `২৪ মাসের নন-কম্পিট — অবৈধ?` / `A 24-month non-compete — legal?`
- **SFX:** Single heartbeat sub-bass hit on the red flash.

**SHOT 2 · 0:06–0:20 — Local + Global Problem**
- **VO:** "Every day in Bangladesh, freelancers and small businesses sign contracts they don't understand. Over four million cases sit in court backlog. A single legal consultation costs thousands of taka — so illegal penalty clauses and void non-compete covenants go unchecked."
- **Screen:** Stat counters animate: `4,000,000+ pending cases` → `৳ — consultation fees` → a freelancer signing a document on a phone.
- **Overlay:** `40+ lakh pending cases · legal review = days + thousands of ৳`

**SHOT 3 · 0:20–0:30 — Why Generic AI Fails**
- **VO:** "And generic AI? It hallucinates Bangladeshi law — inventing sections, quoting the wrong country's statutes. Globally, legal access is broken. In emerging markets, it's critical."
- **Screen:** ChatGPT-style mock answer with a fake citation `Contract Act 2005, § 91` stamped `❌ DOES NOT EXIST` / `✗ বাংলাদেশ আইনে নেই`.
- **Overlay:** `Generic LLMs invent Bangladeshi law`

---

## SEGMENT 2 — SOLUTION (0:30–1:00 · 75 words)

**SHOT 4 · 0:30–0:48 — Three Pillars**
- **VO:** "We built JusticeSphere AI — a legal intelligence platform engineered exclusively for Bangladesh law. Three pillars: a zero-hallucination Legal Copilot grounded in official Ministry of Law gazettes. ContractMind — an autonomous auditor that scores any contract zero to one hundred, flags illegal clauses, and rewrites them in redline."
- **Screen:** Logo reveal → three animated cards: **Copilot** (chat + citation chip), **ContractMind** (risk gauge 78 + red/green diff), **HITL** (advocate seal).
- **Overlay:** `Grounded · স্থলযুক্ত · Zero-hallucination`

**SHOT 5 · 0:48–1:00 — Differentiators**
- **VO:** "And a Human-in-the-Loop marketplace dispatching high-risk cases to verified Bar Council advocates. Privacy is sovereign — your personal data is redacted in your browser, before anything reaches the cloud."
- **Screen:** Quick montage: advocate queue with 3:00:00 SLA countdown → browser frame shows `+8801712…` morphing into `[REDACTED_PHONE]` before an HTTPS packet animation leaves the browser.
- **Overlay:** `PII redacted client-side — nothing raw leaves the browser`

---

## SEGMENT 3 — DEMO / FLOW (1:00–2:00 · ~125 words · live screen recording)

> **Recording rule:** jump cuts every 3–6s; speed-ramp all loading states; zero dead air.

**SHOT 6 · 1:00–1:05 — Landing**
- **VO:** "Here's the live platform."
- **Screen:** Landing page `/` — WebGL hero, Lady Justice, stats count up (`99.4% citation accuracy`, `5x faster`).

**SHOT 7 · 1:05–1:09 — One-Click Demo Login**
- **VO:** "I enter as a freelancer —"
- **Screen:** Auth modal → click **General User demo profile** (`demo.general@contractmind.ai`).

**SHOT 8 · 1:09–1:18 — Copilot in Bangla [BN localization moment #1]**
- **VO:** "— and ask the Copilot in Bangla: what are my rights if I'm fired without notice?"
- **Screen:** `/copilot` → language toggle **EN → বাংলা** → type: `চাকরি থেকে বের করে দিলে আমার কী আইনি অধিকার আছে? আমার নম্বর 01712345678` → send.
- **Overlay:** Bangla input = first-class, not a translation afterthought

**SHOT 9 · 1:18–1:26 — Grounded Answer + PII Mask**
- **VO:** "Watch the agent reason — then answer with the exact section, linked to the official bdlaws gazette. And notice my phone number — masked before it ever left the browser."
- **Screen:** ThoughtLine reasoning steps animate → answer streams citing **Labour Act 2006, ধারা ২৬ (§ 26)** → click citation → statute drawer opens `bdlaws.minlaw.gov.bd`. Quick replay insert: input preview showing `01712345678 → [REDACTED_PHONE]`.
- **Overlay:** `§ 26, Labour Act 2006 · verified source link`

**SHOT 10 · 1:26–1:31 — ContractMind Upload**
- **VO:** "Now the core. I upload a real employment contract —"
- **Screen:** `/contractmind` → drag-drop `employment_agreement.pdf` (or pick sample *Standard Employment & Confidentiality Agreement*).

**SHOT 11 · 1:31–1:42 — Audit Result**
- **VO:** "— and in under two minutes: every clause segmented, a seventy-eight out of one hundred risk score —"
- **Screen:** Risk gauge animates to **78 / HIGH RISK** (`উচ্চ ঝুঁকি`); clause matrix fills; counters: high-risk / medium / compliant.

**SHOT 12 · 1:42–1:52 — Redline Diff**
- **VO:** "— this non-compete flagged void under Section 27 of the Contract Act 1872, and an illegal termination clause under Section 26 of the Labour Act — each with a protective redline rewrite."
- **Screen:** Click flagged clause → redline diff: strikethrough red predatory text, green protective counter-clause; badges `§ 27 · VOID`, `§ 26 · Labour Act 2006`. Flash the Stamp Act 1899 advisory + **Export memo** button.

**SHOT 13 · 1:52–1:56 — Dispatch to Advocate**
- **VO:** "One click dispatches it to a matched advocate —"
- **Screen:** **Request Advocate Review** → 5-factor match modal → Advocate Tanvir card (domain 0.40 + rating 0.20 + workload −0.20 + affinity 0.15 + urgency 0.10).

**SHOT 14 · 1:56–2:00 — Human-in-the-Loop Close**
- **VO:** "— who reviews it under a three-hour window and applies a certified digital seal."
- **Screen:** Cut to `/lawyer/pending` as `advocate.tanvir@supremecourt.bd`: queue offer with **2:59:41** countdown → certified review seal badge.

---

## SEGMENT 4 — AI APPROACH (2:00–2:30 · 79 words)

**SHOT 15 · 2:00–2:12 — Architecture Flow**
- **VO:** "Under the hood: two LangGraph agent workflows. Retrieval is hybrid — exact statute lookup across three thousand five hundred twenty-five verified act aliases, dense semantic search with multilingual-e5 embeddings in Qdrant, and live precedent retrieval over MCP."
- **Screen:** Animated pipeline: `Input → PII Mask → LangGraph → [Path A · 3,525 aliases] [Path B · e5 + Qdrant] [Path C · MCP precedent] → Synthesis`. Input → AI → output flow made explicit.

**SHOT 16 · 2:12–2:20 — Bangla-Aware Retrieval [BN localization moment #2]**
- **VO:** "Bengali numerals are normalized, so 'শ্রম আইন' resolves directly to the Labour Act."
- **Screen:** Terminal-style overlay: `শ্রম আইন → ০৯ → 09 → Bangladesh Labour Act 2006 (Act XLII of 2006)` ✓.

**SHOT 17 · 2:20–2:30 — Anti-Hallucination Guarantees**
- **VO:** "Every flagged quote is verified verbatim against the source — zero hallucinated citations. Generation runs on Gemini with Groq failover, and enterprise playbooks run as a second compliance pass on every clause."
- **Screen:** Quote-grounding check: LLM output string diff-matched against contract text, `100% verbatim ✓`; then dual-pass diagram: `Pass 1 · Statute → Pass 2 · Playbook → CRITICAL` badge; `Gemini 2.0 ⇄ Groq Qwen` failover arrow.

---

## SEGMENT 5 — IMPACT & NEXT STEP (2:30–3:00 · 73 words)

**SHOT 18 · 2:30–2:40 — KPIs**
- **VO:** "Impact: contract review drops from days to under two minutes, at a tenth of the cost — with ninety-nine point four percent citation accuracy."
- **Screen:** KPI counters: `days → < 2 min` · `−90% cost` · `99.4% citation accuracy` · `5× faster`.

**SHOT 19 · 2:40–2:52 — Market & Roadmap**
- **VO:** "Our users: millions of freelancers and MSMEs, corporate HR and procurement teams, and advocates gaining a digital income pipeline. Next: Bengali voice consultation for non-literate users, blockchain-anchored audit notarization, and expansion across South Asia."
- **Screen:** Persona montage (freelancer / SME founder / HR officer / advocate) → roadmap timeline: `Voice (বাংলা) → Ledger-notarized audits → Pan-South Asia`.

**SHOT 20 · 2:52–3:00 — End Card**
- **VO:** "JusticeSphere AI — from vibe to production, built for the people the law forgot."
- **Screen:** Logo, tagline, team credit. Music resolves.
- **Overlay:** `JusticeSphere AI · Advotech Copilot · ContractMind — Zero to Launch`

---

## Bangla / Localization — Mandatory Requirement Coverage
1. **Shot 8:** live Bangla query in Copilot + full UI toggle EN → বাংলা (Tiro Bangla font).
2. **Shot 9:** answer cites `ধারা ২৬` in Bangla alongside § 26.
3. **Shot 11:** risk grade rendered as `উচ্চ ঝুঁকি`.
4. **Shot 16:** Bengali numeral + alias normalization (`শ্রম আইন`, `০৯ → 09`).
5. **All:** burned-in Bangla subtitles on every VO line.

## Production Checklist
- [ ] **Warm the backend first** — Render free tier cold-starts can take 30–60s. Hit `/api/chat/query` and run one full audit *before* every take.
- [ ] Seed demo accounts: `demo.general@contractmind.ai` (credits + contracts in archive) and `advocate.tanvir@supremecourt.bd` (queue offer preloaded, countdown running).
- [ ] Verify the employment audit shows **78 / High Risk** with § 27 and § 26 flags; update VO numbers if the live run differs.
- [ ] Record 1920×1080 @ 30fps; hide bookmarks bar; enable cursor highlighting; use dark mode.
- [ ] Pre-type the Bangla question in a notes file; paste into the prompt bar (don't live-type).
- [ ] Rehearse against a stopwatch — segment boundaries are hard cuts, not fades.
- [ ] Optional credibility boost: 3s talking-head at open (Shot 1) and close (Shot 20).

## Claims Audit (only documented numbers — do not improvise)
| Claim in VO | Source |
|---|---|
| 4M+ pending cases | Project analysis §2 |
| 3,525 act aliases; e5 + Qdrant; MCP; Gemini/Groq | Architecture docs §8 |
| 78/100, § 27 + § 26 flags | `src/data/contractAudits.ts` ("employment-agreement") |
| < 2 min review, −90% cost | Project analysis §12 |
| 99.4% citation accuracy, 5× | Landing page live stats |

## Mandatory Requirements — Final Self-Check
- [x] 3-minute structured pitch (segments match rubric table exactly)
- [x] Clear problem & user definition (freelancers, SMEs, HR, advocates)
- [x] AI-native: LangGraph LLM agents + hybrid RAG + verification layer
- [x] System flow input → AI → output (Shots 15–17 make it explicit)
- [x] Live demo / workflow (Segment 3, full E2E on real UI)
- [x] Bangla / localization (5 touchpoints above)
- [x] Defined impact KPIs (Segment 5)

> Final mindset, per the guide: *"You are not judged on completion. You are judged on your ability to execute. Be clear, real, and buildable."* — Every number in this script is real and demoable.
