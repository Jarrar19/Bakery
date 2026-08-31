import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// 1. GET: Admin fetches all orders
export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' } // Newest first
    });
    return NextResponse.json(orders);
  } catch (error) {
    console.error("GET orders error:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

// 2. POST: Checkout page saves a new order
export async function POST(req: Request) {
  try {
    const body = await req.json();
    
    // Create the order in DB
    const newOrder = await prisma.order.create({
      data: {
        customer: body.customerName || "Guest Customer",
        total: body.total,
        pickupTime: body.pickupTime,
        items: typeof body.items === 'string' ? body.items : JSON.stringify(body.items || []),
        status: "Preparing"
      }
    });

    return NextResponse.json(newOrder);
  } catch (error) {
    console.error("POST order error:", error);
    return NextResponse.json({ error: "Failed to save order" }, { status: 500 });
  }
}