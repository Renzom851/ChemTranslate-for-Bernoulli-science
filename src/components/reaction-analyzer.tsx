"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowRight, Beaker, CheckCircle2, FlaskConical, Loader2, Sparkles } from "lucide-react";
import { FormEvent, useState } from "react";
import { ResultCard } from "./result-card";
import type { AnalysisResult } from "@/lib/chemistry/types";
import { cn } from "@/lib/utils";

const examples = ["Cu + ClO2", "H2 + O2 -> H2O", "CH4 + O2 -> CO2 + H2O", "Fe + O2", "BaCl2 + Na2SO4"];

export function ReactionAnalyzer() {
  const [equation, setEquation] = useState("Cu + ClO2");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function analyze(nextEquation = equation) {
    const cleanEquation = nextEquation.trim();
    if (!cleanEquation) {
      setError("Enter a chemical equation first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ equation: cleanEquation })
      });
      const payload = (await response.json()) as { data?: AnalysisResult; error?: string };
      if (!response.ok || !payload.data) {
        throw new Error(payload.error ?? "Unable to analyze this equation.");
      }
      setResult(payload.data);
    } catch (caught) {
      setResult(null);
      setError(caught instanceof Error ? caught.message : "Unable to analyze this equation.");
    } finally {
      setLoading(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void analyze();
  }

  function useExample(example: string) {
    setEquation(example);
    void analyze(example);
  }

  return (
    <div className="mt-10">
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-panel rounded-3xl p-4 sm:p-5"
      >
        <div className="flex flex-col gap-3 lg:flex-row">
          <label className="sr-only" htmlFor="equation">
            Enter chemical equation
          </label>
          <div className="relative flex-1">
            <FlaskConical className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-cyan-200" />
            <input
              id="equation"
              value={equation}
              onChange={(event) => setEquation(event.target.value)}
              placeholder="Enter chemical equation (example: Cu + Cl2)"
              className="focus-ring h-16 w-full rounded-2xl border border-white/10 bg-slate-950/70 pl-12 pr-4 text-base text-white placeholder:text-slate-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="focus-ring inline-flex h-16 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-300 to-cyan-300 px-6 font-semibold text-slate-950 shadow-glow transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
            Analyze Reaction
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {examples.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => useExample(example)}
              className={cn(
                "focus-ring rounded-full border px-3 py-2 text-sm transition",
                equation === example
                  ? "border-cyan-300/50 bg-cyan-300/15 text-cyan-100"
                  : "border-white/10 bg-white/[0.05] text-slate-300 hover:bg-white/10 hover:text-white"
              )}
            >
              {example}
            </button>
          ))}
        </div>
      </motion.form>

      <AnimatePresence mode="wait">
        {error ? (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-300/25 bg-amber-300/10 p-4 text-amber-100"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 flex-none" />
            <p className="text-sm leading-6">{error}</p>
          </motion.div>
        ) : null}

        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-8 grid gap-4 lg:grid-cols-3"
          >
            {[0, 1, 2].map((item) => (
              <div key={item} className="glass-panel h-44 animate-pulse rounded-2xl" />
            ))}
          </motion.div>
        ) : null}

        {result && !loading ? (
          <motion.section
            key="results"
            id="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-8"
          >
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-emerald-300/10 px-3 py-2 text-sm font-medium text-emerald-100">
                <CheckCircle2 className="h-4 w-4" />
                {result.reactionType}
              </span>
              {result.secondaryReactionTypes.map((type) => (
                <span key={type} className="rounded-full border border-cyan-300/25 bg-cyan-300/10 px-3 py-2 text-sm text-cyan-100">
                  Also {type}
                </span>
              ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <ResultCard title="Word Equation" value={result.wordEquation} icon={Beaker} />
              <ResultCard title="Skeleton Equation" value={result.skeletonEquation} icon={ArrowRight} />
              <ResultCard
                title="Balanced Equation"
                value={result.balancedEquation}
                icon={Sparkles}
                highlighted
                description="Smallest whole-number coefficients with atom counts conserved."
              />
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
              <article className="glass-panel rounded-2xl p-5">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-lg font-semibold text-white">Balance Verification</h3>
                  <span className="rounded-full bg-emerald-300/10 px-3 py-1 text-xs font-medium text-emerald-100">
                    {result.verification.every((row) => row.balanced) ? "Balanced" : "Needs review"}
                  </span>
                </div>
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[420px] text-left text-sm">
                    <thead className="text-slate-400">
                      <tr className="border-b border-white/10">
                        <th className="py-3 font-medium">Element</th>
                        <th className="py-3 font-medium">Reactants</th>
                        <th className="py-3 font-medium">Products</th>
                        <th className="py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.verification.map((row) => (
                        <tr key={row.element} className="border-b border-white/5 text-slate-200 last:border-0">
                          <td className="py-3 font-semibold text-white">{row.element}</td>
                          <td className="py-3">{row.reactants}</td>
                          <td className="py-3">{row.products}</td>
                          <td className="py-3">
                            <span className="rounded-full bg-emerald-300/10 px-2 py-1 text-xs text-emerald-100">
                              Match
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>

              <article className="glass-panel rounded-2xl p-5">
                <h3 className="text-lg font-semibold text-white">Explanation</h3>
                <div className="mt-4 space-y-4">
                  {result.explanation.map((line) => (
                    <p key={line} className="text-sm leading-6 text-slate-300">
                      {line}
                    </p>
                  ))}
                </div>
              </article>
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
