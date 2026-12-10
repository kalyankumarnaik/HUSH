import { NextResponse } from "next/server";
import {
  registerAccount,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/serverAuth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      handle?: string;
      email?: string;
      phone?: string;
      location?: string;
      birthday?: string;
      pronouns?: string;
      occupation?: string;
      bio?: string;
      password?: string;
      avatarColor?: string;
      avatarImage?: string;
      statusMessage?: string;
    };

    const result = registerAccount({
      name: body.name ?? "",
      handle: body.handle ?? "",
      email: body.email ?? "",
      phone: body.phone,
      location: body.location,
      birthday: body.birthday,
      pronouns: body.pronouns,
      occupation: body.occupation,
      bio: body.bio,
      password: body.password ?? "",
      avatarColor: body.avatarColor,
      avatarImage: body.avatarImage,
      statusMessage: body.statusMessage,
    });

    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error ?? "Registration failed" },
        { status: result.status ?? 400 }
      );
    }

    const token = signSessionToken(result.user.id);
    const res = NextResponse.json({ user: result.user }, { status: 201 });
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
