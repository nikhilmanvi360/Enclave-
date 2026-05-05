# 📄 Product Requirements Document (PRD)
## AI-01: Multi-Agent Misinformation Dissection Engine
**Hackathon Track:** AI / Multi-Agent Systems
**Version:** 1.0 | **Date:** May 5, 2026

---

## 1. Executive Summary

The **Multi-Agent Misinformation Dissection Engine** is an AI-powered fact-checking system where multiple specialized AI agents independently analyze a claim, retrieve real-world evidence, debate their findings, and produce a confidence-scored, explainable verdict — all orchestrated by a central Judge Agent. The system is designed to be transparent, auditable, and visually compelling for judging panels.

---

## 2. Problem Statement

Misinformation spreads faster than manual fact-checkers can respond. Existing AI tools either produce a single, unverifiable output or lack explainability. Users cannot trust a black-box verdict.

**The Gap:** No tool currently shows *how* conflicting AI perspectives were resolved into a final truth verdict with evidence trails.

---

## 3. Goals & Success Metrics

| Goal | Success Metric |
|------|---------------|
| Multi-agent debate working | ≥ 3 agents produce distinct analyses per claim |
| Evidence retrieval | Each agent cites ≥ 1 real source via web search |
| Judge produces verdict | Confidence score + reasoning always present |
| Explainability | Debate timeline rendered visually in UI |
| Performance | Full verdict in < 30 seconds |

---

## 4. User Personas

- **Hackathon Judge:** Wants to see architectural sophistication, real AI calls, and a polished demo
- **Journalist / Researcher:** Needs a trustworthy, evidence-backed fact-check tool
- **General Public:** Wants to quickly verify viral claims with a clear true/false/uncertain answer

---

## 5. System Architecture

```
User Input (Claim)
       │
       ▼
 ┌─────────────────────────────────────────┐
 │           Orchestrator Layer            │
 │  (Splits claim, spawns agents in parallel) │
 └────────┬───────────┬───────────┬────────┘
          │           │           │
          ▼           ▼           ▼
   ┌──────────┐ ┌──────────┐ ┌──────────┐
   │ Agent 1  │ │ Agent 2  │ │ Agent 3  │
   │Skeptic   │ │Supporter │ │Neutral   │
   │+Web Search│ │+Web Search│ │+Web Search│
   └──────────┘ └──────────┘ └──────────┘
          │           │           │
          └─────────┬─┘───────────┘
                    ▼
           ┌─────────────────┐
           │   Judge Agent   │
           │ Evaluates all   │
           │ arguments +     │
           │ confidence score│
           └────────┬────────┘
                    ▼
         Final Verdict + Explainability UI
```

---

## 6. Feature Specifications

### 6.1 Agent Roles (Minimum 3)

| Agent | Role | Behavior |
|-------|------|----------|
| **Agent A — The Skeptic** | Challenges the claim | Searches for counter-evidence, logical flaws |
| **Agent B — The Supporter** | Defends the claim | Searches for supporting sources, context |
| **Agent C — The Analyst** | Neutral fact-finder | Cross-checks statistics, dates, scientific consensus |
| **Judge Agent** | Final arbiter | Weighs all arguments, assigns confidence score |

### 6.2 Evidence Retrieval & Citation
- Each agent uses **web search** (Anthropic tool use API) to find real sources
- Minimum 1 cited URL per agent per claim
- Sources displayed as clickable cards in the UI

### 6.3 Judge Agent — Decision Engine
- Receives all 3 agent outputs as context
- Produces:
  - **Verdict:** TRUE / FALSE / MISLEADING / UNVERIFIED
  - **Confidence Score:** 0–100%
  - **Reasoning Summary:** 2–4 sentence plain-English explanation
  - **Key Evidence:** Top 2–3 pieces of evidence that decided the verdict

### 6.4 Confidence Scoring Logic
```
Confidence = weighted average of:
  - Source credibility (academic, gov, news tier)
  - Agent agreement level (3/3 agree = high confidence)
  - Recency of sources
  - Logical consistency of arguments
```

### 6.5 Explainability Interface
- **Debate Timeline:** Step-by-step visual of each agent's argument
- **Verdict Card:** Large, colored verdict badge (green/red/yellow/grey)
- **Evidence Panel:** Cited sources with domain reputation indicator
- **Confidence Meter:** Animated gauge/bar

---

## 7. Technical Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Tailwind CSS |
| AI Calls | Anthropic Claude API (`claude-sonnet-4-20250514`) |
| Web Search | Anthropic Web Search Tool (tool_use) |
| Agent Orchestration | Parallel `Promise.all()` calls in JS |
| State Management | React `useState` / `useReducer` |
| Deployment | Single HTML/JSX artifact (hackathon-ready) |

---

## 8. User Flow

1. User enters a claim (e.g., "5G towers cause cancer")
2. System shows **"Agents are analyzing..."** with live progress per agent
3. Each agent card populates with: stance, evidence found, argument summary
4. Judge Agent processes → Verdict card appears with confidence score
5. User can expand debate timeline to see full reasoning chain
6. User can submit a new claim

---

## 9. Judging Criteria Alignment

| Judging Criterion | How This Project Addresses It |
|-------------------|-------------------------------|
| **Innovation** | Multi-agent debate architecture is novel vs single-LLM fact checkers |
| **Technical Complexity** | Parallel agent orchestration, tool use, judge pattern |
| **Real-world Impact** | Directly addresses misinformation epidemic |
| **Explainability/Transparency** | Full debate flow visible, every claim is sourced |
| **Demo Quality** | Animated UI, live agent cards, confidence meter |
| **Completeness** | End-to-end working demo with real web search |

---

## 10. MVP Scope (24-hour Hackathon)

### ✅ Must Have
- [ ] 3 agent calls running in parallel
- [ ] Web search enabled per agent
- [ ] Judge agent producing verdict + confidence score
- [ ] Visual debate timeline in UI
- [ ] Confidence meter display

### 🟡 Nice to Have
- [ ] 4th "Devil's Advocate" agent
- [ ] Source credibility scoring
- [ ] Export verdict as PDF/image
- [ ] Claim history / session log

### ❌ Out of Scope
- User accounts / auth
- Database persistence
- Mobile-responsive layout

---

## 11. Risk & Mitigations

| Risk | Mitigation |
|------|-----------|
| API rate limits | Use `Promise.all` with retry logic |
| Web search returns no results | Fallback to agent knowledge only, flag as "limited evidence" |
| Agents agree too quickly | Force distinct system prompts with opposing roles |
| Demo latency > 30s | Show streaming per-agent progress to keep UI alive |

---

## 12. Demo Script (for judges)

1. **Open with:** *"Misinformation kills. But how do we know what's true when even AI can hallucinate?"*
2. Enter claim: **"The COVID-19 vaccine contains microchips"**
3. Show agents spawning live
4. Point out: *"Each agent has a different role and retrieves its own evidence"*
5. Reveal verdict: **FALSE — 97% confidence**
6. Walk through debate timeline
7. Close with: *"This is explainable AI fact-checking at scale"*
