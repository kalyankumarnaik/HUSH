import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

const bootTimeMs = Date.now();

export async function GET() {
  const dataDir = path.join(process.cwd(), ".hush-data");
  const authStoreReady = fs.existsSync(dataDir);

  return NextResponse.json(
    {
      service: "hush",
      version: "0.1.0",
      status: "ok",
      encryption: "X25519-ChaCha20-Poly1305",
      uptimeSeconds: Math.floor((Date.now() - bootTimeMs) / 1000),
      checks: {
        authStoreDir: authStoreReady ? "ready" : "on-demand",
        realtime: "sse-enabled",
      },
      timestamp: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
