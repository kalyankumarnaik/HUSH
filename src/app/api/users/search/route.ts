import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  searchRegisteredUsers,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "@/lib/serverAuth";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const userId = verifySessionToken(token);
  if (!userId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").trim().slice(0, 64);
  const users = searchRegisteredUsers(query, userId);
  return NextResponse.json(
    { users },
    { headers: { "Cache-Control": "no-store" } }
  );
}
