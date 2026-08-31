import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 🛑 CACHE KILLER: This forces fresh data on every request
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      orderBy: { id: 'desc' } // Newest items first
    });
    
    return NextResponse.json(products, {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "Pragma": "no-cache"
      }
    });
  } catch (error) {
    console.error("GET products error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newProduct = await prisma.product.create({
      data: {
        name: body.name,
        price: body.price,
        category: body.category,
        image: body.image,
        description: body.description || "",
        inStock: body.inStock !== false,
      },
    });
    return NextResponse.json(newProduct);
  } catch (error) {
    console.error("POST product error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}