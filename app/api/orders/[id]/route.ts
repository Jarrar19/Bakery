import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isPrismaNotFoundError, parsePositiveIntId } from "@/lib/validation";
import {
  ADMIN_SESSION_COOKIE,
  isAuthorizedAdminRequest,
  timingSafeEqualString,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const ALLOWED_ORDER_STATUSES = new Set([
  "Preparing",
  "Baking",
  "Ready",
  "Completed",
]);

// PATCH: Update the status of a specific order (admin only via proxy)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const orderId = parsePositiveIntId(id);
    if (orderId === null) {
      return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
    }

    const body = await request.json();
    const status = typeof body.status === "string" ? body.status.trim() : "";
    if (!ALLOWED_ORDER_STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid order status" }, { status: 400 });
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { status },
    });

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error("PATCH order error:", error);
    if (isPrismaNotFoundError(error)) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}

// DELETE: Optionally delete an order (admin only via proxy)
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const orderId = parsePositiveIntId(id);
    if (orderId === null) {
      return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
    }

    await prisma.order.delete({
      where: { id: orderId },
    });
    return NextResponse.json({ message: "Order deleted" });
  } catch (error) {
    console.error("DELETE order error:", error);
    if (isPrismaNotFoundError(error)) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}

// GET: Fetch a single order status (requires matching pickupToken or admin session)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const orderId = parsePositiveIntId(id);
    if (orderId === null) {
      return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const isAdmin = await isAuthorizedAdminRequest(
      request.cookies.get(ADMIN_SESSION_COOKIE)?.value,
      request.headers.get("authorization")
    );

    const tokenParam = request.nextUrl.searchParams.get("token")?.trim() || "";
    const hasValidToken =
      Boolean(order.pickupToken) &&
      Boolean(tokenParam) &&
      timingSafeEqualString(tokenParam, order.pickupToken as string);

    if (!isAdmin && !hasValidToken) {
      return NextResponse.json(
        { error: "Valid pickup token or admin authentication required" },
        { status: 403 }
      );
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error("GET order error:", error);
    return NextResponse.json({ error: "Error fetching order" }, { status: 500 });
  }
}
