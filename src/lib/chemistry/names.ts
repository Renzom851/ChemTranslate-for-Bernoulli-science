import { periodicTable } from "./periodic-table";
import type { FormulaParse } from "./types";

export const knownCompoundNames: Record<string, string> = {
  H2: "Hydrogen",
  O2: "Oxygen",
  N2: "Nitrogen",
  F2: "Fluorine",
  Cl2: "Chlorine",
  Br2: "Bromine",
  I2: "Iodine",
  P4: "Phosphorus",
  S8: "Sulfur",
  H2O: "Water",
  H2O2: "Hydrogen peroxide",
  CO: "Carbon monoxide",
  CO2: "Carbon dioxide",
  CH4: "Methane",
  C2H6: "Ethane",
  C3H8: "Propane",
  NH3: "Ammonia",
  NH4: "Ammonium",
  OH: "Hydroxide",
  NO3: "Nitrate",
  SO4: "Sulfate",
  HCl: "Hydrochloric acid",
  H2SO4: "Sulfuric acid",
  NaOH: "Sodium hydroxide",
  NaCl: "Sodium chloride",
  Na2SO4: "Sodium sulfate",
  KCl: "Potassium chloride",
  KClO3: "Potassium chlorate",
  CaO: "Calcium oxide",
  CaCO3: "Calcium carbonate",
  CaCl2: "Calcium chloride",
  BaCl2: "Barium chloride",
  BaSO4: "Barium sulfate",
  MgO: "Magnesium oxide",
  Al2O3: "Aluminum oxide",
  FeO: "Iron(II) oxide",
  Fe2O3: "Iron(III) oxide",
  CuCl: "Copper(I) chloride",
  CuCl2: "Copper(II) chloride",
  ClO2: "Chlorine dioxide"
};

const metals = new Set([
  "Li",
  "Be",
  "Na",
  "Mg",
  "Al",
  "K",
  "Ca",
  "Sc",
  "Ti",
  "V",
  "Cr",
  "Mn",
  "Fe",
  "Co",
  "Ni",
  "Cu",
  "Zn",
  "Ga",
  "Rb",
  "Sr",
  "Y",
  "Zr",
  "Nb",
  "Mo",
  "Tc",
  "Ru",
  "Rh",
  "Pd",
  "Ag",
  "Cd",
  "In",
  "Sn",
  "Cs",
  "Ba",
  "La",
  "Hf",
  "Ta",
  "W",
  "Re",
  "Os",
  "Ir",
  "Pt",
  "Au",
  "Hg",
  "Tl",
  "Pb",
  "Bi"
]);

const variableChargeMetals = new Set([
  "Ti",
  "V",
  "Cr",
  "Mn",
  "Fe",
  "Co",
  "Ni",
  "Cu",
  "Sn",
  "Pb",
  "Hg",
  "Au"
]);

const anionNames: Record<string, string> = {
  H: "hydride",
  B: "boride",
  C: "carbide",
  N: "nitride",
  O: "oxide",
  F: "fluoride",
  P: "phosphide",
  S: "sulfide",
  Cl: "chloride",
  Br: "bromide",
  I: "iodide",
  Se: "selenide"
};

const commonAnionCharges: Record<string, number> = {
  H: -1,
  N: -3,
  O: -2,
  F: -1,
  P: -3,
  S: -2,
  Cl: -1,
  Br: -1,
  I: -1,
  Se: -2
};

const prefixes = ["", "mono", "di", "tri", "tetra", "penta", "hexa", "hepta", "octa", "nona", "deca"];

function elementOrder(formula: string) {
  const seen = new Set<string>();
  const order: string[] = [];
  const matches = formula.match(/[A-Z][a-z]?/g) ?? [];

  for (const symbol of matches) {
    if (!seen.has(symbol)) {
      seen.add(symbol);
      order.push(symbol);
    }
  }

  return order;
}

function romanNumeral(value: number) {
  const romans: Record<number, string> = {
    1: "I",
    2: "II",
    3: "III",
    4: "IV",
    5: "V",
    6: "VI",
    7: "VII",
    8: "VIII"
  };

  return romans[value] ?? String(value);
}

function covalentName(first: string, firstCount: number, second: string, secondCount: number) {
  const firstPrefix = firstCount > 1 ? prefixes[firstCount] ?? `${firstCount}-` : "";
  const secondPrefix = prefixes[secondCount] ?? `${secondCount}-`;
  const secondName = anionNames[second] ?? `${periodicTable[second].name.toLowerCase()}ide`;
  return `${firstPrefix}${periodicTable[first].name} ${secondPrefix}${secondName}`.replace(
    /\bmonooxide\b/i,
    "monoxide"
  );
}

function ionicName(first: string, firstCount: number, second: string, secondCount: number) {
  const anionCharge = commonAnionCharges[second];
  const cationCharge = anionCharge ? Math.abs((anionCharge * secondCount) / firstCount) : undefined;
  const roman = cationCharge && variableChargeMetals.has(first) ? `(${romanNumeral(cationCharge)})` : "";
  const secondName = anionNames[second] ?? periodicTable[second].name.toLowerCase();
  return `${periodicTable[first].name}${roman} ${secondName}`;
}

export function getCompoundName(parse: FormulaParse) {
  if (knownCompoundNames[parse.formula]) {
    return knownCompoundNames[parse.formula];
  }

  const entries = Object.entries(parse.composition);
  if (entries.length === 1) {
    return periodicTable[entries[0][0]].name;
  }

  const order = elementOrder(parse.formula);
  if (order.length === 2) {
    const [first, second] = order;
    const firstCount = parse.composition[first];
    const secondCount = parse.composition[second];

    if (metals.has(first)) {
      return ionicName(first, firstCount, second, secondCount);
    }

    return covalentName(first, firstCount, second, secondCount);
  }

  return `${parse.formula} compound`;
}

export function isMetal(symbol: string) {
  return metals.has(symbol);
}
