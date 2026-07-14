import { estimateOxidationNumbers } from "./oxidation";
import { isElementalSpecies } from "./parser";
import type { ParsedSpecies, ReactionClassification } from "./types";

function hasFormula(species: ParsedSpecies[], formula: string) {
  return species.some((item) => item.formula === formula);
}

function hasCarbonHydrogenFuel(reactants: ParsedSpecies[]) {
  return reactants.some((item) => item.composition.C && item.composition.H);
}

function countElemental(species: ParsedSpecies[]) {
  return species.filter(isElementalSpecies).length;
}

function oxidationMap(species: ParsedSpecies[]) {
  const states = new Map<string, Set<number>>();

  for (const item of species) {
    for (const estimate of estimateOxidationNumbers(item)) {
      if (estimate.oxidationNumber === null) continue;
      if (!states.has(estimate.element)) {
        states.set(estimate.element, new Set());
      }
      states.get(estimate.element)!.add(estimate.oxidationNumber);
    }
  }

  return states;
}

function redoxChanges(reactants: ParsedSpecies[], products: ParsedSpecies[]) {
  const before = oxidationMap(reactants);
  const after = oxidationMap(products);
  const changed: string[] = [];

  for (const element of new Set([...before.keys(), ...after.keys()])) {
    const left = [...(before.get(element) ?? [])].sort().join(",");
    const right = [...(after.get(element) ?? [])].sort().join(",");
    if (left && right && left !== right) {
      changed.push(element);
    }
  }

  return changed;
}

export function classifyReaction(reactants: ParsedSpecies[], products: ParsedSpecies[]): ReactionClassification {
  let primary = "Unknown";
  const secondary: string[] = [];

  if (hasFormula(reactants, "O2") && hasFormula(products, "CO2") && hasFormula(products, "H2O") && hasCarbonHydrogenFuel(reactants)) {
    primary = "Combustion";
  } else if (reactants.length === 1 && products.length > 1) {
    primary = "Decomposition";
  } else if (reactants.length > 1 && products.length === 1) {
    primary = "Synthesis";
  } else if (reactants.length === 2 && products.length === 2 && countElemental(reactants) === 1 && countElemental(products) === 1) {
    primary = "Single Replacement";
  } else if (reactants.length === 2 && products.length === 2 && countElemental(reactants) === 0 && countElemental(products) === 0) {
    primary = "Double Replacement";
  }

  const redoxElements = redoxChanges(reactants, products);
  if (redoxElements.length > 0) {
    if (primary === "Unknown") {
      primary = "Redox";
    } else {
      secondary.push("Redox");
    }
  }

  return {
    primary,
    secondary,
    redoxElements,
    summary:
      primary === "Unknown"
        ? "No simple classroom reaction pattern was detected."
        : `${primary}${secondary.length ? `, also ${secondary.join(", ")}` : ""}`
  };
}
