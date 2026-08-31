"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// 1. Action to ADD a new product
export async function addProduct(formData: FormData) {
  const name = formData.get("name") as string;
  const price = parseFloat(formData.get("price") as string);
  const category = formData.get("category") as string;
  const description = formData.get("description") as string;
  const image = formData.get("image") as string;

  // Save to database
  await prisma.product.create({
    data: {
      name,
      price,
      category,
      description,
      image,
      popular: true, // Default new items to popular
    },
  });

  // Refresh the data on the screen
  revalidatePath("/");
  revalidatePath("/admin");
}

// 2. Action to DELETE a product
export async function deleteProduct(id: number) {
  await prisma.product.delete({
    where: { id },
  });

  revalidatePath("/");
  revalidatePath("/admin");
}