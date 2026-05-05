"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DebateEngine = void 0;
const Agent_js_1 = require("./Agent.js");
class DebateEngine {
    proAgent;
    conAgent;
    neutralAgent;
    judgeAgent;
    constructor() {
        this.proAgent = new Agent_js_1.Agent('pro');
        this.conAgent = new Agent_js_1.Agent('con');
        this.neutralAgent = new Agent_js_1.Agent('neutral');
        this.judgeAgent = new Agent_js_1.Agent('judge');
    }
    async runDebate(input) {
        const { claim, evidence } = input;
        const debateHistory = [];
        console.log(`Starting debate on claim: "${claim}"`);
        // --- ROUND 1: Initial Responses ---
        console.log("Round 1: Agents are analyzing...");
        const round1Results = await Promise.all([
            this.proAgent.chat(claim, evidence),
            this.conAgent.chat(claim, evidence),
            this.neutralAgent.chat(claim, evidence)
        ]);
        const round1Messages = [
            { agent: 'pro', message: round1Results[0] },
            { agent: 'con', message: round1Results[1] },
            { agent: 'neutral', message: round1Results[2] }
        ];
        debateHistory.push(...round1Messages);
        // --- ROUND 2: Rebuttals ---
        console.log("Round 2: Rebuttals in progress...");
        const round2Results = await Promise.all([
            this.proAgent.chat(claim, evidence, debateHistory),
            this.conAgent.chat(claim, evidence, debateHistory),
            this.neutralAgent.chat(claim, evidence, debateHistory)
        ]);
        const round2Messages = [
            { agent: 'pro', message: round2Results[0] },
            { agent: 'con', message: round2Results[1] },
            { agent: 'neutral', message: round2Results[2] }
        ];
        debateHistory.push(...round2Messages);
        // --- FINAL: Judge Verdict ---
        console.log("Judge is evaluating...");
        const judgeResponse = await this.judgeAgent.chat(claim, evidence, debateHistory);
        let verdictData;
        try {
            verdictData = JSON.parse(judgeResponse);
        }
        catch (e) {
            console.warn("Judge did not return valid JSON, parsing manually...");
            // Fallback parsing if LLM fails JSON format
            verdictData = {
                verdict: "Unverified",
                confidence: 0.0,
                reasoning: judgeResponse
            };
        }
        return {
            debate: debateHistory,
            verdict: verdictData.verdict,
            confidence: verdictData.confidence,
            reasoning: verdictData.reasoning
        };
    }
}
exports.DebateEngine = DebateEngine;
//# sourceMappingURL=Engine.js.map