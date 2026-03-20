import { NextResponse } from "next/server";
import { generateMarketSignals } from "@/lib/mock-data";

export async function GET() {
  const signals = generateMarketSignals();
  return NextResponse.json({
    data: signals,
    timestamp: new Date().toISOString(),
    success: true,
  });
}
