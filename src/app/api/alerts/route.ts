import { NextResponse } from "next/server";
import { generateWhales, generateAlerts } from "@/lib/mock-data";

export async function GET() {
  const whales = generateWhales(20);
  const alerts = generateAlerts(whales, 30);
  return NextResponse.json({
    data: alerts,
    timestamp: new Date().toISOString(),
    success: true,
  });
}
