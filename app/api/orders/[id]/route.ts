import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// PATCH: Update the status of a specific order
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updatedOrder = await prisma.order.update({
      where: { id: Number(id) },
      data: { status: body.status },
    });

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error("PATCH order error:", error);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}

// DELETE: Optionally delete an order
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.order.delete({
      where: { id: Number(id) },
    });
    return NextResponse.json({ message: "Order deleted" });
  } catch (error) {
    console.error("DELETE order error:", error);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}

// GET: Fetch a single order status
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const order = await prisma.order.findUnique({
      where: { id: Number(id) }
    });
    
    if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(order);
  } catch (error) {
    console.error("GET order error:", error);
    return NextResponse.json({ error: "Error fetching order" }, { status: 500 });
  }
}