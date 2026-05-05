export type AgentRole = 'pro' | 'con' | 'neutral' | 'judge';
export interface DebateMessage {
    agent: AgentRole;
    message: string;
}
export interface AgentResponse {
    role: AgentRole;
    content: string;
    evidence_used?: string[];
}
export interface Verdict {
    verdict: 'True' | 'False' | 'Partially True';
    confidence: number;
    reasoning: string;
}
export interface DebateResult {
    debate: DebateMessage[];
    verdict: string;
    confidence: number;
    reasoning: string;
}
export interface DebateInput {
    claim: string;
    evidence: string[];
}
//# sourceMappingURL=types.d.ts.map