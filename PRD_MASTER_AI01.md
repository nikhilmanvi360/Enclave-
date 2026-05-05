# 📄 MASTER PRD — AI-01: Multi-Agent Misinformation Dissection Engine
**Hackathon Track:** AI / Multi-Agent Systems
**Version:** 2.0 | **Date:** May 5, 2026
**Build Window:** 24 Hours

---

## 1. Executive Summary

The **Multi-Agent Misinformation Dissection Engine** is a real-time AI fact-checking platform where three specialized AI agents independently research a claim using live web search, debate their findings, and submit to a Judge Agent that independently scrapes and verifies sources before rendering a confidence-scored, fully explainable verdict. A human-in-the-loop feedback system allows users to challenge verdicts, triggering re-analysis. The system includes content moderation, session history, and a visually animated debate timeline.

---

## 2. Problem Statement

Misinformation spreads at machine speed. Manual fact-checkers are too slow. Existing AI tools produce a single opaque verdict with no explanation of how the conclusion was reached. Users have no way to audit, challenge, or understand the reasoning.

**The Gap:** No tool shows the *full reasoning chain* — conflicting perspectives, source verification, agent debate — resolved into a trusted verdict with a confidence score and human feedback loop.

---

## 3. Complete System Architecture

```
┌──────────────────────────────────────────────────────┐
│                   USER INPUT LAYER                   │
│         Claim Text → Content Moderation Check        │
└───────────────────────┬──────────────────────────────┘
                        │ PASS
                        ▼
┌──────────────────────────────────────────────────────┐
│              ORCHESTRATOR LAYER                      │
│         Spawns 3 agents simultaneously               │
└────────┬──────────────┬──────────────┬───────────────┘
         │              │              │
         ▼              ▼              ▼
   ┌──────────┐   ┌──────────┐   ┌──────────┐
   │ Agent A  │   │ Agent B  │   │ Agent C  │
   │ Skeptic  │   │Supporter │   │ Analyst  │
   │+WebSearch│   │+WebSearch│   │+WebSearch│
   └──────────┘   └──────────┘   └──────────┘
         │              │              │
         └──────────────┴──────────────┘
                        │
                        ▼
         ┌──────────────────────────┐
         │   Validation Layer       │
         │ JSON check + source check│
         └──────────────┬───────────┘
                        │
                        ▼
         ┌──────────────────────────┐
         │      JUDGE AGENT         │
         │ Web scrapes cited sources│
         │ Weighs all arguments     │
         │ Confidence score output  │
         └──────────────┬───────────┘
                        │
                        ▼
         ┌──────────────────────────┐
         │     HISTORY STORAGE      │
         │ Save claim + verdict +   │
         │ agents + confidence      │
         └──────────────┬───────────┘
                        │
                        ▼
         ┌──────────────────────────┐
         │   USER FEEDBACK LOOP     │
         │ Satisfied? YES → Show    │
         │ Result. NO → Re-trigger  │
         │ Agent Analysis (max 3x)  │
         └──────────────────────────┘
```

---

## 4. Agent Roles Summary

| Agent | Role | Strategy | Output |
|-------|------|----------|--------|
| Agent A — Skeptic | Challenges the claim | Searches for counter-evidence | JSON with AGAINST stance |
| Agent B — Supporter | Defends the claim | Searches for supporting sources | JSON with FOR stance |
| Agent C — Analyst | Neutral fact-finder | Checks stats, science, dates | JSON with NEUTRAL stance |
| Judge Agent | Final arbiter | Scrapes + cross-verifies all sources | Verdict + confidence score |

---

## 5. End-to-End User Flow

1. **User opens app** — sees a clean, animated hero input area
2. **User types a claim** — real-time character counter, submit on Enter or button
3. **Content moderation** — instant check; vulgar/harmful content shows error and blocks pipeline
4. **Agent cards appear** — three cards animate in with "Researching..." state per agent
5. **Agents complete** — each card populates with stance, evidence sources, main argument
6. **Judge processes** — "Judge is independently verifying sources..." animation plays
7. **Verdict renders** — large colored verdict badge, confidence meter animates, debate timeline unfolds
8. **History saved** — entry auto-saved to session history sidebar
9. **Feedback prompt** — "Are you satisfied with this verdict?" YES / NO buttons
10. **If NO** — re-analysis triggers, agents go back to "Researching..." state, max 3 retry loops
11. **If YES** — result marked accepted, user can submit a new claim or view history

---

## 6. Content Moderation Rules

| Trigger Type | Examples | Response |
|-------------|----------|----------|
| Profanity / vulgarity | Slurs, explicit language | Red error banner, block pipeline |
| Harmful intent | Violence incitement, harassment | Red error banner, block pipeline |
| Empty input | Blank or whitespace only | Inline validation error |
| Too short | < 10 characters | "Please enter a complete claim" |
| Repetitive spam | Same claim submitted 3+ times in 60s | Rate limit message |

---

## 7. Feedback Loop Logic

```
Max retries: 3
On re-analysis:
  - Agents are re-prompted with: "Previous verdict was disputed by user. Dig deeper."
  - Judge is re-prompted with: "User challenged verdict. Scrutinize sources more carefully."
  - History entry is updated with re-analysis round number
  - After 3 retries: "Maximum re-analysis reached. Verdict stands." message shown
```

---

## 8. Confidence Score Calculation

```
Confidence = weighted combination of:
  Source credibility tier     → Academic/Gov = high, News = medium, Blog = low
  Agent consensus             → 3/3 agree = +30pts, 2/3 agree = +15pts, split = +0pts
  Recency of sources          → <1 month = +10pts, <1 year = +5pts, older = 0pts
  Logical consistency         → Judge evaluates argument coherence internally
  Judge's independent verify  → Source confirms agent claim = +10pts per confirmed source
```

---

## 9. Verdict Types

| Verdict | Color | Meaning |
|---------|-------|---------|
| TRUE | Green | Claim is supported by credible evidence |
| FALSE | Red | Claim is contradicted by credible evidence |
| MISLEADING | Yellow/Amber | Claim contains partial truth but is framed deceptively |
| UNVERIFIED | Grey | Insufficient evidence to determine either way |

---

## 10. MVP Scope — 24-Hour Hackathon

### ✅ Must Have (Hours 1–18)
- Content moderation check on input
- 3 parallel agent calls with web search
- Agent response validation layer
- Judge Agent with independent web source verification
- Verdict + confidence score display
- User feedback loop with re-analysis (up to 3 retries)
- Session history sidebar
- Animated debate timeline UI
- Confidence meter animation
- Responsive, light-theme, beautiful UI

### 🟡 Nice to Have (Hours 18–22)
- Source credibility badges (Academic / News / Blog tags)
- Claim categories auto-detected (Health / Politics / Science / Other)
- Share verdict as image/link
- Export history as PDF

### ❌ Out of Scope
- User authentication / accounts
- Database persistence across sessions
- Mobile app
- Multi-language support

---

## 11. Performance Targets

| Metric | Target |
|--------|--------|
| Content moderation check | < 500ms |
| All 3 agents complete | < 15 seconds |
| Judge Agent verdict | < 10 seconds after agents |
| Total end-to-end | < 30 seconds |
| UI frame rate | 60fps animations |
| Re-analysis loop | < 30 seconds per retry |

---

## 12. Sub-PRD Documents

| Document | Covers |
|----------|--------|
| PRD_FRONTEND_AI01.md | UI design system, component specs, animations, state machine |
| PRD_BACKEND_AI01.md | API orchestration, agent prompts, validation, Judge logic |
| PRD_DATABASE_AI01.md | History schema, storage strategy, feedback data model |
| PRD_AI_AGENTS_AI01.md | Agent system prompts, web search integration, Judge scraping logic |

---

## 13. Risk Register

| Risk | Probability | Mitigation |
|------|------------|------------|
| API rate limits hit | Medium | Promise.all + exponential backoff retry |
| Web search returns no results | Low | Fallback to model knowledge, flag as "limited evidence" |
| Agent returns malformed JSON | Medium | Validation layer catches + retries agent call once |
| Judge scraping blocked by site | Medium | Graceful fallback to agent-provided summary |
| Demo latency > 30s | Low | Per-agent streaming progress keeps UI alive |
| Infinite feedback loop | Low | Hard cap at 3 re-analysis rounds |

---

## 14. Demo Script (Judges Presentation)

**Opening line:** *"Misinformation kills. But when even AI can hallucinate, how do we know what's true?"*

1. Enter: **"COVID-19 vaccines contain microchips"** → show agents spawn live
2. Point out: *"Three agents, opposing roles, real web search — all running simultaneously"*
3. Show agent cards populate with actual cited URLs
4. Show Judge processing: *"The Judge now independently scrapes those sources to verify"*
5. Reveal: **FALSE — 97% confidence** in red
6. Walk through debate timeline step by step
7. Click **"Not Satisfied"** — show re-analysis triggering live
8. Close: *"This is explainable, auditable, human-in-the-loop AI fact-checking at scale"*

---

*Document Version: 2.0 | Last Updated: May 5, 2026 | AI-01 Hackathon Build*
