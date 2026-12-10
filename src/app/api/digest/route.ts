import { NextResponse } from "next/server";
import { buildHushDigest } from "@/lib/digest";
import type { Conversation, Message, Participant } from "@/types/hush";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      conversation: Conversation;
      messages: Message[];
      participants: Record<string, Participant>;
    };

    if (!body.conversation || !Array.isArray(body.messages)) {
      return NextResponse.json(
        { error: "conversation and messages are required" },
        { status: 400 }
      );
    }

    const summary = buildHushDigest(
      body.conversation,
      body.messages,
      body.participants ?? {}
    );
    return NextResponse.json(summary);
  } catch {
    return NextResponse.json({ error: "Failed to build digest" }, { status: 400 });
  }
}
