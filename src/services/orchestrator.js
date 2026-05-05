const { getEvidence } = require('./retrieval');
const { callAgent, AGENT_PROMPTS } = require('./agents');

const analyzeClaim = async (claim) => {
  const startTime = Date.now();

  // 1. Retrieval - Get real evidence first
  const evidence = await getEvidence(claim);
  
  if (!evidence || evidence.length === 0) {
    return {
      evidence: [],
      debate: [],
      verdict: "Insufficient Evidence",
      confidence: 0.2,
      reasoning: "No reliable sources could be retrieved",
      uncertainty: "Evidence pool was empty",
      sources: []
    };
  }

  const evidenceText = evidence.map(e => `Source: ${e.source} | Content: ${e.text}`).join('\n');

  // 2. Agent debates
  const pro = await callAgent("pro", AGENT_PROMPTS.pro, `Claim: ${claim}\nEvidence:\n${evidenceText}`);
  const con = await callAgent("con", AGENT_PROMPTS.con, `Claim: ${claim}\nEvidence:\n${evidenceText}`);
  const neutral = await callAgent("neutral", AGENT_PROMPTS.neutral, `Claim: ${claim}\nEvidence:\n${evidenceText}`);

  // 3. Judge evaluation
  const judgePrompt = `Claim: ${claim}\nEvidence:\n${evidenceText}\n\nAgent Arguments:\nPRO: ${pro}\nCON: ${con}\nNEUTRAL: ${neutral}`;
  const judge = await callAgent("judge", AGENT_PROMPTS.judge, judgePrompt);

  // Parse judge response
  const verdict = judge.match(/Verdict:\s*(.*?)(?:\n|$)/)?.[1]?.trim() || "Partially True";
  const reasoning = judge.match(/Reasoning:\s*(.*?)(?:\n|$)/)?.[1]?.trim() || "Mixed evidence found";
  const uncertainty = judge.match(/Uncertainty:\s*(.*?)(?:\n|$)/)?.[1]?.trim() || "Limited data";
  const confidenceStr = judge.match(/Confidence:\s*([\d.]+)/)?.[1];
  const confidence = confidenceStr ? parseFloat(confidenceStr) : 0.65;

  const response = {
    evidence,
    debate: [
      { role: "pro", text: pro },
      { role: "con", text: con },
      { role: "neutral", text: neutral }
    ],
    verdict,
    confidence,
    reasoning,
    uncertainty,
    sources: evidence.map(e => ({ source: e.source, url: e.url, summary: e.text.substring(0, 100) + "..." }))
  };

  const duration = (Date.now() - startTime) / 1000;
  console.log(`[Orchestrator] Analysis complete in ${duration.toFixed(2)}s`);

  return response;
};

module.exports = { analyzeClaim };