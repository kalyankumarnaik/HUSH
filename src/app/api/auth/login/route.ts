import { NextResponse } from "next/server";
import {
  authenticateAccount,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/serverAuth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      identifier?: string;
      password?: string;
    };

    const result = authenticateAccount({
      identifier: body.identifier ?? "",
      password: body.password ?? "",
    });

    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error ?? "Authentication failed" },
        { status: result.status ?? 401 }
      );
    }

    const token = signSessionToken(result.user.id);
    const res = NextResponse.json({ user: result.user });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 14 * 24 * 60 * 60,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
