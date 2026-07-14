import { Header } from "@/components/header";
import { ReactionAnalyzer } from "@/components/reaction-analyzer";
import { ToolsSection } from "@/components/tools-section";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-lab-grid bg-[size:44px_44px]">
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(2,6,23,0.14),#020617_86%)]" />
      <div className="relative mx-auto flex w-full max-w-7xl flex-col px-4 py-5 sm:px-6 lg:px-8">
        <Header />

        <section id="home" className="flex min-h-[calc(100vh-96px)] flex-col justify-center py-12 sm:py-16">
          <div className="max-w-4xl">
            <div className="mb-5 inline-flex items-center rounded-full border border-emerald-300/20 bg-emerald-300/10 px-4 py-2 text-sm font-medium text-emerald-100">
              Formula parser, translator, balancer, and classroom explainer
            </div>
            <h1 className="max-w-4xl text-4xl font-semibold leading-tight text-white sm:text-6xl lg:text-7xl">
              Translate Chemistry Equations Instantly
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              Convert chemical formulas into word equations, skeleton equations, balanced reactions, and clear verification tables.
            </p>
          </div>

          <ReactionAnalyzer />
        </section>

        <ToolsSection />

        <section id="about" className="py-16">
          <div className="grid gap-5 md:grid-cols-3">
            {[
              ["Exact balancing", "Uses rational matrix algebra to find whole-number coefficients."],
              ["Readable chemistry", "Translates formulas into names and highlights reactants, products, and molar masses."],
              ["Teaching focused", "Shows atom counts and concise reasoning so students can audit every balanced result."]
            ].map(([title, text]) => (
              <div key={title} className="glass-panel rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-white">{title}</h2>
                <p className="mt-3 text-sm leading-6 text-slate-300">{text}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
