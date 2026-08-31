import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = parseInt(id);

    if (isNaN(productId)) {
      return NextResponse.json({ error: "Invalid ID format" }, { status: 400 });
    }

    const body = await request.json();
    const dataToUpdate: Prisma.ProductUpdateInput = {};

    if (typeof body.inStock === 'boolean') {
      dataToUpdate.inStock = body.inStock;
    }
    if (typeof body.name === 'string') {
      dataToUpdate.name = body.name;
    }
    if (typeof body.price !== 'undefined') {
      dataToUpdate.price = parseFloat(body.price);
    }
    if (typeof body.category === 'string') {
      dataToUpdate.category = body.category;
    }
    if (typeof body.description === 'string') {
      dataToUpdate.description = body.description;
    }
    if (typeof body.image === 'string') {
      dataToUpdate.image = body.image;
    }
    if (typeof body.popular === 'boolean') {
      dataToUpdate.popular = body.popular;
    }

    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: dataToUpdate,
    });

    return NextResponse.json(updatedProduct, { status: 200 });
  } catch (error: unknown) {
    console.error("Prisma PATCH Error:", error);
    if (error && typeof error === 'object' && 'code' in error && (error as { code: string }).code === 'P2025') {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const productId = parseInt(resolvedParams.id);
    
    if (isNaN(productId)) {
      return NextResponse.json({ error: "Invalid ID format" }, { status: 400 });
    }

    await prisma.product.delete({
      where: { id: productId }
    });

    return NextResponse.json({ message: "Item deleted successfully" }, { status: 200 });
    
  } catch (error: unknown) {
    console.error("Prisma DELETE Error:", error);
    
    if (error && typeof error === 'object' && 'code' in error && (error as { code: string }).code === 'P2025') {
      return NextResponse.json({ message: "Item already deleted" }, { status: 200 });
    }

    return NextResponse.json({ error: "Failed to delete item" }, { status: 500 });
  }
}