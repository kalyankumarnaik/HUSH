import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      name: "hush",
      version: "0.1.0",
      theme: "blue-white",
      encryptionSuite: "X25519-ChaCha20-Poly1305",
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
