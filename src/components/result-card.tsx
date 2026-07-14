"use client";

import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { CopyButton } from "./copy-button";
import { cn } from "@/lib/utils";

export function ResultCard({
  title,
  value,
  description,
  icon: Icon,
  highlighted
}: {
  title: string;
  value: string;
  description?: string;
  icon: LucideIcon;
  highlighted?: boolean;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={cn(
        "glass-panel rounded-2xl p-5",
        highlighted && "border-cyan-300/40 bg-cyan-300/[0.08] shadow-glow"
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className={cn("rounded-xl p-2", highlighted ? "bg-cyan-300/15 text-cyan-100" : "bg-white/10 text-emerald-100")}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 className="text-sm font-semibold uppercase text-slate-300">{title}</h3>
        </div>
        <CopyButton value={value} />
      </div>
      <p className="mt-5 break-words text-2xl font-semibold leading-snug text-white sm:text-3xl">{value}</p>
      {description ? <p className="mt-4 text-sm leading-6 text-slate-300">{description}</p> : null}
    </motion.article>
  );
}
