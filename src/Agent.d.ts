import type { AgentRole, DebateMessage } from './types.js';
export declare class Agent {
    private role;
    private systemPrompt;
    private apiKey;
    constructor(role: AgentRole);
    chat(claim: string, evidence: string[], history?: DebateMessage[]): Promise<string>;
    private formatUserPrompt;
    private simulateResponse;
}
//# sourceMappingURL=Agent.d.ts.map