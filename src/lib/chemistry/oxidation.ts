import { isElementalSpecies } from "./parser";
import { isMetal } from "./names";
import type { FormulaParse, OxidationEstimate } from "./types";

const fixedOxidation: Record<string, number> = {
  Li: 1,
  Na: 1,
  K: 1,
  Rb: 1,
  Cs: 1,
  Be: 2,
  Mg: 2,
  Ca: 2,
  Sr: 2,
  Ba: 2,
  Al: 3,
  Zn: 2,
  Ag: 1,
  F: -1
};

const typicalNonmetal: Record<string, number> = {
  O: -2,
  H: 1,
  Cl: -1,
  Br: -1,
  I: -1,
  S: -2,
  N: -3,
  P: -3
};

export function estimateOxidationNumbers(parse: FormulaParse): OxidationEstimate[] {
  const symbols = Object.keys(parse.composition);
  const totalCharge = parse.charge ?? 0;

  if (isElementalSpecies(parse) && totalCharge === 0) {
    return [
      {
        element: symbols[0],
        oxidationNumber: 0,
        note: "Elemental form has oxidation number 0."
      }
    ];
  }

  const estimates = new Map<string, OxidationEstimate>();
  const unknown: string[] = [];
  const hasOxygen = symbols.includes("O");

  for (const symbol of symbols) {
    if (fixedOxidation[symbol] !== undefined) {
      estimates.set(symbol, {
        element: symbol,
        oxidationNumber: fixedOxidation[symbol],
        note: "Assigned from a common fixed oxidation state."
      });
      continue;
    }

    if (symbol === "O") {
      estimates.set(symbol, {
        element: symbol,
        oxidationNumber: parse.formula === "H2O2" ? -1 : -2,
        note: parse.formula === "H2O2" ? "Oxygen is -1 in peroxide." : "Oxygen is usually -2."
      });
      continue;
    }

    if (symbol === "H") {
      const bondedToMetal = symbols.some((candidate) => candidate !== "H" && isMetal(candidate));
      estimates.set(symbol, {
        element: symbol,
        oxidationNumber: bondedToMetal ? -1 : 1,
        note: bondedToMetal ? "Hydrogen is -1 in metal hydrides." : "Hydrogen is usually +1."
      });
      continue;
    }

    if (typicalNonmetal[symbol] !== undefined && symbols.length > 1 && !(hasOxygen && symbol !== "O" && symbol !== "H")) {
      estimates.set(symbol, {
        element: symbol,
        oxidationNumber: typicalNonmetal[symbol],
        note: "Assigned from a common nonmetal oxidation state."
      });
      continue;
    }

    unknown.push(symbol);
  }

  if (unknown.length === 1) {
    const symbol = unknown[0];
    const knownTotal = [...estimates.values()].reduce((sum, estimate) => {
      return sum + (estimate.oxidationNumber ?? 0) * parse.composition[estimate.element];
    }, 0);
    const oxidationNumber = (totalCharge - knownTotal) / parse.composition[symbol];
    estimates.set(symbol, {
      element: symbol,
      oxidationNumber,
      note: "Solved so total oxidation numbers match the formula charge."
    });
  } else {
    for (const symbol of unknown) {
      estimates.set(symbol, {
        element: symbol,
        oxidationNumber: null,
        note: "Insufficient simple-rule information for a unique value."
      });
    }
  }

  return symbols.map((symbol) => estimates.get(symbol)!);
}
