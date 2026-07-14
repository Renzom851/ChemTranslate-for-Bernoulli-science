import { NextResponse } from "next/server";
import { estimateOxidationNumbers, parseFormula } from "@/lib/chemistry/engine";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { formula?: string };
    const formula = body.formula?.trim();

    if (!formula) {
      return NextResponse.json({ error: "Enter a chemical formula." }, { status: 400 });
    }

    const parsed = parseFormula(formula);
    return NextResponse.json({
      data: {
        formula: parsed.displayFormula,
        estimates: estimateOxidationNumbers(parsed)
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to estimate oxidation numbers." },
      { status: 400 }
    );
  }
}
