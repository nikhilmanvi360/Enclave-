const { getEvidence } = require('./retrieval');
const { callAgent, AGENT_PROMPTS } = require('./agents');

const analyzeClaim = async (claim) => {
  const startTime = Date.now();

  // 1. Retrieval
  const evidence = await getEvidence(claim);
  
  if (!evidence || evidence.length === 0) {
    return {
      debate: [],
      verdict: "Insufficient Evidence",
      confidence: 0.2,
      reasoning: "No reliable sources provided",
      uncertainty: "Evidence pool was empty",
      sources: []
    };
  }

  const evidenceText = evidence.map(e => `Source: ${e.source} | Content: ${e.text}`).join('\n');
  const debate = [];

  // Round 1
  console.log("[Orchestrator] Starting Round 1");
  const round1Tasks = [
    { id: 'pro', prompt: AGENT_PROMPTS.pro },
    { id: 'con', prompt: AGENT_PROMPTS.con },
    { id: 'neutral', prompt: AGENT_PROMPTS.neutral }
  ].map(async (a) => {
    const msg = await callAgent(a.id, a.prompt, `Claim: ${claim}\nEvidence:\n${evidenceText}`);
    return { agent: a.id, round: 1, message: msg };
  });

  const r1Results = await Promise.all(round1Tasks);
  debate.push(...r1Results);

  // Round 2 (Rebuttal)
  console.log("[Orchestrator] Starting Round 2");
  const r1Context = r1Results.map(r => `${r.agent}: ${r.message}`).join('\n');
  
  const round2Tasks = [
    { id: 'pro', prompt: AGENT_PROMPTS.pro },
    { id: 'con', prompt: AGENT_PROMPTS.con },
    { id: 'neutral', prompt: AGENT_PROMPTS.neutral }
  ].map(async (a) => {
    const userPrompt = `Claim: ${claim}\nEvidence:\n${evidenceText}\n\nPrevious Arguments:\n${r1Context}\n\nRespond to the other agents and strengthen your position.`;
    const msg = await callAgent(a.id, a.prompt, userPrompt);
    return { agent: a.id, round: 2, message: msg };
  });

  const r2Results = await Promise.all(round2Tasks);
  debate.push(...r2Results);

  // 4. Judge Evaluation
  console.log("[Orchestrator] Getting Judge Verdict");
  const fullDebateContext = debate.map(d => `Round ${d.round} | ${d.agent}: ${d.message}`).join('\n');
  const judgeResponse = await callAgent(
    'judge', 
    AGENT_PROMPTS.judge, 
    `Claim: ${claim}\nEvidence:\n${evidenceText}\n\nDebate History:\n${fullDebateContext}`
  );

  // Parse Judge Response (Simple parsing, ideally should be structured output)
  const verdict = judgeResponse.match(/Verdict:\s*(.*)/i)?.[1] || "Insufficient Evidence";
  const reasoning = judgeResponse.match(/Reasoning:\s*(.*)/i)?.[1] || "Failed to parse reasoning";
  const uncertainty = judgeResponse.match(/Uncertainty:\s*(.*)/i)?.[1] || "Unclear uncertainty";
  const confidenceStr = judgeResponse.match(/Confidence:\s*([\d.]+)/i)?.[1];
  const confidence = confidenceStr ? parseFloat(confidenceStr) : 0.5;

  const response = {
    evidence,
    debate,
    verdict,
    confidence,
    reasoning,
    uncertainty,
    sources: evidence.map(e => ({ source: e.source, url: e.url, summary: e.text.substring(0, 100) + "..." }))
  };

  const duration = (Date.now() - startTime) / 1000;
  console.log(`[Orchestrator] Analysis complete in ${duration}s`);

  return response;
};

module.exports = { analyzeClaim };
