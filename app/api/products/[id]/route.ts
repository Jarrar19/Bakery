import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import {
  isPrismaNotFoundError,
  parseNonNegativeNumber,
  parsePositiveIntId,
} from '@/lib/validation';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = parsePositiveIntId(id);

    if (productId === null) {
      return NextResponse.json({ error: "Invalid ID format" }, { status: 400 });
    }

    const body = await request.json();
    const dataToUpdate: Prisma.ProductUpdateInput = {};

    if (typeof body.inStock === 'boolean') {
      dataToUpdate.inStock = body.inStock;
    }
    if (typeof body.name === 'string') {
      const trimmed = body.name.trim();
      if (!trimmed) {
        return NextResponse.json({ error: "Product name cannot be empty" }, { status: 400 });
      }
      dataToUpdate.name = trimmed;
    }
    if (typeof body.price !== 'undefined') {
      const parsedPrice = parseNonNegativeNumber(body.price);
      if (parsedPrice === null) {
        return NextResponse.json({ error: "Invalid price" }, { status: 400 });
      }
      dataToUpdate.price = parsedPrice;
    }
    if (typeof body.category === 'string') {
      const trimmed = body.category.trim();
      if (!trimmed) {
        return NextResponse.json({ error: "Category cannot be empty" }, { status: 400 });
      }
      dataToUpdate.category = trimmed;
    }
    if (typeof body.description === 'string') {
      dataToUpdate.description = body.description.trim();
    }
    if (typeof body.image === 'string') {
      const trimmed = body.image.trim();
      if (!trimmed) {
        return NextResponse.json({ error: "Image cannot be empty" }, { status: 400 });
      }
      dataToUpdate.image = trimmed;
    }
    if (typeof body.popular === 'boolean') {
      dataToUpdate.popular = body.popular;
    }

    if (Object.keys(dataToUpdate).length === 0) {
      return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
    }

    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: dataToUpdate,
    });

    return NextResponse.json(updatedProduct, { status: 200 });
  } catch (error: unknown) {
    console.error("Prisma PATCH Error:", error);
    if (isPrismaNotFoundError(error)) {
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
    const productId = parsePositiveIntId(resolvedParams.id);

    if (productId === null) {
      return NextResponse.json({ error: "Invalid ID format" }, { status: 400 });
    }

    await prisma.product.delete({
      where: { id: productId }
    });

    return NextResponse.json({ message: "Item deleted successfully" }, { status: 200 });
    
  } catch (error: unknown) {
    console.error("Prisma DELETE Error:", error);

    if (isPrismaNotFoundError(error)) {
      return NextResponse.json({ message: "Item already deleted" }, { status: 200 });
    }

    return NextResponse.json({ error: "Failed to delete item" }, { status: 500 });
  }
}