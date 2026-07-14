import { NextResponse } from "next/server";
import { analyzeEquation } from "@/lib/chemistry/engine";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { equation?: string };
    const equation = body.equation?.trim();

    if (!equation) {
      return NextResponse.json({ error: "Enter a chemical equation." }, { status: 400 });
    }

    return NextResponse.json({ data: analyzeEquation(equation) });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to analyze this equation." },
      { status: 400 }
    );
  }
}
