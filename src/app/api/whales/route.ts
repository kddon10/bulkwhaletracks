import { NextResponse } from "next/server";
import { generateWhales } from "@/lib/mock-data";

export async function GET() {
  const whales = generateWhales(20);
  return NextResponse.json({
    data: whales,
    timestamp: new Date().toISOString(),
    success: true,
  });
}
