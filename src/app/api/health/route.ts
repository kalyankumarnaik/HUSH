import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    service: "hush",
    status: "ok",
    encryption: "X25519-ChaCha20-Poly1305",
    timestamp: new Date().toISOString(),
  });
}
