import { NextResponse } from "next/server";
import { calculateMolecularMass } from "@/lib/chemistry/engine";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { formula?: string };
    const formula = body.formula?.trim();

    if (!formula) {
      return NextResponse.json({ error: "Enter a chemical formula." }, { status: 400 });
    }

    return NextResponse.json({ data: calculateMolecularMass(formula) });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to calculate molecular mass." },
      { status: 400 }
    );
  }
}
