import { NextResponse } from "next/server";
import { analyzeEquation } from "@/lib/chemistry/engine";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { equation?: string };
    const equation = body.equation?.trim();

    if (!equation) {
      return NextResponse.json({ error: "Enter a chemical equation." }, { status: 400 });
    }

    const analysis = analyzeEquation(equation);
    return NextResponse.json({
      data: {
        reactionType: analysis.reactionType,
        secondaryReactionTypes: analysis.secondaryReactionTypes,
        balancedEquation: analysis.balancedEquation,
        explanation: analysis.explanation.at(-1)
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to identify reaction type." },
      { status: 400 }
    );
  }
}
