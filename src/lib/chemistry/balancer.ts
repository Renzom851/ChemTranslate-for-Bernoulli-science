import { Fraction, gcdMany, lcmMany } from "./fraction";
import type { BalanceVerificationRow, ParsedSpecies } from "./types";

function allElements(reactants: ParsedSpecies[], products: ParsedSpecies[]) {
  return Array.from(
    new Set([...reactants, ...products].flatMap((species) => Object.keys(species.composition)))
  ).sort();
}

function toNumber(value: bigint) {
  const asNumber = Number(value);
  if (!Number.isSafeInteger(asNumber)) {
    throw new Error("Balanced coefficients are too large to display safely.");
  }
  return asNumber;
}

function rowTotals(species: ParsedSpecies[], coefficients: number[], element: string) {
  return species.reduce((sum, item, index) => {
    return sum + (item.composition[element] ?? 0) * coefficients[index];
  }, 0);
}

function hasValidPositiveSolution(values: bigint[]) {
  return values.every((value) => value > 0n) || values.every((value) => value < 0n);
}

function bruteForceBalance(reactants: ParsedSpecies[], products: ParsedSpecies[], maxCoefficient = 12) {
  const species = [...reactants, ...products];
  const elements = allElements(reactants, products);
  const current = Array(species.length).fill(1);

  function valid() {
    const reactantCoefficients = current.slice(0, reactants.length);
    const productCoefficients = current.slice(reactants.length);
    return elements.every((element) => {
      return (
        rowTotals(reactants, reactantCoefficients, element) ===
        rowTotals(products, productCoefficients, element)
      );
    });
  }

  function search(index: number): number[] | undefined {
    if (index === current.length) {
      return valid() ? [...current] : undefined;
    }

    for (let coefficient = 1; coefficient <= maxCoefficient; coefficient += 1) {
      current[index] = coefficient;
      const result = search(index + 1);
      if (result) return result;
    }

    return undefined;
  }

  return search(0);
}

export function balanceEquation(reactants: ParsedSpecies[], products: ParsedSpecies[]) {
  const species = [...reactants, ...products];
  const elements = allElements(reactants, products);
  const matrix = elements.map((element) =>
    species.map((item, index) => {
      const sign = index < reactants.length ? 1 : -1;
      return new Fraction((item.composition[element] ?? 0) * sign);
    })
  );

  const rowCount = matrix.length;
  const columnCount = species.length;
  const pivotColumns: number[] = [];
  let pivotRow = 0;

  for (let column = 0; column < columnCount && pivotRow < rowCount; column += 1) {
    let selectedRow = pivotRow;
    while (selectedRow < rowCount && matrix[selectedRow][column].isZero) {
      selectedRow += 1;
    }

    if (selectedRow === rowCount) {
      continue;
    }

    [matrix[pivotRow], matrix[selectedRow]] = [matrix[selectedRow], matrix[pivotRow]];

    const pivot = matrix[pivotRow][column];
    for (let index = 0; index < columnCount; index += 1) {
      matrix[pivotRow][index] = matrix[pivotRow][index].div(pivot);
    }

    for (let row = 0; row < rowCount; row += 1) {
      if (row === pivotRow || matrix[row][column].isZero) {
        continue;
      }

      const factor = matrix[row][column];
      for (let index = 0; index < columnCount; index += 1) {
        matrix[row][index] = matrix[row][index].sub(factor.mul(matrix[pivotRow][index]));
      }
    }

    pivotColumns.push(column);
    pivotRow += 1;
  }

  const freeColumns = Array.from({ length: columnCount }, (_, index) => index).filter(
    (index) => !pivotColumns.includes(index)
  );

  if (freeColumns.length === 0) {
    throw new Error("This equation does not have a non-zero balancing solution.");
  }

  const solution = Array.from({ length: columnCount }, () => Fraction.zero());
  for (const freeColumn of freeColumns) {
    solution[freeColumn] = Fraction.one();
  }

  for (let row = 0; row < pivotColumns.length; row += 1) {
    const pivotColumn = pivotColumns[row];
    const sum = freeColumns.reduce((current, freeColumn) => {
      return current.add(matrix[row][freeColumn].mul(solution[freeColumn]));
    }, Fraction.zero());
    solution[pivotColumn] = sum.neg();
  }

  const commonDenominator = lcmMany(solution.map((value) => value.denominator));
  let integers = solution.map((value) => value.numerator * (commonDenominator / value.denominator));

  if (!hasValidPositiveSolution(integers)) {
    const bruteForce = bruteForceBalance(reactants, products);
    if (bruteForce) return bruteForce;
    throw new Error("Could not find positive whole-number coefficients for this equation.");
  }

  if (integers.every((value) => value < 0n)) {
    integers = integers.map((value) => -value);
  }

  const divisor = gcdMany(integers);
  return integers.map((value) => toNumber(value / divisor));
}

export function buildVerification(
  reactants: ParsedSpecies[],
  products: ParsedSpecies[],
  coefficients: number[]
): BalanceVerificationRow[] {
  const elements = allElements(reactants, products);
  const reactantCoefficients = coefficients.slice(0, reactants.length);
  const productCoefficients = coefficients.slice(reactants.length);

  return elements.map((element) => {
    const reactantTotal = rowTotals(reactants, reactantCoefficients, element);
    const productTotal = rowTotals(products, productCoefficients, element);
    return {
      element,
      reactants: reactantTotal,
      products: productTotal,
      balanced: reactantTotal === productTotal
    };
  });
}
