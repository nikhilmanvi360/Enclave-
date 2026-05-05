"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Scale, ShieldAlert, CheckCircle2, AlertCircle, HelpCircle, Loader2 } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Types
interface Message {
  agent: "pro" | "con" | "neutral";
  round: number;
  message: string;
}

interface Source {
  source: string;
  summary: string;
}

interface AnalysisResult {
  debate: Message[];
  verdict: string;
  confidence: number;
  reasoning: string;
  uncertainty: string;
  sources: Source[];
}

export default function CourtroomApp() {
  const [claim, setClaim] = useState("");
  const [status, setStatus] = useState<"input" | "loading" | "debate" | "verdict">("input");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [visibleMessages, setVisibleMessages] = useState<Message[]>([]);
  const [currentStep, setCurrentStep] = useState(0);

  const startAnalysis = async () => {
    if (!claim.trim()) return;
    setStatus("loading");
    
    try {
      const res = await fetch("http://localhost:3000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claim }),
      });
      const data = await res.json();
      setResult(data);
      setStatus("debate");
    } catch (error) {
      console.error("Failed to fetch analysis:", error);
      setStatus("input");
    }
  };

  // Step-by-step reveal logic
  useEffect(() => {
    if (status === "debate" && result) {
      if (currentStep < result.debate.length) {
        const timer = setTimeout(() => {
          setVisibleMessages((prev) => [...prev, result.debate[currentStep]]);
          setCurrentStep((prev) => prev + 1);
        }, 1500); // 1.5s delay between messages for "WOW" effect
        return () => clearTimeout(timer);
      } else {
        const timer = setTimeout(() => setStatus("verdict"), 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [status, currentStep, result]);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Background Glows */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-900/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-[120px]" />
      </div>

      <AnimatePresence mode="wait">
        {status === "input" && (
          <motion.div
            key="input"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-2xl text-center space-y-8"
          >
            <div className="space-y-2">
              <motion.div 
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="inline-block p-3 bg-blue-500/10 rounded-2xl mb-4"
              >
                <Scale className="w-12 h-12 text-blue-500" />
              </motion.div>
              <h1 className="text-5xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-600">
                ENCLAVE
              </h1>
              <p className="text-slate-400 text-lg">Multi-Agent AI Truth Protocol</p>
            </div>

            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur opacity-25 group-focus-within:opacity-50 transition duration-1000"></div>
              <div className="relative flex items-center bg-slate-900 rounded-xl overflow-hidden border border-slate-800">
                <input
                  type="text"
                  placeholder="Enter a claim to analyze..."
                  className="w-full bg-transparent px-6 py-5 text-lg outline-none placeholder:text-slate-600"
                  value={claim}
                  onChange={(e) => setClaim(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && startAnalysis()}
                />
                <button
                  onClick={startAnalysis}
                  className="mr-3 bg-blue-600 hover:bg-blue-500 text-white p-3 rounded-lg transition-colors"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {status === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-6"
          >
            <div className="relative">
              <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />
              <div className="absolute inset-0 blur-xl bg-blue-500/30 animate-pulse" />
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-semibold">Assembling Agents</h2>
              <p className="text-slate-400">Retrieving evidence and initializing debate protocol...</p>
            </div>
          </motion.div>
        )}

        {(status === "debate" || status === "verdict") && (
          <motion.div
            key="courtroom"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full max-w-5xl h-[80vh] flex flex-col gap-6"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                  <Scale className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Case #882-TRUTH</h3>
                  <p className="text-xs text-slate-500 uppercase tracking-widest">{claim.substring(0, 50)}...</p>
                </div>
              </div>
              <div className="px-4 py-1 bg-slate-900 border border-slate-800 rounded-full text-xs font-mono text-blue-400">
                PROTOCOL ACTIVE
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-6 pr-4 custom-scrollbar">
              {visibleMessages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: msg.agent === "pro" ? -20 : msg.agent === "con" ? 20 : 0, y: 10 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  className={cn(
                    "flex flex-col gap-2 max-w-[80%]",
                    msg.agent === "pro" ? "self-start" : msg.agent === "con" ? "self-end items-end" : "self-center items-center max-w-[90%]"
                  )}
                >
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-tighter">
                    <span className={cn(
                      "w-2 h-2 rounded-full",
                      msg.agent === "pro" ? "bg-green-500" : msg.agent === "con" ? "bg-red-500" : "bg-blue-500"
                    )} />
                    {msg.agent} agent <span className="text-slate-600">· ROUND {msg.round}</span>
                  </div>
                  <div className={cn(
                    "p-4 rounded-2xl text-sm leading-relaxed",
                    msg.agent === "pro" ? "bg-green-500/5 border border-green-500/20 rounded-tl-none" : 
                    msg.agent === "con" ? "bg-red-500/5 border border-red-500/20 rounded-tr-none text-right" : 
                    "bg-blue-500/5 border border-blue-500/20 text-center"
                  )}>
                    {msg.message}
                  </div>
                </motion.div>
              ))}

              {status === "verdict" && result && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-12 p-8 bg-slate-900 border border-blue-500/30 rounded-3xl glow-blue relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-6 opacity-10">
                    <CheckCircle2 className="w-24 h-24" />
                  </div>
                  
                  <div className="relative space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-blue-500/20 rounded-xl">
                        <ShieldAlert className="w-8 h-8 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-xs text-blue-400 font-bold uppercase tracking-widest">Final Verdict</p>
                        <h2 className="text-4xl font-black italic">{result.verdict}</h2>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-slate-400">Confidence Score</span>
                            <span className="font-mono">{Math.round(result.confidence * 100)}%</span>
                          </div>
                          <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${result.confidence * 100}%` }}
                              transition={{ duration: 1, ease: "easeOut" }}
                              className="h-full bg-gradient-to-r from-blue-600 to-indigo-400"
                            />
                          </div>
                        </div>
                        <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-800">
                          <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Judge's Reasoning</h4>
                          <p className="text-sm text-slate-300 leading-relaxed">{result.reasoning}</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl">
                          <div className="flex items-center gap-2 text-amber-500 mb-2">
                            <AlertCircle className="w-4 h-4" />
                            <span className="text-xs font-bold uppercase">Uncertainty Analysis</span>
                          </div>
                          <p className="text-sm text-slate-300">{result.uncertainty}</p>
                        </div>
                        
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-slate-500 uppercase">Key Sources</h4>
                          <div className="flex flex-wrap gap-2">
                            {result.sources.map((s, i) => (
                              <div key={i} className="px-3 py-1 bg-slate-800 rounded-lg text-[10px] text-slate-400 border border-slate-700">
                                {s.source}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={() => {
                        setStatus("input");
                        setVisibleMessages([]);
                        setCurrentStep(0);
                        setClaim("");
                      }}
                      className="w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition-all hover:scale-[1.02] active:scale-95"
                    >
                      Analyze New Claim
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
