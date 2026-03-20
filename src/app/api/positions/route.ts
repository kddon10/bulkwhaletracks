import { NextResponse } from "next/server";
import { generateWhales, generatePositions } from "@/lib/mock-data";

export async function GET() {
  const whales = generateWhales(20);
  const positions = generatePositions(whales);
  return NextResponse.json({
    data: positions,
    timestamp: new Date().toISOString(),
    success: true,
  });
}
