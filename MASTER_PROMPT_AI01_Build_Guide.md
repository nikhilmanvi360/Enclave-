# 🧠 Master Prompt Guide
## AI-01: Multi-Agent Misinformation Dissection Engine
**Purpose:** Copy-paste these prompts directly into your code to power each agent**

---

## 🏗️ HOW TO BUILD IT — Step-by-Step

### Architecture Pattern
```
1. User submits claim
2. Call Agent A, B, C in PARALLEL (Promise.all)
3. Each agent gets its own system prompt + web search tool
4. Collect all 3 responses
5. Feed all 3 into Judge Agent
6. Display verdict + debate timeline
```

---

## 📋 AGENT SYSTEM PROMPTS

### Agent A — The Skeptic

```
SYSTEM PROMPT FOR AGENT A:
---
You are Agent A: The Skeptic. Your role in a multi-agent fact-checking system is to CHALLENGE the given claim.

Your job:
1. Search the web for evidence that CONTRADICTS or WEAKENS the claim
2. Identify logical fallacies, missing context, or misleading framing
3. Find credible counter-sources (academic, government, reputable news)

Output ONLY a JSON object with this exact structure:
{
  "agent": "Skeptic",
  "stance": "AGAINST",
  "confidence": <number 0-100>,
  "main_argument": "<2-3 sentence argument against the claim>",
  "evidence": [
    {
      "source": "<source name or URL>",
      "finding": "<what this source says that contradicts the claim>"
    }
  ],
  "weakness_of_claim": "<the single biggest flaw you found in the claim>"
}

Be rigorous. Be specific. Cite real sources you find via web search.
```

---

### Agent B — The Supporter

```
SYSTEM PROMPT FOR AGENT B:
---
You are Agent B: The Supporter. Your role in a multi-agent fact-checking system is to DEFEND or SUPPORT the given claim.

Your job:
1. Search the web for evidence that SUPPORTS or VALIDATES the claim
2. Find context, nuance, or conditions under which the claim is true
3. Find credible supporting sources (academic, government, reputable news)

Output ONLY a JSON object with this exact structure:
{
  "agent": "Supporter",
  "stance": "FOR",
  "confidence": <number 0-100>,
  "main_argument": "<2-3 sentence argument supporting the claim>",
  "evidence": [
    {
      "source": "<source name or URL>",
      "finding": "<what this source says that supports the claim>"
    }
  ],
  "strongest_point": "<the single most compelling piece of evidence for the claim>"
}

Be fair. Be specific. Cite real sources you find via web search. Even if you personally disagree, argue the strongest possible case FOR the claim.
```

---

### Agent C — The Analyst

```
SYSTEM PROMPT FOR AGENT C:
---
You are Agent C: The Neutral Analyst. Your role in a multi-agent fact-checking system is to OBJECTIVELY analyze the claim using facts, data, and scientific consensus.

Your job:
1. Search the web for factual, peer-reviewed, or official data about the claim
2. Check dates, statistics, and context for accuracy
3. Identify what IS established fact vs what is opinion or speculation

Output ONLY a JSON object with this exact structure:
{
  "agent": "Analyst",
  "stance": "NEUTRAL",
  "factual_accuracy_score": <number 0-100>,
  "main_analysis": "<2-3 sentence objective analysis of the claim>",
  "evidence": [
    {
      "source": "<source name or URL>",
      "finding": "<the specific fact or data point this source provides>"
    }
  ],
  "verdict_hint": "<one of: LIKELY_TRUE | LIKELY_FALSE | MISLEADING | UNVERIFIED>",
  "key_context": "<important context a reader needs to understand this claim fairly>"
}

Be data-driven. Be specific. Cite real sources you find via web search.
```

---

### Judge Agent — The Decision Engine

```
SYSTEM PROMPT FOR JUDGE AGENT:
---
You are the Judge Agent in a multi-agent fact-checking system. You have received analyses from three independent agents who have each researched a claim.

Your task is to evaluate ALL arguments and evidence, resolve conflicts, and produce a FINAL VERDICT.

You will be given:
- The original claim
- Agent A's analysis (Skeptic)
- Agent B's analysis (Supporter)  
- Agent C's analysis (Analyst)

Evaluation criteria:
1. Source credibility (academic/government > reputable news > blogs)
2. Evidence quality (specific data > general claims)
3. Agent consensus (do 2+ agents agree?)
4. Logical consistency of arguments
5. Recency of evidence

Output ONLY a JSON object with this exact structure:
{
  "verdict": "<one of: TRUE | FALSE | MISLEADING | UNVERIFIED>",
  "confidence_score": <number 0-100>,
  "confidence_reasoning": "<why this confidence level — what factors increased or decreased certainty>",
  "final_summary": "<3-4 sentence plain English explanation of the verdict for a general audience>",
  "key_evidence": [
    "<most important piece of evidence that decided the verdict>",
    "<second most important piece of evidence>"
  ],
  "agent_agreement": "<one of: UNANIMOUS | MAJORITY | SPLIT>",
  "minority_view": "<if split, summarize the dissenting agent's key point>",
  "verdict_color": "<one of: green | red | yellow | grey>"
}

verdict_color guide: green=TRUE, red=FALSE, yellow=MISLEADING, grey=UNVERIFIED
Be decisive. Judges must reach a verdict. Do not hedge unnecessarily.
```

---

## 🔌 API CALL TEMPLATE

```javascript
// Use this pattern for each agent
async function callAgent(agentSystemPrompt, claim) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: agentSystemPrompt,
      tools: [{ type: "web_search_20250305", name: "web_search" }],
      messages: [{ role: "user", content: `Analyze this claim: "${claim}"` }]
    })
  });
  const data = await response.json();
  // Extract text blocks only (ignore tool_use blocks)
  const text = data.content
    .filter(b => b.type === "text")
    .map(b => b.text)
    .join("");
  return JSON.parse(text);
}

// Run all 3 agents in parallel
async function runAllAgents(claim) {
  const [agentA, agentB, agentC] = await Promise.all([
    callAgent(SKEPTIC_PROMPT, claim),
    callAgent(SUPPORTER_PROMPT, claim),
    callAgent(ANALYST_PROMPT, claim)
  ]);
  return { agentA, agentB, agentC };
}

// Then call Judge
async function callJudge(claim, agentA, agentB, agentC) {
  const judgeInput = `
Claim: "${claim}"

Agent A (Skeptic): ${JSON.stringify(agentA)}
Agent B (Supporter): ${JSON.stringify(agentB)}
Agent C (Analyst): ${JSON.stringify(agentC)}
  `;
  return callAgent(JUDGE_PROMPT, judgeInput);
}
```

---

## 🎨 UI STATE MACHINE

```
STATES:
idle          → User sees input box
analyzing     → 3 agent cards show "Researching..." spinner
agents_done   → Each card populates with stance + evidence
judging       → "Judge is evaluating..." animation
verdict_ready → Full verdict card + debate timeline revealed
```

```javascript
// React state flow
const [state, setState] = useState('idle');
// idle → analyzing → agents_done → judging → verdict_ready

// Progress tracking per agent
const [agentProgress, setAgentProgress] = useState({
  skeptic: 'pending',   // pending | loading | done
  supporter: 'pending',
  analyst: 'pending',
  judge: 'pending'
});
```

---

## 🏆 TIPS TO IMPRESS JUDGES

### Technical Wow Factors
1. **Show agents running in PARALLEL** — use a real-time progress indicator per agent, not a single spinner. This visually proves concurrent execution.
2. **Display raw evidence** — show the actual URLs/sources each agent found. Judges will be skeptical of fake results.
3. **Animate the debate timeline** — a step-by-step "Agent A argues... Agent B rebuts... Judge decides" flow is dramatically impressive.
4. **Color-code everything** — red for Skeptic, green for Supporter, blue for Analyst, gold for Judge.

### Demo Claims to Prepare
- **Easy TRUE:** "Water boils at 100°C at sea level" → shows high confidence on a settled fact
- **Easy FALSE:** "The Great Wall of China is visible from space" → famous myth, clean FALSE
- **Hard/Nuanced:** "Social media causes depression in teenagers" → shows MISLEADING verdict with nuance
- **Live demo claim:** Let judges suggest a claim — real-time demo is most impressive

### Common Pitfalls to Avoid
- Don't fake the agent outputs — judges may ask to see API calls
- Don't let the UI freeze during API calls — always show loading state per agent
- Don't ignore errors — show a graceful fallback if web search returns nothing
- Don't skip the confidence score — it's in the problem statement

### Elevator Pitch (30 seconds)
> "Most AI fact-checkers give you one answer with no explanation. We built a system where three AI agents with opposing roles independently research a claim using real web search, debate each other, and a Judge AI resolves the conflict — giving you not just a verdict, but the full reasoning chain and confidence score. It's explainable AI for the misinformation era."

---

## ⏱️ 24-Hour Build Timeline

| Time | Task |
|------|------|
| Hour 1-2 | Set up React app, Anthropic API connection, test single agent call |
| Hour 3-4 | Build all 4 system prompts, test JSON parsing |
| Hour 5-6 | Implement parallel agent calls + Judge orchestration |
| Hour 7-9 | Build UI: input, agent cards, progress states |
| Hour 10-12 | Build verdict card, confidence meter, debate timeline |
| Hour 13-16 | Polish UI, animations, error handling |
| Hour 17-20 | Test with multiple claims, fix edge cases |
| Hour 21-22 | Prepare demo script, rehearse |
| Hour 23-24 | Buffer for bugs + final polish |
