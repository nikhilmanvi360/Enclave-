import type { DebateInput, DebateResult } from './types.js';
export declare class DebateEngine {
    private proAgent;
    private conAgent;
    private neutralAgent;
    private judgeAgent;
    constructor();
    runDebate(input: DebateInput): Promise<DebateResult>;
}
//# sourceMappingURL=Engine.d.ts.map