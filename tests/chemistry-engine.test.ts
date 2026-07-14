import { describe, expect, it } from "vitest";
import { analyzeEquation, calculateMolecularMass, parseFormula } from "@/lib/chemistry/engine";

describe("chemistry engine", () => {
  it("infers and balances the copper chlorine dioxide reaction", () => {
    const result = analyzeEquation("Cu + ClO2");

    expect(result.wordEquation).toBe("Copper + Chlorine dioxide → Copper(II) chloride + Oxygen");
    expect(result.skeletonEquation).toBe("Cu + ClO2 → CuCl2 + O2");
    expect(result.balancedEquation).toBe("Cu + 2ClO2 → CuCl2 + 2O2");
    expect(result.reactionType).toBe("Single Replacement");
    expect(result.secondaryReactionTypes).toContain("Redox");
    expect(result.verification.every((row) => row.balanced)).toBe(true);
  });

  it("parses grouped formulas", () => {
    const formula = parseFormula("Fe2(SO4)3");

    expect(formula.composition).toEqual({
      Fe: 2,
      S: 3,
      O: 12
    });
  });

  it("calculates molecular mass", () => {
    const mass = calculateMolecularMass("H2O");

    expect(mass.name).toBe("Water");
    expect(mass.molarMass).toBeCloseTo(18.015, 3);
  });

  it("detects combustion reactions", () => {
    const result = analyzeEquation("CH4 + O2 -> CO2 + H2O");

    expect(result.reactionType).toBe("Combustion");
    expect(result.balancedEquation).toBe("CH4 + 2O2 → CO2 + 2H2O");
  });
});
