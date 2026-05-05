"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const Engine_js_1 = require("./Engine.js");
async function main() {
    const engine = new Engine_js_1.DebateEngine();
    const sampleInput = {
        claim: "AI agents will replace 50% of software engineering jobs by 2030.",
        evidence: [
            "Doc1: Report on current LLM coding capabilities showing 40% efficiency gains.",
            "Doc2: Historical data on automation in other industries showing job evolution rather than replacement.",
            "Doc3: Survey of CTOs where 60% believe AI will be a co-pilot, not a replacement."
        ]
    };
    const startTime = Date.now();
    try {
        const result = await engine.runDebate(sampleInput);
        const duration = (Date.now() - startTime) / 1000;
        console.log("\n" + "=".repeat(50));
        console.log("DEBATE RESULTS");
        console.log("=".repeat(50));
        console.log(`Duration: ${duration.toFixed(2)} seconds`);
        console.log(`Verdict: ${result.verdict}`);
        console.log(`Confidence: ${(result.confidence * 100).toFixed(1)}%`);
        console.log(`Reasoning: ${result.reasoning}`);
        console.log("\nFull Debate Log:");
        result.debate.forEach((msg, i) => {
            console.log(`[Round ${Math.floor(i / 3) + 1}] ${msg.agent.toUpperCase()}: ${msg.message}`);
        });
    }
    catch (error) {
        console.error("Debate failed:", error);
    }
}
main();
//# sourceMappingURL=index.js.map