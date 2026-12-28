import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  computeAdminSessionToken,
  getAdminConfig,
  timingSafeEqualString,
} from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const config = getAdminConfig();
    if (!config.configured) {
      return NextResponse.json(
        { error: "Admin credentials are not configured on this server." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (
      !timingSafeEqualString(username, config.user) ||
      !timingSafeEqualString(password, config.pwd)
    ) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    const token = await computeAdminSessionToken(config);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
