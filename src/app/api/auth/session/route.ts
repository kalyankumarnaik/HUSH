import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  getUserById,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "@/lib/serverAuth";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const userId = verifySessionToken(token);
  if (!userId) {
    return NextResponse.json({ user: null });
  }
  const user = getUserById(userId);
  return NextResponse.json({ user });
}
