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
      onClick={handleAdd}
      disabled={isSoldOut}
      className={`flex-1 py-4 px-8 rounded-full font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
        isSoldOut
          ? "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none"
          : justAdded
          ? "bg-green-600 text-white shadow-green-200 scale-105"
          : "bg-primary text-white hover:bg-pink-600 hover:-translate-y-1 shadow-pink-200"
      }`}
    >
      {isSoldOut ? (
        <>
          <Ban size={20} /> Sold Out
        </>
      ) : justAdded ? (
        <>
          <Check size={20} /> Added to Cart!
        </>
      ) : (
        <>
          <ShoppingBag size={20} /> Add to Order
        </>
      )}
    </button>
  );
}