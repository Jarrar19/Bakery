import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  isAuthorizedAdminRequest,
} from "@/lib/admin-auth";

function isPublicAdminRoute(pathname: string): boolean {
  return (
    pathname === "/admin/login" ||
    pathname === "/api/admin/login" ||
    pathname === "/api/admin/logout"
  );
}

function requiresAdminAuth(req: NextRequest): boolean {
  const { pathname } = req.nextUrl;
  const method = req.method.toUpperCase();

  if (isPublicAdminRoute(pathname)) {
    return false;
  }

  if (pathname.startsWith("/admin") || pathname.startsWith("/add-product")) {
    return true;
  }

  // Storefront menu fetch stays public; creating/modifying/deleting products is admin-only
  if (pathname === "/api/products" || pathname.startsWith("/api/products/")) {
    return method !== "GET" && method !== "HEAD" && method !== "OPTIONS";
  }

  // Checkout POST /api/orders and customer order status GET /api/orders/[id] stay public
  // (GET /api/orders/[id] enforces pickupToken or admin session inside the route handler)
  if (pathname === "/api/orders") {
    return method !== "POST" && method !== "OPTIONS";
  }
  if (pathname.startsWith("/api/orders/")) {
    return method !== "GET" && method !== "HEAD" && method !== "OPTIONS";
  }

  return false;
}

export async function proxy(req: NextRequest) {
  if (!requiresAdminAuth(req)) {
    return NextResponse.next();
  }

  const sessionCookie = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const authHeader = req.headers.get("authorization");

  if (await isAuthorizedAdminRequest(sessionCookie, authHeader)) {
    return NextResponse.next();
  }

  if (req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Authentication Required" },
      { status: 401 }
    );
  }

  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = "/admin/login";
  loginUrl.searchParams.set("next", req.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/add-product/:path*",
    "/api/products",
    "/api/products/:path*",
    "/api/orders",
    "/api/orders/:path*",
  ],
};
