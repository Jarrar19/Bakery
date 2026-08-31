import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  // Debug Log: Watch your terminal for this!
  console.log("Middleware is running on:", req.nextUrl.pathname);

  // Check if we are visiting an admin page
  if (req.nextUrl.pathname.startsWith("/admin")) {
    
    const basicAuth = req.headers.get("authorization");
    const user = process.env.ADMIN_USERNAME || "admin";
    const pwd = process.env.ADMIN_PASSWORD || "password123";

    if (basicAuth) {
      const authValue = basicAuth.split(" ")[1];
      const [u, p] = atob(authValue).split(":");

      if (u === user && p === pwd) {
        return NextResponse.next();
      }
    }

    // Trigger the popup
    return new NextResponse("Authentication Required", {
      status: 401,
      headers: {
        "WWW-Authenticate": 'Basic realm="Secure Area"',
      },
    });
  }

  return NextResponse.next();
}

// ❌ DELETED the "config" matcher section entirely
// This forces it to run on every request, which is safer for debugging.