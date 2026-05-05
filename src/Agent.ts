
import axios from 'axios';
import type { AgentRole, DebateMessage } from './types.js';
import { PROMPTS } from './prompts.js';
import * as dotenv from 'dotenv';

dotenv.config();

export class Agent {
  private role: AgentRole;
  private systemPrompt: string;
  private apiKey: string | undefined;

  constructor(role: AgentRole) {
    this.role = role;
    this.systemPrompt = PROMPTS[role];
    this.apiKey = process.env.ANTHROPIC_API_KEY;
  }

  async chat(claim: string, evidence: string[], history: DebateMessage[] = []): Promise<string> {
    // If no API key, simulate response for demonstration
    if (!this.apiKey) {
      return this.simulateResponse(claim, evidence, history);
    }

    try {
      // In a real implementation, we would call Anthropic or another LLM
      // For this hackathon template, we use axios to a generic endpoint or mock
      const response = await axios.post('https://api.anthropic.com/v1/messages', {
        model: "claude-3-sonnet-20240229",
        max_tokens: 1024,
        system: this.systemPrompt,
        messages: [
          { role: 'user', content: this.formatUserPrompt(claim, evidence, history) }
        ]
      }, {
        headers: {
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json'
        }
      });

      return response.data.content[0].text;
    } catch (error) {
      console.error(`Error calling agent ${this.role}:`, error);
      return this.simulateResponse(claim, evidence, history);
    }
  }

  private formatUserPrompt(claim: string, evidence: string[], history: DebateMessage[]): string {
    let prompt = `Claim: "${claim}"\nEvidence provided: ${JSON.stringify(evidence)}\n\n`;
    
    if (history.length > 0) {
      prompt += "Debate History:\n";
      history.forEach(msg => {
        prompt += `[${msg.agent.toUpperCase()}]: ${msg.message}\n`;
      });
      prompt += "\nRespond to the claim and rebut other agents if necessary.";
    } else {
      prompt += "Provide your initial analysis of the claim based on your role.";
    }

    return prompt;
  }

  private simulateResponse(claim: string, evidence: string[], history: DebateMessage[]): string {
    const isRound2 = history.length > 0;
    
    switch (this.role) {
      case 'pro':
        return isRound2 
          ? `I disagree with the Skeptic. The evidence clearly shows that the claim is supported if we look at the core data. The nuances mentioned by the Analyst actually reinforce my point.`
          : `The claim "${claim}" is supported by the evidence. Specifically, the data in the provided documents validates the core premise.`;
      case 'con':
        return isRound2
          ? `The Supporter is ignoring the obvious biases in the data. My analysis shows that the evidence is anecdotal at best. I stand by my opposition.`
          : `I must oppose the claim "${claim}". There are significant logical gaps and the evidence provided is insufficient to prove the point.`;
      case 'neutral':
        return isRound2
          ? `Looking at both sides, it's clear that the truth lies somewhere in the middle. While the Pro agent has valid data, the Con agent correctly points out the limitations of the current study.`
          : `My factual analysis of "${claim}" reveals a mix of verified data and speculative points. We need to be careful with the interpretation of the second document.`;
      case 'judge':
        return JSON.stringify({
          verdict: "Partially True",
          confidence: 0.85,
          reasoning: "The debate revealed that while the core claim has evidence, it is subject to specific conditions. The Pro agent's data was strong, but the Con agent successfully highlighted context-specific failures."
        });
      default:
        return "I have no comment.";
    }
  }
}
