import { NextResponse } from "next/server";
import type { Message } from "@/types/hush";

const recentEnvelopes: Array<{
  id: string;
  conversationId: string;
  hash: string;
  receivedAt: string;
}> = [];

export async function GET() {
  return NextResponse.json({
    count: recentEnvelopes.length,
    envelopes: recentEnvelopes.slice(-50),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<Message>;
    if (!body.id || !body.conversationId) {
      return NextResponse.json(
        { error: "Missing required message envelope metadata" },
        { status: 400 }
      );
    }

    const receipt = {
      id: body.id,
      conversationId: body.conversationId,
      hash: body.encryptionMeta?.hash ?? "sha256:unverified",
      receivedAt: new Date().toISOString(),
    };

    recentEnvelopes.push(receipt);
    if (recentEnvelopes.length > 200) {
      recentEnvelopes.shift();
    }

    return NextResponse.json({ ok: true, receipt }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}
