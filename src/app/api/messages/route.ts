import { NextResponse } from "next/server";
import type { Message } from "@/types/hush";

const recentEnvelopes: Array<{
  id: string;
  conversationId: string;
  hash: string;
  receivedAt: string;
}> = [];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const conversationId = searchParams.get("conversationId")?.trim();

  const filtered = conversationId
    ? recentEnvelopes.filter((item) => item.conversationId === conversationId)
    : recentEnvelopes;

  return NextResponse.json({
    count: filtered.length,
    envelopes: filtered.slice(-50),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<Message>;
    const id = typeof body.id === "string" ? body.id.trim() : "";
    const conversationId =
      typeof body.conversationId === "string" ? body.conversationId.trim() : "";

    if (!id || !conversationId || id.length > 128 || conversationId.length > 128) {
      return NextResponse.json(
        { error: "Invalid or missing message envelope metadata" },
        { status: 400 }
      );
    }

    const receipt = {
      id,
      conversationId,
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
