export type ElementCounts = Record<string, number>;

export interface PeriodicElement {
  name: string;
  atomicNumber: number;
  atomicMass: number;
}

export interface FormulaParse {
  formula: string;
  displayFormula: string;
  state?: "s" | "l" | "g" | "aq";
  charge?: number;
  composition: ElementCounts;
  molarMass: number;
}

export interface ParsedSpecies extends FormulaParse {
  input: string;
  coefficient: number;
  name: string;
}

export interface BalanceVerificationRow {
  element: string;
  reactants: number;
  products: number;
  balanced: boolean;
}

export interface OxidationEstimate {
  element: string;
  oxidationNumber: number | null;
  note: string;
}

export interface ReactionClassification {
  primary: string;
  secondary: string[];
  redoxElements: string[];
  summary: string;
}

export interface AnalysisResult {
  input: string;
  inferredProducts: boolean;
  wordEquation: string;
  skeletonEquation: string;
  balancedEquation: string;
  reactionType: string;
  secondaryReactionTypes: string[];
  reactants: ParsedSpecies[];
  products: ParsedSpecies[];
  coefficients: number[];
  verification: BalanceVerificationRow[];
  explanation: string[];
}
