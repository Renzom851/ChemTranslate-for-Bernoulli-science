import { balanceEquation, buildVerification } from "./balancer";
import { inferProducts } from "./inference";
import { getCompoundName } from "./names";
import { parseFormula, parseSpeciesInput, splitEquationSide } from "./parser";
import { classifyReaction } from "./reaction-type";
import type { AnalysisResult, ParsedSpecies } from "./types";

function withName(input: string): ParsedSpecies {
  const parsed = parseSpeciesInput(input);
  return {
    ...parsed,
    name: getCompoundName(parsed)
  };
}

function parseEquationInput(input: string) {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error("Enter a chemical equation to analyze.");
  }

  const sides = trimmed.split(/\s*(?:→|->|=>|=)\s*/);
  if (sides.length > 2) {
    throw new Error("Use only one reaction arrow.");
  }

  const reactantTexts = splitEquationSide(sides[0]);
  const inferredProducts = sides.length === 1 || !sides[1]?.trim();
  const productTexts = inferredProducts ? inferProducts(reactantTexts) : splitEquationSide(sides[1]);

  return {
    reactantTexts,
    productTexts,
    inferredProducts
  };
}

function formatSpecies(species: ParsedSpecies, coefficient = 1) {
  return `${coefficient > 1 ? coefficient : ""}${species.displayFormula}`;
}

function formatEquation(reactants: ParsedSpecies[], products: ParsedSpecies[], coefficients?: number[]) {
  const reactantCoefficients = coefficients?.slice(0, reactants.length);
  const productCoefficients = coefficients?.slice(reactants.length);
  const left = reactants
    .map((species, index) => formatSpecies(species, reactantCoefficients?.[index] ?? 1))
    .join(" + ");
  const right = products
    .map((species, index) => formatSpecies(species, productCoefficients?.[index] ?? 1))
    .join(" + ");
  return `${left} → ${right}`;
}

function formatWordEquation(reactants: ParsedSpecies[], products: ParsedSpecies[]) {
  return `${reactants.map((species) => species.name).join(" + ")} → ${products
    .map((species) => species.name)
    .join(" + ")}`;
}

function speciesList(species: ParsedSpecies[]) {
  return species.map((item) => `${item.name} (${item.displayFormula})`).join(", ");
}

function buildExplanation(
  result: Pick<
    AnalysisResult,
    "reactants" | "products" | "verification" | "reactionType" | "secondaryReactionTypes" | "inferredProducts"
  >
) {
  const allBalanced = result.verification.every((row) => row.balanced);
  const countText = result.verification
    .map((row) => `${row.element}: ${row.reactants} reactant atoms and ${row.products} product atoms`)
    .join("; ");
  const reactionTypeText =
    result.reactionType === "Unknown"
      ? "A simple reaction type was not identified from the supported patterns."
      : `This is classified as ${result.reactionType}${
          result.secondaryReactionTypes.length ? ` with ${result.secondaryReactionTypes.join(", ")} behavior` : ""
        }.`;

  return [
    `Reactants: ${speciesList(result.reactants)}.`,
    `Products: ${speciesList(result.products)}.${result.inferredProducts ? " Products were inferred from known classroom reaction patterns." : ""}`,
    `Element counts after balancing: ${countText}.`,
    allBalanced
      ? "The equation is balanced because every tracked element has the same atom count on both sides."
      : "The equation is not balanced because at least one element count differs between sides.",
    reactionTypeText
  ];
}

export function analyzeEquation(input: string): AnalysisResult {
  const parsedEquation = parseEquationInput(input);
  const reactants = parsedEquation.reactantTexts.map(withName);
  const products = parsedEquation.productTexts.map(withName);
  const coefficients = balanceEquation(reactants, products);
  const verification = buildVerification(reactants, products, coefficients);
  const classification = classifyReaction(reactants, products);

  const result: AnalysisResult = {
    input,
    inferredProducts: parsedEquation.inferredProducts,
    wordEquation: formatWordEquation(reactants, products),
    skeletonEquation: formatEquation(reactants, products),
    balancedEquation: formatEquation(reactants, products, coefficients),
    reactionType: classification.primary,
    secondaryReactionTypes: classification.secondary,
    reactants,
    products,
    coefficients,
    verification,
    explanation: []
  };

  result.explanation = buildExplanation(result);
  return result;
}

export function calculateMolecularMass(input: string) {
  const parsed = parseFormula(input);
  return {
    formula: parsed.displayFormula,
    name: getCompoundName(parsed),
    molarMass: parsed.molarMass,
    composition: parsed.composition
  };
}

export { estimateOxidationNumbers } from "./oxidation";
export { classifyReaction } from "./reaction-type";
export { parseFormula };
