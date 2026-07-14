import { parseFormula } from "./parser";
import { isMetal } from "./names";

const cationCharges: Record<string, number> = {
  H: 1,
  Li: 1,
  Na: 1,
  K: 1,
  Rb: 1,
  Cs: 1,
  Mg: 2,
  Ca: 2,
  Sr: 2,
  Ba: 2,
  Al: 3,
  Zn: 2,
  Ag: 1,
  Cu: 2,
  Fe: 3
};

const anionCharges: Record<string, number> = {
  F: 1,
  Cl: 1,
  Br: 1,
  I: 1,
  O: 2,
  S: 2,
  N: 3,
  P: 3
};

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

function keyFor(formulas: string[]) {
  return formulas
    .map((formula) => parseFormula(formula).formula)
    .sort()
    .join("+");
}

const knownInferences = new Map<string, string[]>([
  [keyFor(["Cu", "ClO2"]), ["CuCl2", "O2"]],
  [keyFor(["Cu", "Cl2"]), ["CuCl2"]],
  [keyFor(["Na", "Cl2"]), ["NaCl"]],
  [keyFor(["H2", "O2"]), ["H2O"]],
  [keyFor(["Fe", "O2"]), ["Fe2O3"]],
  [keyFor(["Mg", "O2"]), ["MgO"]],
  [keyFor(["Al", "O2"]), ["Al2O3"]],
  [keyFor(["H2O2"]), ["H2O", "O2"]],
  [keyFor(["KClO3"]), ["KCl", "O2"]],
  [keyFor(["CaCO3"]), ["CaO", "CO2"]],
  [keyFor(["HCl", "NaOH"]), ["NaCl", "H2O"]],
  [keyFor(["BaCl2", "Na2SO4"]), ["BaSO4", "NaCl"]]
]);

function formulaPart(symbol: string, count: number) {
  return count === 1 ? symbol : `${symbol}${count}`;
}

function combineBinaryIonic(cation: string, anion: string) {
  const cationCharge = cationCharges[cation];
  const anionCharge = anionCharges[anion];
  if (!cationCharge || !anionCharge) return undefined;

  const divisor = gcd(cationCharge, anionCharge);
  const cationCount = anionCharge / divisor;
  const anionCount = cationCharge / divisor;
  return `${formulaPart(cation, cationCount)}${formulaPart(anion, anionCount)}`;
}

function singleElementSymbol(formula: string) {
  const parsed = parseFormula(formula);
  const symbols = Object.keys(parsed.composition);
  return symbols.length === 1 ? symbols[0] : undefined;
}

function isOxygenGas(formula: string) {
  return parseFormula(formula).formula === "O2";
}

export function inferProducts(reactantTexts: string[]) {
  const known = knownInferences.get(keyFor(reactantTexts));
  if (known) {
    return known;
  }

  const parsed = reactantTexts.map((reactant) => parseFormula(reactant));

  if (parsed.length === 2 && parsed.some((item) => item.formula === "O2")) {
    const fuel = parsed.find((item) => item.formula !== "O2");
    if (fuel?.composition.C && fuel.composition.H) {
      return ["CO2", "H2O"];
    }
  }

  if (reactantTexts.length === 2) {
    const [firstSymbol, secondSymbol] = reactantTexts.map(singleElementSymbol);
    if (firstSymbol && secondSymbol) {
      const cation = isMetal(firstSymbol) ? firstSymbol : isMetal(secondSymbol) ? secondSymbol : undefined;
      const anion = cation === firstSymbol ? secondSymbol : firstSymbol;
      const product = cation ? combineBinaryIonic(cation, anion) : undefined;
      if (product) {
        return [product];
      }
    }
  }

  if (reactantTexts.length === 2 && reactantTexts.some(isOxygenGas)) {
    const oxidized = reactantTexts.find((reactant) => !isOxygenGas(reactant));
    const symbol = oxidized ? singleElementSymbol(oxidized) : undefined;
    if (symbol && cationCharges[symbol]) {
      const product = combineBinaryIonic(symbol, "O");
      if (product) {
        return [product];
      }
    }
  }

  throw new Error(
    "Products could not be inferred for this reaction. Add products with an arrow, such as H2 + O2 -> H2O."
  );
}
