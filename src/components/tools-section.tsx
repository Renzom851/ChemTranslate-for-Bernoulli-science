"use client";

import { motion } from "framer-motion";
import { Atom, Calculator, Loader2, Search, Sigma, Table2, Zap, type LucideIcon } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import periodicData from "@/data/periodic-table.json";
import type { PeriodicElement } from "@/lib/chemistry/types";

type PeriodicEntry = PeriodicElement & { symbol: string };

interface MolecularMassResult {
  formula: string;
  name: string;
  molarMass: number;
  composition: Record<string, number>;
}

interface OxidationResult {
  formula: string;
  estimates: Array<{ element: string; oxidationNumber: number | null; note: string }>;
}

interface ReactionTypeResult {
  reactionType: string;
  secondaryReactionTypes: string[];
  balancedEquation: string;
  explanation?: string;
}

const periodicEntries: PeriodicEntry[] = Object.entries(periodicData as Record<string, PeriodicElement>).map(
  ([symbol, data]) => ({
    symbol,
    ...data
  })
);

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const payload = (await response.json()) as { data?: T; error?: string };
  if (!response.ok || !payload.data) {
    throw new Error(payload.error ?? "Request failed.");
  }
  return payload.data;
}

function ToolShell({
  icon: Icon,
  title,
  children
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.35 }}
      className="glass-panel rounded-2xl p-5"
    >
      <div className="flex items-center gap-3">
        <span className="rounded-xl bg-emerald-300/10 p-2 text-emerald-100">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <h3 className="text-lg font-semibold text-white">{title}</h3>
      </div>
      <div className="mt-5">{children}</div>
    </motion.article>
  );
}

function FieldButton({ loading, label }: { loading?: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 text-sm font-semibold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
      {label}
    </button>
  );
}

function TextInput({
  value,
  onChange,
  placeholder
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <input
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="focus-ring h-11 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-sm text-white placeholder:text-slate-500"
    />
  );
}

function ErrorLine({ message }: { message: string }) {
  return message ? <p className="mt-3 text-sm leading-6 text-amber-100">{message}</p> : null;
}

export function ToolsSection() {
  const [massInput, setMassInput] = useState("H2O");
  const [massResult, setMassResult] = useState<MolecularMassResult | null>(null);
  const [massError, setMassError] = useState("");
  const [massLoading, setMassLoading] = useState(false);

  const [periodicQuery, setPeriodicQuery] = useState("Cu");

  const [oxidationInput, setOxidationInput] = useState("ClO2");
  const [oxidationResult, setOxidationResult] = useState<OxidationResult | null>(null);
  const [oxidationError, setOxidationError] = useState("");
  const [oxidationLoading, setOxidationLoading] = useState(false);

  const [reactionInput, setReactionInput] = useState("CH4 + O2 -> CO2 + H2O");
  const [reactionResult, setReactionResult] = useState<ReactionTypeResult | null>(null);
  const [reactionError, setReactionError] = useState("");
  const [reactionLoading, setReactionLoading] = useState(false);

  const filteredElements = useMemo(() => {
    const query = periodicQuery.trim().toLowerCase();
    if (!query) return periodicEntries.slice(0, 8);
    return periodicEntries
      .filter((element) => {
        return (
          element.symbol.toLowerCase().includes(query) ||
          element.name.toLowerCase().includes(query) ||
          String(element.atomicNumber) === query
        );
      })
      .slice(0, 8);
  }, [periodicQuery]);

  async function submitMass(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMassLoading(true);
    setMassError("");
    try {
      setMassResult(await postJson<MolecularMassResult>("/api/molecular-mass", { formula: massInput }));
    } catch (error) {
      setMassResult(null);
      setMassError(error instanceof Error ? error.message : "Unable to calculate molecular mass.");
    } finally {
      setMassLoading(false);
    }
  }

  async function submitOxidation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOxidationLoading(true);
    setOxidationError("");
    try {
      setOxidationResult(await postJson<OxidationResult>("/api/oxidation", { formula: oxidationInput }));
    } catch (error) {
      setOxidationResult(null);
      setOxidationError(error instanceof Error ? error.message : "Unable to estimate oxidation numbers.");
    } finally {
      setOxidationLoading(false);
    }
  }

  async function submitReactionType(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setReactionLoading(true);
    setReactionError("");
    try {
      setReactionResult(await postJson<ReactionTypeResult>("/api/reaction-type", { equation: reactionInput }));
    } catch (error) {
      setReactionResult(null);
      setReactionError(error instanceof Error ? error.message : "Unable to identify reaction type.");
    } finally {
      setReactionLoading(false);
    }
  }

  return (
    <section id="tools" className="py-16">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase text-cyan-200">Additional Tools</p>
          <h2 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">Chemistry workspace</h2>
        </div>
        <p className="max-w-xl text-sm leading-6 text-slate-300">
          Fast calculators and reference tools for checking formulas, elements, oxidation numbers, and reaction patterns.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ToolShell icon={Calculator} title="Molecular Mass Calculator">
          <form onSubmit={submitMass} className="flex flex-col gap-3 sm:flex-row">
            <TextInput value={massInput} onChange={setMassInput} placeholder="H2O" />
            <FieldButton loading={massLoading} label="Calculate" />
          </form>
          <ErrorLine message={massError} />
          {massResult ? (
            <div className="mt-4 rounded-xl border border-white/10 bg-slate-950/50 p-4">
              <p className="text-sm text-slate-400">{massResult.name}</p>
              <p className="mt-1 text-2xl font-semibold text-white">{massResult.molarMass.toFixed(3)} g/mol</p>
              <p className="mt-3 text-sm text-slate-300">
                Composition:{" "}
                {Object.entries(massResult.composition)
                  .map(([symbol, count]) => `${symbol}${count > 1 ? count : ""}`)
                  .join(", ")}
              </p>
            </div>
          ) : null}
        </ToolShell>

        <ToolShell icon={Table2} title="Periodic Table Explorer">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-200" />
            <input
              value={periodicQuery}
              onChange={(event) => setPeriodicQuery(event.target.value)}
              placeholder="Search symbol, name, or atomic number"
              className="focus-ring h-11 w-full rounded-xl border border-white/10 bg-slate-950/70 pl-10 pr-3 text-sm text-white placeholder:text-slate-500"
            />
          </div>
          <div className="mt-4 max-h-64 overflow-auto rounded-xl border border-white/10">
            {filteredElements.map((element) => (
              <div
                key={element.symbol}
                className="grid grid-cols-[52px_1fr_auto] items-center gap-3 border-b border-white/5 px-4 py-3 last:border-0"
              >
                <span className="text-lg font-semibold text-cyan-100">{element.symbol}</span>
                <span>
                  <span className="block text-sm font-medium text-white">{element.name}</span>
                  <span className="text-xs text-slate-400">Atomic #{element.atomicNumber}</span>
                </span>
                <span className="text-sm text-slate-300">{element.atomicMass}</span>
              </div>
            ))}
          </div>
        </ToolShell>

        <ToolShell icon={Sigma} title="Oxidation Number Calculator">
          <form onSubmit={submitOxidation} className="flex flex-col gap-3 sm:flex-row">
            <TextInput value={oxidationInput} onChange={setOxidationInput} placeholder="Fe2O3" />
            <FieldButton loading={oxidationLoading} label="Estimate" />
          </form>
          <ErrorLine message={oxidationError} />
          {oxidationResult ? (
            <div className="mt-4 space-y-3">
              {oxidationResult.estimates.map((estimate) => (
                <div key={estimate.element} className="rounded-xl border border-white/10 bg-slate-950/50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-lg font-semibold text-white">{estimate.element}</span>
                    <span className="rounded-full bg-emerald-300/10 px-3 py-1 text-sm font-semibold text-emerald-100">
                      {estimate.oxidationNumber === null
                        ? "Unknown"
                        : estimate.oxidationNumber > 0
                          ? `+${estimate.oxidationNumber}`
                          : estimate.oxidationNumber}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{estimate.note}</p>
                </div>
              ))}
            </div>
          ) : null}
        </ToolShell>

        <ToolShell icon={Atom} title="Reaction Type Identifier">
          <form onSubmit={submitReactionType} className="flex flex-col gap-3 sm:flex-row">
            <TextInput value={reactionInput} onChange={setReactionInput} placeholder="CH4 + O2 -> CO2 + H2O" />
            <FieldButton loading={reactionLoading} label="Identify" />
          </form>
          <ErrorLine message={reactionError} />
          {reactionResult ? (
            <div className="mt-4 rounded-xl border border-white/10 bg-slate-950/50 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-cyan-300/10 px-3 py-1 text-sm font-semibold text-cyan-100">
                  {reactionResult.reactionType}
                </span>
                {reactionResult.secondaryReactionTypes.map((type) => (
                  <span key={type} className="rounded-full bg-emerald-300/10 px-3 py-1 text-sm text-emerald-100">
                    Also {type}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-lg font-semibold text-white">{reactionResult.balancedEquation}</p>
              {reactionResult.explanation ? (
                <p className="mt-2 text-sm leading-6 text-slate-300">{reactionResult.explanation}</p>
              ) : null}
            </div>
          ) : null}
        </ToolShell>
      </div>
    </section>
  );
}
