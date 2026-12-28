import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  calculateVerifiedOrder,
  normalizeRequestedItems,
} from "@/lib/order-pricing";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// 1. GET: Admin fetches all orders
export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(orders);
  } catch (error) {
    console.error("GET orders error:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

// 2. POST: Checkout page saves a new order with server-verified pricing & stock
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const pickupTime = typeof body.pickupTime === "string" ? body.pickupTime.trim() : "";
    const customer =
      typeof body.customerName === "string" && body.customerName.trim()
        ? body.customerName.trim()
        : "Guest Customer";
    const customerEmail =
      typeof body.customerEmail === "string" && body.customerEmail.trim()
        ? body.customerEmail.trim()
        : null;

    if (!pickupTime) {
      return NextResponse.json(
        { error: "Pickup date and time are required." },
        { status: 400 }
      );
    }

    const rawItemsPayload =
      body.items && typeof body.items === "object" && !Array.isArray(body.items)
        ? body.items
        : { lineItems: body.items };

    let requestedItems;
    try {
      requestedItems = normalizeRequestedItems(rawItemsPayload.lineItems);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Invalid order items." },
        { status: 400 }
      );
    }

    const productIds = requestedItems.map((item) => item.id);
    const catalogProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: {
        id: true,
        name: true,
        price: true,
        image: true,
        inStock: true,
      },
    });

    let verified;
    try {
      verified = calculateVerifiedOrder(requestedItems, catalogProducts);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Order verification failed." },
        { status: 409 }
      );
    }

    const sanitizedPayload = {
      lineItems: verified.lineItems,
      customerPhone:
        typeof rawItemsPayload.customerPhone === "string"
          ? rawItemsPayload.customerPhone.trim().slice(0, 40)
          : "",
      specialNotes:
        typeof rawItemsPayload.specialNotes === "string"
          ? rawItemsPayload.specialNotes.trim().slice(0, 500)
          : "",
      paymentMethod:
        typeof rawItemsPayload.paymentMethod === "string"
          ? rawItemsPayload.paymentMethod.trim().slice(0, 40)
          : "counter",
      subtotal: verified.subtotal,
      depositAmount: verified.depositAmount,
      balanceDue: verified.balanceDue,
    };

    const pickupToken = crypto.randomUUID();

    const newOrder = await prisma.order.create({
      data: {
        pickupToken,
        customer,
        customerEmail,
        total: verified.depositAmount,
        pickupTime,
        items: JSON.stringify(sanitizedPayload),
        status: "Preparing",
      },
    });

    return NextResponse.json(newOrder, { status: 201 });
  } catch (error) {
    console.error("POST order error:", error);
    return NextResponse.json({ error: "Failed to save order" }, { status: 500 });
  }
}
