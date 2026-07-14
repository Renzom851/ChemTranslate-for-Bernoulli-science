import { elementSymbols, periodicTable } from "./periodic-table";
import type { ElementCounts, FormulaParse } from "./types";

const stateLabels = new Set(["s", "l", "g", "aq"]);

interface ChargeResult {
  formula: string;
  charge?: number;
}

function addCounts(target: ElementCounts, source: ElementCounts, multiplier = 1) {
  for (const [symbol, count] of Object.entries(source)) {
    target[symbol] = (target[symbol] ?? 0) + count * multiplier;
  }
}

function parseInteger(source: string, index: number): { value: number; next: number } {
  let cursor = index;
  while (cursor < source.length && /\d/.test(source[cursor])) {
    cursor += 1;
  }

  if (cursor === index) {
    return { value: 1, next: index };
  }

  const value = Number(source.slice(index, cursor));
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error("Subscripts must be positive whole numbers.");
  }

  return { value, next: cursor };
}

function matchingBracket(open: string) {
  if (open === "(") return ")";
  if (open === "[") return "]";
  if (open === "{") return "}";
  return "";
}

function parseGroup(source: string, index: number, closing?: string): { counts: ElementCounts; next: number } {
  const counts: ElementCounts = {};
  let cursor = index;

  while (cursor < source.length) {
    const char = source[cursor];

    if (closing && char === closing) {
      return { counts, next: cursor + 1 };
    }

    if (char === "(" || char === "[" || char === "{") {
      const nested = parseGroup(source, cursor + 1, matchingBracket(char));
      const multiplier = parseInteger(source, nested.next);
      addCounts(counts, nested.counts, multiplier.value);
      cursor = multiplier.next;
      continue;
    }

    if (char === ")" || char === "]" || char === "}") {
      throw new Error(`Unexpected closing bracket "${char}" in formula.`);
    }

    if (/[A-Z]/.test(char)) {
      let symbol = char;
      cursor += 1;

      if (cursor < source.length && /[a-z]/.test(source[cursor])) {
        symbol += source[cursor];
        cursor += 1;
      }

      if (!elementSymbols.has(symbol)) {
        throw new Error(`Unknown element symbol "${symbol}".`);
      }

      const multiplier = parseInteger(source, cursor);
      counts[symbol] = (counts[symbol] ?? 0) + multiplier.value;
      cursor = multiplier.next;
      continue;
    }

    if (/\d/.test(char)) {
      throw new Error("Numbers must follow an element symbol or bracket group.");
    }

    throw new Error(`Unexpected character "${char}" in formula.`);
  }

  if (closing) {
    throw new Error(`Missing closing bracket "${closing}" in formula.`);
  }

  return { counts, next: cursor };
}

function stripState(input: string): { formula: string; state?: FormulaParse["state"] } {
  const match = input.match(/^(.*)\((aq|s|l|g)\)$/i);
  if (!match) {
    return { formula: input };
  }

  const state = match[2].toLowerCase();
  if (!stateLabels.has(state)) {
    return { formula: input };
  }

  return { formula: match[1], state: state as FormulaParse["state"] };
}

function stripCharge(input: string): ChargeResult {
  const caretMatch = input.match(/^(.+)\^(\d*)([+-])$/);
  if (caretMatch) {
    const magnitude = caretMatch[2] ? Number(caretMatch[2]) : 1;
    return {
      formula: caretMatch[1],
      charge: caretMatch[3] === "+" ? magnitude : -magnitude
    };
  }

  const repeatedSign = input.match(/^(.+?)([+-]{2,})$/);
  if (repeatedSign) {
    const signs = repeatedSign[2];
    const positive = signs[0] === "+";
    return {
      formula: repeatedSign[1],
      charge: positive ? signs.length : -signs.length
    };
  }

  const signMatch = input.match(/^(.+)([+-])$/);
  if (!signMatch) {
    return { formula: input };
  }

  const body = signMatch[1];
  const sign = signMatch[2];
  const singleElementIon = body.match(/^([A-Z][a-z]?)(\d+)$/);
  if (singleElementIon && elementSymbols.has(singleElementIon[1])) {
    return {
      formula: singleElementIon[1],
      charge: sign === "+" ? Number(singleElementIon[2]) : -Number(singleElementIon[2])
    };
  }

  return {
    formula: body,
    charge: sign === "+" ? 1 : -1
  };
}

export function chargeToText(charge?: number) {
  if (!charge) return "";
  const sign = charge > 0 ? "+" : "-";
  const magnitude = Math.abs(charge);
  return magnitude === 1 ? sign : `^${magnitude}${sign}`;
}

export function parseFormula(input: string): FormulaParse {
  const compact = input.trim().replace(/\s+/g, "");
  if (!compact) {
    throw new Error("Enter a chemical formula.");
  }

  const stateResult = stripState(compact);
  const chargeResult = stripCharge(stateResult.formula);
  if (!chargeResult.formula) {
    throw new Error("A formula cannot contain only a charge or state.");
  }

  const parsed = parseGroup(chargeResult.formula, 0);
  const composition = Object.fromEntries(
    Object.entries(parsed.counts).filter(([, count]) => count !== 0)
  );

  const molarMass = Object.entries(composition).reduce((total, [symbol, count]) => {
    return total + periodicTable[symbol].atomicMass * count;
  }, 0);

  return {
    formula: chargeResult.formula,
    displayFormula: `${chargeResult.formula}${chargeToText(chargeResult.charge)}${
      stateResult.state ? `(${stateResult.state})` : ""
    }`,
    state: stateResult.state,
    charge: chargeResult.charge,
    composition,
    molarMass
  };
}

export function parseSpeciesInput(input: string) {
  const trimmed = input.trim();
  const coefficientMatch = trimmed.match(/^(\d+)\s*(.+)$/);
  let coefficient = 1;
  let formulaText = trimmed;

  if (coefficientMatch && /^[A-Z([{]/.test(coefficientMatch[2])) {
    coefficient = Number(coefficientMatch[1]);
    formulaText = coefficientMatch[2];
  }

  return {
    input: trimmed,
    coefficient,
    ...parseFormula(formulaText)
  };
}

export function isElementalSpecies(parse: FormulaParse) {
  return Object.keys(parse.composition).length === 1;
}

export function splitEquationSide(side: string) {
  const parts: string[] = [];
  let buffer = "";

  for (let index = 0; index < side.length; index += 1) {
    const char = side[index];
    if (char !== "+") {
      buffer += char;
      continue;
    }

    const nextNonSpace = side.slice(index + 1).match(/\S/)?.[0];
    const previous = side[index - 1] ?? "";
    const next = side[index + 1] ?? "";
    const hasSpace = /\s/.test(previous) || /\s/.test(next);
    const compactSeparator = Boolean(nextNonSpace && /[A-Z([{0-9]/.test(nextNonSpace));

    if (((hasSpace && nextNonSpace !== "+" && nextNonSpace !== "-") || compactSeparator) && nextNonSpace) {
      if (buffer.trim()) {
        parts.push(buffer.trim());
      }
      buffer = "";
      continue;
    }

    buffer += char;
  }

  if (buffer.trim()) {
    parts.push(buffer.trim());
  }

  if (parts.length === 0) {
    throw new Error("Enter at least one chemical species.");
  }

  return parts;
}
