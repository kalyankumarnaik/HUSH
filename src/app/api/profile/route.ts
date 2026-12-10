import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  updateAccountProfile,
  verifySessionToken,
} from "@/lib/serverAuth";

export async function PATCH(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const userId = verifySessionToken(token);
  if (!userId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      handle?: string;
      phone?: string;
      location?: string;
      birthday?: string;
      pronouns?: string;
      occupation?: string;
      bio?: string;
      statusMessage?: string;
      avatarColor?: string;
      avatarImage?: string;
      currentPassword?: string;
      newPassword?: string;
    };

    const result = updateAccountProfile(userId, body);
    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error ?? "Failed to update profile" },
        { status: result.status ?? 400 }
      );
    }

    return NextResponse.json({ user: result.user });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
