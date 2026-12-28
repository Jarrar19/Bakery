"use client";

import { useCart, CartProduct } from "@/app/context/CartContext";
import { ShoppingBag, Check, Ban } from "lucide-react";
import { useState } from "react";

interface ButtonProps {
  product: Omit<CartProduct, "quantity"> & { quantity?: number; inStock?: boolean };
}

export default function AddToCartButton({ product }: ButtonProps) {
  const { addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const isSoldOut = product.inStock === false;

  const handleAdd = () => {
    if (isSoldOut) return;
    addToCart(product);
    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
    }, 1500);
  };

  return (
    <button
      type="button"
      onClick={handleAdd}
      disabled={isSoldOut}
      className={`flex-1 min-h-14 px-8 text-xs font-semibold uppercase tracking-[0.22em] transition-colors flex items-center justify-center gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28] focus-visible:ring-offset-2 ${
        isSoldOut
          ? "bg-[#EDE4D6] text-[#635147] cursor-not-allowed"
          : justAdded
          ? "bg-[#4B5A45] text-[#FFFDF9]"
          : "bg-[#231712] text-[#F6F1E8] hover:bg-[#9A4A28]"
      }`}
    >
      {isSoldOut ? (
        <>
          <Ban size={16} aria-hidden="true" /> Sold Out Today
        </>
      ) : justAdded ? (
        <>
          <Check size={16} aria-hidden="true" /> Added to Bag
        </>
      ) : (
        <>
          <ShoppingBag size={16} aria-hidden="true" /> Add to Bag
        </>
      )}
    </button>
  );
}
