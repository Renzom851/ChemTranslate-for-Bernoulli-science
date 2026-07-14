import periodicTableData from "@/data/periodic-table.json";
import type { PeriodicElement } from "./types";

export const periodicTable = periodicTableData as Record<string, PeriodicElement>;
export const elementSymbols = new Set(Object.keys(periodicTable));
