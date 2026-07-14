import { Atom } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-4 z-30">
      <div className="glass-panel flex items-center justify-between rounded-2xl px-4 py-3">
        <a href="#home" className="flex items-center gap-3 text-white">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-300/15 text-cyan-200">
            <Atom className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold">ChemTranslate</span>
        </a>
        <nav className="hidden items-center gap-1 text-sm text-slate-300 sm:flex">
          {[
            ["Home", "#home"],
            ["Tools", "#tools"],
            ["About", "#about"]
          ].map(([label, href]) => (
            <a key={label} href={href} className="rounded-xl px-4 py-2 transition hover:bg-white/10 hover:text-white">
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
