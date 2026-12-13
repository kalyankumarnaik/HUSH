import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      ready: true,
      features: ["silent-ping", "hush-digest", "ephemeral-rooms", "e2ee-metadata"],
      timestamp: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
