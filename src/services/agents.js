const { OpenAI } = require('openai');
require('dotenv').config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Generic function to call an LLM agent
 */
const callAgent = async (role, systemPrompt, userPrompt) => {
  // Mock Mode for Demo if key is placeholder
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY.includes('your_api_key_here')) {
    console.log(`[Agent ${role}] Running in MOCK mode`);
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate delay
    
    if (role === 'pro') return "The evidence clearly supports the claim by showing strong correlation between the variables mentioned.";
    if (role === 'con') return "The evidence is circumstantial and fails to provide a direct causal link, suggesting alternative explanations.";
    if (role === 'neutral') return "While some data supports the claim, the sample size is limited and requires further verification.";
    if (role === 'judge') return `Verdict: Partially True
Reasoning: The agents have highlighted both supporting data and significant gaps in the evidence.
Uncertainty: The provided sources are limited in scope.
Confidence: 0.65`;
    return "Mock response for " + role;
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo", // Using a fast model for hackathon speed
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 200,
    });

    return response.choices[0].message.content.trim();
  } catch (error) {
    console.error(`[Agent ${role}] Error:`, error.message);
    return `Error: ${role} agent failed to respond.`;
  }
};

const AGENT_PROMPTS = {
  pro: "You are a PRO Agent. Your goal is to find every possible reason to support the claim using ONLY the provided evidence. Be persuasive but grounded in the facts given. Keep responses to 1-3 lines.",
  con: "You are a CON Agent. Your goal is to find every possible reason to oppose the claim using ONLY the provided evidence. Point out flaws or contradictions. Keep responses to 1-3 lines.",
  neutral: "You are a NEUTRAL Agent. Your goal is to provide an objective fact-check of both sides using ONLY the provided evidence. Be impartial and stick to verified data. Keep responses to 1-3 lines.",
  judge: `You are the JUDGE Agent. Your task is to analyze the debate between PRO, CON, and NEUTRAL agents. 
  Evaluate the evidence quality, identify contradictions, and decide a final verdict.
  Verdict options: "True", "False", "Partially True", "Insufficient Evidence".
  Output your response in the following format:
  Verdict: [Verdict]
  Reasoning: [Short explanation]
  Uncertainty: [Why confidence is not 100%]
  Confidence: [Score between 0 and 1]`
};

module.exports = { callAgent, AGENT_PROMPTS };
