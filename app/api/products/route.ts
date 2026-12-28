import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseNonNegativeNumber } from "@/lib/validation";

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
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const category = typeof body.category === "string" ? body.category.trim() : "";
    const image = typeof body.image === "string" ? body.image.trim() : "";
    const price = parseNonNegativeNumber(body.price);

    if (!name || !category || !image || price === null) {
      return NextResponse.json(
        { error: "Valid name, price, category, and image are required" },
        { status: 400 }
      );
    }

    const newProduct = await prisma.product.create({
      data: {
        name,
        price,
        category,
        image,
        description: typeof body.description === "string" ? body.description.trim() : "",
        inStock: body.inStock !== false,
        popular: Boolean(body.popular),
      },
    });
    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    console.error("POST product error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}