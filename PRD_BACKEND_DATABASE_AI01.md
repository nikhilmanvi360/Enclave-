# ⚙️ BACKEND & DATABASE PRD — AI-01: Multi-Agent Misinformation Dissection Engine
**Document:** Backend Orchestration, API Design & Data Storage Specification
**Version:** 2.0 | **Date:** May 5, 2026
**Stack:** JavaScript (Browser-side orchestration) + LocalStorage/IndexedDB

---

## 1. Architecture Overview

Since this is a 24-hour hackathon with a single-artifact deployment target, the "backend" is entirely client-side JavaScript orchestration. There is no separate server. All AI API calls go directly from the browser to the Anthropic API. History is persisted in the browser using IndexedDB (via localStorage fallback).

```
Browser Client
  │
  ├── Orchestrator.js        ← Controls agent lifecycle + state
  ├── ContentModerator.js    ← Input validation before any API call
  ├── AgentRunner.js         ← Parallel agent API calls
  ├── Validator.js           ← Validates agent JSON responses
  ├── JudgeRunner.js         ← Judge API call with scraping prompt
  ├── HistoryStore.js        ← IndexedDB read/write for session history
  └── FeedbackManager.js     ← Manages re-analysis loop + retry count
```

---

## 2. Content Moderation Layer

### 2.1 How It Works

Content moderation runs BEFORE any Anthropic API call is made. It uses two layers:

**Layer 1 — Client-side keyword filter (instant, < 50ms)**
A curated list of profanity, slurs, and harmful keywords. If matched, immediately block with error — no API call made.

**Layer 2 — AI moderation API call (async, ~1s)**
A lightweight Anthropic API call with a strict moderation system prompt to catch edge cases the keyword list misses.

```javascript
// Layer 1: Instant keyword check
const BLOCKED_PATTERNS = [
  /\b(slur1|slur2|...)\b/gi,   // profanity list
  /\b(kill|murder|bomb)\s+(someone|people|them)\b/gi,  // violence patterns
  // ... curated list
];

function passesKeywordCheck(input) {
  return !BLOCKED_PATTERNS.some(pattern => pattern.test(input));
}

// Layer 2: AI moderation
async function aiModerationCheck(input) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 100,
      system: `You are a content moderator. Respond ONLY with JSON: {"safe": true/false, "reason": "..."}
               Flag as unsafe: profanity, harassment, hate speech, self-harm, explicit content.
               Allow: factual claims, political statements, scientific claims, news headlines.`,
      messages: [{ role: "user", content: `Check this claim: "${input}"` }]
    })
  });
  const data = await response.json();
  const text = data.content.filter(b => b.type === "text").map(b => b.text).join("");
  return JSON.parse(text);
}

// Combined check
async function validateInput(claim) {
  if (!claim || claim.trim().length < 10) {
    return { valid: false, reason: "too_short" };
  }
  if (!passesKeywordCheck(claim)) {
    return { valid: false, reason: "vulgar_content" };
  }
  const aiCheck = await aiModerationCheck(claim);
  if (!aiCheck.safe) {
    return { valid: false, reason: aiCheck.reason };
  }
  return { valid: true };
}
```

---

## 3. Agent Orchestration

### 3.1 Parallel Agent Execution

All three agents run simultaneously using Promise.all. Each agent call is wrapped in a timeout and retry handler.

```javascript
const AGENT_TIMEOUT_MS = 20000;  // 20 second timeout per agent
const AGENT_MAX_RETRIES = 1;     // Retry once on failure

async function callAgent(systemPrompt, claim, onProgress) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AGENT_TIMEOUT_MS);

  try {
    onProgress('loading');
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      signal: controller.signal,
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: systemPrompt,
        tools: [{ type: "web_search_20250305", name: "web_search" }],
        messages: [{ role: "user", content: `Analyze this claim: "${claim}"` }]
      })
    });

    clearTimeout(timeout);
    const data = await response.json();

    // Extract only text blocks (ignore tool_use blocks)
    const text = data.content
      .filter(b => b.type === "text")
      .map(b => b.text)
      .join("");

    const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
    onProgress('done');
    return { success: true, data: parsed };

  } catch (err) {
    clearTimeout(timeout);
    onProgress('error');
    return { success: false, error: err.message, data: getFallbackAgentData() };
  }
}

async function runAllAgents(claim, progressCallbacks) {
  const [agentA, agentB, agentC] = await Promise.all([
    callAgent(SKEPTIC_PROMPT, claim, progressCallbacks.skeptic),
    callAgent(SUPPORTER_PROMPT, claim, progressCallbacks.supporter),
    callAgent(ANALYST_PROMPT, claim, progressCallbacks.analyst)
  ]);
  return { agentA, agentB, agentC };
}
```

### 3.2 Fallback Data (when agent fails)

```javascript
function getFallbackAgentData() {
  return {
    agent: "Unknown",
    stance: "NEUTRAL",
    confidence: 0,
    main_argument: "Agent failed to retrieve data. Limited evidence available.",
    evidence: [],
    error: true
  };
}
```

---

## 4. Agent Response Validation Layer

Before results go to the Judge, all 3 agent responses are validated.

```javascript
function validateAgentResponse(data, agentType) {
  const errors = [];

  // Required field checks
  if (!data.agent) errors.push("Missing agent name");
  if (!data.stance) errors.push("Missing stance");
  if (typeof data.confidence !== 'number') errors.push("Invalid confidence score");
  if (!data.main_argument || data.main_argument.length < 20) errors.push("Main argument too short");

  // Evidence check
  if (!Array.isArray(data.evidence) || data.evidence.length === 0) {
    data.evidence = [];
    data.limited_evidence = true;  // Flag for UI to show warning
  }

  // Confidence bounds
  if (data.confidence < 0) data.confidence = 0;
  if (data.confidence > 100) data.confidence = 100;

  return {
    valid: errors.length === 0,
    errors,
    data,
    hasLimitedEvidence: data.limited_evidence || false
  };
}
```

---

## 5. Judge Agent with Web Source Verification

The Judge Agent is prompted to independently verify the sources cited by agents.

```javascript
async function runJudgeAgent(claim, agentA, agentB, agentC) {
  const judgeInput = `
Original claim: "${claim}"

You have received three independent analyses:

AGENT A (Skeptic): ${JSON.stringify(agentA.data, null, 2)}
AGENT B (Supporter): ${JSON.stringify(agentB.data, null, 2)}
AGENT C (Analyst): ${JSON.stringify(agentC.data, null, 2)}

IMPORTANT: Use your web_search tool to:
1. Independently search for and verify the key sources cited by the agents
2. Cross-check whether the evidence actually supports what agents claimed
3. Search for any additional authoritative sources on this topic

Then produce your final verdict.
  `;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: JUDGE_PROMPT,
      tools: [{ type: "web_search_20250305", name: "web_search" }],
      messages: [{ role: "user", content: judgeInput }]
    })
  });

  const data = await response.json();
  const text = data.content
    .filter(b => b.type === "text")
    .map(b => b.text)
    .join("");

  return JSON.parse(text.replace(/```json|```/g, "").trim());
}
```

---

## 6. Re-Analysis Loop Management

```javascript
class FeedbackManager {
  constructor(maxRetries = 3) {
    this.maxRetries = maxRetries;
    this.currentRetry = 0;
  }

  canRetry() {
    return this.currentRetry < this.maxRetries;
  }

  getRetryPromptSuffix() {
    return `NOTE: A user has reviewed the previous verdict and was not satisfied. 
            This is retry ${this.currentRetry + 1} of ${this.maxRetries}. 
            Please dig deeper, look for additional sources, and reconsider your analysis.`;
  }

  incrementRetry() {
    this.currentRetry++;
  }

  reset() {
    this.currentRetry = 0;
  }
}
```

---

## 7. Main Orchestrator Flow

```javascript
async function orchestrate(claim, setAppState, setAgentProgress, setAgents, setVerdict, setError) {
  const feedbackMgr = new FeedbackManager(3);

  async function runPipeline(retrySuffix = "") {
    // Step 1: Content moderation
    setAppState('validating');
    const moderation = await validateInput(claim);
    if (!moderation.valid) {
      setError(moderation.reason);
      setAppState('idle');
      return;
    }

    // Step 2: Parallel agent calls
    setAppState('analyzing');
    setAgentProgress({ skeptic: 'loading', supporter: 'loading', analyst: 'loading', judge: 'pending' });

    const prompts = {
      skeptic: SKEPTIC_PROMPT + retrySuffix,
      supporter: SUPPORTER_PROMPT + retrySuffix,
      analyst: ANALYST_PROMPT + retrySuffix
    };

    const { agentA, agentB, agentC } = await runAllAgents(claim, {
      skeptic: (s) => setAgentProgress(p => ({ ...p, skeptic: s })),
      supporter: (s) => setAgentProgress(p => ({ ...p, supporter: s })),
      analyst: (s) => setAgentProgress(p => ({ ...p, analyst: s }))
    });

    // Step 3: Validate agents
    const vA = validateAgentResponse(agentA.data, 'skeptic');
    const vB = validateAgentResponse(agentB.data, 'supporter');
    const vC = validateAgentResponse(agentC.data, 'analyst');
    setAgents({ agentA: vA, agentB: vB, agentC: vC });
    setAppState('agents_done');

    // Step 4: Judge
    setAppState('judging');
    setAgentProgress(p => ({ ...p, judge: 'loading' }));
    const verdict = await runJudgeAgent(claim, vA, vB, vC);
    setAgentProgress(p => ({ ...p, judge: 'done' }));

    // Step 5: Save to history
    const historyEntry = saveToHistory({
      claim,
      agents: { agentA: vA.data, agentB: vB.data, agentC: vC.data },
      verdict,
      timestamp: new Date().toISOString(),
      retryRound: feedbackMgr.currentRetry
    });

    setVerdict(verdict);
    setAppState('verdict_ready');
    return historyEntry.id;
  }

  // Initial run
  let historyId = await runPipeline();

  // Return re-analysis trigger function
  return async function handleReanalyze() {
    if (!feedbackMgr.canRetry()) return false;
    feedbackMgr.incrementRetry();
    const suffix = feedbackMgr.getRetryPromptSuffix();
    await runPipeline(suffix);
    return true;
  };
}
```

---

## 8. Database — History Storage

### 8.1 Storage Strategy

For a 24-hour hackathon, use **localStorage** as primary storage (simpler, no setup) with IndexedDB as upgrade path if needed.

```javascript
const HISTORY_KEY = 'factarena_history';
const MAX_HISTORY_ITEMS = 50;

class HistoryStore {

  getAll() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  save(entry) {
    const history = this.getAll();
    const newEntry = {
      id: crypto.randomUUID(),
      ...entry,
      savedAt: new Date().toISOString()
    };
    // Prepend, keep max 50 items
    const updated = [newEntry, ...history].slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return newEntry;
  }

  updateEntry(id, updates) {
    const history = this.getAll();
    const idx = history.findIndex(h => h.id === id);
    if (idx !== -1) {
      history[idx] = { ...history[idx], ...updates };
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    }
  }

  markSatisfied(id) {
    this.updateEntry(id, { userSatisfied: true, satisfiedAt: new Date().toISOString() });
  }

  markReanalyzed(id, round) {
    this.updateEntry(id, { reanalyzed: true, finalRetryRound: round });
  }

  clear() {
    localStorage.removeItem(HISTORY_KEY);
  }
}

export const historyStore = new HistoryStore();
```

### 8.2 History Entry Schema

```javascript
// Full history entry structure
{
  id: "uuid-v4",                       // Unique ID
  claim: "string",                      // Original user input
  timestamp: "ISO8601",                 // When analysis started
  savedAt: "ISO8601",                   // When saved to history
  verdict: {
    verdict: "TRUE|FALSE|MISLEADING|UNVERIFIED",
    confidence_score: 0-100,
    confidence_reasoning: "string",
    final_summary: "string",
    key_evidence: ["string", "string"],
    agent_agreement: "UNANIMOUS|MAJORITY|SPLIT",
    minority_view: "string|null",
    verdict_color: "green|red|yellow|grey"
  },
  agents: {
    agentA: {
      agent: "Skeptic",
      stance: "AGAINST",
      confidence: 0-100,
      main_argument: "string",
      evidence: [{ source: "string", finding: "string" }],
      weakness_of_claim: "string",
      limited_evidence: false
    },
    agentB: {
      agent: "Supporter",
      stance: "FOR",
      confidence: 0-100,
      main_argument: "string",
      evidence: [{ source: "string", finding: "string" }],
      strongest_point: "string",
      limited_evidence: false
    },
    agentC: {
      agent: "Analyst",
      stance: "NEUTRAL",
      factual_accuracy_score: 0-100,
      main_analysis: "string",
      evidence: [{ source: "string", finding: "string" }],
      verdict_hint: "LIKELY_TRUE|LIKELY_FALSE|MISLEADING|UNVERIFIED",
      key_context: "string",
      limited_evidence: false
    }
  },
  retryRound: 0,               // 0 = original, 1-3 = re-analysis rounds
  reanalyzed: false,           // Was re-analysis triggered?
  finalRetryRound: null,       // Which round produced the final accepted verdict
  userSatisfied: null,         // null = no feedback, true = satisfied, false = not satisfied
  satisfiedAt: null            // Timestamp of satisfaction feedback
}
```

### 8.3 History Queries

```javascript
// Get recent history (for sidebar)
historyStore.getAll()  // Returns array sorted newest-first

// Get by verdict type (for filtering)
historyStore.getAll().filter(h => h.verdict.verdict === 'FALSE')

// Get satisfaction rate (for analytics)
const satisfied = historyStore.getAll().filter(h => h.userSatisfied === true).length;
const total = historyStore.getAll().filter(h => h.userSatisfied !== null).length;
const satisfactionRate = total > 0 ? (satisfied / total * 100).toFixed(1) : 'N/A';
```

---

## 9. Error Handling Strategy

| Error Type | Detection | Response |
|-----------|-----------|----------|
| Agent timeout | AbortController after 20s | Use fallback data, flag as "limited evidence" |
| Agent JSON parse fail | try/catch on JSON.parse | Retry agent call once, then use fallback |
| Judge timeout | AbortController after 25s | Show "Judge failed to reach verdict" error state |
| Network offline | fetch throws NetworkError | Show "No internet connection" banner |
| Rate limit (429) | Check response.status | Exponential backoff: 2s, 4s, 8s |
| Moderation API fail | try/catch | Fall back to keyword-only check |
| localStorage full | try/catch on setItem | Remove oldest 10 entries, retry |

---

## 10. Rate Limiting & API Hygiene

```javascript
// Simple rate limiter for demo protection
class RateLimiter {
  constructor(maxRequests = 10, windowMs = 60000) {
    this.requests = [];
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  canMakeRequest() {
    const now = Date.now();
    this.requests = this.requests.filter(t => now - t < this.windowMs);
    if (this.requests.length >= this.maxRequests) return false;
    this.requests.push(now);
    return true;
  }
}

// Also: prevent duplicate submission of same claim within 30s
class DuplicateGuard {
  constructor() { this.recent = new Map(); }

  isDuplicate(claim) {
    const key = claim.toLowerCase().trim();
    const last = this.recent.get(key);
    if (last && Date.now() - last < 30000) return true;
    this.recent.set(key, Date.now());
    return false;
  }
}
```

---

## 11. Build Priority for 24 Hours

| Hours | Task |
|-------|------|
| 1-2 | Set up Anthropic API connection, test single callAgent() |
| 3-4 | Build all 4 system prompts, test JSON output shape |
| 5-6 | Content moderation layer (keyword + AI check) |
| 7-8 | runAllAgents() with Promise.all + progress callbacks |
| 9-10 | Validation layer + fallback handling |
| 11-12 | Judge agent with web scraping prompt + output |
| 13-14 | HistoryStore (localStorage schema + CRUD) |
| 15-16 | FeedbackManager + re-analysis loop |
| 17-18 | Error handling for all failure modes |
| 19-20 | Rate limiter + duplicate guard |
| 21-22 | Integration testing with full pipeline |

---

*Document Version: 2.0 | Backend & Database PRD | AI-01 Hackathon Build*
